# A chip is a stack of painted rectangles. This program checks them, finds the transistors, and works out what they do.
from itertools import product

# (layer, left, bottom, right, top), in units of half the shortest transistor
INVERTER = [
    ("metal", 0, 38, 24, 44), ("metal", 0, 0, 24, 6),                       # the two supply rails
    ("p", 4, 26, 20, 34), ("n", 4, 10, 20, 16),                             # the places where transistors can be
    ("poly", 11, 7, 13, 37), ("poly", 5, 19, 13, 23),                       # the gate, and its arm to the left
    ("metal", 5, 28, 9, 40), ("metal", 5, 4, 9, 15), ("metal", 15, 11, 19, 33), ("metal", 1, 19, 9, 23),
    ("hole", 6, 30, 8, 32), ("hole", 6, 12, 8, 14), ("hole", 16, 29, 18, 31), ("hole", 16, 12, 18, 14), ("hole", 6, 20, 8, 22)]
INV_NAMES = {"VDD": (2, 41), "GND": (2, 3), "A": (2, 21), "Y": (17, 22)}
NAND = [
    ("metal", 0, 38, 32, 44), ("metal", 0, 0, 32, 6), ("p", 4, 26, 28, 34), ("n", 4, 10, 28, 16),
    ("poly", 11, 7, 13, 37), ("poly", 19, 7, 21, 37),
    ("metal", 5, 28, 9, 40), ("metal", 23, 28, 27, 40), ("metal", 5, 4, 9, 15), ("metal", 14, 20, 18, 33), ("metal", 14, 20, 27, 24), ("metal", 23, 11, 27, 24),
    ("hole", 6, 30, 8, 32), ("hole", 24, 30, 26, 32), ("hole", 15, 29, 17, 31), ("hole", 6, 12, 8, 14), ("hole", 24, 12, 26, 14)]
NAND_NAMES = {"VDD": (2, 41), "GND": (2, 3), "Y": (25, 18), "A": (12, 8), "B": (20, 8)}

WIDTH = {"metal": 3, "p": 4, "n": 4, "poly": 2, "hole": 2}; SPACE = {"metal": 3, "p": 6, "n": 6, "poly": 3, "hole": 3}

def gap(a, b):                                       # the distance between two rectangles, 0 if they touch
    # TODO 1: dx = the largest of 0, b's left - a's right, a's left - b's right. dy in the same way. Then the root of dx*dx + dy*dy
    return 99
def inside(r, x, y): return r[1] <= x <= r[3] and r[2] <= y <= r[4]

def rules(shapes):                                   # the design rule check (DRC)
    found = []
    for i, a in enumerate(shapes):
        if min(a[3] - a[1], a[4] - a[2]) < WIDTH[a[0]]: found.append(f"{a} is too narrow")
        for b in shapes[i + 1:]:
            if a[0] == b[0] and 0 < gap(a, b) < SPACE[a[0]]: found.append(f"{a} and {b}: {gap(a, b):.1f} apart, needs {SPACE[a[0]]}")
        if a[0] == "hole" and not any(m[0] == "metal" and m[1] < a[1] and m[2] < a[2] and m[3] > a[3] and m[4] > a[4] for m in shapes): found.append(f"{a} isn't covered by metal")
    return found

def extract(shapes, names):                          # find the transistors, and which pieces are joined
    parts, transistors = [s for s in shapes if s[0] in ("metal", "poly")], []
    for d in (s for s in shapes if s[0] in "pn"):    # each gate cuts the strip below it into two
        # TODO 2: the poly rectangles that cross d from bottom to top: p[2] < d[2] and p[4] > d[4], and p lies between d's left and right. Sorted by p[1]
        gates = []
        left = d[1]; pieces = []
        for g in gates + [None]:
            right = g[1] if g else d[3]; pieces.append((d[0], left, d[2], right, d[4])); left = g[3] if g else 0
        for k, g in enumerate(gates): transistors.append((d[0], g, pieces[k], pieces[k + 1]))
        parts += pieces
    boss = {p: p for p in parts}
    def top(p):
        while boss[p] != p: p = boss[p]
        return p
    for i, a in enumerate(parts):
        for b in parts[i + 1:]:
            if a[0] == b[0] and a[0] in ("metal", "poly") and gap(a, b) == 0: boss[top(a)] = top(b)
    for h in (s for s in shapes if s[0] == "hole"):  # a hole joins the metal with whatever lies below it
        x, y = (h[1] + h[3]) / 2, (h[2] + h[4]) / 2; hit = [p for p in parts if inside(p, x, y)]
        for p in hit[1:]: boss[top(hit[0])] = top(p)
    where = {n: top(next(p for p in parts if inside(p, *xy))) for n, xy in names.items()}
    return [(kind, top(g), top(a), top(b)) for kind, g, a, b in transistors], where

def truth(transistors, where):
    inputs = sorted(n for n in where if n not in ("VDD", "GND", "Y"))
    for values in product((0, 1), repeat=len(inputs)):
        level = {where["VDD"]: 1, where["GND"]: 0, **{where[n]: v for n, v in zip(inputs, values)}}
        def reaches(start, goal):
            seen, todo = {start}, [start]
            while todo:
                q = todo.pop()
                for kind, g, a, b in transistors:    # an n transistor is on with a 1 at its gate, a p transistor with a 0
                    if level.get(g) == (1 if kind == "n" else 0):
                        for u, v in ((a, b), (b, a)):
                            if u == q and v not in seen: seen.add(v); todo.append(v)
            return goal in seen
        up, down = reaches(where["Y"], where["VDD"]), reaches(where["Y"], where["GND"])
        print("   ", " ".join(f"{n}={v}" for n, v in zip(inputs, values)), "-> Y =", {(True, False): "1", (False, True): "0", (True, True): "SHORT CIRCUIT", (False, False): "nothing"}[up, down])

for name, shapes, names in (("Inverter", INVERTER, INV_NAMES), ("Second cell", NAND, NAND_NAMES)):
    found = rules(shapes); print(f"\n{name}: {len(shapes)} rectangles, {len(found)} broken rules")
    for f in found: print("   ", f)
    t, where = extract(shapes, names); print(f"  {len(t)} transistors: {sum(k[0] == 'p' for k in t)} p, {sum(k[0] == 'n' for k in t)} n")
    truth(t, where)

moved = [("metal", 11, 11, 19, 33) if s == ("metal", 15, 11, 19, 33) else s for s in INVERTER]          # someone widened a wire
print("\nThe inverter again, with a wider wire at Y:"); [print("   ", f) for f in rules(moved)]
