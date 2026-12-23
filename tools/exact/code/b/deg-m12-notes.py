# Find the notes hidden in a sound with a Fourier transform.
import math, random

RATE = 4000                        # samples a second
SECONDS = 0.5                      # how long we listen
N = int(RATE * SECONDS)
random.seed(7)

# The mystery sound: three notes and some hiss. (Don't peek at the numbers yet.)
hidden = [(261.63, 1.0), (329.63, 0.7), (392.00, 0.5)]
sound = []
for k in range(N):
    t = k / RATE
    s = sum(size * math.sin(2 * math.pi * f * t) for f, size in hidden)
    sound.append(s + random.gauss(0, 0.5))

def strength(f):                   # how well does the sound line up with frequency f?
    re = sum(s * math.cos(2 * math.pi * f * k / RATE) for k, s in enumerate(sound))
    im = sum(s * math.sin(2 * math.pi * f * k / RATE) for k, s in enumerate(sound))
    return 2 * math.hypot(re, im) / N

step = 1 / SECONDS                 # the finest detail this recording can show
freqs = [200 + i * step for i in range(int(250 / step) + 1)]
spectrum = [strength(f) for f in freqs]
print(f"One line every {step:g} Hz")
for i, (f, s) in enumerate(zip(freqs, spectrum)):
    left = spectrum[i - 1] if i else 0
    right = spectrum[i + 1] if i + 1 < len(freqs) else 0
    if s > 0.25 and s >= left and s >= right:       # a peak that stands above the hiss
        print(f"{f:6.1f} Hz  {s:.2f}  " + "#" * int(s * 40))
