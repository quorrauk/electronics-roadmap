# Honest error bars: mean, spread, and how sure you are of the mean.
import math, random

readings = [992, 1004, 987, 996, 1001, 990, 998, 985, 1003, 994]    # ohms: put your own here

T95 = {4: 2.78, 5: 2.57, 6: 2.45, 7: 2.36, 8: 2.31, 9: 2.26, 14: 2.14, 19: 2.09, 29: 2.05}

def summary(values):
    n = len(values)
    mean = sum(values) / n
    spread = math.sqrt(sum((v - mean) ** 2 for v in values) / (n - 1))
    error = spread / math.sqrt(n)                     # of the mean
    t = next((T95[k] for k in sorted(T95) if k >= n - 1), 1.96)
    return mean, spread, error, t * error

mean, spread, error, half = summary(readings)
print(f"mean {mean:.1f}   spread {spread:.1f}   error of the mean {error:.1f}")
print(f"95% range for the true mean: {mean - half:.1f} to {mean + half:.1f} ohms")

# Is "95%" honest? Draw 10 resistors from a batch whose true mean we know, 2,000 times.
random.seed(1)
TRUE, hits, naive = 1000, 0, 0
for _ in range(2000):
    m, s, e, h = summary([random.gauss(TRUE, 8) for _ in range(10)])
    hits += abs(m - TRUE) <= h
    naive += abs(m - TRUE) <= e
print(f"The 95% range held the true mean in {hits / 20:.1f}% of 2,000 tries")
print(f"Plus or minus one error did in {naive / 20:.1f}%")
