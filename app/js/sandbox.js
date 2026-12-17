// Circuit sandbox: build on a grid, watch current flow, measure with a meter.
EB.screen("sandbox", function (root) {
  const { $, $$, esc } = EB;
  const S = EB.Sim;
  root.innerHTML = `
    <h1>🧪 Circuit sandbox</h1>
    <p class="lead">Tap a part, then tap two dots next to each other to place it. Yellow dots show current flowing.</p>
    <div class="tools" id="sb-tools">
      <button data-t="wire" class="on">➖ Wire</button><button data-t="res">〰️ Resistor</button>
      <button data-t="led">💡 LED</button><button data-t="bat">🔋 Battery</button>
      <button data-t="sw">🔘 Switch</button><button data-t="meter">📟 Meter</button>
      <button data-t="edit">✋ Select</button><button data-t="erase">🧽 Erase</button>
    </div>
    <div class="boardwrap"><canvas id="sb-cv"></canvas></div>
    <div id="sb-meter" class="meter" hidden></div>
    <div id="sb-edit" class="card" hidden></div>
    <div id="sb-status"></div>
    <div class="row">
      <select id="sb-preset"><option value="">Load an example…</option>
        <option value="led">LED + resistor</option><option value="switch">Switch an LED</option>
        <option value="divider">Voltage divider</option><option value="parallel">LEDs in parallel</option>
        <option value="series">LEDs in series</option><option value="nores">⚠ LED with no resistor</option></select>
      <button class="btn small ghost" id="sb-clear">Clear board</button>
    </div>
    <details class="card"><summary>How it works</summary>
      <p>The sandbox solves your circuit with <b>Ohm's law</b> (V = I × R) and <b>Kirchhoff's current law</b> (current into a junction = current out) at every dot, the same maths real simulators like Falstad and SPICE use.</p>
      <p>LEDs only conduct once the voltage across them reaches their <b>forward voltage</b>: about 2 V for red, 3 V for blue and white. Past that, current rises fast, which is why they need a resistor.</p>
      <p>The battery's + end is the first dot you tap.</p></details>`;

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
    const c = { t: tool, a, b };
    if (tool === "res") c.v = 220;
    if (tool === "bat") c.v = 5;
    if (tool === "led") c.col = "red";
    if (tool === "sw") c.on = false;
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
    const names = { wire: "Wire", res: "Resistor", led: "LED", bat: "Battery", sw: "Switch" };
    h += `<h3>${names[c.t]}</h3><p>Voltage across it: <b>${S.fmtV(Math.abs(vd))}</b> · Current through it: <b>${S.fmtI(I)}</b></p>`;
    if (c.t === "res") {
      h += `<label>Value <select id="ed-v">${S.RVALUES.map((v) => `<option value="${v}"${v === c.v ? " selected" : ""}>${EB.Colour.fmt(v)}</option>`).join("")}</select></label>`;
      if (Math.abs(I) > 1e-6) h += `<p class="tip">Ohm's law check: V = I × R → ${S.fmtI(I)} × ${EB.Colour.fmt(c.v)} = <b>${S.fmtV(Math.abs(I) * c.v)}</b>. Power: ${(I * I * c.v * 1000).toFixed(1)} mW${I * I * c.v > 0.25 ? ` <span class="warn">— over a normal ¼ W resistor's limit, it would get hot!</span>` : " (a ¼ W resistor handles up to 250 mW)"}.</p>`;
    }
    if (c.t === "bat") h += `<label>Voltage <select id="ed-v">${[1.5, 3, 3.3, 3.7, 4.5, 5, 9, 12].map((v) => `<option${v === c.v ? " selected" : ""}>${v}</option>`).join("")}</select></label>`;
    if (c.t === "led") {
      h += `<label>Colour <select id="ed-col">${Object.keys(S.LED).map((k) => `<option${k === c.col ? " selected" : ""}>${k}</option>`).join("")}</select></label>`;
      h += `<p class="tip">A ${c.col} LED needs about ${S.LED[c.col].vf} V before it turns on. Safe current: 5 to 20 mA.${c.blown ? " This one is blown: delete it and add a resistor in series next time." : ""}</p>`;
    }
    if (c.t === "sw") h += `<button class="btn small" id="ed-tog">${c.on ? "Open (off)" : "Close (on)"}</button>`;
    h += `<div class="row">${["led", "bat"].includes(c.t) ? `<button class="btn small ghost" id="ed-flip">⇄ Turn round</button>` : ""}<button class="btn small ghost" id="ed-del">🗑 Delete</button><button class="btn small ghost" id="ed-x">Done</button></div>`;
    el.innerHTML = h; el.hidden = false;
    const v = $("#ed-v"); if (v) v.onchange = () => { c.v = +v.value; changed(); };
    const col = $("#ed-col"); if (col) col.onchange = () => { c.col = col.value; changed(); };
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

  let litOnce = false;
  function changed() {
    const res = board.solve();
    // Blow LEDs that take too much current, then solve again without them.
    let pop = false;
    board.comps.forEach((c, i) => { if (c.t === "led" && !c.blown && res.cur[i] > S.LED_MAX) { c.blown = true; pop = true; } });
    if (pop) { board.solve(); EB.toast("💨 Pop! An LED took too much current and burnt out."); EB.bump("blown"); }
    status();
    EB.set("circuit", board.comps);
    if (board.sel != null) edit();
    if (tool === "meter") meter();
  }
  function status() {
    const res = board.res, out = [];
    board.comps.forEach((c, i) => {
      const I = res.cur[i];
      if (c.t === "bat" && Math.abs(I) > 2) out.push(`<p class="warn">⚠ <b>Short circuit!</b> ${S.fmtI(I)} is pouring out of the battery with almost nothing to slow it down. A real battery would get hot fast. Find the wire that goes straight from + to −.</p>`);
      if (c.t === "led" && c.blown) out.push(`<p class="warn">💨 This ${c.col} LED is blown. With nothing to limit it, current shot past 30 mA. Delete it and put a resistor in series: (battery V − ${S.LED[c.col].vf} V) ÷ 0.015 A gives a safe value.</p>`);
      if (c.t === "led" && !c.blown) {
        if (I > 0.02) out.push(`<p class="warn">⚠ ${c.col} LED: ${S.fmtI(I)}. Too bright, it won't last. Use a bigger resistor.</p>`);
        else if (I > 0.002) { out.push(`<p class="ok">✔ ${c.col} LED: ${S.fmtI(I)}. Safe and lit.</p>`); if (!litOnce) { litOnce = true; EB.bump("lit"); EB.addXP(20, "LED lit safely"); } }
        else if (I > 1e-5) out.push(`<p>${c.col} LED: ${S.fmtI(I)}, very dim. Try a smaller resistor.</p>`);
      }
    });
    if (out.some((x) => x.includes("Short")) && !status.shorted) { status.shorted = true; EB.bump("shorts"); }
    $("#sb-status").innerHTML = out.join("") || `<p class="hint">Nothing flowing yet. Current needs a complete loop from the battery's + back to its −.</p>`;
  }

  function preset(name) {
    const W = (a, b) => ({ t: "wire", a, b });
    const P = {
      led: [{ t: "bat", a: [1, 2], b: [1, 3], v: 5 }, W([1, 2], [1, 1]), W([1, 1], [2, 1]), { t: "res", a: [2, 1], b: [3, 1], v: 220 }, W([3, 1], [4, 1]), W([4, 1], [4, 2]), { t: "led", a: [4, 2], b: [4, 3], col: "red" }, W([4, 3], [4, 4]), W([4, 4], [1, 4]), W([1, 4], [1, 3])],
      switch: [{ t: "bat", a: [1, 2], b: [1, 3], v: 3 }, W([1, 2], [1, 1]), { t: "sw", a: [1, 1], b: [2, 1], on: false }, { t: "res", a: [2, 1], b: [3, 1], v: 100 }, W([3, 1], [4, 1]), W([4, 1], [4, 2]), { t: "led", a: [4, 2], b: [4, 3], col: "green" }, W([4, 3], [4, 4]), W([4, 4], [1, 4]), W([1, 4], [1, 3])],
      divider: [{ t: "bat", a: [1, 2], b: [1, 3], v: 9 }, W([1, 2], [1, 1]), W([1, 1], [3, 1]), { t: "res", a: [3, 1], b: [3, 2], v: 10000 }, { t: "res", a: [3, 2], b: [3, 3], v: 10000 }, W([3, 3], [3, 4]), W([3, 4], [1, 4]), W([1, 4], [1, 3])],
      parallel: [{ t: "bat", a: [0, 2], b: [0, 3], v: 5 }, W([0, 2], [0, 1]), W([0, 1], [1, 1]), { t: "res", a: [1, 1], b: [2, 1], v: 330 }, { t: "res", a: [1, 1], b: [1, 2], v: 330 }, W([2, 1], [4, 1]), W([4, 1], [4, 2]), W([1, 2], [2, 2]), { t: "led", a: [2, 2], b: [2, 3], col: "blue" }, { t: "led", a: [4, 2], b: [4, 3], col: "yellow" }, W([2, 3], [2, 4]), W([4, 3], [4, 4]), W([4, 4], [0, 4]), W([0, 4], [0, 3])],
      series: [{ t: "bat", a: [1, 2], b: [1, 3], v: 9 }, W([1, 2], [1, 1]), { t: "res", a: [1, 1], b: [2, 1], v: 220 }, W([2, 1], [4, 1]), W([4, 1], [4, 2]), { t: "led", a: [4, 2], b: [4, 3], col: "red" }, { t: "led", a: [4, 3], b: [4, 4], col: "red" }, { t: "led", a: [4, 4], b: [4, 5], col: "red" }, W([4, 5], [1, 5]), W([1, 5], [1, 3])],
      nores: [{ t: "bat", a: [1, 2], b: [1, 3], v: 5 }, W([1, 2], [1, 1]), W([1, 1], [4, 1]), W([4, 1], [4, 2]), { t: "led", a: [4, 2], b: [4, 3], col: "red" }, W([4, 3], [4, 4]), W([4, 4], [1, 4]), W([1, 4], [1, 3])]
    };
    return JSON.parse(JSON.stringify(P[name]));
  }
  $("#sb-preset").onchange = (e) => { if (!e.target.value) return; board.comps = preset(e.target.value); board.sel = null; $("#sb-edit").hidden = true; changed(); e.target.value = ""; };
  $("#sb-clear").onclick = () => { board.comps = []; board.sel = null; board.probes = []; $("#sb-edit").hidden = true; changed(); };

  changed();
  let last = 0, running = false;
  function loop(t) { if (!running) return; board.draw(Math.min(50, t - (last || t))); last = t; requestAnimationFrame(loop); }
  EB.onShow("sandbox", () => { board.resize(); if (!running) { running = true; last = 0; requestAnimationFrame(loop); } });
  window.addEventListener("hashchange", () => { if (!location.hash.startsWith("#sandbox")) running = false; });
  void esc;
});
