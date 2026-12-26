# Clap or whistle? Find the line that keeps the widest gap between the two.
import math, random
random.seed(5)
RATE = 8000

def sound(clap):                                 # 100 ms of a pretend sound
    out = []
    f, d = random.uniform(700, 2500), random.uniform(8, 120)
    size = random.uniform(0.3, 1)
    fade = random.uniform(0, 25)
    noisy = random.uniform(0.05, 1.2)
    for n in range(800):
        t = n / RATE
        if clap: v = random.gauss(0, 0.6) * math.exp(-t * d) + 0.02 * random.gauss(0, 1)
        else: v = 0.6 * math.sin(2 * math.pi * f * t) * min(1, t * 40) * math.exp(-t * fade) + noisy * random.gauss(0, 0.4)
        out.append(size * v)
    return out

def features(x):                                 # two numbers that don't depend on how loud it is
    first, last = sum(v * v for v in x[:200]), sum(v * v for v in x[600:])
    # TODO 1: a = log10(last / first), how much is left at the end. b = how uneven the zero crossings are: spread of the gaps ÷ their mean
    return [0.0, 0.0]

data = [(features(sound(k % 2 == 0)), 1 if k % 2 == 0 else -1) for k in range(300)]
train, test = data[:200], data[200:]

def learn(train, C):                             # hinge loss: push only those that are inside the gap
    w, b = [0.0, 0.0], 0.0; n = len(train); step = 0
    for _ in range(300):
        for f, y in train:
            step += 1; r = 1 / (step / n + 20)
            # TODO 2: shrink w a little: w -= r * w / (C * n) * 1. Then, if y * (w . f + b) < 1, add r * y * f to w and r * y to b
            pass
    return w, b

def report(w, b, data):
    size = math.hypot(*w) or 1e-9
    wrong = sum(y * (w[0] * f[0] + w[1] * f[1] + b) <= 0 for f, y in data)
    inside = sum(y * (w[0] * f[0] + w[1] * f[1] + b) < 1 for f, y in data)
    return wrong, inside, 1 / size

print("   C     w1      w2       b     wrong (learned)  wrong (new)  touching the gap   half the gap")
for C in (0.01, 0.1, 1, 10):
    w, b = learn(train, C); e, i, m = report(w, b, train); t, _, _ = report(w, b, test)
    print(f"{C:5} {w[0]:7.2f} {w[1]:7.2f} {b:7.2f} {e:10}/200 {t:13}/100 {i:12} {m:17.3f}")

print("\nclaps are c, whistles are w, the line is |")
w, b = learn(train, 1)
grid = [[" "] * 61 for _ in range(16)]
for r in range(16):
    for c in range(61):
        f = [-4 + c / 12, r / 12]
        if abs(w[0] * f[0] + w[1] * f[1] + b) < 0.12 * math.hypot(*w): grid[r][c] = "|"
for f, y in test:
    c, r = round((f[0] + 4) * 12), round(f[1] * 12)
    if 0 <= r < 16 and 0 <= c < 61: grid[r][c] = "c" if y > 0 else "w"
for r in reversed(range(16)): print(f"{r / 12:4.1f} " + "".join(grid[r]))
print("     " + "-4 = nothing left at the end".ljust(40) + "just as loud: 1")
