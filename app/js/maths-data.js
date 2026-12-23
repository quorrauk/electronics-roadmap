// The maths track: modules M0 to M13, the Pocket torch demo project and the logic track L1 to L8.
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

  // ---------- Stage B datasheet excerpts (figures typical of the real parts) ----------
  const SHEET = (head, rows) => `<div class="ds-sheet"><div class="ds-head">${head}</div><table><tr><th>Parameter</th><th>Min</th><th>Typ</th><th>Max</th><th>Unit</th><th>Condition</th></tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
  const DS7805 = SHEET("Example datasheet · 7805 fixed 5 V regulator, TO-220", [
    ["Output voltage", "4.8", "5.0", "5.2", "V", "I<sub>O</sub> = 5 mA to 1 A"], ["Input voltage", "7", "", "35", "V", ""], ["Dropout voltage", "", "2.0", "", "V", "I<sub>O</sub> = 1 A"],
    ["Output current", "", "", "1.5", "A", "with heatsink"], ["Quiescent current", "", "5", "8", "mA", ""], ["Thermal resistance, junction to air", "", "65", "", "°C/W", "no heatsink"],
    ["Input capacitor", "", "0.33", "", "µF", "if far from the supply"], ["Output capacitor", "", "0.1", "", "µF", "improves transient response"]]);
  const DS555 = SHEET("Example datasheet · NE555 timer, 8-pin DIP", [
    ["Supply voltage, V<sub>CC</sub>", "4.5", "", "16", "V", ""], ["Supply current (output low)", "", "3", "6", "mA", "V<sub>CC</sub> = 5 V"], ["Output current, pin 3 (sink or source)", "", "", "200", "mA", ""],
    ["Threshold voltage, pin 6", "", "⅔ V<sub>CC</sub>", "", "V", ""], ["Trigger voltage, pin 2", "", "⅓ V<sub>CC</sub>", "", "V", ""], ["Reset voltage, pin 4", "0.3", "", "1", "V", "below this the chip resets"]]);

  // ---------- M6: Kirchhoff's laws ----------
  const VN = (9 / 1000 + 5 / 2200) / (1 / 1000 + 1 / 2200 + 1 / 4700);
  const m6 = {
    id: "m6", code: "M6", icon: "🔄", title: "Kirchhoff's laws", after: "m5", tier: "basics",
    summary: "Two rules that solve any circuit: voltages round a loop add to zero, and currents into a junction equal the currents out.",
    diagrams: ["kvl", "kcl", "twoSource"],
    formulas: [
      { f: "KVL: ΣV = 0 round any loop", says: "The rises (batteries) equal the drops (parts) on every closed loop.", ex: "9 V = 6.12 V + 2.88 V" },
      { f: "KCL: ΣI in = ΣI out", says: "No current is made or lost at a junction.", ex: "15 mA in = 9 + 4.1 + 1.9 mA out" },
      { f: "Vn = (V1/R1 + V2/R2) ÷ (1/R1 + 1/R2 + 1/R3)", says: "Node voltage: two sources feeding one point, R3 to ground.", ex: "9 V, 5 V, 1k, 2.2k, 4.7k → 6.76 V" }
    ],
    steps: [
      { t: "diagram", id: "kvl" },
      { t: "card", title: "KVL: round the loop", html: `<p><b>Kirchhoff's voltage law</b>: go all the way round any closed loop, adding every rise and every drop. The total is <b>zero</b>.</p><p>In practice: the battery's voltage is used up exactly by the parts in that loop. No more, no less.</p>`,
        how: "Measure each part's voltage and add them. If they don't come to the supply, you've missed a part, a probe is in the wrong place, or there's a bad joint eating the difference.",
        q: { kind: "calc", q: "A 12 V loop has an LED dropping 2.2 V and a resistor dropping 7.3 V. What does the third part drop?", a: 2.5, unit: "V", tol: 0.01, working: "12 − 2.2 − 7.3 = <b>2.5 V</b>." } },
      { t: "card", title: "KCL: at a junction", html: `<p><b>Kirchhoff's current law</b>: everything flowing into a junction flows out again. Current splits at a junction and joins up at the next one.</p><p>You've used it already: in M5 the battery current was the branch currents added up.</p>`,
        how: "An arrow you guessed the wrong way round just comes out negative. That's fine: the size is right and the minus sign tells you the real direction.",
        q: { kind: "calc", q: "40 mA flows into a junction. Two branches take 12 mA and 19 mA. What's in the third?", a: 0.009, unit: "A", tol: 0.01, working: "40 − 12 − 19 = <b>9 mA</b>." } },
      { t: "diagram", id: "kcl" },
      { t: "build", title: "Build it: the battery current", spec: { target: "I", unit: "A", vars: { Vs: { v: 9, u: "V" }, R1: { v: 1000, u: "Ω", show: "1 kΩ" }, R2: { v: 2200, u: "Ω", show: "2.2 kΩ" }, R3: { v: 4700, u: "Ω", show: "4.7 kΩ" } }, solution: "Vs ÷ R1 + Vs ÷ R2 + Vs ÷ R3", placeholder: "Vs/R1 + Vs/R2 + Vs/R3", why: "9 + 4.09 + 1.91 = 15.0 mA. Each branch has the full 9 V across it (KVL), and the battery supplies all three added up (KCL)." } },
      { t: "diagram", id: "twoSource" },
      { t: "worked", title: "Worked example: the node voltage", lines: [
        ["9 V through R1 = 1 kΩ and 5 V through R2 = 2.2 kΩ meet at one point, Vn. R3 = 4.7 kΩ goes from Vn to ground.", "🏷️ on the parts"],
        ["KCL at Vn: current in from each source = current out to ground.", ""],
        ["(9 − Vn) ÷ 1,000 + (5 − Vn) ÷ 2,200 = Vn ÷ 4,700", "🧮 worked out"],
        ["Gather the Vn terms: 9/1,000 + 5/2,200 = Vn × (1/1,000 + 1/2,200 + 1/4,700)", "🧮 worked out"],
        ["0.011273 = Vn × 0.0016673", "🧮 worked out"],
        [`Vn = 0.011273 ÷ 0.0016673 = <b>${r3(VN)} V</b>`, "🧮 worked out"],
        [`Check it's between 0 and 9 V ✓. Above 5 V, so current flows <i>into</i> the 5 V battery: (5 − ${r3(VN)}) ÷ 2,200 = ${eng((5 - VN) / 2200, "A")}.`, "🧮 worked out"]] },
      { t: "build", title: "Build it: the node voltage", spec: { target: "Vn", unit: "V", vars: { V1: { v: 9, u: "V" }, V2: { v: 5, u: "V" }, R1: { v: 1000, u: "Ω", show: "1 kΩ" }, R2: { v: 2200, u: "Ω", show: "2.2 kΩ" }, R3: { v: 4700, u: "Ω", show: "4.7 kΩ" } },
        solution: "(V1 ÷ R1 + V2 ÷ R2) ÷ (1 ÷ R1 + 1 ÷ R2 + 1 ÷ R3)", ops: ["+", "−", "×", "÷", "(", ")", "1"], placeholder: "(V1/R1 + V2/R2) / (1/R1 + 1/R2 + 1/R3)", why: "Units check: V ÷ Ω = A on top, 1 ÷ Ω on the bottom, and A ÷ (1/Ω) = A × Ω = V ✓." } },
      { t: "ask", q: { kind: "choice", q: `Vn is ${r3(VN)} V. Which way does current flow through the 5 V battery?`, options: ["Out of its + terminal, as normal", "Into its + terminal: the 9 V side is charging it", "No current flows through it"], answer: 1, why: `Vn is higher than 5 V, so current runs from Vn back into the 5 V battery's +: (5 − ${r3(VN)}) ÷ 2,200 = ${eng((5 - VN) / 2200, "A")}. The minus sign is the answer telling you the direction. With real cells that's a problem: never put batteries of different voltages in parallel.` } },
      { t: "card", title: "Fault finding: the missing volts", html: `<p>A 9 V loop has two resistors. You measure <b>5.1 V</b> across one and <b>2.4 V</b> across the other. The battery reads 9.0 V.</p>`,
        how: "KVL says the drops must add up to 9 V. Something you haven't measured is taking the rest.",
        q: { kind: "choice", q: "Where are the other 1.5 V?", options: ["They were used up as heat in the battery", "Across something else in the loop: a loose jumper, a bad joint or a dirty contact", "The meter is wrong; KVL doesn't always hold"], answer: 1, why: "A poor connection has resistance, so it drops voltage like a resistor. Probe across each wire and joint: the one showing 1.5 V is your fault." } },
      { t: "card", title: "Your bench: two sources, one node", html: `<p>In <b>Falstad</b> or <b>Tinkercad</b>: a 9 V and a 5 V battery, R1 1 kΩ, R2 2.2 kΩ, R3 4.7 kΩ, wired as in the schematic. Meter on Voltage from the middle point to ground.</p>`, diagram: "twoSource" },
      { t: "measure", id: "vn", ask: "Measure Vn, from the middle point to ground.", unit: "V", min: 5, max: 9 },
      { t: "compare", label: "node voltage", pred: () => r3(VN), meas: (v) => v.vn, unit: "V", explain: "Simulators use ideal batteries, so it should be almost exact. Real batteries have internal resistance (M8), which shifts the answer a little." },
      { t: "practice", title: "Practice: Kirchhoff" }
    ],
    gens: [
      () => { const v = M.pick([5, 9, 12, 24]), a = r3(v * M.pick([0.2, 0.3, 0.45])), b = r3(v * M.pick([0.1, 0.15, 0.25])); return { kind: "calc", q: `A ${v} V loop: one part drops ${a} V, another ${b} V. What does the third drop?`, a: v - a - b, unit: "V", tol: 0.01, working: `KVL: ${v} − ${a} − ${b} = <b>${r3(v - a - b)} V</b>.` }; },
      () => { const i = M.pick([30, 50, 80, 120]), a = M.pick([5, 10, 12, 15]), b = M.pick([8, 9, 11, 14]); return { kind: "calc", q: `${i} mA flows into a junction. Two of its branches carry ${a} mA and ${b} mA. Current in the third?`, a: (i - a - b) / 1000, unit: "A", tol: 0.01, working: `KCL: ${i} − ${a} − ${b} = <b>${i - a - b} mA</b>.` }; },
      () => { const v = M.pick([5, 9, 12]), a = M.e12(470, 10000), b = M.e12(470, 10000), c = M.e12(470, 10000); const t = v / a + v / b + v / c; return { kind: "calc", est: true, q: `${eng(a, "Ω")}, ${eng(b, "Ω")} and ${eng(c, "Ω")} all in parallel across ${v} V. Battery current?`, a: t, unit: "A", tol: 0.02, working: `Each branch gets ${v} V: ${eng(v / a, "A")} + ${eng(v / b, "A")} + ${eng(v / c, "A")} = <b>${eng(t, "A")}</b>.` }; },
      () => { const v1 = M.pick([9, 12]), v2 = M.pick([3, 5]), r1 = M.e12(470, 4700), r2 = M.e12(470, 4700), r3v = M.e12(1000, 10000); const vn = (v1 / r1 + v2 / r2) / (1 / r1 + 1 / r2 + 1 / r3v); return { kind: "calc", q: `${v1} V through ${eng(r1, "Ω")} and ${v2} V through ${eng(r2, "Ω")} meet at a node, with ${eng(r3v, "Ω")} from the node to ground. Node voltage?`, a: vn, unit: "V", tol: 0.02, working: `(${v1}/${r1} + ${v2}/${r2}) ÷ (1/${r1} + 1/${r2} + 1/${r3v}) = <b>${r3(vn)} V</b>.` }; },
      () => { const v = M.pick([9, 12]), r1 = M.e12(1000, 10000), r2 = M.e12(1000, 10000); return { kind: "calc", q: `${v} V, then ${eng(r1, "Ω")}, then ${eng(r2, "Ω")} to ground. What does a meter read from the middle to ground?`, a: v * r2 / (r1 + r2), unit: "V", tol: 0.02, working: `I = ${v} ÷ ${r1 + r2}; drop across the bottom one = I × ${r2} = <b>${r3(v * r2 / (r1 + r2))} V</b>. KVL: the top one takes the other ${r3(v * r1 / (r1 + r2))} V.` }; },
      () => ({ kind: "choice", q: "You worked out a branch current and got −3 mA. What does the minus mean?", options: ["You made a mistake", "The current flows the other way to the arrow you drew", "The part is broken"], answer: 1, why: "Pick any direction for each arrow before you start. A negative answer is the maths telling you the real direction; the size is still right." })
    ]
  };

  // ---------- M7: Dividers and loading ----------
  const m7 = {
    id: "m7", code: "M7", icon: "➗", title: "Dividers and loading", after: "b-divider", tier: "basics",
    summary: "Two resistors make any voltage you want, for a sensor or a signal. Then why you can't power things from one.",
    diagrams: ["divider", "ldr", "loading"],
    formulas: [
      { f: "Vout = Vin × R2 ÷ (R1 + R2)", says: "R2 is the bottom resistor, the one to ground.", ex: "9 V, 10k over 4.7k → 2.88 V" },
      { f: "R1 = R2 × (Vin − Vout) ÷ Vout", says: "Design it: pick R2, work out the top resistor.", ex: "5 V → 3.3 V with 2 kΩ at the bottom → 1 kΩ" },
      { f: "Load ≥ 10 × R2", says: "Anything on Vout sits in parallel with R2. Keep it at least 10 times bigger.", ex: "10k/10k on 9 V: 4.5 V, with a 10k load 3.0 V" }
    ],
    steps: [
      { t: "diagram", id: "divider" },
      { t: "card", title: "Where the formula comes from", html: `<p>R1 and R2 are in series, so I = Vin ÷ (R1 + R2). The output is the drop across R2: Vout = I × R2.</p><p>Put them together: <b>Vout = Vin × R2 ÷ (R1 + R2)</b>. It's just M4 with a name.</p>`,
        how: "Sanity check: R2 ÷ (R1 + R2) is a fraction between 0 and 1, so Vout is always less than Vin. Bigger bottom resistor, higher output.",
        q: { kind: "calc", est: true, q: "12 V, R1 = 10 kΩ on top, R2 = 4.7 kΩ at the bottom. Vout?", a: 12 * 4700 / 14700, unit: "V", tol: 0.02, working: "12 × 4,700 ÷ 14,700 = <b>3.84 V</b>." } },
      { t: "build", title: "Build it: the divider", spec: { target: "Vout", unit: "V", vars: { Vin: { v: 9, u: "V" }, R1: { v: 10000, u: "Ω", show: "10 kΩ" }, R2: { v: 4700, u: "Ω", show: "4.7 kΩ" } }, solution: "Vin × R2 ÷ (R1 + R2)", placeholder: "Vin * R2 / (R1 + R2)" } },
      { t: "rearrange", title: "Rearrange it: find the total", spec: { left: "Vout", right: "Vin × R2 ÷ Rt", goal: "Rt", why: "<b>Rt = Vin × R2 ÷ Vout</b>, where Rt = R1 + R2. Take R2 away and you have R1: <b>R1 = R2 × (Vin − Vout) ÷ Vout</b>." } },
      { t: "build", title: "Build it: design a 5 V → 3.3 V divider", spec: { target: "R1", unit: "Ω", vars: { Vin: { v: 5, u: "V" }, Vout: { v: 3.3, u: "V" }, R2: { v: 2000, u: "Ω", show: "2 kΩ" } }, solution: "R2 × (Vin − Vout) ÷ Vout", placeholder: "R2 * (Vin - Vout) / Vout", why: "1,030 Ω, so 1 kΩ (gives 3.33 V). This is the classic way to bring a 5 V signal down for a 3.3 V ESP32 pin." } },
      { t: "diagram", id: "ldr" },
      { t: "card", title: "Sensor dividers", html: `<p>Swap one resistor for a sensor whose resistance changes (an LDR, a thermistor, a potentiometer) and Vout follows it. A microcontroller pin reads that voltage. That's how almost every simple analogue sensor works.</p>`,
        how: "Pick the fixed resistor about equal to the sensor's resistance in the middle of the range you care about. That gives the biggest swing there.",
        q: { kind: "calc", est: true, q: "5 V, LDR on top, 10 kΩ at the bottom. In the dusk the LDR is 40 kΩ. Vout?", a: 5 * 10 / 50, unit: "V", tol: 0.02, working: "5 × 10,000 ÷ (40,000 + 10,000) = <b>1.0 V</b>." } },
      { t: "diagram", id: "loading" },
      { t: "card", title: "Loading", html: `<p>Connect a load across R2 and it's in <b>parallel</b> with R2. The bottom gets smaller, so Vout drops.</p><p>10 kΩ ∥ 10 kΩ = 5 kΩ. Vout = 9 × 5k ÷ (10k + 5k) = <b>3.0 V</b>, not 4.5 V.</p>`,
        how: "A meter set to volts is 10 MΩ, so it barely loads a 10 kΩ divider. A motor or LED is tens of ohms: it collapses the divider completely.",
        q: { kind: "calc", q: "9 V, 10 kΩ on top, 10 kΩ at the bottom, and a 100 kΩ load on Vout. First: the bottom resistance (10k ∥ 100k)?", a: 1e9 / 110000, unit: "Ω", tol: 0.02, working: "(10,000 × 100,000) ÷ 110,000 = <b>9.09 kΩ</b>." } },
      { t: "ask", q: { kind: "calc", q: "So what's Vout with that 100 kΩ load?", a: 9 * (1e9 / 110000) / (10000 + 1e9 / 110000), unit: "V", tol: 0.02, working: "9 × 9,091 ÷ (10,000 + 9,091) = <b>4.29 V</b>. Only 5% down: that's why the rule is load ≥ 10 × R2." } },
      { t: "card", title: "Fault finding: the divider that gives everything", html: `<p>A 9 V divider with two 10 kΩ resistors should give 4.5 V. Your meter reads <b>9.0 V</b> at Vout.</p>`,
        how: "Vout equals Vin when no current flows through R1, so nothing drops across it.",
        q: { kind: "choice", q: "What's the most likely fault?", options: ["R1 is shorted", "R2 isn't connected to the − rail (or is open)", "The battery is too strong"], answer: 1, why: "If the bottom is open, no current flows, R1 drops nothing, and Vout sits at Vin. (A shorted R1 would also give 9 V, but an unplugged ground wire is far more common.) Tap the − end of R2 on the diagram to check what it's joined to." } },
      { t: "card", title: "Your bench: watch a divider sag", html: `<p>In <b>Tinkercad</b>: 9 V, two 10 kΩ resistors as a divider, meter on Vout. Note it reads 4.5 V. Then add a third 10 kΩ from Vout to ground (the load).</p>`, diagram: "loading" },
      { t: "ask", q: { kind: "calc", est: true, q: "Predict Vout with the 10 kΩ load.", a: 3, unit: "V", tol: 0.02, working: "Bottom: 10k ∥ 10k = 5 kΩ. 9 × 5,000 ÷ 15,000 = <b>3.0 V</b>." } },
      { t: "measure", id: "vl", ask: "Measure Vout with the load connected.", unit: "V", min: 1, max: 6 },
      { t: "compare", label: "loaded Vout", pred: () => 3, meas: (v) => v.vl, unit: "V", explain: "Real resistors are within 5%, so a real board might read anything from about 2.8 to 3.2 V." },
      { t: "practice", title: "Practice: dividers" }
    ],
    gens: [
      () => { const v = M.pick([3.3, 5, 9, 12]), a = M.e12(1000, 47000), b = M.e12(1000, 47000); return { kind: "calc", est: true, q: `${v} V, R1 = ${eng(a, "Ω")} on top, R2 = ${eng(b, "Ω")} at the bottom. Vout?`, a: v * b / (a + b), unit: "V", tol: 0.02, working: `${v} × ${b} ÷ (${a} + ${b}) = <b>${r3(v * b / (a + b))} V</b>.` }; },
      () => { const vin = M.pick([5, 9, 12]), vout = M.pick([1.2, 2.5, 3.3]), r2 = M.pick([1000, 2200, 4700, 10000]); return { kind: "calc", q: `Design a divider: ${vin} V in, ${vout} V out, R2 = ${eng(r2, "Ω")}. Exact R1?`, a: r2 * (vin - vout) / vout, unit: "Ω", tol: 0.02, working: `R1 = ${r2} × (${vin} − ${vout}) ÷ ${vout} = <b>${eng(r2 * (vin - vout) / vout, "Ω")}</b>.` }; },
      () => { const v = M.pick([5, 9]), r = M.pick([4700, 10000, 22000]), l = M.pick([4700, 10000, 22000, 100000]); const rp = r * l / (r + l); return { kind: "calc", q: `${v} V, two ${eng(r, "Ω")} resistors as a divider, and a ${eng(l, "Ω")} load on Vout. Loaded Vout?`, a: v * rp / (r + rp), unit: "V", tol: 0.02, working: `Bottom: ${r} ∥ ${l} = ${eng(rp, "Ω")}. ${v} × ${r3(rp)} ÷ (${r} + ${r3(rp)}) = <b>${r3(v * rp / (r + rp))} V</b> (unloaded: ${v / 2} V).` }; },
      () => { const ldr = M.pick([1000, 5000, 20000, 80000]); return { kind: "calc", est: true, q: `5 V, an LDR on top and 10 kΩ at the bottom. The LDR is ${eng(ldr, "Ω")}. Vout?`, a: 5 * 10000 / (ldr + 10000), unit: "V", tol: 0.02, working: `5 × 10,000 ÷ (${ldr} + 10,000) = <b>${r3(5 * 10000 / (ldr + 10000))} V</b>.` }; },
      () => ({ kind: "choice", q: "You need 5 V at 200 mA for a motor, from 9 V. Use a divider?", options: ["Yes, 4.7 kΩ and 5.6 kΩ", "No: the motor would load it down. Use a regulator (M8)", "Yes, if the resistors are ½ W"], answer: 1, why: "A motor is tens of ohms, far less than any sensible R2, so Vout would collapse. Dividers are for signals; regulators are for power." })
    ]
  };

  // ---------- M8: Batteries and real sources ----------
  const m8 = {
    id: "m8", code: "M8", icon: "🔋", title: "Batteries and real sources", after: "b-battery", tier: "basics",
    summary: "How long a battery lasts, why its voltage sags under load, and regulators that turn a wobbly battery into a steady 5 V.",
    diagrams: ["internalR", "reg7805"],
    formulas: [
      { f: "hours ≈ mAh ÷ mA × 0.8", says: "Runtime. The 0.8 allows for the battery's real usable capacity.", ex: "2,000 mAh at 20 mA ≈ 80 h" },
      { f: "r = (E − V) ÷ I", says: "Internal resistance: E with no load, V under load, I the load current.", ex: "(3.0 − 2.6) ÷ 0.02 = 20 Ω" },
      { f: "P = (Vin − Vout) × I", says: "Heat in a linear regulator (7805, LM317).", ex: "(12 − 5) × 0.2 = 1.4 W" },
      { f: "Vout = 1.25 × (1 + R2 ÷ R1)", says: "LM317 adjustable regulator.", ex: "R1 240 Ω, R2 720 Ω → 5.0 V" }
    ],
    steps: [
      { t: "card", title: "Runtime from mAh", html: `<p>A battery's capacity is in <b>mAh</b>: milliamps × hours. 2,000 mAh could give 2,000 mA for 1 hour, or 20 mA for 100 hours.</p><p>Real batteries give less, especially at high currents or in the cold, so multiply by about <b>0.8</b>.</p>`,
        how: "mAh is printed on the battery (🏷️) or its datasheet. Your circuit's current comes from your sums or a meter in the gap.",
        q: { kind: "plain", q: "A 2,000 mAh AA pack runs a 25 mA circuit. Roughly how many hours (with the × 0.8)?", a: 2000 / 25 * 0.8, unit: "h", tol: 0.02, working: "2,000 ÷ 25 = 80 h; × 0.8 = <b>64 h</b>." } },
      { t: "card", title: "Packs: series and parallel", html: `<p>Batteries in <b>series</b>: voltages add, capacity stays the same. 3 × AA (1.5 V, 2,000 mAh) = 4.5 V, 2,000 mAh.</p><p>In <b>parallel</b>: voltage stays the same, capacities add. Only parallel identical cells at the same charge (remember the 5 V battery being charged in M6).</p>`,
        q: { kind: "choice", q: "Four 1.5 V 2,000 mAh cells, two pairs in series, the pairs in parallel. What do you get?", options: ["6 V, 2,000 mAh", "3 V, 4,000 mAh", "3 V, 2,000 mAh", "6 V, 8,000 mAh"], answer: 1, why: "Each pair: 3 V, 2,000 mAh. Two pairs in parallel: still 3 V, capacities add to 4,000 mAh." } },
      { t: "diagram", id: "internalR" },
      { t: "card", title: "Internal resistance", html: `<p>Every battery behaves like a perfect source <b>E</b> with a small resistor <b>r</b> inside. Draw current I and the terminals drop to <b>V = E − I × r</b>.</p><p>This is the hidden number behind the coin-cell puzzle: a CR2032 and an LED with no resistor gives far less than you'd expect, because r does the resistor's job.</p>`,
        how: "Measure the voltage with nothing connected (E), then with a known load (V), and the current. r = (E − V) ÷ I.",
        q: { kind: "calc", q: "A coin cell reads 3.0 V on its own and 2.6 V while supplying 20 mA. Internal resistance?", a: 20, unit: "Ω", tol: 0.02, working: "(3.0 − 2.6) ÷ 0.020 = <b>20 Ω</b>." } },
      { t: "build", title: "Build it: internal resistance", spec: { target: "r", unit: "Ω", vars: { E: { v: 1.5, u: "V", note: "📏 no load" }, V: { v: 1.38, u: "V", note: "📏 with load" }, I: { v: 0.6, u: "A", show: "600 mA", note: "📏" } }, solution: "(E − V) ÷ I", placeholder: "(E - V) / I", why: "0.2 Ω: a typical AA. That's why an AA can drive a motor and a coin cell can't." } },
      { t: "diagram", id: "reg7805" },
      { t: "card", title: "Datasheet hunt: the 7805", html: `<p>Find the figures you need in this excerpt. A regulator needs some headroom: the input must be at least the output plus the <b>dropout</b>.</p>${DS7805}`,
        how: "Min input is in the table directly, but you can also work it out: 5 V out + 2 V dropout.",
        q: { kind: "calc", q: "📄 What's the lowest input voltage the 7805 needs?", a: 7, unit: "V", tol: 0.01, working: "Input voltage, Min: <b>7 V</b> (5 V + 2 V dropout). A 9 V battery works; 4 × AA (6 V) doesn't." } },
      { t: "build", title: "Build it: regulator heat", spec: { target: "P", unit: "W", vars: { Vin: { v: 12, u: "V" }, Vout: { v: 5, u: "V" }, I: { v: 0.2, u: "A", show: "200 mA" } }, solution: "(Vin − Vout) × I", placeholder: "(Vin - Vout) * I", why: "1.4 W of heat for 1 W delivered. A linear regulator burns off the difference, so it's only efficient when Vin is close to Vout." } },
      { t: "ask", q: { kind: "plain", q: "📄 The datasheet gives 65 °C/W with no heatsink. How many °C above the room does 1.4 W heat it?", a: 1.4 * 65, unit: "°C", tol: 0.02, working: "1.4 × 65 = <b>91 °C</b> above the room. In a 25 °C room that's 116 °C: too hot to touch and near its limit. Fit a heatsink." } },
      { t: "card", title: "LM317: any voltage you like", html: `<p>The LM317 keeps <b>1.25 V</b> (📄 its reference) between its OUT and ADJ pins. R1 sits across that gap; R2 goes from ADJ to ground. So Vout = 1.25 × (1 + R2 ÷ R1).</p><p>Same heat rule as the 7805: (Vin − Vout) × I.</p>` },
      { t: "build", title: "Build it: LM317 output", spec: { target: "Vout", unit: "V", vars: { Vref: { v: 1.25, u: "V", note: "📄 datasheet" }, R1: { v: 240, u: "Ω" }, R2: { v: 720, u: "Ω" } }, solution: "Vref × (1 + R2 ÷ R1)", ops: ["+", "−", "×", "÷", "(", ")", "1"], placeholder: "Vref * (1 + R2/R1)", why: "1.25 × (1 + 3) = 5.0 V. Swap R2 for 390 Ω and you get 3.28 V for an ESP32." } },
      { t: "card", title: "Fault finding: the torch that dims", html: `<p>Your 3 × AA torch is bright for a minute, then dims, but the batteries read <b>4.6 V</b> when you take them out and measure them.</p>`,
        q: { kind: "choice", q: "What's going on?", options: ["The meter is broken", "Under load they sag: internal resistance (or a weak cell) drops the voltage only when current flows", "LEDs get dimmer as they warm up, nothing to do with the battery"], answer: 1, why: "Always measure a battery while it's working. E with no load looks fine; V = E − I × r under load tells the truth." } },
      { t: "card", title: "Your bench: find a coin cell's hidden resistor", html: `<p>In <b>Tinkercad</b>: a 3 V coin cell and a 100 Ω resistor across it. Meter on Voltage across the cell. Tinkercad's coin cell has internal resistance built in, like a real one.</p>`, diagram: "internalR" },
      { t: "measure", id: "vc", ask: "Measure the cell's voltage with the 100 Ω connected.", unit: "V", min: 1, max: 3 },
      { t: "ask", q: (v) => ({ kind: "calc", q: `You read ${v.vc} V. The current is V ÷ 100 Ω. Work out the internal resistance (E = 3 V).`, a: (3 - v.vc) / (v.vc / 100), unit: "Ω", tol: 0.03, working: `I = ${v.vc} ÷ 100 = ${eng(v.vc / 100, "A")}. r = (3 − ${v.vc}) ÷ ${r3(v.vc / 100)} = <b>${eng((3 - v.vc) / (v.vc / 100), "Ω")}</b>.` }) },
      { t: "practice", title: "Practice: batteries and regulators" }
    ],
    gens: [
      () => { const c = M.pick([220, 1000, 1200, 2000, 2500, 3000]), i = M.pick([5, 10, 15, 25, 40, 80]); return { kind: "plain", q: `A ${c} mAh battery runs a ${i} mA circuit. Roughly how many hours (× 0.8)?`, a: c / i * 0.8, unit: "h", tol: 0.02, working: `${c} ÷ ${i} × 0.8 = <b>${r3(c / i * 0.8)} h</b>.` }; },
      () => { const e = M.pick([1.5, 3, 3.7, 9]), dv = M.pick([0.1, 0.2, 0.3, 0.5]), i = M.pick([20, 50, 100, 200]) / 1000; return { kind: "calc", q: `A battery reads ${e} V with no load and ${r3(e - dv)} V supplying ${eng(i, "A")}. Internal resistance?`, a: dv / i, unit: "Ω", tol: 0.02, working: `(${e} − ${r3(e - dv)}) ÷ ${i} = <b>${eng(dv / i, "Ω")}</b>.` }; },
      () => { const vin = M.pick([7.4, 9, 12, 15]), vout = M.pick([3.3, 5]), i = M.pick([50, 100, 250, 500]) / 1000; return { kind: "calc", est: true, q: `A linear regulator takes ${vin} V down to ${vout} V at ${eng(i, "A")}. Heat in the regulator?`, a: (vin - vout) * i, unit: "W", tol: 0.02, working: `(${vin} − ${vout}) × ${i} = <b>${eng((vin - vout) * i, "W")}</b>.` }; },
      () => { const r1 = 240, r2 = M.pick([390, 470, 720, 1000, 1500, 2200]); return { kind: "calc", q: `LM317 with R1 = 240 Ω and R2 = ${eng(r2, "Ω")}. Vout?`, a: 1.25 * (1 + r2 / r1), unit: "V", tol: 0.02, working: `1.25 × (1 + ${r2} ÷ 240) = <b>${r3(1.25 * (1 + r2 / r1))} V</b>.` }; },
      () => { const n = M.pick([2, 3, 4, 6]), v = M.pick([1.2, 1.5, 3.7]); return { kind: "calc", q: `${n} cells of ${v} V in series. Pack voltage?`, a: n * v, unit: "V", tol: 0.01, working: `${n} × ${v} = <b>${r3(n * v)} V</b>. The mAh stays the same as one cell.` }; },
      () => ({ kind: "choice", q: "Which needs a heatsink?", options: ["7805: 9 V in, 20 mA out", "7805: 12 V in, 500 mA out", "LM317: 5 V in, 3.3 V out, 10 mA"], answer: 1, why: "(12 − 5) × 0.5 = 3.5 W. At 65 °C/W that's over 200 °C above the room without a heatsink. The others are under 0.1 W." })
    ]
  };

  // ---------- M9: Capacitors, RC and the 555 ----------
  const F555 = 1.44 / (21000 * 100e-6);
  const m9 = {
    id: "m9", code: "M9", icon: "⏱️", title: "Capacitors, RC and the 555", after: "c-rc", tier: "parts",
    summary: "τ = R × C sets every timing in electronics. Then the 555 timer: blinkers, one-shot timers, and a ten-LED chaser with the 4017.",
    diagrams: ["rc", "astable", "monostable", "chaser"],
    formulas: [
      { f: "τ = R × C", says: "Time constant. 63% charged after 1 τ, about full after 5 τ.", ex: "10 kΩ × 100 µF = 1 s" },
      { f: "f = 1.44 ÷ ((R1 + 2 × R2) × C)", says: "555 astable frequency.", ex: "1k, 10k, 100 µF → 0.69 Hz" },
      { f: "t high = 0.693 × (R1 + R2) × C · t low = 0.693 × R2 × C", says: "555 astable on and off times. Duty = t high ÷ (t high + t low).", ex: "0.76 s on, 0.69 s off" },
      { f: "t = 1.1 × R × C", says: "555 monostable pulse length.", ex: "100 kΩ, 100 µF → 11 s" }
    ],
    steps: [
      { t: "diagram", id: "rc" },
      { t: "card", title: "The time constant", html: `<p>A capacitor stores charge. Charging it through a resistor takes time, and <b>τ = R × C</b> (tau, in seconds) says how much.</p><p>Back to base units: 10 kΩ = 10,000 Ω, 100 µF = 0.0001 F. τ = 10,000 × 0.0001 = <b>1 s</b>.</p>`,
        how: "C is printed on the capacitor (🏷️): 104 on a ceramic means 10 × 10⁴ pF = 100 nF. Electrolytics print it in µF.",
        q: { kind: "calc", est: true, q: "47 kΩ and 22 µF. τ?", a: 47000 * 22e-6, unit: "s", tol: 0.02, working: "47,000 × 0.000022 = <b>1.03 s</b>." } },
      { t: "build", title: "Build it: τ", spec: { target: "τ", unit: "s", vars: { R: { v: 10000, u: "Ω", show: "10 kΩ" }, C: { v: 100e-6, u: "F", show: "100 µF" } }, solution: "R × C", placeholder: "R * C", why: "Ω × F really is seconds: Ω = V/A and F = A·s/V, so they multiply to s. The builder checks that for you." } },
      { t: "card", title: "63% and 5 τ", html: `<p>After 1 τ the capacitor is at <b>63%</b> of the supply. After 2 τ, 86%. After 3 τ, 95%. After <b>5 τ</b>, over 99%: call it full.</p><p>Discharging is the mirror image: down to 37% after 1 τ.</p>`,
        how: "Curious where 63% comes from? It's 1 − e⁻¹. You'll meet e properly in M13; for now the table is enough.",
        q: { kind: "calc", q: "9 V supply, 10 kΩ and 100 µF. Capacitor voltage after 1 s (1 τ)?", a: 9 * 0.632, unit: "V", tol: 0.02, working: "1 τ → 63.2% of 9 V = <b>5.69 V</b>." } },
      { t: "ask", q: { kind: "calc", est: true, q: "47 kΩ and 10 µF. How long until it's about full (5 τ)?", a: 5 * 47000 * 10e-6, unit: "s", tol: 0.02, working: "τ = 47,000 × 0.00001 = 0.47 s. 5 τ = <b>2.35 s</b>." } },
      { t: "card", title: "Datasheet hunt: the 555", html: `<p>The 555 compares the capacitor's voltage against ⅓ and ⅔ of the supply, and flips its output. Find these in the excerpt.</p>${DS555}`,
        how: "Pin 3 can source or sink 200 mA, so it can drive an LED with a resistor directly, but not a motor.",
        q: { kind: "calc", q: "📄 On a 9 V supply, at what voltage on pin 6 does the 555 switch its output low?", a: 6, unit: "V", tol: 0.01, working: "Threshold = ⅔ × V<sub>CC</sub> = ⅔ × 9 = <b>6 V</b>." } },
      { t: "ask", q: { kind: "calc", q: "📄 And the most current pin 3 can supply?", a: 0.2, unit: "A", tol: 0.01, working: "Output current, Max: <b>200 mA</b>." } },
      { t: "diagram", id: "astable" },
      { t: "worked", title: "Worked example: a 555 blinker", lines: [
        ["R1 = 1 kΩ, R2 = 10 kΩ, C = 100 µF = 0.0001 F.", "🏷️ on the parts"],
        ["R1 + 2 × R2 = 1,000 + 20,000 = 21,000 Ω", "🧮 worked out"],
        ["× C: 21,000 × 0.0001 = 2.1 s", "🧮 worked out"],
        [`f = 1.44 ÷ 2.1 = <b>${r3(F555)} Hz</b>: one blink every ${r3(1 / F555)} s`, "🧮 worked out"],
        ["t high = 0.693 × (1,000 + 10,000) × 0.0001 = <b>0.762 s</b> (charging through R1 and R2)", "🧮 worked out"],
        ["t low = 0.693 × 10,000 × 0.0001 = <b>0.693 s</b> (emptying through R2 into pin 7)", "🧮 worked out"],
        ["Check: 0.762 + 0.693 = 1.455 s ✓", "🧮 worked out"]] },
      { t: "build", title: "Build it: 555 frequency", spec: { target: "f", unit: "Hz", vars: { R1: { v: 1000, u: "Ω", show: "1 kΩ" }, R2: { v: 10000, u: "Ω", show: "10 kΩ" }, C: { v: 100e-6, u: "F", show: "100 µF" } }, numbers: ["1.44", "2"], solution: "1.44 ÷ ((R1 + 2 × R2) × C)", placeholder: "1.44 / ((R1 + 2*R2) * C)", why: "Ω × F = s, and 1 ÷ s = Hz ✓. Want it faster? Make C smaller: 10 µF gives 6.9 Hz." } },
      { t: "ask", q: { kind: "plain", q: "Duty cycle: what percentage of each blink is the LED on? (t high ÷ (t high + t low) × 100)", a: 11 / 21 * 100, unit: "%", tol: 0.02, working: "0.762 ÷ 1.455 × 100 = <b>52.4%</b>. A plain 555 astable is always over 50%, because it charges through R1 + R2 but empties through R2 only." } },
      { t: "diagram", id: "monostable" },
      { t: "card", title: "Monostable: a one-shot timer", html: `<p>Press the button: pin 2 dips below ⅓ V<sub>CC</sub>, pin 3 goes high, and C starts charging through R. When C reaches ⅔ V<sub>CC</sub>, pin 7 empties it and pin 3 goes low. One pulse, then it waits.</p>`,
        q: { kind: "calc", est: true, q: "R = 47 kΩ, C = 100 µF. How long does the LED stay on? (t = 1.1 × R × C)", a: 1.1 * 47000 * 100e-6, unit: "s", tol: 0.02, working: "1.1 × 47,000 × 0.0001 = <b>5.17 s</b>." } },
      { t: "build", title: "Build it: monostable time", spec: { target: "t", unit: "s", vars: { R: { v: 100000, u: "Ω", show: "100 kΩ" }, C: { v: 100e-6, u: "F", show: "100 µF" } }, numbers: ["1.1"], solution: "1.1 × R × C", placeholder: "1.1 * R * C", why: "11 s: a hallway light timer. Swap in a 1 MΩ and it's nearly 2 minutes." } },
      { t: "diagram", id: "chaser" },
      { t: "card", title: "555 + 4017: count the pulses", html: `<p>The 4017 is a <b>decade counter</b>: ten outputs, one high at a time. Every clock pulse from the 555 moves it along one. Ten pulses and it's back at Q0.</p>`,
        how: "Lap time = 10 ÷ clock frequency. Or 10 × the 555's period.",
        q: { kind: "calc", q: "The 555 runs at 4 Hz. How long is one full lap of 10 LEDs?", a: 2.5, unit: "s", tol: 0.01, working: "10 ÷ 4 = <b>2.5 s</b>." } },
      { t: "card", title: "Fault finding: the 555 that won't blink", html: `<p>Your astable LED comes on and <b>stays on</b>. Pins 1, 4 and 8 are correct and the capacitor is the right way round.</p>`,
        how: "Pin 3 stays high while the 555 thinks the capacitor is still charging. What tells it the capacitor is full?",
        q: { kind: "choice", q: "Most likely fault?", options: ["Pin 6 (threshold) isn't joined to pin 2 and the capacitor", "The LED is in backwards", "The battery is too new"], answer: 0, why: "Pin 6 watches for ⅔ V<sub>CC</sub>. If it isn't connected to the capacitor it never sees it, so the output never flips. Tap column 8 on the diagram: it should join pin 6, the wire from R2 and the wire down to pin 2." } },
      { t: "card", title: "Fault finding: dead 555", html: `<p>A different 555 does nothing at all: no blink, pin 3 at 0 V. The supply is fine at pin 8.</p>`,
        q: { kind: "choice", q: "What do you check first?", options: ["Pin 4 (reset): it must go to +. Left floating or at − it holds the chip in reset", "Replace R2", "Swap the LED colour"], answer: 0, why: "📄 Reset below 0.3–1 V holds the 555 off. Tie pin 4 to + unless you're using it on purpose." } },
      { t: "card", title: "Your bench: build the blinker", html: `<p>In <b>Tinkercad</b> (search “555”): build the astable from the diagram. R1 1 kΩ, R2 10 kΩ, C 100 µF, LED with 470 Ω on pin 3. Start the simulation and time 10 blinks with a stopwatch, then divide by 10. (Or put an oscilloscope on pin 3.)</p>`, diagram: "astable" },
      { t: "measure", id: "per", ask: "The time for one blink (on + off), in seconds.", unit: "s", min: 0.5, max: 3 },
      { t: "compare", label: "period", pred: () => r3(1 / F555), meas: (v) => v.per, unit: "s", explain: "Electrolytic capacitors are often 20% out, so a real board can be well off. Timing 10 blinks and dividing beats timing one." },
      { t: "practice", title: "Practice: RC and the 555" }
    ],
    gens: [
      () => { const r = M.e12(1000, 100000), c = M.pick([1, 4.7, 10, 22, 47, 100, 220]) * 1e-6; return { kind: "calc", est: true, q: `${eng(r, "Ω")} and ${eng(c, "F")}. τ?`, a: r * c, unit: "s", tol: 0.02, working: `${r} × ${c} = <b>${eng(r * c, "s")}</b>.` }; },
      () => { const r = M.e12(1000, 47000), c = M.pick([10, 47, 100]) * 1e-6; return { kind: "calc", q: `${eng(r, "Ω")} and ${eng(c, "F")}. How long until it's about full (5 τ)?`, a: 5 * r * c, unit: "s", tol: 0.02, working: `τ = ${eng(r * c, "s")}; 5 τ = <b>${eng(5 * r * c, "s")}</b>.` }; },
      () => { const r1 = M.pick([1000, 2200, 4700]), r2 = M.pick([4700, 10000, 22000, 47000]), c = M.pick([1, 10, 22, 47]) * 1e-6, f = 1.44 / ((r1 + 2 * r2) * c); return { kind: "calc", est: true, q: `555 astable: R1 = ${eng(r1, "Ω")}, R2 = ${eng(r2, "Ω")}, C = ${eng(c, "F")}. Frequency?`, a: f, unit: "Hz", tol: 0.02, working: `1.44 ÷ ((${r1} + 2 × ${r2}) × ${c}) = <b>${eng(f, "Hz")}</b>.` }; },
      () => { const r1 = M.pick([1000, 4700, 10000]), r2 = M.pick([4700, 10000, 47000]); return { kind: "plain", q: `555 astable with R1 = ${eng(r1, "Ω")} and R2 = ${eng(r2, "Ω")}. Duty cycle in %?`, a: (r1 + r2) / (r1 + 2 * r2) * 100, unit: "%", tol: 0.02, working: `(R1 + R2) ÷ (R1 + 2 × R2) × 100 = ${r1 + r2} ÷ ${r1 + 2 * r2} × 100 = <b>${r3((r1 + r2) / (r1 + 2 * r2) * 100)}%</b>. C cancels out.` }; },
      () => { const r = M.e12(10000, 1000000), c = M.pick([10, 47, 100, 220]) * 1e-6; return { kind: "calc", est: true, q: `555 monostable: R = ${eng(r, "Ω")}, C = ${eng(c, "F")}. Pulse length?`, a: 1.1 * r * c, unit: "s", tol: 0.02, working: `1.1 × ${r} × ${c} = <b>${eng(1.1 * r * c, "s")}</b>.` }; },
      () => { const f = M.pick([2, 4, 5, 8, 10]); return { kind: "calc", q: `A 4017 chaser clocked at ${f} Hz. Time for one lap of 10 LEDs?`, a: 10 / f, unit: "s", tol: 0.01, working: `10 ÷ ${f} = <b>${r3(10 / f)} s</b>.` }; },
      () => ({ kind: "choice", q: "You want a 555 astable to blink twice as fast. What do you change?", options: ["Double the supply voltage", "Halve C (or halve R1 + 2 × R2)", "Use a bigger LED resistor"], answer: 1, why: "f = 1.44 ÷ ((R1 + 2R2) × C): the supply isn't in it at all, which is why the 555 is a good timer. Halve C and f doubles." })
    ]
  };

  // ---------- Stage C datasheet excerpts ----------
  const DS3904 = SHEET("Example datasheet · 2N3904 NPN transistor, TO-92", [
    ["Collector current, I<sub>C</sub>", "", "", "200", "mA", "continuous"], ["Collector–emitter voltage, V<sub>CEO</sub>", "", "", "40", "V", ""], ["DC current gain, h<sub>FE</sub>", "100", "", "300", "", "I<sub>C</sub> = 10 mA"],
    ["DC current gain, h<sub>FE</sub>", "60", "", "", "", "I<sub>C</sub> = 50 mA"], ["DC current gain, h<sub>FE</sub>", "30", "", "", "", "I<sub>C</sub> = 100 mA"], ["V<sub>CE(sat)</sub>", "", "", "0.2", "V", "I<sub>C</sub> = 10 mA, I<sub>B</sub> = 1 mA"],
    ["V<sub>BE(sat)</sub>", "0.65", "", "0.85", "V", "I<sub>C</sub> = 10 mA"], ["Power dissipation", "", "", "625", "mW", "25 °C"]]);
  const DSMOS = SHEET("Example datasheets · two N-channel MOSFETs", [
    ["IRFZ44N R<sub>DS(on)</sub>", "", "", "0.0175", "Ω", "V<sub>GS</sub> = 10 V"], ["IRFZ44N gate threshold V<sub>GS(th)</sub>", "2", "", "4", "V", ""],
    ["AO3400 R<sub>DS(on)</sub>", "", "", "0.048", "Ω", "V<sub>GS</sub> = 2.5 V"], ["AO3400 R<sub>DS(on)</sub>", "", "", "0.033", "Ω", "V<sub>GS</sub> = 4.5 V"], ["AO3400 drain current", "", "", "5.7", "A", "25 °C"]]);
  const DS358 = SHEET("Example datasheet · LM358 dual op-amp", [
    ["Supply voltage", "3", "", "32", "V", "single supply"], ["Output voltage high", "", "V<sub>CC</sub> − 1.5", "", "V", "R<sub>L</sub> = 10 kΩ"], ["Output voltage low", "", "0.005", "0.02", "V", ""],
    ["Input common-mode range", "0", "", "V<sub>CC</sub> − 1.5", "V", ""], ["Gain–bandwidth product", "", "1", "", "MHz", ""], ["Output current (source)", "20", "40", "", "mA", ""]]);

  // ---------- M10: Transistors and MOSFETs ----------
  const m10 = {
    id: "m10", code: "M10", icon: "🔀", title: "Transistors and MOSFETs", after: "c-bjt", tier: "parts",
    summary: "Let a 3.3 V pin switch a motor, a strip of LEDs or a relay. Base resistors, saturation, MOSFET heat and the ULN2003.",
    diagrams: ["npnSwitch", "uln2003"],
    formulas: [
      { f: "Ic = hFE × Ib", says: "A transistor multiplies its base current. Design with the datasheet's minimum hFE.", ex: "100 × 0.2 mA = 20 mA" },
      { f: "Rb = (Vin − Vbe) × hFE ÷ (5 × Ic)", says: "Base resistor for a hard switch: 5 times the base current it strictly needs.", ex: "(3.3 − 0.7) × 100 ÷ (5 × 0.1) = 520 Ω → 470 Ω" },
      { f: "P = I² × Rds(on)", says: "Heat in a MOSFET that's fully on.", ex: "3² × 0.022 = 0.2 W" }
    ],
    steps: [
      { t: "card", title: "A small current controls a big one", html: `<p>Current into the <b>base</b> lets current flow from <b>collector</b> to <b>emitter</b>, multiplied by the gain <b>hFE</b> (also called β): <b>Ic = hFE × Ib</b>.</p><p>The base–emitter junction is a diode, so it takes about <b>0.7 V</b>, just like an LED takes its Vf.</p>`,
        how: "hFE is in the datasheet, and it changes a lot from part to part and with current. That's why you design with the minimum.",
        q: { kind: "calc", q: "hFE is 200 and 0.1 mA flows into the base. How much collector current can flow?", a: 0.02, unit: "A", tol: 0.01, working: "200 × 0.0001 = <b>20 mA</b>." } },
      { t: "card", title: "Switch it hard: saturation", html: `<p>As a switch you want the transistor <b>fully on</b> (saturated): only about 0.2 V across it, so it stays cool. To make sure, give it about <b>5 times</b> the base current it strictly needs.</p><p>Needed: Ib = Ic ÷ hFE. Use: 5 × that.</p>`,
        q: { kind: "calc", q: "An LED needs 20 mA and hFE is 100 (minimum). What base current do you design for (× 5)?", a: 0.001, unit: "A", tol: 0.01, working: "20 mA ÷ 100 = 0.2 mA; × 5 = <b>1 mA</b>." } },
      { t: "build", title: "Build it: the base resistor", spec: { target: "Rb", unit: "Ω", vars: { Vin: { v: 3.3, u: "V", note: "ESP32 pin" }, Vbe: { v: 0.7, u: "V" }, hFE: { v: 100, u: "", note: "📄 minimum" }, Ic: { v: 0.1, u: "A", show: "100 mA" } }, numbers: ["5"], solution: "(Vin − Vbe) × hFE ÷ (5 × Ic)", placeholder: "(Vin - Vbe) * hFE / (5 * Ic)", why: "520 Ω, so 470 Ω (the next value down gives a bit more base current, which is the safe way here). hFE has no unit, so V ÷ A = Ω ✓." } },
      { t: "diagram", id: "npnSwitch" },
      { t: "ask", q: { kind: "calc", est: true, q: "In the diagram: 5 V, a red LED (2.0 V) and the transistor's 0.2 V when saturated. Resistor for 15 mA (exact)?", a: 2.8 / 0.015, unit: "Ω", tol: 0.02, working: "(5 − 2.0 − 0.2) ÷ 0.015 = <b>187 Ω</b> → 220 Ω gives 12.7 mA." } },
      { t: "card", title: "Datasheet hunt: the 2N3904", html: `<p>hFE falls as the current rises. Find the minimum gain at the current you need.</p>${DS3904}`,
        how: "Several hFE rows with different test conditions is normal. Pick the row nearest your collector current.",
        q: { kind: "plain", q: "📄 You want to switch 50 mA. What hFE do you design with?", a: 60, unit: "", tol: 0.01, working: "The row at I<sub>C</sub> = 50 mA: minimum <b>60</b>. At 100 mA it's only 30; above about 100 mA, use a MOSFET." } },
      { t: "card", title: "MOSFETs: switched by voltage", html: `<p>A MOSFET's gate takes almost no current: put a voltage on it and the drain–source path turns on, acting like a tiny resistor <b>Rds(on)</b>. Heat = <b>I² × Rds(on)</b>.</p>${DSMOS}`,
        how: "Rds(on) is only true at the gate voltage in its test condition. A 3.3 V pin needs a “logic-level” part rated at 2.5 V or 4.5 V.",
        q: { kind: "choice", q: "📄 Which can an ESP32's 3.3 V pin switch fully on?", options: ["IRFZ44N", "AO3400", "Both the same"], answer: 1, why: "The AO3400's Rds(on) is given at 2.5 V. The IRFZ44N's is only at 10 V and its threshold can be 4 V: at 3.3 V it may barely turn on and get hot." } },
      { t: "build", title: "Build it: MOSFET heat", spec: { target: "P", unit: "W", vars: { I: { v: 3, u: "A", note: "LED strip" }, Rds: { v: 0.033, u: "Ω", note: "📄 at 4.5 V" } }, ops: ["+", "−", "×", "÷", "(", ")", "²"], solution: "I² × Rds", placeholder: "I^2 * Rds", why: "0.3 W: warm in a tiny SOT-23 package. Double the current and the heat goes up four times." } },
      { t: "diagram", id: "uln2003" },
      { t: "card", title: "The ULN2003", html: `<p>Seven switches in one chip, with base resistors and flyback diodes built in. Each output drops about <b>1 V</b> when on.</p>`,
        q: { kind: "calc", q: "A 70 Ω relay coil on 5 V through a ULN2003 output (1 V drop). Coil current?", a: 4 / 70, unit: "A", tol: 0.02, working: "The coil gets 5 − 1 = 4 V. 4 ÷ 70 = <b>57 mA</b>." } },
      { t: "card", title: "Why the flyback diode?", html: `<p>A coil (relay, motor, solenoid) stores energy in its magnetic field. Switch it off and that energy has to go somewhere.</p>`,
        q: { kind: "choice", q: "What happens without a diode across a relay coil?", options: ["Nothing: the relay just turns off", "A big voltage spike, which can kill the transistor", "The relay stays on"], answer: 1, why: "The coil fights the change in current with a spike that can be hundreds of volts. The diode gives that current a safe loop. The ULN2003 has them inside (pin 9, COM, to the coil's +)." } },
      { t: "card", title: "Fault finding: the dim LED", html: `<p>Your transistor switch works, but the LED is dim. 5 V supply, LED resistor 220 Ω, and someone used <b>100 kΩ</b> for the base resistor. hFE is 100.</p>`,
        q: { kind: "choice", q: "Why dim?", options: ["The LED is faulty", "Too little base current: 43 µA × 100 = 4.3 mA, so the transistor isn't saturated", "The 220 Ω is too small"], answer: 1, why: "(5 − 0.7) ÷ 100,000 = 43 µA. × 100 = 4.3 mA at most, not the 12.7 mA the LED could take. Use 1 kΩ." } },
      { t: "card", title: "Your bench: a transistor switch", html: `<p>In <b>Tinkercad</b>: build the diagram's circuit with an NPN transistor, 1 kΩ base resistor, push button, red LED and 220 Ω. Meter on Current in series with the LED. Press the button (click it while simulating).</p>`, diagram: "npnSwitch" },
      { t: "measure", id: "il", ask: "LED current with the button pressed?", unit: "mA", min: 5, max: 25 },
      { t: "compare", label: "LED current", pred: () => r3(2.8 / 220 * 1000), meas: (v) => v.il, unit: "mA", explain: "Tinkercad's LED and transistor models use their own Vf and Vce(sat), so a difference of a few percent is normal." },
      { t: "practice", title: "Practice: transistors" }
    ],
    gens: [
      () => { const h = M.pick([50, 100, 150, 200, 300]), ib = M.pick([0.05, 0.1, 0.2, 0.5]) / 1000; return { kind: "calc", q: `hFE ${h}, base current ${eng(ib, "A")}. Maximum collector current?`, a: h * ib, unit: "A", tol: 0.02, working: `${h} × ${ib} = <b>${eng(h * ib, "A")}</b>.` }; },
      () => { const vin = M.pick([3.3, 5]), h = M.pick([50, 100, 200]), ic = M.pick([20, 50, 100, 150]) / 1000; const rb = (vin - 0.7) * h / (5 * ic); return { kind: "calc", est: true, q: `${vin} V pin, Vbe 0.7 V, hFE ${h}, switching ${eng(ic, "A")}. Base resistor for 5× overdrive (exact)?`, a: rb, unit: "Ω", tol: 0.02, working: `(${vin} − 0.7) × ${h} ÷ (5 × ${ic}) = <b>${eng(rb, "Ω")}</b>.` }; },
      () => { const i = M.pick([0.5, 1, 2, 3, 5]), r = M.pick([0.01, 0.022, 0.033, 0.05]); return { kind: "calc", q: `A MOSFET with Rds(on) ${eng(r, "Ω")} carries ${i} A. Heat?`, a: i * i * r, unit: "W", tol: 0.02, working: `${i}² × ${r} = <b>${eng(i * i * r, "W")}</b>.` }; },
      () => { const v = M.pick([5, 12]), r = M.pick([70, 120, 400]); return { kind: "calc", q: `A ${r} Ω coil on ${v} V through a ULN2003 output (1 V drop). Current?`, a: (v - 1) / r, unit: "A", tol: 0.02, working: `(${v} − 1) ÷ ${r} = <b>${eng((v - 1) / r, "A")}</b>.` }; },
      () => { const vs = M.pick([5, 9, 12]), L = M.pick(LEDS.slice(0, 2)), i = M.pick([10, 15, 20]) / 1000; return { kind: "calc", q: `Transistor switch on ${vs} V: ${L.name} LED (${L.vf} V), Vce(sat) 0.2 V, ${eng(i, "A")}. LED resistor (exact)?`, a: (vs - L.vf - 0.2) / i, unit: "Ω", tol: 0.02, working: `(${vs} − ${L.vf} − 0.2) ÷ ${i} = <b>${eng((vs - L.vf - 0.2) / i, "Ω")}</b>.` }; },
      () => ({ kind: "choice", q: "Which hFE do you design a switch with?", options: ["The typical value", "The datasheet minimum, at your current", "The maximum, so the resistor is bigger"], answer: 1, why: "Real parts vary hugely. Design for the worst (minimum) gain and every part you buy will switch fully on." })
    ]
  };

  // ---------- M11: Thevenin and superposition ----------
  const sp1 = 9 * (2200 * 4700 / 6900) / (1000 + 2200 * 4700 / 6900), sp2 = 5 * (1000 * 4700 / 5700) / (2200 + 1000 * 4700 / 5700);
  const m11 = {
    id: "m11", code: "M11", icon: "🎯", title: "Thevenin and superposition", after: "d-thev", tier: "deg1",
    summary: "Shrink any tangle of batteries and resistors to one source and one resistor. Then two sources, one at a time.",
    diagrams: ["thevenin", "twoSource"],
    formulas: [
      { f: "Vth = open-circuit voltage · Rth = resistance looking in (batteries → wires)", says: "Any linear circuit seen from two terminals.", ex: "9 V, 10k/10k → 4.5 V and 5 kΩ" },
      { f: "VL = Vth × RL ÷ (Rth + RL)", says: "The voltage a load actually gets.", ex: "4.5 × 10k ÷ 15k = 3.0 V" },
      { f: "Pmax = Vth² ÷ (4 × Rth)", says: "Most power a load can get, when RL = Rth.", ex: "4.5² ÷ 20k = 1.01 mW" },
      { f: "Superposition: one source at a time, add the results", says: "Replace the other voltage sources with wires.", ex: `${r3(sp1)} + ${r3(sp2)} = ${r3(sp1 + sp2)} V` }
    ],
    steps: [
      { t: "diagram", id: "thevenin" },
      { t: "card", title: "Vth: what it says with nothing connected", html: `<p>Disconnect everything from the two output terminals and work out (or measure) the voltage between them. That's <b>Vth</b>.</p>`,
        how: "A meter on volts takes almost no current, so measuring the output with a meter gives you Vth directly.",
        q: { kind: "calc", q: "12 V, R1 = 4.7 kΩ on top, R2 = 10 kΩ at the bottom. Vth at the middle?", a: 12 * 10 / 14.7, unit: "V", tol: 0.02, working: "12 × 10,000 ÷ 14,700 = <b>8.16 V</b>." } },
      { t: "card", title: "Rth: look back in", html: `<p>Replace every battery with a plain wire, then work out the resistance you'd see looking into the terminals. For a divider, the battery-wire puts R1 and R2 in <b>parallel</b>.</p>`,
        q: { kind: "calc", q: "Same divider: Rth = 4.7 kΩ ∥ 10 kΩ?", a: 47000 / 14.7, unit: "Ω", tol: 0.02, working: "(4,700 × 10,000) ÷ 14,700 = <b>3.20 kΩ</b>." } },
      { t: "build", title: "Build it: the loaded voltage", spec: { target: "VL", unit: "V", vars: { Vth: { v: 4.5, u: "V" }, Rth: { v: 5000, u: "Ω", show: "5 kΩ" }, RL: { v: 10000, u: "Ω", show: "10 kΩ" } }, solution: "Vth × RL ÷ (Rth + RL)", placeholder: "Vth * RL / (Rth + RL)", why: "3.0 V: the same answer as M7's loaded divider, in one line. Change the load as often as you like; Vth and Rth stay the same." } },
      { t: "card", title: "Maximum power", html: `<p>A load gets the most power when <b>RL = Rth</b>. Then half the voltage is lost inside, and the load gets <b>Vth² ÷ (4 × Rth)</b>.</p><p>That's why audio amps match speakers to their output, and why a coin cell (Rth ≈ 20 Ω) can never give an LED much power.</p>`,
        q: { kind: "calc", q: "A coin cell: Vth 3 V, Rth 20 Ω. The most power any load can get from it?", a: 9 / 80, unit: "W", tol: 0.02, working: "3² ÷ (4 × 20) = 9 ÷ 80 = <b>113 mW</b>, with a 20 Ω load." } },
      { t: "build", title: "Build it: maximum power", spec: { target: "Pmax", unit: "W", vars: { Vth: { v: 4.5, u: "V" }, Rth: { v: 5000, u: "Ω", show: "5 kΩ" } }, numbers: ["4"], ops: ["+", "−", "×", "÷", "(", ")", "²"], solution: "Vth² ÷ (4 × Rth)", placeholder: "Vth^2 / (4 * Rth)", why: "1.01 mW. V² ÷ Ω = W ✓." } },
      { t: "diagram", id: "twoSource" },
      { t: "worked", title: "Worked example: superposition on M6's circuit", lines: [
        ["Same circuit as M6: 9 V through 1 kΩ, 5 V through 2.2 kΩ, 4.7 kΩ to ground.", "🏷️ on the parts"],
        ["Step 1: only the 9 V. Replace the 5 V with a wire, so 2.2 kΩ ∥ 4.7 kΩ = 1,499 Ω.", "🧮 worked out"],
        [`Vn₁ = 9 × 1,499 ÷ (1,000 + 1,499) = <b>${r3(sp1)} V</b>`, "🧮 worked out"],
        ["Step 2: only the 5 V. Replace the 9 V with a wire, so 1 kΩ ∥ 4.7 kΩ = 825 Ω.", "🧮 worked out"],
        [`Vn₂ = 5 × 825 ÷ (2,200 + 825) = <b>${r3(sp2)} V</b>`, "🧮 worked out"],
        [`Add them: ${r3(sp1)} + ${r3(sp2)} = <b>${r3(sp1 + sp2)} V</b>, the same as M6's nodal answer ✓`, "🧮 worked out"]] },
      { t: "ask", q: { kind: "calc", q: "Your turn, with the 5 V changed to 3 V. Only the 3 V source acting: Vn₂?", a: 3 * (1000 * 4700 / 5700) / (2200 + 1000 * 4700 / 5700), unit: "V", tol: 0.02, working: `3 × 825 ÷ (2,200 + 825) = <b>${r3(3 * (1000 * 4700 / 5700) / (2200 + 1000 * 4700 / 5700))} V</b>. Then Vn = ${r3(sp1)} + that.` } },
      { t: "card", title: "Measuring Rth", html: `<p>For a real circuit you can't see inside: measure the open-circuit voltage (Vth), then the short-circuit current (Isc, a meter on amps straight across the output, only if that's safe). <b>Rth = Vth ÷ Isc</b>.</p>`,
        q: { kind: "calc", q: "A sensor gives 6 V open-circuit and 2 mA short-circuit. Rth?", a: 3000, unit: "Ω", tol: 0.02, working: "6 ÷ 0.002 = <b>3 kΩ</b>." } },
      { t: "card", title: "Fault finding: the sensor that sags", html: `<p>A sensor divider reads 2.5 V on a meter, but only 0.8 V when wired to an old analogue input that has 1 kΩ to ground.</p>`,
        q: { kind: "choice", q: "What's the fix?", options: ["A bigger supply", "Its Rth is too high for that input: add a buffer (an op-amp follower, M12) between them", "Swap the meter"], answer: 1, why: "The input loads the sensor's Rth. A voltage follower has a huge input resistance and a tiny output resistance, so it passes the voltage on without loading it." } },
      { t: "card", title: "Your bench: Thevenin by measurement", html: `<p>In <b>Falstad</b> or <b>Tinkercad</b>: 9 V, 10 kΩ, 10 kΩ divider. Note the open-circuit output (Vth). Then put a 10 kΩ load across the output.</p>`, diagram: "thevenin" },
      { t: "measure", id: "vl", ask: "Output voltage with the 10 kΩ load?", unit: "V", min: 1, max: 6 },
      { t: "compare", label: "loaded output", pred: () => 3, meas: (v) => v.vl, unit: "V", explain: "Vth × RL ÷ (Rth + RL) = 4.5 × 10k ÷ 15k = 3.0 V. Try a 5 kΩ load next: it should give exactly half of Vth, and the most power." },
      { t: "practice", title: "Practice: Thevenin" }
    ],
    gens: [
      () => { const v = M.pick([5, 9, 12]), a = M.e12(1000, 47000), b = M.e12(1000, 47000); return { kind: "calc", q: `${v} V, R1 = ${eng(a, "Ω")}, R2 = ${eng(b, "Ω")} (to ground). Rth at the middle?`, a: a * b / (a + b), unit: "Ω", tol: 0.02, working: `Battery → wire, so R1 ∥ R2 = <b>${eng(a * b / (a + b), "Ω")}</b>.` }; },
      () => { const vth = M.pick([2.5, 4.5, 6, 9]), rth = M.e12(1000, 10000), rl = M.e12(1000, 100000); return { kind: "calc", est: true, q: `Vth ${vth} V, Rth ${eng(rth, "Ω")}, load ${eng(rl, "Ω")}. Load voltage?`, a: vth * rl / (rth + rl), unit: "V", tol: 0.02, working: `${vth} × ${rl} ÷ (${rth} + ${rl}) = <b>${r3(vth * rl / (rth + rl))} V</b>.` }; },
      () => { const vth = M.pick([3, 5, 9, 12]), rth = M.pick([4, 8, 20, 50, 100]); return { kind: "calc", q: `Vth ${vth} V, Rth ${rth} Ω. Most power any load can get?`, a: vth * vth / (4 * rth), unit: "W", tol: 0.02, working: `${vth}² ÷ (4 × ${rth}) = <b>${eng(vth * vth / (4 * rth), "W")}</b>, with RL = ${rth} Ω.` }; },
      () => { const v = M.pick([3, 5, 6, 9]), i = M.pick([1, 2, 5, 10]) / 1000; return { kind: "calc", q: `Open-circuit ${v} V, short-circuit ${eng(i, "A")}. Rth?`, a: v / i, unit: "Ω", tol: 0.02, working: `${v} ÷ ${i} = <b>${eng(v / i, "Ω")}</b>.` }; },
      () => { const v = M.pick([5, 9, 12]), r1 = M.e12(1000, 4700), r2 = M.e12(1000, 4700), r3v = M.e12(1000, 10000); const rp = r2 * r3v / (r2 + r3v); return { kind: "calc", q: `Superposition: ${v} V through ${eng(r1, "Ω")} into a node; the node has ${eng(r2, "Ω")} to a second source (now replaced by a wire) and ${eng(r3v, "Ω")} to ground. Node voltage from this source?`, a: v * rp / (r1 + rp), unit: "V", tol: 0.02, working: `${eng(r2, "Ω")} ∥ ${eng(r3v, "Ω")} = ${eng(rp, "Ω")}. ${v} × ${r3(rp)} ÷ (${r1} + ${r3(rp)}) = <b>${r3(v * rp / (r1 + rp))} V</b>.` }; },
      () => ({ kind: "choice", q: "When finding Rth, what do you do with a battery?", options: ["Remove it and leave a gap", "Replace it with a wire", "Leave it in"], answer: 1, why: "A perfect voltage source has zero resistance, so it becomes a wire. (A current source becomes a gap.)" })
    ]
  };

  // ---------- M12: Op-amps ----------
  const m12 = {
    id: "m12", code: "M12", icon: "🔺", title: "Op-amps", after: "d-opamp", tier: "deg1",
    summary: "Comparators that make decisions and amplifiers that make small signals big. Two rules, then the LM358's real limits.",
    diagrams: ["comparator", "nonInverting"],
    formulas: [
      { f: "Comparator: + > − → high", says: "No feedback: the output slams to one rail or the other.", ex: "+ at 2 V, − at 1.4 V → high" },
      { f: "Gain = 1 + Rf ÷ Rg", says: "Non-inverting amplifier.", ex: "47k and 10k → 5.7" },
      { f: "Gain = −Rf ÷ Rin", says: "Inverting amplifier: flips the signal.", ex: "100k and 10k → −10" },
      { f: "Bandwidth ≈ GBW ÷ gain", says: "More gain, less bandwidth.", ex: "1 MHz ÷ 100 = 10 kHz" }
    ],
    steps: [
      { t: "diagram", id: "comparator" },
      { t: "card", title: "The comparator", html: `<p>An op-amp with no feedback has enormous gain (100,000 or more). The tiniest difference between its inputs sends the output to a rail. So it answers one question: <b>is + higher than −?</b></p>`,
        q: { kind: "choice", q: "+ input at 2.0 V, − input at 1.4 V. Output?", options: ["High (near the top rail)", "Low (near 0 V)", "0.6 V"], answer: 0, why: "+ is higher, so the output goes high. It doesn't output the difference: the gain is so large it just saturates." } },
      { t: "ask", q: { kind: "calc", q: "The threshold comes from a divider: 5 V, 22 kΩ on top, 10 kΩ at the bottom. Threshold voltage?", a: 5 * 10 / 32, unit: "V", tol: 0.02, working: "5 × 10,000 ÷ 32,000 = <b>1.56 V</b>. M7 again: op-amp circuits are full of dividers." } },
      { t: "diagram", id: "nonInverting" },
      { t: "card", title: "The two rules", html: `<p>With negative feedback (output wired back to the − input):</p><ol><li>The op-amp drives its output until <b>the two inputs are equal</b>.</li><li><b>No current</b> flows into the inputs.</li></ol><p>Non-inverting: the − input sits at Vin. Rf and Rg divide Vout down to Vin, so Vout = Vin × (1 + Rf ÷ Rg).</p>`,
        how: "Every op-amp formula comes from these two rules plus Ohm's law. If you forget one, derive it.",
        q: { kind: "plain", q: "Rf = 47 kΩ, Rg = 10 kΩ. Gain?", a: 5.7, unit: "×", tol: 0.01, working: "1 + 47 ÷ 10 = <b>5.7</b>." } },
      { t: "build", title: "Build it: amplifier output", spec: { target: "Vout", unit: "V", vars: { Vin: { v: 0.2, u: "V" }, Rf: { v: 47000, u: "Ω", show: "47 kΩ" }, Rg: { v: 10000, u: "Ω", show: "10 kΩ" } }, ops: ["+", "−", "×", "÷", "(", ")", "1"], solution: "Vin × (1 + Rf ÷ Rg)", placeholder: "Vin * (1 + Rf/Rg)", why: "1.14 V. Rf ÷ Rg has no unit, so Vout comes out in volts ✓." } },
      { t: "rearrange", title: "Rearrange it: what gain do I need?", spec: { left: "Vout", right: "Vin × G", goal: "G", why: "<b>G = Vout ÷ Vin</b>. Then Rf = (G − 1) × Rg." } },
      { t: "ask", q: { kind: "calc", q: "You need a gain of 11 and chose Rg = 10 kΩ. Rf?", a: 100000, unit: "Ω", tol: 0.01, working: "Rf = (11 − 1) × 10,000 = <b>100 kΩ</b>." } },
      { t: "card", title: "The inverting amplifier", html: `<p>Feed the signal through Rin into the − input, + to ground. The − input is held at 0 V (rule 1), so all of Vin ÷ Rin flows on through Rf (rule 2). <b>Gain = −Rf ÷ Rin</b>: bigger and upside down.</p>`,
        q: { kind: "calc", q: "Rf = 100 kΩ, Rin = 10 kΩ, Vin = 0.3 V. How big is Vout (ignore the minus sign)?", a: 3, unit: "V", tol: 0.01, working: "100 ÷ 10 = 10; 10 × 0.3 = <b>3 V</b>, and it's −3 V." } },
      { t: "card", title: "Datasheet hunt: the LM358's limits", html: `<p>Real op-amps can't do everything the rules promise. Find the limits.</p>${DS358}`,
        q: { kind: "calc", q: "📄 On a 5 V supply, what's the highest the output can go?", a: 3.5, unit: "V", tol: 0.01, working: "V<sub>CC</sub> − 1.5 = 5 − 1.5 = <b>3.5 V</b>. Ask it for more and it clips." } },
      { t: "ask", q: { kind: "plain", q: "📄 Gain–bandwidth is 1 MHz. At a gain of 100, up to roughly what frequency (in kHz) does it keep that gain?", a: 10, unit: "kHz", tol: 0.01, working: "1,000,000 ÷ 100 = 10,000 Hz = <b>10 kHz</b>. Fine for a mic, not for radio." } },
      { t: "card", title: "Fault finding: the dusk switch that's always on", html: `<p>Your comparator's LED is on in bright light AND in the dark. The LDR divider and the pot both measure correctly.</p>`,
        q: { kind: "choice", q: "Most likely cause?", options: ["The pot's wiper sits above the LDR voltage for the whole range: the threshold is set wrong", "The LDR is too sensitive", "Op-amps can't compare"], answer: 0, why: "If + is always higher than −, the output is always high. Measure both inputs in light and dark: the threshold must sit between them. (Swapped inputs would give the opposite: on in the light.)" } },
      { t: "card", title: "Your bench: an amplifier", html: `<p>In <b>Falstad</b>: a non-inverting amplifier on a 5 V single supply, Rf 47 kΩ, Rg 10 kΩ, and 0.5 V DC into +. Meter on the output.</p>`, diagram: "nonInverting" },
      { t: "measure", id: "vo", ask: "Output voltage?", unit: "V", min: 1, max: 4 },
      { t: "compare", label: "output", pred: () => 2.85, meas: (v) => v.vo, unit: "V", explain: "0.5 × 5.7 = 2.85 V, below the 3.5 V limit. Now try 0.8 V in: 4.56 V is more than an LM358 can give on 5 V, so it clips." },
      { t: "practice", title: "Practice: op-amps" }
    ],
    gens: [
      () => { const vin = M.pick([0.05, 0.1, 0.2, 0.5]), rf = M.e12(10000, 100000), rg = M.e12(1000, 22000); return { kind: "calc", est: true, q: `Non-inverting: Vin ${vin} V, Rf ${eng(rf, "Ω")}, Rg ${eng(rg, "Ω")}. Vout (ignore clipping)?`, a: vin * (1 + rf / rg), unit: "V", tol: 0.02, working: `${vin} × (1 + ${rf} ÷ ${rg}) = <b>${r3(vin * (1 + rf / rg))} V</b>.` }; },
      () => { const vin = M.pick([0.1, 0.2, 0.3, 0.5]), rf = M.e12(10000, 100000), ri = M.e12(1000, 10000); return { kind: "calc", q: `Inverting: Vin ${vin} V, Rf ${eng(rf, "Ω")}, Rin ${eng(ri, "Ω")}. How big is Vout (ignore the sign)?`, a: vin * rf / ri, unit: "V", tol: 0.02, working: `${vin} × ${rf} ÷ ${ri} = <b>${r3(vin * rf / ri)} V</b> (negative).` }; },
      () => { const g = M.pick([2, 5, 11, 21, 48]), rg = M.pick([1000, 4700, 10000]); return { kind: "calc", q: `Non-inverting gain of ${g} with Rg = ${eng(rg, "Ω")}. Rf?`, a: (g - 1) * rg, unit: "Ω", tol: 0.02, working: `(${g} − 1) × ${rg} = <b>${eng((g - 1) * rg, "Ω")}</b>.` }; },
      () => { const gbw = M.pick([1, 3, 10]), g = M.pick([10, 20, 50, 100]); return { kind: "plain", q: `GBW ${gbw} MHz, gain ${g}. Bandwidth in kHz?`, a: gbw * 1000 / g, unit: "kHz", tol: 0.02, working: `${gbw},000 kHz ÷ ${g} = <b>${r3(gbw * 1000 / g)} kHz</b>.` }; },
      () => { const v = M.pick([5, 9, 12]), vin = M.pick([0.5, 1]), g = M.pick([6, 10, 15]); const want = vin * g, max = v - 1.5; return { kind: "calc", q: `LM358 on ${v} V, gain ${g}, input ${vin} V. What does the output actually reach?`, a: Math.min(want, max), unit: "V", tol: 0.02, working: `Ideal: ${r3(want)} V. Limit: ${v} − 1.5 = ${max} V. So <b>${r3(Math.min(want, max))} V</b>${want > max ? " (clipped)" : ""}.` }; },
      () => { const a = M.pick([1.2, 2.0, 3.1]), b = M.pick([1.5, 2.5]); return { kind: "choice", q: `Comparator: + at ${a} V, − at ${b} V. Output?`, options: ["High", "Low"], answer: a > b ? 0 : 1, why: `${a > b ? "+ is higher, so high" : "− is higher, so low"}.` }; }
    ]
  };

  // ---------- M13: AC and filters ----------
  const FC = 1 / (2 * Math.PI * 1000 * 100e-9);
  const m13 = {
    id: "m13", code: "M13", icon: "〰️", title: "AC and filters", after: "d-filter", tier: "deg1",
    summary: "Waves: peak, RMS and frequency. Then reactance, RC filters and decibels, so you can shape a signal.",
    diagrams: ["sine", "rcFilter"],
    formulas: [
      { f: "Vrms = Vpeak ÷ √2 ≈ 0.707 × Vpeak · T = 1 ÷ f", says: "RMS is the heating-equivalent DC value.", ex: "325 V peak → 230 V RMS" },
      { f: "Xc = 1 ÷ (2π f C) · XL = 2π f L", says: "Reactance: a capacitor's falls with frequency, an inductor's rises.", ex: "100 nF at 1 kHz → 1.59 kΩ" },
      { f: "fc = 1 ÷ (2π R C)", says: "RC filter cut-off (−3 dB).", ex: "1 kΩ, 100 nF → 1.59 kHz" },
      { f: "dB = 20 × log₁₀(Vout ÷ Vin)", says: "Voltage ratio in decibels. 0.707 = −3 dB, 0.1 = −20 dB.", ex: "½ = −6 dB" }
    ],
    steps: [
      { t: "diagram", id: "sine" },
      { t: "card", title: "Peak and RMS", html: `<p>A sine wave's <b>peak</b> is its highest point. Its <b>RMS</b> value (Vpeak ÷ √2, about 0.707 × peak) is the DC voltage that would heat a resistor the same amount. Meters on AC show RMS.</p>`,
        q: { kind: "calc", q: "A 10 V peak sine. RMS?", a: 10 / Math.SQRT2, unit: "V", tol: 0.02, working: "10 ÷ 1.414 = <b>7.07 V</b>." } },
      { t: "build", title: "Build it: RMS", spec: { target: "Vrms", unit: "V", vars: { Vpk: { v: 325, u: "V", show: "325 V" } }, numbers: ["2"], ops: ["+", "−", "×", "÷", "(", ")", "√"], solution: "Vpk ÷ √2", placeholder: "Vpk / sqrt(2)", why: "230 V: UK mains is quoted as RMS. The wave really swings to ±325 V." } },
      { t: "ask", q: { kind: "calc", q: "UK mains is 50 Hz. How long is one wave (the period)?", a: 0.02, unit: "s", tol: 0.01, working: "T = 1 ÷ 50 = <b>20 ms</b>." } },
      { t: "card", title: "Reactance", html: `<p>A capacitor lets AC through more easily as the frequency rises. Its <b>reactance</b>, measured in ohms, is <b>Xc = 1 ÷ (2π × f × C)</b>. An inductor is the opposite: <b>XL = 2π × f × L</b>.</p><p>π is about 3.1416. On the builder there's a π tile, or type <code>pi</code>.</p>`,
        how: "Sanity check with extremes: at DC (f = 0) a capacitor is a gap (infinite Xc) and an inductor is a wire (zero XL).",
        q: { kind: "calc", est: true, q: "10 mH at 1 kHz. XL?", a: 2 * Math.PI * 1000 * 0.01, unit: "Ω", tol: 0.02, working: "2 × π × 1,000 × 0.01 = <b>62.8 Ω</b>." } },
      { t: "build", title: "Build it: capacitive reactance", spec: { target: "Xc", unit: "Ω", vars: { f: { v: 1000, u: "Hz", show: "1 kHz" }, C: { v: 100e-9, u: "F", show: "100 nF" } }, numbers: ["2"], ops: ["+", "−", "×", "÷", "(", ")", "1", "π"], solution: "1 ÷ (2 × π × f × C)", placeholder: "1 / (2 * pi * f * C)", why: "1.59 kΩ. Hz × F = (1/s) × (A·s/V) = A/V, and 1 ÷ that is V/A = Ω ✓." } },
      { t: "diagram", id: "rcFilter" },
      { t: "card", title: "The cut-off frequency", html: `<p>In a low-pass filter, R and C form a divider whose bottom (Xc) shrinks as frequency rises. The output is 0.707 of the input where <b>Xc = R</b>. Solve 1 ÷ (2πfC) = R for f: <b>fc = 1 ÷ (2π R C)</b>.</p>`,
        q: { kind: "calc", q: "10 kΩ and 10 nF. Cut-off frequency?", a: 1 / (2 * Math.PI * 1e4 * 1e-8), unit: "Hz", tol: 0.02, working: "1 ÷ (2π × 10,000 × 0.00000001) = <b>1.59 kHz</b>." } },
      { t: "build", title: "Build it: cut-off", spec: { target: "fc", unit: "Hz", vars: { R: { v: 1000, u: "Ω", show: "1 kΩ" }, C: { v: 100e-9, u: "F", show: "100 nF" } }, numbers: ["2"], ops: ["+", "−", "×", "÷", "(", ")", "1", "π"], solution: "1 ÷ (2 × π × R × C)", placeholder: "1 / (2 * pi * R * C)", why: `${r3(FC)} Hz. R × C = τ from M9, so fc = 1 ÷ (2π τ): RC timing and RC filtering are the same idea.` } },
      { t: "card", title: "Decibels", html: `<p>Gains and losses multiply, so engineers use a log scale: <b>dB = 20 × log₁₀(Vout ÷ Vin)</b>. Then they just add.</p><table class="mini"><tr><td>× 2</td><td>+6 dB</td></tr><tr><td>× 0.707</td><td>−3 dB</td></tr><tr><td>× 0.5</td><td>−6 dB</td></tr><tr><td>× 0.1</td><td>−20 dB</td></tr><tr><td>× 0.01</td><td>−40 dB</td></tr></table>`,
        how: "Your phone's calculator has log. On paper: every ×10 is 20 dB, and every ×2 is 6 dB.",
        q: { kind: "plain", q: "A signal goes from 2 V in to 0.2 V out. How many dB down is it?", a: 20, unit: "dB", tol: 0.01, working: "0.2 ÷ 2 = 0.1, and 20 × log₁₀(0.1) = −20. <b>20 dB</b> down." } },
      { t: "ask", q: { kind: "plain", q: "A low-pass filter at 10 × fc passes 1 ÷ √(1 + 10²) of the input. Roughly how many dB down is that?", a: -20 * Math.log10(1 / Math.sqrt(101)), unit: "dB", tol: 0.02, working: "1 ÷ √101 = 0.0995; 20 × log₁₀(0.0995) = −20.04. About <b>20 dB</b> down: −20 dB per decade." } },
      { t: "ask", q: { kind: "calc", est: true, q: "Design: cut hiss above 3.4 kHz with C = 10 nF. R (exact)?", a: 1 / (2 * Math.PI * 3400 * 1e-8), unit: "Ω", tol: 0.02, working: "R = 1 ÷ (2π × 3,400 × 0.00000001) = <b>4.68 kΩ</b> → 4.7 kΩ." } },
      { t: "card", title: "Fault finding: the quiet filter", html: `<p>Your 1 kΩ / 100 nF low-pass works on the scope by itself. Plugged into a small speaker amp whose input is 1 kΩ, even the bass comes out at half volume.</p>`,
        q: { kind: "choice", q: "Why?", options: ["Bass is always quieter", "The amp's 1 kΩ input loads the filter: with R it makes a divider that halves everything", "The capacitor is backwards"], answer: 1, why: "M11 again: the filter's Rth is 1 kΩ, so a 1 kΩ load halves it (−6 dB) and shifts fc. Use a much bigger R and smaller C, or buffer it with an op-amp follower." } },
      { t: "card", title: "Your bench: find −3 dB", html: `<p>In <b>Falstad</b>: a 5 V peak sine through 1 kΩ, with 100 nF to ground, and a scope on the output. Set the frequency to 1.59 kHz.</p>`, diagram: "rcFilter" },
      { t: "measure", id: "vp", ask: "Output peak voltage at 1.59 kHz?", unit: "V", min: 2, max: 5 },
      { t: "compare", label: "output peak", pred: () => r3(5 * 0.7071), meas: (v) => v.vp, unit: "V", explain: "At fc the output is 0.707 × 5 = 3.54 V peak. Now try 15.9 kHz: about 0.5 V, 20 dB down." },
      { t: "practice", title: "Practice: AC and filters" }
    ],
    gens: [
      () => { const p = M.pick([5, 10, 12, 170, 325]); return { kind: "calc", q: `${p} V peak sine. RMS?`, a: p / Math.SQRT2, unit: "V", tol: 0.02, working: `${p} ÷ √2 = <b>${r3(p / Math.SQRT2)} V</b>.` }; },
      () => { const f = M.pick([50, 60, 100, 440, 1000]); return { kind: "calc", q: `A ${f} Hz wave. Period?`, a: 1 / f, unit: "s", tol: 0.02, working: `1 ÷ ${f} = <b>${eng(1 / f, "s")}</b>.` }; },
      () => { const f = M.pick([50, 100, 1000, 10000]), c = M.pick([10e-9, 100e-9, 1e-6, 10e-6]); const x = 1 / (2 * Math.PI * f * c); return { kind: "calc", est: true, q: `${eng(c, "F")} at ${eng(f, "Hz")}. Xc?`, a: x, unit: "Ω", tol: 0.02, working: `1 ÷ (2π × ${f} × ${c}) = <b>${eng(x, "Ω")}</b>.` }; },
      () => { const f = M.pick([100, 1000, 10000]), l = M.pick([1e-3, 10e-3, 100e-3]); return { kind: "calc", q: `${eng(l, "H")} at ${eng(f, "Hz")}. XL?`, a: 2 * Math.PI * f * l, unit: "Ω", tol: 0.02, working: `2π × ${f} × ${l} = <b>${eng(2 * Math.PI * f * l, "Ω")}</b>.` }; },
      () => { const r = M.e12(1000, 47000), c = M.pick([1e-9, 10e-9, 100e-9]); const f = 1 / (2 * Math.PI * r * c); return { kind: "calc", est: true, q: `RC low-pass: ${eng(r, "Ω")} and ${eng(c, "F")}. Cut-off?`, a: f, unit: "Hz", tol: 0.02, working: `1 ÷ (2π × ${r} × ${c}) = <b>${eng(f, "Hz")}</b>.` }; },
      () => { const fc = M.pick([100, 1000, 3400, 15000]), c = M.pick([10e-9, 100e-9]); const r = 1 / (2 * Math.PI * fc * c); return { kind: "calc", q: `Design a low-pass at ${eng(fc, "Hz")} with C = ${eng(c, "F")}. R (exact)?`, a: r, unit: "Ω", tol: 0.02, working: `1 ÷ (2π × ${fc} × ${c}) = <b>${eng(r, "Ω")}</b>.` }; },
      () => { const k = M.pick([[0.5, 6], [0.1, 20], [0.01, 40], [0.707, 3]]); return { kind: "plain", q: `Vout ÷ Vin = ${k[0]}. Roughly how many dB down?`, a: -20 * Math.log10(k[0]), unit: "dB", tol: 0.03, working: `20 × log₁₀(${k[0]}) = ${r3(20 * Math.log10(k[0]))}: about <b>${k[1]} dB</b> down.` }; }
    ]
  };

  // ---------- Logic track (L1 to L8): binary up to a tiny CPU ----------
  const OPS = { NOP: 0, LDA: 1, ADD: 2, SUB: 3, STA: 4, LDI: 5, JMP: 6, JC: 7, JZ: 8, OUT: 14, HLT: 15 };
  const OPN = Object.fromEntries(Object.entries(OPS).map(([k, v]) => [v, k]));
  const NOARG = ["NOP", "OUT", "HLT"];
  const SAYS = { NOP: "does nothing", LDA: "loads A from address", ADD: "adds the byte at address", SUB: "subtracts the byte at address", STA: "stores A at address", LDI: "loads A with the value", JMP: "jumps to address", JC: "jumps, if the carry flag is set, to address", JZ: "jumps, if A is zero, to address", OUT: "shows A on the output", HLT: "stops" };
  function assemble(prog) { return Array.from({ length: 16 }, (_, i) => { const x = prog[i]; return x == null ? 0 : Array.isArray(x) ? (OPS[x[0]] << 4) | (x[1] || 0) : x & 255; }); }
  function cpuNew(prog) { return { mem: assemble(prog), pc: 0, a: 0, z: true, c: false, out: [], halt: false, steps: 0, log: [] }; }
  function cpuStep1(c) {
    if (c.halt) return c;
    const byte = c.mem[c.pc], op = OPN[byte >> 4] || "NOP", arg = byte & 15, at = c.pc;
    c.pc = (c.pc + 1) & 15; c.steps++;
    if (op === "LDA") c.a = c.mem[arg];
    else if (op === "LDI") c.a = arg;
    else if (op === "ADD" || op === "SUB") { const r = op === "ADD" ? c.a + c.mem[arg] : c.a - c.mem[arg]; c.c = op === "ADD" ? r > 255 : r >= 0; c.a = r & 255; }
    else if (op === "STA") c.mem[arg] = c.a;
    else if (op === "JMP") c.pc = arg;
    else if (op === "JC" && c.c) c.pc = arg;
    else if (op === "JZ" && c.a === 0) c.pc = arg;
    else if (op === "OUT") c.out.push(c.a);
    else if (op === "HLT") c.halt = true;
    c.z = c.a === 0;
    c.log.unshift(`${at}: ${op}${NOARG.includes(op) ? "" : " " + arg} ${SAYS[op]}${NOARG.includes(op) ? "" : " " + arg}. A = ${c.a}.`);
    if (c.steps > 500) c.halt = true;
    return c;
  }
  function cpuRun(prog) { const c = cpuNew(prog); while (!c.halt) cpuStep1(c); return c; }
  EB.tinyCPU = { assemble, run: cpuRun, OPS, NOARG, make: cpuNew, step: cpuStep1 };

  const bin = (n, w) => n.toString(2).padStart(w || 0, "0");
  const hex = (n) => n.toString(16).toUpperCase();
  const prog = (o) => Array.from({ length: 16 }, (_, i) => o[i]);
  const P_ADD = (a, b) => prog({ 0: ["LDA", 14], 1: ["ADD", 15], 2: ["OUT"], 3: ["HLT"], 14: a, 15: b });
  const P_MUL = (x, n) => prog({ 0: ["LDA", 13], 1: ["ADD", 14], 2: ["STA", 13], 3: ["LDA", 15], 4: ["SUB", 12], 5: ["STA", 15], 6: ["JZ", 8], 7: ["JMP", 0], 8: ["LDA", 13], 9: ["OUT"], 10: ["HLT"], 12: 1, 13: 0, 14: x, 15: n });
  const P_DOWN = (n) => prog({ 0: ["LDA", 15], 1: ["OUT"], 2: ["SUB", 14], 3: ["STA", 15], 4: ["JZ", 6], 5: ["JMP", 1], 6: ["OUT"], 7: ["HLT"], 14: 1, 15: n });
  const OPTABLE = `<table class="mini"><tr><th>Opcode</th><th>Bits</th><th>Does</th></tr><tr><td>LDA a</td><td>0001</td><td>A = memory[a]</td></tr><tr><td>ADD a</td><td>0010</td><td>A = A + memory[a]</td></tr><tr><td>SUB a</td><td>0011</td><td>A = A − memory[a]</td></tr><tr><td>STA a</td><td>0100</td><td>memory[a] = A</td></tr><tr><td>LDI n</td><td>0101</td><td>A = n (0 to 15)</td></tr><tr><td>JMP a</td><td>0110</td><td>go to a</td></tr><tr><td>JC a</td><td>0111</td><td>go to a if the last add carried</td></tr><tr><td>JZ a</td><td>1000</td><td>go to a if A is 0</td></tr><tr><td>OUT</td><td>1110</td><td>show A</td></tr><tr><td>HLT</td><td>1111</td><td>stop</td></tr></table>`;
  const DS74HC = SHEET("Example datasheet · 74HC08 quad AND gate", [
    ["Supply voltage, V<sub>CC</sub>", "2", "5", "6", "V", ""], ["High-level input voltage, V<sub>IH</sub>", "0.7 × V<sub>CC</sub>", "", "", "V", "3.5 V at V<sub>CC</sub> = 5 V"], ["Low-level input voltage, V<sub>IL</sub>", "", "", "0.3 × V<sub>CC</sub>", "V", "1.5 V at V<sub>CC</sub> = 5 V"],
    ["Output current per pin", "", "", "±25", "mA", "absolute max"], ["Propagation delay", "", "9", "18", "ns", "V<sub>CC</sub> = 5 V"]]);

  const l1 = {
    id: "l1", code: "L1", icon: "🔢", title: "Binary and hex", after: "m-binary", tier: "mcu", logic: true,
    summary: "Count like a chip: bits, bytes, place values, hex as shorthand, and what an ADC reading really means.",
    diagrams: [],
    formulas: [
      { f: "Bit values 128 64 32 16 8 4 2 1", says: "Each place is double the one to its right. Add the places that hold a 1.", ex: "1011 = 8 + 2 + 1 = 11" },
      { f: "n bits → 2ⁿ values (0 to 2ⁿ − 1)", says: "How many different numbers n bits can hold.", ex: "8 bits → 256; 12 bits → 4,096" },
      { f: "1 hex digit = 4 bits", says: "Group bits in fours from the right; 10 to 15 are A to F.", ex: "1010 1111 = 0xAF = 175" },
      { f: "reading = V ÷ Vref × (2ⁿ − 1)", says: "What an n-bit ADC gives for a voltage.", ex: "1.65 V of 3.3 V, 12-bit → 2,048" }
    ],
    steps: [
      { t: "card", title: "Place values", html: `<p>In decimal each place is worth 10 times the one to its right. In <b>binary</b> it's 2 times: <b>… 128, 64, 32, 16, 8, 4, 2, 1</b>. A 1 means “count this place”.</p><p>1011 = 8 + 0 + 2 + 1 = <b>11</b>.</p>`,
        how: "Write the place values over the bits, then add up the ones under a 1. Start from the right with 1.",
        q: { kind: "plain", q: "What is binary 1101 in decimal?", a: 13, unit: "", exact: true, working: "8 + 4 + 0 + 1 = <b>13</b>." } },
      { t: "bits", title: "Flip the bits", ask: "Make <b>42</b>. Hint: take the biggest place that fits, subtract, repeat.", target: 42, why: "42 = 32 + 8 + 2 = 0010 1010. That subtract-the-biggest-place method converts any decimal number." },
      { t: "card", title: "Decimal to binary", html: `<p>Take away the biggest place value that fits, write a 1 there, and repeat with what's left. Places you skip get a 0.</p><p>13: 8 fits (5 left), 4 fits (1 left), 2 doesn't, 1 fits → <b>1101</b>.</p>`,
        q: { kind: "plain", q: "Write 22 in binary (just the 1s and 0s).", a: 10110, unit: "", exact: true, working: "16 (6 left), 8 doesn't fit, 4 (2 left), 2 (0 left), 1 doesn't → <b>10110</b>." } },
      { t: "card", title: "Hex: binary in fours", html: `<p>Long binary is hard to read, so engineers group it in fours. Each group of 4 bits (a <b>nibble</b>) is one <b>hex</b> digit, 0 to 15, with 10 to 15 written A to F. <code>0x</code> in front means hex.</p><table class="mini"><tr><td>1010</td><td>A (10)</td></tr><tr><td>1011</td><td>B (11)</td></tr><tr><td>1100</td><td>C (12)</td></tr><tr><td>1111</td><td>F (15)</td></tr></table><p>0x3F = 3 × 16 + 15 = <b>63</b>.</p>`,
        how: "Datasheets give register addresses and settings in hex (I²C address 0x68, register 0x6B). That's why C4 used it.",
        q: { kind: "choice", q: "What's 1010 1111 in hex?", options: ["0xAF", "0xFA", "0x1015", "0xA9"], answer: 0, why: "1010 = A, 1111 = F, so 0xAF (175)." } },
      { t: "bits", title: "Hex to bits", ask: "Set the bits for <b>0xA5</b>.", target: 0xA5, why: "A = 1010, 5 = 0101, so 1010 0101 = 165. Alternating bits like this are a favourite test pattern." },
      { t: "card", title: "How many values?", html: `<p>n bits give <b>2ⁿ</b> different values: from 0 up to 2ⁿ − 1. A byte (8 bits) holds 0 to 255.</p>`,
        q: { kind: "plain", q: "The ESP32's ADC is 12-bit. What's the biggest reading it can give?", a: 4095, unit: "", exact: true, working: "2¹² = 4,096 values, so 0 to <b>4,095</b>." } },
      { t: "card", title: "An ADC reading in volts", html: `<p>An ADC splits the range 0 to Vref into 2ⁿ steps. Reading = V ÷ Vref × (2ⁿ − 1), and back again: V = reading ÷ (2ⁿ − 1) × Vref.</p>`,
        how: "Sanity check: half of Vref should give about half the top reading.",
        q: { kind: "plain", q: "1.65 V on a 3.3 V, 12-bit ADC. Reading?", a: 1.65 / 3.3 * 4095, unit: "", tol: 0.002, working: "1.65 ÷ 3.3 × 4,095 = <b>2,048</b> (2,047.5, and the ADC rounds)." } },
      { t: "practice", title: "Practice: binary and hex" }
    ],
    gens: [
      () => { const n = 1 + Math.floor(Math.random() * 254); return { kind: "plain", q: `Binary ${bin(n)} in decimal?`, a: n, unit: "", exact: true, working: `Add the places with a 1: <b>${n}</b>.` }; },
      () => { const n = 2 + Math.floor(Math.random() * 60); return { kind: "plain", q: `${n} in binary (just the 1s and 0s)?`, a: +bin(n), unit: "", exact: true, working: `<b>${bin(n)}</b>.` }; },
      () => { const n = 16 + Math.floor(Math.random() * 239); return { kind: "plain", q: `0x${hex(n)} in decimal?`, a: n, unit: "", exact: true, working: `${hex(n)[0]} × 16 + ${parseInt(hex(n)[1], 16)} = <b>${n}</b>.` }; },
      () => { const b = M.pick([4, 6, 8, 10, 12, 16]); return { kind: "plain", q: `How many different values can ${b} bits hold?`, a: 2 ** b, unit: "", exact: true, working: `2^${b} = <b>${2 ** b}</b>.` }; },
      () => { const b = M.pick([8, 10, 12]), vr = M.pick([3.3, 5]), v = r3(vr * M.pick([0.2, 0.25, 0.4, 0.5, 0.75])); const top = 2 ** b - 1; return { kind: "plain", q: `${v} V on a ${vr} V, ${b}-bit ADC. Reading?`, a: v / vr * top, unit: "", tol: 0.003, working: `${v} ÷ ${vr} × ${top} = <b>${r3(v / vr * top)}</b>.` }; },
      () => { const n = Math.floor(Math.random() * 16), o = [n, (n + 1) % 16, (n + 5) % 16, (n + 10) % 16], k = Math.floor(Math.random() * 4), opts = [...o.slice(k), ...o.slice(0, k)]; return { kind: "choice", q: `Which hex digit is ${bin(n, 4)}?`, options: opts.map(hex), answer: opts.indexOf(n), why: `${bin(n, 4)} = ${n} = ${hex(n)}.` }; }
    ]
  };

  const l2 = {
    id: "l2", code: "L2", icon: "🚪", title: "Logic gates", after: "d-logic", tier: "deg1", logic: true,
    summary: "AND, OR, NOT, NAND, NOR, XOR: truth tables you fill in yourself, then a real 74HC08 on a breadboard and its voltage levels.",
    diagrams: ["gates", "hc08"],
    formulas: [
      { f: "AND: 1 if all 1 · OR: 1 if any 1 · XOR: 1 if different", says: "The gates in one line. NAND and NOR are the same, flipped.", ex: "1 AND 0 = 0, 1 OR 0 = 1, 1 XOR 1 = 0" },
      { f: "VIH ≥ 0.7 × VCC · VIL ≤ 0.3 × VCC", says: "74HC input levels: what counts as a 1 and a 0.", ex: "on 5 V: high ≥ 3.5 V, low ≤ 1.5 V" }
    ],
    steps: [
      { t: "diagram", id: "gates" },
      { t: "truth", title: "AND", ins: ["A", "B"], label: "A AND B", f: (a, b) => a & b, html: `<p>AND is 1 only when <b>both</b> inputs are 1. Think of two switches in series.</p>` },
      { t: "truth", title: "OR", ins: ["A", "B"], label: "A OR B", f: (a, b) => a | b, html: `<p>OR is 1 when <b>either</b> input is 1 (or both). Two switches in parallel.</p>` },
      { t: "truth", title: "XOR", ins: ["A", "B"], label: "A XOR B", f: (a, b) => a ^ b, html: `<p>XOR (exclusive OR) is 1 when the inputs are <b>different</b>.</p>`, why: "XOR is the sum bit of binary addition: 1 + 1 = 0 carry 1. You'll use it in L4." },
      { t: "truth", title: "NAND", ins: ["A", "B"], label: "A NAND B", f: (a, b) => 1 - (a & b), html: `<p>NAND is AND then NOT: the opposite of every AND row.</p>`, why: "NAND can build every other gate (L3). It's the cheapest gate to make in silicon." },
      { t: "truth", title: "Three inputs", ins: ["A", "B", "C"], label: "(A AND B) OR C", f: (a, b, c) => (a & b) | c, html: `<p>Do the brackets first, like in maths. Three inputs means 2³ = 8 rows.</p>` },
      { t: "card", title: "Datasheet hunt: what counts as a 1?", html: `<p>A chip doesn't see “1” and “0”: it sees voltages. Find the thresholds.</p>${DS74HC}`,
        how: "Between VIL and VIH is a no-man's-land: the chip may read either. Good designs never sit there.",
        q: { kind: "calc", q: "📄 On 5 V, what's the lowest voltage a 74HC08 is sure to read as a 1?", a: 3.5, unit: "V", tol: 0.01, working: "0.7 × 5 = <b>3.5 V</b>." } },
      { t: "ask", q: { kind: "choice", q: "An ESP32 pin (3.3 V high) drives a 74HC08 running on 5 V. Safe?", options: ["Yes, 3.3 V is a 1", "No: 3.3 V is below 3.5 V, so it might read 0. Use a 74HCT part or run the 74HC at 3.3 V", "Only for AND gates"], answer: 1, why: "74HCT parts have TTL levels (high ≥ 2.0 V), made for this. Or power the 74HC from 3.3 V: then high ≥ 2.3 V." } },
      { t: "diagram", id: "hc08" },
      { t: "card", title: "Fault finding: the flickering LED", html: `<p>You build the 74HC08 circuit with a pull-down switch on input B, but the switch's wire has come out. The LED flickers when your hand goes near.</p>`,
        q: { kind: "choice", q: "Why?", options: ["The LED is faulty", "Input B is floating: CMOS inputs pick up noise and read randomly", "The chip is overheating"], answer: 1, why: "A CMOS input has almost infinite resistance, so a loose one drifts. Always tie inputs to + or − (directly or through 10 kΩ), including unused gates." } },
      { t: "card", title: "Your bench: an AND gate", html: `<p>In <b>Tinkercad</b> (search “74HC08”): build the breadboard diagram. Measure the output, pin 3 to −, with both inputs high. Then move one input wire to − and watch it fall.</p>`, diagram: "hc08" },
      { t: "measure", id: "vh", ask: "Output voltage (pin 3) with both inputs high?", unit: "V", min: 3, max: 5.2 },
      { t: "compare", label: "high output", pred: () => 5, meas: (v) => v.vh, unit: "V", explain: "A 74HC output high sits close to VCC, less a little for the LED current through the output transistor. Anything above 3.5 V counts as a solid 1 for the next gate." },
      { t: "practice", title: "Practice: gates" }
    ],
    gens: [
      () => { const g = M.pick(["AND", "OR", "XOR", "NAND", "NOR"]), a = M.pick([0, 1]), b = M.pick([0, 1]); const v = { AND: a & b, OR: a | b, XOR: a ^ b, NAND: 1 - (a & b), NOR: 1 - (a | b) }[g]; return { kind: "choice", q: `${a} ${g} ${b} = ?`, options: ["0", "1"], answer: v, why: `${g}: ${{ AND: "1 only if both are 1", OR: "1 if either is 1", XOR: "1 if they differ", NAND: "AND, then flipped", NOR: "OR, then flipped" }[g]}. So ${v}.` }; },
      () => { const n = M.pick([2, 3, 4, 5]); return { kind: "plain", q: `How many rows in a truth table with ${n} inputs?`, a: 2 ** n, unit: "", exact: true, working: `2^${n} = <b>${2 ** n}</b>.` }; },
      () => { const v = M.pick([3.3, 5]); return { kind: "calc", q: `74HC on ${v} V: lowest voltage that's surely a 1?`, a: 0.7 * v, unit: "V", tol: 0.02, working: `0.7 × ${v} = <b>${r3(0.7 * v)} V</b>.` }; },
      () => { const v = M.pick([3.3, 5]); return { kind: "calc", q: `74HC on ${v} V: highest voltage that's surely a 0?`, a: 0.3 * v, unit: "V", tol: 0.02, working: `0.3 × ${v} = <b>${r3(0.3 * v)} V</b>.` }; },
      () => { const a = M.pick([0, 1]), b = M.pick([0, 1]), c = M.pick([0, 1]); const v = (a & b) | c; return { kind: "choice", q: `A = ${a}, B = ${b}, C = ${c}. (A AND B) OR C = ?`, options: ["0", "1"], answer: v, why: `A AND B = ${a & b}; OR ${c} = ${v}.` }; }
    ]
  };

  const l3 = {
    id: "l3", code: "L3", icon: "🧩", title: "Boolean algebra", after: "l2", tier: "deg1", logic: true,
    summary: "Write logic as algebra, flip it with De Morgan, build anything from NAND, and turn a truth table into a circuit.",
    diagrams: ["nandOr"],
    formulas: [
      { f: "A·B = AND · A + B = OR · A′ = NOT A", says: "Boolean notation.", ex: "A·B + C = (A AND B) OR C" },
      { f: "(A·B)′ = A′ + B′ · (A + B)′ = A′·B′", says: "De Morgan: flip each input, swap AND and OR.", ex: "NAND = OR of the flipped inputs" },
      { f: "A·B + A·B′ = A", says: "If the output is 1 whatever B is, B doesn't matter.", ex: "simplify before you build" }
    ],
    steps: [
      { t: "card", title: "Logic as algebra", html: `<p>Boolean algebra writes gates like maths: <b>A·B</b> (or AB) is AND, <b>A + B</b> is OR, and <b>A′</b> (or A with a bar over it) is NOT. AND before OR, like × before +.</p>`,
        q: { kind: "choice", q: "What does A + B·C mean?", options: ["(A OR B) AND C", "A OR (B AND C)", "A AND B AND C"], answer: 1, why: "AND binds tighter than OR, like × and +." } },
      { t: "card", title: "De Morgan's law", html: `<p>To flip a whole AND: flip each input and change AND to OR. <b>(A·B)′ = A′ + B′</b>. And the other way: <b>(A + B)′ = A′·B′</b>.</p>` },
      { t: "truth", title: "Check De Morgan", ins: ["A", "B"], label: "A′ + B′", f: (a, b) => (1 - a) | (1 - b), why: "Same column as NAND in L2. De Morgan isn't a trick: you've just checked every possible case." },
      { t: "truth", title: "And the other one", ins: ["A", "B"], label: "A′ · B′", f: (a, b) => (1 - a) & (1 - b), why: "That's NOR: (A + B)′." },
      { t: "diagram", id: "nandOr" },
      { t: "ask", q: { kind: "plain", q: "How many NAND gates does it take to make one OR?", a: 3, unit: "", exact: true, working: "Two to flip A and B, one to NAND them: <b>3</b>." } },
      { t: "truth", title: "Simplify: A·B + A·B′", ins: ["A", "B"], label: "A·B + A·B′", f: (a, b) => (a & b) | (a & (1 - b)), why: "The column is just A. Whatever B does, the output follows A, so A·B + A·B′ = A: two ANDs, an OR and a NOT replaced by one wire." },
      { t: "card", title: "From a truth table to a circuit", html: `<p>For every row with a 1, write an AND of its inputs (flipping the ones that are 0). Then OR those together. That's the <b>sum of products</b>.</p><p>A majority voter (1 when two or more of three inputs are 1) comes out as <b>A·B + B·C + A·C</b> after simplifying.</p>` },
      { t: "truth", title: "The majority voter", ins: ["A", "B", "C"], label: "A·B + B·C + A·C", f: (a, b, c) => (a & b) | (b & c) | (a & c), why: "Spacecraft use three computers and a voter like this, so one faulty computer is outvoted. Keep this column: it's also the carry of a full adder (L4)." },
      { t: "truth", title: "Design: a prop's alarm", ins: ["Door", "Armed", "Panic"], label: "Door·Armed + Panic", f: (d, a, p) => (d & a) | p, html: `<p>Sound the alarm if the door opens while it's armed, or any time the panic button is pressed.</p>` },
      { t: "practice", title: "Practice: Boolean algebra" }
    ],
    gens: [
      () => { const a = M.pick([0, 1]), b = M.pick([0, 1]); const v = (1 - a) | (1 - b); return { kind: "choice", q: `A = ${a}, B = ${b}. A′ + B′ = ?`, options: ["0", "1"], answer: v, why: `A′ = ${1 - a}, B′ = ${1 - b}; OR them: ${v}. (Same as A NAND B.)` }; },
      () => { const a = M.pick([0, 1]), b = M.pick([0, 1]), c = M.pick([0, 1]); const v = a | (b & c); return { kind: "choice", q: `A = ${a}, B = ${b}, C = ${c}. A + B·C = ?`, options: ["0", "1"], answer: v, why: `B·C = ${b & c} first; then OR A: ${v}.` }; },
      () => ({ kind: "choice", q: "(A + B)′ is the same as…", options: ["A′ + B′", "A′ · B′", "A · B"], answer: 1, why: "De Morgan: flip each input and swap OR for AND." }),
      () => ({ kind: "choice", q: "A·B + A·B′ simplifies to…", options: ["B", "A", "1"], answer: 1, why: "Whatever B is, the output follows A." }),
      () => { const n = M.pick([2, 3, 4]); return { kind: "plain", q: `How many rows does a ${n}-input truth table have?`, a: 2 ** n, unit: "", exact: true, working: `<b>${2 ** n}</b>.` }; },
      () => { const a = M.pick([0, 1]), b = M.pick([0, 1]), c = M.pick([0, 1]); const v = (a & b) | (b & c) | (a & c); return { kind: "choice", q: `Majority voter with inputs ${a}, ${b}, ${c}. Output?`, options: ["0", "1"], answer: v, why: `${a + b + c} of 3 are high, so ${v}.` }; }
    ]
  };

  const l4 = {
    id: "l4", code: "L4", icon: "➕", title: "Adders and binary arithmetic", after: "l3", tier: "deg1", logic: true,
    summary: "Build addition out of gates: half adder, full adder, a 4-bit adder, then negative numbers and subtraction with two's complement.",
    diagrams: ["halfAdder"],
    formulas: [
      { f: "Sum = A ⊕ B ⊕ Cin · Cout = A·B + B·Cin + A·Cin", says: "A full adder. ⊕ is XOR. The carry is the majority voter from L3.", ex: "1 + 1 + 1 = 11: sum 1, carry 1" },
      { f: "−x = (flip every bit) + 1", says: "Two's complement: how chips store negative numbers.", ex: "−5 in 8 bits = 1111 1011 = 251" },
      { f: "A − B = A + (−B), drop the carry out", says: "Subtraction is addition with two's complement.", ex: "7 − 3 = 0111 + 1101 = (1)0100 = 4" }
    ],
    steps: [
      { t: "card", title: "Adding in binary", html: `<p>Same as column addition, but 1 + 1 = 10 (write 0, carry 1), and 1 + 1 + 1 = 11 (write 1, carry 1).</p><pre class="sb-mono">  0101  (5)
+ 0011  (3)
  ----
  1000  (8)</pre>`,
        q: { kind: "plain", q: "0110 + 0111 = ? (in binary)", a: 1101, unit: "", exact: true, working: "6 + 7 = 13 = <b>1101</b>." } },
      { t: "diagram", id: "halfAdder" },
      { t: "truth", title: "Half adder: the sum bit", ins: ["A", "B"], label: "Sum", f: (a, b) => a ^ b },
      { t: "truth", title: "Half adder: the carry bit", ins: ["A", "B"], label: "Carry", f: (a, b) => a & b, why: "Sum is XOR, carry is AND. Two gates add two bits." },
      { t: "card", title: "The full adder", html: `<p>For the next column you also have to add the carry coming in. Three inputs: A, B and Cin.</p>` },
      { t: "truth", title: "Full adder: sum", ins: ["A", "B", "Cin"], label: "Sum", f: (a, b, c) => a ^ b ^ c, why: "Sum is 1 when an odd number of inputs are 1: A ⊕ B ⊕ Cin." },
      { t: "truth", title: "Full adder: carry out", ins: ["A", "B", "Cin"], label: "Cout", f: (a, b, c) => (a & b) | (b & c) | (a & c), why: "The majority voter from L3. Chain four full adders, carry out to carry in, and you have the 74HC283 4-bit adder." },
      { t: "card", title: "Overflow", html: `<p>4 bits hold 0 to 15. Add 9 + 8 = 17 and the answer needs 5 bits: the 4-bit result is 0001 and the <b>carry out</b> is 1. In a CPU that carry sets a flag (L8).</p>`,
        q: { kind: "plain", q: "12 + 7 in a 4-bit adder. What do the 4 result bits show, in decimal?", a: 3, unit: "", exact: true, working: "19 = 1 0011. The 4 bits show 0011 = <b>3</b>, with carry out 1." } },
      { t: "card", title: "Negative numbers: two's complement", html: `<p>To make −x: <b>flip every bit, then add 1</b>. In 8 bits, −5: 5 = 0000 0101 → flipped 1111 1010 → +1 = <b>1111 1011</b>.</p><p>Read as unsigned that's 251 (= 256 − 5). The top bit is 1 for every negative number.</p>`,
        q: { kind: "plain", q: "What 8-bit pattern, read as an unsigned number, means −1?", a: 255, unit: "", exact: true, working: "1 = 0000 0001 → flip 1111 1110 → +1 = 1111 1111 = <b>255</b>." } },
      { t: "bits", title: "Make −20", ask: "Set the 8 bits for <b>−20</b> in two's complement.", target: 236, why: "20 = 0001 0100 → flip 1110 1011 → +1 = 1110 1100 (236 = 256 − 20)." },
      { t: "card", title: "Subtracting by adding", html: `<p>A − B = A + (−B). In 4 bits, 7 − 3: −3 = 1101. 0111 + 1101 = 1 0100. Drop the carry out: <b>0100 = 4</b> ✓. So one adder does both, which is exactly what the L8 CPU's ALU does.</p>`,
        q: { kind: "plain", q: "In 4 bits, −6 is what pattern? (1s and 0s)", a: 1010, unit: "", exact: true, working: "6 = 0110 → flip 1001 → +1 = <b>1010</b>." } },
      { t: "practice", title: "Practice: binary arithmetic" }
    ],
    gens: [
      () => { const a = 1 + Math.floor(Math.random() * 7), b = 1 + Math.floor(Math.random() * 7); return { kind: "plain", q: `${bin(a, 4)} + ${bin(b, 4)} = ? (in binary)`, a: +bin(a + b), unit: "", exact: true, working: `${a} + ${b} = ${a + b} = <b>${bin(a + b)}</b>.` }; },
      () => { const x = 1 + Math.floor(Math.random() * 100); return { kind: "plain", q: `−${x} in 8-bit two's complement, read as unsigned?`, a: 256 - x, unit: "", exact: true, working: `256 − ${x} = <b>${256 - x}</b> (${bin(256 - x, 8)}).` }; },
      () => { const a = 8 + Math.floor(Math.random() * 8), b = 9 + Math.floor(Math.random() * 7); return { kind: "plain", q: `${a} + ${b} in a 4-bit adder. What do the 4 result bits show (decimal)?`, a: (a + b) & 15, unit: "", exact: true, working: `${a + b} = ${bin(a + b)}. Low 4 bits: <b>${(a + b) & 15}</b>, carry out 1.` }; },
      () => { const a = M.pick([0, 1]), b = M.pick([0, 1]), c = M.pick([0, 1]); return { kind: "choice", q: `Full adder: A = ${a}, B = ${b}, Cin = ${c}. Carry out?`, options: ["0", "1"], answer: a + b + c >= 2 ? 1 : 0, why: `${a} + ${b} + ${c} = ${a + b + c} = ${bin(a + b + c, 2)}: carry ${a + b + c >= 2 ? 1 : 0}, sum ${(a + b + c) & 1}.` }; },
      () => { const a = 5 + Math.floor(Math.random() * 10), b = 1 + Math.floor(Math.random() * 4); return { kind: "plain", q: `${a} − ${b} done as ${a} + (−${b}) in 8 bits. Result (decimal)?`, a: a - b, unit: "", exact: true, working: `${a} + ${256 - b} = ${a + 256 - b}; drop the carry: <b>${a - b}</b>.` }; }
    ]
  };

  const l5 = {
    id: "l5", code: "L5", icon: "📥", title: "Flip-flops and shift registers", after: "d-counters", tier: "deg1", logic: true,
    summary: "Memory from gates: the SR latch, the D flip-flop and its clock edge, registers, and the 74HC595 that gives you eight outputs from three pins.",
    diagrams: ["srLatch", "sr595"],
    formulas: [
      { f: "D flip-flop: on the clock's rising edge, Q = D", says: "It ignores D the rest of the time.", ex: "D = 1 at the edge → Q stays 1 until the next edge" },
      { f: "chained 595s: outputs = 8 × chips", says: "Still three pins from the microcontroller.", ex: "3 chips → 24 outputs" },
      { f: "ripple delay = stages × tpd", says: "Each flip-flop waits for the one before it.", ex: "4 × 14 ns = 56 ns" }
    ],
    steps: [
      { t: "diagram", id: "srLatch" },
      { t: "card", title: "A latch remembers", html: `<p>In the SR latch each NAND's output feeds the other's input. Once set, it holds itself there. That loop is the difference between <b>combinational</b> logic (output depends only on inputs now) and <b>sequential</b> logic (it remembers).</p>`,
        q: { kind: "choice", q: "S̄ goes low for a moment, then back high. R̄ stays high. What's Q now?", options: ["0", "1", "It flickers"], answer: 1, why: "S̄ low sets Q to 1. With both inputs high again the latch holds: Q stays 1." } },
      { t: "card", title: "The D flip-flop", html: `<p>A D flip-flop has one data input D and a clock. On each <b>rising edge</b> of the clock (0 → 1), Q copies D. Between edges, D can do anything and Q won't change. The 74HC74 has two.</p>`,
        how: "Most bugs in clocked logic are about timing: D must be steady a few nanoseconds before the edge (setup time) and after it (hold time).",
        q: { kind: "choice", q: "D is 1, 0, 1, 1 at clock edges 1 to 4, and wiggles between them. Q after edge 2?", options: ["0", "1", "Whatever D is right now"], answer: 0, why: "Q takes D at each edge only: at edge 2, D was 0." } },
      { t: "card", title: "Registers and delays", html: `<p>Put 8 D flip-flops side by side on one clock and you have an <b>8-bit register</b>: a byte of memory. The L8 CPU's A register is exactly this.</p>${SHEET("Example datasheet · 74HC74 dual D flip-flop", [["Propagation delay, clock to Q", "", "14", "44", "ns", "V<sub>CC</sub> = 5 V"], ["Maximum clock frequency", "", "60", "", "MHz", "V<sub>CC</sub> = 5 V"], ["Setup time, D before clock", "", "", "15", "ns", ""]])}`,
        q: { kind: "calc", q: "📄 Four flip-flops in a ripple chain (each clocked by the last). Typical delay before the last one changes?", a: 4 * 14e-9, unit: "s", tol: 0.01, working: "4 × 14 ns = <b>56 ns</b>. That's why fast counters clock every flip-flop together (synchronous)." } },
      { t: "diagram", id: "sr595" },
      { t: "card", title: "Shifting in", html: `<p>A shift register is a row of D flip-flops, each feeding the next. Every SRCLK pulse moves every bit along one place and takes a new bit in from DATA. After 8 pulses, 8 bits are inside. A pulse on RCLK (the latch) then copies them to the outputs all at once, so the LEDs don't flicker through the in-between patterns.</p><p>Arduino's <code>shiftOut(dataPin, clockPin, MSBFIRST, value)</code> does the 8 pulses for you.</p>` },
      { t: "bits", title: "What lights up?", ask: "You shift out <b>0xB1</b>, MSB first, then latch. Set the bits to match Q7 to Q0.", target: 0xB1, why: "0xB1 = 1011 0001: Q7, Q5, Q4 and Q0 are lit. MSB first means bit 7 goes in first and is pushed furthest, to Q7." },
      { t: "ask", q: { kind: "plain", q: "Three 595s chained (Q7′ into the next SER). How many outputs, from how many pins? (outputs)", a: 24, unit: "", exact: true, working: "3 × 8 = <b>24</b> outputs, still from DATA, SRCLK and RCLK." } },
      { t: "card", title: "Fault finding: the scrambled pattern", html: `<p>Your 595 shows the right pattern for a moment, then it changes to a wrong one that shifts along every time you send. RCLK is wired to the same pin as SRCLK.</p>`,
        q: { kind: "choice", q: "What's wrong?", options: ["The 595 is faulty", "The latch updates on every shift pulse, so the outputs show the bits mid-shift. Give RCLK its own pin and pulse it once after all 8 bits", "The LEDs need bigger resistors"], answer: 1, why: "SRCLK moves bits; RCLK shows them. Tied together, you see every half-shifted pattern." } },
      { t: "practice", title: "Practice: flip-flops and the 595" }
    ],
    gens: [
      () => { const n = M.pick([2, 3, 4, 5]); return { kind: "plain", q: `${n} 595s chained. How many outputs?`, a: 8 * n, unit: "", exact: true, working: `8 × ${n} = <b>${8 * n}</b>.` }; },
      () => { const n = M.pick([4, 8, 12]), t = M.pick([9, 14, 20]); return { kind: "calc", q: `${n} flip-flops in a ripple chain, ${t} ns each. Delay to the last?`, a: n * t * 1e-9, unit: "s", tol: 0.01, working: `${n} × ${t} ns = <b>${n * t} ns</b>.` }; },
      () => { const v = Math.floor(Math.random() * 256), b = Math.floor(Math.random() * 8); return { kind: "choice", q: `You shift out 0x${hex(v).padStart(2, "0")} MSB first and latch. Is Q${b} lit?`, options: ["Off", "Lit"], answer: (v >> b) & 1, why: `0x${hex(v).padStart(2, "0")} = ${bin(v, 8)}; bit ${b} is ${(v >> b) & 1}.` }; },
      () => { const d = [M.pick([0, 1]), M.pick([0, 1]), M.pick([0, 1])], k = M.pick([1, 2, 3]); return { kind: "choice", q: `D is ${d.join(", ")} at clock edges 1, 2, 3. Q just after edge ${k}?`, options: ["0", "1"], answer: d[k - 1], why: `At edge ${k}, D was ${d[k - 1]}, so Q = ${d[k - 1]}.` }; },
      () => { const v = 1 + Math.floor(Math.random() * 254); return { kind: "plain", q: `LEDs Q7 to Q0 show ${bin(v, 8)}. What byte (decimal) was sent?`, a: v, unit: "", exact: true, working: `<b>${v}</b> (0x${hex(v)}).` }; }
    ]
  };

  const l6 = {
    id: "l6", code: "L6", icon: "🔁", title: "Counters and state machines", after: "d-fsm", tier: "deg1", logic: true,
    summary: "Flip-flops that count, divide a clock down to 1 Hz, and step through states: traffic lights, menus and props.",
    diagrams: ["chaser"],
    formulas: [
      { f: "f out = f in ÷ 2ⁿ", says: "Each flip-flop in a counter halves the frequency.", ex: "32,768 Hz ÷ 2¹⁵ = 1 Hz" },
      { f: "flip-flops = ⌈log₂ N⌉", says: "Bits needed to count N states.", ex: "100 states → 7 bits (128)" }
    ],
    steps: [
      { t: "card", title: "Divide by two, again and again", html: `<p>A flip-flop wired to toggle changes once per clock pulse, so its output runs at <b>half</b> the clock. Chain n of them and the last runs at f ÷ 2ⁿ. Together their outputs count up in binary: a <b>counter</b> (74HC393, 74HC4040).</p>`,
        q: { kind: "calc", q: "1 MHz into a 4-stage counter. Frequency out of the last stage?", a: 1e6 / 16, unit: "Hz", tol: 0.01, working: "1,000,000 ÷ 2⁴ = <b>62.5 kHz</b>." } },
      { t: "ask", q: { kind: "plain", q: "A watch crystal runs at 32,768 Hz. How many divide-by-2 stages to get 1 Hz?", a: 15, unit: "", exact: true, working: "32,768 = 2¹⁵, so <b>15</b>. That's why watch crystals are that odd number." } },
      { t: "ask", q: { kind: "plain", q: "How many flip-flops to count 0 to 99 (100 states)?", a: 7, unit: "", exact: true, working: "2⁶ = 64 is too few, 2⁷ = 128 is enough: <b>7</b>." } },
      { t: "diagram", id: "chaser" },
      { t: "card", title: "Counting to N", html: `<p>A 4-bit counter counts 0 to 15. To make it count 0 to 9 (mod 10), detect 10 (1010) and reset it straight away. The 4017 from M9 does the same idea inside, with ten one-hot outputs.</p>`,
        q: { kind: "choice", q: "To reset a counter at 6 (0110), which outputs do you AND together?", options: ["Q0 and Q3", "Q1 and Q2", "Q0 and Q1"], answer: 1, why: "6 = 0110: Q2 and Q1 are the 1s. It's the first count where both are high, so AND them into the reset." } },
      { t: "card", title: "State machines", html: `<p>A <b>state machine</b> is a set of states, what each one does, and the rule for moving to the next. A UK traffic light: Red (30 s) → Red + Amber (2 s) → Green (25 s) → Amber (3 s) → back to Red.</p><p>In hardware the state is held in flip-flops. In firmware it's a variable and a <code>switch</code>, as in the coding track.</p>`,
        q: { kind: "calc", q: "How long is one full cycle of that traffic light?", a: 60, unit: "s", tol: 0.01, working: "30 + 2 + 25 + 3 = <b>60 s</b>." } },
      { t: "ask", q: { kind: "plain", q: "4 states. How many flip-flops to hold the state?", a: 2, unit: "", exact: true, working: "2² = 4, so <b>2</b>." } },
      { t: "card", title: "Design a 2-bit counter", html: `<p>Two flip-flops Q1 Q0 count 00 → 01 → 10 → 11 → 00. Work out what each one should be next, from where it is now. That's the next-state logic.</p>` },
      { t: "truth", title: "Next Q0", ins: ["Q1", "Q0"], label: "next Q0", f: (q1, q0) => 1 - q0, why: "Q0 just flips every time: next Q0 = Q0′." },
      { t: "truth", title: "Next Q1", ins: ["Q1", "Q0"], label: "next Q1", f: (q1, q0) => q1 ^ q0, why: "Q1 flips when Q0 is 1: next Q1 = Q1 ⊕ Q0. Two flip-flops, one NOT and one XOR make a synchronous counter." },
      { t: "card", title: "Fault finding: the button that counts twice", html: `<p>A push button clocks your counter, but one press sometimes adds 2 or 3.</p>`,
        q: { kind: "choice", q: "Why?", options: ["The counter is faulty", "Contact bounce: the button's metal bounces and makes several edges in a few milliseconds", "The supply is too high"], answer: 1, why: "Debounce it: an RC filter (M9) and a Schmitt-trigger input (74HC14), or ignore edges for 20 ms in firmware." } },
      { t: "practice", title: "Practice: counters" }
    ],
    gens: [
      () => { const f = M.pick([1e6, 4e6, 16e6, 32768]), n = M.pick([2, 4, 8, 10]); return { kind: "calc", q: `${eng(f, "Hz")} into a ${n}-stage counter. Output frequency?`, a: f / 2 ** n, unit: "Hz", tol: 0.01, working: `${f} ÷ 2^${n} = <b>${eng(f / 2 ** n, "Hz")}</b>.` }; },
      () => { const n = M.pick([5, 10, 12, 50, 100, 200, 1000]); const b = Math.ceil(Math.log2(n)); return { kind: "plain", q: `How many flip-flops to count ${n} states?`, a: b, unit: "", exact: true, working: `2^${b - 1} = ${2 ** (b - 1)} is too few, 2^${b} = ${2 ** b} is enough: <b>${b}</b>.` }; },
      () => { const t = [M.pick([20, 30, 40]), 2, M.pick([20, 25, 30]), 3]; return { kind: "calc", q: `Lights: red ${t[0]} s, red + amber ${t[1]} s, green ${t[2]} s, amber ${t[3]} s. Cycle time?`, a: t[0] + t[1] + t[2] + t[3], unit: "s", tol: 0.01, working: `<b>${t[0] + t[1] + t[2] + t[3]} s</b>.` }; },
      () => { const q1 = M.pick([0, 1]), q0 = M.pick([0, 1]); const n = ((q1 << 1) | q0) + 1 & 3; return { kind: "choice", q: `2-bit counter at Q1 Q0 = ${q1}${q0}. Next state?`, options: ["00", "01", "10", "11"], answer: n, why: `${(q1 << 1) | q0} + 1 = ${n} (wrapping at 4) = ${bin(n, 2)}.` }; },
      () => { const f = M.pick([2, 5, 10]); return { kind: "calc", q: `A 4017 (one-hot, mod 10) clocked at ${f} Hz. Time for one lap?`, a: 10 / f, unit: "s", tol: 0.01, working: `10 ÷ ${f} = <b>${r3(10 / f)} s</b>.` }; }
    ]
  };

  const l7 = {
    id: "l7", code: "L7", icon: "🗄️", title: "Memory and buses", after: "l6", tier: "deg1", logic: true,
    summary: "Address lines, how big a memory is, a ROM as a lookup table, and why only one chip may talk on a bus at a time.",
    diagrams: [],
    formulas: [
      { f: "locations = 2^(address lines)", says: "Each extra address line doubles the memory.", ex: "16 lines → 65,536" },
      { f: "size = locations × data width", says: "In bits; ÷ 8 for bytes.", ex: "2¹¹ × 8 bits = 2 KB" }
    ],
    steps: [
      { t: "card", title: "Addresses", html: `<p>A memory chip is a big table. The <b>address</b> lines choose a row; the <b>data</b> lines carry what's in it. n address lines choose between 2ⁿ rows.</p>`,
        q: { kind: "plain", q: "16 address lines. How many locations?", a: 65536, unit: "", exact: true, working: "2¹⁶ = <b>65,536</b> (64 K)." } },
      { t: "ask", q: { kind: "plain", q: "A 32 KB memory with 8-bit data. How many address lines?", a: 15, unit: "", exact: true, working: "32 × 1,024 = 32,768 = 2¹⁵, so <b>15</b>." } },
      { t: "ask", q: { kind: "plain", q: "📄 A 24LC256 EEPROM holds 256 kbit. How many bytes is that?", a: 32768, unit: "", exact: true, working: "256 × 1,024 ÷ 8 = <b>32,768</b> bytes (32 KB). The k in memory sizes is 1,024." } },
      { t: "card", title: "A ROM is a lookup table", html: `<p>Any truth table can be stored in a ROM: the inputs are the address, the outputs are the data. A 7-segment decoder is a 16-row ROM: digit in, segment pattern out.</p><p>Segments, from bit 0: a (top), b, c, d (bottom), e, f, g (middle).</p>` },
      { t: "bits", title: "Program the ROM: the digit 3", n: 7, ask: "Light segments a, b, c, d and g to draw a <b>3</b>.", target: 0x4F, why: "a + b + c + d + g = 1 + 2 + 4 + 8 + 64 = 79 = 0x4F. That's the byte a real 7-segment font table stores for 3." },
      { t: "card", title: "Buses and tri-state", html: `<p>Many chips share the same data wires: a <b>bus</b>. Each has a <b>tri-state</b> output: 0, 1, or disconnected. Only one may drive the bus at a time; the rest let go. The L8 CPU works this way.</p>`,
        q: { kind: "choice", q: "Two chips drive the bus at once, one high and one low. What happens?", options: ["The bus reads the average", "Bus contention: a short through both outputs, heat, wrong data and possibly damage", "The higher one wins safely"], answer: 1, why: "One output connects the bus to +, the other to −. The control logic must enable only one at a time." } },
      { t: "card", title: "Memory maps", html: `<p>A CPU's address space is split between chips. With 16 address lines: RAM at 0x0000 to 0x7FFF and ROM at 0x8000 to 0xFFFF. The top address bit (A15) chooses the chip.</p>`,
        q: { kind: "plain", q: "How many bytes from 0x0000 to 0x7FFF?", a: 32768, unit: "", exact: true, working: "0x7FFF = 32,767, plus address 0: <b>32,768</b>." } },
      { t: "ask", q: { kind: "plain", q: "I²C uses 7-bit addresses. How many possible addresses?", a: 128, unit: "", exact: true, working: "2⁷ = <b>128</b> (a few are reserved)." } },
      { t: "practice", title: "Practice: memory" }
    ],
    gens: [
      () => { const n = M.pick([8, 10, 12, 16, 20]); return { kind: "plain", q: `${n} address lines. How many locations?`, a: 2 ** n, unit: "", exact: true, working: `2^${n} = <b>${2 ** n}</b>.` }; },
      () => { const k = M.pick([1, 2, 4, 8, 16, 32, 64]); return { kind: "plain", q: `${k} KB of byte-wide memory. How many address lines?`, a: 10 + Math.log2(k), unit: "", exact: true, working: `${k} × 1,024 = 2^${10 + Math.log2(k)}: <b>${10 + Math.log2(k)}</b>.` }; },
      () => { const kb = M.pick([16, 32, 64, 128, 256, 512]); return { kind: "plain", q: `A ${kb} kbit EEPROM. How many bytes?`, a: kb * 128, unit: "", exact: true, working: `${kb} × 1,024 ÷ 8 = <b>${kb * 128}</b>.` }; },
      () => { const top = M.pick([0x0FFF, 0x1FFF, 0x3FFF, 0x7FFF, 0xFFFF]); return { kind: "plain", q: `How many bytes from 0x0000 to 0x${hex(top)}?`, a: top + 1, unit: "", exact: true, working: `0x${hex(top)} = ${top}; + 1 = <b>${top + 1}</b>.` }; },
      () => { const d = M.pick([[1, 6, "b, c"], [7, 7, "a, b, c"], [0, 63, "a to f"], [8, 127, "all seven"]]); return { kind: "plain", q: `7-segment ROM (bit 0 = a … bit 6 = g). The digit ${d[0]} lights ${d[2]}. What byte (decimal)?`, a: d[1], unit: "", exact: true, working: `<b>${d[1]}</b> (0x${hex(d[1])}).` }; }
    ]
  };

  const l8 = {
    id: "l8", code: "L8", icon: "🖥️", title: "A tiny 4-bit CPU", after: "l7", tier: "deg1", logic: true,
    summary: "Put it all together: a program counter, memory, a register, the adder and a decoder make a computer. Run programs by hand, then build it in Logisim Evolution.",
    diagrams: ["cpu"],
    formulas: [
      { f: "byte = opcode × 16 + address", says: "Top 4 bits say what to do, bottom 4 say where.", ex: "ADD 15 = 0010 1111 = 47" },
      { f: "fetch → decode → execute, PC + 1", says: "Every instruction, forever, until HLT.", ex: "LDA 14: read byte 14 into A" }
    ],
    steps: [
      { t: "diagram", id: "cpu" },
      { t: "card", title: "The instruction set", html: `<p>Each instruction is one byte. The top 4 bits are the <b>opcode</b>; the bottom 4 are an address (or a small number for LDI).</p>${OPTABLE}`,
        how: "A real CPU's datasheet has the same kind of table, just longer. The ESP32's has hundreds of instructions.",
        q: { kind: "plain", q: "What byte (in decimal) encodes ADD 15?", a: 0x2F, unit: "", exact: true, working: "ADD = 0010, 15 = 1111. 0010 1111 = 0x2F = <b>47</b>." } },
      { t: "ask", q: { kind: "choice", q: "Memory holds 0001 1110. What instruction is it?", options: ["LDA 14", "ADD 14", "STA 1", "JMP 14"], answer: 0, why: "0001 = LDA, 1110 = 14." } },
      { t: "cpu", title: "Program 1: add two numbers", prog: P_ADD(28, 14), html: `<p>Step through it one instruction at a time. Watch the program counter (highlighted row) and A.</p>`, why: "Fetch the byte at PC, decode the top 4 bits, do it, move PC on. Four instructions, and the CPU added 28 + 14." },
      { t: "ask", q: { kind: "plain", q: "What did Program 1 output?", a: 42, unit: "", exact: true, working: "28 + 14 = <b>42</b>." } },
      { t: "cpu", title: "Program 2: multiply by adding", prog: P_MUL(3, 4), html: `<p>No multiply instruction? Add 3 to a total 4 times. Address 13 is the total, 14 is the number, 15 counts down, and 12 holds the constant 1. <b>JZ</b> leaves the loop when the count hits 0.</p>`, why: "A loop, a counter and a conditional jump: every program you've written in C uses these, compiled down to instructions like these." },
      { t: "ask", q: { kind: "plain", q: "What did Program 2 output?", a: 12, unit: "", exact: true, working: "3 + 3 + 3 + 3 = <b>12</b>." } },
      { t: "ask", q: { kind: "plain", q: "Change address 15 to 6 (and address 14 to 5). What will it output?", a: 30, unit: "", exact: true, working: "5 added 6 times = <b>30</b>." } },
      { t: "card", title: "8 bits wrap round", html: `<p>A is 8 bits, so it holds 0 to 255. Go past and it wraps, and ADD sets the <b>carry flag</b> (L4's carry out). <b>JC</b> can test it.</p>`,
        q: { kind: "plain", q: "A holds 200 and you ADD a byte holding 100. What's in A?", a: 44, unit: "", exact: true, working: "300 − 256 = <b>44</b>, with carry set." } },
      { t: "cpu", title: "Program 3: count down", prog: P_DOWN(5), html: `<p>OUT inside a loop: watch the output list grow.</p>` },
      { t: "ask", q: { kind: "plain", q: "How many numbers did Program 3 output?", a: 6, unit: "", exact: true, working: "5, 4, 3, 2, 1, 0: <b>6</b>." } },
      { t: "card", title: "Build it in Logisim Evolution", html: `<ol><li><b>Program counter:</b> a 4-bit Counter component, clocked.</li><li><b>Memory:</b> a RAM with 4-bit address and 8-bit data. Type the program in with the poke tool.</li><li><b>Instruction register:</b> an 8-bit Register. Split its output: top 4 bits to the control, bottom 4 to the address.</li><li><b>A register</b> and an <b>ALU:</b> an 8-bit Adder from L4. For SUB, put the operand through a NOT and set carry in to 1 (two's complement).</li><li><b>Control:</b> a small ROM (L7) whose address is the opcode plus a 2-bit step counter (L6), and whose data bits are the load and enable signals. Each instruction takes fetch, decode and execute steps.</li><li><b>Bus:</b> use Controlled Buffers so only one block drives it (L7).</li><li><b>OUT:</b> a register feeding a hex display.</li></ol><p><b>Done when:</b> Program 1 runs from address 0 and the display shows 2A (42 in hex), then Program 2 shows 0C.</p>`,
        how: "Build and test one block at a time: get the PC counting through memory first, then load A, then add. When it misbehaves, single-step the clock and compare with the stepper above." },
      { t: "practice", title: "Practice: the CPU" }
    ],
    gens: [
      () => { const a = 1 + Math.floor(Math.random() * 120), b = 1 + Math.floor(Math.random() * 120); return { kind: "plain", q: `Program 1 with ${a} at address 14 and ${b} at 15. Output?`, a: cpuRun(P_ADD(a, b)).out[0], unit: "", exact: true, working: `${a} + ${b} = <b>${a + b}</b>.` }; },
      () => { const x = 2 + Math.floor(Math.random() * 8), n = 2 + Math.floor(Math.random() * 6); return { kind: "plain", q: `Program 2 (multiply by adding) with ${x} at address 14 and ${n} at 15. Output?`, a: cpuRun(P_MUL(x, n)).out[0], unit: "", exact: true, working: `${x} added ${n} times = <b>${x * n}</b>.` }; },
      () => { const ops = ["LDA", "ADD", "SUB", "STA", "JMP", "JZ"], o = M.pick(ops), a = Math.floor(Math.random() * 16); const code = { LDA: 1, ADD: 2, SUB: 3, STA: 4, JMP: 6, JZ: 8 }[o]; return { kind: "plain", q: `What byte (decimal) encodes ${o} ${a}?`, a: code * 16 + a, unit: "", exact: true, working: `${bin(code, 4)} ${bin(a, 4)} = ${code} × 16 + ${a} = <b>${code * 16 + a}</b>.` }; },
      () => { const a = 150 + Math.floor(Math.random() * 100), b = 120 + Math.floor(Math.random() * 100); return { kind: "plain", q: `A holds ${a}; ADD a byte holding ${b}. What's in A (8 bits)?`, a: (a + b) & 255, unit: "", exact: true, working: `${a + b} − 256 = <b>${(a + b) & 255}</b>, carry set.` }; },
      () => { const n = 2 + Math.floor(Math.random() * 9); return { kind: "plain", q: `Program 3 (count down) starting from ${n}. How many numbers does it output?`, a: cpuRun(P_DOWN(n)).out.length, unit: "", exact: true, working: `${n} down to 0: <b>${n + 1}</b>.` }; },
      () => { const o = M.pick([["0010", "ADD"], ["0100", "STA"], ["1000", "JZ"], ["0001", "LDA"], ["0110", "JMP"]]); return { kind: "choice", q: `Which instruction has opcode ${o[0]}?`, options: ["LDA", "ADD", "STA", "JMP", "JZ"].filter((x, i, arr) => arr.indexOf(x) === i), answer: ["LDA", "ADD", "STA", "JMP", "JZ"].indexOf(o[1]), why: `${o[0]} = ${o[1]}.` }; }
    ]
  };

  const MODULES = [m0, m1, m2, torch, m3, m4, m5, m6, m7, m8, m9, m10, m11, m12, m13, l1, l2, l3, l4, l5, l6, l7, l8];
  // Anything still to come, shown locked so the whole track is visible.
  const COMING = [
  ];
  return { MODULES, COMING, byId: Object.fromEntries(MODULES.map((m) => [m.id, m])), DS, IV, SRC, LEDS };
})();
