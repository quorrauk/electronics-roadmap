# Turn any picture into image.h for the spinning LED display.
# Needs Python 3 and Pillow:  pip install pillow
# Use:  python pov-convert.py my-picture.png
import math, sys
from PIL import Image

SLICES, LEDS = 120, 24                     # must match the sketch
img = Image.open(sys.argv[1]).convert("RGB").resize((256, 256))
lines = [f"const uint8_t IMG[{SLICES}][{LEDS}][3] = {{"]
for s in range(SLICES):
    angle = 2 * math.pi * s / SLICES
    row = []
    for led in range(LEDS):
        r = (led + 0.5) / LEDS * 127          # distance from the centre, in picture pixels
        x = int(128 + r * math.cos(angle))
        y = int(128 + r * math.sin(angle))
        row.append("{%d,%d,%d}" % img.getpixel((x, y)))
    lines.append("  {" + ",".join(row) + "},")
lines.append("};")
open("image.h", "w").write("\n".join(lines) + "\n")
print("Wrote image.h:", SLICES, "slices x", LEDS, "LEDs")
