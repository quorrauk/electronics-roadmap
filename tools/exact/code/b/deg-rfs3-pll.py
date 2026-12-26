# A phase-locked loop: from a slow, exact crystal to a fast, clean and tunable tone.
import math, random
REF, N = 1e6, 868                                 # the crystal's 1 MHz, times 868
KV = 20e6                                         # the oscillator changes by 20 MHz for each volt
def loop(width, seconds=800e-6, jump=860e6, seed=1):          # width: how eagerly it corrects, in Hz
    rnd = random.Random(seed); T = 1 / REF; w = 2 * math.pi * width
    volts = area = 0.0; phase = 0.0; f = jump; out = []; own = 0.0
    fast, slow = 2 * 0.7 * w * N / (2 * math.pi * KV), w * w * N / (2 * math.pi * KV)
    for k in range(int(seconds * REF)):
        f = jump + KV * volts + own               # the free oscillator starts at 860 MHz
        own += rnd.gauss(0, 2e3) - own * 0.002    # and wanders about by itself
        # TODO 1: after dividing by N, how far does the phase run away in one tick of the crystal? phase += 2 pi (f / N - REF) T
        pass
        seen = phase + rnd.gauss(0, 2e-4)         # the crystal and the phase detector are noisy, too
        # TODO 2: volts = -(fast * seen + slow * the sum of all seen * T so far)
        volts = 0.0
        out.append(f)
    return out
print("From 860 to 868 MHz:")
for width in (3e3, 10e3, 30e3, 100e3):
    f = loop(width); last = max((k for k, v in enumerate(f) if abs(v - 868e6) > 300e3), default=0) + 1; end = f[-150:]
    rough = math.sqrt(sum((v - 868e6) ** 2 for v in end) / len(end))
    print(f"  loop width {width / 1e3:4.0f} kHz: " + (f"on the spot after {last:3} us" if last < 790 else "never gets there      ") + f", then it wobbles by {rough / 1e3:5.1f} kHz")

print("\nWhich steps can it make?")
print(f"  with N as a whole number: {REF / 1e3:.0f} kHz apart. 868.3 MHz isn't possible")
def divider(n, part, bits=24):                    # sometimes N, sometimes N + 1, so that the mean is right
    store, total = 0, 0
    for _ in range(100000):
        store += round(part * 2 ** bits)
        # TODO 3: if store reaches 2 ** bits, take that away again and count N + 1 this time, otherwise N
        total += n
    return total / 100000
print(f"  jumping between 868 and 869: a mean of {divider(868, 0.3):.4f}, so {divider(868, 0.3) * REF / 1e6:.4f} MHz")

print("\nA mixer has two ears: with 868.3 MHz wanted and 10.7 MHz behind the mixer")
lo = 868.3 - 10.7; print(f"  oscillator at {lo:.1f} MHz. It also hears {lo - 10.7:.1f} MHz: the image")
