# A quantum computer, played on an ordinary one. Three qubits are eight numbers. That's all, and it's already strange.
import cmath, math, random
random.seed(2)
class Qubits:
    def __init__(self, n): self.n = n; self.a = [0j] * 2 ** n; self.a[0] = 1 + 0j         # one number for each pattern, all start as 000
    def gate(self, q, m, control=()):              # m turns the pair (q is 0, q is 1). With control: only where those are 1
        for i in range(len(self.a)):
            if i >> q & 1 or any(not i >> c & 1 for c in control): continue
            j = i | 1 << q
            # TODO 1: x, y = the pair a[i], a[j]. New: m00 x + m01 y  and  m10 x + m11 y
            x = y = 0
    def h(self, q): s = 1 / math.sqrt(2); self.gate(q, ((s, s), (s, -s)))                  # half and half
    def x(self, q, *control): self.gate(q, ((0, 1), (1, 0)), control)                      # flip
    def z(self, q, *control): self.gate(q, ((1, 0), (0, -1)), control)                     # turn the sign of "1"
    def chance(self):
        # TODO 2: the chance of each pattern is the size of its number, squared
        return [abs(v) for v in self.a]
    def look(self): return random.choices(range(len(self.a)), self.chance())[0]
def show(q): return "  ".join(f"{i:0{q.n}b}: {100 * p:.0f}%" for i, p in enumerate(q.chance()) if p > 0.001)

q = Qubits(1); q.h(0); print("One H:       ", show(q)); q.h(0); print("A second H:  ", show(q), "  a coin tossed twice doesn't do that")
def pair(): q = Qubits(2); q.h(0); q.x(1, 0); return q
print("Linked pair: ", show(pair())); print("Looked at 12 times:", " ".join(f"{pair().look():02b}" for _ in range(12)))

def search(secret, n, rounds, error=0.0):          # find the one pattern that the oracle marks
    q = Qubits(n); everyone = range(n)
    def slip():
        for k in everyone:
            if random.random() < error: random.choice((q.x, q.z))(k)
    for k in everyone: q.h(k)
    for _ in range(rounds):
        # TODO 3: the oracle. Turn the sign of the secret pattern only: x on each qubit that is 0 in it, z on the last with all others as control, then the x again
        pass
        slip()
        for k in everyone: q.h(k); q.x(k)          # mirror all numbers at their mean
        q.z(n - 1, *range(n - 1))
        for k in everyone: q.x(k); q.h(k)
        slip()
    return q.chance()[secret]
print("\nOne of 8 patterns is right. The chance to see it:")
for r in range(6): p = search(5, 3, r); print(f"  after {r} questions {100 * p:5.1f}% {'#' * round(40 * p)}")
for n in (4, 6, 8): r = int(math.pi / 4 * math.sqrt(2 ** n)); print(f"  {2 ** n:4} patterns: {r:2} questions, then {100 * search(3, n, r):.1f}%. By hand: {2 ** n // 2} on average")
print("\nReal qubits slip. 6 qubits, 6 rounds:")
for e in (0, 0.001, 0.01, 0.05): print(f"  {100 * e:4.1f}% slips at each step: {100 * sum(search(11, 6, 6, e) for _ in range(60)) / 60:3.0f}% right")
print(f"\n50 qubits would need {2 ** 50 * 16 / 1e15:.0f} million GB here. That's why one builds real ones")
