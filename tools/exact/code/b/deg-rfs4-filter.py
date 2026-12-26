# From the transmitter to the air: a filter that keeps the harmonics in, and a link that gets there.
import cmath, math
F0, R = 868e6, 50.0

def ladder(n, ripple=0.1):                        # Chebyshev low-pass: the g values of an odd n
    b = math.log(1 / math.tanh(ripple / 17.37)); y = math.sinh(b / (2 * n))
    a = [math.sin((2 * k - 1) * math.pi / (2 * n)) for k in range(1, n + 1)]; c = [y * y + math.sin(k * math.pi / n) ** 2 for k in range(1, n + 1)]
    g = [2 * a[0] / y]
    for k in range(1, n): g.append(4 * a[k - 1] * a[k] / (c[k - 1] * g[-1]))
    return g
def parts(n, corner):                             # C to ground, L in series, C to ground ...
    # TODO 1: for each g: at an even place (0, 2, ...) a capacitor g / (2 pi corner R), at an odd one a coil g * R / (2 pi corner)
    return [1e-15 if k % 2 == 0 else 1e-15 for k in range(n)]
def loss(values, f, q=1e9):                       # in dB. q: the quality of the coils
    A, B, C, D = 1, 0, 0, 1; w = 2 * math.pi * f
    for k, v in enumerate(values):
        if k % 2 == 0: Y = 1j * w * v; A, B, C, D = A + B * Y, B, C + D * Y, D
        else: Z = w * v * (1j + 1 / q); A, B, C, D = A, A * Z + B, C, C * Z + D
    return 20 * math.log10(abs(A + B / R + C * R + D) / 2)

HARMONICS = {2: -18.0, 3: -22.0, 4: -35.0}         # dBm, what this amplifier gives beside its 14 dBm at 868 MHz
LIMIT = -30.0                                     # dBm, above 1 GHz
for n in (3, 5, 7):
    v = parts(n, 1.0e9)
    print(f"{n} parts: " + ", ".join(f"{x * 1e12:.1f} pF" if k % 2 == 0 else f"{x * 1e9:.1f} nH" for k, x in enumerate(v)))
    print(f"   lost at 868 MHz: {loss(v, F0):.2f} dB, with real coils (quality 40): {loss(v, F0, 40):.2f} dB")
    print("   harmonics: " + ", ".join(f"{h}x: {p - loss(v, h * F0, 40):.0f} dBm" for h, p in HARMONICS.items()) + ("   fine" if all(p - loss(v, h * F0, 40) < LIMIT for h, p in HARMONICS.items()) else "   TOO MUCH"))

def arrives(power, gains, km, f=F0, extra=0):     # dBm at the receiver
    # TODO 2: free space: 20 log10(4 pi d f / c), with d in metres. Power plus gains minus that, minus extra
    return power
print("\n14 dBm, two antennas with 2 dBi each:")
for km, extra, where in ((0.1, 0, "in a field"), (0.1, 40, "through a house"), (2, 0, "hill to hill"), (2, 30, "through a village")):
    p = arrives(14, 4, km, extra=extra); print(f"  {km:3} km {where:18} {p:6.0f} dBm. LoRa (-123) " + ("hears it" if p > -123 else "doesn't") + ", simple radio (-100) " + ("hears it" if p > -100 else "doesn't"))
print("\nA quarter-wave wire:", ", ".join(f"{f} MHz: {0.95 * 299792.458 / f / 4:.0f} mm" for f in (433, 868, 2450)))
