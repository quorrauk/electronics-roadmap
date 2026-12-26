# Forty-five numbers for each gesture. Squeeze them into two, find groups without any labels, and let neighbours vote.
import math, random
random.seed(7)
NAMES = ["circle", "zigzag", "stab", "shake"]

def gesture(k):                                      # 15 steps of x, y, z
    size, wind, late = random.uniform(0.7, 1.3), random.uniform(0.9, 1.1), random.uniform(-0.05, 0.05)
    out = []
    for n in range(15):
        t = n / 15 + late; w = 2 * math.pi * t * wind
        x, y, z = [(math.sin(w), math.cos(w), 0), (math.sin(2 * w), 0.3, 0.2 * math.sin(4 * w)),
                   (0, 1.8 * math.exp(-((t - 0.4) * 8) ** 2) - math.exp(-((t - 0.65) * 8) ** 2), 0), (0.9 * math.sin(4 * w), 0, 0.9 * math.sin(4 * w))][k]
        out += [size * v + random.gauss(0, 0.2) for v in (x, y, z)]
    return out

data = [(gesture(k), k) for k in range(4) for _ in range(30)]
random.shuffle(data); train, test = data[:80], data[80:]

def far(a, b): return sum((p - q) ** 2 for p, q in zip(a, b))

def vote(train, f, k):
    near = [label for _, label in sorted((far(f, g), label) for g, label in train)[:k]]
    return max(set(near), key=near.count)

print("neighbours   right on new gestures")
for k in (1, 3, 5, 15, 79): print(f"{k:6} {100 * sum(vote(train, f, k) == l for f, l in test) / len(test):16.0f}%")

# PCA: find the directions in which the recordings differ the most
D = 45; mean = [sum(f[i] for f, _ in train) / len(train) for i in range(D)]
centred = [[v - m for v, m in zip(f, mean)] for f, _ in train]
total = sum(sum(v * v for v in f) for f in centred); axes = []
for _ in range(4):
    a = [random.gauss(0, 1) for _ in range(D)]
    for _ in range(60):                              # pull the arrow towards the longest direction, again and again
        s = [sum(p * q for p, q in zip(f, a)) for f in centred]
        a = [sum(si * f[i] for si, f in zip(s, centred)) for i in range(D)]
        for b in axes:                               # stay at a right angle to those already found
            d = sum(p * q for p, q in zip(a, b)); a = [p - d * q for p, q in zip(a, b)]
        n = math.sqrt(sum(v * v for v in a)); a = [v / n for v in a]
    n = math.sqrt(sum(v * v for v in a)); axes.append([v / n for v in a])
flat = lambda f, k: [sum((v - m) * a for v, m, a in zip(f, mean, ax)) for ax in axes[:k]]
print("\ndirections   how much of the differences they keep   right with 3 neighbours")
for k in (1, 2, 3, 4):
    kept = sum(sum(v * v for v in flat(f, k)) for f, _ in train) / total
    small = [(flat(f, k), l) for f, l in train]
    print(f"{k:6} {100 * kept:26.0f}% {100 * sum(vote(small, flat(f, k), 3) == l for f, l in test) / len(test):31.0f}%")

grid = [[" "] * 61 for _ in range(19)]
for f, l in train:
    x, y = flat(f, 2); r, c = 9 - round(y * 2), 30 + round(x * 5)
    if 0 <= r < 19 and 0 <= c < 61: grid[r][c] = "czts"[l]
print("\nthe two best directions (c circle, z zigzag, t stab, s shake):")
for row in grid: print("   " + "".join(row).rstrip())

# k-means: groups without labels
best = None
for _ in range(10):                                  # it may start badly, so try ten times
    mid = [f for f, _ in random.sample(train, 4)]
    for _ in range(20):
        group = [min(range(4), key=lambda g: far(f, mid[g])) for f, _ in train]
        for g in range(4):
            mine = [f for (f, _), q in zip(train, group) if q == g]
            if mine: mid[g] = [sum(c) / len(mine) for c in zip(*mine)]
    cost = sum(far(f, mid[g]) for (f, _), g in zip(train, group))
    if best is None or cost < best[0]: best = (cost, group)
print("\ngroups that it found by itself (rows), and what was in them:")
print("        " + "".join(f"{n:>8}" for n in NAMES))
for g in range(4): print(f"group {g + 1} " + "".join(f"{sum(1 for (f, l), q in zip(train, best[1]) if q == g and l == k):8}" for k in range(4)))
