# Change the sampling rate without wrecking the sound: keep one in four, then make three in four again.
import math

RATE, M = 16000, 4

def lowpass(taps, cutoff):
    mid = (taps - 1) / 2; h = []
    for n in range(taps):
        t = n - mid
        v = 2 * cutoff if t == 0 else math.sin(2 * math.pi * cutoff * t) / (math.pi * t)
        h.append(v * (0.54 - 0.46 * math.cos(2 * math.pi * n / (taps - 1))))
    s = sum(h); return [v / s for v in h]

H = lowpass(48, 1500 / RATE)
work = 0

def filt(h, x, n):
    global work; work += len(h)
    return sum(h[k] * x[n - k] for k in range(len(h)) if 0 <= n - k < len(x))

def down(x, tidy=True):                                 # keep one in M
    if not tidy: return x[::M]
    return [filt(H, x, n) for n in range(0, len(x), M)]

def up(x):                                              # M times as many again
    global work
    y = []
    for n in range(len(x) * M):
        s = 0.0
        for k in range(n % M, len(H), M):               # only here the stretched signal isn't zero
            i = (n - k) // M
            if i >= 0: s += H[k] * x[i]
            work += 1
        y.append(M * s)
    return y

def tone(hz, n=4000): return [math.sin(2 * math.pi * hz * i / RATE) for i in range(n)]

def loudest(x, rate):                                   # the strongest tone in x, and how strong
    best = (0, 0)
    n = min(len(x), 800); x = x[len(x) - n:]
    for hz in range(0, rate // 2, 20):
        a = sum(v * math.cos(2 * math.pi * hz * i / rate) for i, v in enumerate(x)); b = sum(v * math.sin(2 * math.pi * hz * i / rate) for i, v in enumerate(x))
        best = max(best, (2 * math.hypot(a, b) / n, hz))
    return best

print("Keep one in four: from 16,000 to 4,000 samples a second")
for hz in (400, 1000, 3000, 5000):
    r, t = loudest(down(tone(hz), False), RATE // M), loudest(down(tone(hz)), RATE // M)
    print(f"  {hz} Hz in.  Just dropped: {r[1]:5} Hz at {r[0]:.2f}.   Filtered first: " + (f"{t[1]:5} Hz at {t[0]:.2f}" if t[0] > 0.02 else "nothing left"))

x = tone(400); y = up(down(x))
d = 47                                                  # 23.5 samples late in each filter
print(f"\nDown and up again, 400 Hz: the worst difference is {max(abs(y[n] - x[n - d]) for n in range(500, 3500)):.3f}")
x = tone(400, 1600)
work = 0; y = [filt(H, x, n) for n in range(len(x))]; print(f"\nmultiplications for each sample that comes in\n  filter everything, then drop: {work / len(x):.0f}")
work = 0; z = down(x); print(f"  only what you keep:           {work / len(x):.0f}")
work = 0; up(z); print(f"  back up, without the zeros:   {work / len(x):.0f}")
