# Design a filter that treats every tone with the same delay, then prove it.
import math

RATE = 8000

def design(cutoff, taps, window=True):      # a low-pass filter
    mid = (taps - 1) / 2
    h = []
    for n in range(taps):
        t = n - mid
        # TODO 1: the ideal low-pass: sin(2 pi fc t) / (pi t), with fc = cutoff / RATE. In the middle it's 2 fc
        v = 0.0
        if window:
            # TODO 2: a Hamming window: 0.54 - 0.46 cos(2 pi n / (taps - 1))
            v *= 1.0
        h.append(v)
    s = sum(h) or 1
    return [v / s for v in h]               # so that a steady input keeps its size

def run(h, x):
    return [sum(h[k] * x[n - k] for k in range(len(h)) if n >= k) for n in range(len(x))]

def at(h, hz):                              # gain in dB and delay in samples
    w = 2 * math.pi * hz / RATE
    re = sum(v * math.cos(w * n) for n, v in enumerate(h)); im = -sum(v * math.sin(w * n) for n, v in enumerate(h))
    size = math.hypot(re, im)
    top = sum(n * v * math.cos(w * n) for n, v in enumerate(h)) * re - sum(n * v * math.sin(w * n) for n, v in enumerate(h)) * im
    return 20 * math.log10(max(size, 1e-6)), top / max(size * size, 1e-12)

for taps, window in ((61, False), (61, True), (21, True)):
    h = design(1000, taps, window)
    print(f"\n{taps} taps, {'Hamming window' if window else 'just cut off'}")
    print("   same from both ends:", all(abs(a - b) < 1e-12 for a, b in zip(h, h[::-1])))
    for hz in (200, 500, 800, 1000, 1200, 1500, 2000, 3000):
        db, delay = at(h, hz)
        print(f"   {hz:5} Hz {db:7.1f} dB   delay {delay:5.1f} samples" if db > -40 else f"   {hz:5} Hz {db:7.1f} dB")
    worst = max(at(h, hz)[0] for hz in range(1500, 4001, 10))
    print(f"   the loudest thing above 1500 Hz: {worst:.1f} dB")

# a wave made of three tones, with a whistle on top
x = [math.sin(2 * math.pi * 200 * n / RATE) + 0.5 * math.sin(2 * math.pi * 400 * n / RATE) + 0.3 * math.sin(2 * math.pi * 600 * n / RATE) for n in range(400)]
dirty = [v + 0.8 * math.sin(2 * math.pi * 2500 * n / RATE) for n, v in enumerate(x)]
h = design(1000, 61)
y = run(h, dirty)
wrong = max(abs(y[n] - x[n - 30]) for n in range(100, 400))
print(f"\nclean wave, 30 samples late: the worst difference is {wrong:.3f}")
