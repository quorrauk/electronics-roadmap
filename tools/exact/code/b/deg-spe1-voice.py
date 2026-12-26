# A voice from nothing: a buzz, three echoes in a tube, and out comes a vowel. Then find the pitch of a voice.
import math, random, wave, struct
RATE = 8000                                       # samples in a second. Enough for a telephone
# the three strongest echoes (formants) of a grown-up's mouth, in Hz. Rough textbook figures
VOWELS = {"ah (father)": (730, 1090, 2440), "ee (see)": (270, 2290, 3010), "oo (boot)": (300, 870, 2240), "eh (bed)": (530, 1840, 2480)}
WIDE = (80, 100, 150)                             # how sharp each echo is, in Hz

def buzz(pitch, seconds):                         # the vocal cords: one push of air for each turn
    out, phase = [], 0.0
    for i in range(int(RATE * seconds)):
        phase += pitch(i / RATE) / RATE
        hit = phase >= 1; phase -= hit
        out.append(1.0 if hit else 0.0)
    return out

def echo(x, f, width):                            # one echo of the mouth: two numbers fed back
    r = math.exp(-math.pi * width / RATE)
    # TODO 1: the two feedback numbers. a = 2 * r * cos(2 pi f / RATE), b = -r * r
    a, b = 0.0, 0.0
    out, y1, y2 = [], 0.0, 0.0
    for v in x:
        y = v + a * y1 + b * y2
        out.append(y); y1, y2 = y, y1
    return out

def speak(vowel, pitch=lambda t: 120.0, seconds=0.5):
    x = buzz(pitch, seconds)
    for f, w in zip(VOWELS[vowel], WIDE): x = echo(x, f, w)
    top = max(abs(v) for v in x) or 1
    return [v / top for v in x]

def loud(x, f):                                   # how much of one frequency is in there
    n = len(x); c = s = 0.0
    for i, v in enumerate(x):
        w = v * (0.5 - 0.5 * math.cos(2 * math.pi * i / n)); a = 2 * math.pi * f * i / RATE
        c += w * math.cos(a); s += w * math.sin(a)
    return math.hypot(c, s) / n

def pitch_of(x, low=70, high=400):                # shift the sound against itself until it fits again
    best, where = 0.0, 0
    total = sum(v * v for v in x) or 1
    for lag in range(RATE // high, RATE // low + 1):
        # TODO 2: how well does x fit to itself, moved by lag? Add up x[i] * x[i + lag], and divide by total
        fit = 0.0
        if fit > best: best, where = fit, lag
    # TODO 3: below 0.3 it's a hiss, not a voice: return 0. Otherwise turn the shift into Hz
    return RATE / where if where else 0

print("How loud is each 200 Hz step? (120 Hz voice)")
for name in VOWELS:
    x = speak(name)[1000:3000]
    bars = [max(loud(x, f) for f in range(b, b + 200, 40)) for b in range(120, 3400, 200)]
    top = max(bars) or 1
    print(f"  {name:12} " + "".join(" .:-=+*#%@"[max(0, min(9, int(9 + 6 * math.log10(b / top + 1e-9))))] for b in bars) + f"   echoes at {VOWELS[name]}")

print("\nWhich pitch?")
random.seed(3)
for label, x, true in (("a low voice", speak("ah (father)", lambda t: 98.0)[1000:1800], 98), ("a child", speak("ee (see)", lambda t: 260.0)[1000:1800], 260),
                       ("a hiss, like “sss”", [random.gauss(0, 1) for _ in range(800)], 0)):
    print(f"  {label:20} really {true or 'none':>4}   found {pitch_of(x):5.0f}")

song = []                                         # “ah-ee?”: the pitch rises, as in a question
for v, a, b in (("ah (father)", 110, 115), ("ee (see)", 115, 190)): song += speak(v, lambda t: a + (b - a) * t / 0.5)
try:
    with wave.open("voice.wav", "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(RATE)
        f.writeframes(b"".join(struct.pack("<h", int(20000 * v)) for v in song))
    print("\nWritten: voice.wav. Open it and listen")
except OSError: print("\nThis place can't save files. Run it on your computer to hear it")
