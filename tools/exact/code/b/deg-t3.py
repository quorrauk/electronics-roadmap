# Three RC stages in a row, inside a loop. At which gain does it start to sing?
import cmath, math

R, C = 10e3, 10e-6                        # each stage

def chain(f):
    """What a ladder of three RCs does to a tone of f hertz."""
    s = 2j * math.pi * f * R * C
    return 1 / (s ** 3 + 5 * s ** 2 + 6 * s + 1)

print("  hertz     gain      dB    phase")
last = 0
for f in (0.1, 0.3, 1, 2, 3, 3.9, 5, 10):
    h = chain(f)
    phase = math.degrees(cmath.phase(h))
    while phase > last + 1: phase -= 360  # keep it going down
    last = phase
    print(f"{f:7}  {abs(h):7.4f}  {20 * math.log10(abs(h)):6.1f}  {phase:6.0f}")

low, high = 1.0, 10.0                     # the phase is -180 where the imaginary part is zero
for _ in range(50):
    middle = (low + high) / 2
    if chain(middle).imag < 0: low = middle
    else: high = middle
sing = middle
limit = 1 / abs(chain(sing))
print(f"It should sing at {sing:.2f} Hz once the gain passes {limit:.1f}")
