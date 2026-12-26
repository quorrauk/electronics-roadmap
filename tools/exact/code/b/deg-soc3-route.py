# Place and route: find good places for 25 cells, and then a way for each wire.
import math, random
from collections import deque
random.seed(1)

NAMES = "ABCDEFGHIJKLMNOPQRSTUVWXY"
NETS = ["AFK", "BGT", "CLP", "DAN", "EJ", "FOU", "GMC", "HKW", "IDX", "JPB", "LEV", "MHQ", "NIR", "OS", "PY", "QT", "RUX", "SVY", "WS"]        # which cells are joined
SIDE = 5                                             # 5 x 5 places

def length(place, net):                              # half of the way around the box that holds all its cells
    xs, ys = [place[c][0] for c in net], [place[c][1] for c in net]
    return max(xs) - min(xs) + max(ys) - min(ys)
def total(place): return sum(length(place, n) for n in NETS)

def anneal(place, hot=3.0, cold=0.05, tries=15000):
    place = dict(place); now = total(place)
    for k in range(tries):
        T = hot * (cold / hot) ** (k / tries); a, b = random.sample(NAMES, 2)
        place[a], place[b] = place[b], place[a]; new = total(place)
        # TODO 1: keep the swap if new <= now, or by luck: random.random() < exp(-(new - now) / T)
        keep = new <= now
        if keep: now = new
        else: place[a], place[b] = place[b], place[a]
    return place, now

start = {c: (i % SIDE, i // SIDE) for i, c in enumerate(NAMES)}
print(f"In the order of the alphabet: {total(start)} units of wire")
only_better = [anneal(start, hot=1e-9, cold=1e-9, tries=4000)[1] for _ in range(10)]
print(f"Only swaps that help, 10 tries: between {min(only_better)} and {max(only_better)}")
best, wire = min((anneal(start) for _ in range(3)), key=lambda r: r[1])
print(f"Hot at first, then cooling:    {wire}")
for y in range(SIDE): print("   ", " ".join(next(c for c in NAMES if best[c] == (x, y)) for x in range(SIDE)))

# Now the wires. Each cell has four pins, one for each of its nets. Two layers: 0 runs left and right, 1 up and down
GRID = 7 * SIDE - 1
def corner(c): return best[c][0] * 7 + 1, best[c][1] * 7 + 1
def pin(c, net):
    k = [n for n in NETS if c in n].index(net); x, y = corner(c)
    return x + 3 * (k % 2), y + 3 * (k // 2)
def route(nets):
    used, paths = {}, {}
    pins = {pin(c, n): n for n in NETS for c in n}
    for net in nets:
        tree = {(*pin(net[0], net), 0), (*pin(net[0], net), 1)}
        for c in net[1:]:
            goal = pin(c, net); came = {s: None for s in tree}; todo = deque(tree); end = None
            while todo:                              # a wave runs out from the wire that's there, until it finds the goal
                s = todo.popleft(); x, y, z = s
                if (x, y) == goal: end = s; break
                # TODO 2: the neighbours: on layer 0 left and right, on layer 1 up and down, and in both cases the same place on the other layer
                near = []
                for q in near:
                    if 0 <= q[0] < GRID and 0 <= q[1] < GRID and q not in came and used.get(q, net) == net and pins.get(q[:2], net) == net: came[q] = s; todo.append(q)
            if end is None: return net, paths
            while end is not None: tree.add(end); end = came[end]
        for s in tree: used[s] = net
        paths[net] = tree
    return None, paths

order = sorted(NETS, key=lambda n: length(best, n)); fail, paths = route(order)
for _ in range(200):                                 # if one doesn't fit: let it go first, and begin again
    if fail is None: break
    order.remove(fail); order.insert(0, fail); fail, paths = route(order)
print(f"\n{len(paths)} of {len(NETS)} nets are routed" + ("" if fail is None else f", {fail} doesn't fit"))
print(f"Squares of wire: {sum(len({s for s in t}) for t in paths.values())}, holes between the layers: {sum(sum((x, y, 1) in t for x, y, z in t if z == 0) for t in paths.values())}")
show = {}
for net, t in paths.items():
    for x, y, z in t: show[x, y] = "+" if (x, y, 1 - z) in t else "-" if z == 0 else "|" if show.get((x, y)) != "-" else "#"
for y in range(GRID): print("   ", "".join(next((c for c in NAMES if (corner(c)[0] + 1, corner(c)[1] + 1) == (x, y)), show.get((x, y), ".")) for x in range(GRID)))
