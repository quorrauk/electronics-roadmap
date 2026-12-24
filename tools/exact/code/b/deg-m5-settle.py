# Simulate a capacitor charging, with smaller and smaller time steps.
import math

V, R, C = 5.0, 10_000, 100e-6      # 5 V, 10 k, 100 uF, so RC = 1 second
END = 1.0                          # stop after 1 second

def simulate(steps):
    dt = END / steps
    v = 0.0
    for _ in range(steps):
        i = (V - v) / R            # Ohm's law: the current right now
        v = v + i * dt / C         # that current adds a little voltage
    return v

true = V * (1 - math.exp(-END / (R * C)))
print("steps      dt        answer    error")
steps = 2
while steps <= 2048:
    v = simulate(steps)
    print(f"{steps:5d}  {END / steps:8.5f} s  {v:.5f} V  {(v - true) * 1000:8.3f} mV")
    steps *= 2
print(f" true               {true:.5f} V")
print(f"dt = 0.01 s gives {simulate(100):.5f} V")
