# From here to there, without touching a thing. A* tries the promising squares first.
import heapq, math
PLAN = """########################
#S.....#...............#
#......#...............#
#......#...#########...#
#..........#.......#...#
#......#...#.......#...#
#......#...#...#...#...#
####.###...###.#####...#
#..............#.......#
#..............#.......#
#......#####...#...#...#
#......#...........#..G#
########################""".split("\n")
H, W = len(PLAN), len(PLAN[0])
def find(c): return next((x, y) for y, r in enumerate(PLAN) for x, v in enumerate(r) if v == c)
START, GOAL = find("S"), find("G")

def near_wall(x, y):                              # how far to the nearest wall, in squares, up to 3
    return min([math.hypot(dx, dy) for dx in range(-2, 3) for dy in range(-2, 3) if not (0 <= x + dx < W and 0 <= y + dy < H) or PLAN[y + dy][x + dx] == "#"] or [3])

def guess(x, y, clever):
    # TODO 1: the straight way to the goal. Never more than the real way, or it may miss the best one
    return 0.0

def plan(clever=True, shy=0.0):                   # shy: how much it dislikes walls
    todo, cost, back, tried = [(0.0, START)], {START: 0.0}, {}, 0
    done = set()
    while todo:
        _, p = heapq.heappop(todo)
        if p in done: continue
        done.add(p); tried += 1
        if p == GOAL: break
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                q = (p[0] + dx, p[1] + dy)
                if (dx, dy) == (0, 0) or PLAN[q[1]][q[0]] == "#": continue
                # TODO 2: a slanted step must not cut a corner: both squares beside it must be free too
                pass
                c = cost[p] + math.hypot(dx, dy)
                # TODO 3: add shy / (distance to the nearest wall) for q
                pass
                if c < cost.get(q, 1e9): cost[q] = c; back[q] = p; heapq.heappush(todo, (c + guess(*q, clever), q))
    way = [GOAL]
    while way[-1] != START: way.append(back[way[-1]])
    return way[::-1], tried

def report(name, way, tried):
    length = sum(math.dist(a, b) for a, b in zip(way, way[1:])); cuts = sum(1 for a, b in zip(way, way[1:]) if a[0] != b[0] and a[1] != b[1] and "#" in (PLAN[a[1]][b[0]], PLAN[b[1]][a[0]]))
    tight = sum(near_wall(*p) <= 1 for p in way)
    print(f"{name:22} {length:5.1f} squares long, tried {tried:3}, {tight:2} squares beside a wall, {cuts} corners cut")
def show(way): print("\n".join("   " + "".join("o" if (x, y) in way and v == "." else v for x, v in enumerate(r)) for y, r in enumerate(PLAN)))
a, n = plan(False); report("tries everything", a, n)
a, n = plan(True); report("A*", a, n); show(a)
b, n = plan(True, 5.0); report("A*, shy of walls", b, n); show(b)
