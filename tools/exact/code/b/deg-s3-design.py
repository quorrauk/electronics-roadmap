# A filter for a pulse sensor: keep 0.7 to 3 Hz (42 to 180 beats a minute), lose drift and mains hum.
import cmath, math, random
RATE = 100                                      # samples a second

def alpha(cut):                                 # smoothing for a cut-off in hertz
    return 1 - math.exp(-2 * math.pi * cut / RATE)

SLOW, FAST = alpha(0.4), alpha(4)

def filtered(x):
    slow, slow2, one, two, out = x[0], 0, 0, 0, []
    for v in x:
        slow += SLOW * (v - slow)               # follows only the drift...
        v -= slow                               # ...so take it away
        slow2 += SLOW * (v - slow2)             # and once more
        v -= slow2
        one += FAST * (v - one)                 # then smooth twice
        two += FAST * (one - two)
        out.append(two)
    return out

def gain(hertz):                                # the same filter as a formula, with z
    z = cmath.exp(2j * cmath.pi * hertz / RATE)
    low = lambda a: a / (1 - (1 - a) / z)
    return abs((1 - low(SLOW)) ** 2 * low(FAST) ** 2)

print(f"SLOW = {SLOW:.4f}   FAST = {FAST:.4f}")
for hertz in (0.05, 0.2, 0.7, 1.2, 2, 3, 10, 50):
    print(f"{hertz:6} Hz   gain {gain(hertz):.3f}   " + "#" * round(40 * gain(hertz)))

random.seed(1)
def raw(k):                                     # 72 beats a minute, plus everything that spoils it
    t = k / RATE
    beat = math.exp(-((t * 1.2) % 1 - 0.3) ** 2 / 0.01)
    return 500 + 10 * beat + 20 * math.sin(2 * math.pi * 0.08 * t) + 8 * math.sin(2 * math.pi * 49.7 * t) + random.gauss(0, 1.5)
x = [raw(k) for k in range(3000)]
y = filtered(x)

def beats(x):                                   # count crossings through a third of the recent peak
    top, up, count = 0, False, 0
    for v in x:
        top = max(v, top * 0.995)
        if v > top / 3 and not up:
            count, up = count + 1, True
        if v < 0:
            up = False
    return count
middle = sum(x) / len(x)
print("Beats counted in 25 s:   raw", beats([v - middle for v in x[500:]]), "  filtered", beats(y[500:]), "  true 30")
