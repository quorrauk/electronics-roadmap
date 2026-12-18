#!/usr/bin/env python3
"""Helmet HUD: shows the camera picture with a heads-up display drawn on top.

Runs on a Raspberry Pi Zero 2 W with a Pi camera, or on any computer with a webcam (to try it first).
Needs: pip install opencv-python numpy   (on the Pi: sudo apt install python3-opencv python3-picamera2)
Keys (on a computer): q = quit, n = night mode, f = freeze frame.
"""
import math
import time
import datetime

import cv2
import numpy as np

try:                                # on the Pi, use the Pi camera
    from picamera2 import Picamera2
    cam = Picamera2()
    cam.configure(cam.create_preview_configuration(main={"size": (640, 480), "format": "RGB888"}))
    cam.start()
    def grab():
        return cv2.cvtColor(cam.capture_array(), cv2.COLOR_RGB2BGR)
except ImportError:                 # on a computer, use the webcam
    webcam = cv2.VideoCapture(0)
    def grab():
        ok, frame = webcam.read()
        return cv2.resize(frame, (640, 480)) if ok else np.zeros((480, 640, 3), np.uint8)

CYAN = (255, 220, 0)                # OpenCV colours are Blue, Green, Red
RED = (40, 40, 255)
night = False
frozen = None
last = time.time()
fps = 0.0


def text(img, s, x, y, colour=CYAN, size=0.5):
    cv2.putText(img, s, (x, y), cv2.FONT_HERSHEY_SIMPLEX, size, colour, 1, cv2.LINE_AA)


def battery_percent():
    """Replace with a real reading (for example a UPS HAT over I2C). A fake slow drain for now."""
    return max(0, 100 - int(time.time() / 60) % 100)


def draw_hud(img):
    h, w = img.shape[:2]
    cx, cy = w // 2, h // 2
    overlay = img.copy()
    # Centre reticle: a broken circle and a dot
    for a in range(0, 360, 90):
        cv2.ellipse(overlay, (cx, cy), (40, 40), 0, a + 15, a + 75, CYAN, 2)
    cv2.circle(overlay, (cx, cy), 2, CYAN, -1)
    # Compass strip along the top (heading is fake until you add a magnetometer)
    heading = (time.time() * 10) % 360
    for d in range(-60, 61, 15):
        x = cx + d * 4
        mark = int((heading + d) % 360)
        cv2.line(overlay, (x, 20), (x, 30 if mark % 45 else 36), CYAN, 1)
        if mark % 45 == 0:
            text(overlay, {0: "N", 90: "E", 180: "S", 270: "W"}.get(mark, str(mark)), x - 8, 52)
    # Corner brackets frame the view
    for (x, y, dx, dy) in [(20, 70, 1, 1), (w - 20, 70, -1, 1), (20, h - 20, 1, -1), (w - 20, h - 20, -1, -1)]:
        cv2.line(overlay, (x, y), (x + 30 * dx, y), CYAN, 2)
        cv2.line(overlay, (x, y), (x, y + 30 * dy), CYAN, 2)
    # Status text
    batt = battery_percent()
    text(overlay, datetime.datetime.now().strftime("%H:%M:%S"), 30, h - 35)
    text(overlay, f"PWR {batt}%", w - 120, h - 35, RED if batt < 20 else CYAN)
    text(overlay, f"{fps:4.1f} FPS", w - 120, 95)
    if night:
        text(overlay, "NIGHT", 30, 95, (0, 255, 0))
    # Blend: the HUD is 70 % solid, so you can still see through it a little
    return cv2.addWeighted(overlay, 0.7, img, 0.3, 0)


cv2.namedWindow("HUD", cv2.WINDOW_NORMAL)
cv2.setWindowProperty("HUD", cv2.WND_PROP_FULLSCREEN, cv2.WINDOW_FULLSCREEN)
while True:
    frame = frozen if frozen is not None else grab()
    if night:                       # night mode: brighten and turn green, like night-vision goggles
        grey = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        grey = cv2.equalizeHist(grey)
        frame = cv2.merge([grey * 0, grey, grey * 0])
    now = time.time()
    fps = fps * 0.9 + 0.1 / max(now - last, 1e-3)
    last = now
    cv2.imshow("HUD", draw_hud(frame))
    key = cv2.waitKey(1) & 0xFF
    if key == ord("q"):
        break
    if key == ord("n"):
        night = not night
    if key == ord("f"):
        frozen = None if frozen is not None else frame.copy()
cv2.destroyAllWindows()
