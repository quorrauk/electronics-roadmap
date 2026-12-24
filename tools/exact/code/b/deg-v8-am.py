# Amplitude modulation: put a tone on a carrier, look at its spectrum, and get the tone back.
from math import sin, cos, pi, sqrt

RATE = 4000                 # samples a second
CARRIER, TONE = 500, 50     # hertz
DEPTH = 0.5                 # how strongly the tone changes the carrier
N = 400                     # 0.1 s

wave = [(1 + DEPTH * sin(2 * pi * TONE * k / RATE)) * sin(2 * pi * CARRIER * k / RATE) for k in range(N)]

def size(signal, f):
    """How much of the frequency f is in the signal."""
    c = sum(s * cos(2 * pi * f * k / RATE) for k, s in enumerate(signal))
    d = sum(s * sin(2 * pi * f * k / RATE) for k, s in enumerate(signal))
    return 2 * sqrt(c * c + d * d) / len(signal)

print("Hz    size")
for f in range(400, 601, 25):
    print(f"{f}  {size(wave, f):.2f}  " + "#" * round(40 * size(wave, f)))
print(f"at the tone itself, {TONE} Hz: {size(wave, TONE):.2f}")

# Envelope detector: a diode (keep the positive half) and a smoothing capacitor
smooth, out = 0.0, []
for s in wave:
    s = max(s, 0)
    smooth += (s - smooth) * (0.6 if s > smooth else 0.06)
    out.append(smooth)
print(f"after the detector, {TONE} Hz: {size(out, TONE):.2f}")

print("\nthe detector's output, one mark every 1.25 ms")
for k in range(80, 240, 5):
    print("|" + " " * round(35 * out[k]) + "*")
