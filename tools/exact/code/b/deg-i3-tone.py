# A bass knob and a treble knob for an amplifier, each made of five numbers.
import cmath, math

RATE = 44100

def shelf(kind, hz, db):                    # Robert Bristow-Johnson's well-known recipe
    A = 10 ** (db / 40)
    w = 2 * math.pi * hz / RATE
    c, s = math.cos(w), math.sin(w) / 2 * math.sqrt(2)
    k = 2 * math.sqrt(A) * s
    if kind == "bass":
        b = [A * ((A + 1) - (A - 1) * c + k), 2 * A * ((A - 1) - (A + 1) * c), A * ((A + 1) - (A - 1) * c - k)]
        a = [(A + 1) + (A - 1) * c + k, -2 * ((A - 1) + (A + 1) * c), (A + 1) + (A - 1) * c - k]
    else:
        b = [A * ((A + 1) + (A - 1) * c + k), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - k)]
        a = [(A + 1) - (A - 1) * c + k, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - k]
    return [v / a[0] for v in b], [v / a[0] for v in a]

class Biquad:
    def __init__(self, b, a): self.b, self.a, self.s1, self.s2 = b, a, 0.0, 0.0
    def step(self, x):
        # TODO 1: y = b0 x + s1, then s1 = b1 x - a1 y + s2, then s2 = b2 x - a2 y
        return x

def gain_db(sections, hz):                  # measured with a real tone, not worked out
    for q in sections: q.s1 = q.s2 = 0.0
    n = int(RATE * max(0.1, 20 / hz)); peak = 0.0
    for i in range(n):
        y = math.sin(2 * math.pi * hz * i / RATE)
        for q in sections: y = q.step(y)
        if i > n * 0.6: peak = max(peak, abs(y))
    return 20 * math.log10(peak)

def show(name, sections):
    print("\n" + name)
    for hz in (30, 60, 125, 250, 500, 1000, 2000, 4000, 8000, 16000):
        g = gain_db(sections, hz)
        print(f"  {hz:6} Hz {g:+6.1f} dB  " + " " * max(0, round(14 + min(g, 0))) + "#" * max(1, round(abs(g))))

show("bass +12", [Biquad(*shelf("bass", 200, 12))])
show("treble -12", [Biquad(*shelf("treble", 3000, -12))])
show("both", [Biquad(*shelf("bass", 200, 12)), Biquad(*shelf("treble", 3000, -12))])

print("\nIn a small chip, a number has to be a whole number of steps:")
b, a = shelf("bass", 40, 12)
for bits in (30, 14, 10, 8):
    # TODO 2: round each number in b and a to a whole number of steps of 1 / 2**bits
    rb, ra = b, a
    d = cmath.sqrt(ra[1] ** 2 - 4 * ra[2])
    far = max(abs((-ra[1] + d) / 2), abs((-ra[1] - d) / 2))
    dc = sum(rb) / sum(ra) if abs(sum(ra)) > 1e-12 else float("inf")
    print(f"  {bits:2} bits: the farthest pole is at {far:.5f}, gain at 0 Hz {dc:.3f}, {'fine' if far < 1 else 'NOT STABLE'}")
