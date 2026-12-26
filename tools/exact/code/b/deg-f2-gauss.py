# Gauss and Stokes, checked by adding up thousands of little pieces.
import math

EPS = 8.854e-12
Q = 1e-9                                 # one nanocoulomb

def e_field(x, y, z):                    # field of a point charge at 0, 0, 0 (metres, V/m)
    r = math.sqrt(x * x + y * y + z * z)
    s = Q / (4 * math.pi * EPS * r**3)
    return (s * x, s * y, s * z)

def flux_out_of_box(field, middle, half, n=60):
    """Add up field x area over the six sides. Outwards counts as plus."""
    step = 2 * half / n
    total = 0.0
    for axis in range(3):
        for side in (-1, 1):
            for i in range(n):
                for j in range(n):
                    p = [0, 0, 0]
                    p[axis] = side * half
                    p[(axis + 1) % 3] = -half + (i + 0.5) * step
                    p[(axis + 2) % 3] = -half + (j + 0.5) * step
                    f = field(p[0] + middle[0], p[1] + middle[1], p[2] + middle[2])
                    # TODO 1: this little square is step wide and step high. Only the part of the
                    #         field straight through it counts: f[axis]. Outwards is plus: use side.
                    total += 0
    return total

print(f"Q / eps0 = {Q / EPS:.1f} V m\n")
print("A box of 10 cm around a charge of 1 nC:")
for name, middle in (("charge in the middle", (0, 0, 0)), ("charge near a corner", (0.04, 0.04, 0.04)), ("charge outside", (0.08, 0, 0)), ("charge far outside", (0.3, 0.1, 0))):
    print(f"  {name:22} flux {flux_out_of_box(e_field, middle, 0.05):8.1f} V m")
print("\nThe same charge, in the middle of larger boxes:")
for half in (0.05, 0.1, 0.5):
    print(f"  {200 * half:4.0f} cm: {flux_out_of_box(e_field, (0, 0, 0), half):8.1f} V m")

MU = 4e-7 * math.pi
def b_field(x, y):                       # field round a long wire with 10 A at 0, 0 (tesla)
    s = MU * 10 / (2 * math.pi * (x * x + y * y))
    return (-s * y, s * x)

def walk_round(field, middle, half, n=4000):
    """Walk once round a square, anticlockwise. Add up field x step, but only the part along your way."""
    step = 2 * half / n
    total = 0.0
    for i in range(n):
        t = -half + (i + 0.5) * step
        # TODO 2: four sides, four lines. Bottom: go right, so use the x part [0] at (middle x + t, middle y - half).
        # Then the right side going up, the top going left (minus!), and the left side going down (minus!).
        total += 0
    return total

print(f"\nmu0 x 10 A = {MU * 10 * 1e6:.2f} uT m")
for name, middle in (("wire inside", (0, 0)), ("wire near the edge", (0.045, 0)), ("wire outside", (0.08, 0))):
    print(f"  {name:22} round trip {walk_round(b_field, middle, 0.05) * 1e6:6.2f} uT m")
