// The maths track: modules M0 to M5 (Stage A) and the Pocket torch demo project.
// Each module is a list of steps run one at a time by maths.js:
//   card     one idea, with "How would you know?" and often one question
//   worked   a worked example, line by line, each figure tagged with where it came from
//   build    the equation builder (drag tiles or type)        rearrange  move symbols across =
//   diagram  a breadboard diagram from bb.js                   ask        one question
//   measure  type a reading from Tinkercad or the Bench        compare    prediction vs reading
//   practice random questions, 8 of 10 to pass (2 come from earlier modules)
// Questions: { kind: "calc" | "plain" | "choice", q, a (base units), unit, tol, working, est }.
// "calc" answers can be typed with prefixes (14.7 mA, 4k7); "plain" answers are just the number.
EB.MATHS = (function () {
  const M = EB.M;
  const eng = (x, u) => M.eng(x, u);
  const r3 = (x) => M.round(x, 3);
  const SRC = { ds: "📄 datasheet", meter: "📏 measured", label: "🏷️ on the part", sum: "🧮 worked out", choice: "🎯 your choice" };
  // A random value with a prefix, e.g. { v: 0.0047, text: "4.7 mA" }.
  function prefixed(unit, prefixes) {
    const p = M.pick(prefixes);
    const n = M.pick([1, 1.5, 2.2, 3.3, 4.7, 6.8, 10, 15, 22, 33, 47, 68, 100, 150, 220, 330, 470, 680]);
    const mult = { "": 1, k: 1e3, M: 1e6, m: 1e-3, "µ": 1e-6, n: 1e-9, p: 1e-12 }[p];
    return { v: n * mult, n, p, text: `${n} ${p}${unit}` };
  }
  const LEDS = [
    { col: "red", vf: 2.0, name: "red" }, { col: "yellow", vf: 2.1, name: "yellow" }, { col: "green", vf: 3.0, name: "green (modern)" },
    { col: "blue", vf: 3.1, name: "blue" }, { col: "white", vf: 3.2, name: "white" }
  ];
  const SUPPLIES = [3.3, 5, 9, 12];

  // ---------- Datasheet excerpt (an example LED, figures typical of a 5 mm part) ----------
  const DS = (name, vf, vmax, imax, col) => `<div class="ds-sheet"><div class="ds-head">Example datasheet · 5 mm ${name} LED</div>
    <table><tr><th>Parameter</th><th>Symbol</th><th>Min</th><th>Typ</th><th>Max</th><th>Unit</th><th>Test condition</th></tr>
    <tr><td>Forward Voltage</td><td>V<sub>F</sub></td><td>${(vf - 0.2).toFixed(1)}</td><td>${vf.toFixed(1)}</td><td>${vmax.toFixed(1)}</td><td>V</td><td>I<sub>F</sub> = 20 mA</td></tr>
    <tr><td>Continuous Forward Current</td><td>I<sub>F</sub></td><td></td><td></td><td>${imax}</td><td>mA</td><td></td></tr>
    <tr><td>Reverse Voltage</td><td>V<sub>R</sub></td><td></td><td></td><td>5</td><td>V</td><td></td></tr>
    <tr><td>Luminous Intensity</td><td>I<sub>V</sub></td><td></td><td>${col === "white" ? 8000 : 2500}</td><td></td><td>mcd</td><td>I<sub>F</sub> = 20 mA</td></tr></table></div>`;

  // Simple IV curve: current against voltage for a red and a white LED.
  const IV = (() => {
    const curve = (vf, c) => { let d = ""; for (let v = 0; v <= 4; v += 0.02) { const i = 20 * Math.exp((v - vf) / 0.09); if (i > 31) break; d += `${d ? "L" : "M"} ${(30 + v * 45).toFixed(1)} ${(140 - i * 4).toFixed(1)} `; } return `<path d="${d}" fill="none" stroke="${c}" stroke-width="2"/>`; };
    return `<svg class="iv" viewBox="0 0 230 170" role="img" aria-label="Current against voltage for a red and a white LED"><line x1="30" y1="140" x2="215" y2="140" stroke="currentColor"/><line x1="30" y1="140" x2="30" y2="15" stroke="currentColor"/>
      <text x="215" y="166" font-size="9" fill="currentColor" text-anchor="end">volts across the LED →</text><text x="34" y="14" font-size="9" fill="currentColor">mA</text>
      ${[0, 1, 2, 3, 4].map((v) => `<text x="${30 + v * 45}" y="151" font-size="8" fill="currentColor" text-anchor="middle">${v}</text>`).join("")}
      <line x1="30" x2="215" y1="60" y2="60" stroke="currentColor" stroke-dasharray="2 3" opacity=".4"/><text x="212" y="57" font-size="8" fill="currentColor" text-anchor="end">20 mA</text>
      ${curve(2.0, "#ff5a5a")}${curve(3.2, "#cfd8e6")}<text x="110" y="40" font-size="9" fill="#ff5a5a">red</text><text x="178" y="40" font-size="9" fill="#cfd8e6">white</text></svg>`;
  })();

  // ---------- M0: Units and prefixes ----------
  const m0 = {
    id: "m0", code: "M0", icon: "📏", title: "Units and prefixes", after: "z-units", tier: "zero",
    summary: "Go back to base units, do the sum, then pick a friendly prefix. Then the shortcuts engineers use.",
    formulas: [
      { f: "k ×1,000 · m ÷1,000 · µ ÷1,000,000 · n ÷10⁹ · p ÷10¹²", says: "Every prefix step is × or ÷ 1,000. Convert to the base unit before any sum.", ex: "4.7 kΩ = 4,700 Ω; 15 mA = 0.015 A" },
      { f: "V ÷ kΩ = mA · mA × kΩ = V · V × mA = mW", says: "Shortcut pairs: the prefixes cancel. Check them against the base method until they're automatic.", ex: "9 V ÷ 4.7 kΩ = 1.91 mA" }
    ],
    steps: [
      { t: "card", title: "Base units first", html: `<p>Every number in electronics has a <b>unit</b>. The base units you'll use most are <b>V</b> (volts, the push), <b>A</b> (amps, the flow), <b>Ω</b> (ohms, resistance), <b>W</b> (watts, power), <b>s</b> (seconds), <b>F</b> (farads) and <b>Hz</b> (hertz).</p><p>Formulas like V = I × R only work in base units. Put 15 into a formula when you mean 15 mA and the answer is 1,000 times out.</p>`,
        how: "Read the letters after the number. The last letter is the unit (A in mA). A letter in front of it is a prefix (m in mA).",
        q: { kind: "choice", q: "In “22 kΩ”, what is the k?", options: ["The unit", "A prefix meaning × 1,000", "A prefix meaning ÷ 1,000"], answer: 1, why: "Ω is the unit. k is the prefix: kilo, × 1,000. So 22 kΩ = 22,000 Ω." } },
      { t: "card", title: "The prefix ladder", html: `<div class="ladder">${[["G", "giga", "× 1,000,000,000"], ["M", "mega", "× 1,000,000"], ["k", "kilo", "× 1,000"], ["—", "base unit", "× 1"], ["m", "milli", "÷ 1,000"], ["µ", "micro", "÷ 1,000,000"], ["n", "nano", "÷ 1,000,000,000"], ["p", "pico", "÷ 1,000,000,000,000"]].map(([s, n, x], i) => `<div class="rung${i === 3 ? " base" : ""}"><b>${s}</b><span>${n}</span><small>${x}</small></div>`).join("")}</div>
        <p>Each rung is 1,000 times the one below. To go back to base: <b>count the rungs and multiply or divide by 1,000 for each</b>. Above base, multiply. Below base, divide.</p>`,
        how: "Learn the four you'll meet every day: k, m, µ, n. Then it's always 1,000 per step.",
        q: { kind: "calc", q: "Back to base: 470 µF is how many farads?", a: 470e-6, unit: "F", tol: 0.01, working: "µ is two rungs below base: ÷ 1,000 ÷ 1,000 = ÷ 1,000,000. 470 ÷ 1,000,000 = <b>0.00047 F</b>." } },
      { t: "card", title: "The safe method: base, sum, prefix", html: `<ol><li><b>Base:</b> convert every value to base units. 15 mA → 0.015 A. 2.2 kΩ → 2,200 Ω.</li><li><b>Sum:</b> do the maths in base units. The answer comes out in a base unit too.</li><li><b>Prefix:</b> make the answer friendly. 0.0147 A has three zeros after the point, so it's 14.7 mA.</li></ol><p>This method never fails, so it's your default. Every time you're unsure, come back to it.</p>`,
        how: "If your answer has lots of zeros (0.000…) or is huge (…000), it wants a prefix. Move the decimal point three places per rung.",
        q: { kind: "plain", q: "0.0068 A: how many milliamps is that? (type just the number)", a: 6.8, unit: "mA", tol: 0.01, working: "One rung up from amps to milliamps: × 1,000. 0.0068 × 1,000 = <b>6.8 mA</b>." } },
      { t: "card", title: "Shortcut pairs (once the base method is solid)", html: `<p>Some prefixes cancel neatly, so engineers skip the base step:</p><table class="mini"><tr><td>V ÷ kΩ</td><td>= mA</td><td>9 V ÷ 4.7 kΩ = 1.91 mA</td></tr><tr><td>mA × kΩ</td><td>= V</td><td>2 mA × 4.7 kΩ = 9.4 V</td></tr><tr><td>V ÷ mA</td><td>= kΩ</td><td>5 V ÷ 2 mA = 2.5 kΩ</td></tr><tr><td>V × mA</td><td>= mW</td><td>3 V × 20 mA = 60 mW</td></tr><tr><td>kΩ × µF</td><td>= ms</td><td>10 kΩ × 100 µF = 1,000 ms</td></tr></table><p>Why: k (× 1,000) and m (÷ 1,000) cancel each other. Use a shortcut, then check it the long way until you trust it.</p>`,
        how: "Write the prefixes as powers of 1,000: k = +1, m = −1, µ = −2. Add them when you multiply, subtract when you divide. V ÷ kΩ is 0 − 1 = −1, which is m.",
        q: { kind: "calc", q: "Shortcut: 12 V across a 2.2 kΩ resistor. Current?", a: 12 / 2200, unit: "A", tol: 0.02, working: "V ÷ kΩ = mA: 12 ÷ 2.2 = <b>5.45 mA</b>. Check the long way: 12 ÷ 2,200 = 0.00545 A = 5.45 mA." } },
      { t: "card", title: "Engineering notation and your calculator", html: `<p>Engineering notation writes numbers as something × 10 to a power that is a multiple of 3: 4.7 × 10³ is 4.7 k, 15 × 10⁻³ is 15 m. Each power of 3 is one prefix rung.</p><p>On a Casio fx-83GTX or fx-85GTX, press <b>ENG</b> after an answer. It rewrites 0.0147 as 14.7 × 10⁻³, so you can read the prefix straight off: 10⁻³ is milli.</p><p>The Sparkbench calculator (✏️ then 🧮) understands prefixes directly: type <code>(3-2)/15m</code>.</p>`,
        how: "10³ k · 10⁻³ m · 10⁻⁶ µ · 10⁻⁹ n. The power tells you the prefix.",
        q: { kind: "choice", q: "Your calculator shows 2.2 × 10⁻⁶ F. What's that?", options: ["2.2 mF", "2.2 µF", "2.2 nF", "2.2 kF"], answer: 1, why: "10⁻⁶ is micro, so 2.2 µF." } },
      { t: "card", title: "Estimate first", html: `<p>Before any sum, make a rough guess in your head. Round each value to one figure: 4.7 kΩ ≈ 5,000 Ω, 9 V ≈ 10 V. Then 10 ÷ 5,000 = 0.002 A ≈ 2 mA.</p><p>The exact answer (1.91 mA) is close to the estimate, so it's probably right. If your calculator says 1,910 mA, the estimate catches the slip straight away.</p><p>From now on, every calculation asks for your estimate first.</p>`,
        how: "An estimate within about 2 times the real answer is a good one. Ten times out means a prefix went wrong." },
      { t: "worked", title: "Worked example: 2.2 mA through 4.7 kΩ", lines: [
        ["A sensor draws 2.2 mA through a 4.7 kΩ resistor. What voltage does the resistor drop?", ""],
        ["Estimate: 2 mA × 5 kΩ: the shortcut says mA × kΩ = V, so about 10 V.", SRC.sum],
        ["Base: I = 2.2 mA = 2.2 ÷ 1,000 = 0.0022 A", SRC.label],
        ["Base: R = 4.7 kΩ = 4.7 × 1,000 = 4,700 Ω", SRC.label],
        ["Sum: V = I × R = 0.0022 × 4,700 = 10.34 V", SRC.sum],
        ["Check: 10.34 V is close to the 10 V estimate ✓. Shortcut check: 2.2 × 4.7 = 10.34 ✓", SRC.sum]
      ] },
      { t: "build", title: "Build it: volts from milliamps and kilohms", spec: { target: "V", unit: "V", vars: { I: { v: 0.0022, u: "A", show: "2.2 mA" }, R: { v: 4700, u: "Ω", show: "4.7 kΩ" } }, solution: "I × R", placeholder: "I * R", why: "The builder works in base units behind the scenes: 2.2 mA is stored as 0.0022 A. That's why the unit check works." } },
      { t: "practice", title: "Practice: conversions and shortcuts" }
    ],
    gens: [
      () => { const x = prefixed(M.pick(["Ω", "A", "V", "F"]), ["k", "m", "µ", "M", "n"]); return { kind: "calc", q: `Back to base: <b>${x.text}</b> in ${x.text.slice(-1)}?`, a: x.v, unit: x.text.slice(-1), tol: 0.01, working: `${x.p} → base: ${{ k: "× 1,000", M: "× 1,000,000", m: "÷ 1,000", "µ": "÷ 1,000,000", n: "÷ 1,000,000,000" }[x.p]}. ${x.n} becomes <b>${r3(x.v)} ${x.text.slice(-1)}</b>.` }; },
      () => { const n = M.pick([0.0047, 0.015, 0.00022, 0.033, 0.0068, 0.12]); return { kind: "plain", q: `${n} A is how many <b>mA</b>? (just the number)`, a: n * 1000, unit: "mA", tol: 0.005, working: `Up one rung: × 1,000. ${n} × 1,000 = <b>${r3(n * 1000)} mA</b>.` }; },
      () => { const n = M.pick([4700, 10000, 220000, 1500, 68000]); return { kind: "plain", q: `${n.toLocaleString("en-GB")} Ω is how many <b>kΩ</b>?`, a: n / 1000, unit: "kΩ", tol: 0.005, working: `÷ 1,000: <b>${r3(n / 1000)} kΩ</b>.` }; },
      () => { const n = M.pick([4700, 1000, 22000, 330, 100000]); return { kind: "plain", q: `${n.toLocaleString("en-GB")} nF is how many <b>µF</b>?`, a: n / 1000, unit: "µF", tol: 0.005, working: `n → µ is one rung up: ÷ 1,000. <b>${r3(n / 1000)} µF</b>.` }; },
      () => { const v = M.pick([3.3, 5, 9, 12]), r = M.e12(1000, 47000); return { kind: "calc", est: true, q: `${v} V across <b>${eng(r, "Ω")}</b>. Current?`, a: v / r, unit: "A", tol: 0.02, working: `V ÷ kΩ = mA: ${v} ÷ ${r3(r / 1000)} = <b>${r3(v / r * 1000)} mA</b>.` }; },
      () => { const i = M.pick([1, 2, 2.5, 4, 10]) / 1000, r = M.e12(1000, 10000); return { kind: "calc", est: true, q: `${eng(i, "A")} through <b>${eng(r, "Ω")}</b>. Voltage across it?`, a: i * r, unit: "V", tol: 0.02, working: `mA × kΩ = V: ${r3(i * 1000)} × ${r3(r / 1000)} = <b>${r3(i * r)} V</b>.` }; }
    ]
  };

  // ---------- M1: Ohm's law ----------
  const m1 = {
    id: "m1", code: "M1", icon: "Ω", title: "Ohm's law, rearranged", after: "b-ohm", tier: "basics",
    summary: "V = I × R three ways round, by moving symbols across the equals sign, then predicting and measuring.",
    diagrams: ["loop", "ammeter"],
    formulas: [{ f: "V = I × R · I = V ÷ R · R = V ÷ I", says: "Voltage = current × resistance. All in base units: V, A, Ω.", ex: "9 V ÷ 1 kΩ = 9 mA" }],
    steps: [
      { t: "card", title: "Three quantities, one rule", html: `<p><b>Voltage</b> (V) is the push. <b>Current</b> (I, in amps) is the flow. <b>Resistance</b> (R, in ohms) is how hard the part makes it to flow.</p><p>More push, more flow. More resistance, less flow. Ohm's law puts that into one line: <b>V = I × R</b>.</p>`,
        how: "V: printed on a battery, or measured across a part. R: colour bands or printed value. I: worked out, or measured with the meter in the loop.",
        q: { kind: "choice", q: "You double the resistance and keep the same battery. The current…", options: ["doubles", "halves", "stays the same"], answer: 1, why: "I = V ÷ R. Twice the R with the same V gives half the I." } },
      { t: "rearrange", title: "Rearrange it: find R", spec: { left: "V", right: "I × R", goal: "R", why: "I was multiplying R, so it moves across and divides: <b>R = V ÷ I</b>. You did the same thing to both sides, so the equation still balances." } },
      { t: "rearrange", title: "Rearrange it: find I", spec: { left: "V", right: "I × R", goal: "I", why: "<b>I = V ÷ R</b>. The triangle trick (V on top, I and R underneath) is a memory aid for exactly these two moves." } },
      { t: "card", title: "Measuring: across for volts, in the loop for amps", html: `<p>For <b>voltage</b>, the meter goes <b>across</b> a part: one probe each side, nothing unplugged.</p><p>For <b>current</b>, the current has to flow <b>through</b> the meter. Make a gap in the loop and bridge it with the meter.</p>`, diagram: "ammeter",
        how: "Ask: am I measuring a push between two points (across), or a flow through one point (in the loop)?",
        q: { kind: "choice", q: "To measure the current through an LED, you…", options: ["put a probe on each leg", "break the loop and put the meter in the gap", "measure the battery"], answer: 1, why: "Current must flow through the meter, so it goes in the gap." } },
      { t: "worked", title: "Worked example: 9 V across 1 kΩ", lines: [
        ["A 9 V battery is connected straight across a 1 kΩ resistor. What current flows?", ""],
        ["Estimate: 9 V ÷ 1 kΩ, shortcut V ÷ kΩ = mA, about 9 mA.", SRC.sum],
        ["V = 9 V", SRC.label], ["R = 1 kΩ = 1,000 Ω", SRC.label],
        ["I = V ÷ R = 9 ÷ 1,000 = 0.009 A = 9 mA", SRC.sum],
        ["Power check: 9 V × 0.009 A = 0.081 W, under a ¼ W resistor's 0.25 W ✓", SRC.sum]
      ] },
      { t: "build", title: "Build it: current from volts and ohms", spec: { target: "I", unit: "A", vars: { V: { v: 9, u: "V" }, R: { v: 1000, u: "Ω", show: "1 kΩ" } }, solution: "V ÷ R", placeholder: "V / R" } },
      { t: "card", title: "Your bench: predict, build, measure", html: `<p>Build this in <b>Tinkercad</b> (or the Sparkbench Bench, 🔧 at the top): a 9 V battery straight across a 1 kΩ resistor, with a multimeter set to current in the gap.</p><p>Predict first, then measure, then compare.</p>`, diagram: "ammeter" },
      { t: "ask", q: { kind: "calc", est: true, q: "Predict: 9 V across 1 kΩ. Current?", a: 0.009, unit: "A", tol: 0.02, working: "9 ÷ 1,000 = <b>9 mA</b>." }, save: "pred" },
      { t: "measure", id: "i", ask: "Now measure it. What current does the meter show?", unit: "mA", min: 1, max: 30 },
      { t: "compare", label: "current", pred: () => 9, meas: (v) => v.i, unit: "mA", explain: "Tinkercad's battery is ideal, so you should see almost exactly 9 mA. A real 9 V battery reads a little lower under load, and a real resistor can be 5% out." },
      { t: "practice", title: "Practice: Ohm's law with prefixes" }
    ],
    gens: [
      () => { const v = M.pick([1.5, 3, 3.3, 5, 9, 12]), r = M.e12(100, 47000); return { kind: "calc", est: true, q: `${v} V across <b>${eng(r, "Ω")}</b>. Find I.`, a: v / r, unit: "A", tol: 0.02, working: `I = V ÷ R = ${v} ÷ ${r} = <b>${eng(v / r, "A")}</b>.` }; },
      () => { const v = M.pick([3, 5, 9, 12]), i = M.pick([2, 5, 8, 10, 15, 20]) / 1000; return { kind: "calc", est: true, q: `A resistor drops ${v} V with <b>${eng(i, "A")}</b> through it. Find R.`, a: v / i, unit: "Ω", tol: 0.02, working: `R = V ÷ I = ${v} ÷ ${i} = <b>${eng(v / i, "Ω")}</b>.` }; },
      () => { const i = M.pick([0.5, 1, 2.5, 4, 12]) / 1000, r = M.e12(220, 22000); return { kind: "calc", est: true, q: `<b>${eng(i, "A")}</b> flows through <b>${eng(r, "Ω")}</b>. Voltage across it?`, a: i * r, unit: "V", tol: 0.02, working: `V = I × R = ${i} × ${r} = <b>${r3(i * r)} V</b>.` }; },
      () => { const v = M.pick([5, 9, 12]); return { kind: "choice", q: `You swap a ${v} V supply for one twice as big, same resistor. The current…`, options: ["halves", "doubles", "stays the same", "goes up 4 times"], answer: 1, why: "I = V ÷ R: double V, double I." }; }
    ]
  };

  // ---------- M2: Forward voltage ----------
  const m2 = {
    id: "m2", code: "M2", icon: "💡", title: "Forward voltage: where Vf comes from", after: "m1", tier: "basics",
    summary: "Four ways to find an LED's forward voltage, best first, then the LED resistor sum.",
    diagrams: ["loop"],
    formulas: [
      { f: "R = (Vs − Vf) ÷ I", says: "The resistor gets what the LED doesn't use. Vf from the datasheet, the meter or the colour table.", ex: "(3 − 2) ÷ 0.015 = 67 Ω → 68 Ω" },
      { f: "Vf ≈ red 2.0 · yellow 2.1 · green 2.8–3.4 · blue/white 2.8–3.4 V", says: "Colour table: a last resort, when there's no datasheet and no meter.", ex: "White on 3 V leaves almost nothing for a resistor" }
    ],
    steps: [
      { t: "card", title: "What forward voltage is", html: `<p>An LED doesn't behave like a resistor. Below a certain voltage almost nothing flows. Reach it and the current shoots up. That voltage is the <b>forward voltage</b>, Vf.</p>${IV}<p>Once it's lit, the LED keeps roughly Vf across itself, whatever the current. So the resistor gets the rest: <b>Vs − Vf</b>.</p>`,
        how: "Four ways, best first: the datasheet, the meter's diode mode, measure it running, the colour table.",
        q: { kind: "choice", q: "Why does an LED need a resistor?", options: ["To make it brighter", "Above Vf the current shoots up, so something has to limit it", "Because LEDs only work on AC"], answer: 1, why: "Look at the curve: a tiny bit more voltage gives a huge bit more current. The resistor sets the current." } },
      { t: "card", title: "Way 1: the datasheet", html: `<p>Search the part number plus “datasheet”. In the <b>Electrical characteristics</b> table, find <b>Forward Voltage, V<sub>F</sub></b>. It gives a typical and a maximum value at a test current.</p>${DS("red", 2.0, 2.4, 30, "red")}<p>Use <b>Typ</b> for your sum. <b>Max</b> tells you the worst case. The <b>Continuous Forward Current</b> line is the most you may run it at.</p>`,
        how: "No part number? The shop listing often links the datasheet. Tinkercad LEDs use about 2 V for red.",
        q: { kind: "calc", q: "From that sheet: what's the typical forward voltage?", a: 2.0, unit: "V", tol: 0.01, working: "The Typ column on the Forward Voltage row: <b>2.0 V</b>, measured at 20 mA." } },
      { t: "card", title: "Way 2: the meter's diode mode", html: `<p>Turn the meter to the diode symbol (▶|). Red probe on the long leg (anode), black on the short leg (cathode). Many meters make the LED glow faintly, and show a reading like 1.78 V.</p><p>The meter only pushes a tiny current, so the reading is a bit <b>below</b> Vf at 15–20 mA. Add about 0.1–0.2 V for red.</p><p>Many meters can't reach 3 V, so blue and white LEDs read “OL” (overload). That means “more than my meter can push”, not “broken”.</p>`,
        how: "Reads OL both ways round? Over the meter's limit or open. Reads 0 both ways? Shorted (or it's a wire).",
        q: { kind: "choice", q: "Diode mode on a white LED shows OL. Most likely…", options: ["The LED is dead", "Its Vf is more than the meter can push", "You need to swap to AC"], answer: 1, why: "White LEDs need about 3 V. Many meters' diode test stops at about 2–3 V." } },
      { t: "card", title: "Way 3: measure it running", html: `<p>The most honest number: light the LED with a big resistor, then measure the voltage across it. 9 V and 1 kΩ gives about 7 mA, safe for any LED.</p><p>Meter on V, red probe on the long leg, black on the short leg, while it's lit. That's Vf at your current. This works in Tinkercad too.</p>`, diagram: "loop",
        how: "This is how you check a mystery LED from a mixed bag." },
      { t: "card", title: "Way 4: the colour table (last resort)", html: `<table class="mini"><tr><th>Colour</th><th>Typical Vf</th></tr><tr><td>Infrared</td><td>1.2–1.5 V</td></tr><tr><td>Red</td><td>1.8–2.2 V</td></tr><tr><td>Orange, yellow</td><td>2.0–2.2 V</td></tr><tr><td>Green (modern)</td><td>2.8–3.4 V</td></tr><tr><td>Blue, white, UV</td><td>2.8–3.4 V</td></tr></table><p>Use the middle of the range, then check the real circuit with the meter.</p>`,
        how: "Old-style yellow-green LEDs are about 2.1 V. Bright modern green is nearer 3 V. That's why the datasheet beats the table.",
        q: { kind: "calc", q: "No datasheet, no meter: a blue LED. What Vf do you plan with?", a: 3.1, unit: "V", tol: 0.07, working: "Middle of 2.8–3.4 V: about <b>3.1 V</b>. Then check it with the meter once it's built." } },
      { t: "worked", title: "Worked example: your 3 V battery and an LED", lines: [
        ["You have a 3 V battery (2 × AA) and a red LED. What resistor?", ""],
        ["Vs = 3 V (2 × 1.5 V)", SRC.label],
        ["Vf = 2.0 V typ", SRC.ds],
        ["I = 15 mA = 0.015 A (under the 30 mA max, plenty bright)", SRC.choice],
        ["Left for the resistor: 3 − 2.0 = 1.0 V", SRC.sum],
        ["Estimate: 1 V ÷ 15 mA, V ÷ mA = kΩ, so about 0.07 kΩ = 70 Ω", SRC.sum],
        ["R = 1.0 ÷ 0.015 = 66.7 Ω → next standard value up: 68 Ω", SRC.sum],
        ["Now a white LED (Vf 3.2 V) on the same battery: 3 − 3.2 is less than zero. It won't light properly, and there's no room for a resistor.", SRC.sum],
        ["That's why coin-cell LED “throwies” work with no resistor: the CR2032's own internal resistance (about 10–40 Ω) limits the current.", SRC.ds]
      ] },
      { t: "build", title: "Build it: the LED resistor", spec: { target: "R", unit: "Ω", vars: { Vs: { v: 3, u: "V", note: "battery" }, Vf: { v: 2, u: "V", note: "red LED" }, I: { v: 0.015, u: "A", show: "15 mA" } }, solution: "(Vs − Vf) ÷ I", placeholder: "(Vs - Vf) / I", why: "Brackets matter: without them, ÷ happens first and you'd be taking ohms away from volts. The unit strip catches it." } },
      { t: "card", title: "Your bench: find a real Vf", html: `<p>In <b>Tinkercad</b>: 9 V battery, 1 kΩ resistor, red LED, as in the diagram. Add a multimeter on Voltage across the LED (red probe on the anode).</p>`, diagram: "loop" },
      { t: "ask", q: { kind: "calc", est: true, q: "Predict the current, assuming Vf is 2 V: 9 V, 1 kΩ, red LED.", a: 0.007, unit: "A", tol: 0.03, working: "(9 − 2) ÷ 1,000 = <b>7 mA</b>." } },
      { t: "measure", id: "vf", ask: "Measure Vf: the voltage across the lit LED.", unit: "V", min: 1.2, max: 3.6 },
      { t: "measure", id: "i", ask: "Now measure the current (meter in the gap).", unit: "mA", min: 1, max: 20 },
      { t: "compare", label: "current", pred: (v) => r3(9 - v.vf), meas: (v) => v.i, unit: "mA", explain: "Recalculated with your measured Vf: (9 − Vf) ÷ 1,000. It should match the meter within about 0.2 mA." },
      { t: "practice", title: "Practice: Vf and LED resistors" }
    ],
    gens: [
      () => { const L = M.pick(LEDS), vs = M.pick(SUPPLIES.filter((s) => s > L.vf + 1)), i = M.pick([5, 10, 15, 20]) / 1000; return { kind: "calc", est: true, q: `${vs} V supply, ${L.name} LED (Vf ${L.vf} V), ${eng(i, "A")}. Exact resistor?`, a: (vs - L.vf) / i, unit: "Ω", tol: 0.02, working: `(${vs} − ${L.vf}) ÷ ${i} = ${r3(vs - L.vf)} ÷ ${i} = <b>${eng((vs - L.vf) / i, "Ω")}</b>. Next standard value up: ${eng(M.e12up((vs - L.vf) / i), "Ω")}.` }; },
      () => { const L = M.pick(LEDS), vs = M.pick(SUPPLIES.filter((s) => s > L.vf + 1)), r = M.e12(100, 1000); return { kind: "calc", est: true, q: `${vs} V, <b>${eng(r, "Ω")}</b>, ${L.name} LED (Vf ${L.vf} V). Current?`, a: (vs - L.vf) / r, unit: "A", tol: 0.02, working: `(${vs} − ${L.vf}) ÷ ${r} = <b>${eng((vs - L.vf) / r, "A")}</b>.` }; },
      () => { const vf = M.pick([1.9, 2.0, 2.1, 3.0, 3.2, 3.3]); return { kind: "calc", q: `Datasheet line: “Forward Voltage V<sub>F</sub> · min ${(vf - 0.3).toFixed(1)} · typ ${vf.toFixed(1)} · max ${(vf + 0.4).toFixed(1)} V · I<sub>F</sub> = 20 mA”. Which Vf do you design with?`, a: vf, unit: "V", tol: 0.01, working: `The typical value: <b>${vf.toFixed(1)} V</b>. Max is the worst case to check against.` }; },
      () => { const vf = M.pick([1.95, 2.05, 3.05, 3.15]), vs = 9, r = 1000, i = (vs - vf) / r; return { kind: "calc", q: `9 V, 1 kΩ, LED lit. The meter in the gap reads <b>${r3(i * 1000)} mA</b>. What is the LED's Vf?`, a: vf, unit: "V", tol: 0.02, working: `The resistor drops I × R = ${r3(i)} × 1,000 = ${r3(i * r)} V. The LED gets the rest: 9 − ${r3(i * r)} = <b>${r3(vf)} V</b>.` }; },
      () => ({ kind: "choice", q: "A 3 V coin cell and a white LED (Vf 3.2 V). What happens?", options: ["It needs a 68 Ω resistor", "It lights dimly or not at all: there's no headroom for a resistor", "It blows up"], answer: 1, why: "3 − 3.2 is below zero. The LED barely conducts; the cell's own resistance is what limits the little current there is." })
    ]
  };

  // ---------- M3: Power and heat ----------
  const m3 = {
    id: "m3", code: "M3", icon: "♨️", title: "Power and heat", after: "b-power", tier: "basics",
    summary: "P = V × I, its two Ohm's-law cousins, and why a ¼ W resistor cooks.",
    formulas: [{ f: "P = V × I · P = I² × R · P = V² ÷ R", says: "Watts. Use the one that matches what you know. Keep a resistor under half its rating.", ex: "(9 − 2)² ÷ 100 = 0.49 W: too hot for ¼ W" }],
    steps: [
      { t: "card", title: "Power is energy per second", html: `<p><b>P = V × I</b>, in watts. A resistor turns that power into heat. Resistors have a <b>power rating</b>: the common through-hole ones are ¼ W (0.25 W).</p><p>Rule of thumb: keep it under <b>half</b> the rating, so under 0.125 W for a ¼ W resistor. Hotter than that and it gets too hot to touch, then drifts or burns.</p>`,
        how: "V across the part (measured or worked out), I through it. The rating is in the shop listing or the datasheet, or guess from size: the usual small one is ¼ W.",
        q: { kind: "calc", est: true, q: "A resistor drops 5 V with 20 mA through it. Power?", a: 0.1, unit: "W", tol: 0.02, working: "P = 5 × 0.02 = <b>0.1 W</b> (100 mW). Under 0.125 W, so a ¼ W resistor is fine." } },
      { t: "rearrange", title: "Rearrange it: current from power", spec: { left: "P", right: "V × I", goal: "I", why: "<b>I = P ÷ V</b>. Handy for “how much current does a 60 W, 12 V lamp take?”: 5 A." } },
      { t: "card", title: "Two more versions from Ohm's law", html: `<p>Put V = I × R into P = V × I and you get <b>P = I² × R</b>. Put I = V ÷ R in and you get <b>P = V² ÷ R</b>.</p><p>Use whichever matches what you know: current and resistance, or voltage and resistance.</p>`,
        how: "Know I and R? Use I²R. Know V and R? Use V²/R. Know V and I? Use V × I." },
      { t: "worked", title: "Worked example: the hot resistor", lines: [
        ["A red LED on 9 V with a 100 Ω resistor. Is a ¼ W resistor OK?", ""],
        ["Vs = 9 V; Vf = 2 V", SRC.label],
        ["Resistor voltage: 9 − 2 = 7 V", SRC.sum],
        ["P = V² ÷ R = 7² ÷ 100 = 49 ÷ 100 = 0.49 W", SRC.sum],
        ["0.49 W is nearly twice the 0.25 W rating: it will cook. (And the LED gets 70 mA, far over 30 mA.)", SRC.ds],
        ["Fix: R = (9 − 2) ÷ 0.015 = 467 Ω → 470 Ω. Then P = 7² ÷ 470 = 0.104 W ✓", SRC.sum]
      ] },
      { t: "build", title: "Build it: power from current and resistance", spec: { target: "P", unit: "W", vars: { I: { v: 0.07, u: "A", show: "70 mA" }, R: { v: 100, u: "Ω" } }, solution: "I² × R", ops: ["+", "−", "×", "÷", "(", ")", "²"], placeholder: "I^2 * R", why: "Squared first, then times R: 0.07² × 100 = 0.0049 × 100 = 0.49 W." } },
      { t: "practice", title: "Practice: power and ratings" }
    ],
    gens: [
      () => { const v = M.pick([3, 5, 9, 12]), i = M.pick([10, 20, 50, 100, 250]) / 1000; return { kind: "calc", est: true, q: `${v} V across a part, ${eng(i, "A")} through it. Power?`, a: v * i, unit: "W", tol: 0.02, working: `P = ${v} × ${i} = <b>${eng(v * i, "W")}</b>.` }; },
      () => { const i = M.pick([10, 20, 30, 50]) / 1000, r = M.e12(47, 470); return { kind: "calc", est: true, q: `${eng(i, "A")} through <b>${eng(r, "Ω")}</b>. Power in the resistor?`, a: i * i * r, unit: "W", tol: 0.02, working: `P = I² × R = ${i}² × ${r} = <b>${eng(i * i * r, "W")}</b>.` }; },
      () => { const v = M.pick([5, 7, 10, 12]), r = M.e12(100, 2200); return { kind: "calc", est: true, q: `${v} V across <b>${eng(r, "Ω")}</b>. Power?`, a: v * v / r, unit: "W", tol: 0.02, working: `P = V² ÷ R = ${v * v} ÷ ${r} = <b>${eng(v * v / r, "W")}</b>.` }; },
      () => { const p = M.pick([0.04, 0.09, 0.2, 0.4, 0.8]); const opts = ["¼ W (0.25 W)", "½ W", "1 W", "2 W"], lim = [0.125, 0.25, 0.5, 1]; const ans = lim.findIndex((l) => p <= l); return { kind: "choice", q: `A resistor will dissipate ${p} W. Smallest rating that keeps it under half its rating?`, options: opts, answer: ans, why: `Half of each rating: 0.125, 0.25, 0.5, 1 W. The first one at or above ${p} W is <b>${opts[ans]}</b>.` }; },
      () => { const p = M.pick([6, 12, 24, 60]), v = 12; return { kind: "calc", q: `A ${p} W lamp on a ${v} V supply. Current?`, a: p / v, unit: "A", tol: 0.02, working: `I = P ÷ V = ${p} ÷ ${v} = <b>${r3(p / v)} A</b>.` }; }
    ]
  };

  // ---------- M4: Series ----------
  const m4 = {
    id: "m4", code: "M4", icon: "🔗", title: "Series circuits", after: "b-series", tier: "basics",
    summary: "One path: the same current everywhere, resistances add, and the voltage is shared.",
    diagrams: ["seriesR", "seriesLED"],
    formulas: [
      { f: "R = R1 + R2 + …", says: "Series: one path. Same I through each. Voltages add up to the supply.", ex: "1 kΩ + 470 Ω = 1,470 Ω; 9 ÷ 1,470 = 6.12 mA" },
      { f: "R = (Vs − Vf1 − Vf2) ÷ I", says: "Series LEDs: take off each LED's Vf, the resistor gets what's left.", ex: "(5 − 2 − 2) ÷ 0.015 = 67 Ω → 68 Ω" }
    ],
    steps: [
      { t: "diagram", id: "seriesR" },
      { t: "card", title: "Same current, shared voltage", html: `<p>In series there's <b>one path</b>, so the <b>same current</b> flows through every part. The resistances <b>add</b>: R = R1 + R2.</p><p>Each resistor drops V = I × its own R. Add the drops up and you get the supply voltage back. (That's Kirchhoff's voltage law, coming properly in M6.)</p>`,
        how: "Trace it with your finger: if you can get from + to − without choosing a direction at a junction, it's all in series.",
        q: { kind: "calc", est: true, q: "1 kΩ and 470 Ω in series on 9 V. Current?", a: 9 / 1470, unit: "A", tol: 0.02, working: "R = 1,000 + 470 = 1,470 Ω. I = 9 ÷ 1,470 = <b>6.12 mA</b>." } },
      { t: "card", title: "Who gets the voltage?", html: `<p>The bigger resistor gets the bigger share. With 1 kΩ and 470 Ω on 9 V at 6.12 mA:</p><p>V1 = 0.00612 × 1,000 = <b>6.12 V</b>. V2 = 0.00612 × 470 = <b>2.88 V</b>. Together: 9.00 V ✓.</p>`,
        how: "Shares are in proportion to resistance: 1,000 ÷ 1,470 of 9 V is 6.12 V.",
        q: { kind: "calc", q: "Same circuit: what voltage is across the 470 Ω?", a: 9 * 470 / 1470, unit: "V", tol: 0.02, working: "0.00612 × 470 = <b>2.88 V</b>. Check: 6.12 + 2.88 = 9 V." } },
      { t: "build", title: "Build it: series current", spec: { target: "I", unit: "A", vars: { Vs: { v: 9, u: "V" }, R1: { v: 1000, u: "Ω", show: "1 kΩ" }, R2: { v: 470, u: "Ω" } }, solution: "Vs ÷ (R1 + R2)", placeholder: "Vs / (R1 + R2)" } },
      { t: "diagram", id: "seriesLED" },
      { t: "build", title: "Build it: two LEDs in series", spec: { target: "R", unit: "Ω", vars: { Vs: { v: 5, u: "V" }, Vf1: { v: 2, u: "V", note: "red" }, Vf2: { v: 2, u: "V", note: "red" }, I: { v: 0.015, u: "A", show: "15 mA" } }, solution: "(Vs − Vf1 − Vf2) ÷ I", placeholder: "(Vs - Vf1 - Vf2) / I", why: "67 Ω, so 68 Ω. Series LEDs share one current, so they match in brightness and save power." } },
      { t: "card", title: "Your bench: series resistors", html: `<p>In <b>Tinkercad</b>: 9 V battery, 1 kΩ and 470 Ω in series, as in the diagram. One multimeter on Voltage across the 470 Ω.</p>`, diagram: "seriesR" },
      { t: "ask", q: { kind: "calc", est: true, q: "Predict the voltage across the 470 Ω.", a: 9 * 470 / 1470, unit: "V", tol: 0.02, working: "I = 9 ÷ 1,470 = 6.12 mA; V = 0.00612 × 470 = <b>2.88 V</b>." } },
      { t: "measure", id: "v2", ask: "Measure it. Voltage across the 470 Ω?", unit: "V", min: 0.5, max: 9 },
      { t: "compare", label: "voltage", pred: () => r3(9 * 470 / 1470), meas: (v) => v.v2, unit: "V", explain: "Ideal parts in Tinkercad: it should be almost exact. With real 5% resistors you could see anything from about 2.7 to 3.0 V." },
      { t: "practice", title: "Practice: series" }
    ],
    gens: [
      () => { const a = M.e12(100, 10000), b = M.e12(100, 10000), v = M.pick([5, 9, 12]); return { kind: "calc", est: true, q: `${eng(a, "Ω")} and ${eng(b, "Ω")} in series on ${v} V. Current?`, a: v / (a + b), unit: "A", tol: 0.02, working: `R = ${a} + ${b} = ${a + b} Ω. I = ${v} ÷ ${a + b} = <b>${eng(v / (a + b), "A")}</b>.` }; },
      () => { const a = M.e12(100, 10000), b = M.e12(100, 10000), v = M.pick([5, 9, 12]); return { kind: "calc", est: true, q: `${eng(a, "Ω")} (R1) and ${eng(b, "Ω")} (R2) in series on ${v} V. Voltage across R1?`, a: v * a / (a + b), unit: "V", tol: 0.02, working: `I = ${v} ÷ ${a + b} = ${eng(v / (a + b), "A")}. V1 = I × ${a} = <b>${r3(v * a / (a + b))} V</b>.` }; },
      () => { const n = M.pick([2, 3]), L = M.pick(LEDS.slice(0, 2)), vs = n === 2 ? M.pick([5, 9]) : 9, i = M.pick([10, 15, 20]) / 1000; return { kind: "calc", est: true, q: `${n} ${L.name} LEDs in series (Vf ${L.vf} V each) on ${vs} V at ${eng(i, "A")}. Resistor?`, a: (vs - n * L.vf) / i, unit: "Ω", tol: 0.02, working: `(${vs} − ${n} × ${L.vf}) ÷ ${i} = ${r3(vs - n * L.vf)} ÷ ${i} = <b>${eng((vs - n * L.vf) / i, "Ω")}</b>.` }; },
      () => { const v = M.pick([3.3, 5]), L = LEDS[3]; return { kind: "choice", q: `Two blue LEDs (Vf ${L.vf} V each) in series on ${v} V. Will they light?`, options: ["Yes, brightly", "No: they need about 6.2 V together", "Only one will"], answer: 1, why: `In series their Vf adds: 2 × ${L.vf} = ${2 * L.vf} V, more than ${v} V. Use a higher supply or put them in parallel, each with its own resistor.` }; }
    ]
  };

  // ---------- M5: Parallel ----------
  const m5 = {
    id: "m5", code: "M5", icon: "🪜", title: "Parallel circuits", after: "b-parallel", tier: "basics",
    summary: "Side by side: the same voltage across each branch, currents add, and the total resistance falls.",
    diagrams: ["parallelLED", "sharedR"],
    formulas: [
      { f: "R = (R1 × R2) ÷ (R1 + R2) · 1/R = 1/R1 + 1/R2 + …", says: "Parallel: same V across each branch. Currents add. Total is less than the smallest.", ex: "1 kΩ ∥ 1 kΩ = 500 Ω" },
      { f: "I total = I1 + I2 + …", says: "The supply gives the sum of the branch currents (Kirchhoff's current law).", ex: "two 13.6 mA LEDs = 27.3 mA" }
    ],
    steps: [
      { t: "diagram", id: "parallelLED" },
      { t: "card", title: "Same voltage, currents add", html: `<p>In parallel, each branch connects across the <b>same two points</b>, so each gets the <b>same voltage</b>. Each branch's current is worked out on its own with Ohm's law, and the supply gives the <b>total</b>: I = I1 + I2.</p>`,
        how: "Trace it: if your finger has to choose a direction at a junction, the paths after it are in parallel.",
        q: { kind: "calc", est: true, q: "Two 1 kΩ resistors in parallel on 9 V. Total current from the battery?", a: 0.018, unit: "A", tol: 0.02, working: "Each branch: 9 ÷ 1,000 = 9 mA. Total: 9 + 9 = <b>18 mA</b>." } },
      { t: "card", title: "Total resistance goes down", html: `<p>More branches means more paths, so more current for the same voltage: the total resistance <b>falls</b>. It's always less than the smallest branch.</p><p>For two: <b>product over sum</b>, R = (R1 × R2) ÷ (R1 + R2). For any number: 1/R = 1/R1 + 1/R2 + …, then flip it.</p><p>Two equal resistors in parallel make exactly half.</p>`,
        how: "Sanity check: your answer must be smaller than the smallest resistor. If it isn't, you added instead of combining.",
        q: { kind: "calc", est: true, q: "1 kΩ in parallel with 470 Ω. Total?", a: 1000 * 470 / 1470, unit: "Ω", tol: 0.02, working: "(1,000 × 470) ÷ (1,000 + 470) = 470,000 ÷ 1,470 = <b>320 Ω</b>. Less than 470 ✓." } },
      { t: "build", title: "Build it: product over sum", spec: { target: "R", unit: "Ω", vars: { R1: { v: 1000, u: "Ω", show: "1 kΩ" }, R2: { v: 470, u: "Ω" } }, solution: "(R1 × R2) ÷ (R1 + R2)", placeholder: "(R1 * R2) / (R1 + R2)", why: "Units check: Ω × Ω ÷ Ω = Ω. That's a quick way to remember it's product over sum, not sum over product." } },
      { t: "build", title: "Build it: the long way (1 over)", spec: { target: "R", unit: "Ω", vars: { R1: { v: 1000, u: "Ω", show: "1 kΩ" }, R2: { v: 470, u: "Ω" }, R3: { v: 2200, u: "Ω", show: "2.2 kΩ" } }, solution: "1 ÷ (1 ÷ R1 + 1 ÷ R2 + 1 ÷ R3)", ops: ["+", "−", "×", "÷", "(", ")", "1"], placeholder: "1 / (1/R1 + 1/R2 + 1/R3)", why: "Three branches: 1 ÷ (1/1000 + 1/470 + 1/2200) = 276 Ω. Still less than 470 ✓." } },
      { t: "diagram", id: "sharedR" },
      { t: "card", title: "Your bench: parallel LEDs", html: `<p>In <b>Tinkercad</b> (or the 🔧 Bench): 5 V supply, two branches, each with a 220 Ω resistor and a red LED, as in the parallel diagram. Meter in the gap between the battery's + and the rail.</p>`, diagram: "parallelLED" },
      { t: "ask", q: { kind: "calc", est: true, q: "Predict the battery current (Vf 2 V for both).", a: 2 * 3 / 220, unit: "A", tol: 0.03, working: "Each branch: (5 − 2) ÷ 220 = 13.6 mA. Total: <b>27.3 mA</b>." } },
      { t: "measure", id: "it", ask: "Measure the total current from the battery.", unit: "mA", min: 5, max: 60 },
      { t: "compare", label: "current", pred: () => r3(2 * 3 / 220 * 1000), meas: (v) => v.it, unit: "mA", explain: "If it's a little different, measure each LED's Vf: (5 − Vf) ÷ 220 per branch, then add." },
      { t: "practice", title: "Practice: parallel" }
    ],
    gens: [
      () => { const a = M.e12(100, 10000), b = M.e12(100, 10000); return { kind: "calc", est: true, q: `${eng(a, "Ω")} in parallel with ${eng(b, "Ω")}. Total resistance?`, a: a * b / (a + b), unit: "Ω", tol: 0.02, working: `(${a} × ${b}) ÷ (${a} + ${b}) = <b>${eng(a * b / (a + b), "Ω")}</b>. Smaller than ${eng(Math.min(a, b), "Ω")} ✓.` }; },
      () => { const r = M.e12(100, 10000), n = M.pick([2, 3, 4]); return { kind: "calc", q: `${n} × ${eng(r, "Ω")} resistors, all in parallel. Total?`, a: r / n, unit: "Ω", tol: 0.02, working: `Equal resistors in parallel: R ÷ n = ${r} ÷ ${n} = <b>${eng(r / n, "Ω")}</b>.` }; },
      () => { const v = M.pick([5, 9, 12]), a = M.e12(220, 4700), b = M.e12(220, 4700); return { kind: "calc", est: true, q: `${eng(a, "Ω")} and ${eng(b, "Ω")} in parallel across ${v} V. Total current?`, a: v / a + v / b, unit: "A", tol: 0.02, working: `${v} ÷ ${a} = ${eng(v / a, "A")}; ${v} ÷ ${b} = ${eng(v / b, "A")}. Add: <b>${eng(v / a + v / b, "A")}</b>.` }; },
      () => { const n = M.pick([3, 4, 6, 8]), i = M.pick([10, 15, 20]) / 1000; return { kind: "calc", est: true, q: `${n} LEDs in parallel, each with its own resistor, each at ${eng(i, "A")}. Battery current?`, a: n * i, unit: "A", tol: 0.02, working: `${n} × ${eng(i, "A")} = <b>${eng(n * i, "A")}</b>. Add the branches.` }; },
      () => ({ kind: "choice", q: "Why give each parallel LED its own resistor?", options: ["It looks neater", "LEDs' Vf never match exactly, so one would hog the current", "It's needed for series circuits"], answer: 1, why: "With one shared resistor, the LED with the lowest Vf takes most of the current and can burn out." })
    ]
  };

  // ---------- Demo project: Pocket torch ----------
  const torch = {
    id: "torch", code: "Demo", icon: "🔦", title: "Pocket torch, worked start to finish", after: "m2", tier: "basics", demo: true,
    summary: "One complete worked example, from a bare 3 V battery to a measured, working torch. Then the same project three more times, with less help each time.",
    diagrams: ["loop", "seriesLED", "parallelLED"],
    formulas: [],
    steps: [
      { t: "card", title: "The goal", html: `<p>Make a pocket torch: a <b>3 V battery</b> (2 × AA) and a <b>red LED</b>, running at a safe current. You'll do every step an engineer does, in order: find the figures, do the sum, choose a real part, check it, build it, measure it, explain the difference.</p>`, how: "Every number you use will be tagged with where it came from: 📄 datasheet, 🏷️ on the part, 📏 measured, 🧮 worked out, 🎯 your choice." },
      { t: "card", title: "Step 1: find Vf from the datasheet", html: DS("red", 2.0, 2.4, 30, "red"), how: "Typical is what you design with. Max is the worst case.",
        q: { kind: "calc", q: "📄 What's the typical forward voltage?", a: 2.0, unit: "V", tol: 0.01, working: "Typ column: <b>2.0 V</b>." } },
      { t: "ask", q: { kind: "calc", q: "📄 And the most current it may take continuously?", a: 0.03, unit: "A", tol: 0.01, working: "Continuous Forward Current, Max: <b>30 mA</b>." } },
      { t: "card", title: "Step 2: choose the current", html: `<p>30 mA is the limit, not the target. Running at half to two-thirds of the limit keeps the LED cool and long-lived, and it's still bright. <b>🎯 Choose 15 mA.</b></p><p>Cross-check Vf: diode mode on the meter should read about 1.8 V, and the colour table says 1.8–2.2 V for red. All three agree.</p>` },
      { t: "ask", q: { kind: "calc", q: "Step 3, back to base: 15 mA in amps?", a: 0.015, unit: "A", tol: 0.01, working: "÷ 1,000: <b>0.015 A</b>." } },
      { t: "build", title: "Step 4: build the equation", spec: { target: "R", unit: "Ω", vars: { Vs: { v: 3, u: "V", note: "🏷️ battery" }, Vf: { v: 2, u: "V", note: "📄 datasheet" }, I: { v: 0.015, u: "A", show: "15 mA", note: "🎯 chosen" } }, solution: "(Vs − Vf) ÷ I", placeholder: "(Vs - Vf) / I" } },
      { t: "ask", q: { kind: "calc", est: true, q: "Step 5: estimate, then work out the exact resistance.", a: 1 / 0.015, unit: "Ω", tol: 0.02, working: "Estimate: 1 V ÷ 15 mA → under 100 Ω. Exact: (3 − 2) ÷ 0.015 = <b>66.7 Ω</b>." } },
      { t: "ask", q: { kind: "choice", q: "Step 6: shops sell standard (E12) values. Which do you buy?", options: ["56 Ω", "68 Ω", "82 Ω", "100 Ω"], answer: 1, why: "Pick the next value <b>up</b> from 66.7 Ω: 68 Ω. A smaller one (56 Ω) would push the current over 15 mA. 82 Ω or 100 Ω work too, just dimmer." } },
      { t: "ask", q: { kind: "calc", q: "Step 7: with 68 Ω, what current will actually flow?", a: 1 / 68, unit: "A", tol: 0.02, working: "(3 − 2) ÷ 68 = 0.0147 A = <b>14.7 mA</b>." } },
      { t: "ask", q: { kind: "calc", q: "Step 8: power in the resistor?", a: 1 / 68, unit: "W", tol: 0.03, working: "P = V × I = 1 × 0.0147 = <b>0.0147 W</b> (14.7 mW). A ¼ W resistor is rated 250 mW, so it's barely warm." } },
      { t: "diagram", id: "loop", title: "Step 9: build it" },
      { t: "card", title: "Step 9: build it in Tinkercad", html: `<ol><li>Open Tinkercad Circuits and start a new circuit.</li><li>Add a breadboard, then <b>two 1.5 V batteries in series</b> (+ of one to − of the other) for 3 V. Or use the coin cell, but it has hidden internal resistance, so expect less current.</li><li>Lay it out like the diagram: + rail → column 3; 68 Ω from column 3 to column 7; LED long leg in column 7, short leg in column 8; column 8 → − rail.</li><li>Add a multimeter on Current in the gap (like the meter diagram), and a second on Voltage across the LED.</li><li>Start Simulation.</li></ol>`, how: "No Tinkercad to hand? The 🔧 Bench at the top of the app has a 3 V battery, a 68 Ω resistor and a meter." },
      { t: "measure", id: "i", ask: "Step 10, measure: what current does the meter show?", unit: "mA", min: 1, max: 40 },
      { t: "measure", id: "vf", ask: "And the voltage across the lit LED (its real Vf)?", unit: "V", min: 1.5, max: 2.8 },
      { t: "compare", label: "current", pred: () => 14.7, meas: (v) => v.i, recalc: (v) => (3 - v.vf) / 68 * 1000, unit: "mA", explain: "Different? Recalculate with your measured Vf: (3 − Vf) ÷ 68. Real batteries also sag a little under load, and a real 68 Ω resistor can be 5% out." },
      { t: "card", title: "What just happened", html: `<p>You took a figure from a datasheet, chose a current, went back to base units, built the equation, estimated, calculated, picked a real part, checked its power, built it and measured it. That's the whole method. Every LED circuit you ever build is this, with different numbers.</p><p>Now do it again, with less help each time.</p>` },
      { t: "card", title: "You lead: a white LED on 5 V", html: `<p>No numbers given this time, except the part. <b>A white LED on a 5 V USB supply.</b></p>${DS("white", 3.1, 3.4, 30, "white")}<p>Same method: Vf, current, base units, sum, standard value, actual current, power.</p>` },
      { t: "ask", q: { kind: "calc", est: true, q: "Exact resistor for 15 mA?", a: (5 - 3.1) / 0.015, unit: "Ω", tol: 0.02, working: "(5 − 3.1) ÷ 0.015 = <b>127 Ω</b>." } },
      { t: "ask", q: { kind: "calc", q: "Next E12 value up? (E12: …100, 120, 150, 180…)", a: 150, unit: "Ω", tol: 0.001, working: "127 Ω → <b>150 Ω</b> (120 is below it)." } },
      { t: "ask", q: { kind: "calc", q: "Actual current with that resistor?", a: 1.9 / 150, unit: "A", tol: 0.02, working: "1.9 ÷ 150 = <b>12.7 mA</b>." } },
      { t: "diagram", id: "seriesLED", title: "Two LEDs in series" },
      { t: "ask", q: { kind: "calc", est: true, q: "Series: two red LEDs (2.0 V each) on 5 V at 15 mA. Exact resistor?", a: 1 / 0.015, unit: "Ω", tol: 0.02, working: "(5 − 2 − 2) ÷ 0.015 = <b>66.7 Ω</b> → 68 Ω." } },
      { t: "diagram", id: "parallelLED", title: "Two LEDs in parallel" },
      { t: "ask", q: { kind: "calc", est: true, q: "Parallel: two red LEDs on 5 V, each with its own resistor, 15 mA each. Each resistor (exact)?", a: 3 / 0.015, unit: "Ω", tol: 0.02, working: "Each branch gets the full 5 V: (5 − 2) ÷ 0.015 = <b>200 Ω</b> → 220 Ω." } },
      { t: "ask", q: { kind: "calc", q: "With 220 Ω each, how much current does the supply give in total?", a: 2 * 3 / 220, unit: "A", tol: 0.02, working: "Each: 3 ÷ 220 = 13.6 mA. Total: 13.6 + 13.6 = <b>27.3 mA</b>. Series used 15 mA for two LEDs; parallel uses nearly double." } }
    ],
    gens: []
  };

  const MODULES = [m0, m1, m2, torch, m3, m4, m5];
  // Stage B to D, shown locked so the whole track is visible.
  const COMING = [
    ["M6", "Kirchhoff's laws", "KVL loops, KCL nodes, two-battery circuits"], ["M7", "Dividers and loading", "Sensor dividers, the LDR night light"],
    ["M8", "Batteries and real sources", "mAh, internal resistance, 7805 and LM317 regulators"], ["M9", "Capacitors, RC and the 555", "τ = RC, 555 astable and monostable, 4017 chaser"],
    ["M10", "Transistors and MOSFETs", "Base resistors, saturation, ULN2003"], ["M11", "Thevenin and superposition", "One source, one resistor"],
    ["M12", "Op-amps", "LM358 comparator and gain"], ["M13", "AC and filters", "RMS, reactance, cut-off, decibels"],
    ["L1–L8", "Logic, up to a tiny CPU", "Truth tables, 74HC gates, 74HC595, flip-flops, a 4-bit CPU"]
  ];
  return { MODULES, COMING, byId: Object.fromEntries(MODULES.map((m) => [m.id, m])), DS, IV, SRC, LEDS };
})();
