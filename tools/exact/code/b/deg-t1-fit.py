# A motor's model from a recording of one step. Position in counts, every 10 ms.
import math, random

random.seed(4)
K, TAU = 1412.0, 0.080                    # the secret motor
track = [int(K * (t - TAU * (1 - math.exp(-t / TAU))) + random.random())
         for t in [k * 0.01 for k in range(61)]]

# Way 1: the end is a straight line. Where does it cut the time axis?
speed = (track[60] - track[40]) / 0.2
tau = 0.6 - track[60] / speed
print(f"Straight line:  {speed:.0f} counts a second, tau = {tau * 1000:.0f} ms")

# Way 2: try many models and keep the one with the smallest error.
def error(k, tau):
    return sum((x - k * (t * 0.01 - tau * (1 - math.exp(-t * 0.01 / tau)))) ** 2 for t, x in enumerate(track))
best = min((error(k, ms / 1000), k, ms) for k in range(1300, 1521, 4) for ms in range(40, 141, 2))
print(f"Best fit:       {best[1]} counts a second, tau = {best[2]} ms, typical miss {math.sqrt(best[0] / 61):.1f} counts")

print("\n time   measured   model")
for k in range(0, 61, 6):
    t = k * 0.01
    print(f"{t:5.2f} s   {track[k]:5}   {best[1] * (t - best[2] / 1000 * (1 - math.exp(-t * 1000 / best[2]))):7.1f}")
