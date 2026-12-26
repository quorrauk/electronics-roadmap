# Is the model good, or did it only recognise the person? How you split the data decides.
import math, random
random.seed(4)

GESTURES = ["wave", "punch", "twist"]

def record(who, gesture):                      # one second of pretend motion: 50 readings of x, y, z
    speed = 1 + 0.5 * math.sin(who * 2.1)     # each person moves in their own way
    tilt = 0.9 * math.sin(who * 3.7)
    size = 0.8 + 0.5 * math.cos(who * 1.3)
    t0 = random.uniform(0, 0.15); out = []
    for n in range(50):
        t = n / 50 - t0
        x = tilt; y = 0.2 * tilt; z = math.sqrt(max(0, 1 - tilt * tilt))
        if gesture == 0: x += size * 0.9 * math.sin(2 * math.pi * 2.2 * speed * t)
        if gesture == 1: y += size * 2.0 * math.exp(-((t - 0.4) * 12 / speed) ** 2) - size * 1.2 * math.exp(-((t - 0.55) * 12) ** 2)
        if gesture == 2: z += size * 0.9 * math.sin(2 * math.pi * 1.5 * speed * t); x += 0.7 * size * math.cos(2 * math.pi * 1.5 * speed * t)
        out.append([v + random.gauss(0, 0.3) for v in (x, y, z)])
    return out

def features(rec):                             # 150 numbers become 9
    f = []
    for axis in range(3):
        v = [r[axis] for r in rec]; m = sum(v) / len(v)
        # TODO 1: for each axis: the mean, the spread (standard deviation) and how often it crosses its own mean, divided by 10
        f += [m, 0.0, 0.0]
    return f

data = [(who, g, features(record(who, g))) for who in range(10) for g in range(3) for _ in range(12)]
print(len(data), "recordings from 10 people")

def nearest(train, f):                         # the simplest model: which known recording is the most alike?
    return min(train, key=lambda d: sum((a - b) ** 2 for a, b in zip(d[2], f)))[1]

def score(train, test):
    table = [[0] * 3 for _ in range(3)]
    for who, g, f in test: table[g][nearest(train, f)] += 1
    return sum(table[i][i] for i in range(3)) / len(test), table

def show(name, train, test):
    right, table = score(train, test)
    print(f"\n{name}: {len(train)} to learn from, {len(test)} to test. Right: {100 * right:.0f}%")
    for g, row in zip(GESTURES, table): print(f"   {g:6}", row)

mixed = data[:]; random.shuffle(mixed)
show("Shuffled", mixed[:270], mixed[270:])

# TODO 2: train on people 0 to 6, test on 7, 8 and 9. d[0] is the person
train, test = mixed[:270], mixed[270:]
show("New people", train, test)

print("\nLeave one person out, each in turn:")
parts = []
for who in range(10):
    r, _ = score([d for d in data if d[0] != who], [d for d in data if d[0] == who]); parts.append(r)
print("   " + "  ".join(f"{100 * r:.0f}%" for r in parts), f"   mean {100 * sum(parts) / 10:.0f}%, worst {100 * min(parts):.0f}%")
