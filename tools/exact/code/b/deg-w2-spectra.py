# How wide is a signal? Four ways to send, and the band that holds 99% of the power of each.
import cmath, math, random

RATE, N = 65536, 8192                      # 8 Hz for each step
random.seed(5)

def fft(x):
    n = len(x)
    if n == 1: return x
    even, odd = fft(x[0::2]), fft(x[1::2])
    turned = [cmath.exp(-2j * cmath.pi * k / n) * odd[k] for k in range(n // 2)]
    return [e + t for e, t in zip(even, turned)] + [e - t for e, t in zip(even, turned)]

def width(x):
    window = [0.5 - 0.5 * math.cos(2 * math.pi * k / N) for k in range(N)]
    power = [abs(v) ** 2 for v in fft([a * w for a, w in zip(x, window)])[:N // 2]]
    total, low, high = sum(power), 0, N // 2 - 1
    gone = 0.0
    while gone + power[low] < 0.005 * total: gone += power[low]; low += 1
    gone = 0.0
    while gone + power[high] < 0.005 * total: gone += power[high]; high -= 1
    return (high - low) * RATE / N, power, max(power)

def draw(name, x):
    w, power, top = width(x)
    print(f"\n{name}: {w:.0f} Hz")
    for f in range(8000, 24001, 1000):
        near = max(power[k] for k in range(int((f - 500) * N / RATE), int((f + 500) * N / RATE)))
        db = 10 * math.log10(near / top + 1e-9)
        print(f"{f:6} Hz " + "#" * max(0, int((db + 50) / 1.5)))

t = [k / RATE for k in range(N)]
C = 16000
voice = [0.5 * math.sin(2 * math.pi * 500 * s) + 0.5 * math.sin(2 * math.pi * 2900 * s + 1) for s in t]
draw("AM, voice up to 2,900 Hz", [(1 + 0.9 * v) * math.cos(2 * math.pi * C * s) for v, s in zip(voice, t)])

angle, fm = 0.0, []
for v in voice:
    angle += 2 * math.pi * (C + 5000 * v) / RATE
    fm.append(math.cos(angle))
draw("FM, same voice, swing 5,000 Hz", fm)

bits = [random.choice((-1, 1)) for _ in range(N // 32 + 9)]           # 2,048 bits a second
hard = [bits[k // 32] for k in range(N)]
draw("Hard data, 2,048 bits a second", [b * math.cos(2 * math.pi * C * s) for b, s in zip(hard, t)])

soft = []                                                             # glide from bit to bit
for k in range(N):
    a, b, p = bits[k // 32], bits[k // 32 + 1], (k % 32) / 32
    soft.append(a + (b - a) * (0.5 - 0.5 * math.cos(math.pi * p)))
draw("Soft data, the same bits", [b * math.cos(2 * math.pi * C * s) for b, s in zip(soft, t)])
