# Two linked RC circuits: their natural speeds from the matrix, then by stepping through time.
import math

R1, R2 = 10e3, 10e3          # ohms: pin to A, and A to B
C1, C2 = 100e-6, 100e-6      # farads: A to ground, and B to ground

# With the input at 0 V:  d/dt [a, b] = M [a, b]
M = [[-(1 / R1 + 1 / R2) / C1, 1 / (R2 * C1)],
     [1 / (R2 * C2),          -1 / (R2 * C2)]]

trace = M[0][0] + M[1][1]
det = M[0][0] * M[1][1] - M[0][1] * M[1][0]
root = math.sqrt(trace * trace - 4 * det)
modes = []
for value in ((trace + root) / 2, (trace - root) / 2):
    ratio = (value - M[0][0]) / M[0][1]          # b for each volt of a
    modes.append((value, ratio))
    print(f"eigenvalue {value:7.3f} per second -> time constant {-1 / value:.3f} s, b = {ratio:.3f} x a")

def run(a, b, name):
    print(f"\n{name}: a and b, and b / a")
    dt, t = 0.001, 0
    for step in range(3001):
        if step % 500 == 0:
            print(f"  t = {t:.1f} s   {a:6.3f} V  {b:6.3f} V   {b / a:7.3f}")
        da = M[0][0] * a + M[0][1] * b
        db = M[1][0] * a + M[1][1] * b
        a, b, t = a + da * dt, b + db * dt, t + dt

run(1, modes[0][1], "Start in the slow pattern")
run(1, modes[1][1], "Start in the fast pattern")
run(5, 5, "Start with both full")
