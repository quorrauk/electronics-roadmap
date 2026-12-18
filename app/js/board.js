// Whiteboard: draw your working, a calculator that understands 4.7k and 100n,
// and a searchable formula reference. Opens over any screen.
EB.Board = (function () {
  const { $, $$, esc } = EB;
  const REF = [
    ["Ohm's law", "V = I × R", "Voltage = current × resistance. I = V/R, R = V/I.", "basics"],
    ["Power", "P = V × I", "Also P = I²R and P = V²/R. Watts.", "basics"],
    ["Power", "E = P × t", "Energy (joules) = power × time (seconds). 1 Wh = 3,600 J.", "basics"],
    ["Series and parallel", "R = R1 + R2 + …", "Series resistors add.", "basics"],
    ["Series and parallel", "1/R = 1/R1 + 1/R2 + …", "Parallel. Two resistors: R = R1·R2/(R1 + R2).", "basics"],
    ["Voltage divider", "Vout = Vin × R2/(R1 + R2)", "R2 is the bottom resistor (to ground).", "basics"],
    ["LED resistor", "R = (Vs − Vf)/I", "Vf ≈ 2 V red/yellow/green, 3 V blue/white. I = 5–20 mA.", "basics"],
    ["Kirchhoff", "ΣI in = ΣI out", "KCL: current into a node equals current out.", "basics"],
    ["Kirchhoff", "ΣV around a loop = 0", "KVL: rises equal drops around any loop.", "basics"],
    ["Batteries", "hours ≈ mAh ÷ mA", "Expect ~80% of the rating. Wh = V × Ah.", "basics"],
    ["Capacitors", "Q = C × V", "Charge (coulombs) = capacitance × voltage.", "parts"],
    ["Capacitors", "E = ½CV²", "Energy stored in a capacitor.", "parts"],
    ["Capacitors", "C = C1 + C2 (parallel)", "In series: 1/C = 1/C1 + 1/C2.", "parts"],
    ["RC circuits", "τ = R × C", "63% after τ, ~99% after 5τ.", "parts"],
    ["RC circuits", "V = Vs(1 − e^(−t/RC))", "Charging. Discharging: V = V0·e^(−t/RC).", "parts"],
    ["Inductors", "V = L × dI/dt", "Inductors oppose changes in current.", "parts"],
    ["Inductors", "E = ½LI²", "Energy in the magnetic field.", "parts"],
    ["Diodes", "Vdrop ≈ 0.7 V (Si), 0.3 V (Schottky)", "Vpeak = Vrms × √2. Bridge: −1.4 V.", "parts"],
    ["Diodes", "Vripple ≈ I/(f × C)", "f = 100 Hz full-wave, 50 Hz half-wave on UK mains.", "deg2"],
    ["Transistors", "Ic = β × Ib", "Ib = (Vin − 0.7)/Rb. Overdrive ×5–10 to saturate.", "parts"],
    ["Transistors", "P = I² × Rds(on)", "MOSFET heat when fully on.", "parts"],
    ["Transistors", "|Av| ≈ Rc/Re", "Common-emitter gain (inverting). Ve = Vb − 0.7.", "deg2"],
    ["Regulators", "P = (Vin − Vout) × I", "Heat in a linear regulator.", "parts"],
    ["Regulators", "R = (Vin − Vz)/I", "Zener series resistor.", "parts"],
    ["555 timer", "f = 1.44/((R1 + 2R2)C)", "Astable. t_high = 0.693(R1+R2)C, t_low = 0.693·R2·C.", "mcu"],
    ["ADC and PWM", "V = reading/(2ⁿ − 1) × Vref", "n-bit ADC. Step = Vref/(2ⁿ − 1).", "mcu"],
    ["ADC and PWM", "Vavg = duty × V", "analogWrite: duty = value/255.", "mcu"],
    ["Protocols", "bytes/s ≈ baud/10", "UART: start + 8 data + stop bits.", "mcu"],
    ["Number systems", "bit n = 2ⁿ", "Hex digit = 4 bits. −x in n bits = 2ⁿ − x (two's complement).", "mcu"],
    ["Number systems", "set: x | (1<<n)", "clear: x & ~(1<<n); toggle: x ^ (1<<n); read: (x>>n) & 1.", "mcu"],
    ["AC and waves", "ω = 2πf, T = 1/f", "v(t) = Vp·sin(ωt).", "deg1"],
    ["AC and waves", "Vrms = Vp/√2", "Vpp = 2Vp. UK mains: 230 V rms, 325 V peak, 50 Hz.", "deg1"],
    ["Decibels", "dB = 20 log(V2/V1)", "Power: 10 log(P2/P1). +6 dB ≈ 2× volts, −3 dB = ½ power.", "deg1"],
    ["Decibels", "dBm = 10 log(P/1 mW)", "0 dBm = 1 mW, 20 dBm = 100 mW.", "deg3"],
    ["Impedance", "Xc = 1/(2πfC)", "Capacitor reactance falls with frequency.", "deg1"],
    ["Impedance", "XL = 2πfL", "Inductor reactance rises with frequency.", "deg1"],
    ["Impedance", "|Z| = √(R² + X²)", "Phase θ = atan(X/R). Z = R + jX.", "deg1"],
    ["Thevenin", "Vth = open-circuit V, Rth = R with sources off", "VL = Vth·RL/(Rth + RL). Pmax = Vth²/4Rth.", "deg1"],
    ["Filters", "fc = 1/(2πRC)", "RC cut-off (−3 dB). |H| = 1/√(1 + (f/fc)²).", "deg1"],
    ["Filters", "20 dB/decade per order", "2nd order (Sallen–Key) = 40 dB/decade.", "deg2"],
    ["Resonance", "f₀ = 1/(2π√(LC))", "LC resonance. RL: τ = L/R.", "deg1"],
    ["Op-amps", "G = −Rf/Rin (inverting)", "Non-inverting: G = 1 + Rf/Rg. Output clips at the rails.", "deg2"],
    ["Logic", "¬(A·B) = ¬A + ¬B", "De Morgan. ¬(A+B) = ¬A·¬B. n inputs → 2ⁿ rows.", "deg2"],
    ["Logic", "flip-flops = ⌈log₂ N⌉", "For N states. Each ÷2 stage halves the frequency.", "deg2"],
    ["Signals", "fs > 2 × fmax", "Nyquist. Alias = |f − k·fs|.", "deg3"],
    ["Signals", "Δf = fs/N", "FFT bin width. Bin k = f·N/fs.", "deg3"],
    ["Signals", "y = αx + (1 − α)y₋₁", "Exponential (IIR) smoothing filter.", "deg3"],
    ["Control", "u = Kp·e + Ki∫e dt + Kd·de/dt", "PID. e = target − measured.", "deg3"],
    ["Power", "Buck: Vout = D·Vin", "Boost: Vout = Vin/(1 − D). η = Pout/Pin.", "deg3"],
    ["RF", "λ = c/f", "c = 3×10⁸ m/s. Quarter-wave antenna = λ/4.", "deg3"],
    ["RF", "FSPL = 20log(d km) + 20log(f MHz) + 32.44", "Received = Ptx + Gtx + Grx − FSPL.", "deg3"],
    ["Embedded", "f = fclk/(P × (N + 1))", "Timer interrupt rate with prescaler P, compare N.", "deg3"],
    ["PCB", "R = ρL/A", "Copper ρ = 1.72×10⁻⁸ Ω·m. 1 oz = 35 µm thick.", "pro"],
    ["PCB", "FR-4: ~15 cm/ns", "Transmission line if length > (rise time × 15 cm/ns)/6.", "pro"],
    ["Measurement", "% error = (meas − true)/true × 100", "Tolerance: R × (1 ± t/100).", "pro"],
    ["Prefixes", "p 10⁻¹² · n 10⁻⁹ · µ 10⁻⁶ · m 10⁻³", "k 10³ · M 10⁶ · G 10⁹", "zero"]
  ];

  let el = null, cv, g, strokes = [], cur = null, color = "#e6ecf5", size = 3, erase = false, ans = 0;
  function build() {
    el = document.createElement("div");
    el.id = "wb"; el.hidden = true;
    el.innerHTML = `<div class="wb-top"><div class="seg"><button data-t="draw" class="on">✏️ Draw</button><button data-t="calc">🧮 Calc</button><button data-t="ref">📖 Formulas</button></div><div class="row"><button class="btn small ghost" id="wb-note" title="Save this working to the notebook for the step you're on">📓 Save</button><button class="btn small ghost" id="wb-pop" title="Open the whiteboard in its own window">⧉ Pop out</button><button class="btn small ghost" id="wb-x">✕</button></div></div>
      <div data-p="draw" class="wb-pane"><div class="wb-tools">
          ${["#e6ecf5", "#4fd1ff", "#ffb547", "#f87171", "#4ade80"].map((c, i) => `<button class="sw${i ? "" : " on"}" data-c="${c}" style="background:${c}"></button>`).join("")}
          <button data-s="2">·</button><button data-s="4" class="on">•</button><button data-s="8">●</button>
          <button id="wb-er">🧽</button><button id="wb-undo">↶</button><button id="wb-clr">🗑</button></div>
        <canvas id="wb-cv"></canvas></div>
      <div data-p="calc" class="wb-pane" hidden><p class="hint">Type sums with prefixes and functions: <code>(9-2)/15m</code>, <code>1/(2pi*10k*100n)</code>, <code>sqrt(3^2+4^2)</code>, <code>20log(50)</code>, <code>ans*2</code>. sin/cos/tan use degrees.</p>
        <div class="row"><input id="wb-in" autocomplete="off" placeholder="e.g. 1/(2pi*4.7k*10n)"><button class="btn" id="wb-eq">=</button></div>
        <div id="wb-hist"></div></div>
      <div data-p="ref" class="wb-pane" hidden><input id="wb-q" placeholder="Search formulas (e.g. filter, LED, dB)" autocomplete="off"><div id="wb-ref"></div></div>`;
    document.body.appendChild(el);
    $$(".wb-top .seg button", el).forEach((b) => b.onclick = () => tab(b.dataset.t));
    $("#wb-x", el).onclick = close;
    $("#wb-pop", el).onclick = () => { if (EB.popBoard) { close(); EB.popBoard(); } };
    $("#wb-note", el).onclick = () => {
      if (!EB.notebookAdd) return;
      const calc = $$("#wb-hist .calcline", el).slice(0, 8).map((x) => x.textContent.trim());
      EB.notebookAdd({ img: strokes.length ? snapshot() : null, calc });
    };
    cv = $("#wb-cv", el); g = cv.getContext("2d");
    strokes = EB.get("board", []);
    $$(".sw", el).forEach((b) => b.onclick = () => { color = b.dataset.c; erase = false; $$(".sw, #wb-er", el).forEach((x) => x.classList.toggle("on", x === b)); });
    $$("[data-s]", el).forEach((b) => b.onclick = () => { size = +b.dataset.s; $$("[data-s]", el).forEach((x) => x.classList.toggle("on", x === b)); });
    $("#wb-er", el).onclick = (e) => { erase = true; $$(".sw", el).forEach((x) => x.classList.remove("on")); e.currentTarget.classList.add("on"); };
    let cleared = null; // so a clear can be undone
    $("#wb-undo", el).onclick = () => { if (!strokes.length && cleared) { strokes = cleared; cleared = null; } else strokes.pop(); redraw(); save(); };
    $("#wb-clr", el).onclick = () => { if (strokes.length) { cleared = strokes; strokes = []; redraw(); save(); EB.toast("Cleared. Tap ↶ to bring it back."); } };
    const P = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    cv.addEventListener("pointerdown", (e) => { e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = { c: erase ? "erase" : color, s: erase ? 22 : size, p: [P(e)] }; strokes.push(cur); });
    cv.addEventListener("pointermove", (e) => { if (!cur) return; const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; evs.forEach((ev) => cur.p.push(P(ev))); redraw(); });
    const end = () => { if (cur) { cur.p = cur.p.map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]); cur = null; save(); } };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    window.addEventListener("resize", () => { if (!el.hidden) size2(); });
    const inp = $("#wb-in", el);
    const run = () => {
      const s = inp.value.trim(); if (!s) return;
      let out;
      try { const v = EB.M.calc(s, ans); ans = v; out = `<b>${EB.M.round(v, 6)}</b>${Math.abs(v) >= 1e3 || (Math.abs(v) < 0.1 && v !== 0) ? ` <span class="hint">= ${EB.M.eng(v, "")}</span>` : ""}`; }
      catch (err) { out = `<span class="warn">${esc(err.message)}</span>`; }
      $("#wb-hist", el).insertAdjacentHTML("afterbegin", `<div class="calcline"><code>${esc(s)}</code> = ${out}</div>`);
      inp.select();
    };
    $("#wb-eq", el).onclick = run;
    inp.onkeydown = (e) => { if (e.key === "Enter") run(); };
    $("#wb-q", el).oninput = (e) => refList(e.target.value);
    refList("");
  }
  // A small JPEG of the drawing for the notebook.
  function snapshot() {
    const c = document.createElement("canvas"), w = 640, h = Math.round(640 * (size2.h || 400) / (size2.w || 640));
    c.width = w; c.height = h; const x = c.getContext("2d");
    x.fillStyle = "#0d1420"; x.fillRect(0, 0, w, h); x.lineCap = "round"; x.lineJoin = "round";
    for (const s of strokes) { x.strokeStyle = s.c === "erase" ? "#0d1420" : s.c; x.lineWidth = s.s; x.beginPath(); s.p.forEach(([a, b], i) => i ? x.lineTo(a * w, b * h) : x.moveTo(a * w, b * h)); x.stroke(); }
    return c.toDataURL("image/jpeg", 0.6);
  }
  function reload() { if (!el) return; strokes = EB.get("board", []); if (!el.hidden) redraw(); }
  function save() { EB.set("board", strokes.slice(-400)); }
  function size2() {
    const w = Math.min(window.innerWidth - 24, 760), h = Math.max(320, window.innerHeight - 190), d = window.devicePixelRatio || 1;
    cv.width = w * d; cv.height = h * d; cv.style.width = w + "px"; cv.style.height = h + "px";
    g.setTransform(d, 0, 0, d, 0, 0); size2.w = w; size2.h = h; redraw();
  }
  function redraw() {
    const w = size2.w, h = size2.h;
    g.clearRect(0, 0, w, h);
    g.fillStyle = "#0d1420"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#1a2638"; g.lineWidth = 1;
    for (let y = 28; y < h; y += 28) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.lineCap = "round"; g.lineJoin = "round";
    for (const s of strokes) {
      g.strokeStyle = s.c === "erase" ? "#0d1420" : s.c; g.lineWidth = s.s;
      g.beginPath();
      s.p.forEach(([x, y], i) => i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h));
      if (s.p.length === 1) g.lineTo(s.p[0][0] * w + 0.1, s.p[0][1] * h);
      g.stroke();
    }
  }
  // Only show formulas for the levels you've reached, so the list never overwhelms.
  // focus = the reference group of the lesson you came from (shown first).
  let focus = null, showUpTo = 1;
  function levelReached() {
    const tiers = EB.COURSE ? EB.COURSE.map((t) => t.id) : [];
    const p = EB.get("learn", {});
    let top = 1; // Zero and Basics are always shown
    EB.COURSE && EB.COURSE.forEach((t, i) => { if (t.lessons.some((l) => p[l.id])) top = Math.max(top, i); });
    return { tiers, top };
  }
  function refList(q) {
    q = q.trim().toLowerCase();
    const { tiers, top } = levelReached();
    const cap = Math.max(top, showUpTo);
    const ok = (r) => tiers.indexOf(r[3]) <= cap;
    const match = (r) => !q || r.slice(0, 3).join(" ").toLowerCase().includes(q);
    const shown = REF.filter((r) => ok(r) && match(r));
    const hidden = REF.filter((r) => !ok(r)).length;
    const stars = new Set(EB.get("fstars", []));
    const item = (r) => `<div class="formula"><button class="fstar" data-fstar="${esc(r[1])}" aria-label="Star this formula" title="Star">${stars.has(r[1]) ? "★" : "☆"}</button><b>${esc(r[1])}</b><small>${esc(r[2])}</small></div>`;
    let h = "";
    const starred = REF.filter((r) => stars.has(r[1]) && match(r));
    if (starred.length && !q) h += `<h4>⭐ Your starred formulas</h4>${starred.map(item).join("")}`;
    if (focus && !q) {
      const f = shown.filter((r) => r[0] === focus);
      if (f.length) h += `<h4>📌 This lesson: ${esc(focus)}</h4>${f.map(item).join("")}<h4 class="sub">Earlier formulas</h4>`;
    }
    const groups = {};
    shown.filter((r) => q || !focus || r[0] !== focus).forEach((r) => (groups[r[0]] = groups[r[0]] || []).push(r));
    h += Object.entries(groups).map(([gname, rs]) => `<details class="fgroup"${q ? " open" : ""}><summary>${esc(gname)} <small>${rs.length}</small></summary>${rs.map(item).join("")}</details>`).join("");
    if (!shown.length) h += `<p class="hint">No match at your level yet.</p>`;
    if (hidden) h += `<p class="hint">🔒 ${hidden} more formulas appear as you reach higher levels in Learn.</p>`;
    $("#wb-ref", el).innerHTML = h;
  }
  function tab(t) {
    $$(".wb-top .seg button", el).forEach((b) => b.classList.toggle("on", b.dataset.t === t));
    $$(".wb-pane", el).forEach((p) => p.hidden = p.dataset.p !== t);
    if (t === "draw") size2();
    if (t === "calc") setTimeout(() => $("#wb-in", el).focus(), 50);
  }
  function open(t, q) {
    if (!el) build();
    el.hidden = false; document.body.classList.add("wb-open");
    tab(t || "draw");
    // From a lesson: pin that lesson's formulas and include its tier.
    focus = q || null;
    showUpTo = 1;
    if (q && EB.COURSE) { const r = REF.find((x) => x[0] === q); if (r) showUpTo = EB.COURSE.findIndex((t) => t.id === r[3]); }
    $("#wb-q", el).value = ""; refList("");
    EB.bump("boardUses");
  }
  function close() { if (document.documentElement.classList.contains("popout")) return; el.hidden = true; document.body.classList.remove("wb-open"); }
  // Floating button on every screen.
  document.addEventListener("DOMContentLoaded", () => {
    const b = document.createElement("button");
    b.id = "wb-fab"; b.title = "Whiteboard, calculator and formulas"; b.textContent = "✏️";
    b.onclick = () => open();
    document.body.appendChild(b);
  });
  const isOpen = () => !!(el && !el.hidden);
  return { open, close, isOpen, reload, refresh: () => el && refList($("#wb-q", el).value), REF };
})();
