# Hamming's code: 4 data bits and 3 check bits. It finds a wrong bit by itself and turns it back.
import random

random.seed(7)
def encode(d):                             # d: four bits. Places 1 to 7: p1 p2 d1 p4 d2 d3 d4
    p1 = d[0] ^ d[1] ^ d[3]
    p2 = d[0] ^ d[2] ^ d[3]
    p4 = d[1] ^ d[2] ^ d[3]
    return [p1, p2, d[0], p4, d[1], d[2], d[3]]

def decode(c):
    c = c[:]
    where = 0
    for place in range(1, 8):
        if c[place - 1]: where ^= place    # adds up to 0 if all is well, or to the place of the wrong bit
    if where: c[where - 1] ^= 1
    return [c[2], c[4], c[5], c[6]]

one = encode([1, 0, 1, 1])
print("1011 is sent as", *one)
for k in range(7):
    hit = one[:]; hit[k] ^= 1
    assert decode(hit) == [1, 0, 1, 1]
print("Any single wrong bit is put right.\n")

print("bits wrong on the way   wrong after plain sending   wrong after Hamming (per 1,000 blocks of 4)")
for chance in (0.001, 0.01, 0.03, 0.1, 0.3):
    plain = coded = 0
    for _ in range(40000):
        d = [random.getrandbits(1) for _ in range(4)]
        plain += any(random.random() < chance for _ in d)
        coded += decode([b ^ (random.random() < chance) for b in encode(d)]) != d
    print(f"{chance * 100:15.1f} % {plain / 40:22.1f} {coded / 40:30.1f}")
