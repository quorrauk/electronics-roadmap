# How large should each gate be? Logical effort finds the fastest chain on the back of an envelope. A search checks it.
import math, random
random.seed(2)
# gate: (how much harder it is to drive than an inverter of the same strength, its own load). In units of an inverter
GATES = {"inv": (1.0, 1.0), "nand2": (4 / 3, 2.0), "nor2": (5 / 3, 2.0), "nand3": (5 / 3, 3.0)}
TAU = 5.0                                         # ps. One unit of delay in a 65 nm process, roughly

def delay(path, sizes, load, side):               # sizes: input capacitance of each gate, in units of the smallest inverter
    total = 0.0
    for i, g in enumerate(path):
        after = (sizes[i + 1] if i + 1 < len(path) else load) * side[i]
        # TODO 1: g * after / strength-in. That's effort * fan-out: GATES[g][0] * after / sizes[i]. Plus the gate's own load, GATES[g][1]
        total += GATES[g][1]
    return total

def best(path, first, load, side):                # the rule: each stage should carry the same effort
    G = math.prod(GATES[g][0] for g in path); B = math.prod(side); H = load / first
    # TODO 2: effort of the whole path G * B * H, shared out evenly: its n-th root
    f = 4.0
    sizes = [0.0] * len(path); after = load
    for i in range(len(path) - 1, -1, -1):        # walk back from the load
        sizes[i] = GATES[path[i]][0] * after * side[i] / f; after = sizes[i]
    return f, sizes

def search(path, first, load, side, tries=20000):  # no idea, just luck and patience
    s = [first] * len(path); d = delay(path, s, load, side)
    for _ in range(tries):
        t = [first] + [max(1.0, v * math.exp(random.gauss(0, 0.1))) for v in s[1:]]; e = delay(path, t, load, side)
        if e < d: s, d = t, e
    return s, d

PATH = ["nand2", "inv", "nor2", "inv"]; SIDE = [1, 2, 1, 1]; FIRST = 2.0; LOAD = 200.0   # stage 2 also drives a twin of stage 3
same = [FIRST] * 4; f, s = best(PATH, FIRST, LOAD, SIDE); t, d = search(PATH, FIRST, LOAD, SIDE)
print("Path: " + " > ".join(PATH) + f", drives {LOAD:.0f}")
for name, z in (("all equally small", same), ("your rule", s), ("20,000 lucky tries", t)):
    print(f"  {name:20} sizes " + " ".join(f"{v:6.1f}" for v in z) + f"   {delay(PATH, z, LOAD, SIDE):6.1f} units = {delay(PATH, z, LOAD, SIDE) * TAU:5.0f} ps")
print(f"  effort in each stage: {f:.2f}")

print("\nA pad outside the chip is 5,000 times as heavy as the first inverter. How many inverters in a row?")
table = []
for n in range(1, 13):
    f = 5000 ** (1 / n); table.append((n * f + n, n, f))
for d, n, f in table: print(f"  {n:2} stages: each {f:7.1f} times as large   {d:7.1f} units")
# TODO 3: pick the row with the smallest delay from the table
d, n, f = table[0]
print(f"Best: {n} stages, each {f:.1f} times as large as the one before")
