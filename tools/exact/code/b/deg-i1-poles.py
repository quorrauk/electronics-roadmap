# Type a filter's poles and zeros, and see its map, its response and whether it's stable.
import cmath, math

RATE = 1000                       # samples a second

def poly(roots):                  # (z - r1)(z - r2)... written out as a list of numbers
    c = [1.0]
    for r in roots:
        c = [a - r * b for a, b in zip(c + [0], [0] + c)]
    return [x.real if isinstance(x, complex) else x for x in c]

def response(zeros, poles, hz):   # how much of a tone gets through
    # TODO 1: put z on the unit circle at this frequency, then multiply the distances to the zeros and divide by those to the poles
    return 0.0

def stable(poles):
    # TODO 2: true if every pole is inside the unit circle
    return None

def pair(radius, hz):             # two points, one above the axis and one below it
    p = cmath.rect(radius, 2 * math.pi * hz / RATE)
    return [p, p.conjugate()]

def draw(zeros, poles):
    for row in range(8, -9, -1):
        line = ""
        for col in range(-16, 17):
            here = complex(col / 13, row / 6.5)
            ch = "." if abs(abs(here) - 1) < 0.05 else " "
            if any(abs((here - q).real) < 0.039 and abs((here - q).imag) < 0.078 for q in zeros): ch = "O"
            if any(abs((here - p).real) < 0.039 and abs((here - p).imag) < 0.078 for p in poles): ch = "X"
            line += ch
        print("   " + line)

filters = {
    "average of two": ([-1], [0]),
    "leaky average, a = 0.9": ([0], [0.9]),
    "hum trap at 50 Hz": (pair(1, 50), pair(0.95, 50)),
    "bell at 100 Hz": ([0, 0], pair(0.99, 100)),
    "bell, pushed too far": ([0, 0], pair(1.01, 100)),
}
for name, (zeros, poles) in filters.items():
    print("\n==", name)
    draw(zeros, poles)
    b, a = poly(zeros), poly(poles)
    print("   y[n] =", " ".join(f"{x:+.3f}x[n-{i}]" for i, x in enumerate(b) if abs(x) > 1e-9),
          " ".join(f"{-x:+.3f}y[n-{i}]" for i, x in enumerate(a) if i and abs(x) > 1e-9))
    top = max(response(zeros, poles, f) for f in range(0, 501)) or 1
    for hz in (0, 25, 50, 75, 100, 200, 500):
        g = response(zeros, poles, hz) / top
        print(f"   {hz:4} Hz  {g:6.3f}  " + "#" * round(40 * g))
    print("   stable:", stable(poles))
