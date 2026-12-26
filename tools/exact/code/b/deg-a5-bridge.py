# A load cell gives a few thousandths of a volt on top of 2.5 V. Which amplifier can see it?
import random

SUPPLY, FULL = 5.0, 0.005                  # 1 mV for each volt of supply, so 5 mV at full load

def bridge(load):                          # load from 0 to 1. Returns both outputs in volts
    return 2.5 + load * FULL / 2, 2.5 - load * FULL / 2

def one_opamp(plus, minus, tol):           # a difference amplifier with a gain of 100
    r = [x * random.uniform(1 - tol, 1 + tol) for x in (1e3, 100e3, 1e3, 100e3)]
    at_plus = plus * r[1] / (r[0] + r[1])
    return at_plus * (1 + r[3] / r[2]) - minus * r[3] / r[2]

def three_opamps(plus, minus, tol):        # two buffers with a gain of 100 for the DIFFERENCE only, then gain 1
    rg, ra, rb = [x * random.uniform(1 - tol, 1 + tol) for x in (1e3, 49.5e3, 49.5e3)]
    i = (plus - minus) / rg
    a, b = plus + i * ra, minus - i * rb
    r = [10e3 * random.uniform(1 - tol, 1 + tol) for _ in range(4)]
    return a * r[1] / (r[0] + r[1]) * (1 + r[3] / r[2]) - b * r[3] / r[2]

random.seed(1)
print("Full load should give 0.500 V. No load should give 0.")
for name, amp in (("one op-amp", one_opamp), ("three op-amps", three_opamps)):
    for tol in (0.01, 0.001):
        wrong = [amp(*bridge(0), tol) for _ in range(2000)]
        spread = (sum(v * v for v in wrong) / 2000) ** 0.5
        print(f"{name:14} {tol * 100:4} % resistors: with no load it's off by {spread * 1000:5.1f} mV, "
              f"as if {spread / 0.5 * 100:5.2f} % of full load were on it")
