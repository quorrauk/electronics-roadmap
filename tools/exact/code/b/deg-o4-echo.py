# Find an echo that's buried in noise, and with it a fault in a cable. All it takes is one sum.
import math, random
random.seed(6)
RATE = 200e6                                         # 200 million samples a second: 5 ns each
SPEED = 2e8                                          # in the cable, in m/s

def random_code(n): return [random.choice((-1, 1)) for _ in range(n)]
def stretch(code, k): return [c for c in code for _ in range(k)]

def cable(sent, metres, strength, noise, n=1500):    # what comes back: the echo and noise. The start is cut out
    delay = 2 * metres / SPEED * RATE; out = [random.gauss(0, noise) for _ in range(n)]
    whole, part = int(delay), delay - int(delay)
    for i, v in enumerate(sent):
        out[i + whole] += strength * v * (1 - part); out[i + whole + 1] += strength * v * part
    return out

def correlate(sent, got):
    # TODO 1: for each delay d: multiply what was sent with what came back d samples later, and add it all up
    return [0.0] * (len(got) - len(sent))

def best(c):                                         # the highest point, and between the samples
    k = max(range(1, len(c) - 1), key=lambda i: abs(c[i]))
    # TODO 2: a parabola through the three highest points: k + (a - b) / (2 * (a - 2 * m + b)), with a = left, m = middle, b = right
    return float(k)

pulse = [1.0] * 4
code = stretch(random_code(127), 4)
for name, sent in (("one short pulse", pulse), ("a code of 127 bits", code)):
    print("\n" + name)
    for metres, strength, noise in ((23.4, 0.5, 0.05), (23.4, 0.5, 0.5), (71.3, -0.3, 1.0)):
        got = cable(sent, metres, strength, noise); c = correlate(sent, got); d = best(c)
        others = sorted(abs(v) for i, v in enumerate(c) if abs(i - d) > 8); clear = abs(c[round(d)]) / (others[-1] or 1)
        print(f"  a fault at {metres} m, noise {noise:4}: found {d / RATE * SPEED / 2:6.2f} m,", ("open end" if c[round(d)] > 0 else "short circuit"), f"  ({clear:.1f} times above the rest)" + ("" if clear > 1.5 else "  can't be trusted"))

print("\nHow much a longer code gains:")
for n in (1, 7, 31, 127):
    sent = stretch(random_code(n), 4); hits = 0
    for _ in range(12):
        d = best(correlate(sent, cable(sent, 40, 0.3, 0.6, 1100))); hits += abs(d - 80) < 2
    print(f"  {n:4} bits: right {hits:2} times out of 12")
