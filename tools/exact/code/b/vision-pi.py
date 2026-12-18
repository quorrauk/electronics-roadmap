#!/usr/bin/env python3
"""Object-detecting camera: finds people, cats, dogs and more in a live camera picture, draws boxes,
and tells Home Assistant (or prints) when a person appears.

Try it on your computer first:   pip install ultralytics opencv-python requests
On a Raspberry Pi 5 the same script runs on the CPU (slowly, 2-5 FPS). With the Raspberry Pi AI Camera, use
Raspberry Pi's own imx500 examples instead (see the build page): the camera does the detecting itself.
Keys: q = quit.
"""
import time

import cv2
from ultralytics import YOLO

MODEL = YOLO("yolo11n.pt")          # "n" = nano: the smallest, fastest model. Downloads itself the first time.
WATCH = {"person", "cat", "dog"}     # what we care about
CONFIDENCE = 0.5                     # ignore guesses less than 50 % sure
HA_WEBHOOK = None                    # e.g. "http://homeassistant.local:8123/api/webhook/vision-pi-9x2"

camera = cv2.VideoCapture(0)         # webcam, or the Pi camera through libcamera's V4L2 support
seen_before = set()
last = time.time()

while True:
    ok, frame = camera.read()
    if not ok:
        break
    result = MODEL(frame, conf=CONFIDENCE, verbose=False)[0]
    seen_now = set()
    for box in result.boxes:
        name = MODEL.names[int(box.cls)]
        x1, y1, x2, y2 = map(int, box.xyxy[0])
        colour = (0, 255, 0) if name in WATCH else (160, 160, 160)
        cv2.rectangle(frame, (x1, y1), (x2, y2), colour, 2)
        cv2.putText(frame, f"{name} {float(box.conf):.0%}", (x1, y1 - 6), cv2.FONT_HERSHEY_SIMPLEX, 0.6, colour, 2)
        if name in WATCH:
            seen_now.add(name)

    for name in seen_now - seen_before:            # only report things that have just appeared
        print(f"{time.strftime('%H:%M:%S')}  {name} appeared")
        if HA_WEBHOOK:
            import requests
            requests.post(HA_WEBHOOK, json={"object": name}, timeout=3)
    seen_before = seen_now

    fps = 1 / max(time.time() - last, 1e-3)
    last = time.time()
    cv2.putText(frame, f"{fps:.1f} FPS", (10, 25), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 255), 2)
    cv2.imshow("Vision", frame)
    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

camera.release()
cv2.destroyAllWindows()
