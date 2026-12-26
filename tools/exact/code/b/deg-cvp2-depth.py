# Two eyes: find how far away everything is, and then the floor, although some of it is wrong.
import random
random.seed(5)
W, H, F, B = 128, 80, 120.0, 0.12                   # pixels, pixels, focal length in pixels, distance between the cameras in m

def true_depth(x, y):                             # a floor that runs away from us, and a box standing on it
    if 48 <= x < 80 and 20 <= y < 52: return 1.2
    return 120 * 0.5 / (y - 8) if y > 26 else 3.3  # the cameras are half a metre above the floor. Behind it is a wall

texture = [[random.randrange(256) for _ in range(W + 30)] for _ in range(H)]
right = [[texture[y][x] for x in range(W)] for y in range(H)]
left = [[random.randrange(256) for _ in range(W)] for _ in range(H)]          # what only the left eye sees stays noise
for y in range(H):
    for x in sorted(range(W), key=lambda x: -true_depth(x, y)):               # far things first, near ones cover them
        k = x - round(F * B / true_depth(x, y))
        if k >= 0: left[y][x] = min(255, max(0, right[y][k] + round(random.gauss(0, 12))))

def shift(x, y, size=2, most=17):                  # by how many pixels does this place move between the two pictures?
    best, win = None, 0
    for d in range(most + 1):
        # TODO 1: cost = the sum of |left[y + j][x + i] - right[y + j][x + i - d]| for i and j from -size to size
        cost = d
        if best is None or cost < best: best, win = cost, d
    return win

points, good, n = [], 0, 0                        # (across, down, away), in metres
for y in range(2, H - 2, 4):
    row = ""
    for x in range(20, W - 2, 3):
        d = shift(x, y); n += 1; good += d == round(F * B / true_depth(x, y)); row += "." if d == 0 else "0123456789abcdefgh"[d]
        # TODO 2: away = F * B / d, if d isn't 0
        away = 1.0
        if away < 5: points.append(((x - W / 2) * away / F, (y - 8) * away / F, away))
    print("  ", row)                             # each sign is a shift: 1 to 9, then a = 10, b = 11 ...
print(f"{100 * good / n:.0f}% of the shifts are right. A shift of 1 more pixel at 1.2 m means {F * B / 12 - F * B / 13:.2f} m, at 3.6 m it means {F * B / 4 - F * B / 5:.2f} m")

def plane(p, q, r):                               # down = a * across + b * away + c, through three points
    (x1, y1, z1), (x2, y2, z2), (x3, y3, z3) = p, q, r
    D = (x2 - x1) * (z3 - z1) - (x3 - x1) * (z2 - z1)
    if abs(D) < 1e-6: return None
    a = ((y2 - y1) * (z3 - z1) - (y3 - y1) * (z2 - z1)) / D; b = ((x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1)) / D
    return a, b, y1 - a * x1 - b * z1
def near(P, limit=0.03): return [p for p in points if abs(P[0] * p[0] + P[1] * p[2] + P[2] - p[1]) < limit]

best = (0.0, 0.0, 0.0)
for _ in range(400):                              # RANSAC: three points by chance, and all others vote
    P = plane(*random.sample(points, 3))
    # TODO 3: keep P as best if more points lie near it than near the best one so far
    pass
print(f"\nBy the mean of all points, the 'floor' is {sum(p[1] for p in points) / len(points):.2f} m below the cameras")
print(f"By a vote: {best[2]:.2f} m below, sloping by {best[1]:+.2f} for each metre away. {len(near(best))} of {len(points)} points agree. (Really 0.50 and 0)")
