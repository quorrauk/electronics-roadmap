# Reads a KiCad board file and does the boring part of a design review.
import math, os, re

SAMPLE = '''(kicad_pcb (version 20240108)
 (gr_line (start 0 0) (end 40 0) (layer "Edge.Cuts")) (gr_line (start 40 0) (end 40 30) (layer "Edge.Cuts"))
 (gr_line (start 40 30) (end 0 30) (layer "Edge.Cuts")) (gr_line (start 0 30) (end 0 0) (layer "Edge.Cuts"))
 (footprint "SOT-23-5" (layer "F.Cu") (at 10 8) (property "Reference" "U1") (property "Value" "AP2112K-3.3")
  (pad "1" smd rect (at -1 1) (net 1 "+5V")) (pad "2" smd rect (at -1 0) (net 2 "GND")) (pad "5" smd rect (at 1 1) (net 3 "+3V3")))
 (footprint "DFN-4" (layer "F.Cu") (at 30 22 90) (property "Reference" "U2") (property "Value" "SHT40")
  (pad "1" smd rect (at -0.7 0.4) (net 4 "SDA")) (pad "3" smd rect (at 0.7 0.4) (net 3 "+3V3")) (pad "4" smd rect (at 0.7 -0.4) (net 2 "GND")))
 (footprint "C_0805" (layer "F.Cu") (at 7 9) (property "Reference" "C1") (property "Value" "1u")
  (pad "1" smd rect (at 1 0) (net 1 "+5V")) (pad "2" smd rect (at -1 0) (net 2 "GND")))
 (footprint "C_0805" (layer "F.Cu") (at 13 9) (property "Reference" "C2") (property "Value" "1u")
  (pad "1" smd rect (at -1 0) (net 3 "+3V3")) (pad "2" smd rect (at 1 0) (net 2 "GND")))
 (footprint "C_0805" (layer "F.Cu") (at 20 22) (property "Reference" "C3") (property "Value" "100n")
  (pad "1" smd rect (at 1 0) (net 3 "+3V3")) (pad "2" smd rect (at -1 0) (net 2 "GND")))
 (footprint "TestPoint_Pad_D1.5mm" (layer "F.Cu") (at 20 5) (property "Reference" "TP1") (property "Value" "3V3") (pad "1" smd circle (at 0 0) (net 3 "+3V3")))
 (segment (start 13 9) (end 20 12) (width 0.5) (layer "F.Cu") (net 3)) (segment (start 20 12) (end 30 21) (width 0.15) (layer "F.Cu") (net 3))
 (segment (start 30 22) (end 39.8 22) (width 0.2) (layer "F.Cu") (net 4))
 (via (at 5 5) (size 0.6) (drill 0.3) (layers "F.Cu" "B.Cu") (net 2)) (via (at 20 15) (size 0.6) (drill 0.3) (layers "F.Cu" "B.Cu") (net 2)))'''

def parse(text):                                   # brackets become lists
    stack = [[]]
    for q, word in re.findall(r'"((?:[^"\\]|\\.)*)"|([()]|[^\s()"]+)', text):
        if word == "(": stack.append([])
        elif word == ")": done = stack.pop(); stack[-1].append(done)
        else: stack[-1].append(word or q)
    return stack[0][0]
def all_of(node, name): return [n for n in node if isinstance(n, list) and n and n[0] == name]
def first(node, name, default=None): return next(iter(all_of(node, name)), default)
def numbers(node): return [float(x) for x in node[1:] if re.fullmatch(r"-?[\d.]+", x)]

text = open("board.kicad_pcb", encoding="utf-8").read() if os.path.exists("board.kicad_pcb") else SAMPLE
board = parse(text); nets = {n[1]: n[2] for n in all_of(board, "net") if len(n) > 2}

pads = []                                          # (part, value, pad, net, x, y)
for f in all_of(board, "footprint"):
    names = {p[1]: p[2] for p in all_of(f, "property")} | {t[1].capitalize(): t[2] for t in all_of(f, "fp_text")}
    x, y, *turn = numbers(first(f, "at")); a = math.radians(turn[0] if turn else 0)
    for p in all_of(f, "pad"):
        px, py = numbers(first(p, "at"))[:2]; net = first(p, "net", ["net", "", ""])
        net = net[-1]; nets.setdefault(first(p, "net", ["", ""])[1], net)
        pads.append((names.get("Reference", "?"), names.get("Value", ""), p[1], net, x + px * math.cos(a) + py * math.sin(a), y - px * math.sin(a) + py * math.cos(a)))

POWER = re.compile(r"^/?(\+|V[CDB]|3V3|5V)"); problems = []
def distance(a, b): return math.hypot(a[4] - b[4], a[5] - b[5])

# 1. Each supply pin of each chip needs a capacitor close by
for p in pads:
    if p[0].startswith("U") and POWER.match(p[3]):
        # TODO 1: the distances from p to every pad of a part whose name starts with C and that has the same net
        near = []
        if not near or min(near) > 3: problems.append(f"{p[0]} pin {p[2]} ({p[3]}): " + (f"nearest capacitor is {min(near):.1f} mm away" if near else "no capacitor at all"))

# 2. Power tracks should be wide
for s in all_of(board, "segment"):
    net, width = nets.get(first(s, "net")[1], first(s, "net")[1]), numbers(first(s, "width"))[0]
    # TODO 2: if net matches POWER and width is below 0.3, add a sentence to problems
    pass

# 3. Copper near the edge gets cut when the board is milled
edge = [(numbers(first(g, "start")), numbers(first(g, "end"))) for g in all_of(board, "gr_line") if first(g, "layer")[1] == "Edge.Cuts"]
def to_line(p, a, b):
    L = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 or 1e-9; t = max(0, min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / L))
    return math.hypot(p[0] - a[0] - t * (b[0] - a[0]), p[1] - a[1] - t * (b[1] - a[1]))
for s in all_of(board, "segment"):
    for end in ("start", "end"):
        p = numbers(first(s, end)); d = min((to_line(p, *e) for e in edge), default=9) - numbers(first(s, "width"))[0] / 2
        if d < 0.3: problems.append(f"track end at ({p[0]:g}, {p[1]:g}): {d:.2f} mm from the edge")

# 4. Can you measure it?
tested = {p[3].lstrip("/") for p in pads if p[0].startswith("TP")}
for net in sorted({p[3] for p in pads if POWER.match(p[3]) or p[3].lstrip("/") == "GND"}):
    if net.lstrip("/") not in tested: problems.append(f"no test point on {net}")

ground = {p[0] for p in pads if p[3].lstrip("/") == "GND"}; vias = [v for v in all_of(board, "via") if nets.get(first(v, "net")[1], first(v, "net")[1]).lstrip("/") == "GND"]
print(f"{len({p[0] for p in pads})} parts, {len(all_of(board, 'segment'))} tracks, {len(vias)} ground vias for {len(ground)} parts on ground")
if len(vias) < len(ground): problems.append(f"only {len(vias)} ground vias for {len(ground)} parts that need ground")
print(f"{len(problems)} things to look at:")
for i, p in enumerate(problems, 1): print(f"  {i}. {p}")
