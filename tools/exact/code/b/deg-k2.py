# Break a model on purpose: more and more knobs, until it learns the noise by heart.
import math, random
random.seed(3)

def truth(x): return math.sin(2 * math.pi * x)
def sample(n): return [(x, truth(x) + random.gauss(0, 0.25)) for x in (random.random() for _ in range(n))]

train, test = sample(15), sample(200)

def solve(A, b):                               # linear equations, by elimination
    n = len(b); M = [r[:] + [v] for r, v in zip(A, b)]
    for i in range(n):
        p = max(range(i, n), key=lambda r: abs(M[r][i])); M[i], M[p] = M[p], M[i]
        for r in range(i + 1, n):
            f = M[r][i] / M[i][i]
            for c in range(i, n + 1): M[r][c] -= f * M[i][c]
    x = [0] * n
    for i in range(n - 1, -1, -1): x[i] = (M[i][n] - sum(M[i][c] * x[c] for c in range(i + 1, n))) / M[i][i]
    return x

def fit(data, degree, penalty=1e-9):           # w = (X'X + penalty I)^-1 X'y
    X = [[(2 * x - 1) ** k for k in range(degree + 1)] for x, _ in data]; n = degree + 1
    A = [[sum(r[i] * r[j] for r in X) for j in range(n)] for i in range(n)]
    for i in range(1, n): A[i][i] += penalty
    return solve(A, [sum(r[i] * y for r, (_, y) in zip(X, data)) for i in range(n)])

def error(w, data):                            # root of the mean squared error
    return math.sqrt(sum((sum(c * (2 * x - 1) ** k for k, c in enumerate(w)) - y) ** 2 for x, y in data) / len(data))

print("degree   on what it learned   on new data   largest weight")
for d in (1, 3, 5, 8, 12, 14):
    w = fit(train, d); print(f"{d:5} {error(w, train):16.3f} {error(w, test):14.3f} {max(abs(c) for c in w):16.0f}")

print("\ndegree 12, with a penalty on large weights")
for p in (1e-9, 1e-6, 1e-4, 1e-2, 1, 100):
    w = fit(train, 12, p); print(f"{p:8.0e} {error(w, train):13.3f} {error(w, test):14.3f} {max(abs(c) for c in w):16.1f}")

def cross(data, degree, penalty, k=5):         # choose without touching the test data
    total = 0
    for i in range(k):
        out = data[i::k]; rest = [d for j, d in enumerate(data) if j % k != i]
        total += error(fit(rest, degree, penalty), out)
    return total / k

print("\nchosen by cross-validation, from the 15 points alone:")
best = min(((cross(train, d, p), d, p) for d in (1, 3, 5, 8, 12) for p in (1e-4, 1e-2, 1)), key=lambda t: t[0])
w = fit(train, best[1], best[2])
print(f"  degree {best[1]}, penalty {best[2]}.  It expects {best[0]:.3f}, and new data say {error(w, test):.3f}. The noise alone is 0.25")

print("\nmore data instead of tricks, degree 12:")
for n in (15, 30, 100, 1000):
    w = fit(sample(n), 12); print(f"  {n:5} points: {error(w, test):.3f}")
