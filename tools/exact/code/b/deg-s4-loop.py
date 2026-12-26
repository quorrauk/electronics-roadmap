# A lamp that holds the light steady, simulated. The light follows the lamp with a small lag.
import math

LAMP = 3.0          # how much light one unit of drive gives
LAG = 0.05          # seconds
DT = 0.01           # the loop runs 100 times a second

def run(kp, ki, target=100.0, show=False):
    light, total, worst, settled = 0.0, 0.0, 0.0, None
    for k in range(400):
        t = k * DT
        room = 20.0 if t < 2 else 50.0                 # at 2 s somebody opens the curtain
        error = target - light
        total += error * DT
        drive = max(0.0, min(255.0, kp * error + ki * total))
        light += (LAMP * drive + room - light) * (1 - math.exp(-DT / LAG))
        if t < 2 and abs(light - target) > 2:
            settled = t
        if t > 2:
            worst = max(worst, abs(light - target))
        if show and k % 20 == 0:
            print(f"{t:4.1f} s {light:6.1f} " + "#" * int(light / 3))
    return light, settled, worst

print("  Kp    Ki   light at 4 s   settles after   worst bump at 2 s")
for kp, ki in [(0.2, 0), (1, 0), (3, 0), (6, 0), (0.2, 2), (0.2, 8), (0.2, 30)]:
    light, settled, worst = run(kp, ki)
    late = "never" if settled is None or settled > 1.9 else f"{settled:.2f} s"
    print(f"{kp:4}  {ki:4}   {light:9.1f}   {late:>12}   {worst:12.1f}")
print("\nKp 0.2, Ki 8:")
run(0.2, 8, show=True)
