// Ranks and badges, worked out from progress saved in this browser.
window.Ranks = (function () {
  const load = (k) => new Set(JSON.parse(localStorage.getItem(k) || "[]"));
  const RANKS = [
    { name: "Newcomer", icon: "🔌", need: "Finish Stage 1 to become an Apprentice" },
    { name: "Apprentice", icon: "🔧", need: "Finish Stage 2 to become a Maker" },
    { name: "Maker", icon: "🛠️", need: "Finish Stage 3 to become a Board Designer" },
    { name: "Board Designer", icon: "🟩", need: "Finish Stage 4 to become an Engineer" },
    { name: "Engineer", icon: "⚙️", need: "Finish Stage 5 to become a Chief Engineer" },
    { name: "Chief Engineer", icon: "🚀", need: "Finish every Degree path level to graduate" },
    { name: "Graduate Engineer", icon: "🎓", need: "You've completed the path and the degree!" }
  ];
  const STAGE_BADGES = [
    ["⚡", "Spark", "Finish Stage 1: Foundations"],
    ["🧠", "Coder", "Finish Stage 2: Microcontrollers"],
    ["🟩", "Copper", "Finish Stage 3: PCB design"],
    ["🦾", "Armourer", "Finish Stage 4: Wearables & armour"],
    ["🕶️", "Visionary", "Finish Stage 5: Glasses, AI & integration"]
  ];

  function stats() {
    const built = load("electronics-roadmap-done");
    const quiz = load("electronics-roadmap-quiz");
    let steps = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith("electronics-roadmap-steps-")) steps += JSON.parse(localStorage.getItem(k) || "[]").length;
    }
    const stagesDone = PATH.map((ids) => ids.every((id) => built.has(id)));
    let rank = 0;
    while (rank < 5 && stagesDone[rank]) rank++;
    const degree = PROJECTS.filter((p) => p.degree);
    if (rank === 5 && degree.length && degree.every((p) => built.has(p.id))) rank = 6;
    const sideDone = PROJECTS.filter((p) => p.side && !p.degree && built.has(p.id)).length;
    const degreeDone = degree.filter((p) => built.has(p.id)).length;
    return { built, quiz: quiz.size, steps, stagesDone, rank, sideDone, degreeDone };
  }

  function badges() {
    const s = stats();
    const list = STAGE_BADGES.map(([icon, name, how], i) => ({ icon, name, how, got: s.stagesDone[i] }));
    [[1, "🎯", "First build"], [5, "🧩", "Explorer"], [10, "🗺️", "Adventurer"], [25, "🏅", "Completionist"]].forEach(([n, icon, name]) =>
      list.push({ icon, name, how: `Finish ${n} side quest${n > 1 ? "s" : ""}`, got: s.sideDone >= n }));
    (window.SIDE || []).forEach((g) => list.push({ icon: "🏆", name: g.title.replace(/^\S+\s/, "") + " master", how: `Finish every build in “${g.title}”`, got: g.ids.every((id) => s.built.has(id)) }));
    [[1, "📘", "Freshman"], [12, "📗", "Second year"], [24, "📙", "Final year"]].forEach(([n, icon, name]) =>
      list.push({ icon, name, how: `Finish ${n} Degree path level${n > 1 ? "s" : ""}`, got: s.degreeDone >= n }));
    (window.DEGREE || []).forEach((g) => list.push({ icon: "🎓", name: g.title.replace(/^\S+\s/, "") + " graduate", how: `Finish every level in “${g.title}”`, got: g.ids.every((id) => s.built.has(id)) }));
    [[10, "❓", "Quiz taker"], [50, "🎓", "Quiz whiz"], [150, "🧪", "Professor"]].forEach(([n, icon, name]) =>
      list.push({ icon, name, how: `Answer ${n} quiz questions correctly`, got: s.quiz >= n }));
    [[25, "👣", "Getting going"], [100, "🔥", "Dedicated"], [300, "💪", "Unstoppable"]].forEach(([n, icon, name]) =>
      list.push({ icon, name, how: `Tick off ${n} guide steps`, got: s.steps >= n }));
    if (window.Game) {
      const g = Game.state();
      [[3, "🔥", "On a roll"], [7, "📆", "Week streak"], [30, "🌋", "Month streak"]].forEach(([n, icon, name]) =>
        list.push({ icon, name, how: `Do the daily challenge ${n} days in a row`, got: g.streak >= n }));
      [[1, "📓", "Logbook"], [5, "📸", "Portfolio"], [20, "🗂️", "Archivist"]].forEach(([n, icon, name]) =>
        list.push({ icon, name, how: `Add ${n} build log entr${n > 1 ? "ies" : "y"}`, got: g.log >= n }));
      [[1, "🩺", "Detective"], [5, "🔎", "Fixer"], [15, "🧰", "Repair wizard"]].forEach(([n, icon, name]) =>
        list.push({ icon, name, how: `Fix ${n} fault${n > 1 ? "s" : ""} with the fault finder`, got: g.faults >= n }));
      list.push({ icon: "📦", name: "Stocktake", how: "Log 5 kinds of part in your inventory", got: g.parts >= 5 });
      [[5, "⭐", "Level 5"], [10, "🌟", "Level 10"], [20, "🦸", "Mega hero"]].forEach(([n, icon, name]) =>
        list.push({ icon, name, how: `Reach Level ${n}`, got: g.level >= n }));
    }
    return list;
  }

  function current() { const s = stats(); return Object.assign({ stats: s }, RANKS[s.rank]); }

  // Remember what was earned, so new ones can be celebrated.
  const SEEN = "electronics-roadmap-badges-seen";
  function celebrate() {
    const first = localStorage.getItem(SEEN) === null;
    const seen = load(SEEN);
    const r = current();
    const items = badges().filter((x) => x.got).map((x) => ({ key: x.name, msg: `${x.icon} Badge earned: <strong>${x.name}</strong>` }));
    if (r.stats.rank > 0) items.unshift({ key: "rank:" + r.name, msg: `${r.icon} New rank: <strong>${r.name}</strong>!` });
    const fresh = items.filter((x) => !seen.has(x.key));
    items.forEach((x) => seen.add(x.key));
    localStorage.setItem(SEEN, JSON.stringify([...seen]));
    if (!first) fresh.forEach((x, i) => setTimeout(() => toast(x.msg), i * 2600));
  }
  function toast(html) {
    if (window.Game) return Game.toast(html);
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = html;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add("show"), 20);
    setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 400); }, 2400);
  }

  function renderChip(el) {
    if (!el) return;
    const r = current();
    el.innerHTML = `<a class="rank-chip" href="index.html#badges">${r.icon} Rank: <strong>${r.name}</strong></a>`;
  }
  function renderBadges(el) {
    if (!el) return;
    const r = current(), list = badges(), got = list.filter((b) => b.got).length;
    el.innerHTML = `<div class="card rank-card"><div class="rank-big">${r.icon}</div><div><h3>${r.name}</h3><p class="muted">${r.need}</p>
      <div class="rank-ladder">${RANKS.map((x, i) => `<span class="${i <= r.stats.rank ? "on" : ""}" title="${x.name}">${x.icon}</span>`).join("")}</div>
      <p class="muted">${got} of ${list.length} badges · ${r.stats.steps} steps ticked · ${r.stats.quiz} quiz answers right</p></div></div>
      <div class="badge-grid">${list.map((b) => `<div class="badge${b.got ? " got" : ""}" title="${b.how}"><div class="b-icon">${b.got ? b.icon : "🔒"}</div><div class="b-name">${b.name}</div><div class="b-how">${b.how}</div></div>`).join("")}</div>`;
  }
  return { current, badges, celebrate, renderChip, renderBadges };
})();
