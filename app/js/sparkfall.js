// Sparkfall: the novel's home. This file has the Sparkfall screen (the list of chapters),
// the Home card, the portraits, and the Bench that chapters use: design a circuit on a
// blank board, predict first, then power on and check it against a strict spec.
// Chapters and the notebook are in sparkfall-novel.js.
EB.screen("sparkfall", function (root) {
  const { $, esc } = EB;
  const SF = EB.SF, Sim = EB.Sim, M = EB.M;
  const state = () => Object.assign({ m: {}, salvage: 20, bosses: {}, rig: [] }, EB.get("sf", {}));
  const save = (s) => EB.set("sf", s);
  const prog = (id) => state().m[id] || {};
  const setProg = (id, patch) => { const s = state(); s.m[id] = Object.assign(s.m[id] || {}, patch); save(s); return s.m[id]; };
  const clone = (x) => JSON.parse(JSON.stringify(x));
  let stopAnim = null;
  Object.assign(SF.CAST, EB.SFN.CAST);

  EB.sfHomeCard = () => {
    const nc = novel.nextCh();
    if (!nc) return `<a class="card sf-home" href="#sparkfall"><small>⚡ Sparkfall · the novel</small><b>You've read every chapter</b><span class="hint">Go back to any chapter, or open Juno's notebook.</span><span class="btn">Open →</span></a>`;
    const read = ((state().novel || {}).ch || {})[nc.n];
    return `<a class="card sf-home" href="#sparkfall/ch/${nc.n}"><small>⚡ Sparkfall · the novel</small><b>${read ? "Keep reading: " : ""}Chapter ${nc.n}: ${esc(nc.title)}</b><span class="hint">A story where your circuits, sums and code save a city.</span><span class="btn">${read || nc.n > 1 ? "Continue →" : "Start reading →"}</span></a>`;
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
  const novel = EB.sfNovel({ root, state, save, panels, face, prog, benchStep: (...a) => benchStep(...a) });

  // The stand-alone missions are now part of the novel. Old links open the chapter with the same gadget.
  const MOVED = { wake: 1, units: 1, torch: 2, bands: 2, fuse: 3, heat: 3, beacon: 5, visor: 6, wings: 7, junction: 8 };

  // ---------- Router ----------
  function render() {
    if (stopAnim) { stopAnim(); stopAnim = null; }
    const parts = location.hash.slice(1).split("/");
    if (parts[1] === "m" && MOVED[parts[2]]) { location.replace("#sparkfall/ch/" + MOVED[parts[2]]); return; }
    if (parts[1] === "ch" && EB.SFN.byN[parts[2]]) return novel.chapter(+parts[2]);
    if (parts[1] === "notebook") return novel.notebook();
    hub();
  }
  EB.onShow("sparkfall", render);
  window.addEventListener("hashchange", () => { if (!location.hash.startsWith("#sparkfall") && stopAnim) { stopAnim(); stopAnim = null; } });

  // ---------- Hub ----------
  function hub() {
    const { big, rows } = novel.hubSection();
    root.innerHTML = `<div class="sf-banner"><canvas id="sf-sky" aria-hidden="true"></canvas><div><p class="hint">The novel</p><h1>⚡ Sparkfall</h1>
        <p>Brightwater listens for people with Sparks, and Juno Vale is hiding one. She repairs what other people throw away. Every gadget in the story is a real circuit, and you design it with her.</p></div></div>
      ${big}${rows}
      <p class="hint center">Chapters teach the same lessons as the guide, and progress counts in both.</p>`;
    sky($("#sf-sky"));
  }

  // ---------- The Bench ----------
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
  const specTable = (rows) => `<table class="sf-spec">${rows.map((r) => `<tr class="${r.ok ? "ok" : "bad"}"><td>${r.ok ? "✔" : "✘"}</td><th>${esc(r.label)}</th><td>${esc(r.value)}</td><td class="hint">${esc(r.need)}</td></tr>`).join("")}</table>`;

  function benchStep(m, st, el, complete, already, goNext) {
    const B = m.bench, p = prog(m.id);
    // A chapter can have more than one Bench on the page, so look only inside this one.
    const $ = (sel, c) => EB.$(sel, c || el), $$ = (sel) => EB.$$(sel, el);
    const names = { wire: "➖ Wire", bat: "🔋 Battery", res: "〰️ Resistor", led: "💡 LED", lamp: "🔆 Lamp", sw: "🔘 Switch", fuse: "🧯 Fuse" };
    el.innerHTML = `<div class="card"><p><b>Goal.</b> ${esc(B.goal)}</p><p class="hint">Done when: ${B.spec.map(esc).join("; ")}.</p></div>
      <div class="tools" id="bn-tools">${B.tools.map((t, j) => `<button data-t="${t}"${j === 0 ? ` class="on"` : ""}>${names[t]}</button>`).join("")}<button data-t="edit">✋ Select</button><button data-t="erase">🧽 Erase</button></div>
      <div class="sb-split"><div class="sb-left"><div class="boardwrap"><canvas id="bn-cv"></canvas></div></div>
      <div class="sb-right">
        <div class="card sf-predict"><label>🧮 Predict first: <b>${esc(B.predict.label)}</b><div class="row ans"><input id="bn-pred" inputmode="text" autocomplete="off" placeholder="a number or a sum" value="${esc(p.pred || "")}"><span class="unit">${esc(B.predict.u)}</span></div></label>
          <p class="hint">Work it out from your design before you power on. A design only passes if your prediction is within 10%.</p>
          <div class="row"><button class="btn" id="bn-power">⚡ Power on</button><button class="btn small ghost" id="bn-hint">💡 OHMI hint (free)</button><button class="btn small ghost" id="bn-wb">✏️ Work it out</button></div></div>
        <div id="bn-edit" class="card" hidden></div>
        <div id="bn-out"></div><div id="bn-hints"></div><div id="bn-stuck"></div>
      </div></div>`;
    const board = new Sim.Board($("#bn-cv"), { cols: B.cols, rows: B.rows, onTap });
    board.comps = clone(p.draft || p.design || (B.was && prog(B.was).design) || []);
    let tool = B.tools[0], powered = false, last = null;
    const designKey = (comps) => JSON.stringify(comps.map(({ t, a, b, v, col, on }) => [t, a, b, v, col, on]));
    if (p.predLock && p.predLock.key === designKey(board.comps)) last = p.predLock;
    const out = $("#bn-out");
    $$("#bn-tools button").forEach((b) => b.onclick = () => { tool = b.dataset.t; $$("#bn-tools button").forEach((x) => x.classList.toggle("on", x === b)); board.pending = null; board.sel = null; $("#bn-edit").hidden = true; });
    $("#bn-wb").onclick = () => EB.Board.open();
    const showHints = () => { const n = prog(m.id).hints || 0; $("#bn-hints").innerHTML = B.hints.slice(0, n).map((h, j) => `<p class="tip">💡 <b>OHMI, hint ${j + 1}.</b> ${esc(h)}</p>`).join(""); $("#bn-hint").hidden = n >= B.hints.length; };
    showHints();
    $("#bn-hint").onclick = () => {
      setProg(m.id, { hints: (prog(m.id).hints || 0) + 1 }); showHints();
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
        ${pass ? `<button class="btn" id="bn-go">🚀 Lock in the design</button>` : `<p class="hint">Every line must pass. Change the design (or your sums) and power on again.</p>`}</div>`;
      if (d.failed.length && !quiet) EB.toast("💨 Something burnt out! See what happened.");
      const fx = $("#bn-fix"); if (fx) fx.onclick = () => { board.comps.forEach((c) => { c.blown = false; }); changed(); };
      const go = $("#bn-go");
      if (go) go.onclick = () => { setProg(m.id, { design: clone(board.comps).map((c) => Object.assign(c, { blown: undefined })), passedTests: prog(m.id).tests }); complete("Design locked in"); goNext(); };
    }
    // Nobody gets trapped: after 3 failed tests OHMI works a version with different
    // numbers; after 5, Patch's note puts a working design on the Bench (marked assisted).
    function stuck() {
      const f = prog(m.id).fails || 0, box = $("#bn-stuck");
      if (!box) return;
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
    if (!p.draft && !p.design && board.comps.length) out.insertAdjacentHTML("afterbegin", `<p class="hint">Your design from the old Bench mission is here to start you off. Make your prediction and power it on.</p>`);
    let run = true, t0 = 0;
    const cv = $("#bn-cv"), before = stopAnim;
    const loop = (t) => { if (!run || !cv.isConnected) return; board.draw(Math.min(50, t - (t0 || t))); t0 = t; requestAnimationFrame(loop); };
    requestAnimationFrame(loop); board.resize();
    stopAnim = () => { run = false; if (before) before(); };
  }

  // ---------- The skyline (drawn in code) ----------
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
});
