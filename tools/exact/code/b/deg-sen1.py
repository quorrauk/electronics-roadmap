# Write the datasheet of a sensor that has none: a thermistor from a drawer.
import math, random
random.seed(4)

# On the bench: temperature of the water in °C (from a good thermometer), and the resistance in kilo-ohms
UP   = [(5.2, 24.71), (12.1, 17.80), (20.3, 12.25), (29.8, 8.21), (40.4, 5.47), (50.9, 3.76), (61.0, 2.69)]
DOWN = [(55.7, 3.17), (45.2, 4.62), (35.3, 6.66), (25.1, 9.93), (15.4, 15.33)]
# And in time: from air at 22 °C into water at 50 °C. One reading each second
STEP = [22 + 28 * (1 - math.exp(-t / 7.4)) + random.gauss(0, 0.08) for t in range(60)]

def line(points):                                 # the straight line y = a + b x that fits best
    mx, my = sum(x for x, _ in points) / len(points), sum(y for _, y in points) / len(points)
    b = sum((x - mx) * (y - my) for x, y in points) / sum((x - mx) ** 2 for x, _ in points)
    return my - b * mx, b

# ln R is a straight line over 1 / T, with T in kelvin. Its slope is B
a, B = line([(1 / (t + 273.15), math.log(r)) for t, r in UP])
def temperature(r): return B / (math.log(r) - a) - 273.15 if math.log(r) != a else 0.0
r25 = math.exp(a + B / 298.15) if B / 298.15 < 50 else 0.0

print("DATASHEET: unknown thermistor, one piece")
print(f"  Resistance at 25 °C        {r25:6.2f} kilo-ohms")
print(f"  B                          {B:6.0f} K")
print(f"  Sensitivity at 25 °C       {-100 * B / 298.15 ** 2:6.1f} % for each degree")
print(f"  Largest error of the fit   {max(abs(temperature(r) - t) for t, r in UP):6.2f} °C, going up")
print(f"  Hysteresis                 {max(abs(temperature(r) - t) for t, r in DOWN):6.2f} °C, going down")

def time_constant(x):                             # when has it done 63% of the way?
    start, end = x[0], sum(x[-10:]) / 10
    goal = start + 0.632 * (end - start)
    k = next(i for i, v in enumerate(x) if v >= goal)
    return k - 1 + (goal - x[k - 1]) / (x[k] - x[k - 1])
tau = time_constant(STEP)
print(f"  Time constant in water     {tau:6.1f} s, so wait {5 * tau:.0f} s for the last percent")

print("\nHow fine can an Uno see with it? (10 kilo-ohms to 5 V, 10 bits)")
for t in (0, 25, 60):
    r = math.exp(a + B / (t + 273.15)) if B > 100 else 10.0
    step = 1 / (1023 * abs(B) / (t + 273.15) ** 2 * r * 10 / (r + 10) ** 2)
    print(f"  at {t:2} °C: one step is {step:.2f} °C")
print("\nIts own heat: at 5 V and 25 °C it makes 0.6 mW. In air, with 1.5 mW for each degree, that's 0.4 °C too much")
