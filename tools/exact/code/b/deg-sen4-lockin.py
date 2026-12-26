# A lock-in amplifier: find 1 millivolt of your own light under 50 times as much of everybody else's.
import math, random
random.seed(2)

RATE = 8000                                       # samples a second
def bench(signal, seconds, f=440.0, late=0.6):    # what the photodiode gives, in mV
    out = []
    for k in range(int(seconds * RATE)):
        t = k / RATE
        mine = signal if math.sin(2 * math.pi * f * t - late) > 0 else 0.0                     # my LED blinks. It arrives a little late
        lamp = 40 + 25 * math.sin(2 * math.pi * 100 * t) + 6 * math.sin(2 * math.pi * 300 * t)  # daylight and a lamp on the mains
        out.append(mine + lamp + random.gauss(0, 10))
    return out

def lock_in(x, f):                                # how much of x blinks in step with f, whatever its delay
    # TODO 1: multiply each sample with sin(2 pi f k / RATE), and also with cos. Take both means. Then the root of their squares added
    return 0.0
    # TODO 2: a square wave from 0 to A gives A / pi. So turn it back into A
    pass

x = bench(1.0, 10)
mean = sum(x) / len(x); rms = math.sqrt(sum((v - mean) ** 2 for v in x) / len(x))
print(f"On the oscilloscope: {mean:.0f} mV on average, and it wobbles by {rms:.0f} mV")
print("\nMy LED gives 1 mV, blinking at 440 Hz:")
for s in (0.1, 1, 10): print(f"  after {s:4} s: {lock_in(x[:int(s * RATE)], 440):.2f} mV")
print(f"  with the LED covered, 10 s: {lock_in(bench(0, 10), 440):.2f} mV")

print("\nWhich blinking is wise? The same without my LED, 2 s each:")
dark = bench(0, 2)
for f in (100, 150, 300, 440, 1000): print(f"  {f:4} Hz: {lock_in(dark, f):5.2f} mV that aren't mine")
