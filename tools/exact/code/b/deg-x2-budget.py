# From a few readings to one honest line: R = (value ± uncertainty).
import math, random

# what the multimeter's manual says: ± (percent of the reading + digits of the last place)
METER = {"2 V": (0.5, 2, 0.001), "20 V": (0.5, 2, 0.01), "2 mA": (1.0, 2, 0.001), "20 mA": (1.0, 2, 0.01)}

def limit(reading, rng):                              # how far off the meter may be
    percent, digits, last = METER[rng]
    # TODO 1: percent of the reading, plus the digits times the size of the last place
    return 0.0

def standard(limit): return limit / math.sqrt(3)      # any place inside the limits is equally likely

volts = [4.71, 4.70, 4.71, 4.72, 4.70]                # five readings, in V, on the 20 V range
amps = [1.003, 1.001, 1.004, 1.002, 1.002]            # and in mA, on the 2 mA range

def summary(readings, rng):
    n = len(readings); m = sum(readings) / n
    s = math.sqrt(sum((r - m) ** 2 for r in readings) / (n - 1))
    a = s / math.sqrt(n)                              # from the scatter
    b = standard(limit(m, rng))                       # from the manual
    # TODO 2: add both as squares, and take the root
    u = a
    print(f"  mean {m:.4f}   scatter {a:.4f}   manual {b:.4f}   together {u:.4f}")
    return m, u

print("voltage, in V"); V, uV = summary(volts, "20 V")
print("current, in mA"); I, uI = summary(amps, "2 mA")

R = V / I * 1000
# TODO 3: for a product or a quotient, add the relative uncertainties as squares
uR = 0.0
print(f"\nR = {R:.1f} ohm, with a standard uncertainty of {uR:.1f}")
print(f"write it like this: R = ({R / 1000:.2f} ± {2 * uR / 1000:.2f}) kilohm, k = 2")
print("the ring colours say 4.7 k ± 5%:", "that fits" if abs(R - 4700) <= 0.05 * 4700 + 2 * uR else "that doesn't fit")

random.seed(1)                                        # check it with 20,000 pretend experiments
r = []
for _ in range(20000):
    v = V + random.uniform(-1, 1) * limit(V, "20 V"); i = I + random.uniform(-1, 1) * limit(I, "2 mA")
    r.append(v / i * 1000)
m = sum(r) / len(r); print(f"\n20,000 pretend experiments: spread {math.sqrt(sum((x - m) ** 2 for x in r) / len(r)):.1f} ohm")

print("\nwhich range is better for 1.5 V?")
for rng in ("2 V", "20 V"): print(f"  {rng:5} range: ± {limit(1.5, rng) * 1000:.1f} mV")
part = [(uV / V) ** 2, (uI / I) ** 2]
if sum(part): print(f"\nthe current causes {100 * part[1] / sum(part):.0f}% of the uncertainty. Improve that first.")
