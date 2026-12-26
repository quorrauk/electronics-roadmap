# A wall that isn't there. A motor pushes back as soon as you're inside. Push 1,000 times a second, or it buzzes.
import math
STEP = 5e-5                                       # the real world, in tiny steps
MASS = 0.05; RUB = 0.6                             # knob and finger: kg, and N for each m/s
SEES = 0.00002                                    # the sensor knows the place only in steps of 0.02 mm

def push(x, v, k, b):                             # x: how deep you're in the wall (m). k: N for each m. b: N for each m/s
    if x <= 0: return 0.0
    # TODO 1: a spring pushes out, k * x. A damper slows you down, b * v. But a wall never pulls: not below 0
    return 0.0

def touch(k, b=0.0, every=0.001, hand=2.0, seconds=2.5):   # a finger presses with 2 N. The computer looks only now and then
    x, v, f, look, seen, old = -0.001, 0.0, 0.0, 0.0, [], -0.001
    for i in range(int(seconds / STEP)):
        t = i * STEP
        if t >= look: see = round(x / SEES) * SEES; f = push(see, (see - old) / every, k, b); old = see; look += every
        v += (hand - f - RUB * v) / MASS * STEP; x += v * STEP
        if t > seconds - 0.3: seen.append(x)
    return max(seen) - min(seen), sum(seen) / len(seen)

def feel(shake): return "solid" if shake < 5e-5 else "tingles" if shake < 5e-4 else "BUZZES"
def edge(b=0.0, every=0.001):                     # the stiffest calm wall, found by halving
    lo, hi = 20.0, 30000.0
    for _ in range(11):
        mid = math.sqrt(lo * hi); lo, hi = (mid, hi) if touch(mid, b, every)[0] < 2e-4 else (lo, mid)
    return lo

print("Looks 1,000 times a second")
for k in (100, 200, 500, 1000, 3000):
    s, deep = touch(k); print(f"  {k:5} N/m: shakes by {1000 * s:7.3f} mm   {feel(s)}" + (f", you sink in {1000 * deep:.1f} mm" if s < 5e-5 else ""))

# TODO 2: theory: the wall stays calm if the rubbing is larger than k * every / 2. Solve it for k
def stiffest(every): return 100.0
print("How stiff can it get? It depends on how often you look")
for hz in (100, 300, 1000, 5000): print(f"  {hz:5} times a second: theory {stiffest(1 / hz):6.0f} N/m, tried out {edge(every=1 / hz):6.0f}")
print("A damper in code, at 1,000 times a second")
for b in (0, 2, 5, 20, 80): print(f"  b = {b:3}: up to {edge(b):6.0f} N/m")
