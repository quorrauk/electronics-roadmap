# Five prototypes were measured. What would happen with a hundred?
import math, random
random.seed(5)

# what was measured: (lowest allowed, highest allowed, five boards)
MEASURED = {
    "3.3 V rail, in V":       (3.20, 3.40, [3.31, 3.29, 3.32, 3.30, 3.31]),
    "current asleep, in uA":  (0, 40, [22, 31, 24, 36, 27]),
    "pulse error, in bpm":    (-4, 4, [1.5, 2.2, 0.8, 2.9, 1.6]),
    "charge time, in min":    (60, 120, [92, 95, 90, 93, 94]),
}

def mean(x): return sum(x) / len(x)
def spread(x): m = mean(x); return math.sqrt(sum((v - m) ** 2 for v in x) / (len(x) - 1))
def below(z): return 0.5 * (1 + math.erf(z / math.sqrt(2)))          # the share of a bell curve below z

def judge(low, high, x):
    m, s = mean(x), spread(x)
    # TODO 1: how many spreads fit between the mean and the nearer limit, divided by 3
    cpk = 0.0
    # TODO 2: the share outside: below((low - m) / s) + 1 - below((high - m) / s)
    outside = 0.0
    return m, s, cpk, outside

print(f"{'':24}   mean  spread   Cpk   outside, of 100")
good = 1.0
for name, (low, high, x) in MEASURED.items():
    m, s, cpk, out = judge(low, high, x); good *= 1 - out
    print(f"  {name:22} {m:6.2f}  {s:6.3f}  {cpk:4.2f}   {100 * out:6.2f}   " + ("fine" if cpk >= 1.33 else "watch it" if cpk >= 1 else "CHANGE THE DESIGN"))
print(f"\nAll four right: {100 * good:.0f} of 100 boards. All five prototypes passed, by the way.")

print("\nHow sure can you be, with only five? The same product, five new ones each time:")
low, high, x = MEASURED["current asleep, in uA"]; m, s = mean(x), spread(x); got = []
for _ in range(2000): got.append(judge(low, high, [random.gauss(m, s) for _ in range(5)])[2])
got.sort(); print(f"  the Cpk comes out between {got[100]:.2f} and {got[1900]:.2f}, though nothing has changed")

print("\nWhat does a hundred cost? Each board £11, a repair £6, a return £25")
for name, seen in (("no test", 0.0), ("a 1-minute test for £0.50", 0.95)):
    bad = 1 - good; cost = 11 + (0.5 if seen else 0) + bad * (seen * 6 + (1 - seen) * 25)
    print(f"  {name:26} £{cost * 100:5.0f}")
