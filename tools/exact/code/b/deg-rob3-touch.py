# What happens when a robot arm meets your hand? Stiff against soft.
import math

HAND_K, HAND_M = 25000.0, 0.6                     # a hand resting on a table: N/m, kg
def meet(stiffness, mass, speed, cap=None):       # the arm wants to go on, your hand is in the way. Gives the greatest force
    x, v, want, top, late = 0.0, speed, 0.0, 0.0, 0.0
    dt, damp = 1e-5, 2 * 0.7 * math.sqrt(stiffness * mass)
    for k in range(60000):                        # 0.6 s
        want += speed * dt
        # TODO 1: a virtual spring and a virtual damper: push = stiffness * (want - x) + damp * (speed - v). And never above cap, if there is one
        push = 0.0
        touch = HAND_K * x + 60 * v if x > 0 else 0.0
        v += (push - touch) / mass * dt; x += v * dt
        top = max(top, touch)
        if k > 40000: late = max(late, touch)
    return top, late

print("An arm meets a hand on a table. First knock and later push, in newtons:")
for name, a in (("stiff, 2 kg, 0.5 m/s", (20000, 2.0, 0.5)), ("soft, 2 kg, 0.5 m/s", (200, 2.0, 0.5)), ("soft, 0.5 kg, 0.5 m/s", (200, 0.5, 0.5)),
                ("soft, 0.5 kg, 0.25 m/s", (200, 0.5, 0.25)), ("stiff, but 20 N at most", (20000, 0.5, 0.25, 20))):
    top, late = meet(*a); print(f"  {name:26} knock {top:5.0f}   later {late:5.0f}   " + ("fine for a hand" if top < 280 and late < 140 else "TOO MUCH"))

print("\nBy a formula: speed x root of (hand's stiffness x moving mass)")
for m, v in ((2.0, 0.5), (0.5, 0.5), (0.5, 0.25)):
    # TODO 2: the energy 1/2 m v^2 goes into the spring 1/2 k x^2, and the force is k x. So: v * sqrt(k * m)
    f = 0.0
    print(f"  {m} kg at {v} m/s: {f:4.0f} N")
