# AM and FM, made and decoded in software. The "message" is a 400 Hz tone.
import cmath, math, random

RATE = 96000
CARRIER = 24000
N = 9600                                   # a tenth of a second
random.seed(3)
message = [math.sin(2 * math.pi * 400 * k / RATE) for k in range(N)]

def make_am(depth=0.8):
    return [(1 + depth * m) * math.cos(2 * math.pi * CARRIER * k / RATE) for k, m in enumerate(message)]

def make_fm(swing=2000):                   # swing: how many hertz the message moves the carrier
    out, angle = [], 0.0
    for m in message:
        angle += 2 * math.pi * (CARRIER + swing * m) / RATE
        out.append(math.cos(angle))
    return out

def to_iq(x):
    """Turn the carrier back by its own angle, then smooth. What's left is an arrow that moves slowly."""
    turned = [v * cmath.exp(-2j * math.pi * CARRIER * k / RATE) for k, v in enumerate(x)]
    out, a, b = [], 0j, 0j
    for v in turned:
        a += 0.35 * (v - a)
        b += 0.35 * (a - b)
        out.append(2 * b)
    return out

def am_decode(x):
    return [0.0 for v in to_iq(x)]         # TODO 1: the LENGTH of the arrow

def fm_decode(x):
    iq = to_iq(x)
    return [0.0 for k in range(1, N)]      # TODO 2: how far the arrow TURNED since the last sample, in hertz

def quality(got):
    """How much of what came out is the message (dB)."""
    got = [sum(got[k - 48:k]) / 48 for k in range(960, 9600 - 240)]     # an audio filter
    middle = sum(got) / len(got)
    s = sum((g - middle) * math.sin(2 * math.pi * 400 * k / RATE) for k, g in enumerate(got)) * 2 / len(got)
    c = sum((g - middle) * math.cos(2 * math.pi * 400 * k / RATE) for k, g in enumerate(got)) * 2 / len(got)
    tone = (s * s + c * c) / 2
    rest = sum((g - middle) ** 2 for g in got) / len(got) - tone
    return math.sqrt(2 * tone), 10 * math.log10(max(tone, 1e-9) / max(rest, 1e-9))

for noise in (0.0, 0.3, 1.0):
    for name, made, decode in (("AM", make_am(), am_decode), ("FM", make_fm(), fm_decode)):
        heard = [v + random.gauss(0, noise) for v in made]
        size, db = quality(decode(heard))
        print(f"noise {noise}: {name}   message {size:7.2f}   {db:5.1f} dB cleaner than the rest")
