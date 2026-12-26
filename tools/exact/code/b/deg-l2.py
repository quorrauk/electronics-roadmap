# Will every task be done in time, always? Don't try it out. Prove it.
import math

# name, period, longest run time, deadline: all in ms. A shorter deadline gets a higher priority
synth = [("audio block", 5.8, 1.9, 5.8), ("read keys", 10, 0.4, 10), ("screen", 40, 9.0, 40), ("log to Serial", 100, 12.0, 100)]

def worst_case(tasks, i, blocked=0.0):
    name, T, C, D = tasks[i]
    r = C + blocked
    while True:
        new = C + blocked + sum(math.ceil(r / t[1] - 1e-9) * t[2] for t in tasks[:i])
        if abs(new - r) < 1e-9: return r
        if new > 10 * D: return float("inf")
        r = new

def table(title, tasks, blocked=0.0):
    tasks = sorted(tasks, key=lambda t: t[3])
    load = sum(t[2] / t[1] for t in tasks)
    print(f"\n{title}: the chip is busy {100 * load:.0f}% of the time")
    ok = True
    for i, (name, T, C, D) in enumerate(tasks):
        r = worst_case(tasks, i, blocked); ok = ok and r <= D
        print(f"  {name:14} every {T:5} ms, runs {C:4} ms, done after {r:6.1f} ms at worst   {'ok' if r <= D else 'TOO LATE'}")
    return ok

def simulate(tasks, until=2000.0, order=None):      # and check it by running all tasks from the same moment
    tasks = sorted(tasks, key=order or (lambda t: t[3])); step = 0.1; late = {}
    jobs = []; worst = [0.0] * len(tasks); nxt = [0.0] * len(tasks); t = 0.0
    while t < until:
        for i, k in enumerate(tasks):
            if t >= nxt[i] - 1e-9: jobs.append([i, t, k[2]]); nxt[i] += k[1]
        if jobs:
            j = min(jobs, key=lambda j: (j[0], j[1])); j[2] -= step
            if j[2] <= 1e-9: worst[j[0]] = max(worst[j[0]], t + step - j[1]); jobs.remove(j)
        t += step
    return {k[0]: w for k, w in zip(tasks, worst)}

table("The synthesiser", synth)
print("  simulated:", ", ".join(f"{n} {w:.1f}" for n, w in simulate(synth).items()))

table("With a richer sound: 4.2 ms for each audio block", [("audio block", 5.8, 4.2, 5.8)] + synth[1:])

print("\nThe screen has the highest priority by mistake:")
w = simulate(synth, order=lambda t: -t[1])
print("  audio block done after", round(w["audio block"], 1), "ms at worst, and it has 5.8: the speaker crackles")

print("\nThe log holds the shared bus for 3 ms while the audio waits for it:")
table("  with blocking", synth, 3.0)
print("\nHow long may the audio block run, so that everything still fits?")
c = 0.1
while all(worst_case(s, i) <= s[i][3] for s in [sorted([("audio block", 5.8, c, 5.8)] + synth[1:], key=lambda t: t[3])] for i in range(4)): c = round(c + 0.1, 1)
print(f"  up to {c - 0.1:.1f} ms" if c < 5 else "  (write TODO 1 first)")
