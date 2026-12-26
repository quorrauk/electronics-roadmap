# A circuit simulator in small steps. L, C and R in series, with the capacitor charged to 5 V.
import math
L, C, R = 10e-3, 1e-6, 10.0            # henries, farads, ohms
T = 2e-3                               # simulate 2 ms

def exact(t):
    a, w0 = R / (2 * L), 1 / math.sqrt(L * C)
    w = math.sqrt(w0 * w0 - a * a)
    return 5 * math.exp(-a * t) * (math.cos(w * t) + a / w * math.sin(w * t))

def slope(v, i):                       # how fast the capacitor's volts and the current change
    # TODO 1: the current i flows out of the capacitor and through L and R
    return 0, 0

def euler(steps):
    dt, v, i, worst = T / steps, 5.0, 0.0, 0
    for k in range(steps):
        dv, di = slope(v, i)
        v, i = v + dv * dt, i + di * dt
        worst = max(worst, abs(v - exact((k + 1) * dt)))
    return worst

def midpoint(steps):
    # TODO 2: use the slope half way through each step, and not the one at its start
    return 0

print("steps    Euler's worst error    midpoint's worst error")
for steps in (500, 1000, 2000, 4000, 8000):
    print(f"{steps:5}    {euler(steps):14.4f} V    {midpoint(steps):16.4f} V")

# A diode and a resistor from 5 V: no formula gives the voltage, so guess and improve.
def diode_volts():
    # TODO 3: Newton's method on f(v) = (5 - v) / 1000 - 1e-14 * (exp(v / 0.02585) - 1)
    return 0
print(f"Diode: {diode_volts():.4f} V")
