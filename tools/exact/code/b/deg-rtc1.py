# Why did the robot on Mars start again and again? Three tasks and one lock. Then see which order meets every deadline.
# a task: (name, every, start, [parts]). A part is (ms, does it need the shared bus?). In each table the first is the most important
MARS = [("alarm", 40, 4, [(1, False), (2, True), (1, False)]), ("radio", 60, 5, [(25, False)]), ("weather", 80, 0, [(2, False), (8, True), (2, False)])]

def run(tasks, ms=240, inherit=False, order="fixed", show=False):
    jobs, lines, late, worst, owner = [], {t[0]: "" for t in tasks}, [], {t[0]: 0 for t in tasks}, None
    for t in range(ms):
        for rank, (name, every, start, parts) in enumerate(tasks):
            if t >= start and (t - start) % every == 0: jobs.append(dict(name=name, rank=rank, came=t, due=t + every, left=[list(p) for p in parts]))
        def wants(j): return j["left"][0][1]
        def rank(j):
            r = j["rank"] if order == "fixed" else j["due"]
            if inherit and j is owner: r = min([r] + [x["rank"] if order == "fixed" else x["due"] for x in jobs if wants(x)])
            return r
        ready = [j for j in jobs if not (wants(j) and owner not in (None, j))]
        ready.sort(key=lambda j: (rank(j), j["rank"])); j = ready[0] if ready else None
        for n in lines: lines[n] += "#" if j and j["name"] == n and wants(j) else "=" if j and j["name"] == n else "." if any(x["name"] == n for x in jobs) else " "
        if j:
            if wants(j): owner = j
            j["left"][0][0] -= 1
            if j["left"][0][0] == 0:
                if j["left"].pop(0)[1]: owner = None
            if not j["left"]: jobs.remove(j); worst[j["name"]] = max(worst[j["name"]], t + 1 - j["came"])
        for x in jobs:
            if t + 1 == x["due"]: late.append((t + 1, x["name"]))
    if show: print("\n".join(f"  {n:8}|{l[:100]}" for n, l in lines.items()))
    return worst, late

print("= runs   # runs with the bus   . waits")
for name, inh in (("As it was on Mars", False), ("With a borrowed rank", True)):
    print(name); w, late = run(MARS, inherit=inh, show=True); print("  longest wait:", ", ".join(f"{n} {v} ms" for n, v in w.items()))

def busy(tasks): return sum(sum(p[0] for p in parts) / every for _, every, _, parts in tasks)
PAIR = [("motor", 10, 0, [(4, False)]), ("camera", 14, 0, [(8, False)])]
print(f"\nTwo tasks, {100 * busy(PAIR):.0f}% busy. The rule of thumb for fixed ranks allows 83%")
for name, order in (("fixed ranks, quick ones first", "fixed"), ("whoever is due first", "due")):
    _, late = run(PAIR, 700, order=order); print(f"  {name:30} {len(late)} deadlines missed")
FULL = [PAIR[0], ("camera", 14, 0, [(9, False)])]; late = {o: sorted(set(n for _, n in run(FULL, 700, order=o)[1])) for o in ("fixed", "due")}
print(f"{'':2}Too full: late are {late}")
