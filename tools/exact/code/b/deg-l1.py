# MQTT from the inside: the bytes of a message, and a tiny broker that hands messages on.
def text(s): b = s.encode(); return bytes([len(b) >> 8, len(b) & 255]) + b

def length(n):                                      # 7 bits a byte. The top bit says: there's more
    out = []
    while n > 127: out.append(n % 128 + 128); n //= 128
    return bytes(out + [n])

def publish(topic, message, retain=False):
    body = text(topic) + message.encode()
    return bytes([0x30 | retain]) + length(len(body)) + body

def matches(pattern, topic):                        # "+" stands for one level, "#" for all the rest
    p, t = pattern.split("/"), topic.split("/")
    for i, part in enumerate(p):
        if part == "#": return True
        if i >= len(t) or part not in ("+", t[i]): return False
    return len(p) == len(t)

print("lengths:", " ".join(f"{n}={length(n).hex()}" for n in (5, 127, 128, 321, 16383)))
p = publish("home/desk/light", "431")
print("one message:", p.hex(" "), f"({len(p)} bytes)")
web = "POST /home/desk/light HTTP/1.1\r\nHost: example.org\r\nUser-Agent: ESP32HTTPClient\r\nConnection: close\r\nContent-Length: 3\r\n\r\n431"
print(f"the same as a web request: {len(web)} bytes, plus an answer, plus a new connection each time\n")

for pattern, topic, want in (("home/desk/light", "home/desk/light", True), ("home/+/light", "home/desk/light", True), ("home/+/light", "home/desk/lamp", False),
                             ("home/#", "home/desk/light", True), ("+/light", "home/desk/light", False), ("home/+", "home", False), ("#", "anything/at/all", True)):
    print(f"{pattern:16} {topic:18} {'ok' if matches(pattern, topic) == want else 'WRONG'}")

class Broker:
    def __init__(self): self.subs, self.kept, self.wills = {}, {}, {}
    def connect(self, name, will=None): self.subs[name] = []; self.wills[name] = will
    def subscribe(self, name, pattern):
        self.subs[name].append(pattern)
        for t, m in self.kept.items():
            if matches(pattern, t): print(f"      {name} gets {t} = {m}   (kept from before)")
    def publish(self, topic, message, retain=False):
        if retain: self.kept[topic] = message
        for name, patterns in self.subs.items():
            if any(matches(q, topic) for q in patterns): print(f"      {name} gets {topic} = {message}")
    def lost(self, name):                           # the line went dead without a goodbye
        will = self.wills.pop(name); del self.subs[name]
        if will: self.publish(will[0], will[1], True)

b = Broker()
print("\nthe sensor connects, and leaves a last will")
b.connect("sensor", ("home/desk/status", "offline")); b.publish("home/desk/status", "online", True)
print("it reports 431, and asks for it to be kept"); b.publish("home/desk/light", "431", True)
print("the phone connects later"); b.connect("phone"); b.subscribe("phone", "home/desk/#")
print("the sensor reports 502"); b.publish("home/desk/light", "502", True)
print("somebody pulls the plug"); b.lost("sensor")
