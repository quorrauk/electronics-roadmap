# Decode a bus from nothing but zeros and ones, and find out what's wrong with three of them.
def wire(bits, noise=None):                        # turns bytes into levels: (SCL, SDA), several samples for each
    out = [(1, 1)] * 3
    for b in bits:
        if b == "S": out += [(1, 1), (1, 0), (0, 0)]           # start: SDA falls while SCL is high
        elif b == "Sr": out += [(0, 1), (1, 1), (1, 0), (0, 0)]
        elif b == "P": out += [(0, 0), (1, 0), (1, 1)]          # stop: SDA rises while SCL is high
        else: out += [(0, b), (0, b), (1, b), (1, b), (0, b)]
    return out + [(1, 1)] * 2

def byte(v, ack): return [v >> i & 1 for i in range(7, -1, -1)] + [0 if ack else 1]     # ACK pulls the line low

captures = {
    "asking an MPU6050 who it is": wire(["S"] + byte(0xD0, 1) + byte(0x75, 1) + ["Sr"] + byte(0xD1, 1) + byte(0x68, 0) + ["P"]),
    "a display that stays dark": wire(["S"] + byte(0x7A, 0) + ["P"]),
    "a temperature sensor": wire(["S"] + byte(0x90, 1) + byte(0x00, 1) + ["Sr"] + byte(0x91, 1) + byte(0x19, 1) + byte(0x80, 0) + ["P"]),
    "a bus that hangs": wire(["S"] + byte(0xD0, 1) + byte(0x3B, 1))[:-2] + [(1, 0)] * 40,
}

def decode(samples):                               # returns a list like ["START", (0xD0, True), ..., "STOP"]
    out, bits = [], []
    for (c0, d0), (c1, d1) in zip(samples, samples[1:]):
        if c0 and c1 and d0 and not d1: out.append("START"); bits = []
        elif c0 and c1 and d1 and not d0: out.append("STOP"); bits = []
        elif c1 and not c0:
            bits.append(d1)
            if len(bits) == 9:
                v = 0
                for b in bits[:8]: v = v * 2 + b
                out.append((v, bits[8] == 0)); bits = []
    return out

def explain(events):
    first = False
    for e in events:
        if isinstance(e, str): print(f"   {e}"); first = e == "START"; continue
        v, ack = e
        if first: print(f"   address 0x{v >> 1:02X}, {'read' if v & 1 else 'write'}   {'yes' if ack else 'NOBODY ANSWERS'}")
        else: print(f"   0x{v:02X}   {'yes' if ack else 'no more'}")
        first = False

for name, samples in captures.items():
    print("\n" + name)
    print("   SCL " + "".join(str(c) for c, _ in samples[:70]) + "\n   SDA " + "".join(str(d) for _, d in samples[:70]))
    events = decode(samples); explain(events)
    if events and events[-1] != "STOP": print("   no STOP: SDA stays", samples[-1][1])

raw = 0x19 << 8 | 0x80
t = raw / 256
print("\ntemperature:", t, "degrees")
