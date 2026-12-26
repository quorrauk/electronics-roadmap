# Is it random? Three tests for a stream of 0s and 1s.
import random, math

def ones_test(bits):                     # should be half ones
    n, k = len(bits), sum(bits)
    return (k - n / 2) / math.sqrt(n / 4)

def change_test(bits):                   # should change about half of the time
    n = len(bits) - 1
    changes = sum(a != b for a, b in zip(bits, bits[1:]))
    return (changes - n / 2) / math.sqrt(n / 4)

def byte_test(bits):                     # every group of 4 should turn up equally often
    counts = [0] * 16
    for i in range(0, len(bits) - 3, 4):
        counts[bits[i] * 8 + bits[i + 1] * 4 + bits[i + 2] * 2 + bits[i + 3]] += 1
    expected = sum(counts) / 16
    chi = sum((c - expected) ** 2 / expected for c in counts)
    return (chi - 15) / math.sqrt(30)    # 15 on average, give or take 5.5

def even_out(bits):                      # von Neumann's trick: 01 -> 0, 10 -> 1, drop 00 and 11
    return [a for a, b in zip(bits[::2], bits[1::2]) if a != b]

random.seed(1)
N = 4000
sources = {
    "a fair coin":             [random.randint(0, 1) for _ in range(N)],
    "a bent coin (60% ones)":  [int(random.random() < 0.6) for _ in range(N)],
    "0, 1, 0, 1 ...":          [i % 2 for i in range(N)],
}
sticky = [0]
while len(sticky) < N:                   # a bit that likes to stay as it is
    sticky.append(sticky[-1] if random.random() < 0.7 else 1 - sticky[-1])
sources["a sticky bit"] = sticky
sources["the bent coin, evened out"] = even_out(sources["a bent coin (60% ones)"])

print("Beyond +3 or -3 means: probably not random.")
for name, bits in sources.items():
    print(f"{name:28}{len(bits):5} bits   ones {ones_test(bits):6.1f}   changes {change_test(bits):6.1f}   groups {byte_test(bits):6.1f}")
