// Fault clinic: broken circuits to diagnose with a virtual multimeter.
// Fewer probes = more XP, so you learn to measure where it matters.
EB.screen("clinic", function (root) {
  const { $, $$, esc } = EB;
  const S = EB.Sim;
  const W = (a, b, x) => Object.assign({ t: "wire", a, b }, x || {});
  const loop = (bat, rest) => [bat, ...rest];
  // Basic LED loop used by several cases. Pass overrides per part index.
  function ledLoop(o) {
    o = o || {};
    return loop({ t: "bat", a: [1, 2], b: [1, 3], v: 5, ...(o.bat || {}) }, [
      W([1, 2], [1, 1]), W([1, 1], [2, 1]),
      { t: "res", a: [2, 1], b: [3, 1], v: 220, ...(o.res || {}) },
      W([3, 1], [4, 1], o.w1), W([4, 1], [4, 2]),
      { t: "led", a: [4, 2], b: [4, 3], col: "red", ...(o.led || {}) },
      W([4, 3], [4, 4]), W([4, 4], [1, 4]), W([1, 4], [1, 3])
    ]);
  }
  const CASES = [
    { id: "flat", title: "The torch that won't", symptom: "A 3 V torch circuit. The LED doesn't light at all.",
      comps: ledLoop({ bat: { v: 0.9, label: 3 }, res: { v: 47 } }),
      options: ["The battery is flat", "The LED is in backwards", "A wire is broken", "The resistor is far too big"], answer: 0,
      why: "Across the battery the meter reads about 0.9 V, not 3 V. A red LED needs about 1.9 V to turn on, so it stays dark. <b>Always measure the supply first</b>: it's the quickest check and the most common fault." },
    { id: "backwards", title: "Dark and stubborn", symptom: "5 V, a resistor and a red LED. New battery, but the LED stays off.",
      comps: ledLoop({ led: { a: [4, 3], b: [4, 2] } }),
      options: ["The battery is flat", "The LED is in backwards", "The resistor is open", "The LED needs more voltage"], answer: 1,
      why: "The whole 5 V appears across the LED, so the supply is fine and the loop is complete up to it, but nothing flows. Look at the symbol: the triangle points against the flow, so the LED is blocking. <b>Check polarity before probing</b>: the long leg goes to +." },
    { id: "break", title: "Nothing at all", symptom: "Same LED circuit. The battery is good and everything looks right.",
      comps: ledLoop({ w1: { open: true } }),
      options: ["The LED is blown", "The wire between the resistor and the LED is broken", "The battery is flat", "The resistor is the wrong value"], answer: 1,
      why: "Probe across each part in turn. A working wire has 0 V across it. The broken one has the <b>full 5 V</b> across its ends, because the gap is where all the voltage 'drops'. That's the golden rule: <b>the full supply voltage appears across the break</b>." },
    { id: "dim", title: "Barely glowing", symptom: "The LED is on, but so dim you can hardly see it.",
      comps: ledLoop({ res: { v: 100000 } }),
      options: ["The battery is low", "The resistor's value is far too big", "The LED is the wrong colour", "A wire is loose"], answer: 1,
      why: "Read the resistor's bands: brown, black, yellow = 10 and four zeros = <b>100 kΩ</b>. Through 100 kΩ only about 0.03 mA flows, where an LED wants 5 to 20 mA. The meter shows about 3 V across the resistor and the battery is a healthy 5 V. Use 220 Ω (red, red, brown)." },
    { id: "bridge", title: "Warm resistor, no light", symptom: "The LED is off, but the resistor feels warm.",
      comps: [...ledLoop(), W([4, 2], [5, 2]), W([5, 2], [5, 3]), W([5, 3], [4, 3])],
      options: ["The LED is in backwards", "Something is bridging the LED", "The resistor is too small", "The battery is flat"], answer: 1,
      why: "The meter reads 0 V across the LED, but 5 V across the resistor. Current is flowing (so the resistor warms up) but it takes the easy path: a stray wire or a <b>solder bridge</b> around the LED. Shorted parts read 0 V across them." },
    { id: "parallel", title: "One eye open", symptom: "Two LEDs in parallel. The yellow one works; the blue one stays dark.",
      comps: [{ t: "bat", a: [0, 2], b: [0, 3], v: 5 }, W([0, 2], [0, 1]), W([0, 1], [1, 1]), { t: "res", a: [1, 1], b: [2, 1], v: 330 }, { t: "res", a: [1, 1], b: [1, 2], v: 330 }, W([2, 1], [4, 1]), W([4, 1], [4, 2]), W([1, 2], [2, 2]), { t: "led", a: [2, 2], b: [2, 3], col: "blue", open: true }, { t: "led", a: [4, 2], b: [4, 3], col: "yellow" }, W([2, 3], [2, 4]), W([4, 3], [4, 4]), W([4, 4], [0, 4]), W([0, 4], [0, 3])],
      options: ["The blue LED is blown (open inside)", "The battery is too weak for blue", "The blue LED is backwards", "The blue LED's resistor is shorted"], answer: 0,
      why: "The blue LED is the right way round, and the full 5 V sits across it, which is plenty for a blue LED's 3 V. With voltage across it and no current through it, it's <b>open inside</b>: blown. In parallel circuits, one dead branch doesn't stop the others." },
    { id: "divider", title: "Divider gone wrong", symptom: "Two 10 kΩ resistors should split 9 V in half, but the middle reads 9 V.",
      comps: [{ t: "bat", a: [1, 2], b: [1, 3], v: 9 }, W([1, 2], [1, 1]), W([1, 1], [3, 1]), { t: "res", a: [3, 1], b: [3, 2], v: 10000 }, { t: "res", a: [3, 2], b: [3, 3], v: 10000, open: true }, W([3, 3], [3, 4]), W([3, 4], [1, 4]), W([1, 4], [1, 3])],
      options: ["The top resistor is shorted", "The bottom resistor is open (broken)", "The battery is 18 V", "The top resistor is 1 MΩ"], answer: 1,
      why: "There's 0 V across the top resistor, so no current flows through it (V = I × R with I = 0). The middle sits at 9 V and the full 9 V is across the bottom resistor: <b>the full voltage across the break</b> again. The bottom resistor is open." },
    { id: "bypass", title: "Switch with no say", symptom: "The LED should go on and off with the switch, but it's always on.",
      comps: [{ t: "bat", a: [1, 2], b: [1, 3], v: 3 }, W([1, 2], [1, 1]), { t: "sw", a: [1, 1], b: [2, 1], on: false }, W([1, 1], [1, 0]), W([1, 0], [2, 0]), W([2, 0], [2, 1]), { t: "res", a: [2, 1], b: [3, 1], v: 100 }, W([3, 1], [4, 1]), W([4, 1], [4, 2]), { t: "led", a: [4, 2], b: [4, 3], col: "green" }, W([4, 3], [4, 4]), W([4, 4], [1, 4]), W([1, 4], [1, 3])],
      options: ["The switch is broken closed", "A wire goes around the switch", "The LED is wired backwards", "The resistor is too small"], answer: 1,
      why: "With the switch open the meter reads 0 V across it: something else is connecting both sides. Follow the wires and there's a loop around it. A <b>bypassed</b> switch reads 0 V both open and closed. A switch that's working reads the full voltage when open." }
  ];

  root.innerHTML = `<h1>🩺 Fault clinic</h1>
    <p class="lead">Each circuit has one fault. Look first, then probe with the meter, then diagnose. Fewer probes earn more XP.</p>
    <div id="cl-list"></div><div id="cl-case" hidden></div>`;

  function list() {
    const best = EB.get("clinic", {});
    $("#cl-case").hidden = true; $("#cl-list").hidden = false;
    $("#cl-list").innerHTML = CASES.map((c, i) => `<button class="case card" data-i="${i}"><b>${i + 1}. ${c.title}</b><span>${best[c.id] != null ? `✔ solved in ${best[c.id]} probe${best[c.id] === 1 ? "" : "s"}` : c.symptom}</span></button>`).join("") +
      `<details class="card"><summary>The fault-finder's method</summary><ol class="steps">
        <li><b>Look</b>: polarity, stray wires, resistor colours. Many faults are visible.</li>
        <li><b>Supply first</b>: measure across the battery.</li>
        <li><b>Walk the loop</b>: measure across each part. Wires should read 0 V.</li>
        <li><b>Full voltage across a part with no current = it's open</b> (broken, or a diode/LED blocking).</li>
        <li><b>0 V across a part that should drop voltage = it's shorted or bypassed.</b></li></ol></details>`;
    $$("#cl-list .case").forEach((b) => b.onclick = () => open(+b.dataset.i));
  }

  let board = null, running = false, probes = 0, cur = null;
  function open(i) {
    cur = CASES[i]; probes = 0;
    $("#cl-list").hidden = true;
    const el = $("#cl-case"); el.hidden = false;
    el.innerHTML = `<button class="btn small ghost" id="cl-back">← All cases</button>
      <h2>${cur.title}</h2><p class="symptom">🗒️ ${cur.symptom}</p>
      <div class="boardwrap"><canvas id="cl-cv"></canvas></div>
      <div class="meter"><div class="lcd" id="cl-lcd">— — —</div><p>Tap a dot for the red probe, then another for the black probe. Probes used: <b id="cl-n">0</b></p></div>
      <h3>Your diagnosis</h3><div class="opts">${cur.options.map((o, j) => `<button class="btn ghost opt" data-j="${j}">${o}</button>`).join("")}</div>
      <div id="cl-res"></div>`;
    board = new S.Board($("#cl-cv"), { cols: 6, rows: 6, onTap: tap });
    board.comps = JSON.parse(JSON.stringify(cur.comps));
    board.solve();
    $("#cl-back").onclick = () => { running = false; list(); };
    $$(".opt", el).forEach((b) => b.onclick = () => diagnose(+b.dataset.j, b));
    running = true; requestAnimationFrame(tick);
  }
  let last = 0;
  function tick(t) { if (!running || !board) return; board.draw(Math.min(50, t - (last || t))); last = t; requestAnimationFrame(tick); }
  function tap(h) {
    if (!h.node) return;
    board.probes = board.probes.length >= 2 ? [h.node] : [...board.probes, h.node];
    if (board.probes.length < 2) { $("#cl-lcd").textContent = "red ✓ …"; return; }
    probes++; $("#cl-n").textContent = probes;
    const r = board.res, [a, b] = board.probes;
    $("#cl-lcd").textContent = r.has(a) && r.has(b) ? (r.v(a) - r.v(b)).toFixed(2) + " V" : "OL";
  }
  function diagnose(j, btn) {
    const res = $("#cl-res");
    if (j !== cur.answer) {
      btn.disabled = true; btn.classList.add("wrong");
      res.innerHTML = `<p class="warn">Not quite. Measure across a few more parts and think about what each reading means. (Hint: open the method on the case list.)</p>`;
      probes += 1; $("#cl-n").textContent = probes;
      return;
    }
    $$(".opt").forEach((b) => b.disabled = true); btn.classList.add("right");
    const best = EB.get("clinic", {});
    const first = best[cur.id] == null;
    const xp = Math.max(10, 60 - 10 * Math.max(0, probes - 1));
    if (first || probes < best[cur.id]) { best[cur.id] = probes; EB.set("clinic", best); }
    res.innerHTML = `<p class="ok">✔ Correct, in ${probes} probe${probes === 1 ? "" : "s"}${probes === 0 ? " (spotted by eye!)" : ""}.</p><p>${cur.why}</p>`;
    if (first) {
      EB.bump("faults"); EB.addXP(xp, "Fault diagnosed");
      if (probes <= 2) EB.bump("sharp");
      if (CASES.every((c) => best[c.id] != null)) EB.setStat("clinicAll", true);
    } else res.innerHTML += `<p class="hint">Replays don't earn XP, but beat your best probe count for bragging rights.</p>`;
  }
  list();
  window.addEventListener("hashchange", () => { if (!location.hash.startsWith("#clinic")) running = false; });
  EB.onShow("clinic", () => { if (board && !$("#cl-case").hidden && !running) { running = true; requestAnimationFrame(tick); } });
  void esc;
});
