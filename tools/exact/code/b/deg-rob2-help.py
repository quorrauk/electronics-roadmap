# A robot that helps without taking over: it guesses what you want, and helps as much as it's sure.
import math, random

THINGS = {"cup": (300, 200), "phone": (320, 0), "book": (250, -220)}         # mm, on the table

def drive(want, helps, seed, shake=0.7, listed=True):
    rnd = random.Random(seed); x = y = 0.0; belief = {n: 1 / len(THINGS) for n in THINGS}; path = 0.0
    goal = THINGS[want] if listed else (120, 280)                            # something the robot doesn't know about
    for step in range(1, 400):
        a = math.atan2(goal[1] - y, goal[0] - x) + rnd.gauss(0, shake)       # what the hand on the stick says, with a tremor
        ux, uy = math.cos(a), math.sin(a)
        for n, (gx, gy) in THINGS.items():
            d = math.hypot(gx - x, gy - y) or 1; fits = ((gx - x) * ux + (gy - y) * uy) / d       # 1: straight at it. -1: away from it
            # TODO 1: Bayes: multiply belief[n] by exp(2 * fits)
            pass
        total = sum(belief.values()); belief = {n: max(b / total, 0.01) for n, b in belief.items()}
        best = max(belief, key=belief.get); gx, gy = THINGS[best]; d = math.hypot(gx - x, gy - y) or 1
        # TODO 2: how much to help: 0 if belief[best] is below 0.5, rising to 0.8 when it's 1
        much = 0.0
        vx, vy = (1 - much) * ux + much * (gx - x) / d, (1 - much) * uy + much * (gy - y) / d
        x += 5 * vx; y += 5 * vy; path += 5 * math.hypot(vx, vy)
        if math.hypot(goal[0] - x, goal[1] - y) < 12: return step, path, best, belief[best]
    return None, path, best, belief[best]

def many(want, helps, **k):
    r = [drive(want, helps, s, **k) for s in range(200)]; ok = [q for q in r if q[0]]
    return 100 * len(ok) / len(r), sum(q[0] for q in ok) / len(ok) if ok else 0, sum(q[1] for q in ok) / len(ok) if ok else 0

print("200 tries with a trembling hand. Steps to the goal, and the length of the way:")
for want in THINGS:
    straight = math.hypot(*THINGS[want])
    for helps in (False, True):
        ok, steps, path = many(want, helps)
        print(f"  {want:6} {'with help   ' if helps else 'without help'} {ok:4.0f}% get there, {steps:4.0f} steps, {path / straight:.2f} times the straight way")

print("\nHow soon does it know?")
rnd = [drive("cup", True, s) for s in range(200)]
print(f"  at the end it named the cup in {100 * sum(r[2] == 'cup' for r in rnd) / 200:.0f}% of tries")

print("\nAnd if you want something it doesn't know?")
for helps in (False, True):
    ok, steps, _ = many("cup", helps, listed=False)
    print(f"  {'with help   ' if helps else 'without help'} {ok:4.0f}% get there")
