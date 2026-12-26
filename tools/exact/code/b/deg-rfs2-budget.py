# How weak may a signal be, and how strong may a neighbour be? A receiver, stage by stage.
import math, itertools
def db(x): return 10 * math.log10(x)
def times(d): return 10 ** (d / 10)

# name: gain in dB, noise figure in dB, and the input power in dBm at which a neighbour begins to make ghosts (IIP3)
PARTS = {"filter": (-2.0, 2.0, 60.0), "LNA": (18.0, 0.8, -2.0), "mixer": (-6.0, 7.0, 12.0), "IF amp": (30.0, 4.0, -10.0)}

def chain(names):
    gain, F, ghost = 1.0, 0.0, 0.0
    for i, n in enumerate(names):
        g, nf, ip = PARTS[n]
        # TODO 1: Friis: the first stage adds times(nf). Each later one adds (times(nf) - 1) / gain, where gain is that of all before it
        F = times(nf)
        # TODO 2: ghosts add up the other way round: 1/IIP3 grows by gain / times(ip)
        ghost = 1 / times(ip)
        gain *= times(g)
    return db(gain), db(F), -db(ghost)

BAND, NEED = 125e3, 6.0                           # Hz, and how many dB the signal must stand above the noise
print("order                               gain   noise figure   weakest signal   IIP3    range without ghosts")
for names in (("filter", "LNA", "mixer", "IF amp"), ("LNA", "filter", "mixer", "IF amp"), ("filter", "mixer", "IF amp"), ("filter", "mixer", "LNA", "IF amp")):
    g, nf, ip = chain(names); floor = -174 + db(BAND) + nf
    print(f"{' > '.join(names):34} {g:5.1f}   {nf:6.1f} dB     {floor + NEED:7.1f} dBm     {ip:5.1f}   {2 / 3 * (ip - floor):5.1f} dB")

g, nf, ip = chain(("filter", "LNA", "mixer", "IF amp"))
print("\nWho makes the noise? Take each stage's own noise away:")
for n in ("LNA", "mixer", "IF amp"):
    keep = PARTS[n]; PARTS[n] = (keep[0], 0.0, keep[2]); print(f"  without that of the {n:7} {nf - chain(('filter', 'LNA', 'mixer', 'IF amp'))[1]:5.2f} dB better"); PARTS[n] = keep

print("\nTwo strong neighbours at 868.4 and 868.7 MHz make ghosts at", ", ".join(f"{2 * a - b:.1f}" for a, b in ((868.4, 868.7), (868.7, 868.4))), "MHz")
for p in (-60, -50, -40, -30):
    ghost = 3 * p - 2 * ip; print(f"  neighbours of {p} dBm: a ghost of {ghost:6.1f} dBm, " + ("below the noise" if ghost < -174 + db(BAND) + nf else "it drowns the weakest signals"))
