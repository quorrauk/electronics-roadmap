#!/usr/bin/env python3
"""Make a 'hologram' video for a four-sided pyramid (Pepper's ghost).

Takes any video (or your webcam) and arranges four copies round the centre of a black screen, each rotated
to face one side of the pyramid. Play the result full screen on a phone or tablet lying flat, with the
pyramid on top, point down.

    pip install opencv-python numpy
    python hologram.py input.mp4 hologram.mp4      # make a file
    python hologram.py --live                       # live from your webcam
    python hologram.py --live http://192.168.4.1/stream   # live from the scout camera
"""
import sys

import cv2
import numpy as np

SIZE = 1080          # the output is a square, SIZE x SIZE pixels
GAP = 0.12           # empty space in the middle (fraction of SIZE) where the pyramid's tip sits


def remove_background(frame):
    """Black out anything dark-ish so only the subject floats. Film against black for best results."""
    grey = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    _, mask = cv2.threshold(grey, 40, 255, cv2.THRESH_BINARY)
    return cv2.bitwise_and(frame, frame, mask=mask)


def four_views(frame):
    out = np.zeros((SIZE, SIZE, 3), np.uint8)
    view = int(SIZE * (1 - GAP) / 2)                 # each view fits in a square half the size, minus the gap
    h, w = frame.shape[:2]
    scale = view / max(h, w)
    small = cv2.resize(remove_background(frame), (int(w * scale), int(h * scale)))
    sh, sw = small.shape[:2]
    c = SIZE // 2
    # Bottom view upright, the others rotated so each faces outwards from the centre
    bottom = small
    top = cv2.rotate(small, cv2.ROTATE_180)
    left = cv2.rotate(small, cv2.ROTATE_90_CLOCKWISE)
    right = cv2.rotate(small, cv2.ROTATE_90_COUNTERCLOCKWISE)
    g = int(SIZE * GAP / 2)
    out[c + g:c + g + sh, c - sw // 2:c - sw // 2 + sw] = bottom
    out[c - g - sh:c - g, c - sw // 2:c - sw // 2 + sw] = top
    out[c - sw // 2:c - sw // 2 + sw, c - g - sh:c - g] = left
    out[c - sw // 2:c - sw // 2 + sw, c + g:c + g + sh] = right
    return out


def main():
    live = "--live" in sys.argv
    if live:
        source = sys.argv[2] if len(sys.argv) > 2 else 0
    else:
        source = sys.argv[1]
    cap = cv2.VideoCapture(source)
    writer = None
    if not live:
        fps = cap.get(cv2.CAP_PROP_FPS) or 30
        writer = cv2.VideoWriter(sys.argv[2], cv2.VideoWriter_fourcc(*"mp4v"), fps, (SIZE, SIZE))
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        out = four_views(frame)
        if writer:
            writer.write(out)
        else:
            cv2.imshow("Hologram", out)
            if cv2.waitKey(1) & 0xFF == ord("q"):
                break
    cap.release()
    if writer:
        writer.release()
        print("Saved", sys.argv[2])


if __name__ == "__main__":
    main()
