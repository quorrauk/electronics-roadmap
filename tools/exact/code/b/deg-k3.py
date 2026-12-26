# A neural network from scratch: 2 inputs, 8 cells, 1 output. It learns a ring that no straight line can cut out.
import math, random
random.seed(1)

def point():
    x, y = random.uniform(-1, 1), random.uniform(-1, 1)
    return (x, y), 1.0 if 0.35 < math.hypot(x, y) < 0.8 else 0.0

train, test = [point() for _ in range(400)], [point() for _ in range(400)]
H = 8
W = [[random.gauss(0, 1.5) for _ in range(3)] for _ in range(H)]          # each cell: two weights and a bias
V = [random.gauss(0, 0.5) for _ in range(H + 1)]                          # the output: H weights and a bias

def forward(p):
    x, y = p
    h = [math.tanh(w[0] * x + w[1] * y + w[2]) for w in W]
    s = sum(v * a for v, a in zip(V, h)) + V[H]
    return h, 1 / (1 + math.exp(-max(-30, min(30, s))))

def loss(data):
    e = 0
    for p, t in data:
        o = min(1 - 1e-9, max(1e-9, forward(p)[1])); e -= t * math.log(o) + (1 - t) * math.log(1 - o)
    return e / len(data)

def gradients(p, t):                                                      # how the loss changes with each weight
    h, o = forward(p)
    gV = [0.0] * (H + 1); gW = [[0.0] * 3 for _ in range(H)]
    d = o - t
    for i in range(H):
        gV[i] = d * h[i]
        e = d * V[i] * (1 - h[i] ** 2)
        gW[i] = [e * p[0], e * p[1], e]
    gV[H] = d
    return gW, gV

def check():                                                              # compare with tiny steps: is your maths right?
    p, t = train[0]; gW, gV = gradients(p, t); worst = 0
    for i in range(H):
        for j in range(3):
            W[i][j] += 1e-5; a = loss([(p, t)]); W[i][j] -= 2e-5; b = loss([(p, t)]); W[i][j] += 1e-5
            worst = max(worst, abs((a - b) / 2e-5 - gW[i][j]))
    for i in range(H + 1):
        V[i] += 1e-5; a = loss([(p, t)]); V[i] -= 2e-5; b = loss([(p, t)]); V[i] += 1e-5
        worst = max(worst, abs((a - b) / 2e-5 - gV[i]))
    return worst

def right(data): return sum((forward(p)[1] > 0.5) == (t > 0.5) for p, t in data) / len(data)

w = check(); print(f"gradient check: the worst difference is {w:.1e}", "OK" if w < 1e-6 else "NOT RIGHT YET")
RATE = 0.3
print("round   loss    learned   new")
for r in range(151):
    if r % 25 == 0: print(f"{r:5} {loss(train):7.3f} {100 * right(train):7.0f}% {100 * right(test):5.0f}%")
    random.shuffle(train)
    for k in range(0, len(train), 10):                                    # ten points at a time
        sW = [[0.0] * 3 for _ in range(H)]; sV = [0.0] * (H + 1)
        for p, t in train[k:k + 10]:
            gW, gV = gradients(p, t)
            for i in range(H):
                for j in range(3): sW[i][j] += gW[i][j]
            for i in range(H + 1): sV[i] += gV[i]
        for i in range(H):
            for j in range(3): W[i][j] -= RATE * sW[i][j] / 10
        for i in range(H + 1): V[i] -= RATE * sV[i] / 10

print("\nwhat it learned (# = inside the ring):")
for y in range(10, -11, -2):
    print("   " + "".join("#" if forward((x / 20, y / 10))[1] > 0.5 else "." for x in range(-20, 21)))

print("\nsqueezed for a small chip:")
big = max(abs(v) for row in W for v in row); big = max(big, max(abs(v) for v in V)); keepW, keepV = [r[:] for r in W], V[:]
for bits in (8, 6, 4, 3):
    step = big / (2 ** (bits - 1) - 1)
    W = [[round(v / step) * step for v in r] for r in keepW]; V = [round(v / step) * step for v in keepV]
    print(f"  {bits} bits for each of the {H * 3 + H + 1} weights: {100 * right(test):.0f}% right")
