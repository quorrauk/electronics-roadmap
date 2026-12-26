# From the slow DFT to the fast FFT, and then to a tuner that's far better than its own bins.
import cmath, math

mults = 0

def dft(x):
    global mults
    N = len(x); out = []
    for k in range(N):
        s = 0
        for n in range(N):
            s += x[n] * cmath.exp(-2j * math.pi * k * n / N); mults += 1
        out.append(s)
    return out

def fft(x):
    global mults
    N = len(x)
    if N == 1: return x[:]
    E, O = fft(x[0::2]), fft(x[1::2])
    out = [0] * N
    for k in range(N // 2):
        t = cmath.exp(-2j * math.pi * k / N) * O[k]; mults += 1
        out[k], out[k + N // 2] = E[k] + t, E[k] - t
    return out

test = [math.sin(0.3 * n) + 0.2 * math.cos(1.1 * n) for n in range(256)]
for N in (16, 64, 256):
    mults = 0; a = dft(test[:N]); slow = mults
    mults = 0; b = fft(test[:N]); fast = mults
    print(f"{N:4} points: {slow:6} multiplications, then {fast:5}. Biggest difference {max(abs(p - q) for p, q in zip(a, b)):.1e}")

RATE, N, HOP = 2000, 256, 64
strings = {"E2": 82.41, "A2": 110.00, "D3": 146.83, "G3": 196.00, "B3": 246.94, "E4": 329.63}

def pluck(hz):                    # a string: the 2nd overtone is louder than the note itself
    return [0.5 * math.sin(2 * math.pi * hz * n / RATE) + 0.8 * math.sin(4 * math.pi * hz * n / RATE + 1) + 0.3 * math.sin(6 * math.pi * hz * n / RATE + 2) for n in range(N + HOP)]

def hann(x): return [v * (0.5 - 0.5 * math.cos(2 * math.pi * n / N)) for n, v in enumerate(x)]

def tune(x):
    A, B = fft(hann(x[:N])), fft(hann(x[HOP:]))
    size = [abs(v) for v in A[:N // 2]]
    k = max(range(5, N // 2), key=lambda i: size[i])
    half = max(range(max(5, k // 2 - 1), k // 2 + 2), key=lambda i: size[i])
    if k > 11 and size[half] > 0.2 * size[k]: k = half           # the loudest was only the overtone
    rough = k * RATE / N
    turn = cmath.phase(B[k] / A[k]) - 2 * math.pi * k * HOP / N
    turn = (turn + math.pi) % (2 * math.pi) - math.pi
    return rough, rough + turn * RATE / (2 * math.pi * HOP)

print("\nstring   true      by the bin   with the phase")
for name, hz in strings.items():
    rough, fine = tune(pluck(hz * 2 ** (7 / 1200)))              # each string is 7 cents sharp
    c = lambda f: 1200 * math.log2(f / hz)
    print(f"{name}   {hz * 2 ** (7 / 1200):7.2f}   {rough:7.2f} ({c(rough):+5.0f} cents)   {fine:7.2f} ({c(fine):+5.1f} cents)")
