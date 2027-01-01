// The maths track screen (#maths), the module runner, practice with estimate-first,
// the daily drill, the mistake journal, your personal formula sheet, the reference panel
// (📐, one tap from any screen) and the quick Bench (🔧, one tap from any screen).
(function () {
  const { $, $$, esc } = EB;
  const D = EB.MATHS, M = EB.M;
  const today = () => new Date().toISOString().slice(0, 10);
  const state = () => EB.get("maths", {});
  const modState = (id) => state()[id] || { i: 0, v: {} };
  function saveMod(id, patch) { const s = state(); s[id] = Object.assign({ i: 0, v: {} }, s[id], patch); EB.set("maths", s); }
  const isDone = (id) => !!(state()[id] && state()[id].done);
  EB.mathsDone = isDone;
  EB.mathsUnlocked = (id) => unlocked(id);
  const idx = (id) => D.MODULES.findIndex((m) => m.id === id);
  // Degree units (degree-data.js) use this same runner, each with its own list of neighbours.
  const degree = () => (EB.DEGREE ? EB.DEGREE.UNITS : []);
  const listOf = (m) => m.list || D.MODULES;
  // A module opens when the one before it is done (or the guide has reached it).
  function unlocked(id) {
    const i = idx(id);
    if (i <= 0) return true;
    if (isDone(D.MODULES[i - 1].id) || modState(id).i > 0 || isDone(id)) return true;
    return !!(EB.get("skipped", {})["m/" + D.MODULES[i - 1].id]);
  }

  // ---------- Questions ----------
  // Renders one question into el. done(ok, info) is called when it's answered.
  // mode "learn": keep trying until right (working offered after two misses). "test": one go.
  function slip(got, want) { return [1e3, 1e-3, 1e6, 1e-6].find((k) => M.close(got * k, want, 0.02)); }
  function estNote(est, want) {
    if (!isFinite(est) || !want) return "";
    const r = Math.abs(est / want);
    const f = r >= 1 ? r : 1 / r;
    return f <= 2 ? `<span class="ok">🎯 Good estimate: within 2× of the answer.</span>` : f <= 10 ? `<span class="warn">Estimate in the right range (within 10×). Round harder, then check your prefixes.</span>` : `<span class="eq-no">Your estimate was over 10× out. That's usually a prefix slip: redo it in base units.</span>`;
  }
  function question(host, q, mode, done) {
    // A fresh box each time, so listeners from an earlier question never fire again.
    host.innerHTML = ""; const el = document.createElement("div"); host.appendChild(el);
    el.mq = q; // lets the browser tests read the question
    let tries = 0, est = null, finished = false;
    const needEst = q.est && q.kind === "calc";
    const unitTxt = q.kind === "plain" ? q.unit : q.unit ? `in ${q.unit}, or with a prefix like m${q.unit} or k${q.unit}` : "";
    el.innerHTML = `<div class="mq"><div class="mq-q">${q.q}</div>
      ${q.kind === "choice" ? `<div class="opts">${q.options.map((o, i) => `<button type="button" class="btn ghost opt" data-o="${i}">${esc(o)}</button>`).join("")}</div>` : `
      ${needEst ? `<div class="row mq-est"><label>Estimate first (rough, in your head): <input class="mq-ein" inputmode="decimal" autocomplete="off" placeholder="e.g. 70 or 10m"></label><button type="button" class="btn small" data-q="est">Lock estimate</button></div>` : ""}
      <div class="row mq-ans"${needEst ? " hidden" : ""}><input class="mq-in" autocomplete="off" spellcheck="false" placeholder="${esc(q.kind === "plain" ? "just the number" : "e.g. 14.7 mA, 4k7, (3-2)/15m")}"><span class="hint">${esc(unitTxt)}</span><button type="button" class="btn" data-q="go">Check</button></div>`}
      <div class="mq-out" aria-live="polite"></div></div>`;
    const out = $(".mq-out", el), inp = $(".mq-in", el);
    const finish = (ok, given) => {
      finished = true;
      $$("button[data-q], .opt", el).forEach((b) => { if (b.dataset.q !== "work") b.disabled = true; });
      if (!ok) miss(q, given);
      done(ok, { given });
    };
    const working = () => q.working ? `<div class="tip working">${q.working}</div>` : q.why ? `<div class="tip working">${q.why}</div>` : "";
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b || finished && b.dataset.q !== "work") return;
      if (b.dataset.o != null) {
        const ok = +b.dataset.o === q.answer;
        b.classList.add(ok ? "right" : "wrong");
        if (ok || mode === "test") { if (!ok) $$(".opt", el)[q.answer].classList.add("right"); out.innerHTML = `<p class="${ok ? "ok" : "bad"}">${ok ? "✅ Right." : "Not quite."}</p>${working()}`; finish(ok, q.options[+b.dataset.o]); }
        else { tries++; b.disabled = true; out.innerHTML = `<p class="bad">Not that one. Try again.</p>`; }
        return;
      }
      if (b.dataset.q === "est") {
        const v = M.answer($(".mq-ein", el).value);
        if (!isFinite(v)) { out.innerHTML = `<p class="hint">Type a rough number first. It doesn't need to be close.</p>`; return; }
        est = v; $(".mq-ein", el).disabled = true; b.disabled = true; $(".mq-ans", el).hidden = false; inp.focus(); out.innerHTML = ""; return;
      }
      if (b.dataset.q === "work") { b.insertAdjacentHTML("afterend", working()); b.remove(); return; }
      if (b.dataset.q === "go") check();
    });
    if (inp) inp.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
    const ein = $(".mq-ein", el); if (ein) ein.addEventListener("keydown", (e) => { if (e.key === "Enter") $('[data-q="est"]', el).click(); });
    function check() {
      if (finished) return;
      const raw = inp.value.trim(); if (!raw) return;
      const got = M.answer(raw, q.kind === "plain");
      if (!isFinite(got)) { out.innerHTML = `<p class="hint">I couldn't read that. Try a number like 66.7, 14.7 mA or 4k7.</p>`; return; }
      const ok = q.exact ? got === q.a : M.close(got, q.a, q.tol || 0.02);
      const e1 = needEst ? `<p>${estNote(est, q.a)}</p>` : "";
      if (ok) { out.innerHTML = `<p class="ok">✅ ${esc(raw)} is right.</p>${e1}${mode === "test" ? working() : ""}`; finish(true, raw); return; }
      tries++;
      let why = "";
      const s = slip(got, q.a);
      if (s && q.kind !== "plain" && !/[a-zA-Zµ]/.test(raw.replace(/e[-+]?\d/i, ""))) why = `Did you mean ${esc(raw)} with a prefix? Type it like <code>${esc(raw)}m</code> or <code>${esc(raw)} m${esc(q.unit || "")}</code>, or convert it back to base units.`;
      else if (s) why = "Out by a factor of 1,000 or more: that's a prefix slip. Go back to base units and redo it.";
      if (mode === "test") { out.innerHTML = `<p class="bad">Not quite: the answer is ${esc(q.kind === "plain" ? (q.exact ? q.a : M.round(q.a, 3)) + " " + q.unit : M.eng(q.a, q.unit))}.</p>${why ? `<p class="hint">${why}</p>` : ""}${e1}${working()}`; finish(false, raw); return; }
      out.innerHTML = `<p class="bad">Not yet.</p>${why ? `<p class="hint">${why}</p>` : ""}${tries >= 2 ? `<button type="button" class="btn small ghost" data-q="work">Show the working</button>` : `<p class="hint">Check your units, then try again.</p>`}`;
      if (tries === 2) miss(q, raw);
    }
  }
  // Mistake journal: what you got wrong and what kind of slip it was.
  function miss(q, given) {
    const j = EB.get("mjournal", []);
    const got = M.answer(given || "", q.kind === "plain");
    const tag = q.kind === "choice" ? "idea" : slip(got, q.a) ? "prefix slip" : "method";
    j.unshift({ at: today(), m: q.mod || "", q: String(q.q).replace(/<[^>]+>/g, "").slice(0, 160), given: String(given || "").slice(0, 40), want: q.kind === "choice" ? q.options[q.answer] : q.kind === "plain" ? `${q.exact ? q.a : M.round(q.a, 3)} ${q.unit}` : M.eng(q.a, q.unit), tag });
    EB.set("mjournal", j.slice(0, 80));
    const w = EB.get("mweak", {}); if (q.mod) { w[q.mod] = (w[q.mod] || 0) + 1; EB.set("mweak", w); }
  }

  // ---------- Steps ----------
  // Each step render returns nothing and calls ok() once the learner has done it.
  function renderStep(el, mod, st, k, ok) {
    const s = modState(mod.id);
    const head = (t) => t ? `<h2>${esc(t)}</h2>` : "";
    if (st.t === "card") {
      el.innerHTML = `<div class="card mcard">${head(st.title)}${st.html}${st.diagram ? `<div class="m-diag"></div>` : ""}
        ${st.how ? `<details class="how"><summary>🔎 How would you know?</summary><p>${esc(st.how)}</p></details>` : ""}${st.q ? `<div class="m-q"></div>` : ""}</div>`;
      if (st.diagram) EB.BB.mount($(".m-diag", el), st.diagram);
      if (st.q) question($(".m-q", el), Object.assign({ mod: mod.id }, st.q), "learn", (good) => good && ok()); else ok();
    } else if (st.t === "worked") {
      el.innerHTML = `<div class="card">${head(st.title)}<ol class="worked">${st.lines.map(([l, src], i) => `<li${i ? "" : ' class="given"'}>${l}${src ? ` <span class="src">${esc(src)}</span>` : ""}</li>`).join("")}</ol></div>`;
      ok();
    } else if (st.t === "build") {
      el.innerHTML = `<div class="card">${head(st.title)}<p class="hint">Drag the tiles into the equation (or tap them), or switch to typing. The strip under it shows the number and the unit as you build.</p><div class="m-eq"></div></div>`;
      EB.EQ.mount($(".m-eq", el), st.spec, () => { EB.bump("eqBuilt"); ok(); });
    } else if (st.t === "rearrange") {
      el.innerHTML = `<div class="card">${head(st.title)}<div class="m-eq"></div></div>`;
      EB.EQ.rearrange($(".m-eq", el), st.spec, () => ok());
    } else if (st.t === "diagram") {
      el.innerHTML = `<div class="card">${st.title ? head(st.title) : ""}<div class="m-diag"></div></div>`;
      EB.BB.mount($(".m-diag", el), st.id); ok();
    } else if (st.t === "ask") {
      el.innerHTML = `<div class="card"><div class="m-q"></div></div>`;
      const q = Object.assign({ mod: mod.id }, typeof st.q === "function" ? st.q(s.v) : st.q);
      question($(".m-q", el), q, "learn", (good) => good && ok());
    } else if (st.t === "measure") {
      const have = s.v[st.id];
      el.innerHTML = `<div class="card"><h2>📏 Measure</h2><p>${esc(st.ask)}</p><div class="row"><input class="ms-in" inputmode="decimal" autocomplete="off" value="${have != null ? esc(have) : ""}" placeholder="reading"><span>${esc(st.unit)}</span><button type="button" class="btn" data-ms>Save reading</button></div><p class="ms-out hint">Type what the meter shows, in ${esc(st.unit)}. No simulator to hand? Open the 🔧 Bench at the top.</p></div>`;
      const go = () => {
        const v = M.answer($(".ms-in", el).value, true);
        if (!isFinite(v)) return;
        if (v < st.min || v > st.max) { $(".ms-out", el).innerHTML = `<span class="warn">${v} ${esc(st.unit)} is outside what this circuit can give (${st.min} to ${st.max} ${esc(st.unit)}). Check the meter mode and where the probes are.</span>`; return; }
        const m = modState(mod.id); m.v[st.id] = v; saveMod(mod.id, { v: m.v });
        $(".ms-out", el).innerHTML = `<span class="ok">Saved: ${v} ${esc(st.unit)}.</span>`; ok();
      };
      $("[data-ms]", el).onclick = go; $(".ms-in", el).onkeydown = (e) => { if (e.key === "Enter") go(); };
      if (have != null) ok();
    } else if (st.t === "compare") {
      const p = st.pred(s.v), m = st.meas(s.v);
      const diff = p ? Math.abs(m - p) / Math.abs(p) * 100 : 0;
      el.innerHTML = `<div class="card"><h2>⚖️ Prediction against reading</h2><table class="mini"><tr><td>Predicted ${esc(st.label)}</td><td class="sb-mono">${M.round(p, 3)} ${esc(st.unit)}</td></tr><tr><td>Measured</td><td class="sb-mono">${M.round(m, 3)} ${esc(st.unit)}</td></tr>${st.recalc ? `<tr><td>Predicted again with your measured figures</td><td class="sb-mono">${M.round(st.recalc(s.v), 3)} ${esc(st.unit)}</td></tr>` : ""}<tr><td>Difference</td><td class="sb-mono">${M.round(diff, 2)}%</td></tr></table>
        <p class="${diff <= 5 ? "ok" : diff <= 15 ? "warn" : "bad"}">${diff <= 5 ? "✅ Spot on: your maths predicts the real circuit." : diff <= 15 ? "Close. Small differences come from real parts." : "That's a big gap. Check the wiring, the meter mode, and the values you used."}</p><div class="tip">${esc(st.explain)}</div></div>`;
      ok();
    } else if (st.t === "truth") truthStep(el, st, head, ok);
    else if (st.t === "bits") bitsStep(el, st, head, ok);
    else if (st.t === "cpu") cpuStep(el, st, head, ok);
    else if (st.t === "practice") practice(el, mod, ok);
  }

  // ---------- Logic steps: truth tables, bit flipping, the tiny CPU ----------
  // A truth table: tap each output cell to set 0 or 1, then check.
  // st: { ins: ["A", "B"], f: (a, b) => 0 | 1, label: "A AND B", html, why }
  function truthStep(el, st, head, ok) {
    const n = st.ins.length, rows = 1 << n;
    const bitsOf = (r) => st.ins.map((_, i) => (r >> (n - 1 - i)) & 1);
    const want = Array.from({ length: rows }, (_, r) => (st.f(...bitsOf(r)) ? 1 : 0));
    const got = Array(rows).fill(null);
    el.innerHTML = `<div class="card tt">${head(st.title)}${st.html || ""}<p class="hint">Tap each cell in the last column to set it to 0 or 1, then check. Work each row out from its inputs.</p>
      <table class="mini tt-t"><tr>${st.ins.map((x) => `<th>${esc(x)}</th>`).join("")}<th>${esc(st.label)}</th></tr>${want.map((_, r) => `<tr>${bitsOf(r).map((b) => `<td class="sb-mono">${b}</td>`).join("")}<td><button type="button" class="btn small ghost tt-o" data-r="${r}" aria-label="Output for row ${r + 1}">?</button></td></tr>`).join("")}</table>
      <div class="row"><button type="button" class="btn" data-tt="check">Check the table</button></div><div class="tt-out"></div></div>`;
    const box = el.firstElementChild; box.tt = want;
    box.addEventListener("click", (e) => {
      const b = e.target.closest(".tt-o");
      if (b) { const r = +b.dataset.r; got[r] = got[r] === 0 ? 1 : 0; b.textContent = got[r]; b.classList.remove("bad"); return; }
      if (!e.target.closest("[data-tt=check]")) return;
      if (got.some((g) => g == null)) { $(".tt-out", box).innerHTML = `<p class="warn">Fill in every row first.</p>`; return; }
      const wrong = want.map((w, r) => (w !== got[r] ? r : -1)).filter((r) => r >= 0);
      $$(".tt-o", box).forEach((x) => x.classList.toggle("bad", wrong.includes(+x.dataset.r)));
      if (wrong.length) { $(".tt-out", box).innerHTML = `<p class="bad">${wrong.length} row${wrong.length > 1 ? "s" : ""} not right yet (marked). Read that row's inputs again and apply the rule.</p>`; return; }
      $(".tt-out", box).innerHTML = `<p class="ok">✅ All ${rows} rows right.</p>${st.why ? `<div class="tip">${st.why}</div>` : ""}`;
      ok();
    });
  }
  // A row of bits to switch on and off until the number is right.
  // st: { n: 8, target, ask, why }
  function bitsStep(el, st, head, ok) {
    const n = st.n || 8; let v = 0, passed = false;
    el.innerHTML = `<div class="card bt">${head(st.title)}${st.html || ""}<p>${st.ask}</p><div class="bt-row">${Array.from({ length: n }, (_, i) => n - 1 - i).map((b) => `<button type="button" class="bit" data-b="${b}"><small>${1 << b}</small><b>0</b></button>`).join("")}</div>
      <p class="sb-mono bt-live"></p><div class="bt-out"></div></div>`;
    const box = el.firstElementChild; box.bitsTarget = st.target;
    const live = () => {
      $(".bt-live", box).textContent = `binary ${v.toString(2).padStart(n, "0").replace(/(.{4})(?=.)/g, "$1 ")} = ${v} = 0x${v.toString(16).toUpperCase().padStart(Math.ceil(n / 4), "0")}`;
      if (v === st.target && !passed) { passed = true; $(".bt-out", box).innerHTML = `<p class="ok">✅ That's it.</p>${st.why ? `<div class="tip">${st.why}</div>` : ""}`; ok(); }
    };
    box.addEventListener("click", (e) => { const b = e.target.closest(".bit"); if (!b) return; v ^= 1 << +b.dataset.b; b.classList.toggle("on"); $("b", b).textContent = (v >> +b.dataset.b) & 1; live(); });
    live();
  }
  // The tiny CPU: 16 bytes of memory, an 8-bit accumulator, a zero and a carry flag.
  // A byte is the opcode (top 4 bits) and an address or value (bottom 4 bits).
  const { make: cpuNew, step: cpuStep1, NOARG } = EB.tinyCPU;
  function cpuStep(el, st, head, ok) {
    let c = cpuNew(st.prog), passed = false;
    el.innerHTML = `<div class="card cpu">${head(st.title)}${st.html || ""}<div class="cpu-grid"><table class="mini cpu-mem"></table><div><p class="sb-mono cpu-reg"></p><div class="row"><button type="button" class="btn" data-cpu="step">Step ▶</button><button type="button" class="btn ghost" data-cpu="run">Run to the end ⏩</button><button type="button" class="btn small ghost" data-cpu="reset">↺ Reset</button></div><ol class="cpu-log"></ol></div></div><div class="cpu-out"></div></div>`;
    const box = el.firstElementChild;
    const draw = () => {
      $(".cpu-mem", box).innerHTML = `<tr><th>Addr</th><th>Byte</th><th>Means</th></tr>${c.mem.map((b, i) => { const p = st.prog[i]; return `<tr class="${i === c.pc && !c.halt ? "pc" : ""}"><td class="sb-mono">${i}</td><td class="sb-mono">${b.toString(2).padStart(8, "0").replace(/(.{4})/, "$1 ")}</td><td>${Array.isArray(p) ? esc(p[0] + (NOARG.includes(p[0]) ? "" : " " + p[1])) : p == null ? "" : `data ${b}`}</td></tr>`; }).join("")}`;
      $(".cpu-reg", box).textContent = `PC ${c.pc} · A ${c.a} (${c.a.toString(2).padStart(8, "0")}) · Z ${c.z ? 1 : 0} C ${c.c ? 1 : 0} · OUT ${c.out.length ? c.out.join(", ") : "–"}${c.halt ? " · HALTED" : ""}`;
      $(".cpu-log", box).innerHTML = c.log.slice(0, 6).map((x) => `<li>${esc(x)}</li>`).join("");
      if (c.halt && !passed) { passed = true; $(".cpu-out", box).innerHTML = `<p class="ok">✅ Halted after ${c.steps} instructions. Output: <b>${c.out.join(", ") || "nothing"}</b>.</p>${st.why ? `<div class="tip">${st.why}</div>` : ""}`; ok(); }
    };
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-cpu]"); if (!b) return;
      if (b.dataset.cpu === "step") cpuStep1(c);
      if (b.dataset.cpu === "run") while (!c.halt) cpuStep1(c);
      if (b.dataset.cpu === "reset") c = cpuNew(st.prog);
      draw();
    });
    draw();
  }

  EB.mathsLogicStep = { truth: truthStep, bits: bitsStep, cpu: cpuStep };

  // ---------- Practice: 10 questions, 8 to pass, 2 from earlier modules ----------
  function practice(el, mod, ok) {
    const earlier = listOf(mod).slice(0, listOf(mod).indexOf(mod)).filter((m) => m && m.gens.length);
    const qs = [];
    for (let i = 0; i < 10; i++) {
      const from = (i === 4 || i === 8) && earlier.length ? M.pick(earlier) : mod;
      qs.push(Object.assign({ mod: from.id, from: from.id !== mod.id ? from.code : "" }, M.pick(from.gens)()));
    }
    let n = 0, right = 0;
    el.innerHTML = `<div class="card"><h2>🎲 Practice and mixed test</h2><p class="hint">10 questions with new numbers every time. 8 right to pass. Two come from earlier modules, so old skills stay sharp. One go each: the working shows after you answer.</p>
      <p class="pr-n sb-mono"></p><div class="pr-q"></div><div class="row"><button type="button" class="btn" data-pr="next" hidden>Next question →</button></div></div>`;
    const next = $("[data-pr=next]", el);
    function show() {
      $(".pr-n", el).textContent = `Question ${n + 1} of 10 · ${right} right`;
      const q = qs[n];
      if (q.from) q.q = `<span class="hint">From ${esc(q.from)}</span><br>` + q.q;
      question($(".pr-q", el), q, "test", (good) => {
        if (good) right++;
        $(".pr-n", el).textContent = `Question ${n + 1} of 10 · ${right} right`;
        next.hidden = false; next.textContent = n < 9 ? "Next question →" : "See your score";
      });
    }
    next.onclick = () => {
      next.hidden = true; n++;
      if (n < 10) return show();
      const pass = right >= 8;
      if (right === 10) EB.bump("perfectMix");
      $(".pr-q", el).innerHTML = `<div class="card done-card"><h3>${right} / 10 ${pass ? "✅ Passed" : ""}</h3><p>${pass ? "That's the module's practice done." : "You need 8. Misses are saved in your mistake journal. Have a look, then try a fresh set."}</p>${pass ? "" : `<button type="button" class="btn" data-pr="again">↺ New set of 10</button> <a class="btn ghost" href="#maths/journal">📓 Mistake journal</a>`}</div>`;
      $(".pr-n", el).textContent = "";
      const ag = $("[data-pr=again]", el); if (ag) ag.onclick = () => practice(el, mod, ok);
      if (pass) { saveMod(mod.id, { prac: right }); ok(); }
    };
    show();
  }

  // ---------- The module runner ----------
  // Steps run one at a time. You can look back at earlier ones; later ones open as you go.
  function runner(root, mod, opts) {
    opts = opts || {};
    let view = Math.min(modState(mod.id).i, mod.steps.length - 1);
    function finishModule() {
      if (isDone(mod.id)) return;
      saveMod(mod.id, { done: today() });
      EB.addXP(mod.demo ? 60 : 40, `${mod.code} ${mod.title}`);
      EB.bump(mod.track ? "degUnits" : "mathsDone");
      if (opts.onDone) opts.onDone();
    }
    function draw() {
      const s = modState(mod.id), N = mod.steps.length, at = s.i, done = isDone(mod.id);
      const st = mod.steps[view];
      root.innerHTML = `<div class="m-head"><span class="m-code">${esc(mod.code)}</span><div><h1>${mod.icon} ${esc(mod.title)}</h1><p class="lead">${esc(mod.summary)}</p></div></div>
        <div class="m-prog">${EB.meter(done ? N : at, N, { segments: Math.min(24, N) })}<span class="sb-mono">${done ? "Done" : `Step ${view + 1} of ${N}`}</span></div>
        <div class="m-step"></div>
        <div class="row m-nav"><button type="button" class="btn small ghost" data-nav="back"${view ? "" : " disabled"}>← Back</button><span class="m-spacer"></span><button type="button" class="btn" data-nav="next" disabled>${view === N - 1 ? (done ? "✅ Module done" : "Finish module ✅") : "Next →"}</button></div>`;
      const nextB = $("[data-nav=next]", root);
      const ok = () => {
        nextB.disabled = false;
        if (view >= modState(mod.id).i) saveMod(mod.id, { i: Math.max(modState(mod.id).i, view + (view < N - 1 ? 1 : 0)) });
      };
      renderStep($(".m-step", root), mod, st, view, ok);
      if ((view < at || done) && !(st.t === "practice" && !s.prac && !done)) nextB.disabled = false;
      if (view === N - 1 && done) nextB.disabled = true;
      $("[data-nav=back]", root).onclick = () => { view = Math.max(0, view - 1); draw(); scrollTop(); };
      nextB.onclick = () => {
        if (view === N - 1) { finishModule(); draw(); doneCard(); return; }
        view++; draw(); scrollTop();
      };
      if (done && view === N - 1) doneCard();
    }
    function doneCard() {
      const nx = listOf(mod)[listOf(mod).indexOf(mod) + 1];
      $(".m-step", root).insertAdjacentHTML("afterend", `<div class="card done-card"><h3>✅ ${esc(mod.code)} done</h3>${mod.formulas.length ? `<p>Added to your formula sheet: ${mod.formulas.map((f) => `<code>${esc(f.f.split(" · ")[0])}</code>`).join(", ")}.</p>` : ""}
        <div class="row">${opts.guide ? "" : nx ? `<a class="btn" href="${mod.home || "#maths/"}${nx.id}">Next: ${esc(nx.code)} ${esc(nx.title)} →</a>` : ""}<a class="btn ghost" href="#maths/sheet">📐 My formula sheet</a><a class="btn ghost" href="${mod.back || "#maths"}">${esc(mod.backName || "Maths track")}</a></div></div>`);
    }
    const scrollTop = () => { const t = root.getBoundingClientRect().top + window.scrollY - 70; if (window.scrollY > t) window.scrollTo(0, t); };
    draw();
  }
  EB.mathsRunner = runner;

  // ---------- Daily drill ----------
  function drill(root) {
    const open = D.MODULES.concat(degree()).filter((m) => m.gens.length && (isDone(m.id) || modState(m.id).i > 0));
    const pool = open.length ? open : [D.MODULES[0]];
    const weak = EB.get("mweak", {});
    const weighted = pool.flatMap((m) => Array(1 + Math.min(4, weak[m.id] || 0)).fill(m));
    const qs = Array.from({ length: 5 }, () => { const m = M.pick(weighted); return Object.assign({ mod: m.id }, M.pick(m.gens)(), { pre: `<span class="hint">${esc(m.code)} ${esc(m.title)}</span><br>` }); });
    qs.forEach((q) => { q.q = q.pre + q.q; });
    const dd = EB.get("mdrill", {});
    root.innerHTML = `<a class="btn small ghost" href="#maths">← Maths track</a><h1>⏱️ Daily drill</h1><p class="lead">Five mixed questions from the modules you've started, weighted towards what you've got wrong before. About 5 minutes.</p>
      ${dd[today()] != null ? `<p class="hint">Done today: ${dd[today()]}/5. Another round still counts for practice.</p>` : ""}<p class="sb-mono dr-n"></p><div class="card dr-q"></div><div class="row"><button type="button" class="btn" id="dr-next" hidden>Next →</button></div>`;
    let n = 0, right = 0;
    const show = () => { $(".dr-n", root).textContent = `${n + 1} / 5 · ${right} right`; question($(".dr-q", root), qs[n], "test", (good) => { if (good) { right++; const w = EB.get("mweak", {}); if (w[qs[n].mod]) { w[qs[n].mod]--; EB.set("mweak", w); } } $("#dr-next").hidden = false; }); };
    $("#dr-next").onclick = () => {
      $("#dr-next").hidden = true; n++;
      if (n < 5) return show();
      const d = EB.get("mdrill", {}); const first = d[today()] == null; d[today()] = Math.max(right, d[today()] || 0); EB.set("mdrill", d);
      if (first) EB.addXP(20, "Daily drill");
      $(".dr-n", root).textContent = "";
      $(".dr-q", root).innerHTML = `<h3>${right} / 5</h3><p>${right === 5 ? "Perfect." : "Misses went into your mistake journal and the drill will lean on them tomorrow."}</p><p>Streak: <b>${drillStreak()} day${drillStreak() === 1 ? "" : "s"}</b>.</p><div class="row"><a class="btn" href="#maths">Back to the track</a><a class="btn ghost" href="#maths/journal">📓 Journal</a></div>`;
    };
    show();
  }
  function drillStreak() { const d = EB.get("mdrill", {}); let n = 0; const t = new Date(); while (d[t.toISOString().slice(0, 10)] != null) { n++; t.setDate(t.getDate() - 1); } return n; }

  // ---------- Formula sheet ----------
  function sheetHtml(compact) {
    const mods = D.MODULES.filter((m) => m.formulas.length);
    const got = mods.concat(degree().filter((m) => m.formulas.length)).filter((m) => isDone(m.id));
    const locked = mods.filter((m) => !isDone(m.id));
    return `${got.length ? got.map((m) => m.formulas.map((f) => `<div class="fs-row"><b>${esc(f.f)}</b><span>${esc(f.says)}</span><small>${esc(m.track ? `${m.module.title}, ${m.code}` : m.code)} · e.g. ${esc(f.ex)}</small></div>`).join("")).join("") : `<p class="hint">Your sheet fills in as you finish each maths module. Start with <a href="#maths/m0">M0 Units and prefixes</a>.</p>`}
      ${locked.length && !compact ? `<p class="hint fs-locked">🔒 Still to unlock: ${locked.map((m) => `${esc(m.code)} ${esc(m.title)}`).join(" · ")}</p>` : ""}`;
  }

  // ---------- Mistake journal ----------
  function journal(root) {
    const j = EB.get("mjournal", []);
    const tags = j.reduce((a, x) => { a[x.tag] = (a[x.tag] || 0) + 1; return a; }, {});
    root.innerHTML = `<a class="btn small ghost" href="#maths">← Maths track</a><h1>📓 Mistake journal</h1><p class="lead">Every miss, with the kind of slip it was. Patterns show you what to drill.</p>
      ${j.length ? `<p>${Object.entries(tags).map(([t, n]) => `<span class="chip">${esc(t)}: ${n}</span>`).join(" ")}</p>${tags["prefix slip"] >= 3 ? `<div class="tip">Several prefix slips. Go back to base units before every sum for a while: <a href="#maths/m0">M0</a>.</div>` : ""}
      <div class="card"><table class="mini mj">${j.map((x) => `<tr><td><small>${esc(x.at)} · ${esc((D.byId[x.m] || {}).code || (EB.DEGREE && EB.DEGREE.byId[x.m] ? "Degree: " + EB.DEGREE.byId[x.m].title : ""))}</small><br>${esc(x.q)}</td><td>You: <b>${esc(x.given)}</b><br>Answer: <b>${esc(x.want)}</b><br><span class="chip">${esc(x.tag)}</span></td></tr>`).join("")}</table></div>
      <button type="button" class="btn small ghost" id="mj-clear">Clear the journal</button>` : `<p class="hint">Nothing yet. Misses from practice and the daily drill land here.</p>`}`;
    const c = $("#mj-clear"); if (c) c.onclick = () => { EB.set("mjournal", []); journal(root); };
  }

  // ---------- The track home ----------
  function home(root) {
    const dd = EB.get("mdrill", {})[today()];
    root.innerHTML = `<h1>🧮 Maths and logic track</h1>
      <p class="lead">The maths behind every circuit, one module at a time. Each one runs the same loop: one idea, a worked example, build the equation, practice with fresh numbers, then predict, build and measure.</p>
      <a class="card nextstep" href="#maths/drill"><small>${dd != null ? `Done today: ${dd}/5 · streak ${drillStreak()}` : "5 minutes, every day"}</small><b>⏱️ Daily drill</b><span class="hint">Mixed questions, weighted to what you've missed.</span></a>
      <div class="row"><a class="btn small ghost" href="#maths/sheet">📐 My formula sheet</a><a class="btn small ghost" href="#maths/diagrams">🔌 Circuit diagrams</a><a class="btn small ghost" href="#maths/journal">📓 Mistake journal</a><button type="button" class="btn small ghost" id="mt-bench">🔧 Bench</button></div>
      ${D.MODULES.map((m, i) => {
        const h = i === 0 ? "<h2>Maths</h2>" : m.logic && !D.MODULES[i - 1].logic ? "<h2>Logic, up to a tiny CPU</h2>" : "";
        const s = modState(m.id), done = isDone(m.id), open = unlocked(m.id);
        return `${h}<${open ? `a href="#maths/${m.id}"` : "div"} class="card mrow${done ? " done" : ""}${open ? "" : " locked"}"><span class="m-code">${esc(m.code)}</span><div><b>${m.icon} ${esc(m.title)}</b><br><span class="hint">${esc(m.summary)}</span></div><span class="m-st">${done ? "✅" : !open ? "🔒" : s.i ? `${s.i}/${m.steps.length}` : "Start"}</span></${open ? "a" : "div"}>`;
      }).join("")}
      ${D.COMING.length ? "<h2>Coming next</h2>" : ""}
      ${D.COMING.map(([c, t, s]) => `<div class="card mrow locked"><span class="m-code">${esc(c)}</span><div><b>${esc(t)}</b><br><span class="hint">${esc(s)}</span></div><span class="m-st">Soon</span></div>`).join("")}`;
    $("#mt-bench").onclick = () => EB.quickBench();
  }

  // ---------- Reference panel (📐 in the header) ----------
  let refEl = null;
  function refPanel(tab) {
    if (!refEl) {
      refEl = document.createElement("aside");
      refEl.id = "refp"; refEl.hidden = true; refEl.setAttribute("aria-label", "Reference");
      document.body.appendChild(refEl);
      refEl.addEventListener("click", (e) => {
        const b = e.target.closest("[data-rt]"); if (b) { refPanel(b.dataset.rt); return; }
        if (e.target.closest("#refp-x")) { refEl.hidden = true; document.body.classList.remove("ref-open"); }
        const d = e.target.closest("[data-rd]"); if (d) EB.BB.mount($("#refp-diag", refEl), d.dataset.rd, { flow: true });
        if (e.target.closest("#refp-all")) { refEl.hidden = true; document.body.classList.remove("ref-open"); EB.Board && EB.Board.open("ref"); }
        if (e.target.closest("a[href^='#']")) { refEl.hidden = true; document.body.classList.remove("ref-open"); }
      });
      refEl.addEventListener("keydown", (e) => { if (e.key === "Escape") { refEl.hidden = true; document.body.classList.remove("ref-open"); } });
    }
    tab = tab || refPanel.last || "sheet"; refPanel.last = tab;
    const T = [["sheet", "📐 My sheet"], ["prefix", "📏 Prefixes"], ["vf", "💡 LED Vf"], ["circuits", "🔌 Circuits"], ["calc", "🧮 Calc"]];
    let body = "";
    if (tab === "sheet") body = `${sheetHtml(true)}<div class="row"><a class="btn small ghost" href="#maths/sheet">Full sheet and print</a><button type="button" class="btn small ghost" id="refp-all">All formulas</button></div>`;
    if (tab === "prefix") body = `<div class="ladder small">${[["G", "× 10⁹"], ["M", "× 10⁶"], ["k", "× 10³"], ["base", "× 1"], ["m", "÷ 10³"], ["µ", "÷ 10⁶"], ["n", "÷ 10⁹"], ["p", "÷ 10¹²"]].map(([s, x]) => `<div class="rung${s === "base" ? " base" : ""}"><b>${s}</b><small>${x}</small></div>`).join("")}</div>
      <p><b>Safe method:</b> base units → sum → friendly prefix.</p><table class="mini"><tr><td>V ÷ kΩ</td><td>mA</td></tr><tr><td>mA × kΩ</td><td>V</td></tr><tr><td>V ÷ mA</td><td>kΩ</td></tr><tr><td>V × mA</td><td>mW</td></tr><tr><td>kΩ × µF</td><td>ms</td></tr></table>`;
    if (tab === "vf") body = `<p>Best first: <b>datasheet</b> (V<sub>F</sub> typ) → <b>meter diode mode</b> (reads a little low) → <b>measure it lit</b> → colour table.</p><table class="mini"><tr><th>Colour</th><th>Vf</th></tr><tr><td>Infrared</td><td>1.2–1.5 V</td></tr><tr><td>Red</td><td>1.8–2.2 V</td></tr><tr><td>Orange, yellow</td><td>2.0–2.2 V</td></tr><tr><td>Green (modern)</td><td>2.8–3.4 V</td></tr><tr><td>Blue, white, UV</td><td>2.8–3.4 V</td></tr></table><p><b>R = (Vs − Vf) ÷ I</b>, then the next standard value up.</p>`;
    if (tab === "circuits") body = `<div class="row">${Object.entries(EB.BB.D).map(([id, d]) => `<button type="button" class="btn small ghost" data-rd="${id}">${esc(d.title.split(":")[0])}</button>`).join("")}</div><div id="refp-diag"></div>`;
    if (tab === "calc") body = `<p class="hint">Prefixes work: <code>(3-2)/15m</code>, <code>9/4k7</code>, <code>1/(1/1k+1/470)</code>.</p><div class="row"><input id="refp-in" autocomplete="off" placeholder="type a sum"><button type="button" class="btn small" id="refp-eq">=</button></div><div id="refp-out" class="sb-mono"></div>`;
    refEl.innerHTML = `<div class="refp-top"><b>Reference</b><button type="button" class="btn small ghost" id="refp-x" aria-label="Close reference">✕</button></div><div class="seg">${T.map(([k, l]) => `<button type="button" data-rt="${k}" class="${k === tab ? "on" : ""}">${l}</button>`).join("")}</div><div class="refp-body">${body}</div>`;
    refEl.hidden = false; document.body.classList.add("ref-open");
    if (tab === "circuits") EB.BB.mount($("#refp-diag", refEl), "loop");
    if (tab === "calc") {
      const go = () => { const s = $("#refp-in").value.trim(); if (!s) return; let o; try { const v = M.calc(s); o = `${esc(s)} = <b>${M.round(v, 6)}</b>${Math.abs(v) >= 1e3 || (Math.abs(v) < 0.1 && v) ? ` (${M.eng(v, "")})` : ""}`; } catch (er) { o = `<span class="warn">${esc(er.message)}</span>`; } $("#refp-out").insertAdjacentHTML("afterbegin", `<div>${o}</div>`); };
      $("#refp-eq").onclick = go; $("#refp-in").onkeydown = (e) => { if (e.key === "Enter") go(); }; setTimeout(() => { const i = $("#refp-in"); if (i) i.focus(); }, 30);
    }
  }
  EB.refPanel = refPanel;

  // ---------- Quick bench (🔧 in the header) ----------
  // PC: opens the Bench in its own window, so the step you're on stays put.
  // Phone: opens the Bench and leaves a button to jump straight back.
  EB.quickBench = function () {
    const T = window.__TAURI__;
    if (T && T.webviewWindow && T.webviewWindow.WebviewWindow && EB.PLATFORM === "desktop") {
      try { new T.webviewWindow.WebviewWindow("bench", { url: "index.html#sandbox/pop", title: "Sparkbench bench", width: 900, height: 820 }); return; } catch (e) { /* fall back below */ }
    }
    if (EB.PLATFORM === "web" && window.innerWidth >= 1000) {
      const w = window.open(location.pathname + "#sandbox/pop", "sparkbench-bench", "popup,width=900,height=820");
      if (w) return;
    }
    const here = location.hash || "#home";
    if (!/^#sandbox/.test(here)) EB.set("benchReturn", { hash: here, title: (document.querySelector(".screen:not([hidden]) h1") || {}).textContent || "where you were" });
    location.hash = "#sandbox";
  };
  if (/^#sandbox\/pop/.test(location.hash)) document.documentElement.classList.add("benchpop");
  function benchBanner() {
    const sc = $("#s-sandbox"); if (!sc) return;
    let b = $("#bench-back");
    const r = EB.get("benchReturn", null);
    if (!/^#sandbox/.test(location.hash) || !r || document.documentElement.classList.contains("benchpop")) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement("div"); b.id = "bench-back"; b.className = "card benchback"; sc.prepend(b); }
    b.innerHTML = `<a class="btn small" href="${esc(r.hash)}">↩ Back to ${esc(String(r.title).trim().slice(0, 50))}</a><button type="button" class="btn small ghost" id="bench-forget">Stay here</button>`;
    $("#bench-forget").onclick = () => { EB.del("benchReturn"); b.remove(); };
  }
  // After the router has drawn the screen, or the Bench would wipe the banner.
  window.addEventListener("hashchange", () => { setTimeout(benchBanner, 0); if (!/^#sandbox/.test(location.hash) && EB.get("benchReturn", null) && location.hash === EB.get("benchReturn", {}).hash) EB.del("benchReturn"); });

  // ---------- Screen ----------
  if (EB.screen && document.getElementById("s-maths")) {
    EB.screen("maths", function (root) {
      function render() {
        const sub = location.hash.split("/")[1];
        if (!sub) home(root);
        else if (sub === "drill") drill(root);
        else if (sub === "journal") journal(root);
        else if (sub === "sheet") { root.innerHTML = `<a class="btn small ghost" href="#maths">← Maths track</a><h1>📐 My formula sheet</h1><p class="lead">Each law appears here when you finish its module, with an example. It prints on one A4 page.</p><div class="card fsheet">${sheetHtml()}</div><div class="row"><button type="button" class="btn" id="fs-print">🖨 Print</button><button type="button" class="btn ghost" id="fs-all">All formulas</button></div>`; $("#fs-print").onclick = () => window.print(); $("#fs-all").onclick = () => EB.Board && EB.Board.open("ref"); }
        else if (sub === "diagrams") { root.innerHTML = `<a class="btn small ghost" href="#maths">← Maths track</a><h1>🔌 Circuit diagrams</h1><p class="lead">Every circuit shape as a schematic and on a breadboard, with the current moving round. Tap any hole to see what it's joined to.</p><div id="dg"></div>`; EB.BB.gallery($("#dg", root)); }
        else if (D.byId[sub]) {
          if (!unlocked(sub)) { const prev = D.MODULES[idx(sub) - 1]; root.innerHTML = `<a class="btn small ghost" href="#maths">← Maths track</a><div class="card lock"><h2>🔒 One module at a time</h2><p>This opens when you finish <b>${esc(prev.code)} ${esc(prev.title)}</b>.</p><a class="btn" href="#maths/${prev.id}">Go to ${esc(prev.code)} →</a></div>`; return; }
          root.innerHTML = `<a class="btn small ghost" href="#maths">← Maths track</a><div id="mr"></div>`; runner($("#mr", root), D.byId[sub]);
        } else home(root);
      }
      EB.onShow("maths", render);
    });
  }
  // Header buttons.
  document.addEventListener("DOMContentLoaded", () => {
    const r = $("#hdr-ref"); if (r) r.onclick = () => (refEl && !refEl.hidden ? (refEl.hidden = true, document.body.classList.remove("ref-open")) : refPanel());
    const b = $("#hdr-bench"); if (b) b.onclick = () => EB.quickBench();
    benchBanner();
  });
  EB.mathsSheetHtml = sheetHtml;
  EB.mathsQuestion = question;
  EB.mathsState = modState;
})();
