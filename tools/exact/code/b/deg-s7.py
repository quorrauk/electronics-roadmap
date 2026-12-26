# Convolution: give a dry sound the echo of a room.
import math, random, struct, wave

def convolve(x, h):
    y = [0] * (len(x) + len(h) - 1)
    for j, strength in enumerate(h):
        if strength:                            # most of the room is silence, so skip it
            for k, v in enumerate(x):
                y[k + j] += v * strength
    return y

print("Test:", convolve([1, 2, 3], [1, 1]), "should be [1, 3, 5, 3]")

RATE = 8000
def note(hertz, seconds):                       # a plucked string, more or less
    return [math.sin(2 * math.pi * hertz * k / RATE) * math.exp(-6 * k / RATE) for k in range(int(seconds * RATE))]
dry = note(262, 0.3) + note(330, 0.3) + note(392, 0.3) + [0] * 800

random.seed(1)
room = [0.0] * 4000                             # half a second
room[0] = 1                                     # the sound that comes straight to you
for echo in range(40):                          # and 40 echoes, later and weaker
    when = random.randint(200, 3999)
    room[when] += random.choice((-1, 1)) * 0.6 * math.exp(-when / 1200)

wet = convolve(dry, room)
print("Lengths:", len(dry), "+", len(room), "- 1 =", len(wet))

def draw(name, x):                              # loudness, in 50 ms pieces
    print(name)
    for k in range(0, 9600, 800):
        piece = x[k:k + 400] or [0]
        print(f"  {k / RATE:4.1f} s |" + "#" * round(60 * math.sqrt(sum(v * v for v in piece) / len(piece))))
draw("dry", dry)
draw("with the room", wet)

def save(name, x):
    top = max(abs(v) for v in x) or 1
    with wave.open(name, "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(RATE)
        f.writeframes(b"".join(struct.pack("<h", int(30000 * v / top)) for v in x))
try:
    save("dry.wav", dry); save("room.wav", wet)
    print("Saved dry.wav and room.wav")
except OSError:
    print("No room to save sound files here")
