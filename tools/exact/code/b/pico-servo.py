# Pico servo controller: two servos sweep smoothly, a button switches between modes,
# and a knob steers servo 1 by hand. MicroPython on a Raspberry Pi Pico (Wokwi and real).
from machine import Pin, PWM, ADC
import time
import math

# A hobby servo wants a pulse every 20 ms (50 Hz). The pulse's length sets the angle:
# about 0.5 ms = 0 degrees, 1.5 ms = 90 degrees, 2.5 ms = 180 degrees.
MIN_US, MAX_US = 500, 2500

class Servo:
    def __init__(self, pin):
        self.pwm = PWM(Pin(pin))
        self.pwm.freq(50)
        self.angle = 90.0
        self.write(90)

    def write(self, angle):
        angle = max(0, min(180, angle))          # never ask for an angle the servo can't reach
        self.angle = angle
        us = MIN_US + (MAX_US - MIN_US) * angle / 180
        self.pwm.duty_ns(int(us * 1000))         # duty_ns = how long the pulse stays high, in nanoseconds

    def ease_to(self, target, speed=90):
        # Move a little each time this is called, at most `speed` degrees per second.
        step = speed * 0.02                      # we call this every 20 ms
        diff = target - self.angle
        if abs(diff) <= step:
            self.write(target)
            return True                          # arrived
        self.write(self.angle + (step if diff > 0 else -step))
        return False

s1 = Servo(15)
s2 = Servo(14)
button = Pin(16, Pin.IN, Pin.PULL_UP)            # pressed = 0 (it connects the pin to GND)
knob = ADC(26)                                   # GP26 is ADC0: 0..65535

MODES = ["sweep", "knob", "wave", "park"]
mode = 0
target = 180
was_down = False
print("Mode:", MODES[mode], "- press the button to change")

while True:
    down = button.value() == 0
    if down and not was_down:                    # act on the moment it's pressed, not while it's held
        mode = (mode + 1) % len(MODES)
        print("Mode:", MODES[mode])
    was_down = down

    m = MODES[mode]
    if m == "sweep":                             # both servos glide 0 -> 180 -> 0, at 60 degrees/s
        if s1.ease_to(target, 60):
            target = 0 if target == 180 else 180
        s2.ease_to(180 - s1.angle, 200)          # servo 2 mirrors servo 1
    elif m == "knob":                            # servo 1 follows the knob, smoothed
        want = knob.read_u16() * 180 / 65535
        s1.ease_to(want, 180)
        s2.ease_to(90)
    elif m == "wave":                            # a sine wave: smooth, natural-looking motion
        t = time.ticks_ms() / 1000
        s1.write(90 + 60 * math.sin(t * 2))
        s2.write(90 + 60 * math.sin(t * 2 + 1.5))  # a quarter-turn behind, like a wave
    else:                                        # park: both go to 90 and stay
        s1.ease_to(90)
        s2.ease_to(90)
    time.sleep_ms(20)
