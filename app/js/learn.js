// Learn: the zero-to-hero course. Lessons, fresh questions every time, worked answers,
// mastery, mixed practice and a rank from Zero to Hero.
EB.screen("learn", function (root) {
  const { $, $$, esc } = EB;
  const M = EB.M, T = EB.COURSE;
  const NEED = 5; // right answers to master a lesson
  const all = T.flatMap((t) => t.lessons.map((l) => Object.assign(l, { tier: t })));
  const byId = Object.fromEntries(all.map((l) => [l.id, l]));
  const prog = () => EB.get("learn", {});
  const RANKS = ["Zero", "Spark", "Apprentice", "Technician", "Maker", "Engineer", "Graduate", "Hero"];

  function syncStats() {
    const p = prog();
    const mastered = all.filter((l) => (p[l.id] || 0) >= NEED);
    EB.setStat("learnMastered", mastered.length);
    EB.setStat("degMastered", mastered.filter((l) => l.tier.id.startsWith("deg")).length);
    EB.setStat("tiersDone", T.filter((t) => t.lessons.every((l) => (p[l.id] || 0) >= NEED)).map((t) => t.id));
    EB.setStat("hero", mastered.length === all.length);
    return mastered.length;
  }
  function rank(n) { return RANKS[Math.min(RANKS.length - 1, Math.floor(n / all.length * (RANKS.length - 1)))]; }

  function home() {
    const p = prog(), n = syncStats();
    root.innerHTML = `<h1>🎓 Learn: zero to hero</h1>
      <p class="lead">${all.length} lessons from "what is electricity?" to degree-level design. Every question is new each time, with a worked answer. Get ${NEED} right to master a lesson.</p>
      <div class="card"><p>Rank: <b class="accent">${rank(n)}</b> · ${n}/${all.length} mastered</p>
        <div class="xpbig"><i style="width:${Math.round(100 * n / all.length)}%"></i></div>
        <div class="row"><button class="btn" id="ln-mix">🎲 Mixed practice</button><button class="btn ghost" id="ln-wb">✏️ Whiteboard</button></div></div>
      ${T.map((t, ti) => {
        const done = t.lessons.filter((l) => (p[l.id] || 0) >= NEED).length;
        return `<details class="card tier"${ti === 0 || (done && done < t.lessons.length) ? " open" : ""}><summary>${t.icon} ${esc(t.name)} <small>${done}/${t.lessons.length}</small></summary>
          <p class="hint">${esc(t.blurb)}</p>
          <div class="lessons">${t.lessons.map((l) => { const k = Math.min(NEED, p[l.id] || 0); return `<button class="lesson${k >= NEED ? " done" : ""}" data-id="${l.id}"><span>${k >= NEED ? "✅" : k ? "◐" : "○"}</span>${esc(l.title)}<small>${k}/${NEED}</small></button>`; }).join("")}</div></details>`;
      }).join("")}
      <p class="hint">The degree tiers match the Degree path on the website. Each lesson links to its full guide with a hands-on prototype.</p>`;
    $$(".lesson", root).forEach((b) => b.onclick = () => { location.hash = "learn/" + b.dataset.id; });
    $("#ln-mix").onclick = () => { location.hash = "learn/mix"; };
    $("#ln-wb").onclick = () => EB.Board.open();
  }

  // ---------- Question card ----------
  function card(el, getQ, onAnswer) {
    let q = null, answered = false;
    function next() {
      answered = false;
      try { q = getQ(); } catch (e) { q = { q: "Couldn't make that question. Tap Next.", a: 0, u: "", work: String(e) }; }
      const isMC = !!q.choices;
      el.innerHTML = `<div class="qtext">${q.q}</div>
        ${isMC ? `<div class="opts">${q.choices.map((c, i) => `<button class="btn ghost opt" data-i="${i}">${esc(c)}</button>`).join("")}</div>`
          : `<div class="row ans"><input id="q-in" inputmode="text" autocomplete="off" placeholder="Your answer${q.noPrefix ? "" : " (e.g. 4.7k, 20m)"}"><span class="unit">${esc(q.u || "")}</span><button class="btn" id="q-go">Check</button></div>`}
        <div class="row"><button class="btn small ghost" id="q-wb">✏️ Work it out</button><button class="btn small ghost" id="q-skip">Skip / show answer</button></div>
        <div id="q-fb"></div>`;
      if (isMC) $$(".opt", el).forEach((b) => b.onclick = () => mark(+b.dataset.i === q.a, b));
      else {
        const inp = $("#q-in", el);
        $("#q-go", el).onclick = () => check(inp.value);
        inp.onkeydown = (e) => { if (e.key === "Enter") check(inp.value); };
        setTimeout(() => inp.focus({ preventScroll: true }), 50);
      }
      $("#q-wb", el).onclick = () => EB.Board.open();
      $("#q-skip", el).onclick = () => { if (!answered) { answered = true; show(false, true); onAnswer(false, true); } };
    }
    function check(v) {
      if (answered) return;
      const got = M.parse(v, q.noPrefix);
      if (isNaN(got)) { $("#q-fb", el).innerHTML = `<p class="warn">Type a number. You can use prefixes like 4.7k or 20m${q.noPrefix ? "" : ""}.</p>`; return; }
      const ok = q.abs != null ? Math.abs(got - q.a) <= q.abs || M.close(got, q.a, q.tol) : M.close(got, q.a, q.tol);
      mark(ok);
    }
    function mark(ok, btn) {
      if (answered) return; answered = true;
      if (btn) btn.classList.add(ok ? "right" : "wrong");
      if (q.choices && !ok) $$(".opt", el)[q.a].classList.add("right");
      show(ok); onAnswer(ok);
    }
    function show(ok, skipped) {
      const ans = q.choices ? q.choices[q.a] : `${M.round(q.a, 4)} ${q.u || ""}`;
      $("#q-fb", el).innerHTML = `<p class="${ok ? "ok" : "warn"}">${ok ? "✔ Correct!" : skipped ? `The answer: <b>${esc(ans)}</b>` : `✘ Not quite. The answer is <b>${esc(ans)}</b>.`}</p>
        <div class="work"><b>Worked answer</b><div>${q.work || ""}</div></div>
        <button class="btn" id="q-next">Next question →</button>`;
      $("#q-next", el).onclick = next;
      $("#q-next", el).scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    next();
  }

  function lesson(id) {
    const l = byId[id];
    if (!l) return home();
    const p = prog();
    const idx = all.indexOf(l), nextL = all[idx + 1];
    root.innerHTML = `<button class="btn small ghost" id="ls-back">← All lessons</button>
      <p class="hint">${l.tier.icon} ${esc(l.tier.name)}</p><h1>${esc(l.title)}</h1>
      <div class="card intro">${l.intro}
        <div class="row">${l.ref ? `<button class="btn small ghost" id="ls-ref">📖 Formula reference</button>` : ""}${l.link ? `<a class="btn small ghost" href="../guide.html?p=${l.link}">🔧 Build it: full guide</a>` : ""}</div></div>
      <div class="mastery"><span id="ls-dots"></span> <small id="ls-n"></small></div>
      <div class="card qcard" id="ls-q"></div>
      ${nextL ? `<p class="hint center">Next: <a href="#learn/${nextL.id}">${esc(nextL.title)}</a></p>` : ""}`;
    $("#ls-back").onclick = () => { location.hash = "learn"; };
    if (l.ref) $("#ls-ref").onclick = () => EB.Board.open("ref", l.ref);
    const dots = () => { const k = prog()[id] || 0; $("#ls-dots").innerHTML = Array.from({ length: NEED }, (_, i) => `<i class="${i < k ? "on" : ""}"></i>`).join(""); $("#ls-n").textContent = k >= NEED ? "Mastered ✔ (keep practising for XP)" : `${k}/${NEED} to master`; };
    dots();
    const isDeg = l.tier.id.startsWith("deg") || l.tier.id === "pro";
    card($("#ls-q"), () => M.pick(l.gens)(), (ok, skipped) => {
      if (!ok || skipped) return;
      const pr = prog(); const before = pr[id] || 0; pr[id] = before + 1; EB.set("learn", pr);
      EB.addXP(isDeg ? 10 : 5, null, true); EB.renderBar();
      if (before + 1 === NEED) { EB.toast(`🎓 Lesson mastered: <b>${esc(l.title)}</b>`, "badge"); EB.addXP(50, "Lesson mastered"); syncStats(); }
      dots();
    });
    void p;
  }

  function mix() {
    const p = prog();
    const started = all.filter((l) => (p[l.id] || 0) > 0);
    let pool = started.length >= 3 ? started : all.slice(0, 13);
    let n = 0, right = 0;
    root.innerHTML = `<button class="btn small ghost" id="mx-back">← All lessons</button><h1>🎲 Mixed practice</h1>
      <p class="lead">10 questions from ${started.length >= 3 ? "lessons you've started" : "the first tiers"}. Different every time.</p>
      <div class="row seg"><button class="on" data-m="mine">${started.length >= 3 ? "My lessons" : "Starter"}</button><button data-m="all">Everything</button><button data-m="deg">Degree only</button></div>
      <p id="mx-n" class="hint"></p><div class="card qcard" id="mx-q"></div>`;
    $("#mx-back").onclick = () => { location.hash = "learn"; };
    const label = () => { $("#mx-n").textContent = `Question ${Math.min(n + 1, 10)} of 10 · ${right} right`; };
    $$(".seg button", root).forEach((b) => b.onclick = () => {
      $$(".seg button", root).forEach((x) => x.classList.toggle("on", x === b));
      pool = b.dataset.m === "all" ? all : b.dataset.m === "deg" ? all.filter((l) => l.tier.id.startsWith("deg") || l.tier.id === "pro") : (started.length >= 3 ? started : all.slice(0, 13));
      n = 0; right = 0; label(); start();
    });
    function start() {
      card($("#mx-q"), () => { const l = M.pick(pool); const q = M.pick(l.gens)(); q.q = `<p class="hint">${l.tier.icon} ${esc(l.title)}</p>` + q.q; return q; }, (ok) => {
        n++; if (ok) { right++; EB.addXP(5, null, true); EB.renderBar(); }
        label();
        if (n >= 10) {
          const fb = $("#q-fb");
          fb.insertAdjacentHTML("beforeend", `<div class="card done-card"><h3>${right}/10 ${right === 10 ? "🏆 Perfect!" : right >= 7 ? "👏 Great work" : "Keep going"}</h3><button class="btn" id="mx-again">Another 10</button></div>`);
          $("#q-next").hidden = true;
          if (right === 10) EB.bump("perfectMix");
          EB.addXP(right * 2, "Mixed practice");
          $("#mx-again").onclick = () => { n = 0; right = 0; label(); start(); };
        }
      });
    }
    label(); start();
  }

  function render() {
    const sub = location.hash.split("/")[1];
    if (!sub) home(); else if (sub === "mix") mix(); else lesson(sub);
  }
  EB.onShow("learn", render);
  EB.learnTotal = all.length;
});
