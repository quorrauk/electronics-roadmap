# A rover in a 2 m x 2 m arena looks for three hidden beacons. This is a finished plan.
import math, random

RATES = [400, 500, 600, 800]           # hertz: the four kinds of beacon
SIZE = 200                             # the arena, in cm

class Rover:
    def __init__(self, seed):
        self.dice = random.Random(seed)
        self.x, self.y, self.angle = 20, 20, 45
        self.time, self.found = 0, []
        self.beacons = {}
        for rate in self.dice.sample(RATES, 3):
            self.beacons[rate] = (self.dice.uniform(30, 170), self.dice.uniform(30, 170))

    # ---- what your plan may use ----
    def turn(self, degrees):           # real motors are never exact, so nor are these
        self.angle += degrees * self.dice.uniform(0.94, 1.06)
        self.time += abs(degrees) / 120

    def drive(self, cm):
        cm *= self.dice.uniform(0.92, 1.08)
        self.time += abs(cm) / 20
        for _ in range(20):
            self.x += cm / 20 * math.cos(math.radians(self.angle))
            self.y += cm / 20 * math.sin(math.radians(self.angle))
            self.x, self.y = min(max(self.x, 5), SIZE - 5), min(max(self.y, 5), SIZE - 5)
            for rate, (bx, by) in self.beacons.items():
                if rate not in self.found and math.hypot(bx - self.x, by - self.y) < 12:
                    self.found.append(rate)

    def look(self):                    # the strength at each rate, straight ahead
        self.time += 0.06
        seen = {}
        for rate in RATES:
            seen[rate] = abs(self.dice.gauss(0, 1.5))
            if rate in self.beacons:
                dx, dy = self.beacons[rate][0] - self.x, self.beacons[rate][1] - self.y
                off = math.atan2(dy, dx) - math.radians(self.angle)
                seen[rate] += 100000 / (dx * dx + dy * dy + 200) * max(0, math.cos(off)) ** 8
        return seen

def spin(rover, wanted):
    # one full turn in 15 degree steps: which way was a wanted beacon strongest?
    best, turned_at = 0, 0
    for step in range(24):
        seen = rover.look()
        strongest = max(seen[rate] for rate in wanted)
        if strongest > best:
            best, turned_at = strongest, step * 15
        rover.turn(15)
    return best, turned_at

def plan(rover):
    while rover.time < 180 and len(rover.found) < 3:
        wanted = [rate for rate in RATES if rate not in rover.found]
        best, angle = spin(rover, wanted)
        if best < 6:                                   # nothing in sight: go somewhere else
            rover.turn(random.uniform(0, 360))
            rover.drive(50)
            continue
        rover.turn(angle if angle <= 180 else angle - 360)
        distance = math.sqrt(100000 / best)            # brightness falls with the square of distance
        rover.drive(min(distance + 8, max(distance * 0.7, 25)))    # most of the way, then look again

runs, times = 200, []
for seed in range(runs):
    random.seed(seed)
    rover = Rover(seed)
    plan(rover)
    if len(rover.found) == 3 and rover.time <= 180:
        times.append(rover.time)
print("Found all three in", len(times), "of", runs, "runs")
if times:
    times.sort()
    print("Typical time:", round(times[len(times) // 2]), "s.  Slowest:", round(times[-1]), "s")
