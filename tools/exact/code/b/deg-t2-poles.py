# How slow may a loop run? The motor from the last lab, a gain, and the poles in z.
import cmath, math

FULL, TAU = 1800 / 255, 0.080             # counts a second for each step of drive, seconds
KP = 3.0

def poles(T, kp=KP):
    a = math.exp(-T / TAU)
    # Position and speed one step later, when the drive is held for T seconds.
    b1 = FULL * (T - TAU * (1 - a))       # how far one unit of drive pushes the position
    b2 = FULL * (1 - a)                   # ... and the speed
    f = TAU * (1 - a)                     # how far the old speed carries it
    # x' = x + f v + b1 u,  v' = a v + b2 u,  u = -kp x
    trace = (1 - kp * b1) + a
    det = (1 - kp * b1) * a + f * kp * b2
    root = cmath.sqrt(trace * trace - 4 * det)
    return (trace + root) / 2, (trace - root) / 2

print("loop time   biggest |pole|")
for ms in (5, 10, 20, 50, 100, 150, 200):
    size = max(abs(p) for p in poles(ms / 1000))
    print(f"{ms:5} ms     {size:6.3f}   {'grows: UNSTABLE' if size > 1 else 'dies away'}")

ms = 1.0
while max(abs(p) for p in poles(ms / 1000)) < 1:
    ms += 0.5
print(f"The limit is about {ms:.0f} ms.")
