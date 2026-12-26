# Who's in charge? Seven lamps choose a leader by radio. Then it dies, and later the hall is cut in two.
import random
class Node:
    def __init__(self, me, n): self.me, self.n = me, n; self.up = True; self.term = 0; self.role = "follows"; self.gave = {}; self.votes = set(); self.heard = 0; self.wait = self.dice(); self.leader = None
    def dice(self):
        # TODO 1: how long to wait before it stands for election: random, 15 to 30 ticks. If all wait equally long, all stand at once
        return 20
class World:
    def __init__(self, n=7, loss=0.1, seed=0): random.seed(seed); self.N = [Node(i, n) for i in range(n)]; self.loss = loss; self.part = [0] * n; self.post = []; self.t = 0; self.log = []; self.double = 0; self.none = 0; self.sent = 0
    def send(self, a, b, *m):
        self.sent += 1
        if self.part[a] == self.part[b] and random.random() > self.loss: self.post.append((self.t + random.randint(1, 2), b, a, m))
    def all(self, a, *m): [self.send(a, x.me, *m) for x in self.N if x.me != a]
    def enough(self, votes):
        # TODO 2: more than half of ALL lamps, not only of those that answer
        return votes >= 2
    def step(self):
        self.t += 1; now = [p for p in self.post if p[0] <= self.t]; self.post = [p for p in self.post if p[0] > self.t]
        for _, b, a, (kind, term) in now:
            x = self.N[b]
            if not x.up: continue
            # TODO 3: a message with a newer term: take over that term and follow. An old leader that comes back must step down
            pass
            if term < x.term: continue
            if kind == "vote for me?" and x.gave.get(term, a) == a and x.role != "leads": x.gave[term] = a; x.heard = self.t; self.send(b, a, "yes", term)
            if kind == "yes" and x.role == "stands":
                x.votes.add(a)
                if self.enough(len(x.votes)): x.role = "leads"; x.leader = b; self.log.append(f"  tick {self.t:4}: lamp {b} leads, term {term}"); self.all(b, "I lead", term)
            if kind == "I lead" and x.role != "leads": x.role = "follows"; x.leader = a; x.heard = self.t
        for x in self.N:
            if not x.up: continue
            if x.role == "leads":
                if self.t % 5 == 0: self.all(x.me, "I lead", x.term)
            elif self.t - x.heard > x.wait:
                x.term += 1; x.role = "stands"; x.votes = {x.me}; x.gave[x.term] = x.me; x.heard = self.t; x.wait = x.dice(); self.all(x.me, "vote for me?", x.term)
        lead = [x for x in self.N if x.up and x.role == "leads"]
        self.none += not lead
        for k in set(x.term for x in lead): self.double += sum(x.term == k for x in lead) > 1

def story(seed, talk=False):
    w = World(seed=seed); say = lambda s: w.log.append(f"  tick {w.t:4}: {s}"); followed = []
    def run(n):
        for _ in range(n): w.step()
    run(150); lead = next((x for x in w.N if x.role == "leads"), w.N[0]); say(f"lamp {lead.me} loses power"); lead.up = False; run(150)
    say(f"lamp {lead.me} is back, and thinks it still leads"); lead.up = True; run(150)
    boss = next((x.me for x in w.N if x.role == "leads" and x is not lead), 0); other = [i for i in range(7) if i != boss][:2]
    for i in [boss] + other[:1]: w.part[i] = 1
    say(f"the hall is cut: lamps {boss} and {other[0]} alone, five on the other side"); run(200); say("the way is free again"); w.part = [0] * 7; run(150)
    leaders = [x for x in w.N if x.role == "leads"]
    if talk: print("\n".join(w.log))
    return len(leaders) == 1 and all(x.leader == leaders[0].me for x in w.N), w.double, w.none / w.t, w.sent / w.t
story(3, True)
R = [story(s) for s in range(100)]
print(f"\n100 evenings: at the end all agree in {sum(r[0] for r in R)}. Two leaders in the same term in {sum(r[1] > 0 for r in R)}")
print(f"Without any leader {100 * sum(r[2] for r in R) / 100:.0f}% of the time. {sum(r[3] for r in R) / 100:.1f} messages for each tick")
