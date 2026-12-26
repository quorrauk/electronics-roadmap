# Predict the inductance of a coil that you wind yourself.
import math

MU = 4e-7 * math.pi

def simple(n, diameter, length):             # the textbook formula, all in metres. Good only for a long coil
    return MU * n * n * math.pi * (diameter / 2)**2 / length

def wheeler(n, diameter, length):            # Wheeler's rule for a real, short coil. Within about 1%
    r = diameter / 2
    # TODO 1: like the simple formula, but the coil counts as 0.9 r longer than it is.
    return 0.0

def ring(l, c):                              # the frequency at which it rings with a capacitor
    # TODO 2: f = 1 / (2 pi sqrt(L C))
    return 0.0

TUBE, WIRE = 0.032, 0.00035                  # a tube of 32 mm and wire of 0.3 mm (0.35 with its varnish)
C = 100e-9

print("turns  length    simple    Wheeler   wire     ohm    rings at")
for n in (10, 20, 50, 100, 200):
    length = n * WIRE
    wire = n * math.pi * TUBE
    ohm = 1.72e-8 * wire / (math.pi * 0.00015**2)
    l = wheeler(n, TUBE, length)
    f = ring(l, C) if l else 0
    print(f"{n:4} {length * 1000:6.1f} mm {simple(n, TUBE, length) * 1e6:7.1f} uH {l * 1e6:7.1f} uH {wire:5.1f} m {ohm:6.2f} {f / 1000:8.1f} kHz")
