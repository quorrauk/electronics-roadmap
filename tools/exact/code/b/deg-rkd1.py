# Which motor does an arm need? Holding still is one thing. Moving quickly is another.
import math
L1, L2 = 0.12, 0.10                               # upper arm and forearm, in m
M1, M2 = 0.06, 0.04                               # their masses in kg, each in the middle
ELBOW, LOAD = 0.055, 0.05                         # the elbow's servo, and what's in the hand, in kg
G = 9.81; KGCM = 100 / G                          # N·m into the kg·cm of servo adverts

def hold(a, b):                                   # torque at shoulder and elbow, just to hold still. a, b: angles above the horizon and the upper arm
    elbow = G * math.cos(a + b) * (M2 * L2 / 2 + LOAD * L2)
    shoulder = elbow + G * math.cos(a) * L1 * (M1 / 2 + ELBOW + M2 + LOAD)
    return shoulder, elbow

def move(t, seconds, a0, a1):                     # a soft start and stop: angle, speed, acceleration
    s = min(1, t / seconds); d = a1 - a0
    return a0 + d * (3 * s * s - 2 * s ** 3), d * (6 * s - 6 * s * s) / seconds, d * (6 - 12 * s) / seconds ** 2

def swing(seconds, a0=0.0, a1=math.radians(80), b=math.radians(10)):   # the shoulder lifts, the elbow stays bent by b
    # how hard it is to turn: mass * distance², for everything that turns with the shoulder
    r = lambda d: L1 ** 2 + d ** 2 + 2 * L1 * d * math.cos(b)              # shoulder to a point on the forearm, squared
    turn1 = M1 * L1 ** 2 / 3 + ELBOW * L1 ** 2 + M2 * (r(L2 / 2) + L2 ** 2 / 12) + LOAD * r(L2)
    worst = fast = 0.0
    for i in range(201):
        a, v, acc = move(i / 200 * seconds, seconds, a0, a1)
        need = hold(a, b)[0] + turn1 * acc
        worst = max(worst, abs(need)); fast = max(fast, abs(v))
    return worst, math.degrees(fast), turn1

print("Holding still, in kg·cm:      shoulder   elbow")
for name, a, b in (("stretched out", 0, 0), ("arm down, forearm level", -90, 90), ("up at 60°, forearm level", 60, -60), ("straight up", 90, 0)):
    s, e = hold(math.radians(a), math.radians(b)); print(f"  {name:26} {s * KGCM:7.2f} {e * KGCM:8.2f}")
print("\nLifting by 80°")
for sec in (2.0, 1.0, 0.5, 0.3, 0.2):
    w, v, j = swing(sec); print(f"  in {sec:.1f} s: needs up to {w * KGCM:5.2f} kg·cm and {v:4.0f}° a second")
print(f"  (hard to turn: {j * 1000:.1f} g·m²)")
print("\nServos: stall torque, and speed with no load, from their sheets")
for name, stall, speed in (("SG90", 1.8, 600), ("MG996R", 9.4, 350), ("DS3218", 19.0, 375)):
    line = f"  {name:8}"
    for sec in (2.0, 1.0, 0.5):
        need, v, _ = swing(sec); left = max(0.0, stall * (1 - v / speed))      # the faster it turns, the weaker it gets
        line += f"   in {sec} s: has {left:4.1f}, half of it is {'enough ' if left / 2 > need * KGCM else 'too weak'}"
    print(line)
