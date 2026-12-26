# Mirrors without metal, and glass that doesn't shine. Just thin layers, and light that meets itself.
import cmath, math
AIR, LOW, GLASS, HIGH = 1.00, 1.38, 1.52, 2.35    # how much each slows down light: air, magnesium fluoride, glass, titanium dioxide

def quarter(n, nm=550):                           # a layer in which light of this color fits exactly a quarter of its wave
    # TODO 1: nm / (4 n)
    return nm

def shines(layers, nm, back=GLASS):               # share of the light that comes back. layers from the air side: (n, thickness in nm)
    B, C = 1, back
    for n, d in reversed(layers):                 # start at the glass, and go outwards
        # TODO 2: the wave turns by delta = 2 pi n d / nm. Then: B, C = B cos + C j sin / n,  B j n sin + C cos
        pass
    r = (AIR * B - C) / (AIR * B + C); return abs(r) ** 2

def mean(layers): return sum(shines(layers, nm) for nm in range(420, 681, 10)) / 27
def picture(name, layers):
    print(f"\n{name}: {len(layers)} layers, {sum(d for _, d in layers):.0f} nm thick")
    for nm, color in ((420, "violet"), (470, "blue"), (510, "green"), (550, "green"), (590, "yellow"), (630, "red"), (680, "dark red")):
        R = shines(layers, nm); print(f"  {nm} nm {color:9} {100 * R:6.2f}% {'#' * round(40 * R)}")

print(f"Bare glass sends back {100 * shines([], 550):.2f}%")
picture("Lens coating", [(LOW, quarter(LOW))])
pair = [(HIGH, quarter(HIGH)), (LOW, quarter(LOW))]
picture("Mirror of 4 pairs", pair * 4)
# TODO 3: how many pairs for a mirror of at least 99.9% at 550 nm? Count up
need = 0
print(f"\nPairs for 99.9%: {need}. A bathroom mirror: about 90%")
# a filter: two mirrors with a gap of half a wave between them
m = pair * 4; gap = [(HIGH, quarter(HIGH)), (LOW, 2 * quarter(LOW))] ; filt = pair * 3 + gap + [(h, d) for h, d in reversed(pair * 3 + [(HIGH, quarter(HIGH))])]
through = [(nm / 10, 1 - shines(filt, nm / 10)) for nm in range(5000, 6001)]; best = max(through, key=lambda x: x[1]); wide = [nm for nm, t in through if t > best[1] / 2]
print(f"Two mirrors with a gap: {100 * best[1]:.0f}% of the light at {best[0]:.1f} nm goes THROUGH, in a band only {max(wide) - min(wide):.1f} nm wide")
# soap film and bent phones: look at the mirror from the side
def tilted(layers, angle): return [(n, d * math.sqrt(1 - (math.sin(math.radians(angle)) / n) ** 2)) for n, d in layers]
for a in (0, 30, 60):
    f = tilted(filt, a); print(f"  seen from {a:2} degrees, it lets through {max(range(4000, 6001), key=lambda nm: 1 - shines(f, nm / 10) if nm > 4600 else 0) / 10:.0f} nm")
