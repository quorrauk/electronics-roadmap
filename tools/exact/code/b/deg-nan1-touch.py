# See what no light can show: feel it with a needle, line by line. An atomic force microscope, make-believe.
import math, random
random.seed(6)
N = 400                                           # 400 points, 1 nm apart
def ground(x):                                    # what's really there, in nm
    h = 0.34 * (x > 60) + 0.34 * (x > 90)         # two steps, each one layer of graphite high
    if abs(x - 170) < 5: h += math.sqrt(25 - (x - 170) ** 2) + 5          # a ball of gold, 10 nm across
    if 250 <= x < 290: h -= 20                    # a trench, 40 nm wide and 20 deep
    if 330 <= x < 336: h -= 20                    # a narrow one, 6 nm
    return h
REAL = [ground(x) for x in range(N)]

def touch(R):                                     # where the tip's end stops when it comes down: a round tip with radius R
    out = []
    for x in range(N):
        # TODO 1: the tip is a ball. At distance k its underside is higher by R − sqrt(R² − k²). It stops at the highest of: ground there minus that
        out.append(REAL[x])
    return out

def scan(path, gain, noise=0.05, steps=6):        # a loop keeps the force the same, and notes the height
    z = path[0]; total = 0.0; out = []
    for x in range(N):
        for _ in range(steps):
            error = path[x] - z + random.gauss(0, noise)
            # TODO 2: move part of the way: add gain × error to z
            z = path[x]
        out.append(z)
    return out
def off(a, b): return math.sqrt(sum((p - q) ** 2 for p, q in zip(a, b)) / N)
def width(line, x0, x1): top = max(line[x0:x1]); base = line[x0]; return sum(1 for v in line[x0:x1] if v > base + (top - base) / 2), top - base

print("tip radius   ball: wide   high     40 nm trench   6 nm trench")
for R in (2, 5, 10, 20):
    t = touch(R); w, h = width(t, 130, 210); print(f"  {R:3} nm      {w:4} nm   {h:5.1f}      {-min(t[250:290]) + 0.68:6.1f} deep   {-min(t[325:341]) + 0.68:6.1f} deep")
t = touch(10); print("\ngain   off by (nm, all)   wobble on flat ground")
for g in (0.02, 0.1, 0.3, 0.8, 1.5, 1.95):
    s = scan(t, g); flat = s[100:125]; m = sum(flat) / len(flat); print(f"  {g:4}   {off(s, t):8.2f}         {math.sqrt(sum((v - m) ** 2 for v in flat) / len(flat)):6.3f}")

def step(rows, at=60, g=0.3):                     # one layer of atoms: average many lines, then compare left and right
    tot = [0.0] * N
    for _ in range(rows): tot = [a + b for a, b in zip(tot, scan(t, g, noise=0.4))]
    # TODO 3: mean of the points 30 to 49 before the step, and 65 to 79 after it. Return the difference
    return 0.0
print("\nA step of one layer: 0.34 nm. With a noisy microscope (0.4 nm):")
for rows in (1, 4, 16, 64):
    v = [step(rows) for _ in range(12)]; m = sum(v) / 12; print(f"  {rows:2} lines: {m:.3f} nm, give or take {math.sqrt(sum((x - m) ** 2 for x in v) / 11):.3f}")
