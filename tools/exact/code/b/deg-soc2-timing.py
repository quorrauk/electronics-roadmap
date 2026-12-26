# Static timing analysis: how fast can this chip run, and which gates hold it back?
CLOCK = 2.0                                          # ns
SETUP, HOLD, CLOCK_TO_OUT = 0.08, 0.05, 0.15

# gate: (what kind, its inputs). Names with r_ are flip-flops at the start, w_ at the end. A small adder with a comparison
GATES = {
    "p0": ("xor", ["r_a0", "r_b0"]), "g0": ("and", ["r_a0", "r_b0"]), "p1": ("xor", ["r_a1", "r_b1"]), "g1": ("and", ["r_a1", "r_b1"]),
    "p2": ("xor", ["r_a2", "r_b2"]), "g2": ("and", ["r_a2", "r_b2"]), "p3": ("xor", ["r_a3", "r_b3"]), "g3": ("and", ["r_a3", "r_b3"]),
    "t1": ("and", ["p1", "g0"]), "c1": ("or", ["g1", "t1"]), "t2": ("and", ["p2", "c1"]), "c2": ("or", ["g2", "t2"]), "t3": ("and", ["p3", "c2"]), "c3": ("or", ["g3", "t3"]),
    "s1": ("xor", ["p1", "g0"]), "s2": ("xor", ["p2", "c1"]), "s3": ("xor", ["p3", "c2"]),
    "z1": ("or", ["p0", "s1"]), "z2": ("or", ["s2", "s3"]), "z3": ("or", ["z1", "z2"]), "z": ("inv", ["z3"]),
    "w_0": ("end", ["p0"]), "w_1": ("end", ["s1"]), "w_2": ("end", ["s2"]), "w_3": ("end", ["s3"]), "w_carry": ("end", ["c3"]), "w_zero": ("end", ["z"]), "w_copy": ("end", ["r_a0"]) }
OWN = {"xor": 0.14, "and": 0.10, "or": 0.11, "inv": 0.04, "end": 0.0}               # ns, with nothing to drive
LOAD = 0.05                                          # ns more for each input that hangs on it
STRONG = set()                                       # gates of double size: only half as slow under load. But twice the area, and a double load for whoever drives them

def fanout(name): return sum((2 if g in STRONG else 1) for g, (_, inputs) in GATES.items() if name in inputs)
def delay(name): return CLOCK_TO_OUT + LOAD * fanout(name) if name not in GATES else OWN[GATES[name][0]] + (0 if GATES[name][0] == "end" else LOAD * fanout(name) * (0.5 if name in STRONG else 1))

def arrivals(pick):                                  # when is each signal there? With pick = max the latest, with min the earliest
    when = {}
    def at(name):
        if name not in when:
            if name not in GATES: when[name] = delay(name)
            # TODO 1: otherwise: pick() of the arrival times of all its inputs, plus its own delay
            else:
                for i in GATES[name][1]: at(i)
                when[name] = delay(name)
        return when[name]
    for g in GATES: at(g)
    return when

late, early = arrivals(max), arrivals(min); ends = [g for g in GATES if g.startswith("w_")]
# TODO 2: slack of an end: CLOCK - SETUP - its latest arrival. And for hold: its earliest arrival - HOLD
slack = {e: 0.0 for e in ends}; hold = {e: 0.0 for e in ends}
print(f"Clock {CLOCK} ns ({1000 / CLOCK:.0f} MHz)")
for e in ends: print(f"  {e:8} arrives after {late[e]:.2f} ns   slack {slack[e]:+.2f}   hold {hold[e]:+.2f}   " + ("ok" if slack[e] >= 0 and hold[e] >= 0 else "FAILS"))
worst = min(ends, key=slack.get); print(f"Fastest clock: {1000 / (max(late[e] for e in ends) + SETUP):.0f} MHz")

print("The slowest way, from its end to its start:")
name = worst
while name in GATES:
    print(f"  {name:8} {GATES[name][0]:4} drives {fanout(name)}, there at {late[name]:.2f} ns"); name = max(GATES[name][1], key=late.get)
print(f"  {name:8} flip-flop, there at {late[name]:.2f} ns")
print(f"Area: {sum((2 if g in STRONG else 1) for g in GATES if not g.startswith('w_'))}")
