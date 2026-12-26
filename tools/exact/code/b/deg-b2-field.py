# A field solver: how wide must a USB pair be, for 90 ohms?
import math

HIGH, WIDE = 1.0, 1.6                             # mm. We look at the right half only. The left half is its mirror image

def capacitance(width, gap, h, er, STEP):              # of one track of a pair, in units of e0. STEP: mm between grid points
    nx, ny = round(WIDE / STEP), round(HIGH / STEP); layer = round(h / STEP)
    first, last = round(gap / 2 / STEP), round((gap / 2 + width) / STEP)
    v = [[0.0] * (nx + 1) for _ in range(ny + 1)]
    metal = [[(j in (layer, layer + 1)) and first <= i <= last for i in range(nx + 1)] for j in range(ny + 1)]
    for j in (layer, layer + 1):
        for i in range(first, last + 1): v[j][i] = 1.0
    def e(j): return er if j < layer else 1.0     # the material between row j and row j + 1
    for _ in range(400):                          # let every point settle between its neighbours
        for j in range(1, ny):
            up, down = e(j), e(j - 1); side = (up + down) / 2; row, above, below, m = v[j], v[j + 1], v[j - 1], metal[j]
            for i in range(1, nx):                # i = 0 lies between the two tracks: always 0 volts
                if not m[i]:
                    # TODO 1: the mean of the four neighbours. Weight above with up, below with down, and left and right with side
                    new = 0.0
                    row[i] += 1.85 * (new - row[i])
    q = 0.0                                       # the charge: add up the field that reaches the edges (Gauss)
    for i in range(1, nx): q += e(0) * v[1][i] + v[ny - 1][i]
    for j in range(1, ny): q += (e(j) + e(j - 1)) / 2 * (v[j][1] + v[j][nx - 1])
    return q

def ohms(width, gap, h, er, step):                # between the two tracks
    with_board, with_air = capacitance(width, gap, h, er, step), capacitance(width, gap, h, 1.0, step)
    # TODO 2: twice 376.7 divided by the root of with_board x with_air
    return 0.0

def pair(width, gap, h, er, step=0.04):           # a coarse grid is wrong. Half the step is half as wrong. So we can work out what no step at all would give
    return 2 * ohms(width, gap, h, er, step / 2) - ohms(width, gap, h, er, step)

if __name__ == "__main__":
    print("Four layers: the plane is 0.2 mm below. Gap 0.16 mm")
    for w in (0.12, 0.16, 0.2, 0.24, 0.28, 0.32, 0.36): print(f"  tracks of {w:.2f} mm: {pair(w, 0.16, 0.2, 4.6):5.0f} ohms")
    print("\nThe same tracks on two layers: the plane is far away")
    HIGH, WIDE = 4.0, 4.0
    for w in (0.32, 0.8): print(f"  tracks of {w:.2f} mm, gap 0.16: {pair(w, 0.16, 1.52, 4.6, 0.08):5.0f} ohms")
    print("\nWhat comes back where the impedance is wrong?")
    for z in (90, 100, 110, 130): print(f"  {z} ohms on a 90 ohm line: {100 * (z - 90) / (z + 90):4.0f}% of each edge")
    print("\nHow long may a stub be?")
    for name, rise in (("USB full speed, 4 ns edges", 4.0), ("USB high speed, 0.5 ns edges", 0.5)):
        print(f"  {name:29}: up to about {rise / 6 * 150:4.0f} mm")
