# Three phases: why three wires are enough, what a neutral does, and what star and delta change.
import cmath, math

def phase(volts, degrees):                      # a sine as an arrow
    return cmath.rect(volts, math.radians(degrees))

def show(z):
    return f"{abs(z):6.1f} at {math.degrees(cmath.phase(z)):6.1f} deg"

V = 230                                          # each phase against the middle (simulated only!)
a, b, c = phase(V, 0), phase(V, -120), phase(V, 120)

def neutral_current(ia, ib, ic):
    # TODO 1: what flows back through the middle?
    return 0

def line_voltage(x, y):
    # TODO 2: the voltage between two points.
    return 0

print("Phase voltages:", show(a), "|", show(b), "|", show(c))
print("Between two lines:", show(line_voltage(a, b)))

print("\nCurrent in the neutral:")
for name, loads in (("all 23 ohm", (23, 23, 23)), ("23, 23 and 46 ohm", (23, 23, 46)), ("only one load", (23, 1e12, 1e12))):
    currents = [v / r for v, r in zip((a, b, c), loads)]
    print(f"  {name:18} phases {'  '.join(f'{abs(i):4.1f}' for i in currents)} A   neutral {abs(neutral_current(*currents)):4.1f} A")

print("\nTotal power at five moments (three loads of 23 ohm):")
for ms in (0, 2, 4, 6, 8):
    turn = cmath.exp(2j * math.pi * 50 * ms / 1000)
    p = sum((math.sqrt(2) * (v * turn).real)**2 / 23 for v in (a, b, c))
    print(f"  {ms} ms: {p:6.0f} W")

print("\nThe neutral breaks. Loads of 23, 23 and 230 ohm:")
loads = (23, 23, 230)
star = sum(v / r for v, r in zip((a, b, c), loads)) / sum(1 / r for r in loads)
for name, v in zip("abc", (a, b, c)):
    print(f"  load {name} now gets {abs(v - star):5.0f} V")

print("\nThe same three 23 ohm heaters:")
star_w = 3 * V**2 / 23
delta_w = 3 * abs(line_voltage(a, b))**2 / 23
print(f"  in star  {star_w:6.0f} W\n  in delta {delta_w:6.0f} W")
