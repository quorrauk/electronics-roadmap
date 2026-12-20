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

  // Sparkfall stores the prediction and the locked design. Re-solve that design and
  // compare, so the check page can say whether the prediction matched.
  function sparkfallPredictions() {
    const sf = EB.get("sf", {}), out = [];
    if (!EB.SF) return out;
    for (const m of EB.SF.MISSIONS) {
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
      out.push({ title: m.title, pred: p.pred, unit: m.bench.predict.u, actual, close, href: "#sparkfall/m/" + m.id });
    }
    return out;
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
    home();
  }
  EB.onShow("check", render);
});
