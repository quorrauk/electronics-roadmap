# How often does the air in your room change? CO2 tells you.
import math, random
random.seed(9)

OUTSIDE = 425                                     # ppm, 2026
def simulate(people, changes, hours, start, volume=30.0, step=5):          # changes: how many times an hour the air is replaced
    c, out = start, []
    for k in range(int(hours * 60 / step)):
        out.append((k * step / 60, c + random.gauss(0, 12)))
        for _ in range(step): c += (people * 18 / volume * 1000 - changes * (c - OUTSIDE)) / 60      # each person: 18 litres an hour
    return out

def changes_an_hour(data):                        # nobody in the room: what's above the outside air falls like e^(-n t)
    p = [(t, math.log(c - OUTSIDE)) for t, c in data if c > OUTSIDE + 60]
    mt, my = sum(t for t, _ in p) / len(p), sum(y for _, y in p) / len(p)
    return -sum((t - mt) * (y - my) for t, y in p) / sum((t - mt) ** 2 for t, _ in p)

def level(people, n, volume=30.0):                # where it ends up, with people in the room
    return OUTSIDE + people * 18 / volume * 1000 / n

print("You leave the room at night. The sensor writes on:")
rooms = (("window shut", 0.35), ("window tilted", 1.6), ("wide open", 9.0))
for name, n in rooms:
    data = simulate(0, n, 3 if n < 5 else 0.6, 1800); got = changes_an_hour(data)
    print(f"  {name:14} {data[0][1]:5.0f} ppm at first, {data[-1][1]:5.0f} at the end. The air changes {got:4.1f} times an hour (really {n})")

print("\nWhat will it be in the morning, with two people in 30 cubic metres?")
for name, n in rooms: print(f"  {name:14} {level(2, n):6.0f} ppm")
print(f"\nTo stay below 1,000 ppm, you need {2 * 18 / 30 * 1000 / (1000 - OUTSIDE):.1f} changes an hour")

print("\nHow does the sensor see it? CO2 swallows infrared light of 4.26 micrometres:")
for ppm in (400, 1000, 5000):
    print(f"  {ppm:5} ppm over 2 cm: {100 * (1 - math.exp(-1.2e-5 * ppm * 2)):4.1f}% of the light is missing")
