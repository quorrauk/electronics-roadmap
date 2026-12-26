# A pulse runs along a cable. What comes back depends only on what's at the end.
Z0 = 50.0                       # the cable
SPEED = 0.2                     # metres per nanosecond: two thirds of light
LENGTH = 10.0                   # metres
SOURCE = 50.0                   # resistance inside the generator
CELLS = 100                     # the cable, cut into pieces of 10 cm
DT = LENGTH / CELLS / SPEED     # so that a wave moves one piece at each step, in ns

def reflect(load):              # which part of a wave turns back at a resistor
    # TODO: 0 for a perfect match, +1 for nothing connected, -1 for a short circuit.
    return 0.0

def run(load, pulse_ns=10, until_ns=250, source=SOURCE):
    right, left = [0.0] * CELLS, [0.0] * CELLS     # waves going right and going left
    at_start, at_end = [], []
    for k in range(int(until_ns / DT)):
        off_the_end, off_the_start = right[-1], left[0]
        volts = 2.0 if k * DT < pulse_ns else 0.0
        right = [volts * Z0 / (source + Z0) + off_the_start * reflect(source)] + right[:-1]
        left = left[1:] + [off_the_end * reflect(load)]
        at_start.append(right[0] + left[0])
        at_end.append(right[-1] + left[-1])
    return at_start, at_end

def draw(name, volts):
    print(name)
    for k in range(10, len(volts), 20):            # one line every 10 ns
        if 20 < k * DT < 90: continue              # nothing happens while it's on its way
        v = volts[k]
        print(f"  {k * DT:4.0f} ns {v:6.2f} V  " + " " * (13 + min(round(v * 12), 0)) + "#" * abs(round(v * 12)))

for load, name in ((50, "50 ohm, a perfect match"), (1e9, "nothing connected"), (1e-9, "a short circuit"), (75, "75 ohm, a TV cable")):
    start, end = run(load, until_ns=150)
    draw(f"\nEnd of the cable: {name}. Reflected part: {reflect(load):+.2f}. Seen at the START:", start)

print("\nA logic signal: 5 V step, 20 ohm driver, 10 m of cable, nothing at the end. Seen at the END:")
start, end = run(1e9, pulse_ns=1e9, until_ns=700, source=20)
for k in range(50, len(end), 100):
    print(f"  {k * DT:4.0f} ns {end[k] * 2.5:6.2f} V")
