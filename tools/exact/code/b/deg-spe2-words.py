# Which word was that? Compare a spoken word with one example of each, though it's faster, slower, higher or noisier.
import math, random
random.seed(11); RATE = 8000; FRAME = 160          # 20 ms for each picture of the sound
F = {"a": (730, 1090, 2440), "e": (530, 1840, 2480), "i": (270, 2290, 3010), "o": (570, 840, 2410), "u": (300, 870, 2240)}
WORDS = {"lamp on": "aio", "lamp off": "aoi", "open": "oei", "close": "uoi", "help": "eoi"}   # pretend words, made of vowels
UNKNOWN = ["iu", "iuiu", "aua"]                   # sounds that are none of them

def say(vowels, pitch, speed, noise, size=1.0):   # size: a small head has higher echoes
    out, st, phase = [], [[0.0, 0.0] for _ in range(3)], 0.0
    for k, v in enumerate(vowels):
        n = int(RATE * 0.16 / speed * (random.uniform(0.5, 2.0) if noise > 0.03 else 1.0))      # nobody says it twice the same way
        nxt = vowels[min(k + 1, len(vowels) - 1)]
        for i in range(n):
            phase += pitch / RATE; hit = phase >= 1; phase -= hit; x = 1.0 if hit else 0.0
            slide = max(0.0, (i / n - 0.6) / 0.4)
            for j, w in enumerate((80, 100, 150)):
                f = (F[v][j] * (1 - slide) + F[nxt][j] * slide) * size
                r = math.exp(-math.pi * w / RATE); y = x * (1 - r) + 2 * r * math.cos(2 * math.pi * f / RATE) * st[j][0] - r * r * st[j][1]
                st[j][1] = st[j][0]; st[j][0] = y; x = y
            out.append(x)
    rms = math.sqrt(sum(v * v for v in out) / len(out))
    return [v / rms + random.gauss(0, noise) for v in out]

def mel(f):                                       # how high it seems to the ear
    # TODO 1: 2595 * log10(1 + f / 700). The ear hears steps, not Hz
    return f
def back(m):                                      # the way back, found by halving
    lo, hi = 0.0, 8000.0
    for _ in range(40):
        mid = (lo + hi) / 2; lo, hi = (mid, hi) if mel(mid) < m else (lo, mid)
    return lo
BANDS = [back(mel(200) + (mel(3400) - mel(200)) * i / 13) for i in range(14)]
TURN = [(2 * math.pi * f / RATE) for f in BANDS]
WIN = [0.5 - 0.5 * math.cos(2 * math.pi * i / FRAME) for i in range(FRAME)]

def pictures(x):                                  # 14 loudnesses for each 20 ms, in dB, without the volume
    out = []
    for s in range(0, len(x) - FRAME + 1, FRAME):
        row = []
        for w in TURN:                            # Goertzel: one frequency at a time
            c = 2 * math.cos(w); a = b = 0.0
            for i in range(FRAME): a, b = x[s + i] * WIN[i] + c * a - b, a
            row.append(10 * math.log10(a * a + b * b - c * a * b + 1.0))
        m = sum(row) / len(row); out.append([v - m for v in row])
    return out

def apart(p, q): return math.sqrt(sum((a - b) ** 2 for a, b in zip(p, q)) / len(p))

def rigid(A, B):                                  # picture 1 with picture 1, 2 with 2 …
    n = min(len(A), len(B)); return sum(apart(A[i], B[i]) for i in range(n)) / n + abs(len(A) - len(B)) * 0.1
def stretch(A, B):                                # let the time run faster or slower
    big = 1e9; D = [[big] * (len(B) + 1) for _ in range(len(A) + 1)]; D[0][0] = 0.0
    for i in range(1, len(A) + 1):
        for j in range(1, len(B) + 1):
            # TODO 2: the cheapest way to get here: from the left, from below, or from both. Plus how far these two are apart
            D[i][j] = D[i - 1][j - 1] + apart(A[i - 1], B[j - 1])
    return min(D[len(A)][len(B)], big) / (len(A) + len(B))

KNOWN = {w: pictures(say(v, 120, 1.0, 0.02)) for w, v in WORDS.items()}
LIMIT = 2.9                                       # worse than this: I don't know that word
def guess(x, how, limit=None):
    A = pictures(x); d = sorted((how(A, B), w) for w, B in KNOWN.items())
    # TODO 3: if there's a limit and even the best is worse, return "?"
    pass
    return d[0][1]

def test(how, noise, sizes=(1.0,), n=10, limit=None):
    good = 0
    for w, v in WORDS.items():
        for _ in range(n): good += guess(say(v, random.uniform(90, 160), random.uniform(0.7, 1.4), noise, random.choice(sizes)), how, limit) == w
    return f"{good:2} of {n * len(WORDS)}"

print("                                  rigid       stretched")
for label, noise, sizes in (("quiet, same person", 0.05, (1.0,)), ("noisy hall", 0.6, (1.0,)), ("other people, quiet", 0.05, (0.88, 1.15))):
    print(f"  {label:28} {test(rigid, noise, sizes):>10}  {test(stretch, noise, sizes):>10}")
if "-v" in __import__("sys").argv:
    for v in list(WORDS.values()) + UNKNOWN:
        print(v, sorted(round(min(stretch(pictures(say(v, random.uniform(90, 160), random.uniform(.7,1.4), 0.05)), B) for B in KNOWN.values()), 2) for _ in range(8)))
wrong = sum(guess(say(v, random.uniform(90, 160), 1.0, 0.05), stretch, LIMIT) != "?" for v in UNKNOWN for _ in range(5))
print(f"\nUnknown sounds taken for a word: {wrong} of 15. And with the limit, known ones: {test(stretch, 0.05, limit=LIMIT)}")
