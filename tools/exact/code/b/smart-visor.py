#!/usr/bin/env python3
"""Smart helmet visor: the helmet HUD (Step 29) plus a rear-view camera, offline voice commands and live
status from every part of the suit.

  - Front camera: the Pi camera (or your webcam on a computer).
  - Rear view: any MJPEG stream, such as an ESP32-S3 camera on the back of the helmet (scout-cam.ino).
  - Suit status: lines from the suit network's brain board, plugged into a USB port.
  - Voice: Vosk listens offline for a few fixed phrases ("rear view", "night mode", "status", "clear").

Needs: pip install opencv-python numpy pyserial vosk sounddevice
and a small Vosk model folder (vosk-model-small-en-gb-0.15) next to this file.
Keys (on a computer): r = rear view, n = night, s = status panel, q = quit.
"""
import json
import queue
import re
import threading
import time

import cv2
import numpy as np

REAR_URL = "http://192.168.4.1/stream"     # the rear camera's stream address
SUIT_PORT = "/dev/ttyACM0"                  # the suit brain's USB serial port (COM3 or similar on Windows)
CYAN, RED, GREEN = (255, 220, 0), (40, 40, 255), (0, 255, 0)
COMMANDS = ["rear view", "night mode", "status", "clear"]

# ---------------------------------------------------------------- front camera
try:
    from picamera2 import Picamera2
    cam = Picamera2()
    cam.configure(cam.create_preview_configuration(main={"size": (640, 480), "format": "RGB888"}))
    cam.start()

    def grab():
        return cv2.cvtColor(cam.capture_array(), cv2.COLOR_RGB2BGR)
except ImportError:
    webcam = cv2.VideoCapture(0)

    def grab():
        ok, frame = webcam.read()
        return cv2.resize(frame, (640, 480)) if ok else np.zeros((480, 640, 3), np.uint8)

# ---------------------------------------------------------------- shared state
state = {"rear": False, "night": False, "status": True, "heard": "", "heard_at": 0.0}
limbs = {}                                   # limb number -> (volts, time last heard)
lost = set()
rear_frame = None
lock = threading.Lock()


def rear_camera():
    """Keep reading the rear stream in the background, reconnecting if it drops."""
    global rear_frame
    while True:
        stream = cv2.VideoCapture(REAR_URL)
        while stream.isOpened():
            ok, frame = stream.read()
            if not ok:
                break
            with lock:
                rear_frame = frame
        time.sleep(2)


def suit_status():
    """Read the brain's lines: '[brain] limb 2 ok, battery 3.85 V' and '[brain] WARNING: lost limb 2'."""
    try:
        import serial
        port = serial.Serial(SUIT_PORT, 115200, timeout=1)
    except Exception as e:                   # no suit plugged in: the panel shows "no suit"
        print("Suit link:", e)
        return
    ok_line = re.compile(r"limb (\d+) ok, battery ([\d.]+) V")
    lost_line = re.compile(r"lost limb (\d+)")
    while True:
        line = port.readline().decode(errors="ignore")
        if m := ok_line.search(line):
            limbs[int(m[1])] = (float(m[2]), time.time())
            lost.discard(int(m[1]))
        elif m := lost_line.search(line):
            lost.add(int(m[1]))


def voice():
    """Offline speech recognition limited to our few phrases, so it's fast and rarely wrong."""
    try:
        import sounddevice as sd
        from vosk import KaldiRecognizer, Model
    except ImportError:
        print("Voice off: pip install vosk sounddevice")
        return
    rec = KaldiRecognizer(Model("vosk-model-small-en-gb-0.15"), 16000, json.dumps(COMMANDS + ["[unk]"]))
    audio = queue.Queue()
    with sd.RawInputStream(samplerate=16000, blocksize=8000, dtype="int16", channels=1,
                           callback=lambda data, frames, t, status: audio.put(bytes(data))):
        while True:
            if rec.AcceptWaveform(audio.get()):
                said = json.loads(rec.Result()).get("text", "")
                if said in COMMANDS:
                    act(said)


def act(command):
    state["heard"], state["heard_at"] = command, time.time()
    if command == "rear view":
        state["rear"] = not state["rear"]
    elif command == "night mode":
        state["night"] = not state["night"]
    elif command == "status":
        state["status"] = not state["status"]
    elif command == "clear":
        state.update(rear=False, night=False, status=False)


def text(img, s, x, y, colour=CYAN, size=0.5):
    cv2.putText(img, s, (x, y), cv2.FONT_HERSHEY_SIMPLEX, size, colour, 1, cv2.LINE_AA)


def draw(img):
    h, w = img.shape[:2]
    overlay = img.copy()
    cx, cy = w // 2, h // 2
    for a in range(0, 360, 90):              # the reticle from the helmet HUD
        cv2.ellipse(overlay, (cx, cy), (40, 40), 0, a + 15, a + 75, CYAN, 2)
    if state["rear"]:                        # rear view: picture-in-picture, top right, mirrored like a mirror
        with lock:
            rear = None if rear_frame is None else cv2.flip(cv2.resize(rear_frame, (200, 150)), 1)
        x0, y0 = w - 215, 15
        if rear is None:
            cv2.rectangle(overlay, (x0, y0), (x0 + 200, y0 + 150), RED, 1)
            text(overlay, "REAR: NO SIGNAL", x0 + 20, y0 + 80, RED)
        else:
            overlay[y0:y0 + 150, x0:x0 + 200] = rear
            cv2.rectangle(overlay, (x0, y0), (x0 + 200, y0 + 150), CYAN, 1)
    if state["status"]:                      # suit panel, bottom left
        text(overlay, "SUIT", 20, h - 110)
        if not limbs:
            text(overlay, "no suit link", 20, h - 90, RED)
        for i, (limb, (volts, seen)) in enumerate(sorted(limbs.items())):
            gone = limb in lost or time.time() - seen > 6
            pct = int(max(0, min(100, (volts - 3.3) / 0.9 * 100)))
            colour = RED if gone or pct < 20 else CYAN
            text(overlay, f"LIMB {limb}  {'LOST' if gone else f'{pct:3d}%'}", 20, h - 90 + i * 18, colour)
    if time.time() - state["heard_at"] < 2:  # show what it heard for 2 seconds
        text(overlay, f'"{state["heard"]}"', cx - 60, h - 20, GREEN, 0.6)
    if state["night"]:
        text(overlay, "NIGHT", 20, 30, GREEN)
    return cv2.addWeighted(overlay, 0.75, img, 0.25, 0)


def main():
    for job in (rear_camera, suit_status, voice):
        threading.Thread(target=job, daemon=True).start()
    cv2.namedWindow("Visor", cv2.WINDOW_NORMAL)
    cv2.setWindowProperty("Visor", cv2.WND_PROP_FULLSCREEN, cv2.WINDOW_FULLSCREEN)
    keys = {ord("r"): "rear view", ord("n"): "night mode", ord("s"): "status"}
    while True:
        frame = grab()
        if state["night"]:
            grey = cv2.equalizeHist(cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY))
            frame = cv2.merge([grey * 0, grey, grey * 0])
        cv2.imshow("Visor", draw(frame))
        k = cv2.waitKey(1) & 0xFF
        if k == ord("q"):
            break
        if k in keys:
            act(keys[k])


if __name__ == "__main__":
    main()
