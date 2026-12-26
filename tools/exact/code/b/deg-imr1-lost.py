# Lost in a flat. The robot knows the plan, but not where it is. 1,500 guesses drive along, and the wrong ones die out.
import math, random
random.seed(4)
PLAN = ["####################",
        "#......#...........#",
        "#......#...........#",
        "#..........#####...#",
        "#......#...#...#...#",
        "#......#...#...#...#",
        "####.###...##.##...#",
        "#..................#",
        "#..................#",
        "#.....###......##..#",
        "#.....###......##..#",
        "####################"]
W, H = len(PLAN[0]), len(PLAN)
def wall(x, y): return not (0 <= x < W and 0 <= y < H) or PLAN[int(y)][int(x)] == "#"
def look(x, y, a):                                # an echo sensor: how far to the wall? At most 8 squares
    dx, dy = math.cos(a) * 0.1, math.sin(a) * 0.1; d = 0.0
    while d < 8 and not wall(x, y): x += dx; y += dy; d += 0.1
    return d
MEMO = {}
def quick(x, y, a):                               # the same for the guesses, remembered for each quarter of a square
    k = (int(x * 4), int(y * 4), int(a * 32 / math.pi) % 64)
    if k not in MEMO: MEMO[k] = look((k[0] + 0.5) / 4, (k[1] + 0.5) / 4, (k[2] + 0.5) * math.pi / 32)
    return MEMO[k]
EYES = (0, math.pi / 2, math.pi, -math.pi / 2)    # four sensors: ahead, left, behind, right
def move(p, go, turn, s=0.08):
    a = p[2] + turn + random.gauss(0, s); g = go + random.gauss(0, s)
    return (p[0] + g * math.cos(a), p[1] + g * math.sin(a), a)

def likely(p, seen):
    if wall(p[0], p[1]): return 0.0
    # TODO 1: for each eye: e = quick(x, y, angle + eye) - seen. Multiply all exp(-e * e / 2 / 0.6 ** 2) together. Add 0.05 to each, for surprises
    return 1.0
def survive(ps, ws):                              # draw as many again: good ones often, bad ones hardly ever
    # TODO 2: random.choices(ps, ws, k=len(ps)) does just that
    return ps
def middle(ps): return (sum(p[0] for p in ps) / len(ps), sum(p[1] for p in ps) / len(ps))
def spread(ps): m = middle(ps); return math.sqrt(sum((p[0] - m[0]) ** 2 + (p[1] - m[1]) ** 2 for p in ps) / len(ps))
def draw(ps, true):
    g = [list(r) for r in PLAN]
    for p in ps:
        if not wall(p[0], p[1]) and g[int(p[1])][int(p[0])] != "#":
            c = g[int(p[1])][int(p[0])]; g[int(p[1])][int(p[0])] = "+" if c == "." else "*"
    g[int(true[1])][int(true[0])] = "R"
    return "\n".join("   " + "".join(r) for r in g)

def drive(steps=40, n=1500, kidnap=None, show=False, fresh=0.0):
    me = (2.5, 2.5, 0.0); ps = [(random.uniform(1, W - 1), random.uniform(1, H - 1), random.uniform(-math.pi, math.pi)) for _ in range(n)]; miss = []
    for k in range(steps):
        if k == kidnap: me = (17.5, 2.5, math.pi / 2)
        go, turn = (0.5, 0.0) if look(*me) > 1.3 else (0.0, math.pi / 2 if look(me[0], me[1], me[2] + math.pi / 2) > look(me[0], me[1], me[2] - math.pi / 2) else -math.pi / 2)
        me = move(me, go, turn, 0.02); seen = [look(me[0], me[1], me[2] + e) + random.gauss(0, 0.15) for e in EYES]
        ps = [move(p, go, turn) for p in ps]
        ps = survive(ps, [likely(p, seen) + 1e-12 for p in ps])
        # TODO 3: replace a part (fresh) of the guesses by new random ones, so that it can start again
        pass
        m = middle(ps); miss.append(math.hypot(m[0] - me[0], m[1] - me[1]))
        if show and k in (0, 6, steps - 1): print(f"After {k + 1} looks: spread {spread(ps):.1f} squares, wrong by {miss[-1]:.1f}\n" + draw(ps, me))
    return miss
def found(**kw): return sum(drive(**kw)[-1] < 1 for _ in range(10))
drive(show=True)
print(f"Found itself in {found()} of 10 drives")
print(f"Carried away by hand after 14 of 60 looks: {found(steps=60, kidnap=14)} of 10. With 5% fresh guesses: {found(steps=60, kidnap=14, fresh=0.05)} of 10")
