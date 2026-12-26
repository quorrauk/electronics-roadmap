# A filter that teaches itself: it learns what the hum looks like, and takes it away. The wanted signal stays.
import math, random
random.seed(5); RATE = 1000; N = 6000              # six seconds

wanted = [0.0] * N                                # a pulse wave: a bump, about once a second
beat = 200
while beat < N:
    for i in range(beat, min(N, beat + 150)): wanted[i] += math.exp(-((i - beat - 60) / 22) ** 2)
    beat += random.randint(780, 900)
def hum(t, f): return math.sin(2 * math.pi * f * t) + 0.35 * math.sin(2 * math.pi * 3 * f * t + 1)
def record(f=50.0, jump=None):                    # after `jump` samples, somebody moves the cable
    ref = [hum(i / RATE, f) + random.gauss(0, 0.02) for i in range(N)]      # a second wire hears only the hum
    dirty = []
    for i in range(N):
        path = (0.9, -0.5, 0.3) if jump is None or i < jump else (-0.4, 0.8, 0.2)
        dirty.append(wanted[i] + sum(p * ref[i - k] for k, p in enumerate(path) if i >= k) + random.gauss(0, 0.02))
    return ref, dirty

def notch(x, f=50.0, r=0.95):                     # the fixed way: forbid 50 and 150 Hz
    for g in (f, 3 * f):
        c = 2 * math.cos(2 * math.pi * g / RATE); y = []; x1 = x2 = y1 = y2 = 0.0; k = (1 - c * r + r * r) / (2 - c)
        for v in x:
            o = k * (v - c * x1 + x2) + c * r * y1 - r * r * y2
            x2, x1, y2, y1 = x1, v, y1, o; y.append(o)
        x = y
    return x

def learn(ref, dirty, taps=8, step=0.01):
    w = [0.0] * taps; out = []
    for i in range(N):
        x = [ref[i - k] if i >= k else 0.0 for k in range(taps)]
        # TODO 1: what the filter believes the hum to be: add up w[k] * x[k]
        guess = 0.0
        left = dirty[i] - guess                   # whatever is left over
        # TODO 2: change each w[k] by step * left * x[k]
        pass
        out.append(left)
        if abs(left) > 1e6: return out + [1e6] * (N - len(out)), w
    return out, w

def rest(y, a, b):                                # what's still wrong, in % of the height of a beat
    m = sum(y[a:b]) / (b - a) - sum(wanted[a:b]) / (b - a)
    return 100 * math.sqrt(sum((y[i] - m - wanted[i]) ** 2 for i in range(a, b)) / (b - a))

def row(name, y): print(f"  {name:34} {rest(y, 0, 500):6.1f} {rest(y, 1000, 3000):8.1f} {rest(y, 3000, 3500):9.1f} {rest(y, 4000, 6000):8.1f}")
print("What's still wrong, in % of a beat:  first 0.5 s   1-3 s   3-3.5 s   4-6 s")
ref, dirty = record(); row("nothing done", dirty); row("fixed notch", notch(dirty))
for s in (0.001, 0.01, 0.05): row(f"learns, step {s}", learn(ref, dirty, step=s)[0])
print("A motor hums at 53 Hz instead, and the cable moves after 3 s")
ref, dirty = record(53.0, 3000); row("fixed notch", notch(dirty)); row("learns, step 0.01", learn(ref, dirty)[0])
# TODO 3: how large may the step be? About 2 / (taps * mean of x * x). Print it, and try a little more and less
limit = 1.0
print(f"\nLargest step that should work: {limit:.2f}")
for s in (0.3 * limit, 1.5 * limit): y = learn(ref, dirty, step=s)[0]; print(f"  step {s:.2f}: " + ("runs away" if max(map(abs, y)) > 1e5 else f"holds, {rest(y, 4000, 6000):.1f}% left"))
print("Weights found:", " ".join(f"{v:.2f}" for v in learn(*record())[1]))
