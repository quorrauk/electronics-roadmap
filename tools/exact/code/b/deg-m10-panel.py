# How much light lands on a panel? Add up a grid of readings.
# Light in lux is lumens per square metre, so lumens = the double integral of lux over the area.

WIDTH, DEPTH = 0.40, 0.30          # the panel, in metres
HEIGHT, CANDELA = 0.50, 100        # a small lamp above the middle, and its strength

def lux(x, y):                     # brightness at a point (x, y) on the panel
    d2 = x * x + y * y + HEIGHT * HEIGHT
    return CANDELA * HEIGHT / d2 ** 1.5

def lumens(nx, ny):                # one reading in the middle of each small square
    dx, dy = WIDTH / nx, DEPTH / ny
    total = 0
    for row in range(ny):
        for col in range(nx):
            x = -WIDTH / 2 + (col + 0.5) * dx
            y = -DEPTH / 2 + (row + 0.5) * dy
            total += lux(x, y) * dx * dy
    return total

print("grid        lumens")
for nx, ny in [(1, 1), (2, 2), (4, 3), (8, 6), (40, 30), (400, 300)]:
    print(f"{nx:3d} x {ny:3d}   {lumens(nx, ny):.4f}")

# Your own readings: 3 rows of 4, in lux, one from the middle of each square.
readings = [
    [333, 372, 372, 333],
    [351, 394, 394, 351],
    [333, 372, 372, 333],
]
square = (WIDTH / 4) * (DEPTH / 3)
print("From the readings:", round(sum(map(sum, readings)) * square, 2), "lumens")
