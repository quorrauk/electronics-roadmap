# A chip with channels as thin as a hair. It mixes five strengths out of two bottles, without a pump inside, without stirring.
import math
ETA = 1.0e-3                                      # how thick water is, in Pa s
W, H = 100e-6, 50e-6                              # channels: 100 µm wide, 50 µm high
D = 5e-10                                         # how quickly a small dye spreads, in m² a second

def resist(length, w=W, h=H):                     # pressure for each m³ a second, like ohms
    # TODO 1: 12 eta L / (w h³ (1 − 0.63 h / w))
    return 1e15
def solve(A, b):                                  # Gauss, as in Year 1
    n = len(b); M = [r[:] + [v] for r, v in zip(A, b)]
    for i in range(n):
        p = max(range(i, n), key=lambda k: abs(M[k][i])); M[i], M[p] = M[p], M[i]
        for k in range(n):
            if k != i: f = M[k][i] / M[i][i]; M[k] = [x - f * y for x, y in zip(M[k], M[i])]
    return [M[i][n] / M[i][i] for i in range(n)]

def flow(nodes, pipes, fixed):                    # pipes: (from, to, length). Same as a net of resistors
    ix = {n: i for i, n in enumerate(nodes)}; A = [[0.0] * len(nodes) for _ in nodes]; b = [0.0] * len(nodes)
    for a, z, L in pipes:
        g = 1 / resist(L)
        for u, v in ((a, z), (z, a)): A[ix[u]][ix[u]] += g; A[ix[u]][ix[v]] -= g
    for n, p in fixed.items(): A[ix[n]] = [float(k == ix[n]) for k in range(len(nodes))]; b[ix[n]] = p
    p = dict(zip(nodes, solve(A, b))); return {(a, z): (p[a] - p[z]) / resist(L) for a, z, L in pipes}

mm = 1e-3; HEAD = 1000 * 9.81 * 0.10              # Pa: two bottles, 10 cm above the chip
# TODO 2: five mixers. Each gets water through one channel and dye through another. The SHORT one gives more. Lengths for a share s of dye: dye 8 mm ÷ s, water 8 mm ÷ (1 − s)
want = [0.5, 0.5, 0.5]
nodes = ["water", "dye", "out"] + [f"m{i}" for i in range(len(want))]; pipes = []
for i, s in enumerate(want): pipes += [("dye", f"m{i}", 8 * mm / s), ("water", f"m{i}", 8 * mm / (1 - s)), (f"m{i}", "out", 20 * mm)]
Q = flow(nodes, pipes, {"water": HEAD, "dye": HEAD, "out": 0.0})
print("mixer   dye %   nl a second   speed    seconds to mix   length needed")
for i, s in enumerate(want):
    q = Q[(f"m{i}", "out")]; dye = Q[("dye", f"m{i}")] / q; v = q / (W * H)
    # TODO 3: dye must spread across the width: t = w² / (2 D). How far does the water get in that time?
    t = 0.0
    print(f"  {i + 1}     {100 * dye:5.1f}   {q * 1e12:8.2f}    {v * 1000:5.2f} mm/s   {t:6.1f}        {v * t * 1000:6.1f} mm")
def spread(w, folds): return (w / folds) ** 2 / (2 * D)
print(f"\nBut the channel behind each mixer is only 20 mm long. Split into 4 thin stripes, side by side: {spread(W, 4):.2f} s, or {1000 * v * spread(W, 4):.1f} mm")
print(f"In a tea cup (4 cm wide), without stirring: {spread(0.04, 1) / 86400:.0f} days")
Re = 1000 * v * (2 * W * H / (W + H)) / ETA
print(f"Reynolds number {Re:.2f}: far below 2,000, so it never swirls. All stays in lanes")
print(f"A channel half as high needs {resist(1, h=H / 2) / resist(1):.1f} times the pressure")
blocked = dict(Q); pipes[0] = ("dye", "m0", 1e3); Q2 = flow(nodes, pipes, {"water": HEAD, "dye": HEAD, "out": 0.0})
print(f"A bubble blocks the dye of mixer 1: it gives {100 * Q2[('dye', 'm0')] / Q2[('m0', 'out')]:.1f}% now, mixer 5 still {100 * Q2[('dye', f'm{len(want) - 1}')] / Q2[(f'm{len(want) - 1}', 'out')]:.1f}%")
