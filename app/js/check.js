// Learning check: predictions, reviews, stage quizzes, and a redo with the worked
// example hidden until after the answer. A tick on a lesson is not the check.
EB.screen("check", function (root) {
  const { $, $$, esc } = EB;
  const M = EB.M;
  const today = () => new Date().toISOString().slice(0, 10);
  const addDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

  function lessons() {
    EB.ensure("learn");
    return EB.COURSE.flatMap((t) => t.lessons.map((l) => Object.assign({ tier: t }, l)));
  }
  function started() {
    const p = EB.get("learn", {});
    return lessons().filter((l) => (p[l.id] || 0) > 0);
  }
  function reviewsDue() {
    const byId = Object.fromEntries(lessons().map((l) => [l.id, l]));
    return Object.entries(EB.get("review", {})).filter(([id, x]) => byId[id] && x.due <= today());
  }
  function scheduleMiss(id) {
    const r = EB.get("review", {});
    r[id] = { due: addDays(1), box: 0 };
    EB.set("review", r);
  }

  // The novel's Benches store the prediction and the locked design. Re-solve that design and
  // compare, so the check page can say whether the prediction matched.
  function sparkfallPredictions() {
    const sf = EB.get("sf", {}), out = [];
    if (!EB.SFN) return out;
    const benches = EB.SFN.CH.flatMap((c) => c.blocks.filter((b) => b.k === "bench").map((b) => ({ id: b.id, bench: EB.SFN.BENCH[b.id], title: `Chapter ${c.n}: ${c.title}`, n: c.n })));
    for (const m of benches) {
      const p = (sf.m || {})[m.id];
      if (!m.bench || !m.bench.predict || !p || !p.design || p.pred == null) continue;
      let actual = null;
      try {
        const comps = JSON.parse(JSON.stringify(p.design));
        let res = EB.Sim.solve(comps);
        for (let r = 0; r < 6; r++) { if (!EB.Sim.damage(comps, res).failed.length) break; res = EB.Sim.solve(comps); }
        const d = { comps, res };
        const V = (fn) => { const c = JSON.parse(JSON.stringify(p.design)); c.forEach(fn); let r2 = EB.Sim.solve(c); for (let k = 0; k < 6; k++) { if (!EB.Sim.damage(c, r2).failed.length) break; r2 = EB.Sim.solve(c); } return { comps: c, res: r2 }; };
        actual = m.bench.predict.get(d, V);
      } catch (e) { actual = null; }
      const guess = M.answer(String(p.pred));
      const close = actual != null && !isNaN(guess) && Math.abs(guess - actual) <= Math.max(0.1 * Math.abs(actual), 0.05);
      out.push({ title: m.title, pred: p.pred, unit: m.bench.predict.u, actual, close, href: "#sparkfall/ch/" + m.n });
    }
    return out;
  }

  // ---- Code the chips: spaced review of lesson questions and bug hunts, and the daily "What does this print?" drill ----
  const GAPS = [1, 3, 7, 14, 30, 60];
  const C = () => window.CTCore;
  const codeDone = (id) => !!C() && C().lessonDone(EB.get("codeTrack", {}), id);
  // Every reviewable item from finished lessons: the prediction, each quiz question and the bug hunt.
  function codeItems() {
    if (!C()) return [];
    const out = [];
    C().all().forEach((lv) => lv.lessons.forEach((l) => {
      if (!codeDone(l.id)) return;
      out.push({ key: l.id + ":p", l, kind: "p" });
      l.quiz.forEach((q, n) => out.push({ key: l.id + ":q" + n, l, kind: "q", n }));
      out.push({ key: l.id + ":b", l, kind: "b" });
    }));
    return out;
  }
  function codeDue() {
    const sr = EB.get("codeSR", {}), items = codeItems();
    const due = items.filter((x) => sr[x.key] && sr[x.key].due <= today());
    const fresh = items.filter((x) => !sr[x.key]);
    return { due, fresh, items };
  }
  function codeCard() {
    if (!C()) return "";
    const { due, fresh, items } = codeDue(), dr = EB.get("codeDrill", {});
    const drillOpen = window.CTDrills && CTDrills.open(codeDone).length;
    return `<h2>💻 Code</h2><div class="card">
      ${items.length ? `<p><b>${due.length}</b> code question${due.length === 1 ? "" : "s"} due${fresh.length ? ` · <b>${fresh.length}</b> not seen in review yet` : ""}. Predictions, quiz questions and bug hunts from the lessons you've finished come back at growing gaps: 1, 3, 7, 14, 30 and 60 days. A miss starts again at 1 day.</p>
        <div class="row"><a class="btn" href="#check/code">Review code →</a></div>` : `<p class="hint">Finish a lesson in <a href="#code">Code the chips</a> and its questions and bug hunt join the review here.</p>`}
      <h3>🖨️ What does this print?</h3>
      ${drillOpen ? `<p>Five short sketches with random numbers. Read each one like the chip would and type exactly what the Serial Monitor shows. ${dr.streak ? `Streak: <b>${dr.streak}</b> day${dr.streak === 1 ? "" : "s"}${dr.best > dr.streak ? ` (best ${dr.best})` : ""}.` : ""}${dr.last === today() ? " Today's drill is done; more is fine." : ""}</p>
        <div class="row"><a class="btn${dr.last === today() ? " ghost" : ""}" href="#check/drill">${dr.last === today() ? "Another drill" : "Today's drill"} →</a></div>` : `<p class="hint">Unlocks when you finish your first Code the chips lesson about variables.</p>`}</div>`;
  }
  const codeBlock = (t) => `<div class="ct-code"><pre><code>${esc(t)}</code></pre></div>`;
  function shuffled(n) { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function codeReview() {
    const { due, fresh } = codeDue();
    const queue = due.concat(fresh.slice(0, Math.min(4, Math.max(0, 8 - due.length)))).slice(0, 8);
    let i = 0, right = 0;
    const head = `<a class="btn small ghost" href="#check">← Learning check</a><h1>🔁 Code review</h1>`;
    if (!queue.length) { root.innerHTML = head + `<p class="card ok">Nothing due. Come back tomorrow, or do <a href="#check/drill">a drill</a>.</p>`; return; }
    function grade(it, ok) {
      const sr = EB.get("codeSR", {}), cur = sr[it.key];
      const box = ok ? Math.min(GAPS.length - 1, cur ? cur.box + 1 : 0) : 0;
      sr[it.key] = { due: addDays(ok ? GAPS[box] : 1), box };
      EB.set("codeSR", sr);
      if (ok) { right++; EB.addXP(3, "Code review"); }
    }
    function show() {
      if (i >= queue.length) {
        root.innerHTML = head + `<div class="card"><p><b>${right} of ${queue.length}</b> right first time.</p><p class="hint">Right answers come back later each time; misses come back tomorrow.</p>
          <div class="row"><a class="btn" href="#check">Back to the check</a><a class="btn ghost" href="#check/drill">Do a drill</a></div></div>`;
        return;
      }
      const it = queue[i], l = it.l;
      let body = "";
      if (it.kind === "b") {
        body = `<p><b>Bug hunt:</b> ${l.bug.symptom}</p><p>Tap the line with the bug.</p><div class="ct-bug">${l.bug.code.split("\n").map((t, k) => `<button type="button" class="ct-line" data-n="${k + 1}"><span class="ln">${k + 1}</span><span class="tx">${esc(t) || " "}</span></button>`).join("")}</div>`;
      } else {
        const q = it.kind === "p" ? l.predict : l.quiz[it.n];
        body = `${it.kind === "p" ? codeBlock(q.code) : ""}<p><b>${esc(q.q)}</b></p><div class="ct-opts">${shuffled(q.opts.length).map((k) => `<button type="button" class="ct-opt" data-k="${k}">${esc(q.opts[k])}</button>`).join("")}</div>`;
      }
      root.innerHTML = head + `<p class="hint sb-mono">${i + 1} of ${queue.length} · from <a href="#code/lesson/${l.id}">${esc(l.title)}</a></p><div class="card">${body}<div id="cr-fb"></div></div>`;
      let done = false;
      root.querySelectorAll(".ct-opt, .ct-line").forEach((b) => b.onclick = () => {
        if (done) return; done = true;
        const q = it.kind === "p" ? l.predict : it.kind === "q" ? l.quiz[it.n] : null;
        const ok = it.kind === "b" ? +b.dataset.n === l.bug.line : +b.dataset.k === q.a;
        b.classList.add(ok ? "ok" : "bad");
        if (!ok) { const good = it.kind === "b" ? root.querySelector(`.ct-line[data-n="${l.bug.line}"]`) : root.querySelector(`.ct-opt[data-k="${q.a}"]`); if (good) good.classList.add("ok"); }
        grade(it, ok);
        const why = it.kind === "b" ? l.bug.why : q.why;
        $("#cr-fb").innerHTML = `<p class="ct-result ${ok ? "ok" : "bad"}">${ok ? "✅ Right." : "Not this time. It comes back tomorrow."} ${why}</p><div class="row"><button class="btn" id="cr-next">Next →</button></div>`;
        $("#cr-next").onclick = () => { i++; show(); };
      });
    }
    show();
  }

  function codeDrill() {
    const head = `<a class="btn small ghost" href="#check">← Learning check</a><h1>🖨️ What does this print?</h1>`;
    const qs = window.CTDrills ? CTDrills.roll(codeDone, 5) : [];
    if (!qs.length) { root.innerHTML = head + `<p class="card hint">Finish the Code the chips lesson on variables first.</p>`; return; }
    let i = 0, right = 0;
    function end() {
      const dr = EB.get("codeDrill", {}), t = today();
      if (dr.last !== t) { dr.streak = dr.last === addDays(-1) ? (dr.streak || 0) + 1 : 1; dr.last = t; dr.best = Math.max(dr.best || 0, dr.streak); }
      dr.total = (dr.total || 0) + qs.length; dr.right = (dr.right || 0) + right;
      EB.set("codeDrill", dr);
      EB.addXP(right * 2 + 5, "Code drill");
      root.innerHTML = head + `<div class="card"><p><b>${right} of ${qs.length}</b> right.${dr.streak > 1 ? ` 🔥 ${dr.streak} days in a row.` : ""}</p>
        <p class="hint">Reading code like the chip does is how you spot bugs before you run anything.</p>
        <div class="row"><a class="btn" href="#check">Back to the check</a><button class="btn ghost" id="dr-again">Another 5</button></div></div>`;
      $("#dr-again").onclick = codeDrill;
    }
    function show() {
      if (i >= qs.length) return end();
      const q = qs[i];
      root.innerHTML = head + `<p class="hint sb-mono">${i + 1} of ${qs.length}</p><div class="card">${codeBlock(q.code)}
        <p><b>What does the Serial Monitor show?</b> ${q.out.length > 1 ? "Put each line's text on one line, with spaces between." : ""} Numbers exactly as printed.</p>
        <div class="row ans"><input id="dr-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="What it prints"><button class="btn" id="dr-go">Check</button></div>
        <div class="row"><button class="btn small ghost" id="dr-no">I don't know</button></div><div id="dr-fb"></div></div>`;
      let done = false;
      const fin = (ok) => {
        if (done) return; done = true; if (ok) right++;
        $("#dr-in").disabled = true; $("#dr-go").disabled = true; $("#dr-no").disabled = true;
        $("#dr-fb").innerHTML = `<p class="ct-result ${ok ? "ok" : "bad"}">${ok ? "✅ Right." : `It prints <code>${esc(q.answer)}</code>.`}</p><div class="work"><b>Why</b><div>${q.work}</div></div><div class="row"><button class="btn" id="dr-next">${i + 1 < qs.length ? "Next →" : "Finish"}</button></div>`;
        $("#dr-next").onclick = () => { i++; show(); };
      };
      const go = () => { const v = $("#dr-in").value; if (!v.trim()) return; fin(CTDrills.check(q, v)); };
      $("#dr-go").onclick = go;
      $("#dr-in").onkeydown = (e) => { if (e.key === "Enter") go(); };
      $("#dr-no").onclick = () => fin(false);
      $("#dr-in").focus();
    }
    show();
  }

  function home() {
    const prog = EB.get("learn", {});
    const all = lessons();
    const mastered = all.filter((l) => (prog[l.id] || 0) >= 3);
    const due = reviewsDue();
    const gates = EB.get("gates", {});
    const preds = EB.get("predicted", {});
    const explained = EB.get("explained", {});
    const sfPreds = sparkfallPredictions();
    const checks = EB.get("checks", { redo: [] });
    const recent = (checks.redo || []).slice(-8).reverse();
    const predRows = Object.entries(preds);
    const stepTitle = (key) => {
      const steps = EB.guideSteps ? EB.guideSteps() : [];
      const hit = steps.find((s) => s.route && s.route.split("/").join(":") === key);
      return hit ? hit.title : key;
    };
    root.innerHTML = `<h1>✅ Learning check</h1>
      <p class="lead">A finished step shows you did the work. This page shows whether it stuck: predictions, reviews, stage quizzes, and a redo with the worked example hidden until you have answered.</p>
      <div class="card"><p><b>${mastered.length}</b> of ${all.length} lessons mastered · <b>${predRows.length}</b> simulator prediction${predRows.length === 1 ? "" : "s"} · <b>${Object.keys(explained).length}</b> explain-it-back note${Object.keys(explained).length === 1 ? "" : "s"}</p>
        <p class="hint">Three right answers master a lesson. The questions change each time, so the count is harder to luck through than a single quiz.</p></div>
      <h2>Predictions</h2>
      <div class="card">${predRows.length ? `<ul class="chk-list">${predRows.map(([k, v]) => `<li><b>${esc(stepTitle(k))}</b><small>${esc(String(v))}</small></li>`).join("")}</ul>` : `<p class="hint">No simulator prediction saved yet. On a guide step, write what you expect before you reveal the result.</p>`}
        ${sfPreds.length ? `<h3>Sparkfall Bench</h3><ul class="chk-list">${sfPreds.map((x) => `<li><a href="${x.href}"><b>${esc(x.title)}</b></a><small>You predicted ${esc(String(x.pred))} ${esc(x.unit)}${x.actual == null ? "" : ` · the design gives ${esc(String(x.actual))} ${esc(x.unit)}`} · ${x.close ? "within 10%" : "outside 10%"}</small></li>`).join("")}</ul>` : `<p class="hint">A Sparkfall Bench prediction shows up here after you lock a design.</p>`}</div>
      <h2>Reviews</h2>
      <div class="card">${due.length ? `<p><b>${due.length}</b> topic${due.length === 1 ? "" : "s"} due. These are the ones you missed. Getting one right a day later is better proof than getting it right straight after the lesson.</p>
        <ul>${due.map(([id]) => { const l = all.find((x) => x.id === id); return `<li><a href="#learn/${esc(id)}">${esc(l ? l.title : id)}</a></li>`; }).join("")}</ul>
        <a class="btn" href="#learn/review">Start the review →</a>` : `<p class="ok">Nothing due. A miss comes back here the next day.</p>`}</div>
      ${codeCard()}
      <h2>Stage quizzes</h2>
      <div class="card"><ul class="chk-list">${EB.COURSE.map((t) => `<li><b>${t.icon} ${esc(t.name.split(":")[0])}</b><small>${gates[t.id] ? `Passed ${esc(gates[t.id])}` : "Not passed yet · 6 of 8 to unlock the next stage"}</small>${gates[t.id] ? `<a href="#learn/cert/${t.id}">Certificate</a>` : `<a href="#learn/gate/${t.id}">Open the quiz</a>`}</li>`).join("")}</ul></div>
      <h2>Redo without the worked example</h2>
      <div class="card"><p>Pick a lesson you have started. You get the question on its own. The working appears only after you answer, so you can see whether you could do it cold.</p>
        ${started().length ? `<div class="row"><a class="btn" href="#check/redo">Start a redo →</a></div>` : `<p class="hint">Start a lesson in the guide first. The redo uses lessons you have already tried.</p>`}
        ${recent.length ? `<h3>Recent redos</h3><ul class="chk-list">${recent.map((x) => `<li><b>${esc(x.title)}</b><small>${x.ok ? "Right" : "Missed"} · ${esc(x.at)}</small></li>`).join("")}</ul>` : ""}</div>`;
  }

  function redo(id) {
    const pool = started();
    if (!pool.length) { home(); return; }
    const lesson = pool.find((l) => l.id === id) || null;
    if (!lesson) {
      root.innerHTML = `<a class="btn small ghost" href="#check">← Learning check</a><h1>Redo without the worked example</h1>
        <p class="lead">The lesson text and the worked answer stay hidden until you have tried.</p>
        <div class="card chk-pick">${pool.map((l) => `<a class="btn ghost" href="#check/redo/${esc(l.id)}">${esc(l.title)}</a>`).join("")}</div>`;
      return;
    }
    let q = null;
    const draw = () => {
      q = M.pick(lesson.gens)();
      const isMC = !!q.choices;
      root.innerHTML = `<a class="btn small ghost" href="#check/redo">← Pick another lesson</a>
        <h1>${esc(lesson.title)}</h1>
        <p class="lead">Answer from what you remember. The working stays hidden until you submit.</p>
        <div class="card qcard"><div class="qtext">${q.q}</div>
          ${isMC ? `<div class="opts">${q.choices.map((c, i) => `<button class="btn ghost opt" data-i="${i}">${esc(c)}</button>`).join("")}</div>`
            : `<div class="row ans"><input id="ck-in" inputmode="text" autocomplete="off" placeholder="Your answer: a number or a sum"><span class="unit">${esc(q.u || "")}</span><button class="btn" id="ck-go">Check</button></div>`}
          <div class="row"><button class="btn small ghost" id="ck-no">I don't know</button></div>
          <div id="ck-fb"></div></div>`;
      if (isMC) $$(".opt", root).forEach((b) => b.onclick = () => mark(+b.dataset.i === q.a, b));
      else {
        $("#ck-go").onclick = () => submit($("#ck-in").value);
        $("#ck-in").onkeydown = (e) => { if (e.key === "Enter") submit($("#ck-in").value); };
      }
      $("#ck-no").onclick = () => finish(false, true);
    };
    const submit = (v) => {
      const got = M.answer(v, q.noPrefix);
      if (isNaN(got)) { $("#ck-fb").innerHTML = `<p class="warn">Type a number or a sum.</p>`; return; }
      const ok = q.abs != null ? Math.abs(got - q.a) <= q.abs || M.close(got, q.a, q.tol) : M.close(got, q.a, q.tol);
      finish(ok, false);
    };
    const mark = (ok, btn) => { if (btn) btn.classList.add(ok ? "right" : "wrong"); if (q.choices && !ok) $$(".opt", root)[q.a].classList.add("right"); finish(ok, false); };
    let answered = false;
    const finish = (ok, skipped) => {
      if (answered) return;
      answered = true;
      $$("button, input", root).forEach((el) => { el.disabled = true; });
      const ans = q.choices ? q.choices[q.a] : `${M.round(q.a, 4)} ${q.u || ""}`;
      $("#ck-fb").innerHTML = `<p class="${ok ? "ok" : "warn"}">${ok ? "✔ You had it without the example." : skipped ? `The answer is <b>${esc(ans)}</b>.` : `✘ Not this time. The answer is <b>${esc(ans)}</b>.`}</p>
        <div class="work"><b>Worked answer</b><div>${q.work || ""}</div></div>
        <div class="row"><button class="btn" id="ck-again">Another question</button><a class="btn ghost" href="#check">Back to the check</a></div>`;
      const checks = EB.get("checks", { redo: [] });
      checks.redo = (checks.redo || []).concat([{ id: lesson.id, title: lesson.title, ok, at: today() }]).slice(-40);
      EB.set("checks", checks);
      if (ok) EB.addXP(5, "Redo without the example");
      else scheduleMiss(lesson.id);
      $("#ck-again").onclick = () => { answered = false; draw(); };
    };
    draw();
  }

  function render() {
    const parts = location.hash.slice(1).split("/");
    if (parts[1] === "redo") return redo(parts[2]);
    if (parts[1] === "code") return codeReview();
    if (parts[1] === "drill") return codeDrill();
    home();
  }
  EB.onShow("check", render);
});
