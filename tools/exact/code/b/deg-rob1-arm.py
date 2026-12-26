# An arm with two joints: from a place to its angles, and what happens when it's stretched out.
import math
A, B = 80.0, 80.0                                 # mm: upper arm and forearm

def place(s, e):                                  # forward: angles in degrees -> where the pen is
    s, e = math.radians(s), math.radians(e)
    return A * math.cos(s) + B * math.cos(s + e), A * math.sin(s) + B * math.sin(s + e)

def angles(x, y):                                 # backwards: where the pen should be -> shoulder and elbow
    d2 = x * x + y * y
    # TODO 1: c = (d2 - A*A - B*B) / (2*A*B). If c isn't between -1 and 1, give back None: out of reach. The elbow is acos(c)
    e = 1.0
    # TODO 2: the shoulder = atan2(y, x) - atan2(B * sin(e), A + B * cos(e))
    s = 0.0
    return math.degrees(s), math.degrees(e)

print("There and back again:")
for x, y in ((100, 50), (60, 100), (0, 120), (150, 0), (170, 0)):
    a = angles(x, y)
    if a is None: print(f"  ({x}, {y}): out of reach")
    else:
        u, v = place(*a); print(f"  ({x}, {y}): shoulder {a[0]:6.1f}, elbow {a[1]:6.1f} degrees -> ({u:.1f}, {v:.1f})  " + ("ok" if math.hypot(u - x, v - y) < 0.1 else "WRONG"))

def effort(x, y):                                 # how many degrees a second for 10 mm a second straight outwards?
    a = angles(x, y); d = math.hypot(x, y); b = angles(x + x / d, y + y / d)
    return max(abs(b[0] - a[0]), abs(b[1] - a[1])) * 10 if a and b else float("inf")
print("\nMoving outwards at 10 mm a second, the faster joint has to turn at:")
for d in (60, 100, 140, 155, 158): print(f"  at {d:3} mm: {effort(d, 0):6.1f} degrees a second")

print("\nA servo is right to about 1 degree. What does that do to the pen?")
for d in (60, 110, 158):
    s, e = angles(d, 0); x, y = place(s, e)
    print(f"  at {d:3} mm: {max(math.hypot(place(s + i, e + j)[0] - x, place(s + i, e + j)[1] - y) for i in (-1, 1) for j in (-1, 1)):.1f} mm at worst")
