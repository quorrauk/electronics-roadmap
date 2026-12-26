# A magnet falls through a coil. What does a meter on the coil see?
import math

TURNS, RADIUS, LENGTH = 200, 0.8, 1.0    # the coil: turns, radius and length in cm
STRENGTH = 90.0                          # field of the magnet 1 cm above its middle, in mT

def flux_one_turn(z):                    # flux of a small magnet through one ring, z cm away. In µWb
    # field on the axis falls as 1/z^3. Through a ring of radius a, a dipole sends  2 pi k a² / (a² + z²)^1.5
    k = STRENGTH / 2
    return 2 * math.pi * k * RADIUS**2 / (RADIUS**2 + z * z)**1.5 * 0.1   # mT cm² x 0.1 = µWb

def linkage(z):                          # all turns together, spread over the coil's length. In mWb
    return sum(flux_one_turn(z - LENGTH / 2 + LENGTH * (i + 0.5) / 20) for i in range(20)) / 20 * TURNS / 1000

def voltage(z, speed, dt=1e-5):          # Faraday. speed in cm/s, result in mV
    # TODO: the flux now is linkage(z). A moment dt later the magnet is at z + speed * dt.
    return 0.0

DROP = 10                                # cm from where you let go to the middle of the coil
t, z, v = 0.0, -DROP, 0.0
top = bottom = area_up = area_down = 0.0
rows = []
while z < 6:
    u = voltage(z, v)
    top, bottom = max(top, u), min(bottom, u)
    if u > 0: area_up += u * 1e-4
    else: area_down += u * 1e-4
    if z > -3 and z < 3: rows.append((t, u))
    v += 981 * 1e-4; z += v * 1e-4; t += 1e-4

for k in range(0, len(rows), max(1, len(rows) // 28)):
    ms, u = rows[k][0] * 1000, rows[k][1]
    bar = round(u / max(top, -bottom, 1) * 24)
    print(f"{ms:6.1f} ms {u:7.0f} mV  " + (" " * (24 + min(bar, 0)) + "#" * abs(bar)).ljust(24) )
print(f"\nhighest {top:.0f} mV, lowest {bottom:.0f} mV")
print(f"area of the first pulse {area_up * 1000:.0f} µVs, of the second {area_down * 1000:.0f} µVs")
print(f"most flux in the coil: {linkage(0) * 1000:.0f} µWb (all turns together)")
