# The field of a small magnet, and the two questions you can ask at any point of a field:
# does it spread out here (divergence)? does it turn here (curl)?
import math

def magnet(x, y, z):                     # a small magnet at 0, 0, 0 that points up (z). Result in mT, places in cm
    r = math.sqrt(x * x + y * y + z * z)
    return (100 * 3 * z * x / r**5, 100 * 3 * z * y / r**5, 100 * (3 * z * z - r * r) / r**5)

def charge(x, y, z):                     # the electric field of a charge spread evenly in a ball of 1 cm
    r = math.sqrt(x * x + y * y + z * z)
    s = 1 if r < 1 else 1 / r**3
    return (s * x, s * y, s * z)

def whirl(x, y, z):                      # the field round a thick wire (radius 1 cm) that runs along z
    r2 = x * x + y * y
    s = 1 if r2 < 1 else 1 / r2
    return (-s * y, s * x, 0)

H = 0.001
def slope(field, which, along, at):      # how fast one component changes as you walk along one axis
    a, b = list(at), list(at)
    a[along] += H; b[along] -= H
    return (field(*a)[which] - field(*b)[which]) / (2 * H)

def div(field, at):
    # TODO 1: add three slopes: x along x, y along y, z along z. (x is 0, y is 1, z is 2.)
    return 0.0

def curl_z(field, at):                   # the part of the curl that points along z
    # TODO 2: how fast y grows along x, minus how fast x grows along y.
    return 0.0

print("Straight above the magnet:")
for z in (1, 2, 3, 4, 6, 8):
    print(f"  {z} cm: {magnet(0, 0, z)[2]:7.2f} mT")

print("\nWhich way does it point? The magnet is in the middle, seen from the side.")
names = "→↗↑↖←↙↓↘"
for row in range(4, -5, -1):
    line = ""
    for col in range(-8, 9, 2):
        if row == 0 and col == 0: line += " ■ "; continue
        bx, _, bz = magnet(col / 2, 0, row / 2 + 1e-9)
        line += f" {names[round(math.atan2(bz, bx) / (math.pi / 4)) % 8]} "
    print(line)

print("\nfield    place              div     curl z")
for name, f, places in (("magnet", magnet, [(1, 1, 2), (0.5, 0, 3)]), ("charge", charge, [(0.3, 0.2, 0.1), (2, 1, 1)]), ("whirl", whirl, [(0.3, 0.2, 0), (2, 1, 0)])):
    for at in places:
        print(f"{name:8} {str(at):16} {div(f, at):7.3f} {curl_z(f, at):8.3f}")
