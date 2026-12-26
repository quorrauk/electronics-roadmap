# A risk file that checks itself: each danger gets a number, each fix must be tested, and nothing slips through.
SEVERITY = {1: "a nuisance", 2: "needs a plaster", 3: "needs a doctor", 4: "lasting harm", 5: "could kill"}
CHANCE = {1: "almost never", 2: "rarely", 3: "now and then", 4: "often", 5: "all the time"}

# name, severity, chance, then the fixes: (kind, what, severity after, chance after, test, passed?)
# kinds, best first: "design" takes the danger away, "guard" stands in front of it, "words" only warns
risks = [
    ("Cell gets hot in a short circuit",        4, 3, [("guard", "holder with a fuse of 500 mA", 4, 1, "short it on a tile, watch it go", True)]),
    ("Skin rash from the strap",                2, 3, [("words", "take it off at night", 2, 2, "", False)]),
    ("Current from the mains while charging",   5, 2, [("design", "runs from AA cells, has no charger at all", 1, 1, "look: no socket", True)]),
    ("Shows 70 when the pulse is 140",          3, 3, []),
    ("Sharp edge on the case",                  2, 4, [("design", "2 mm radius on each edge", 1, 2, "rub with a tissue", True)]),
    ("Someone skips a doctor's visit",          4, 2, [("words", "label: not a medical device", 4, 1, "a stranger reads it aloud", True)]),
]

def level(severity, chance):
    n = severity * chance
    if n >= 12: return "STOP"
    if n >= 6 or severity == 5: return "reduce"
    return "accept"

def after(risk):                      # what's left when every fix that passed its test counts
    name, s, c, fixes = risk
    for kind, what, s2, c2, test, passed in fixes:
        if test and passed: s, c = s2, c2
    return s, c

def gaps(risk):                       # what an inspector would ask about
    name, s, c, fixes = risk
    out = []
    if level(s, c) != "accept" and not fixes: out.append("no fix")
    for kind, what, s2, c2, test, passed in fixes:
        if not test: out.append(f"“{what}” has no test")
        elif not passed: out.append(f"“{what}” failed its test")
        if kind == "words" and s2 < s: out.append("a label can't make an injury milder")
    if level(*after(risk)) != "accept": out.append("still “" + level(*after(risk)) + "”")
    return out

print(f"{'danger':42}{'before':>13}{'after':>13}")
for r in sorted(risks, key=lambda r: -r[1] * r[2]):
    s, c = after(r)
    print(f"{r[0]:42}{r[1]*r[2]:4} {level(r[1], r[2]):8}{s*c:4} {level(s, c):8}")

print("\nWhat an inspector would ask:")
open_points = 0
for r in risks:
    for g in gaps(r):
        open_points += 1; print(f"  {r[0]}: {g}")
print("  nothing" if not open_points else f"{open_points} open points. Don't let anyone wear it yet.")

print("\nHow the current through a body depends on the voltage (hand to hand, damp skin, about 2 kilohms):")
for what, volts in (("two AA cells", 3), ("USB", 5), ("a scope's 30 V", 30), ("the mains", 230)):
    mA = 1000 * volts / 2000
    print(f"  {what:16}{mA:7.1f} mA  " + ("most people feel nothing" if mA < 3 else "can stop a heart" if mA > 30 else "hurts, and the muscles cramp"))
