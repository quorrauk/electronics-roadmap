# A small solar panel: its curve, its best point, and a tracker that finds it.
from math import exp, log

CELLS = 12          # cells in series
VOC, ISC = 7.0, 0.20   # open-circuit volts and short-circuit amps in full sun
NVT = 1.4 * 0.0259 * CELLS   # ideality x thermal voltage x cells
I0 = ISC / (exp(VOC / NVT) - 1)

def current(v, sun=1.0):
    """Light pushes a steady current one way. The cells' own diodes leak some of it back."""
    return ISC * sun - I0 * (exp(v / NVT) - 1)

print("volts   mA    mW")
for step in range(0, 15):
    v = step / 2
    i = max(current(v), 0)
    print(f"{v:4.1f}  {i * 1000:5.0f} {v * i * 1000:5.0f}  " + "#" * round(v * i * 40))

def best(sun):
    return max((v / 1000 * current(v / 1000, sun), v / 1000) for v in range(1, 7000))

for sun in (1.0, 0.5, 0.1):
    p, v = best(sun)
    print(f"sun {sun:4.0%}: best {p * 1000:4.0f} mW at {v:.2f} V, {current(v, sun) * 1000:.0f} mA, load {v / current(v, sun):.0f} ohms")
p, v = best(1.0)
print(f"fill factor {p / (VOC * ISC):.2f}")

# Perturb and observe: nudge the voltage, keep going if the power rose, turn round if it fell.
v, step, last = 3.0, 0.1, 0.0
print("\nstep  sun   volts   mW")
for k in range(60):
    sun = 1.0 if k < 40 else 0.5
    p = v * max(current(v, sun), 0)
    if k % 5 == 0:
        print(f"{k:3d}  {sun:4.0%}   {v:4.1f}  {p * 1000:5.0f}")
    if p < last:
        step = -step
    last = p
    v += step
