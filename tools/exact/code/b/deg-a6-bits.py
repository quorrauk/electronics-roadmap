# What does an N-bit converter do to a signal, and when does averaging buy more bits?
import math, random

random.seed(2)
def convert(v, bits):                      # 0 to 1 V in, steps out
    top = 2 ** bits - 1
    return max(0, min(top, round(v * top))) / top

def db(signal, noise):
    return 20 * math.log10(signal / noise)

print("bits   signal to noise   6.02 N + 1.76")
for bits in (4, 6, 8, 10, 12):
    noise = signal = 0
    for k in range(20000):
        v = 0.5 + 0.5 * math.sin(k * 0.7391)
        noise += (convert(v, bits) - v) ** 2
        signal += (v - 0.5) ** 2
    print(f"{bits:4}   {db(signal ** .5, noise ** .5):8.1f} dB   {6.02 * bits + 1.76:11.1f} dB")

print("\nAveraging 256 readings of a steady voltage, 10 bits. Typical error, in steps:")
for wobble in (0, 0.1, 0.3, 0.5, 1, 2):
    total = 0
    for _ in range(300):
        v = random.uniform(0.3, 0.7)
        mean = sum(convert(v + random.gauss(0, wobble / 1023), 10) for _ in range(256)) / 256
        total += ((mean - v) * 1023) ** 2
    print(f"  noise of {wobble:3} steps: {math.sqrt(total / 300):.3f}")
