# Huffman's code: short names for common symbols. Packs a sensor log and unpacks it again.
import heapq, math, random
from collections import Counter

random.seed(8)
log, t = [], 200                           # a temperature, in tenths of a degree, 2,000 readings
for _ in range(2000):
    t += random.choice([0] * 12 + [1, -1] * 3 + [2, -2])
    log.append(t)

def entropy(symbols):
    n = len(symbols)
    return -sum(c / n * math.log2(c / n) for c in Counter(symbols).values())

def make_code(symbols):
    """TODO: join the two rarest groups again and again, until one is left."""
    heap = [(count, i, [s]) for i, (s, count) in enumerate(Counter(symbols).items())]
    heapq.heapify(heap)                    # heappop gives the smallest count first
    code = {s: format(i, "04b") for i, s in enumerate(set(symbols))}     # until you've done it: 4 bits each
    return code

def pack(symbols, code): return "".join(code[s] for s in symbols)

def unpack(bits, code):
    names, out, now = {v: k for k, v in code.items()}, [], ""
    for b in bits:
        now += b
        if now in names: out.append(names[now]); now = ""
    return out

changes = [log[0]] + [b - a for a, b in zip(log, log[1:])]
print(f"Raw log:        16 bits a reading. Its entropy: {entropy(log):.2f} bits")
print(f"Changes only:   entropy {entropy(changes[1:]):.2f} bits")
code = make_code(changes[1:])
for s, c in Counter(changes[1:]).most_common():
    print(f"   {s:3}  {c:5} times   {code[s]}")
bits = pack(changes[1:], code)
print(f"Packed:         {len(bits) / len(changes[1:]):.2f} bits a reading, {16 * len(log) / (16 + len(bits)):.1f} times smaller")
assert unpack(bits, code) == changes[1:], "It doesn't come back the same!"
print("Unpacked: every reading is back")
