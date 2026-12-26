# Where am I? Four beacons, a radio that lies, and steps that drift.
import math, random
BEACONS = [(0, 0), (8, 0), (8, 6), (0, 6)]        # metres: the corners of a room
A, n = -45.0, 2.5                                 # dBm at 1 m, and how fast it falls

def hears(p, b, rnd, spread): return A - 10 * n * math.log10(max(math.dist(p, b), 0.3)) + rnd.gauss(0, spread)
def distance(rssi):
    # TODO 1: turn it round: 10 to the power of (A - rssi) / (10 n)
    return 3.0

def locate(ds):                                   # the place that fits all distances best, step by step downhill
    x, y = 4.0, 3.0
    for _ in range(60):
        a = b = c = u = v = 0.0
        for (bx, by), d in zip(BEACONS, ds):
            r = max(math.hypot(x - bx, y - by), 0.1); jx, jy = (x - bx) / r, (y - by) / r; w = 1 / max(d, 0.5) ** 2      # near ones count more
            a += w * jx * jx; b += w * jx * jy; c += w * jy * jy; e = d - r; u += w * jx * e; v += w * jy * e
        D = a * c - b * b + 1e-9
        # TODO 2: solve the two equations: dx = (c u - b v) / D and dy = (a v - b u) / D, and move by half of that
        dx = dy = 0.0
        x += dx / 2; y += dy / 2; x = min(9, max(-1, x)); y = min(7, max(-1, y))
    return x, y

rnd = random.Random(1); spots = [(rnd.uniform(0.5, 7.5), rnd.uniform(0.5, 5.5)) for _ in range(300)]
def middle(e): e = sorted(e); return e[len(e) // 2], e[len(e) * 9 // 10]
print("How far off, in metres: half of the time less than ..., 9 of 10 times less than ...")
for name, spread in (("RSSI, 4 dB of wobble", 4), ("RSSI, mean of 16 (1 dB)", 1)):
    print(f"  {name:28} {'%.2f  %.2f' % middle([math.dist(p, locate([distance(hears(p, b, rnd, spread)) for b in BEACONS])) for p in spots])}")
for name, spread in (("time of flight, Wi-Fi (1 m)", 1.0), ("time of flight, UWB (10 cm)", 0.1)):
    print(f"  {name:28} {'%.2f  %.2f' % middle([math.dist(p, locate([max(0.1, math.dist(p, b) + rnd.gauss(0, spread)) for b in BEACONS])) for p in spots])}")

print("\nA walk through the room. The step counter drifts, the radio jumps. Together?")
def walk(seed):
    rnd = random.Random(seed); p = [1.0, 1.0]; s = [1.0, 1.0]; both = [1.0, 1.0]; e = {"steps only": [], "radio only": [], "both": []}; turn = 0.0; drift = rnd.uniform(-0.008, 0.008)
    for k in range(120):
        way = [(0.5, 0), (0, 0.4), (-0.5, 0), (0, -0.4)][(k // 11) % 4]; p = [p[0] + way[0], p[1] + way[1]]
        turn += drift + rnd.gauss(0, 0.01); a = turn; m = 1.04; f = (m * (way[0] * math.cos(a) - way[1] * math.sin(a)), m * (way[0] * math.sin(a) + way[1] * math.cos(a)))     # the sense of direction drifts away, and the step is too long
        s = [s[0] + f[0], s[1] + f[1]]
        r = locate([distance(hears(p, b, rnd, 3)) for b in BEACONS])
        # TODO 3: both: first add the step f, then go 15% of the way towards the radio's place r
        both = list(r)
        for name, q in (("steps only", s), ("radio only", r), ("both", both)): e[name].append(math.dist(p, q))
    return e
walks = [walk(s) for s in range(20)]
for name in ("steps only", "radio only", "both"):
    print(f"  {name:12} {sum(sum(w[name]) / 120 for w in walks) / 20:.2f} m off on average, {sum(w[name][-1] for w in walks) / 20:.2f} m at the end")
