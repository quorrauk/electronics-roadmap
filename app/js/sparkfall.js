// Sparkfall: story mode. Juno, an inventor with no powers and a box of salvage, saves
// Brightwater one gadget at a time. Each mission runs the same loop: story, the ideas
// (guide lessons, shared progress), the spec sheet, design on a blank Bench (predict
// first, then power on), a field test, a rebuild in real software, and a debrief.
// Between the spec sheet and the Bench there is a worked calculation, so the
// sums are shown before the learner has to do them on a blank board.
EB.screen("sparkfall", function (root) {
  const { $, $$, esc } = EB;
  const SF = EB.SF, Sim = EB.Sim, M = EB.M;
  const HINT_COST = 5;
  const state = () => Object.assign({ m: {}, salvage: 20, bosses: {}, rig: [] }, EB.get("sf", {}));
  const save = (s) => EB.set("sf", s);
  const prog = (id) => state().m[id] || {};
  const setProg = (id, patch) => { const s = state(); s.m[id] = Object.assign(s.m[id] || {}, patch); save(s); return s.m[id]; };
  const done = (id) => !!prog(id).done;
  const clone = (x) => JSON.parse(JSON.stringify(x));
  let stopAnim = null;
  if (EB.SFN) Object.assign(SF.CAST, EB.SFN.CAST);

  // ---------- Progress through the story ----------
  const actOpen = (a) => !a.locked && (a.n === 0 || actDone(SF.ACTS[a.n - 1]));
  const actDone = (a) => !a.locked && a.missions.every(done) && (!a.boss || state().bosses[a.boss]);
  const missionOpen = (m) => { const a = SF.ACTS[m.act], i = a.missions.indexOf(m.id); return actOpen(a) && a.missions.slice(0, i).every(done); };
  function next() {
    for (const a of SF.ACTS) {
      if (!actOpen(a)) return null;
      const m = a.missions.find((id) => !done(id));
      if (m) return { kind: "m", m: SF.byId[m] };
      if (a.boss && !state().bosses[a.boss]) return { kind: "boss", a };
    }
    return null;
  }
  EB.sfHomeCard = () => {
    const nc = novel && novel.nextCh(), read = nc && ((state().novel || {}).ch || {})[nc.n];
    if (nc && (read || !Object.keys(state().m).length)) return `<a class="card sf-home" href="#sparkfall/ch/${nc.n}"><small>⚡ Sparkfall · the novel</small><b>${read ? "Keep reading: " : ""}Chapter ${nc.n}: ${esc(nc.title)}</b><span class="hint">A story where your circuits, sums and code save a city.</span><span class="btn">${read ? "Continue →" : "Start reading →"}</span></a>`;
    const n = next(), started = Object.keys(state().m).length > 0;
    const what = n ? (n.kind === "m" ? `${n.m.icon} ${esc(n.m.title)}` : `👾 Boss: Act ${n.a.n}`) : "More acts are on the way";
    return `<a class="card sf-home" href="#sparkfall"><small>⚡ Sparkfall · story mode</small><b>${started ? "Next mission: " + what : "Become Wirelight: save a city with circuits"}</b><span class="hint">Design gadgets, test them, rebuild them in real software.</span><span class="btn">${started ? "Continue →" : "Play →"}</span></a>`;
  };

  // ---------- Portraits (drawn in code, original designs) ----------
  function face(who) {
    const c = SF.CAST[who] || SF.CAST.radio;
    const mark = {
      visor: `<rect x="11" y="13" width="18" height="5" rx="2.5" fill="#4fd1ff"/>`,
      chip: `<rect x="10" y="10" width="20" height="20" rx="3" fill="none" stroke="${c.fg}" stroke-width="2"/><circle cx="20" cy="20" r="4" fill="${c.fg}"/><path d="M14 6v4M20 6v4M26 6v4M14 30v4M20 30v4M26 30v4" stroke="${c.fg}" stroke-width="2"/>`,
      wing: `<path d="M4 24 L20 14 L36 24 L28 22 L20 26 L12 22Z" fill="${c.fg}" opacity=".9"/>`,
      null: `<circle cx="20" cy="18" r="9" fill="none" stroke="${c.fg}" stroke-width="2.5"/><path d="M13 25 L27 11" stroke="${c.fg}" stroke-width="2.5"/>`,
      drone: `<rect x="13" y="17" width="14" height="6" rx="3" fill="${c.fg}"/><path d="M8 15h8M24 15h8" stroke="${c.fg}" stroke-width="2"/><circle cx="20" cy="20" r="1.6" fill="#ff3b3b"/>`,
      radio: `<rect x="10" y="14" width="20" height="14" rx="3" fill="none" stroke="${c.fg}" stroke-width="2"/><path d="M14 14 L26 7" stroke="${c.fg}" stroke-width="2"/><circle cx="16" cy="21" r="3" fill="${c.fg}"/>`
    }[c.mark];
    const body = c.mark === "visor" || c.mark === "wing" ? `<circle cx="20" cy="16" r="7" fill="${c.fg}" opacity=".85"/><path d="M7 38c2-10 24-10 26 0" fill="${c.fg}" opacity=".85"/>` : "";
    return `<svg class="sf-face" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="${c.bg}"/>${body}${mark}</svg>`;
  }
  const panels = (lines) => `<div class="sf-panels">${lines.map(([who, text]) => `<div class="sf-panel ${who === "juno" ? "me" : ""}">${face(who)}<div><b>${esc((SF.CAST[who] || {}).name || who)}</b><p>${esc(text)}</p></div></div>`).join("")}</div>`;

  // The novel (chapters, notebook) lives in sparkfall-novel.js and uses these helpers.
  const novel = EB.sfNovel && EB.SFN ? EB.sfNovel({ root, state, save, panels, face, prog, benchStep: (...a) => benchStep(...a) }) : null;

  // ---------- Router ----------
  function render() {
    if (stopAnim) { stopAnim(); stopAnim = null; }
    const parts = location.hash.slice(1).split("/");
    if (parts[1] === "m" && SF.byId[parts[2]]) return mission(SF.byId[parts[2]], parts[3]);
    if (parts[1] === "boss" && SF.BOSS_STORY[parts[2]]) return boss(parts[2]);
    if (parts[1] === "rig") return rig();
    if (parts[1] === "team") return team();
    if (novel && parts[1] === "ch" && EB.SFN.byN[parts[2]]) return novel.chapter(+parts[2]);
    if (novel && parts[1] === "notebook") return novel.notebook();
    hub();
  }
  EB.onShow("sparkfall", render);
  window.addEventListener("hashchange", () => { if (!location.hash.startsWith("#sparkfall") && stopAnim) { stopAnim(); stopAnim = null; } });

  // ---------- Hub ----------
  function hub() {
    const s = state(), n = next();
    root.innerHTML = `<div class="sf-banner"><canvas id="sf-sky" aria-hidden="true"></canvas><div><p class="hint">Story mode</p><h1>⚡ Sparkfall</h1>
        <p>Brightwater's power grid has been switched off by Null. You're Juno Vale, a market-stall repairer with a box of salvage and a stubborn streak. Every gadget you design is a real circuit, and your numbers become its stats.</p></div></div>
      ${novel ? novel.hubSection().big : ""}
      ${n ? `<a class="card ${novel ? "sf-nextm" : "nextstep big"}" href="#sparkfall/${n.kind === "m" ? "m/" + n.m.id : "boss/" + n.a.boss}"><small>${n.kind === "m" ? `Act ${n.m.act} · mission ${n.m.n}` : `Act ${n.a.n} · boss`}</small><b>${n.kind === "m" ? `${n.m.icon} ${esc(n.m.title)}` : "👾 Boss fight"}</b><span class="hint">${n.kind === "m" ? esc(n.m.blurb) : "Use only what you've learnt in this act."}</span><span class="btn">Go →</span></a>`
        : `<div class="card"><p>🏁 You've played everything in this update. More acts are coming.</p></div>`}
      <div class="row sf-stats"><span>🔩 <b>${s.salvage}</b> salvage</span><a class="btn small ghost" href="#sparkfall/rig">🦾 The Rig</a><a class="btn small ghost" href="#sparkfall/team">👥 The team</a></div>
      ${novel ? novel.hubSection().rows + `<h2 class="nv-h2">🔧 Bench missions</h2><p class="hint">Stand-alone gadget missions, act by act.</p>` : ""}
      ${SF.ACTS.map((a) => actCard(a)).join("")}
      <p class="hint center">Missions teach the same lessons as the guide, and progress counts in both.</p>`;
    sky($("#sf-sky"));
  }
  function actCard(a) {
    const open = actOpen(a);
    if (a.locked) return `<div class="card sf-act locked"><b>🔒 Act ${a.n}: ${esc(a.name)}</b><p class="hint">${esc(a.blurb)} Coming in a later update.</p></div>`;
    const rows = a.missions.map((id) => {
      const m = SF.byId[id], ok = done(id), can = missionOpen(m), inprog = !ok && prog(id).step;
      const icon = ok ? "✅" : !can ? "🔒" : inprog ? "👉" : "○";
      const inner = `<span class="st">${icon}</span><span class="t">${m.commission ? "📜 " : ""}${esc(m.title)}<small>${esc(m.blurb)}</small></span>`;
      return can ? `<a class="sf-row" href="#sparkfall/m/${id}">${inner}</a>` : `<div class="sf-row locked">${inner}</div>`;
    }).join("");
    const bossOpen = a.boss && open && a.missions.every(done), beat = a.boss && state().bosses[a.boss];
    const bossRow = a.boss ? (bossOpen ? `<a class="sf-row boss" href="#sparkfall/boss/${a.boss}"><span class="st">${beat ? "🏆" : "👾"}</span><span class="t">Boss fight<small>${beat ? "Defeated" : "Finish every mission first, then fight"}</small></span></a>` : `<div class="sf-row locked"><span class="st">🔒</span><span class="t">Boss fight<small>Unlocks after every mission in this act</small></span></div>`) : "";
    return `<details class="card sf-act"${open && !actDone(a) ? " open" : ""}><summary>${open ? "" : "🔒 "}Act ${a.n}: ${esc(a.name)} <small>${a.missions.filter(done).length}/${a.missions.length}</small></summary>
      <p class="hint">${esc(a.blurb)}${open ? "" : " Opens when you finish the act before it."}</p>${rows}${bossRow}${a.more ? `<p class="hint">${esc(a.more)}</p>` : ""}</details>`;
  }

  // ---------- A mission ----------
  function stepsOf(m) {
    const out = [{ k: "story", name: "Story" }];
    m.ideas.forEach(([id, n]) => out.push({ k: "idea", id, n, name: "Idea: " + ((EB.ensure("learn"), EB.lessonById(id)) || {}).title }));
    if (m.sheet) out.push({ k: "sheet", name: "Spec sheet" });
    if (m.worked) out.push({ k: "worked", name: "Worked example" });
    if (m.bench) out.push({ k: "bench", name: "Bench" });
    if (m.field) out.push({ k: "field", name: "Field test" });
    if (m.real) out.push({ k: "real", name: m.real.tool.split(" ")[0] });
    out.push({ k: "debrief", name: "Debrief" });
    return out;
  }
  // Saves from before the worked-example step counted every later step one lower.
  function migrateWorked(m) {
    const p = prog(m.id);
    if (!m.worked || p.workedV === 1) return;
    const steps = stepsOf(m), at = steps.findIndex((s) => s.k === "worked");
    let step = p.step || 0;
    if (step >= at) step += 1;
    if (!p.design && !p.done && step > at) step = at;
    setProg(m.id, { step, workedV: 1 });
  }

  function mission(m, want) {
    if (!missionOpen(m)) { location.hash = "#sparkfall"; return; }
    migrateWorked(m);
    const steps = stepsOf(m), p = prog(m.id);
    const reached = p.done ? steps.length - 1 : Math.min(p.step || 0, steps.length - 1);
    const i = want != null && +want >= 0 && +want <= reached ? +want : reached;
    const st = steps[i];
    root.innerHTML = `<div class="row crumbs"><a class="btn small ghost" href="#sparkfall">← Sparkfall</a><span class="hint">Act ${m.act} · ${m.commission ? "commission" : "mission " + m.n} · 🔩 ${state().salvage}</span></div>
      <h1>${m.icon} ${esc(m.title)}</h1>
      <ol class="sf-steps">${steps.map((s, j) => `<li class="${j === i ? "on" : ""} ${j < reached || p.done ? "done" : ""}">${j <= reached ? `<a href="#sparkfall/m/${m.id}/${j}">${esc(s.name)}</a>` : `<span>${esc(s.name)}</span>`}</li>`).join("")}</ol>
      <div id="sf-step"></div>
      <div class="stepbar"><a class="btn ghost" ${i > 0 ? `href="#sparkfall/m/${m.id}/${i - 1}"` : `href="#sparkfall"`}>← Back</a><span class="hint" id="sf-need"></span><button class="btn" id="sf-next" disabled>Next →</button></div>`;
    const el = $("#sf-step");
    const complete = (msg) => {
      const b = $("#sf-next"); b.disabled = false; $("#sf-need").textContent = msg || "";
      if (i >= (prog(m.id).step || 0) && !prog(m.id).done) setProg(m.id, { step: i + 1 });
      if (i === steps.length - 1) b.hidden = true;
    };
    const goNext = () => { location.hash = `#sparkfall/m/${m.id}/${i + 1}`; };
    $("#sf-next").onclick = goNext;
    if (i === steps.length - 1) $("#sf-next").hidden = true;
    const already = p.done || i < (p.step || 0);
    ({ story: storyStep, idea: ideaStep, sheet: sheetStep, worked: workedStep, bench: benchStep, field: fieldStep, real: realStep, debrief: debriefStep })[st.k](m, st, el, complete, already, goNext);
    if (already && st.k !== "debrief") complete();
  }

  function storyStep(m, st, el, complete) {
    el.innerHTML = panels(m.story) + (m.commission ? `<p class="tip">📜 <b>Commission.</b> A teammate's request with a real spec. Harder than a mission: expect to work it out on paper first.</p>` : "");
    complete();
  }

  function ideaStep(m, st, el, complete, already) {
    EB.ensure("learn");
    const l = EB.lessonById(st.id);
    const key = "idea:" + st.id;
    let got = prog(m.id)[key] || 0;
    el.innerHTML = `<div class="card"><p class="hint">💡 New idea · the guide's lesson "${esc(l.title)}"</p><div class="intro">${l.intro}</div></div>
      <div class="mastery"><span id="sf-dots"></span> <small id="sf-n"></small></div><div class="card qcard" id="sf-q"></div>`;
    const dots = () => { $("#sf-dots").innerHTML = Array.from({ length: st.n }, (_, k) => `<i class="${k < got ? "on" : ""}"></i>`).join(""); $("#sf-n").textContent = got >= st.n ? "Got it ✔ (more questions earn salvage)" : `${got}/${st.n} right to carry on`; };
    dots();
    if (EB.gloss) EB.gloss($(".intro", el));
    EB.qcard($("#sf-q"), () => M.pick(l.gens)(), (ok, skipped) => {
      if (!ok || skipped) return;
      got++; setProg(m.id, { [key]: got });
      // Shared with the guide: a right answer here counts towards mastering the lesson there.
      const pr = EB.get("learn", {}); pr[st.id] = (pr[st.id] || 0) + 1; EB.set("learn", pr);
      const s = state(); s.salvage++; save(s);
      EB.addXP(5, null, true); EB.renderBar();
      dots();
      if (got >= st.n) complete("Idea learnt");
    });
    if (got >= st.n || already) complete();
  }

  function sheetStep(m, st, el, complete) {
    const sh = m.sheet, p = prog(m.id), right = p.sheet || {};
    el.innerHTML = `<div class="card sf-sheet"><p class="hint">📄 ${esc(sh.title)}</p>${sh.extra || ""}<table>${sh.rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</table></div>
      <p class="lead">Find the figures you'll need. Type numbers or sums.</p>
      ${sh.qs.map(([q, , u], j) => `<div class="card sf-q" data-j="${j}"><p>${esc(q)}</p><div class="row ans"><input inputmode="text" autocomplete="off" value="${right[j] != null ? esc(right[j]) : ""}"${right[j] != null ? " disabled" : ""}><span class="unit">${esc(u)}</span><button class="btn small">Check</button></div><p class="fb">${right[j] != null ? "✔" : ""}</p></div>`).join("")}`;
    const check = () => { if (sh.qs.every((_, j) => prog(m.id).sheet && prog(m.id).sheet[j] != null)) complete("Figures found"); };
    $$(".sf-q", el).forEach((box) => {
      const j = +box.dataset.j, [, a, , o] = sh.qs[j], inp = $("input", box), fb = $(".fb", box);
      const go = () => {
        const v = M.answer(inp.value, o && o.noPrefix);
        if (isNaN(v)) { fb.innerHTML = `<span class="warn">Type a number or a sum.</span>`; return; }
        const ok = o && o.abs != null ? Math.abs(v - a) <= o.abs : M.close(v, a, (o && o.tol) || 0.01);
        if (!ok) { fb.innerHTML = `<span class="warn">✘ Not that. Look at the sheet again${o && o.noPrefix ? ", and check the unit" : ""}.</span>`; return; }
        const pr = prog(m.id).sheet || {}; pr[j] = inp.value; setProg(m.id, { sheet: pr });
        inp.disabled = true; fb.innerHTML = `<span class="ok">✔</span>`; check();
      };
      $("button", box).onclick = go; inp.onkeydown = (e) => { if (e.key === "Enter") go(); };
    });
    check();
  }

  function workedStep(m, st, el, complete) {
    const w = m.worked, p = prog(m.id), answered = p.worked != null;
    const [q, ans, unit, o] = w.q;
    el.innerHTML = `<div class="card sf-worked"><p class="hint">📐 Worked example</p><h3>${esc(w.title)}</h3>
        <p>${esc(w.lead)}</p>
        <ol class="sf-lines">${w.lines.map(([h, b]) => `<li><b>${esc(h)}.</b> ${b}</li>`).join("")}</ol>
        <p class="hint">📄 = from the spec sheet. Follow the lines, then answer the check. The Bench comes after, and the design is still yours.</p></div>
      <div class="card sf-q"><p>${esc(q)}</p><div class="row ans"><input id="wk-in" inputmode="text" autocomplete="off" value="${answered ? esc(p.worked) : ""}"${answered ? " disabled" : ""}><span class="unit">${esc(unit)}</span><button class="btn small" id="wk-go"${answered ? " disabled" : ""}>Check</button></div><p class="fb" id="wk-fb">${answered ? "✔" : ""}</p></div>`;
    const finish = () => complete("Working followed");
    if (answered) { finish(); return; }
    const go = () => {
      const raw = $("#wk-in").value, v = M.answer(raw, o && o.noPrefix);
      if (isNaN(v)) { $("#wk-fb").innerHTML = `<span class="warn">Type a number or a sum.</span>`; return; }
      const ok = o && o.abs != null ? Math.abs(v - ans) <= o.abs : M.close(v, ans, (o && o.tol) || 0.02);
      if (!ok) { $("#wk-fb").innerHTML = `<span class="warn">✘ Not that. Follow the worked lines again.</span>`; return; }
      setProg(m.id, { worked: raw });
      $("#wk-in").disabled = true; $("#wk-go").disabled = true; $("#wk-fb").innerHTML = `<span class="ok">✔</span>`;
      finish();
    };
    $("#wk-go").onclick = go; $("#wk-in").onkeydown = (e) => { if (e.key === "Enter") go(); };
  }

  // Solve a circuit and let overloaded parts fail, round by round (like the sandbox).
  function evaluate(comps) {
    let res = Sim.solve(comps), msgs = [];
    const broke = [], failed = [];
    for (let r = 0; r < 6; r++) {
      const d = Sim.damage(comps, res);
      msgs = d.msgs;
      if (!d.failed.length) break;
      broke.push(...d.msgs.filter((x) => x[0] === "bad")); failed.push(...d.failed);
      res = Sim.solve(comps);
    }
    return { comps, res, msgs: broke.concat(msgs.filter((x) => x[0] !== "bad")), failed };
  }
  const variant = (comps) => (fn) => { const c = clone(comps); c.forEach(fn); return evaluate(c); };
  const designOf = (m) => { const c = clone(prog(m.id).design || []); const d = evaluate(c); return [d, variant(prog(m.id).design || [])]; };
  const specTable = (rows) => `<table class="sf-spec">${rows.map((r) => `<tr class="${r.ok ? "ok" : "bad"}"><td>${r.ok ? "✔" : "✘"}</td><th>${esc(r.label)}</th><td>${esc(r.value)}</td><td class="hint">${esc(r.need)}</td></tr>`).join("")}</table>`;

  function benchStep(m, st, el, complete, already, goNext) {
    const B = m.bench, p = prog(m.id), cost = m.freeHints ? 0 : HINT_COST;
    const names = { wire: "➖ Wire", bat: "🔋 Battery", res: "〰️ Resistor", led: "💡 LED", lamp: "🔆 Lamp", sw: "🔘 Switch", fuse: "🧯 Fuse" };
    el.innerHTML = `<div class="card"><p><b>Goal.</b> ${esc(B.goal)}</p><p class="hint">Done when: ${B.spec.map(esc).join("; ")}.</p></div>
      <div class="tools" id="bn-tools">${B.tools.map((t, j) => `<button data-t="${t}"${j === 0 ? ` class="on"` : ""}>${names[t]}</button>`).join("")}<button data-t="edit">✋ Select</button><button data-t="erase">🧽 Erase</button></div>
      <div class="sb-split"><div class="sb-left"><div class="boardwrap"><canvas id="bn-cv"></canvas></div></div>
      <div class="sb-right">
        <div class="card sf-predict"><label>🧮 Predict first: <b>${esc(B.predict.label)}</b><div class="row ans"><input id="bn-pred" inputmode="text" autocomplete="off" placeholder="a number or a sum" value="${esc(p.pred || "")}"><span class="unit">${esc(B.predict.u)}</span></div></label>
          <p class="hint">Work it out from your design before you power on. A design only passes if your prediction is within 10%.</p>
          <div class="row"><button class="btn" id="bn-power">⚡ Power on</button><button class="btn small ghost" id="bn-hint">💡 OHMI hint (${cost ? cost + " 🔩" : "free"})</button><button class="btn small ghost" id="bn-wb">✏️ Work it out</button></div></div>
        <div id="bn-edit" class="card" hidden></div>
        <div id="bn-out"></div><div id="bn-hints"></div><div id="bn-stuck"></div>
      </div></div>`;
    const board = new Sim.Board($("#bn-cv"), { cols: B.cols, rows: B.rows, onTap });
    board.comps = clone(p.draft || p.design || []);
    let tool = B.tools[0], powered = false, last = null;
    const designKey = (comps) => JSON.stringify(comps.map(({ t, a, b, v, col, on }) => [t, a, b, v, col, on]));
    if (p.predLock && p.predLock.key === designKey(board.comps)) last = p.predLock;
    const out = $("#bn-out");
    $$("#bn-tools button").forEach((b) => b.onclick = () => { tool = b.dataset.t; $$("#bn-tools button").forEach((x) => x.classList.toggle("on", x === b)); board.pending = null; board.sel = null; $("#bn-edit").hidden = true; });
    $("#bn-wb").onclick = () => EB.Board.open();
    const showHints = () => { const n = prog(m.id).hints || 0; $("#bn-hints").innerHTML = B.hints.slice(0, n).map((h, j) => `<p class="tip">💡 <b>OHMI, hint ${j + 1}.</b> ${esc(h)}</p>`).join(""); $("#bn-hint").hidden = n >= B.hints.length; };
    showHints();
    $("#bn-hint").onclick = () => {
      const s = state(); if (s.salvage < cost) { EB.toast(`Hints cost ${cost} 🔩. Earn salvage by answering idea questions.`); return; }
      s.salvage -= cost; save(s); setProg(m.id, { hints: (prog(m.id).hints || 0) + 1 }); showHints();
      if (!m.novel) $(".crumbs .hint").textContent = `Act ${m.act} · ${m.commission ? "commission" : "mission " + m.n} · 🔩 ${state().salvage}`;
    };

    const adjacent = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
    const straight = (a, b) => (a[0] === b[0]) !== (a[1] === b[1]);
    function onTap(h) {
      if (tool === "erase") { if (h.comp != null) { board.comps.splice(h.comp, 1); changed(); } return; }
      if (tool === "edit" || (h.comp != null && !h.node)) {
        if (h.comp != null) { const c = board.comps[h.comp]; if (c.t === "sw" && tool !== "edit") { c.on = !c.on; changed(true); return; } board.sel = h.comp; edit(); }
        return;
      }
      if (!h.node) return;
      if (!board.pending) { board.pending = h.node; return; }
      const a = board.pending, b = h.node;
      if (a[0] === b[0] && a[1] === b[1]) { board.pending = null; return; }
      if (tool === "wire" ? !straight(a, b) : !adjacent(a, b)) { EB.toast(tool === "wire" ? "Wires go in straight lines" : "Parts fit between two neighbouring dots"); board.pending = h.node; return; }
      if (tool === "wire") {
        const dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]);
        for (let q = a; q[0] !== b[0] || q[1] !== b[1];) { const r = [q[0] + dx, q[1] + dy]; board.comps.push({ t: "wire", a: q, b: r }); q = r; }
        board.pending = b; changed(); return;
      }
      const c = { t: tool, a, b };
      if (tool === "res") { c.v = 1000; c.w = 0.25; }
      if (tool === "bat") c.v = B.bats[0];
      if (tool === "led") c.col = B.leds[0];
      if (tool === "lamp") { c.v = B.lamps[0]; c.p = 0.5; }
      if (tool === "sw") c.on = false;
      if (tool === "fuse") c.v = B.fuses[B.fuses.length - 1];
      board.comps.push(c); board.pending = null; changed();
    }
    const R_ALL = []; for (let d = 1; d <= 5; d++) M.E12.forEach((v) => R_ALL.push(v * Math.pow(10, d - 1))); R_ALL.push(1e6);
    function edit() {
      const c = board.comps[board.sel], e = $("#bn-edit");
      if (!c) { e.hidden = true; return; }
      const opt = (list, cur, fmt) => list.map((v) => `<option value="${v}"${v === cur ? " selected" : ""}>${fmt(v)}</option>`).join("");
      let h = `<h3>${names[c.t]}</h3>`;
      if (c.t === "res") h += `<label>Value (E12) <select id="ed-v">${opt(R_ALL, c.v, EB.Colour.fmt)}</select></label><p class="hint">¼ W resistors only in the salvage box.</p>`;
      if (c.t === "bat") h += `<label>Battery <select id="ed-v">${opt(B.bats, c.v, (v) => v + " V")}</select></label>`;
      if (c.t === "lamp") h += `<label>Lamp <select id="ed-v">${opt(B.lamps, c.v, (v) => v + " V, 0.5 W")}</select></label>`;
      if (c.t === "fuse") h += `<label>Fuse <select id="ed-v">${opt(B.fuses, c.v, Sim.fmtI)}</select></label>`;
      if (c.t === "led") h += `<label>Colour <select id="ed-col">${B.leds.map((k) => `<option${k === c.col ? " selected" : ""}>${k}</option>`).join("")}</select></label>`;
      if (c.t === "sw") h += `<button class="btn small" id="ed-tog">${c.on ? "Open it (off)" : "Close it (on)"}</button>`;
      if (c.blown) h += `<p class="warn">Burnt out.</p><button class="btn small" id="ed-fix">🛠 Replace it</button>`;
      h += `<div class="row">${["led", "bat"].includes(c.t) ? `<button class="btn small ghost" id="ed-flip">⇄ Turn round</button>` : ""}<button class="btn small ghost" id="ed-del">🗑 Delete</button><button class="btn small ghost" id="ed-x">Done</button></div>`;
      e.innerHTML = h; e.hidden = false;
      const v = $("#ed-v", e); if (v) v.onchange = () => { c.v = +v.value; changed(); };
      const col = $("#ed-col", e); if (col) col.onchange = () => { c.col = col.value; changed(); };
      const tg = $("#ed-tog", e); if (tg) tg.onclick = () => { c.on = !c.on; changed(true); };
      const fx = $("#ed-fix", e); if (fx) fx.onclick = () => { c.blown = false; changed(); };
      const fl = $("#ed-flip", e); if (fl) fl.onclick = () => { [c.a, c.b] = [c.b, c.a]; changed(); };
      $("#ed-del", e).onclick = () => { board.comps.splice(board.sel, 1); board.sel = null; e.hidden = true; changed(); };
      $("#ed-x", e).onclick = () => { board.sel = null; e.hidden = true; };
    }
    // Any change to the design switches the power off again. Flipping a switch while
    // powered keeps the power on, like the real thing.
    function changed(keep) {
      setProg(m.id, { draft: board.comps.map((c) => Object.assign({}, c, { blown: c.blown || undefined })) });
      if (board.sel != null) edit();
      if (keep && powered) { power(true); return; }
      powered = false; board.res = null;
      out.innerHTML = board.comps.length ? `<p class="hint">Power is off. Predict, then ⚡ Power on to test.</p>` : `<p class="hint">The Bench is empty. Pick a part above, then tap two neighbouring dots to place it.</p>`;
    }
    const key = () => designKey(board.comps);
    function power(quiet) {
      const predRaw = $("#bn-pred").value, pred = M.answer(predRaw);
      if (!quiet && isNaN(pred)) { EB.toast("Type your prediction first: a number or a sum."); $("#bn-pred").focus(); return; }
      // No peeking: once a design has been powered on, its prediction can't change.
      // The lock is saved, so reloading the page does not let the prediction change either.
      const locked = last || prog(m.id).predLock;
      if (!quiet && locked && locked.key === key() && locked.pred !== predRaw) { EB.toast("Change the design, or keep your first prediction. No peeking!"); $("#bn-pred").value = locked.pred; last = locked; return; }
      if (!quiet) { last = { key: key(), pred: predRaw }; setProg(m.id, { pred: predRaw, predLock: last, tests: (prog(m.id).tests || 0) + 1 }); }
      const before = new Set(board.comps.map((c, j) => c.blown ? j : -1));
      const d = evaluate(board.comps);
      d.failed.forEach((j) => { if (!before.has(j)) board.puff(j); });
      board.res = d.res; powered = true;
      const V = variant(board.comps);
      const rows = B.check(d, V);
      const actual = B.predict.get(d, V), p = M.answer(last ? last.pred : predRaw);
      const close = !isNaN(p) && Math.abs(p - actual) <= Math.max(0.1 * Math.abs(actual), 0.05);
      rows.push({ label: "Your prediction", value: `${isNaN(p) ? "–" : M.round(p, 4)} ${B.predict.u} (actual ${actual} ${B.predict.u})`, ok: close, need: "within 10%" });
      const pass = rows.every((r) => r.ok);
      if (!quiet && !pass) setProg(m.id, { fails: (prog(m.id).fails || 0) + 1 });
      stuck();
      out.innerHTML = `${d.msgs.length ? `<div class="card">${d.msgs.slice(0, 4).map(([k, t]) => `<p class="${k === "bad" ? "bad" : k}">${t}</p>`).join("")}</div>` : ""}
        <div class="card"><h3>${pass ? "✅ Meets the spec" : "Spec check"}</h3>${specTable(rows)}
        ${board.comps.some((c) => c.blown) ? `<button class="btn small" id="bn-fix">🛠 Replace the burnt parts</button>` : ""}
        ${pass ? `<button class="btn" id="bn-go">🚀 Lock in the design and field test it</button>` : `<p class="hint">Every line must pass. Change the design (or your sums) and power on again.</p>`}</div>`;
      if (d.failed.length && !quiet) EB.toast("💨 Something burnt out! See what happened.");
      const fx = $("#bn-fix"); if (fx) fx.onclick = () => { board.comps.forEach((c) => { c.blown = false; }); changed(); };
      const go = $("#bn-go");
      if (go) go.onclick = () => { setProg(m.id, { design: clone(board.comps).map((c) => Object.assign(c, { blown: undefined })), passedTests: prog(m.id).tests }); complete("Design locked in"); goNext(); };
    }
    // Nobody gets trapped: after 3 failed tests OHMI works a version with different
    // numbers; after 5, Patch's note puts a working design on the Bench (marked assisted).
    function stuck() {
      const f = prog(m.id).fails || 0, box = $("#bn-stuck");
      if (!box || !m.novel) return;
      let h = "";
      if (f >= 3 && B.stuck) h += `<div class="tip">${B.stuck}</div>`;
      if (f >= 5 && B.patch) h += prog(m.id).patched ? `<p class="tip">📝 <b>Patch's note.</b> "This one works. Its ${esc(B.predict.label.toLowerCase())} comes out at about ${B.predict.get(evaluate(clone(B.patch())), variant(B.patch()))} ${esc(B.predict.u)}. Check my sums before you trust me." Type that as your prediction and power on.</p>` : `<button class="btn small ghost" id="bn-patch">📝 Read Patch's note</button>`;
      box.innerHTML = h;
      const pb = $("#bn-patch");
      if (pb) pb.onclick = () => { board.comps = B.patch(); setProg(m.id, { patched: 1 }); if (m.onAssist) m.onAssist(); changed(); stuck(); EB.toast("📝 Patch's design is on the Bench. Your notebook marks this as assisted."); };
    }
    stuck();
    $("#bn-power").onclick = () => power(false);
    $("#bn-pred").onchange = () => setProg(m.id, { pred: $("#bn-pred").value });
    changed();
    if (already && p.design) out.insertAdjacentHTML("afterbegin", `<p class="ok">✔ You've already locked in a design that meets the spec. You can keep experimenting here.</p>`);
    let run = true, t0 = 0;
    const loop = (t) => { if (!run) return; board.draw(Math.min(50, t - (t0 || t))); t0 = t; requestAnimationFrame(loop); };
    requestAnimationFrame(loop); board.resize();
    stopAnim = () => { run = false; };
  }

  function fieldStep(m, st, el, complete) {
    const [d, V] = designOf(m);
    const rows = m.bench.check(d, V), pass = rows.every((r) => r.ok), k = m.field.stat(d, V);
    el.innerHTML = `<div class="card sf-field"><canvas id="sf-cv" aria-label="Field test animation"></canvas></div>
      <div class="card" id="sf-res" hidden><h3>${pass ? "✅ Field test passed" : "❌ Field test failed"}</h3>${specTable(rows)}</div>
      <p class="hint">The scene uses the numbers from your design: brighter, longer or further only if your circuit does.</p>`;
    stopAnim = scene($("#sf-cv"), m.field.scene, k, pass, () => { $("#sf-res").hidden = false; if (pass) complete("Passed"); else $("#sf-need").textContent = "Go back to the Bench and fix it"; });
  }

  function realStep(m, st, el, complete) {
    const R = m.real, [d] = designOf(m), p = prog(m.id);
    const course = R.course ? `<p class="hint">New to the meters? <a href="${esc((EB.CONFIG && EB.CONFIG.SITE_URL) || "../")}${esc(R.course[1])}" data-ext>${esc(R.course[0])} ↗</a> shows where a voltmeter and an ammeter go.</p>` : "";
    el.innerHTML = `<div class="card"><p class="hint">🖥️ Build it in real software</p><h3>${esc(R.tool)}</h3>
        <p>Engineers don't trust one simulator. Rebuild your exact design in ${esc(R.tool)} and type in what it measures. Your readings are checked against your own design and the physics, not an AI.</p>
        <a class="btn" href="${R.url}" data-ext>Open ${esc(R.tool)} ↗</a>${course}${R.how}</div>
      <div class="card"><h3>Your readings</h3>${R.inputs.map(([k, label, u]) => `<label class="sf-in">${esc(label)}<div class="row ans"><input data-k="${k}" inputmode="text" autocomplete="off" value="${esc((p.real || {})[k] || "")}"><span class="unit">${esc(u)}</span></div></label>`).join("")}
        <button class="btn" id="rl-go">Check my readings</button><div id="rl-out"></div></div>`;
    $("#rl-go").onclick = () => {
      const x = {}, raw = {};
      for (const inp of $$("input[data-k]", el)) { raw[inp.dataset.k] = inp.value; x[inp.dataset.k] = M.answer(inp.value, true); if (isNaN(x[inp.dataset.k])) { $("#rl-out").innerHTML = `<p class="warn">Fill in every reading as a number.</p>`; return; } }
      setProg(m.id, { real: raw });
      const [ok, msg] = R.verify(x, d);
      $("#rl-out").innerHTML = `<p class="${ok ? "ok" : "warn"}">${ok ? "✔" : "✘"} ${esc(msg)}</p>`;
      if (ok) complete("Checked in real software");
    };
  }

  function debriefStep(m, st, el) {
    const [d, V] = designOf(m), p = prog(m.id);
    const rigPart = m.rig && SF.RIG[m.rig];
    el.innerHTML = `<div class="card work"><p class="hint">📝 Debrief · the maths behind your design (📄 from the sheet, 📏 measured, 🏷️ a part's label, 💻 worked out)</p>${m.debrief(d, V)}</div>
      ${p.done ? `<div class="card"><p class="ok">✅ Mission complete${p.tests ? ` in ${p.passedTests || p.tests} power-on test${(p.passedTests || p.tests) === 1 ? "" : "s"}` : ""}.</p>${rigPart ? `<p>🦾 On the Rig: <b>${esc(rigPart.name)}</b> (${esc(rigPart.where)}).</p>` : ""}${m.team ? `<p>👥 Kestrel's kit: <b>wing lights</b>.</p>` : ""}</div>`
        : `<button class="btn big" id="db-go">${rigPart ? `🦾 Bolt the ${esc(rigPart.name.toLowerCase())} onto the Rig` : m.team ? "📦 Hand it over" : "✅ Finish the mission"}</button>`}
      ${p.done && EB.codeForMission ? EB.codeForMission(m.id) : ""}
      <div class="row"><a class="btn ghost" href="#sparkfall">Back to Sparkfall</a>${p.done && next() && next().kind === "m" ? `<a class="btn" href="#sparkfall/m/${next().m.id}">Next: ${esc(next().m.title)} →</a>` : ""}</div>`;
    const go = $("#db-go");
    if (go) go.onclick = () => {
      const s = state(); s.m[m.id] = Object.assign(s.m[m.id] || {}, { done: new Date().toISOString().slice(0, 10) }); s.salvage += m.salvage;
      if (m.rig && !s.rig.includes(m.rig)) s.rig.push(m.rig);
      save(s);
      EB.addXP(m.commission ? 150 : 100, m.commission ? "Commission delivered" : "Mission complete");
      EB.bump("sfMissions");
      EB.toast(`${m.icon} <b>${esc(m.title)}</b> complete · +${m.salvage} 🔩`, "badge");
      render();
    };
  }

  // ---------- Boss ----------
  function boss(tid) {
    const a = SF.ACTS.find((x) => x.boss === tid), B = EB.BOSSES && EB.BOSSES[tid];
    if (!a || !B || !actOpen(a) || !a.missions.every(done)) { location.hash = "#sparkfall"; return; }
    const beat = state().bosses[tid];
    root.innerHTML = `<div class="row crumbs"><a class="btn small ghost" href="#sparkfall">← Sparkfall</a><span class="hint">Act ${a.n} · boss</span></div>
      <h1>👾 ${esc(B.title.replace(/^Boss: /, ""))}</h1>${panels(SF.BOSS_STORY[tid])}
      <div class="card boss"><p>${esc(B.goal)}</p><p class="hint">The broken circuit opens in the sandbox. Fix it there and you'll come back here.</p>
      ${beat ? `<p class="ok">🏆 Defeated on ${esc(beat)}.</p>` : ""}<button class="btn" id="bs-go">⚔️ ${beat ? "Fight again" : "Start the boss fight"}</button></div>`;
    $("#bs-go").onclick = () => {
      EB.ensure("sandbox");
      EB.startMission(Object.assign({}, B, { kind: "👾 Sparkfall boss", back: "#sparkfall", onWin() {
        const s = state(), day = new Date().toISOString().slice(0, 10);
        if (!s.bosses[tid]) { s.bosses[tid] = day; s.salvage += 25; save(s); EB.addXP(100, "Boss defeated"); }
        const g = EB.get("bosses", {}); if (!g[tid]) { g[tid] = day; EB.set("bosses", g); }
      } }));
    };
  }

  // ---------- The Rig ----------
  function rig() {
    const have = new Set(state().rig);
    const on = (k) => have.has(k) ? "on" : "";
    root.innerHTML = `<div class="row crumbs"><a class="btn small ghost" href="#sparkfall">← Sparkfall</a></div>
      <h1>🦾 The Rig</h1><p class="lead">Juno's suit. It starts as a hoodie; every gadget you design bolts on.</p>
      <div class="card sf-rig"><svg viewBox="0 0 200 260" role="img" aria-label="Juno's suit with the gadgets fitted so far">
        <circle cx="100" cy="40" r="22" class="rb"/><rect x="70" y="66" width="60" height="90" rx="14" class="rb"/>
        <rect x="40" y="72" width="22" height="78" rx="10" class="rb"/><rect x="138" y="72" width="22" height="78" rx="10" class="rb"/>
        <rect x="74" y="158" width="22" height="88" rx="10" class="rb"/><rect x="104" y="158" width="22" height="88" rx="10" class="rb"/>
        <rect class="slot ${on("visor")}" x="82" y="32" width="36" height="10" rx="5"/>
        <circle class="slot ${on("core")}" cx="100" cy="92" r="9"/>
        <rect class="slot ${on("belt")}" x="70" y="140" width="60" height="10" rx="4"/>
        <rect class="slot ${on("torch")}" x="38" y="138" width="26" height="12" rx="4"/>
        <circle class="slot ${on("beacon")}" cx="150" cy="70" r="7"/>
      </svg></div>
      <div class="card"><ul class="sf-list">${Object.entries(SF.RIG).map(([k, r]) => `<li>${have.has(k) ? "✅" : "○"} <b>${esc(r.name)}</b> · ${esc(r.where)}${have.has(k) ? "" : ` <span class="hint">from "${esc(SF.byId[r.from].title)}"</span>`}</li>`).join("")}
        <li class="hint">Later acts add the grapple, pulse gauntlet, comms, hover boots and a chest power core.</li></ul></div>`;
  }

  // ---------- The team ----------
  function team() {
    const wings = done("wings");
    root.innerHTML = `<div class="row crumbs"><a class="btn small ghost" href="#sparkfall">← Sparkfall</a></div>
      <h1>👥 The team</h1><p class="lead">You're the team's engineer. Teammates bring commissions: gadget requests with a real spec. By the end you'll build anything they need.</p>
      ${SF.TEAM.map((t) => {
        const met = t.id === "kestrel" && (done("beacon") || prog("beacon").step);
        return `<div class="card sf-mate ${met ? "" : "locked"}">${met ? face("kestrel") : `<span class="sf-face q">?</span>`}<div><b>${met ? esc(t.name) : "Not met yet"}</b><p class="hint">${met ? esc(t.role) : `Joins in Act ${t.act}.`}</p>
          ${met ? `<p>Kit: ${wings ? "🪽 wing lights (red, green, white)" : "nothing yet. Their first commission is waiting."}</p>` : ""}</div></div>`;
      }).join("")}`;
  }

  // ---------- Scenes (drawn in code) ----------
  function fit(cv, h) {
    const pe = cv.parentElement, cs = getComputedStyle(pe);
    const w = Math.min((pe.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) || 360, 760), dpr = window.devicePixelRatio || 1;
    cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + "px"; cv.style.height = h + "px";
    const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); return [g, w, h];
  }
  // A fixed skyline (same every time), so the city feels like a place.
  function skyline(g, w, h, lit) {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#05070d"); sky.addColorStop(1, "#141b2b");
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let x = 0; x < w;) {
      const bw = 24 + rnd() * 46, bh = h * (0.25 + rnd() * 0.45);
      g.fillStyle = "#0c111c"; g.fillRect(x, h - bh, bw - 3, bh);
      for (let wy = h - bh + 8; wy < h - 8; wy += 12) for (let wx = x + 5; wx < x + bw - 10; wx += 10) if (rnd() < lit) { g.fillStyle = "#ffd98a"; g.fillRect(wx, wy, 4, 5); }
      x += bw;
    }
  }
  function sky(cv) { if (!cv) return; const [g, w, h] = fit(cv, 120); skyline(g, w, h, 0.03); }
  function scene(cv, kind, k, pass, onEnd) {
    const [g, w, h] = fit(cv, 240);
    const T = 4200; let t0 = null, run = true;
    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const label = (txt, col) => { g.fillStyle = col; g.font = "bold 18px system-ui"; g.textAlign = "center"; g.fillText(txt, w / 2, 30); g.textAlign = "left"; };
    function frame(t) {
      if (!run) return;
      if (t0 == null) t0 = t;
      const x = Math.min(1, (t - t0) / T);
      g.clearRect(0, 0, w, h);
      if (kind === "core") {
        skyline(g, w, h, 0.02);
        const b = ease(x * 1.3) * Math.min(k, 1.6), cx = w / 2, cy = h * 0.58;
        const gr = g.createRadialGradient(cx, cy, 2, cx, cy, 30 + 90 * b); gr.addColorStop(0, k > 1.5 ? "#fff" : "#b9a6ff"); gr.addColorStop(1, "transparent");
        g.globalAlpha = Math.min(1, b); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 30 + 90 * b, 0, 7); g.fill(); g.globalAlpha = 1;
        g.strokeStyle = "#b9a6ff"; g.lineWidth = 3; g.strokeRect(cx - 22, cy - 22, 44, 44);
        if (x > 0.7) label(k > 1.5 ? "Filament snapped" : pass ? "OHMI: online" : k < 0.8 ? "Too dim to boot" : "Boot failed", pass ? "#4ade80" : "#f87171");
      } else if (kind === "torch") {
        g.fillStyle = "#06080e"; g.fillRect(0, 0, w, h);
        for (let s = 0; s < 9; s++) { g.fillStyle = "#121826"; g.fillRect(s * w / 9, h - 30 - s * 16, w / 9 + 1, 30 + s * 16); }
        const px = 30 + ease(x) * (w - 90), py = h - 40 - (px / w) * 9 * 16;
        const len = 40 + 140 * Math.min(1.2, k);
        const cone = g.createRadialGradient(px, py, 4, px, py, len); cone.addColorStop(0, "rgba(255,233,160,.9)"); cone.addColorStop(1, "rgba(255,233,160,0)");
        g.fillStyle = cone; g.beginPath(); g.moveTo(px, py); g.arc(px, py, len, -0.55, 0.15); g.closePath(); g.fill();
        g.fillStyle = "#4fd1ff"; g.beginPath(); g.arc(px - 8, py - 18, 7, 0, 7); g.fill(); g.fillRect(px - 14, py - 10, 12, 22);
        if (x > 0.8) label(pass ? "Through the stairwell" : k < 0.8 ? "Too dim: you trip on the landing" : "Torch failed", pass ? "#4ade80" : "#f87171");
      } else if (kind === "fuse") {
        skyline(g, w, h, 0.02);
        const spark = x > 0.35 && x < 0.55, after = x >= 0.55;
        g.fillStyle = "#1a2333"; g.fillRect(w / 2 - 90, h - 150, 180, 150);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { g.fillStyle = after && !pass ? "#331010" : "#ffd98a"; g.fillRect(w / 2 - 80 + c * 28, h - 140 + r * 32, 16, 18); }
        if (spark) { g.strokeStyle = "#ffe066"; g.lineWidth = 3; g.beginPath(); for (let j = 0; j < 6; j++) g.lineTo(w / 2 - 40 + j * 16, h - 165 + (j % 2 ? -14 : 8)); g.stroke(); }
        if (after) label(pass ? "Fuse blew. Wards still lit." : "No fuse saved it: smoke in the ward", pass ? "#4ade80" : "#f87171");
        else if (spark) label("Glitch's drone shorts the belt!", "#ffe066");
      } else if (kind === "beacon") {
        skyline(g, w, h, 0.02);
        const on = Math.floor((x * T) / 400) % 2 === 0, bx = 40, by = h - 120;
        g.fillStyle = "#222b3d"; g.fillRect(bx - 6, by, 12, 120);
        if (on && k > 0) { const gr = g.createRadialGradient(bx, by, 1, bx, by, 18 + 30 * Math.min(1.3, k)); gr.addColorStop(0, "#ff3b3b"); gr.addColorStop(1, "transparent"); g.fillStyle = gr; g.beginPath(); g.arc(bx, by, 60, 0, 7); g.fill(); }
        const reach = Math.min(1, k), gx = w - 40 - ease(x) * (w - 100) * (pass ? 1 : reach * 0.9), gy = 50 + ease(x) * (by - 60) * (pass ? 1 : 0.5);
        g.fillStyle = "#ffcf8a"; g.beginPath(); g.moveTo(gx - 26, gy); g.lineTo(gx, gy - 8); g.lineTo(gx + 26, gy); g.lineTo(gx, gy + 3); g.closePath(); g.fill();
        if (x > 0.85) label(pass ? "Kestrel lands on the depot roof" : k < 1 ? "Too faint: Kestrel can't find you" : "Beacon fails the spec", pass ? "#4ade80" : "#f87171");
      } else if (kind === "visor") {
        g.fillStyle = "#061018"; g.fillRect(0, 0, w, h);
        g.strokeStyle = "#4fd1ff"; g.lineWidth = 2; g.strokeRect(20, 20, w - 40, h - 40);
        const lines = ["VISOR BOOT", "REF  " + (k * 3.3).toFixed(2) + " V", pass ? "LIGHT SENSE: OK" : "LIGHT SENSE: REF OUT OF RANGE", pass ? "MODE 1: LIGHT ✔" : "HALT"];
        g.fillStyle = pass ? "#4fd1ff" : "#f87171"; g.font = "15px ui-monospace, monospace";
        lines.slice(0, Math.ceil(ease(x) * lines.length)).forEach((l, j) => g.fillText(l, 40, 56 + j * 26));
        g.fillStyle = "#1a2333"; g.fillRect(40, h - 60, w - 80, 14);
        g.fillStyle = pass ? "#4ade80" : "#f87171"; g.fillRect(40, h - 60, (w - 80) * Math.min(1, ease(x) * k / 1.5), 14);
        g.fillStyle = "#9aa8bd"; g.font = "12px system-ui"; g.fillText("3.20–3.40 V window", 40 + (w - 80) * 3.2 / 4.95, h - 66);
        g.strokeStyle = "#ffb547"; g.strokeRect(40 + (w - 80) * (3.2 / 3.3) / 1.5, h - 62, (w - 80) * (0.2 / 3.3) / 1.5, 18);
      } else if (kind === "wings") {
        skyline(g, w, h, 0.02);
        const gx = 30 + ease(x) * (w - 60), gy = 70 + Math.sin(x * 6) * 10, hours = k * 12;
        g.fillStyle = "#3a2a1a"; g.beginPath(); g.moveTo(gx - 40, gy); g.lineTo(gx, gy - 10); g.lineTo(gx + 40, gy); g.lineTo(gx, gy + 4); g.closePath(); g.fill();
        const dot = (dx, dy, c) => { const gr = g.createRadialGradient(gx + dx, gy + dy, 1, gx + dx, gy + dy, 12); gr.addColorStop(0, c); gr.addColorStop(1, "transparent"); g.fillStyle = gr; g.beginPath(); g.arc(gx + dx, gy + dy, 12, 0, 7); g.fill(); };
        if (x < Math.min(1, k)) { dot(-40, 0, "#ff3b3b"); dot(40, 0, "#3bff6a"); dot(0, 4, "#ffffff"); }
        g.fillStyle = "#1a2333"; g.fillRect(20, h - 24, w - 40, 10); g.fillStyle = pass ? "#4ade80" : "#f87171"; g.fillRect(20, h - 24, (w - 40) * Math.max(0, 1 - ease(x) / Math.max(k, 0.01)), 10);
        g.fillStyle = "#e6ecf5"; g.font = "12px system-ui"; g.fillText(`Patrol hour ${Math.min(12, Math.floor(ease(x) * 12))} of 12 · battery lasts ${hours.toFixed(1)} h`, 20, h - 30);
        if (x > 0.9) label(pass ? "Twelve-hour patrol: lights all night" : "Lights die before dawn", pass ? "#4ade80" : "#f87171");
      } else if (kind === "heat") {
        skyline(g, w, h, 0.02);
        const hot = Math.max(0, 1.4 - k), glow = Math.min(1, hot);
        g.fillStyle = "#3a2a22"; g.fillRect(w / 2 - 70, h - 120, 140, 36);
        g.fillStyle = `rgba(255,${Math.round(180 - 120 * glow)},80,${0.35 + 0.5 * glow})`;
        g.fillRect(w / 2 - 54, h - 112, 108, 20);
        g.fillStyle = "#e6ecf5"; g.font = "13px system-ui"; g.fillText(pass ? "Each resistor stays cool enough to hold" : "One resistor is doing too much of the heat", 36, h - 40);
        if (x > 0.85) label(pass ? "Dummy load holding" : "Resistor too hot", pass ? "#4ade80" : "#f87171");
      } else if (kind === "bands") {
        skyline(g, w, h, 0.02);
        const on = k > 0.7 && k < 1.35;
        g.fillStyle = "#222b3d"; g.fillRect(w / 2 - 8, h - 150, 16, 150);
        if (on) { const gr = g.createRadialGradient(w / 2, h - 150, 1, w / 2, h - 150, 28); gr.addColorStop(0, "#ff3b3b"); gr.addColorStop(1, "transparent"); g.fillStyle = gr; g.beginPath(); g.arc(w / 2, h - 150, 28, 0, 7); g.fill(); }
        if (x > 0.85) label(pass ? "Hatch marker: visible up close" : k > 1.35 ? "Too bright: it gives the hatch away" : "Too dim to find the hatch", pass ? "#4ade80" : "#f87171");
      } else if (kind === "junction") {
        skyline(g, w, h, 0.02);
        const lit = k > 0.85 && k < 1.2;
        [[w * 0.32, "#ff3b3b"], [w * 0.68, "#ff3b3b"]].forEach(([x0, col]) => {
          g.fillStyle = "#222b3d"; g.fillRect(x0 - 6, h - 140, 12, 140);
          if (lit) { g.fillStyle = col; g.beginPath(); g.arc(x0, h - 140, 8, 0, 7); g.fill(); }
        });
        g.strokeStyle = "#4fd1ff"; g.lineWidth = 2; g.beginPath(); g.moveTo(w * 0.32, h - 20); g.lineTo(w * 0.68, h - 20); g.stroke();
        if (x > 0.85) label(pass ? "Both hatches lit, return carries the sum" : "The markers or the return current are wrong", pass ? "#4ade80" : "#f87171");
      }
      if (x < 1) requestAnimationFrame(frame); else { run = false; onEnd(); }
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t0 = -T; }
    requestAnimationFrame(frame);
    return () => { if (run) { run = false; } };
  }
});
