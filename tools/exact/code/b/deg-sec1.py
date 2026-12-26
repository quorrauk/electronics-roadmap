# A lock that gives itself away. It never tells you the code. But it answers a tiny bit later if the start was right.
import random
random.seed(9)
LENGTH = 6; TICK = 4                              # the Uno's clock counts in steps of 4 microseconds
SECRET = [random.randint(0, 9) for _ in range(LENGTH)]     # nobody shows it to you

def hasty(tried):                                 # stops at the first wrong digit. Quick, and that's the trouble
    t = 20.0
    for a, b in zip(tried, SECRET):
        t += 1.5
        if a != b: return False, t
    return True, t
def patient(tried):                               # always looks at all of them
    t, wrong = 20.0, 0
    for a, b in zip(tried, SECRET): t += 1.5; wrong |= a ^ b
    return wrong == 0, t

asked = 0
def measure(lock, tried):                         # what you'd see from outside: open or not, and a rough time
    global asked; asked += 1
    ok, t = lock(tried); t += random.gauss(0, 3)  # other things go on in the chip
    return ok, TICK * int(t / TICK + random.random())

def listen(lock, rounds):                         # find it digit by digit, from the answer time alone
    known = []
    for place in range(LENGTH):
        mean = []
        for d in range(10):
            tried = known + [d] + [0] * (LENGTH - place - 1); total = 0
            for _ in range(rounds):
                ok, t = measure(lock, tried); total += t
                if ok: return tried
            mean.append(total / rounds)
        known.append(mean.index(max(mean)))
    return known

print(f"Trying them all: up to {10 ** LENGTH:,} codes")
for name, lock in (("hasty", hasty), ("patient", patient)):
    for rounds in (5, 50, 500):
        asked = 0; found = listen(lock, rounds); print(f"  {name:8} lock, each guess {rounds:3} times: {'OPEN with ' + ''.join(map(str, found)) if found == SECRET else 'still shut':17} after {asked:6} questions")

days = 10 ** LENGTH / 5 / 60 / 24
print(f"With a break of a minute after 5 wrong ones: {days:.0f} days for all codes, and listening needs {asked / 5 / 60 / 24:.1f} days even with 500 rounds")
