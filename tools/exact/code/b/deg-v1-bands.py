# LED colour against forward voltage. Replace the volts with your own readings.
H = 6.626e-34      # Planck's constant, joule seconds
C = 299792458      # speed of light, metres a second
Q = 1.602e-19      # charge of one electron, coulombs

# (name, wavelength in nm, volts at about 0.7 mA). These volts are typical values, not yours.
LEDS = [("infrared", 940, 1.06), ("red", 630, 1.75), ("yellow", 590, 1.84),
        ("green", 525, 2.38), ("blue", 465, 2.62)]

print("LED        nm   photon eV   volts   gap")
points = []
for name, nm, volts in LEDS:
    ev = H * C / (nm * 1e-9) / Q
    points.append((ev, volts))
    print(f"{name:9s} {nm:4d}   {ev:6.2f}   {volts:7.2f}  {ev - volts:5.2f}")

# The best straight line: volts = slope x energy + start
n = len(points)
mx = sum(e for e, v in points) / n
my = sum(v for e, v in points) / n
slope = sum((e - mx) * (v - my) for e, v in points) / sum((e - mx) ** 2 for e, v in points)
print(f"\nvolts = {slope:.2f} x energy {my - slope * mx:+.2f}")
print(f"Planck's constant from this line: {slope * H:.2e} (the real one is {H:.2e})")

print("\nvolts")
for row in range(30, 7, -2):
    line = [" "] * 40
    for e, v in points:
        if abs(v * 10 - row) <= 1:
            line[int((e - 1) * 20)] = "o"
    print(f"{row / 10:4.1f} |" + "".join(line).rstrip())
print("     +" + "-" * 40 + "\n      1.0       1.5       2.0       2.5   photon energy, eV")
