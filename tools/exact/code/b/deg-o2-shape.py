# More bits from a poor converter: look more often, and push the error up to where nobody listens.
import math, random
random.seed(2)

def bits(x, y):                                      # useful bits, from the error that's left
    n = len(x); g = sum(a * b for a, b in zip(x, y)) / sum(a * a for a in x)
    err = sum((b - g * a) ** 2 for a, b in zip(x, y)) / n; sig = sum((g * a) ** 2 for a in x) / n
    return (10 * math.log10(sig / err) - 1.76) / 6.02

def tone(n, osr): return [0.7 * math.sin(2 * math.pi * 5 * k / (n * osr)) for k in range(n * osr)]

def average(y, osr, times=1):                        # the mean of osr neighbours, done “times” times, then keep one in osr
    for _ in range(times):
        out, s = [], 0.0
        for i, v in enumerate(y):
            s += v - (y[i - osr] if i >= osr else 0); out.append(s / osr)
        y = out
    return y[osr - 1::osr]

def plain(x, step):                                  # a normal converter with some noise in front
    return [round((v + random.uniform(-step / 2, step / 2)) / step) * step for v in x]

def shaped(x, step, order):                          # sigma-delta: remember the error and take it off the next samples
    e1 = e2 = 0.0; out = []
    for v in x:
        # TODO: want = v + e1 for order 1, and v + 2*e1 - e2 for order 2. Round it, then the new error is want - rounded. Move e1 to e2
        want = v
        y = max(-1.0, min(1.0, math.floor(want / step + 0.5) * step)) if step < 1 else (1.0 if want >= 0 else -1.0)
        # and here
        pass
        out.append(y)
    return out

def measure(kind, osr):
    n = 400; x = tone(n, osr)
    if kind == "plain": y, times = plain(x, 2 / 16), 1
    if kind == "first": y, times = shaped(x, 2 / 16, 1), 2
    if kind == "second": y, times = shaped(x, 2 / 16, 2), 3
    if kind == "one bit": y, times = shaped(x, 2, 1), 2
    a, b = average(x, osr, times), average(y, osr, times)
    return bits(a[5:], b[5:])

print("useful bits. The converter has only 4 bits, the last column only one")
print("times faster   plain   error fed back   fed back twice   ONE bit, fed back")
for osr in (1, 4, 16, 64, 256):
    row = [measure(k, osr) for k in ("plain", "first", "second", "one bit")]
    print(f"{osr:8} {row[0]:11.1f} {row[1]:12.1f} {row[2]:16.1f} {row[3]:17.1f}")

print("\nwhat ONE bit looks like for a steady 0.25:")
y = shaped([0.25] * 64, 2, 1); print("  " + "".join("1" if v > 0 else "0" for v in y))
print(f"  ones: {sum(v > 0 for v in y)} of 64, so {2 * sum(v > 0 for v in y) / 64 - 1:.3f}")
