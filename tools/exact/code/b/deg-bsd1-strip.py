# A test strip for sugar, make-believe. No blood: the program plays the drop, you write the meter.
import math, random
random.seed(4)
TOP, HALF = 40.0, 20.0                            # the enzyme: µA at most, and the sugar (mmol/l) that gives half of it

def drop(sugar, temp=25.0, seconds=8, noise=0.15):         # what flows, sampled 20 times a second
    full = TOP * sugar / (HALF + sugar) * (1 + 0.03 * (temp - 25))           # 3% more for each degree
    return [full / math.sqrt(1 + t / 20) + (30 * math.exp(-t / 6)) + random.gauss(0, noise) for t in range(20 * seconds)]     # fades slowly, with a spike at the start

def current(trace):                               # one number from the whole curve
    # TODO 1: the first second is only a spike. Take the mean of the samples from 4 s to 6 s
    return trace[0]

KNOWN = [2, 4, 6, 10, 15, 20, 25]                 # drops that somebody has mixed exactly
cal = [(s, sum(current(drop(s)) for _ in range(5)) / 5) for s in KNOWN]
def line(points):
    n = len(points); mx = sum(x for x, _ in points) / n; my = sum(y for _, y in points) / n
    k = sum((x - mx) * (y - my) for x, y in points) / sum((x - mx) ** 2 for x, _ in points); return k, my - k * mx

k, c = line(cal)
def straight(i): return (i - c) / k
# TODO 2: the enzyme saturates: i = top × s ÷ (half + s). Turned round, 1/i is a straight line over 1/s. Fit it, then solve for s
curved = straight
def warm(i, temp):
    # TODO 3: take out the 3% for each degree away from 25
    return i

print("true    straight line    curve        (mmol/l)")
for s in (3, 5, 8, 12, 22): i = current(drop(s)); print(f"{s:4}    {straight(i):8.1f}    {curved(i):10.1f}")
def error(how, temp_too, tries=400):              # mean error in %, over many drops, in the cold and in the heat
    e = []
    for _ in range(tries):
        s, t = random.uniform(3, 22), random.uniform(10, 38); i = current(drop(s, t)); e.append(abs(how(warm(i, t) if temp_too else i) - s) / s * 100)
    e.sort(); return sum(e) / len(e), 100 * sum(x <= 15 for x in e) / len(e)
print("\nBetween 10 and 38 °C:     mean error   within 15%")
for name, how, w in (("line", straight, False), ("curve", curved, False), ("curve, warmth taken out", curved, True)): m, ok = error(how, w); print(f"  {name:24} {m:6.1f}%      {ok:5.0f}%")
blank = [current(drop(0)) for _ in range(200)]; m = sum(blank) / 200; sd = math.sqrt(sum((b - m) ** 2 for b in blank) / 199); slope = TOP / HALF / math.sqrt(1 + 5)
print(f"\nPlain water wobbles by {1000 * sd:.0f} nA. Smallest amount that you can tell from water: {3 * sd / slope:.2f} mmol/l")
