# How long does a band run? Add up the charge of one round, not the biggest current.
def life(mAh, phases, period):                # phases: (name, mA, seconds). The rest of the period is sleep
    sleep_mA = 0.03
    busy = sum(s for _, _, s in phases)
    average = (sum(mA * s for _, mA, s in phases) + sleep_mA * (period - busy)) / period
    return average, mAh * 0.8 / average       # you'll never get the last fifth

CELLS = {"coin cell CR2032": 220, "three AAA": 1000, "three AA": 2300}
always = [("pulse sensor and chip, all the time", 45, 60)]
minute = [("wake up", 40, 0.3), ("measure for 10 s", 35, 10), ("send by radio", 100, 0.2)]

for name, phases, period in (("always on", always, 60), ("10 s each minute", minute, 60), ("10 s each 5 minutes", minute, 300)):
    a, h = life(1000, phases, period)
    print(f"{name:20} {a:6.2f} mA on average.  " + ",  ".join(f"{c}: {life(q, phases, period)[1] / 24:5.1f} days" for c, q in CELLS.items()))

print("\nWho eats the charge, with 10 s each 5 minutes?")
total = life(1000, minute, 300)[0] * 300
for n, mA, s in minute + [("sleep", 0.03, 300 - 10.5)]:
    print(f"  {n:18} {mA * s:7.1f} mAs  {100 * mA * s / total:4.0f}%  " + "#" * round(40 * mA * s / total))

print("\nCould it live on what the body gives?")
for source, uW_per_cm2, area in (("indoor light, solar cell", 10, 10), ("sunlight, solar cell", 10000, 10), ("warmth of the wrist", 20, 5), ("movement, shaking magnet", 50, 4)):
    mA = uW_per_cm2 * area / 1000 / 3
    print(f"  {source:26} {mA:8.3f} mA at 3 V   " + ("enough for 10 s each 5 minutes" if mA > life(1000, minute, 300)[0] else "enough for the sleep" if mA > 0.03 else "not even enough for the sleep"))
