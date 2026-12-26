# Where does the current come back? Two layers against four.
import math

def share(x, h):                       # how much of the return current runs within x mm of the middle of the track, on each side
    # TODO 1: 2 / pi * atan(x / h), with h = height of the track above the ground plane
    return 0.0

def crosstalk(d, h):                   # how much of a signal is heard by a track d mm away (long tracks, rule of thumb)
    # TODO 2: 1 / (1 + (d / h) squared)
    return 0.0

def inductance(length, w, h):          # nH of a track w mm wide, h mm above the plane, and its way back
    return 0.2 * length * math.log(8 * h / w + w / (4 * h))

W = 0.2
boards = (("2 layers, plane at the bottom", 1.5), ("4 layers, plane on layer 2", 0.2))
print("Within 1 mm of the track on each side runs this much of the return current:")
for name, h in boards: print(f"  {name:30} {100 * share(1, h):5.0f}%")

print("\nA neighbour with a gap of 0.3 mm (0.5 mm from middle to middle) hears:")
for name, h in boards: print(f"  {name:30} {100 * crosstalk(0.5, h):5.0f}%")

print("\nHow far away must it be, to hear 5%?")
for name, h in boards:
    d = 0.1
    while crosstalk(d, h) > 0.05: d += 0.01
    print(f"  {name:30} {d:5.1f} mm")

print("\nThe ground jumps when 8 pins switch 20 mA each within 2 ns, over a 30 mm track:")
for name, h in boards:
    nH = inductance(30, W, h)
    print(f"  {name:30} {nH:5.1f} nH each, {nH * 0.020 / 2 * 1000:4.0f} mV on each line")

print("\nA slot in the plane, right across the track. The current has to go round it:")
for slot in (5, 10, 20, 40):
    loop = math.pi / 4 * slot * slot / 2                              # half an ellipse, in mm2
    extra = 0.4 * math.pi * slot / 2 * (math.log(8 * slot / 2 / W) - 2) / 2     # half of a round loop, in nH
    print(f"  {slot:3} mm wide: about {extra:4.0f} nH more, or {extra * 0.020 / 2 * 1000:4.0f} mV")
