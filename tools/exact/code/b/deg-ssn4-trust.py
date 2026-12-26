# Two promises: it still works if something breaks, and it doesn't tell more about you than it must.
import math, random
random.seed(11)

print("1. Will the message get through? A net of 25 sensors, 5 by 5. Number 0 is the door to the internet")
def net(links):                                   # who hears whom
    near = {i: [] for i in range(25)}
    for i in range(25):
        for j in range(25):
            dx, dy = abs(i % 5 - j % 5), abs(i // 5 - j // 5)
            if i != j and ((links == "tree" and (dy == 0 and dx == 1 or dx == 0 and i % 5 == 0 and dy == 1)) or (links == "mesh" and dx + dy == 1)): near[i].append(j)
    return near
def reached(near, dead):                          # who can still get to number 0?
    seen, todo = {0}, [0]
    # TODO 1: while todo: take one out, and add all its neighbours that aren't dead and not yet in seen to both
    pass
    return seen
for links in ("tree", "mesh"):
    near = net(links); parts = []
    for broken in (1, 3, 6):
        parts.append(sum((len(reached(near, set(d))) - 1) / (24 - broken) for d in (random.sample(range(1, 25), broken) for _ in range(2000))) / 20)
    print(f"  {links}: with 1, 3 and 6 broken ones, {parts[0]:.0f}%, {parts[1]:.0f}% and {parts[2]:.0f}% of the others still get through")

print("\n2. Whom do you believe? Five thermometers in one room")
for values in ((21.1, 20.9, 21.0, 21.2, 20.8), (21.1, 20.9, 21.0, 85.0, 20.8), (21.1, 85.0, 21.0, 85.0, 20.8)):
    # TODO 2: the middle one of the sorted values
    middle = values[0]
    print(f"  {values}: mean {sum(values) / 5:.1f}, middle {middle}")

print("\n3. What does a power meter say about you? One reading each minute")
use = [random.gauss(120, 8) for _ in range(1440)]                             # watts: fridge and standby
events = {"kettle": (7 * 60 + 10, 3, 2800), "shower": (7 * 60 + 25, 8, 7200), "oven": (18 * 60 + 30, 35, 2100), "kettle again": (22 * 60 + 5, 3, 2800)}
for start, long, watts in events.values():
    for k in range(start, start + long): use[k] += watts
print("  jumps above 1,000 W at", ", ".join(f"{k // 60}:{k % 60:02}" for k in range(1, 1440) if use[k] - use[k - 1] > 1000), "- so when do you get up, and when are you away?")
print(f"  only the sum of the day: {sum(use) / 60000:.2f} kWh. Good enough for the bill")

print("\n4. A town asks: how many of you are at home at noon? Nobody wants to say so")
def noise(eps): u = random.random() - 0.5; return -math.copysign(math.log(1 - 2 * abs(u)), u) / eps
def shy(truth):                                   # toss a coin. Heads: tell the truth. Tails: toss again, and say what the coin says
    # TODO 3: as in the comment above. random.random() < 0.5 is a coin
    return truth
for people in (20, 200, 20000):
    home = [random.random() < 0.3 for _ in range(people)]; yes = sum(shy(h) for h in home) / people
    print(f"  {people:6} people: really {100 * sum(home) / people:.1f}%, answers {100 * yes:.1f}% yes, so I conclude {100 * (2 * yes - 0.5):.1f}%")
print("  or an honest office adds noise to the sum:", ", ".join(f"{60 + noise(0.5):.1f}" for _ in range(5)), "(really 60)")
