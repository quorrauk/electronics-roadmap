# A two-wheeled robot that wants to fall over. Write the controller, then let it take a hundred knocks.
import math, random

STEP = 0.005                                    # the loop runs 200 times a second
LENGTH = 10.0                                   # cm: how a robot 12 cm tall falls
FASTEST, LAG = 80.0, 0.06                       # wheels: cm/s at full power, and seconds to get there

def controller(lean, falling, place, speed):
    """lean in degrees, falling in degrees/s, place in cm, speed in cm/s. Return the power, -1 to 1."""
    # TODO: which way must the wheels go when it leans? Start with lean, then add one thing at a time.
    return 0.0

def run(knock, seconds=8, draw=False, slope=0.0):
    lean, falling, place, speed, seen = math.radians(random.uniform(-3, 3)), 0.0, 0.0, 0.0, 0.0
    worst, power = 0.0, 0.0
    for k in range(int(seconds / STEP)):
        if k == int(2 / STEP): falling += math.radians(knock)
        if k % 40 == 0 and draw:
            col = round(30 + place / 2)
            print(f"{k * STEP:4.1f} s {math.degrees(lean):6.1f} deg {place:6.1f} cm " + " " * max(0, min(col, 60)) + "/|\\"[1 + (lean < -0.02) * 1 - (lean > 0.02) * 1])
        # what the sensors say: a little noise, and an angle that's 0.5 degrees wrong
        gyro = math.degrees(falling) + random.gauss(0, 0.5)
        tilt = math.degrees(lean) + random.gauss(0, 0.15) + 0.5
        wanted = max(-1, min(1, controller(tilt, gyro, place, speed)))
        for _ in range(5):                      # the world moves on in smaller steps
            h = STEP / 5
            push = (power * FASTEST - speed) / LAG             # cm/s2
            falling += (981 * math.sin(lean + slope) - push * math.cos(lean)) / LENGTH * h
            lean += falling * h; speed += push * h; place += speed * h
        power = wanted                          # the result arrives one loop later
        worst = max(worst, abs(place))
        if abs(lean) > math.radians(45): return False, k * STEP, worst
    return abs(place) < 10, seconds, worst

random.seed(2)
print("One run, with a knock of 150 degrees/s after 2 s:")
stood, when, floor = run(150, 5, True)
print("It stood." if stood else f"It fell after {when:.1f} s." if when < 5 else "It stayed up, but ran away.")
for knock in (50, 150, 250, 350):
    results = [run(random.choice((-knock, knock))) for _ in range(25)]
    good = sum(r[0] for r in results)
    print(f"knock {knock:3} deg/s: {good:2} of 25 stood, {sum(r[1] for r in results) / 25:4.1f} s on average, {max(r[2] for r in results):3.0f} cm of floor")
