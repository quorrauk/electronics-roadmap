# A key that says something else each time. Someone listens in and plays it back. Which locks fall for it?
import hashlib, hmac, os, random
random.seed(1)
SHARED = b"only key and lock know this"           # in a real build: random, and never on GitHub

def seal(message):                                # a short proof that only someone with the secret can make
    # TODO 1: hmac.new(SHARED, message, hashlib.sha256).digest()[:8]
    return b"open sesame"

class Always:                                     # says the same thing each time
    def key(self, lock): return b"open", seal(b"open")
    def lock_takes(self, m, s): return m == b"open" and hmac.compare_digest(s, seal(m))
class Counting:                                   # a number that only goes up, as in car keys
    def __init__(self): self.n = 0; self.seen = 0
    def key(self, lock): self.n += 1; m = b"open" + self.n.to_bytes(4, "big"); return m, seal(m)
    def lock_takes(self, m, s):
        n = int.from_bytes(m[4:], "big")
        # TODO 2: only take it if the seal is right AND n is larger than self.seen (by at most 1000). Then remember n
        return hmac.compare_digest(s, seal(m))
class Asking:                                     # the lock asks a fresh question, the key answers just that one
    question = b""
    def ask(self): self.question = os.urandom(8); return self.question
    def key(self, lock): q = self.ask(); return q, seal(q)
    def lock_takes(self, m, s):
        # TODO 3: the answer must be for MY last question, and each question counts once: forget it afterwards
        return hmac.compare_digest(s, seal(m))

def attack(kind):
    out = []
    k = kind(); m, s = k.key(k); out.append(k.lock_takes(m, s))                      # the owner
    out.append(k.lock_takes(m, s))                                                    # a thief plays back what they've heard
    if kind is Asking: k.ask()
    out.append(k.lock_takes(m, s) if kind is Asking else k.lock_takes(m[:-1] + bytes([m[-1] ^ 3]), s))      # later once more, or with one byte changed
    k = kind(); heard = k.key(k)                                                      # the thief blocks the owner's signal and keeps it …
    if kind is Asking: k.ask()                                                        # … and the owner presses again
    m, s = k.key(k); k.lock_takes(m, s); out.append(k.lock_takes(*heard))
    return out
print("                 owner   played back   changed or later   kept back, used after")
for kind in (Always, Counting, Asking):
    r = attack(kind); print(f"  {kind.__name__:12}" + "".join(f"{('opens' if v else 'shut'):>12}" for v in r) + ("      safe" if r == [True, False, False, False] else "      NOT safe"))
k = Counting(); held = k.key(k)
print("Kept back and used BEFORE the owner presses again:", "opens. A counter can't stop that" if k.lock_takes(*held) else "shut")
print(f"Guessing a seal of 8 bytes at 1,000 tries a second: {2 ** 64 / 1000 / 3.15e7:.0e} years. One of 2 bytes: {2 ** 16 / 1000:.0f} seconds")
