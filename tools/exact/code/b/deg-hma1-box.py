# A box that clicks together without glue. The laser eats a little of each edge (the kerf), so draw everything a bit too large.
WIDE, DEEP, HIGH = 80.0, 60.0, 40.0               # outside of the box, in mm
THICK = 3.0                                       # measure your sheet! “3 mm” plywood is often 2.7
KERF = 0.16                                       # how wide the laser burns, in mm
SQUEEZE = 0.04                                    # how much too large a finger should be, and too small a gap, for a firm fit. Wood gives, acrylic doesn't

def fingers(length):                              # how many pieces an edge is cut into: always odd, so both ends look alike
    # TODO 1: about 3 thicknesses for each finger, at least 3 fingers, and always an odd number
    return 4

def drawn(width, tab):                            # what to draw, so that a finger (or a gap) comes out right
    # TODO 2: the beam takes KERF / 2 from each side of a finger, and widens each gap. And a finger should be SQUEEZE too large
    return width
def cut(width, tab): return width - KERF if tab else width + KERF      # what the laser makes of it

def edge(length, out):                            # one edge as steps (along, depth). out: does it begin with a finger?
    n = fingers(length); w = length / n; pts, at = [], 0.0
    grow = (drawn(w, True) - w) / 2
    for i in range(n):
        tab = (i % 2 == 0) == out; end = length if i == n - 1 else (i + 1) * w + (grow if tab else -grow)
        depth = 0.0 if tab else THICK
        pts += [(at, depth), (end, depth)]; at = end
    return pts

def panel(w, h, outs):                            # four edges, walked round clockwise
    edges = [edge(l, o) for l, o in zip((w, h, w, h), outs)]; p = []
    for k in range(4):
        e = edges[k]; e[0] = (edges[k - 1][-1][1], e[0][1]); e[-1] = (e[-1][0] - edges[(k + 1) % 4][0][1], e[-1][1])      # both edges meet in the corner
    for k, e in enumerate(edges): p += [[(a, d), (w - d, a), (w - a, h - d), (d, h - a)][k] for a, d in e]
    return p

PANELS = [("bottom", WIDE, DEEP, (1, 1, 1, 1)), ("front", WIDE, HIGH, (0, 1, 0, 1)), ("back", WIDE, HIGH, (0, 1, 0, 1)), ("left", DEEP, HIGH, (0, 0, 0, 0)), ("right", DEEP, HIGH, (0, 0, 0, 0)), ("lid", WIDE, DEEP, (1, 1, 1, 1))]

print("Edge     pieces   each     finger as cut   gap as cut   squeeze")
good = True
for name, l in (("wide", WIDE), ("deep", DEEP), ("high", HIGH)):
    n = fingers(l); w = l / n; f, g = cut(drawn(w, True), True), cut(drawn(w, False), False)
    ok = n % 2 == 1 and 0 < f - g < 0.2; good &= ok
    print(f"{name:7} {n:5}   {w:6.2f}   {f:9.2f}   {g:12.2f}   {f - g:8.2f} mm   {'fits firmly' if ok else 'even number: the ends will clash' if n % 2 == 0 else 'falls apart' if f <= g else 'too tight: it splits'}")

# TODO 3: how much sheet does it need? Add up w * h for all PANELS, in square cm
area = 0
print(f"\nSheet needed: {area:.0f} cm² of {THICK} mm. Cut length: {sum(2 * (w + h) for _, w, h, _ in PANELS) / 1000:.2f} m and the fingers on top")
x, svg = 5.0, []
for name, w, h, outs in PANELS:
    svg.append(f'<polygon points="{" ".join(f"{x + a:.3f},{5 + b:.3f}" for a, b in panel(w, h, outs))}" fill="none" stroke="red" stroke-width="0.05"/><text x="{x + w / 2 - 6:.0f}" y="{5 + h / 2:.0f}" font-size="5" fill="blue">{name}</text>'); x += w + 5
out = f'<svg xmlns="http://www.w3.org/2000/svg" width="{x:.0f}mm" height="{DEEP + 10:.0f}mm" viewBox="0 0 {x:.0f} {DEEP + 10:.0f}">' + "".join(svg) + "</svg>"
try: open("box.svg", "w").write(out); print("Written: box.svg. " + ("Cut two small test pieces first" if good else "But don't cut it yet"))
except OSError: print(out)
