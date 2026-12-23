# Build 10,000 voltage dividers, each with slightly different parts.
import random, statistics

V, R1, R2 = 5.0, 10_000, 4_700
TOL_V, TOL_R1, TOL_R2 = 5, 1, 5        # tolerances in percent
random.seed(1)                         # the same "random" parts every time

def part(value, percent):
    return value * (1 + random.uniform(-percent, percent) / 100)

def build(tv, t1, t2, count=10_000):
    results = []
    for _ in range(count):
        v, r1, r2 = part(V, tv), part(R1, t1), part(R2, t2)
        results.append(v * r2 / (r1 + r2))
    return results

def report(name, out):
    middle = statistics.mean(out)
    spread = statistics.pstdev(out) / middle * 100
    worst = max(max(out) - middle, middle - min(out)) / middle * 100
    print(f"{name:12s} average {middle:.3f} V   spread {spread:.2f}%   furthest {worst:.1f}%")

everything = build(TOL_V, TOL_R1, TOL_R2)
report("All three", everything)
report("Only V", build(TOL_V, 0, 0))
report("Only R1", build(0, TOL_R1, 0))
report("Only R2", build(0, 0, TOL_R2))

print()                                # a chart made of # signs
low, high, bars = min(everything), max(everything), 15
width = (high - low) / bars
for b in range(bars):
    start = low + b * width
    n = sum(start <= x < start + width for x in everything)
    print(f"{start:.3f} V " + "#" * (n // 25))
