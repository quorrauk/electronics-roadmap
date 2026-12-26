# Three fixed coils make a field that turns. A squirrel cage runs after it.
import cmath, math

def field(ia, ib, ic):
    """Each coil pushes along its own direction: 0, 120 and 240 degrees. Add the three arrows."""
    turn = cmath.exp(2j * math.pi / 3)
    # TODO 1: ia along 1, ib along turn, ic along turn squared.
    return 0j

print("  time   ia     ib     ic     field")
for step in range(0, 360, 45):
    w = math.radians(step)
    ia, ib, ic = math.cos(w), math.cos(w - 2 * math.pi / 3), math.cos(w + 2 * math.pi / 3)
    b = field(ia, ib, ic)
    print(f"{step:5} {ia:6.2f} {ib:6.2f} {ic:6.2f}   {abs(b):4.2f} at {round(math.degrees(cmath.phase(b))) % 360:5} deg")

w = math.radians(45)
b = field(math.cos(w), math.cos(w + 2 * math.pi / 3), math.cos(w - 2 * math.pi / 3))
print(f"b and c swapped, at 45: field at {round(math.degrees(cmath.phase(b))) % 360} deg")

# A small induction motor, one phase of its equivalent circuit (24 V, 50 Hz, 4 poles)
V, F, POLES = 24.0, 50.0, 4
R1, X1, R2, X2 = 1.0, 2.0, 1.2, 2.0             # ohms: stator, its leakage, rotor, its leakage

def slip(rpm):
    sync = 120 * F / POLES
    # TODO 2: how far does the rotor lag behind the field, as a part of the field's speed?
    return 0.0

def torque(rpm):                                 # newton metres, all three phases
    s = slip(rpm)
    if abs(s) < 1e-9: return 0.0
    i = V / complex(R1 + R2 / s, X1 + X2)
    return 3 * abs(i)**2 * R2 / s / (2 * math.pi * 120 * F / POLES / 60)

print("\n  rpm   slip   rotor sees   torque")
for rpm in (0, 300, 600, 900, 1050, 1200, 1350, 1425, 1500, 1600):
    t = torque(rpm)
    print(f"{rpm:5} {slip(rpm):6.2f} {abs(slip(rpm)) * F:8.1f} Hz {t:8.2f} Nm {'#' * max(0, round(t * 25))}")
