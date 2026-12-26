# Forty sensors, one radio channel. Who may speak, and when?
import random

def share(sensors, load, way, slots=60000, length=10, seed=3):
    """load: how much they'd like to send in all, in parts of the channel. Gives the part that arrives, and the listening each one needs."""
    rnd = random.Random(seed); wait = [0] * sensors; tries = [0] * sensors; busy_until = 0; talking = []; ok = 0; heard = 0
    chance = load / (length * sensors)            # each sensor has something new with this chance in each tick
    for t in range(slots):
        talking = [m for m in talking if m[0] > t]
        for i in range(sensors):
            if wait[i] == 0 and rnd.random() < chance: wait[i] = t + 1                   # it wants to send from now on
            if wait[i] and wait[i] <= t + 1:
                if way == "slots" and t % length: continue                                # only at the start of a slot
                if way == "listen":
                    heard += 1
                    # TODO 1: if somebody has been talking since before this tick, don't send now. Try again after 1 to 2 * length ticks, by chance
                    pass
                message = [t + length, t, True]
                if talking: message[2] = False
                for m in talking: m[2] = False     # two at once: both are lost
                talking.append(message); wait[i] = 0; share.all.append(message)
    return sum(m[2] for m in share.all) * length / slots, heard / sensors
share.all = []

print("part of the channel's time that carries something useful")
print("wanted   just send   in slots   listen first")
for load in (0.1, 0.3, 0.5, 1.0, 2.0):
    row = []
    for way in ("send", "slots", "listen"): share.all = []; row.append(share(40, load, way)[0])
    print(f"  {load:3}      {row[0]:.2f}        {row[1]:.2f}        {row[2]:.2f}")

print("\nHow long does a battery of 1,000 mAh last? Sending: 120 mA for 5 ms, once a minute")
def years(listen_ms, every_s, sleep_uA=8, listen_mA=80):       # wakes up every_s seconds to listen for listen_ms
    # TODO 2: mean current in mA: sleep + sending (120 * 0.005 / 60) + listening (listen_mA * listen_ms / 1000 / every_s)
    mean = 1.0
    return 1000 / mean / 24 / 365
for name, ms, s in (("listens all the time", 1000, 1), ("10 ms in each second", 10, 1), ("10 ms in each minute, by the clock", 10, 60), ("never listens", 0, 1)):
    y = years(ms, s); print(f"  {name:36} {y * 365:6.1f} days" if y < 1 else f"  {name:36} {y:6.1f} years")
drift = 20e-6 * 60 * 2 * 1000
print(f"\nTwo clocks with 20 ppm each drift apart by up to {drift:.1f} ms in a minute. So the listening must begin {drift:.1f} ms early")
