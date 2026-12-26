# Four mystery signals, recorded at 100 samples a second for 10 s. Measure each, then name its type.
import math, random
random.seed(3)
N, RATE = 1000, 100
A = [2 + math.sin(2 * math.pi * 4 * k / RATE) for k in range(N)]
B = [5 * math.exp(-k / RATE / 0.5) for k in range(N)]
C = [random.gauss(0, 1) for k in range(N)]
D = [1 if k % 50 < 10 else 0 for k in range(N)]

def measure(x):
    mean = sum(x) / N
    energy = sum(v * v for v in x) / RATE                       # adds up to a total
    power = energy / (N / RATE)                                 # per second
    first = sum(v * v for v in x[:N // 2]) / RATE               # how much came in the first half
    y = [v - mean for v in x]
    best, lag, apart = 0, 0, False                              # does it repeat itself?
    for shift in range(1, 200):
        same = sum(a * b for a, b in zip(y, y[shift:])) / (N - shift)
        same /= sum(v * v for v in y) / N
        apart = apart or same < 0.1                             # wait until it no longer matches
        if apart and same > best + 0.01:
            best, lag = same, shift
    return mean, energy, power, 100 * first / energy, best, lag / RATE

print("      mean   energy   power  in 1st half   repeats   after")
for name, x in (("A", A), ("B", B), ("C", C), ("D", D)):
    mean, energy, power, first, best, lag = measure(x)
    print(f"{name}   {mean:6.2f} {energy:8.2f} {power:7.2f} {first:9.0f} %   {best:9.2f} {lag:7.2f} s")
