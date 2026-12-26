# A sensor that lives from the light of your room, for ever. It must decide each hour how much it can afford.
import math, random
CELL = 0.004                                      # m², a solar cell of 5 x 8 cm, made for indoors
GOOD = 0.10                                       # how much of the light it turns into power
CHARGER = 0.7                                     # what's left after the charging chip
CAP, FULL, EMPTY = 2.0, 5.0, 2.2                  # a supercapacitor: farad, and the volts between which it works
SLEEP = 15e-6 * 3.3; SEND = 0.030                 # W asleep with leaks, and J for one reading, sent
LUX = 1 / 120                                     # W for each m² and lux, for white LED light: a rough figure

def lux(hour):                                    # a living room: a window by day, lamps in the evening. At weekends, nobody's in
    h = hour % 24; day = 250 * max(0, math.sin((h - 8) / 9 * math.pi)) if 8 <= h <= 17 else 0
    weather = 0.3 + 0.7 * random.random(); away = (hour // 24) % 14 in (5, 6, 7)
    return day * weather * (0.25 if away else 1) + (0 if away or not 18 <= h < 23 else 150)

def store(volts):                                 # J that can be used, above the lowest voltage
    # TODO 1: half of C times (V² − EMPTY²)
    return 1.0
MOST = store(FULL)

def live(choose, days=56):
    random.seed(8); E = MOST / 2; sent = dead = 0; got_mean = 0.0; low = E; gaps = 0; pic = ""
    for hour in range(days * 24):
        got = lux(hour) * LUX * CELL * GOOD * CHARGER * 3600; got_mean += (got - got_mean) / (24 * 7) if hour > 24 else (got - got_mean) / (hour + 1)
        n = choose(E, got_mean); cost = SLEEP * 3600 + n * SEND
        E = min(MOST, E + got - cost)
        if E <= 0: E = 0.0; dead += 1; n = 0
        sent += n; low = min(low, E); gaps += n == 0
        if hour % 12 == 0: pic += "_.:-=+*#"[min(7, int(8 * E / MOST))]
    return sent / days, dead, 100 * low / MOST, gaps, pic

def fixed(n): return lambda E, mean: n
def clever(E, mean):
    # TODO 2: spend what comes in on average, minus sleep. More if the store is above 70%, less if below. At least 1 an hour, at most 60
    return 1

random.seed(8); year = [lux(h) for h in range(56 * 24)]; mean = sum(year) / len(year); power = mean * LUX * CELL * GOOD * CHARGER
print(f"Light: {mean:.0f} lux on average. That gives {1e6 * power:.0f} µW. Sleeping takes {1e6 * SLEEP:.0f} µW")
print(f"The store holds {MOST:.1f} J: enough for {MOST / SLEEP / 86400:.1f} days of sleep")
# TODO 3: how many readings an hour can it afford for ever? (power − SLEEP) in J an hour, divided by SEND
afford = 0
print(f"Affordable: {afford:.1f} readings an hour\n")
for name, how in (("one a minute", fixed(60)), ("as affordable, always", fixed(max(1, int(afford)))), ("one an hour", fixed(1)), ("clever", clever)):
    s, dead, low, gaps, pic = live(how); print(f"{name:24} {s:6.0f} a day   {dead:4} hours dead   lowest {low:3.0f}%\n   |{pic}|")
