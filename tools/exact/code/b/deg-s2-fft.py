# The fast Fourier transform, written out. Then find the notes hidden in noise.
import cmath, math, random, time

def slow(x):                                    # the definition: N x N steps
    n = len(x)
    return [sum(x[k] * cmath.exp(-2j * cmath.pi * f * k / n) for k in range(n)) for f in range(n)]

def fft(x):                                     # split into even and odd, again and again
    n = len(x)
    if n == 1:
        return x
    even, odd = fft(x[0::2]), fft(x[1::2])
    turned = [cmath.exp(-2j * cmath.pi * f / n) * odd[f] for f in range(n // 2)]
    return [e + t for e, t in zip(even, turned)] + [e - t for e, t in zip(even, turned)]

random.seed(1)
N, RATE = 1024, 1024
x = [math.sin(2 * math.pi * 50 * k / RATE) + 0.5 * math.sin(2 * math.pi * 120.5 * k / RATE) + random.gauss(0, 1) for k in range(N)]

a = time.perf_counter(); S = slow(x)
b = time.perf_counter(); F = fft(x)
c = time.perf_counter()
print(f"Biggest difference {max(abs(p - q) for p, q in zip(S, F)):.1e}.  The fast one is {(b - a) / (c - b):.0f} times faster.")

def peaks(name, x):
    size = [2 * abs(v) / N for v in fft(x)[:N // 2]]
    print(name)
    for f in sorted(range(1, N // 2), key=lambda f: -size[f])[:4]:
        print(f"   {f:4} Hz   size {size[f]:.2f}   " + "#" * round(size[f] * 40))
peaks("Four biggest, as it is:", x)
hann = [0.5 - 0.5 * math.cos(2 * math.pi * k / N) for k in range(N)]
peaks("With a window that fades in and out:", [2 * v * w for v, w in zip(x, hann)])
