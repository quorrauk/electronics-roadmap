# Fit volts = a * x + b by walking downhill on the error.
# (raw Arduino reading, volts on the multimeter): put your own pairs here.
data = [(102.4, 0.52), (205.1, 1.01), (307.2, 1.53), (410.0, 2.01),
        (512.3, 2.52), (614.1, 3.01), (717.0, 3.51), (819.4, 4.02), (921.8, 4.51)]

points = [(raw / 1023, volts) for raw, volts in data]     # squeeze the reading into 0 to 1
a, b = 1.0, 1.0                                           # a deliberately bad first guess
STEP = 0.5

def error(a, b):                                          # mean square error
    return sum((a * x + b - v) ** 2 for x, v in points) / len(points)

for i in range(301):
    if i in (0, 1, 2, 5, 10, 50, 100, 200, 300):
        print(f"step {i:3d}   a = {a:.4f}   b = {b:+.4f}   error = {error(a, b):.7f}")
    da = sum(2 * (a * x + b - v) * x for x, v in points) / len(points)
    db = sum(2 * (a * x + b - v) for x, v in points) / len(points)
    a -= STEP * da                                        # one step downhill
    b -= STEP * db

n = len(points)                                           # the exact answer, for comparison
mx, mv = sum(x for x, _ in points) / n, sum(v for _, v in points) / n
exact = sum((x - mx) * (v - mv) for x, v in points) / sum((x - mx) ** 2 for x, _ in points)
print(f"exact      a = {exact:.4f}   b = {mv - exact * mx:+.4f}")
worst = max(abs(a * x + b - v) for x, v in points)
print(f"Largest miss: {worst * 1000:.0f} mV")
