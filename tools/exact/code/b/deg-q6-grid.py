# A grid of three nodes. Power stations at A and B, a town at C. Everything "per unit": 1.0 = 100 MW, or full voltage.
import cmath, math

lines = {("A", "B"): 0.02 + 0.10j, ("A", "C"): 0.03 + 0.15j, ("B", "C"): 0.02 + 0.12j}      # impedances
LIMIT = {("A", "B"): 1.0, ("A", "C"): 1.0, ("B", "C"): 1.0}

def flow(v, x, y):                               # the power that enters a line at x and goes to y
    z = lines.get((x, y)) or lines[(y, x)]
    current = (v[x] - v[y]) / z
    # TODO 1: power P + jQ is the voltage times the conjugate of the current.
    return 0j

def solve(town, station_b, capacitors=0.0, out=None):
    """town and station_b: power P + jQ. capacitors: reactive power made in the town. out: a line that has failed."""
    net = {k: z for k, z in lines.items() if k != out}
    v = {"A": 1.0 + 0j, "B": 1.0 + 0j, "C": 1.0 + 0j}
    wanted = {"B": station_b, "C": -(town - 1j * capacitors)}
    for _ in range(500):                         # guess, correct, repeat
        for n in ("B", "C"):
            near = [(b if a == n else a, 1 / z) for (a, b), z in net.items() if n in (a, b)]
            into = (wanted[n] / v[n]).conjugate()                     # the current that must flow in here
            v[n] = (into + sum(v[m] * y for m, y in near)) / sum(y for _, y in near)
    return v, net

def report(title, town, station_b, **more):
    v, net = solve(town, station_b, **more)
    print(f"\n{title}")
    for n in "ABC":
        print(f"  {n}: {abs(v[n]):.3f} of full voltage, {math.degrees(cmath.phase(v[n])):6.2f} deg")
    lost = 0
    for (x, y) in net:
        s = flow(v, x, y)
        lost += (s + flow(v, y, x)).real
        full = abs(s) / LIMIT[(x, y)] * 100
        print(f"  {x} to {y}: {s.real * 100:6.1f} MW {s.imag * 100:6.1f} MVAr, {full:4.0f}% {'OVERLOADED' if full > 100 else ''}")
    print(f"  lost as heat: {lost * 100:.1f} MW")

TOWN = 1.2 + 0.6j                                # 120 MW, and 60 MVAr for motors and transformers
report("1. Normal day", TOWN, 0.6 + 0j)
report("2. With 60 MVAr of capacitors in the town", TOWN, 0.6 + 0j, capacitors=0.6)
report("3. The line from A to C has failed", TOWN, 0.6 + 0j, capacitors=0.6, out=("A", "C"))
# TODO 2: write a case 4. The line has still failed, but no other line is above 100%.
