# Radar with a chirp: the later the echo, the higher the tone. Find two people in a room.
import math, random
random.seed(4)

LIGHT = 3e8
START, SWEEP, TIME = 24.0e9, 250e6, 1e-3       # the tone climbs by 250 MHz in 1 ms, from 24 GHz
N = 128                                        # samples per chirp
targets = [(1.8, 1.0, 0.0), (4.2, 0.25, 0.5)]  # distance in m, strength, speed in m/s (towards you is plus)

def beat(chirp):                               # what's left when you mix the echo with what you're sending now
    out = []
    for k in range(N):
        t = k / N * TIME
        s = random.gauss(0, 0.15)
        for d, a, v in targets:
            r = d - v * chirp * 2e-3           # a new chirp every 2 ms
            s += a * math.cos(2 * math.pi * (SWEEP / TIME * 2 * r / LIGHT * t + START * 2 * r / LIGHT))
        out.append(s)
    return out

def metres(bin_number):                        # how far away is an echo with this many turns per chirp?
    # TODO: one more turn means the echo is LIGHT / (2 x SWEEP) further away.
    return 0.0

def spectrum(x):                               # strength and angle of each whole number of turns
    out = []
    for b in range(16):
        w = [(1 - math.cos(2 * math.pi * k / N)) * x[k] for k in range(N)]
        out.append(sum(w[k] * complex(math.cos(2 * math.pi * b * k / N), -math.sin(2 * math.pi * b * k / N)) for k in range(N)) / N)
    return out

first = spectrum(beat(0))
print("  turns  metres  strength")
for b, z in enumerate(first):
    print(f"{b:6} {metres(b):7.2f} m {abs(z):6.2f}  {'#' * round(abs(z) * 40)}")

print("\nWho moves? The change of angle between two chirps, 2 ms apart:")
second = spectrum(beat(1))
for b in (3, 7):
    turn = (second[b] * first[b].conjugate())
    angle = math.atan2(turn.imag, turn.real)
    speed = -angle / (2 * math.pi) * (LIGHT / START) / 2 / 2e-3
    print(f"  echo at {metres(b):.1f} m: {math.degrees(angle):6.1f} degrees, {speed:5.2f} m/s")
