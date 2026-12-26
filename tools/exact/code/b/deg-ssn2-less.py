# Send less, know the same. A day of temperatures from one sensor, one reading in ten seconds.
import json, math, random, struct
random.seed(7)
DAY = []
for k in range(8640):
    h = k / 360; t = 19 + 2.5 * math.sin((h - 9) / 24 * 2 * math.pi) + (2 * (1 - math.exp(-(h - 18) / 0.8)) if h > 18 else 0)      # the heating comes on at 18:00
    DAY.append(round(t + random.gauss(0, 0.03), 2))
for k in range(5000, 5012): DAY[k] = -127.0       # a loose wire: this sensor then says -127

def on_air(n): return n + 42 if n else 0          # each packet carries addresses and check bytes as well
def text(v, k): return len(json.dumps({"sensor": "bedroom", "temperature": v, "unit": "C", "time": 1767225600 + 10 * k}))

A = sum(on_air(text(v, k)) for k, v in enumerate(DAY)); print(f"Every reading as JSON:        {A / 1e6:6.2f} MB a day in {len(DAY)} packets")
B = sum(on_air(6) for _ in DAY); print(f"Every reading as 6 bytes:     {B / 1e6:6.2f} MB in {len(DAY)} packets")

def pack(values):                                 # the first as it is, then only the steps, in hundredths, one byte each
    out = struct.pack(">h", round(values[0] * 100)); last = round(values[0] * 100)
    for v in values[1:]:
        # TODO 1: step = this one (in hundredths) minus the last. From -127 to 127 it fits into one byte: struct.pack("b", step). Otherwise the byte 0x80 and then the value as ">h"
        now = round(v * 100); out += b"\x80" + struct.pack(">h", now); last = now
    return out
C = sum(on_air(len(pack(DAY[k:k + 60]))) for k in range(0, len(DAY), 60)); print(f"60 at once, only the steps:   {C / 1e6:6.3f} MB in {len(DAY) // 60} packets")

def only_news(values, limit=0.2, longest=360):    # send only if it differs, or after an hour as a sign of life
    sent = [(0, values[0])]
    for k, v in enumerate(values):
        # TODO 2: append (k, v) if v differs from the last sent value by more than limit, or if longest readings have passed since then
        pass
    return sent
s = only_news(DAY); D = sum(on_air(6) for _ in s); print(f"Only what's new (0.2 °C):     {D / 1e6:6.3f} MB in {len(s)} packets")
def rebuilt(sent):
    out, i = [], 0
    for k in range(len(DAY)):
        while i + 1 < len(sent) and sent[i + 1][0] <= k: i += 1
        out.append(sent[i][1])
    return out
print(f"   and the other side is never wrong by more than {max(abs(a - b) for a, b in zip(DAY, rebuilt(s))):.2f} °C")

def strange(values, spread=6.0):                  # which readings don't fit? A slow mean and a slow spread, kept by the sensor itself
    mean, wide, found = values[0], 0.1, []
    for k, v in enumerate(values):
        # TODO 3: strange if abs(v - mean) > spread * wide. Then note k and don't learn from it. Otherwise continue below
        pass
        wide += 0.02 * (max(abs(v - mean), 0.05) - wide); mean += 0.1 * (v - mean)
    return found
f = strange(DAY); print(f"\nStrange readings: {len(f)}" + (f", from {f[0]} to {f[-1]}" if f else "") + ". Really: 12, from 5000 to 5011")
