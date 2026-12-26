# Does it do what you promised? Each requirement needs a test, and each test an honest answer.
# number: (what, "min" or "max", limit, unit)
WANTED = {
    "R1": ("runs on one charge", "min", 6.0, "h"), "R2": ("weighs", "max", 80.0, "g"), "R3": ("answers a press within", "max", 100.0, "ms"),
    "R4": ("reaches in the hall", "min", 30.0, "m"), "R5": ("gets warm on the skin side", "max", 41.0, "°C"), "R6": ("survives falls from a table", "min", 10, "times") }
# (which requirement, the readings, how sure your instrument is: plus or minus)
TESTS = [("R1", [7.4, 7.1, 7.6], 0.1), ("R2", [78.6, 79.9, 79.1], 1.0), ("R3", [38, 41, 122, 40, 39], 2.0), ("R4", [44, 38, 47], 2.0), ("R5", [39.2, 38.8, 39.5], 1.0)]

def judge(kind, limit, readings, unsure):
    # TODO 1: worst = the smallest reading for "min", the largest for "max"
    worst = sum(readings) / len(readings)
    room = worst - limit if kind == "min" else limit - worst
    # TODO 2: "passed" if room is at least unsure, "FAILED" if room is below -unsure, otherwise "can't say"
    return worst, "passed"

done = {}
for r, readings, unsure in TESTS:
    what, kind, limit, unit = WANTED[r]; worst, verdict = judge(kind, limit, readings, unsure); done[r] = verdict
    print(f"{r}  {what:28} {'at least' if kind == 'min' else 'at most '} {limit:5} {unit:5} worst of {len(readings)}: {worst:5.1f} ± {unsure}   {verdict}")
# TODO 3: all requirements that no test has touched
missing = []
for r in missing: print(f"{r}  {WANTED[r][0]:28} NO TEST YET")
good = sum(v == "passed" for v in done.values())
print(f"\n{good} of {len(WANTED)} proved." + ("" if good == len(WANTED) else " Not finished: " + ", ".join([r for r, v in done.items() if v != "passed"] + missing)))
