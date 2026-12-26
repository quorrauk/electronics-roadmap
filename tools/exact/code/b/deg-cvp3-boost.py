# Find faces like the first digital cameras did: many weak questions, one strong answer.
import math, random
random.seed(8)
S = 12                                            # a small picture has 12 x 12 pixels

def face():                                       # drawn: eyes darker than cheeks and nose, a dark mouth, light from any side
    light, slope = random.uniform(90, 200), random.uniform(-4, 4); p = [[light + slope * (x - 6) for x in range(S)] for _ in range(S)]
    dy, dx = random.choice((-1, 0, 0, 1)), random.choice((-1, 0, 0, 1)); deep = random.uniform(15, 80)
    for y0, y1, x0, x1, k in ((3, 5, 2, 5, 1), (3, 5, 7, 10, 1), (8, 10, 4, 8, 0.7)):
        for y in range(y0 + dy, y1 + dy):
            for x in range(x0 + dx, x1 + dx): p[y][x] -= deep * k
    return [[v + random.gauss(0, 10) for v in r] for r in p]
def other():                                      # stripes, edges and blobs. Or only a part of a face, at the wrong place
    if random.random() < 0.35:
        f, sx, sy = face(), random.choice((-7, -5, -4, 0, 4, 5, 7)), random.choice((-7, -5, -4, 4, 5, 7))
        return [[f[y + sy][x + sx] if 0 <= y + sy < S and 0 <= x + sx < S else 130 + random.gauss(0, 10) for x in range(S)] for y in range(S)]
    light = random.uniform(60, 200); p = [[light + random.gauss(0, 10) for _ in range(S)] for _ in range(S)]
    for _ in range(random.randint(1, 4)):
        x0, y0 = random.randrange(S - 2), random.randrange(S - 2); w, h, k = random.randint(2, S), random.randint(2, S), random.uniform(-80, 80)
        for y in range(y0, min(S, y0 + h)):
            for x in range(x0, min(S, x0 + w)): p[y][x] += k
    return p

def integral(p):                                  # each place holds the sum of all pixels above and to the left
    I = [[0.0] * (len(p[0]) + 1) for _ in range(len(p) + 1)]
    for y in range(len(p)):
        for x in range(len(p[0])): I[y + 1][x + 1] = p[y][x] + I[y][x + 1] + I[y + 1][x] - I[y][x]
    return I
def box(I, x, y, w, h):
    # TODO 1: the sum of a rectangle from only four corners of I
    return 0.0

QUESTIONS = [(kind, x, y, w, h) for kind in ("over", "beside", "three") for w in (2, 3, 4) for h in (2, 3) for x in range(S) for y in range(S)
             if (kind == "over" and x + w <= S and y + 2 * h <= S) or (kind == "beside" and x + 2 * w <= S and y + h <= S) or (kind == "three" and x + 3 * w <= S and y + h <= S)]
def ask(I, q, ox=0, oy=0):                        # how much darker is one box than its neighbour?
    kind, x, y, w, h = q; x += ox; y += oy
    if kind == "over": return (box(I, x, y + h, w, h) - box(I, x, y, w, h)) / (w * h)
    if kind == "beside": return (box(I, x + w, y, w, h) - box(I, x, y, w, h)) / (w * h)
    return (2 * box(I, x + w, y, w, h) - box(I, x, y, w, h) - box(I, x + 2 * w, y, w, h)) / (w * h)

train = [(integral(face()), 1) for _ in range(200)] + [(integral(other()), -1) for _ in range(200)]
test = [(integral(face()), 1) for _ in range(300)] + [(integral(other()), -1) for _ in range(300)]
answers = [[ask(I, q) for I, _ in train] for q in QUESTIONS]; label = [t for _, t in train]
print(f"{len(QUESTIONS)} questions, {len(train)} examples")

weight = [1 / len(train)] * len(train); team = []
for round_ in range(20):
    best = (9, None)
    for qi, row in enumerate(answers):            # the question that makes the smallest (weighted) mistake
        for limit in (-30, -20, -12, -6, 6, 12, 20, 30):
            e = sum(w for w, a, t in zip(weight, row, label) if (1 if a > limit else -1) != t)
            for sign, err in ((1, e), (-1, 1 - e)):
                if err < best[0]: best = (err, (qi, limit, sign))
    err, (qi, limit, sign) = max(best[0], 1e-6), best[1]
    say = 0.5 * math.log((1 - err) / err) if err < 0.5 else 0.0
    team.append((say, QUESTIONS[qi], limit, sign))
    # TODO 2: AdaBoost: multiply each weight by e^(-say) if this question got it right, and by e^(say) if not. Then divide so they add up to 1
    pass
    if round_ in (0, 1, 4, 9, 19):
        def score(I, ox=0, oy=0): return sum(s * g * (1 if ask(I, q, ox, oy) > l else -1) for s, q, l, g in team)
        print(f"  {round_ + 1:2} question{'s' if round_ else ' '}: right on new pictures {100 * sum((score(I) > 0) == (t > 0) for I, t in test) / len(test):.1f}%")
print("The first question:", team[0][1], "darker by at least", team[0][2])

# Now a large picture with three faces in it
big = [[130 + random.gauss(0, 10) for _ in range(60)] for _ in range(30)]; places = [(5, 4), (27, 13), (44, 7)]
for px, py in places:
    f = face()
    for y in range(S):
        for x in range(S): big[py + y][px + x] = f[y][x]
I = integral(big); windows = sorted(((score(I, x, y), x, y) for y in range(30 - S + 1) for x in range(60 - S + 1)), reverse=True)
print(f"\nA large picture with {len(windows)} windows. Really: {places}")
for limit in (0, 1.5, 3, 5):                      # how sure must it be?
    kept = []; hits = [(x, y) for s, x, y in windows if s > limit]
    for x, y in hits:                             # the surest first. Of all that overlap, keep only the best
        # TODO 3: keep (x, y) only if no kept one is closer than 8 in both directions
        kept.append((x, y))
    print(f"  more than {limit:3}: {len(hits):3} say yes, {len(kept)} after tidying up: {sorted(kept)[:6]}")
