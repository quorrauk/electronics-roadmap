# How long will it really take? A plan, its critical path, and 5,000 pretend projects.
import random
random.seed(3)

# task: (days at best, most likely, at worst, what must be finished first)
PLAN = {
    "talk to the client":   (1, 1, 3, []),
    "specification":        (1, 2, 4, ["talk to the client"]),
    "order the parts":      (4, 6, 20, ["specification"]),
    "breadboard":           (2, 3, 6, ["order the parts"]),
    "firmware":             (8, 14, 40, ["specification"]),
    "board design":         (3, 5, 9, ["breadboard"]),
    "board made":           (6, 8, 15, ["board design"]),
    "case":                 (3, 4, 8, ["specification"]),
    "put together":         (1, 2, 5, ["board made", "firmware", "case"]),
    "test with the client": (2, 3, 8, ["put together"]),
    "hand over":            (1, 1, 2, ["test with the client"]),
}

def finish(days):                                     # when is each task finished?
    end = {}
    for task, (_, _, _, first) in PLAN.items():       # each task comes after the ones it waits for
        # TODO 1: the latest end of all tasks in first (0 if there are none), plus days[task]
        end[task] = days[task]
    return end

def critical(days):                                   # walk back from the end, always along the task that finished last
    end = finish(days); path = [max(end, key=end.get)]
    while PLAN[path[-1]][3]: path.append(max(PLAN[path[-1]][3], key=end.get))
    return path[::-1]

likely = {t: v[1] for t, v in PLAN.items()}; end = finish(likely)
print(f"All days added up: {sum(likely.values())}. If everything goes as you think: {max(end.values())} days")
print("Critical path:", " > ".join(critical(likely)))

print("\nHow much can each task slip before the end moves?")
for t in PLAN:
    slack = 0
    while slack < 60 and max(finish({**likely, t: likely[t] + slack + 1}).values()) == max(end.values()): slack += 1
    print(f"  {t:21} {slack:3} days")

runs, blame = [], {t: 0 for t in PLAN}
for _ in range(5000):
    # TODO 2: for each task, a random number of days: random.triangular(best, worst, likely)
    days = dict(likely)
    runs.append(max(finish(days).values()))
    for t in critical(days): blame[t] += 1
runs.sort()
print(f"\n5,000 projects: half are done after {runs[2500]:.0f} days, 9 of 10 after {runs[4500]:.0f}")
print(f"Chance to make it in {max(end.values())} days: {100 * sum(r <= max(end.values()) for r in runs) / len(runs):.0f}%")
print("On the critical path:", ", ".join(f"{t} {100 * n // 5000}%" for t, n in blame.items() if 0 < n < 5000))

print("\nWhat it costs")
COST = {"parts": 28.40, "board, 5 pieces": 14.00, "case": 6.50, "post": 9.00}
total = sum(COST.values()); hours = 32
for k, v in COST.items(): print(f"  {k:18} £{v:6.2f}")
print(f"  {'in case (20%)':18} £{total * 0.2:6.2f}\n  {'all in all':18} £{total * 1.2:6.2f}, and {hours} hours of your time (at £15: £{hours * 15})")
