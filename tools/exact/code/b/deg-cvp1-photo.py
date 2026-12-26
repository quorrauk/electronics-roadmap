# Measure things in a photo taken at a slant, with a sheet of A4 paper as the ruler.
import math

PAPER = [(0, 0), (297, 0), (297, 210), (0, 210)]                             # mm: the corners of the sheet, lying flat
PHOTO = [(412, 1310), (1846, 1262), (1497, 742), (683, 758)]                 # pixels: the same corners in the photo, in the same order
PEN   = [(760, 1120), (1210, 905)]                                           # pixels: both ends of a pen on the sheet

def solve(A, b):                                  # n equations with n unknowns, by elimination
    n = len(b); M = [row[:] + [v] for row, v in zip(A, b)]
    for i in range(n):
        p = max(range(i, n), key=lambda r: abs(M[r][i])); M[i], M[p] = M[p], M[i]
        for r in range(n):
            if r != i:
                f = M[r][i] / M[i][i]; M[r] = [a - f * c for a, c in zip(M[r], M[i])]
    return [M[i][n] / M[i][i] for i in range(n)]

def homography(source, goal):                     # the eight numbers that take each source point to its goal
    A, b = [], []
    for (x, y), (u, v) in zip(source, goal):
        # TODO 1: two equations for each point: [x, y, 1, 0, 0, 0, -u*x, -u*y] = u and [0, 0, 0, x, y, 1, -v*x, -v*y] = v
        A += [[1.0 if i == len(A) else 0.0 for i in range(8)], [1.0 if i == len(A) + 1 else 0.0 for i in range(8)]]; b += [0.0, 0.0]
    return solve(A, b) + [1.0]

def use(H, p):
    x, y = p
    # TODO 2: w = H[6] x + H[7] y + 1. Then u = (H[0] x + H[1] y + H[2]) / w, and v with H[3] to H[5]
    return x, y

H = homography(PHOTO, PAPER)
print("The corners, brought back to the table:", [tuple(round(c, 1) + 0.0 for c in use(H, p)) for p in PHOTO])
a, b = (use(H, p) for p in PEN)
print(f"The pen is {math.dist(a, b):.1f} mm long")
print(f"With a simple ruler (pixels along the lower edge of the sheet): {math.dist(*PEN) * 297 / math.dist(PHOTO[0], PHOTO[1]):.1f} mm")

print("\nHow much does a slip of 3 pixels matter?")
worst = 0
for i in range(4):
    for dx, dy in ((3, 0), (-3, 0), (0, 3), (0, -3)):
        P = PHOTO[:]; P[i] = (P[i][0] + dx, P[i][1] + dy); h = homography(P, PAPER)
        worst = max(worst, abs(math.dist(use(h, PEN[0]), use(h, PEN[1])) - math.dist(a, b)))
print(f"  at a corner of the sheet: up to {worst:.1f} mm")
far = max(abs(math.dist(use(H, (PEN[0][0] + dx, PEN[0][1] + dy)), b) - math.dist(a, b)) for dx, dy in ((3, 0), (-3, 0), (0, 3), (0, -3)))
print(f"  at an end of the pen:     up to {far:.1f} mm")

print("\nAnd something that stands up from the table, seen from a height of 400 mm:")
for h in (2, 10, 30): print(f"  {h:2} mm above the sheet: it looks {100 * (400 / (400 - h) - 1):.1f}% too large")
