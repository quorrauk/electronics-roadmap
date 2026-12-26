# Follow two balls through a film in which the detector sometimes sees nothing, and sometimes sees ghosts.
import math, random

def film(seed):                                   # 60 pictures: what the detector reports in each
    rnd = random.Random(seed); out, truth = [], []
    for k in range(60):
        a, b = (10 + 3 * k, 60 + 20 * math.sin(k / 12)), (190 - 3 * k, 62 - 15 * math.sin(k / 12)); truth.append((a, b)); seen = []
        for i, p in enumerate((a, b)):
            hidden = i == 0 and 40 <= k < 48      # ball A rolls behind a box
            if not hidden and rnd.random() > 0.1: seen.append((p[0] + rnd.gauss(0, 2), p[1] + rnd.gauss(0, 2)))
        if rnd.random() < 0.3: seen.append((rnd.uniform(0, 200), rnd.uniform(0, 120)))
        rnd.shuffle(seen); out.append(seen)
    return out, truth

class Axis:                                       # a Kalman filter for one direction: where, how fast, and how unsure
    def __init__(s, x, v): s.x, s.v = x, v; s.P = [[9.0, 0.0], [0.0, 4.0]]
    def predict(s, q=0.15):
        # TODO 1: x grows by v. Then P[0][0] grows by P[0][1] + P[1][0] + P[1][1] + q/3, both P[0][1] and P[1][0] by P[1][1] + q/2, and P[1][1] by q
        pass
    def correct(s, seen, r=4.0):                  # r: the variance of the detector
        # TODO 2: gain for x: P[0][0] / (P[0][0] + r), for v: P[1][0] / (P[0][0] + r). Move x and v by gain * (seen - x)
        s.x = seen; return
        s.P = [[(1 - k) * a, (1 - k) * b], [c - g * a, d - g * b]]

def follow(seen, gate=True):
    balls = [(Axis(10, 3), Axis(60, 0)), (Axis(190, -3), Axis(62, 0))]; way = []
    for points in seen:
        points = points[:]
        for X, Y in balls: X.predict(); Y.predict()
        pairs = sorted((math.hypot((p[0] - X.x) / math.sqrt(X.P[0][0] + 4), (p[1] - Y.x) / math.sqrt(Y.P[0][0] + 4)), i, p) for i, (X, Y) in enumerate(balls) for p in points)
        used = set()
        for far, i, p in pairs:                   # the closest pair first, each ball and each point only once
            # TODO 3: skip it if the ball or the point is used already, or if it's more than 4 spreads away (and gate is on)
            if i in used: continue
            used |= {i, p}; balls[i][0].correct(p[0]); balls[i][1].correct(p[1])
        way.append([(X.x, Y.x) for X, Y in balls])
    return way

def judge(gate):
    errors, lost = [], 0
    for seed in range(100):
        seen, truth = film(seed); way = follow(seen, gate); e = [math.dist(w[i], t[i]) for w, t in zip(way, truth) for i in (0, 1)]
        errors += e; lost += math.dist(way[-1][0], truth[-1][0]) > 15 or math.dist(way[-1][1], truth[-1][1]) > 15
    return sum(errors) / len(errors), lost
print("100 films, two balls that cross, 10% missed, ghosts in 30% of the pictures, ball A hidden for 8 pictures")
for name, gate in (("take whatever is closest", False), ("only if it's close enough", True)):
    e, lost = judge(gate); print(f"  {name:26} {e:5.1f} pixels off on average, a ball lost at the end in {lost} of 100 films")
seen, truth = film(3); way = follow(seen)
print("\nOne film, ball A, from picture 38 on (it's hidden from 40 to 47):")
for k in range(38, 50): print(f"  {k}: seen {len(seen[k])} points, I think it's at ({way[k][0][0]:5.0f}, {way[k][0][1]:4.0f}), really ({truth[k][0][0]:5.0f}, {truth[k][0][1]:4.0f})")
