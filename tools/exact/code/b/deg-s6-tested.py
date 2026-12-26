# Six black boxes. Which are linear, and which are time-invariant? Only tests can tell.
import random

def box1(x): return [2 * v for v in x]
def box2(x): return [v + 1 for v in x]
def box3(x): return [(x[k] + x[k - 1] + x[k - 2]) / 3 if k > 1 else sum(x[:k + 1]) / 3 for k in range(len(x))]
def box4(x): return [max(v, 0) for v in x]
def box5(x): return [v * k / 10 for k, v in enumerate(x)]
def box6(x):
    y, out = 0, []
    for v in x:
        y += 0.2 * (v - y)
        out.append(y)
    return out

def close(a, b): return all(abs(p - q) < 1e-9 for p, q in zip(a, b))

def linear(box):
    a = [random.uniform(-1, 1) for _ in range(30)]
    b = [random.uniform(-1, 1) for _ in range(30)]
    both = box([3 * p + 2 * q for p, q in zip(a, b)])
    return close(both, [3 * p + 2 * q for p, q in zip(box(a), box(b))])

def time_invariant(box):
    a = [random.uniform(-1, 1) for _ in range(30)]
    return close(box([0] * 5 + a)[5:], box(a))

random.seed(1)
for n, box in enumerate((box1, box2, box3, box4, box5, box6), 1):
    print(f"box {n}:   linear {linear(box)}   time-invariant {time_invariant(box)}")
