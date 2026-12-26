# Match an antenna to 50 ohms with two parts, and see what's left of it with parts from a real drawer.
import cmath, math
F0 = 868e6                                        # Hz. An antenna near your body: 18 ohms, and a bit of capacitor in series
def antenna(f): return complex(18 + 6 * (f / F0 - 1), -35 * F0 / f + 25 * (f / F0 - 1))

def reflected(Z):                                 # how much of the wave comes back, 0 to 1, with 50 ohms as the goal
    # TODO 1: (Z - 50) / (Z + 50). Its size is abs()
    return 1.0
def side_by_side(a, b): return a * b / (a + b)

def match(Z):                                     # first a part in series that leaves a chosen rest, then one to ground
    R = Z.real; Q = math.sqrt(50 / R - 1)
    # TODO 2: the series part must turn the reactance of Z into +Q * R. So: Q * R - Z.imag. The one to ground is -50 / Q
    return 1.0, -1e6

def together(f, L, C, quality=1e9):               # what the radio sees: C to ground, side by side with L in series with the antenna
    w = 2 * math.pi * f; coil = complex(w * L / quality, w * L)
    return side_by_side(1 / (1j * w * C), coil + antenna(f))
def show(f, L, C, q=1e9):
    G = reflected(together(f, L, C, q)); return f"{100 * G * G:5.1f}% come back (S11 = {20 * math.log10(max(G, 1e-5)):6.1f} dB)"

Z = antenna(F0); G = reflected(Z)
print(f"The antenna: {Z.real:.0f} {Z.imag:+.0f}j ohms. {100 * G * G:.0f}% of the power comes back")
Xs, Xp = match(Z); L, C = Xs / (2 * math.pi * F0), -1 / (2 * math.pi * F0 * Xp)
print(f"In series {L * 1e9:.2f} nH, and to ground {C * 1e12:.2f} pF")
print("  exactly these:         ", show(F0, L, C))
L2, C2 = 10e-9, 4.7e-12
print(f"  from the drawer (10 nH, 4.7 pF):", show(F0, L2, C2))
print("  coil 5% too large:     ", show(F0, L2 * 1.05, C2)); print("  coil 5% too small:     ", show(F0, L2 * 0.95, C2))

print("\nOver the frequency, with the parts from the drawer:")
for f in (780, 830, 868, 900, 950): print(f"  {f} MHz: {show(f * 1e6, L2, C2)}")
q = 40; w = 2 * math.pi * F0; lost = (w * L2 / q) / (w * L2 / q + Z.real)
print(f"\nA coil with a quality of {q} has {w * L2 / q:.1f} ohms of its own: {100 * lost:.0f}% of the power only makes it warm")

print("\nWhat a cable does to it: the bare antenna, seen through 50-ohm cable (the wave runs at 0.66 of the speed of light)")
for mm in (0, 20, 40, 57):
    turn = 2 * 2 * math.pi * F0 / (0.66 * 299.792458e9) * mm; g = (Z - 50) / (Z + 50) * cmath.exp(-1j * turn); z = 50 * (1 + g) / (1 - g)
    print(f"  {mm:2} mm: {z.real:5.0f} {z.imag:+5.0f}j ohms, still {100 * abs(g) ** 2:.0f}% come back")
