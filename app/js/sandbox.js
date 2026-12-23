// Circuit sandbox: build on a grid, watch current flow, measure with a meter.
EB.screen("sandbox", function (root) {
  const { $, $$, esc } = EB;
  const S = EB.Sim;
  root.innerHTML = `
    <h1>🧪 Circuit sandbox</h1>
    <p class="lead">Tap a part, then tap two dots next to each other to place it. Yellow dots show current flowing. Push parts too far (or not far enough) and see what happens.</p>
    <div id="sb-mission" class="card mission" hidden></div>
    <div class="tools" id="sb-tools">
      <button data-t="wire" class="on">➖ Wire</button><button data-t="res">〰️ Resistor</button>
      <button data-t="led">💡 LED</button><button data-t="bat">🔋 Battery</button>
      <button data-t="sw">🔘 Switch</button><button data-t="lamp">🔆 Lamp</button>
      <button data-t="cap">🥫 Capacitor</button><button data-t="fuse">🧯 Fuse</button><button data-t="meter">📟 Meter</button>
      <button data-t="edit">✋ Select</button><button data-t="erase">🧽 Erase</button>
    </div>
    <div class="sb-split"><div class="sb-left">
    <div class="boardwrap"><canvas id="sb-cv"></canvas></div>
    </div><div class="sb-right">
    <div class="row">
      <select id="sb-preset"><option value="">Load an example…</option>
        <option value="led">LED + resistor</option><option value="switch">Switch an LED</option>
        <option value="divider">Voltage divider</option><option value="parallel">LEDs in parallel</option>
        <option value="series">LEDs in series</option><option value="lamps">Two lamps, one too weak</option>
        <optgroup label="See what goes wrong"><option value="nores">💥 LED with no resistor</option><option value="dim">🌑 Blue LED on too little voltage</option>
        <option value="hotres">🔥 Resistor too small for 9 V</option><option value="capback">💥 Capacitor in backwards</option>
        <option value="capvolt">💥 Capacitor rated too low</option><option value="fuse">⚡ Close the switch to short it: the fuse saves the day</option></optgroup></select>
      <button class="btn small ghost" id="sb-clear">Clear board</button>
      <button class="btn small ghost" id="sb-kicad">⬇️ Export to KiCad</button>
    </div>
    <div id="sb-meter" class="meter" hidden></div>
    <div id="sb-edit" class="card" hidden></div>
    <div id="sb-status"></div>
    <details class="card"><summary>How it works</summary>
      <p>The sandbox solves your circuit with <b>Ohm's law</b> (V = I × R) and <b>Kirchhoff's current law</b> (current into a junction = current out) at every dot, the same maths real simulators like Falstad and SPICE use.</p>
      <p>LEDs only conduct once the voltage across them reaches their <b>forward voltage</b>: about 2 V for red, 3 V for blue and white. Past that, current rises fast, which is why they need a resistor.</p>
      <p>The battery's + end is the first dot you tap.</p></details></div></div>`;

  const cv = $("#sb-cv");
  const board = new S.Board(cv, { cols: 6, rows: 7, onTap });
  let tool = "wire";
  const saved = EB.get("circuit", null);
  board.comps = saved || preset("led");

  $$("#sb-tools button").forEach((b) => b.onclick = () => {
    tool = b.dataset.t;
    $$("#sb-tools button").forEach((x) => x.classList.toggle("on", x === b));
    board.pending = null; board.sel = null; board.probes = [];
    $("#sb-meter").hidden = tool !== "meter";
    $("#sb-edit").hidden = true;
    if (tool === "meter") meter();
  });

  function adjacent(a, b) { return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1; }
  function straight(a, b) { return (a[0] === b[0]) !== (a[1] === b[1]); }
  function onTap(h) {
    if (tool === "meter") {
      if (!h.node) return;
      board.probes = board.probes.length >= 2 ? [h.node] : [...board.probes, h.node];
      meter(); return;
    }
    if (tool === "erase") {
      if (h.comp != null) { board.comps.splice(h.comp, 1); changed(); }
      return;
    }
    if (tool === "edit" || (h.comp != null && !h.node)) {
      if (h.comp != null) {
        const c = board.comps[h.comp];
        if (c.t === "sw" && tool !== "edit") { c.on = !c.on; changed(); return; }
        board.sel = h.comp; edit();
      }
      return;
    }
    if (!h.node) return;
    if (!board.pending) { board.pending = h.node; return; }
    const a = board.pending, b = h.node;
    if (a[0] === b[0] && a[1] === b[1]) { board.pending = null; return; }
    const ok = tool === "wire" ? straight(a, b) : adjacent(a, b);
    if (!ok) { EB.toast(tool === "wire" ? "Wires go in straight lines" : "Parts fit between two neighbouring dots"); board.pending = h.node; return; }
    if (tool === "wire") {
      // Long wires are laid as one-dot segments, so they connect to every dot they pass.
      const dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]);
      for (let p = a; p[0] !== b[0] || p[1] !== b[1];) { const q = [p[0] + dx, p[1] + dy]; board.comps.push({ t: "wire", a: p, b: q }); p = q; }
      board.pending = b; changed(); return;
    }
    const c = { t: tool, a, b };
    if (tool === "res") c.v = 220;
    if (tool === "bat") c.v = 5;
    if (tool === "led") c.col = "red";
    if (tool === "sw") c.on = false;
    if (tool === "lamp") { c.v = 6; c.p = 0.5; }
    if (tool === "cap") { c.uf = 100; c.rv = 16; c.pol = true; }
    if (tool === "fuse") c.v = 0.1;
    board.comps.push(c);
    board.pending = tool === "wire" ? b : null;
    changed();
  }

  function edit() {
    const i = board.sel, c = board.comps[i], el = $("#sb-edit");
    if (c == null) { el.hidden = true; return; }
    const res = board.res, I = res ? res.cur[i] : 0;
    const vd = res ? res.v(c.a) - res.v(c.b) : 0;
    let h = "";
    const names = { wire: "Wire", res: "Resistor", led: "LED", bat: "Battery", sw: "Switch", lamp: "Lamp", cap: "Capacitor", fuse: "Fuse" };
    h += `<h3>${names[c.t]}</h3><p>Voltage across it: <b>${S.fmtV(Math.abs(vd))}</b> · Current through it: <b>${S.fmtI(I)}</b></p>`;
    if (c.t === "res") {
      h += `<label>Value <select id="ed-v">${S.RVALUES.map((v) => `<option value="${v}"${v === c.v ? " selected" : ""}>${EB.Colour.fmt(v)}</option>`).join("")}</select></label>`;
      if (Math.abs(I) > 1e-6) h += `<p class="tip">Ohm's law check: V = I × R → ${S.fmtI(I)} × ${EB.Colour.fmt(c.v)} = <b>${S.fmtV(Math.abs(I) * c.v)}</b>. Power: ${(I * I * c.v * 1000).toFixed(1)} mW${I * I * c.v > 0.25 ? ` <span class="warn">— over a normal ¼ W resistor's limit, it would get hot!</span>` : " (a ¼ W resistor handles up to 250 mW)"}.</p>`;
    }
    if (c.t === "res") h += `<label>Power rating <select id="ed-w">${[0.125, 0.25, 0.5, 1, 2, 5].map((w) => `<option value="${w}"${w === (c.w || 0.25) ? " selected" : ""}>${S.fmtW(w)}</option>`).join("")}</select></label>`;
    if (c.t === "lamp") h += `<label>Lamp rating <select id="ed-v">${[1.5, 3, 6, 12].map((v) => `<option value="${v}"${v === c.v ? " selected" : ""}>${v} V, 0.5 W</option>`).join("")}</select></label><p class="tip">A ${c.v} V lamp is about ${Math.round(S.lampR(c))} Ω. Give it ${c.v} V for full brightness. Less is dim; much more snaps the filament.</p>`;
    if (c.t === "fuse") h += `<label>Fuse rating <select id="ed-v">${[0.05, 0.1, 0.25, 0.5, 1, 3].map((v) => `<option value="${v}"${v === c.v ? " selected" : ""}>${S.fmtI(v)}</option>`).join("")}</select></label><p class="tip">A fuse is a deliberately weak link. If the current goes over its rating, it melts and opens the circuit before anything else is damaged.</p>`;
    if (c.t === "cap") h += `<label>Capacitance <select id="ed-uf">${[1, 10, 100, 470, 1000].map((v) => `<option value="${v}"${v === c.uf ? " selected" : ""}>${v} µF</option>`).join("")}</select></label>
      <label>Voltage rating <select id="ed-rv">${[6.3, 10, 16, 25, 50].map((v) => `<option value="${v}"${v === c.rv ? " selected" : ""}>${v} V</option>`).join("")}</select></label>
      <label><input type="checkbox" id="ed-pol"${c.pol ? " checked" : ""}> Electrolytic (has + and −)</label>
      <p class="tip">Capacitors block steady DC once charged. Electrolytics must go the right way round (+ end to the higher voltage), and every capacitor must be rated above the voltage across it.</p>`;
    if (c.blown) h += `<p class="warn">This part is destroyed. Tap <b>Repair</b> to replace it.</p><button class="btn small" id="ed-fix">🛠 Repair</button>`;
    if (c.t === "bat") h += `<label>Voltage <select id="ed-v">${[1.5, 3, 3.3, 3.7, 4.5, 5, 9, 12].map((v) => `<option${v === c.v ? " selected" : ""}>${v}</option>`).join("")}</select></label>`;
    if (c.t === "led") {
      h += `<label>Colour <select id="ed-col">${Object.keys(S.LED).map((k) => `<option${k === c.col ? " selected" : ""}>${k}</option>`).join("")}</select></label>`;
      h += `<p class="tip">A ${c.col} LED needs about ${S.LED[c.col].vf} V before it turns on. Safe current: 5 to 20 mA.${c.blown && !(mission && mission.design) ? " This one is blown: delete it and add a resistor in series next time." : ""}</p>`;
    }
    if (c.t === "sw") h += `<button class="btn small" id="ed-tog">${c.on ? "Open (off)" : "Close (on)"}</button>`;
    h += `<div class="row">${["led", "bat", "cap"].includes(c.t) ? `<button class="btn small ghost" id="ed-flip">⇄ Turn round</button>` : ""}<button class="btn small ghost" id="ed-del">🗑 Delete</button><button class="btn small ghost" id="ed-x">Done</button></div>`;
    el.innerHTML = h; el.hidden = false;
    const v = $("#ed-v"); if (v) v.onchange = () => { c.v = +v.value; changed(); };
    const col = $("#ed-col"); if (col) col.onchange = () => { c.col = col.value; changed(); };
    const w = $("#ed-w"); if (w) w.onchange = () => { c.w = +w.value; changed(); };
    const uf = $("#ed-uf"); if (uf) uf.onchange = () => { c.uf = +uf.value; changed(); };
    const rv = $("#ed-rv"); if (rv) rv.onchange = () => { c.rv = +rv.value; changed(); };
    const pol = $("#ed-pol"); if (pol) pol.onchange = () => { c.pol = pol.checked; changed(); };
    const fix = $("#ed-fix"); if (fix) fix.onclick = () => { c.blown = false; changed(); };
    const tog = $("#ed-tog"); if (tog) tog.onclick = () => { c.on = !c.on; changed(); };
    const fl = $("#ed-flip"); if (fl) fl.onclick = () => { [c.a, c.b] = [c.b, c.a]; changed(); };
    $("#ed-del").onclick = () => { board.comps.splice(i, 1); board.sel = null; el.hidden = true; changed(); };
    $("#ed-x").onclick = () => { board.sel = null; el.hidden = true; };
  }

  function meter() {
    const el = $("#sb-meter"), res = board.res, p = board.probes;
    if (!p.length) { el.innerHTML = `<div class="lcd">— — —</div><p>Tap a dot for the red (+) probe, then another for the black (−) probe. With one probe, black is on the battery's − end (0 V).</p>`; return; }
    if (!res || !p.every((x) => res.has(x))) { el.innerHTML = `<div class="lcd">OL</div><p>That dot isn't connected to anything.</p>`; return; }
    const v = res.v(p[0]) - (p[1] ? res.v(p[1]) : 0);
    el.innerHTML = `<div class="lcd">${v.toFixed(2)} V</div><p>${p[1] ? "Voltage between the red and black probes." : "Voltage at the red probe compared with 0 V."} A meter on V measures the <b>difference</b> between two points: that's why voltage is "across" a part.</p>`;
    if (p.length === 2) EB.bump("probes");
  }

  let litOnce = false, shortOnce = false;
  function changed() {
    // Solve, then let overloaded parts fail one round at a time (a failure can overload something else).
    // Messages about what just failed are kept; the rest describe the circuit as it is now.
    let res = board.solve(), msgs = [], failedAny = false;
    const broke = [];
    for (let round = 0; round < 6; round++) {
      const d = S.damage(board.comps, res);
      msgs = d.msgs;
      if (!d.failed.length) break;
      failedAny = true;
      broke.push(...d.msgs.filter((m) => m[0] === "bad"));
      d.failed.forEach((i) => board.puff(i));
      d.failed.forEach((i) => { const c = board.comps[i]; if (c.t === "led") EB.bump("blown"); else EB.bump("burnt"); });
      res = board.solve();
    }
    msgs = broke.concat(msgs.filter((m) => m[0] !== "bad"));
    if (failedAny) EB.toast("💨 Something burnt out! See what happened below.");
    status(msgs);
    if (mission && mission.design) { mission.onSave(board.comps); $("#ms-out").innerHTML = ""; } else if (mission) checkMission(res); else EB.set("circuit", board.comps);
    if (board.sel != null) edit();
    if (tool === "meter") meter();
  }
  function status(msgs) {
    const dead = board.comps.filter((c) => c.blown).length;
    if (msgs.some((m) => /Short circuit/.test(m[1])) && !shortOnce) { shortOnce = true; EB.bump("shorts"); }
    if (msgs.some((m) => m[0] === "ok" && /LED/.test(m[1])) && !litOnce) { litOnce = true; EB.bump("lit"); EB.addXP(20, "LED lit safely"); }
    const order = { bad: 0, warn: 1, "": 2, ok: 3 };
    msgs.sort((x, y) => order[x[0]] - order[y[0]]);
    // On a design task, say what happened but not how to fix it: that's for the review, if asked.
    if (mission && mission.design) msgs = dead ? [["bad", "💥 Something burnt out. Which part, and what was going through it?"]] : [["", "Try your switches and the meter, then ask for a review."]];
    $("#sb-status").innerHTML = (msgs.map(([k, t]) => `<p class="${k === "bad" ? "bad" : k}">${t}</p>`).join("") ||
      `<p class="hint">Nothing flowing yet. Current needs a complete loop from the battery's + back to its −.</p>`) +
      (dead ? `<button class="btn small" id="sb-repair">🛠 Replace ${dead} burnt part${dead > 1 ? "s" : ""}</button>` : "");
    const rp = $("#sb-repair"); if (rp) rp.onclick = () => { board.comps.forEach((c) => { c.blown = false; }); changed(); };
  }

  function preset(name) {
    const W = (a, b) => ({ t: "wire", a, b });
    const P = {
      led: [{ t: "bat", a: [1, 2], b: [1, 3], v: 5 }, W([1, 2], [1, 1]), W([1, 1], [2, 1]), { t: "res", a: [2, 1], b: [3, 1], v: 220 }, W([3, 1], [4, 1]), W([4, 1], [4, 2]), { t: "led", a: [4, 2], b: [4, 3], col: "red" }, W([4, 3], [4, 4]), W([4, 4], [1, 4]), W([1, 4], [1, 3])],
      switch: [{ t: "bat", a: [1, 2], b: [1, 3], v: 3 }, W([1, 2], [1, 1]), { t: "sw", a: [1, 1], b: [2, 1], on: false }, { t: "res", a: [2, 1], b: [3, 1], v: 100 }, W([3, 1], [4, 1]), W([4, 1], [4, 2]), { t: "led", a: [4, 2], b: [4, 3], col: "green" }, W([4, 3], [4, 4]), W([4, 4], [1, 4]), W([1, 4], [1, 3])],
      divider: [{ t: "bat", a: [1, 2], b: [1, 3], v: 9 }, W([1, 2], [1, 1]), W([1, 1], [3, 1]), { t: "res", a: [3, 1], b: [3, 2], v: 10000 }, { t: "res", a: [3, 2], b: [3, 3], v: 10000 }, W([3, 3], [3, 4]), W([3, 4], [1, 4]), W([1, 4], [1, 3])],
      parallel: [{ t: "bat", a: [0, 2], b: [0, 3], v: 5 }, W([0, 2], [0, 1]), W([0, 1], [1, 1]), { t: "res", a: [1, 1], b: [2, 1], v: 330 }, { t: "res", a: [1, 1], b: [1, 2], v: 330 }, W([2, 1], [4, 1]), W([4, 1], [4, 2]), W([1, 2], [2, 2]), { t: "led", a: [2, 2], b: [2, 3], col: "blue" }, { t: "led", a: [4, 2], b: [4, 3], col: "yellow" }, W([2, 3], [2, 4]), W([4, 3], [4, 4]), W([4, 4], [0, 4]), W([0, 4], [0, 3])],
      series: [{ t: "bat", a: [1, 2], b: [1, 3], v: 9 }, W([1, 2], [1, 1]), { t: "res", a: [1, 1], b: [2, 1], v: 220 }, W([2, 1], [4, 1]), W([4, 1], [4, 2]), { t: "led", a: [4, 2], b: [4, 3], col: "red" }, { t: "led", a: [4, 3], b: [4, 4], col: "red" }, { t: "led", a: [4, 4], b: [4, 5], col: "red" }, W([4, 5], [1, 5]), W([1, 5], [1, 3])],
      hotres: [{ t: "bat", a: [1, 2], b: [1, 3], v: 9 }, W([1, 2], [1, 1]), W([1, 1], [2, 1]), { t: "res", a: [2, 1], b: [3, 1], v: 100, w: 0.25 }, W([3, 1], [4, 1]), W([4, 1], [4, 4]), W([4, 4], [1, 4]), W([1, 4], [1, 3])],
      capback: [{ t: "bat", a: [1, 2], b: [1, 3], v: 12 }, W([1, 2], [1, 1]), W([1, 1], [3, 1]), W([3, 1], [3, 2]), { t: "cap", a: [3, 3], b: [3, 2], uf: 100, rv: 16, pol: true }, W([3, 3], [3, 4]), W([3, 4], [1, 4]), W([1, 4], [1, 3])],
      capvolt: [{ t: "bat", a: [1, 2], b: [1, 3], v: 12 }, W([1, 2], [1, 1]), W([1, 1], [3, 1]), W([3, 1], [3, 2]), { t: "cap", a: [3, 2], b: [3, 3], uf: 470, rv: 6.3, pol: true }, W([3, 3], [3, 4]), W([3, 4], [1, 4]), W([1, 4], [1, 3])],
      lamps: [{ t: "bat", a: [0, 2], b: [0, 3], v: 6 }, W([0, 2], [0, 1]), W([0, 1], [4, 1]), { t: "lamp", a: [2, 1], b: [2, 2], v: 6, p: 0.5 }, { t: "lamp", a: [4, 1], b: [4, 2], v: 3, p: 0.5 }, W([2, 2], [2, 4]), W([4, 2], [4, 4]), W([4, 4], [0, 4]), W([0, 4], [0, 3])],
      fuse: [{ t: "bat", a: [1, 2], b: [1, 3], v: 9 }, W([1, 2], [1, 1]), { t: "fuse", a: [1, 1], b: [2, 1], v: 0.1 }, W([2, 1], [3, 1]), W([3, 1], [4, 1]), W([4, 1], [4, 2]), { t: "lamp", a: [4, 2], b: [4, 3], v: 12, p: 0.5 }, W([4, 3], [4, 4]), W([4, 4], [3, 4]), W([3, 4], [1, 4]), W([1, 4], [1, 3]), { t: "sw", a: [3, 1], b: [3, 2], on: false }, W([3, 2], [3, 4])],
      dim: [{ t: "bat", a: [1, 2], b: [1, 3], v: 3 }, W([1, 2], [1, 1]), W([1, 1], [2, 1]), { t: "res", a: [2, 1], b: [3, 1], v: 4700 }, W([3, 1], [4, 1]), W([4, 1], [4, 2]), { t: "led", a: [4, 2], b: [4, 3], col: "blue" }, W([4, 3], [4, 4]), W([4, 4], [1, 4]), W([1, 4], [1, 3])],
      nores: [{ t: "bat", a: [1, 2], b: [1, 3], v: 5 }, W([1, 2], [1, 1]), W([1, 1], [4, 1]), W([4, 1], [4, 2]), { t: "led", a: [4, 2], b: [4, 3], col: "red" }, W([4, 3], [4, 4]), W([4, 4], [1, 4]), W([1, 4], [1, 3])]
    };
    return JSON.parse(JSON.stringify(P[name]));
  }
  $("#sb-preset").onchange = (e) => { if (!e.target.value) return; board.comps = preset(e.target.value); board.sel = null; $("#sb-edit").hidden = true; changed(); e.target.value = ""; };
  $("#sb-clear").onclick = () => { board.comps = []; board.sel = null; board.probes = []; $("#sb-edit").hidden = true; changed(); };

  // ---------- Missions: boss fights and challenges ----------
  // A mission loads its own circuit and goal; your own circuit is kept safe until you leave.
  let mission = null;
  function startMission(m) {
    mission = Object.assign({ won: false }, m);
    board.comps = JSON.parse(JSON.stringify(m.comps || []));
    board.sel = null; board.probes = []; $("#sb-edit").hidden = true;
    const el = $("#sb-mission");
    el.innerHTML = `<p class="hint">${esc(m.kind || "Mission")}</p><h3>${esc(m.title)}</h3><p>${esc(m.goal)}</p>${m.rules ? `<p class="hint">Rules: ${esc(m.rules)}</p>` : ""}
      ${m.intro || ""}<div class="row">${m.design ? `<button class="btn small" id="ms-review">🔍 Here's my design. What do you think?</button>` : ""}<button class="btn small ghost" id="ms-reset">↺ Start again</button>${m.design ? "" : `<button class="btn small ghost" id="ms-hint">💡 Hint</button>`}<button class="btn small ghost" id="ms-exit">✕ Leave</button></div><div id="ms-out"></div>`;
    el.hidden = false; $("#sb-preset").hidden = !!m.design; // ready-made examples would give a design task away
    $("#ms-reset").onclick = () => startMission(m.design ? Object.assign({}, m, { comps: [] }) : m);
    const rv = $("#ms-review");
    if (rv) {
      PCBCheck.style();
      const out = $("#ms-out"); out.setAttribute("aria-live", "polite");
      out.onclick = PCBCheck.onTap;
      rv.onclick = () => { const items = m.design.review(board.comps); out.innerHTML = PCBCheck.html({ items }); m.onReview(items); };
    }
    const hb = $("#ms-hint"); if (hb) hb.onclick = () => { $("#ms-out").innerHTML = `<p class="hint">💡 ${m.hint}</p>`; };
    $("#ms-exit").onclick = () => { endMission(); };
    changed();
  }
  function endMission() {
    const back = mission && mission.back;
    mission = null; $("#sb-mission").hidden = true; $("#sb-preset").hidden = false;
    board.comps = EB.get("circuit", null) || preset("led"); changed();
    if (back) location.hash = back;
  }
  function checkMission(res) {
    if (!mission || mission.won) return;
    let ok = false;
    try { ok = mission.check(board.comps, res); } catch (e) { ok = false; }
    if (!ok) return;
    mission.won = true;
    $("#ms-out").innerHTML = `<div class="ok">🏆 <b>Done!</b> ${mission.win || ""}</div>${mission.back ? `<button class="btn small" id="ms-back">Carry on →</button>` : ""}`;
    const b = $("#ms-back"); if (b) b.onclick = endMission;
    if (mission.onWin) mission.onWin();
    EB.toast("🏆 " + esc(mission.title) + " complete!", "badge");
  }
  EB.startMission = function (m) { EB.pendingMission = m; if (location.hash !== "#sandbox") location.hash = "sandbox"; else { EB.pendingMission = null; startMission(m); } };

  // ---------- Export to KiCad ----------
  // Joins every dot connected by wires or closed switches into nets, then writes a KiCad
  // netlist that the PCB editor can import (File → Import → Netlist).
  $("#sb-kicad").onclick = () => {
    if (!board.comps.some((c) => c.t !== "wire")) { EB.toast("Build a circuit first"); return; }
    const text = EB.kicadNetlist(board.comps);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    a.download = "sparkbench-circuit.net";
    document.body.appendChild(a); a.click(); a.remove();
    EB.toast("Saved sparkbench-circuit.net. In KiCad's PCB editor: File → Import → Netlist.");
    EB.bump("kicad");
  };

  changed();
  let last = 0, running = false;
  function loop(t) { if (!running) return; board.draw(Math.min(50, t - (last || t))); last = t; requestAnimationFrame(loop); }
  EB.onShow("sandbox", () => { if (EB.pendingMission) { const m = EB.pendingMission; EB.pendingMission = null; startMission(m); } board.resize(); if (!running) { running = true; last = 0; requestAnimationFrame(loop); } });
  window.addEventListener("hashchange", () => { if (!location.hash.startsWith("#sandbox")) running = false; });
  void esc;
});
