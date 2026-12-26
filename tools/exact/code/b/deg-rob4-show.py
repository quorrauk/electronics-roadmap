# Teach a robot by showing: five demonstrations, all at different speeds, turned into one good movement.
import math, random
random.seed(6)

def shown(speed, wobble):                         # pour a cup: go there, tilt quickly, hold, back. In degrees, 20 readings a second
    there, hold, back = (random.uniform(0.6, 1.6) * t / speed for t in (20, 24, 16)); out = []
    for i in range(round(there + hold + back)):
        a = 95 / (1 + math.exp(-1.2 * (i - there))) - 95 / (1 + math.exp(-1.2 * (i - there - hold)))
        out.append(a + random.gauss(0, wobble * (5 if i < there - 6 else 1)))
    return out
demos = [shown(s, 1.0) for s in (0.7, 0.9, 1.0, 1.2, 1.5)]

def stretch(x, n): return [x[min(len(x) - 1, round(i * (len(x) - 1) / (n - 1)))] for i in range(n)]

def align(a, b):                                  # dynamic time warping: which moment of b belongs to each moment of a?
    big = float("inf"); cost = [[big] * len(b) for _ in a]
    for i in range(len(a)):
        for j in range(len(b)):
            before = [0.0] if i == j == 0 else []
            # TODO 1: add to before: cost[i-1][j] if i > 0, cost[i][j-1] if j > 0, and cost[i-1][j-1] if both
            if i > 0 and j > 0: before.append(cost[i - 1][j - 1])
            if not before: before.append(big)
            cost[i][j] = abs(a[i] - b[j]) + min(before)
    i, j = len(a) - 1, len(b) - 1; match = {i: [j]}
    while i or j:
        i, j = min(((p, q) for p, q in ((i - 1, j - 1), (i - 1, j), (i, j - 1)) if p >= 0 and q >= 0), key=lambda s: cost[s[0]][s[1]])
        match.setdefault(i, []).append(j)
    return [sum(b[k] for k in match[i]) / len(match[i]) for i in range(len(a))]

N = 60; guide = stretch(demos[2], N)
plain = [stretch(d, N) for d in demos]            # all brought to the same length, and nothing else
warped = [align(guide, d) for d in demos]
def mean(rows): return [sum(c) / len(c) for c in zip(*rows)]
def spread(rows): return [math.sqrt(sum((v - sum(c) / len(c)) ** 2 for v in c) / (len(c) - 1)) for c in zip(*rows)]

a, b = mean(plain), mean(warped)
def steepest(x): return max(abs(x[i + 1] - x[i]) for i in range(len(x) - 1))
print("How far do the five lie apart, on average?")
print(f"  only stretched: {sum(spread(plain)) / N:5.1f} degrees")
print(f"  aligned:        {sum(spread(warped)) / N:5.1f} degrees")
print("How quick is the tilt, in degrees for each step?")
print(f"  shown: {sum(steepest(stretch(d, N)) for d in demos) / 5:.0f}   mean of the stretched: {steepest(a):.0f}   mean of the aligned: {steepest(b):.0f}")

print("\nWhere must it be exact? Where all five did the same:")
# TODO 2: stiffness for each moment: 1 / (1 + spread), with the aligned demonstrations
stiff = [0.5] * N
for name, lo, hi in (("on the way to the cup", 0, 12), ("while pouring", 24, 34)):
    print(f"  {name:22} stiffness {sum(stiff[lo:hi]) / (hi - lo):.2f}")
print("\nThe movement, for your Uno:")
print("const byte MOVE[30] = {" + ", ".join(str(max(0, min(180, round(v)))) for v in b[::2]) + "};")
