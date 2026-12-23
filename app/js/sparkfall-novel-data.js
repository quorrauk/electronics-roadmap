// Sparkfall, the novel: Part I, "Lights Out". Four chapters of prose with the work set
// between the scenes. Each chapter has a shape (build, investigation, breather or
// twist, boss gauntlet) and only the blocks its story needs.
//
// Block kinds:
//   scene    prose (paragraphs split on blank lines)
//   idea     a guide lesson's idea card and questions (shared progress with the guide)
//   concept  a short idea card written for this chapter
//   estimate a gut-feel number before any sums (never marked wrong)
//   maths    typed sums with fresh random numbers; OHMI shows a worked version with
//            different numbers after 3 tries, then Patch's note gives the answer
//   bench    design on the blank Bench (the same Bench as the missions; hints are free)
//   real     rebuild in real software and type the readings
//   predict  say what code will print before running it (never punished)
//   wokwi    write the sketch in Wokwi and paste its Serial output (forgiving check)
//   bug      tap the broken line in someone else's code
// Nothing here decides pass or fail with AI: plain code checks the numbers.
EB.SFN = (function () {
  const M = () => EB.M;
  const W = (a, b) => ({ t: "wire", a, b });
  const fI = (a) => EB.Sim.fmtI(a);
  const cur = (res, i) => Math.abs(res.cur[i] || 0);
  const parts = (d, t) => d.comps.map((c, i) => [c, i]).filter(([c]) => c.t === t);
  const lampPct = (d) => parts(d, "lamp").map(([c, i]) => { const I = cur(d.res, i); return c.blown ? 0 : (I * I * EB.Sim.lampR(c)) / (c.p || 0.5); });
  const batI = (d) => parts(d, "bat").reduce((s, [, i]) => s + cur(d.res, i), 0);
  const anyBlown = (d) => d.comps.some((c) => c.blown);
  const row = (label, value, ok, need) => ({ label, value, ok: !!ok, need });
  const mA = (a) => +(Math.abs(a) * 1000).toFixed(1);
  const r2 = (x) => Math.round(x * 100) / 100;
  // A simple loop on the Bench: battery on the left, a top run, one part on the right.
  const ring = (v, top, part) => [{ t: "bat", a: [1, 2], b: [1, 3], v }, W([1, 2], [1, 1]), ...top, W([3, 1], [4, 1]), W([4, 1], [4, 2]), part, W([4, 3], [4, 4]), W([4, 4], [1, 4]), W([1, 4], [1, 3])];

  // ---------- Telemetry: reading pasted Serial output ----------
  // Forgiving on purpose: Wokwi timestamps, extra spaces, blank lines, capital letters
  // and lines the sketch prints in between are all ignored.
  function lines(text) {
    return String(text || "").split(/\r?\n/)
      .map((l) => l.replace(/^\s*\[?\s*\d{1,2}:\d{2}:\d{2}(?:[.,]\d+)?\s*\]?\s*(?:->|>|:)?\s*/, ""))
      .map((l) => l.replace(/\s+/g, " ").trim().toLowerCase())
      .filter(Boolean);
  }
  // Chapter 4: "Hello, chip!" exactly once, then BLINK <millis> once a second.
  function checkFirstWords(text) {
    const L = lines(text);
    if (!L.length) return [false, "Paste the lines from Wokwi's Serial Monitor: start the simulation, wait about five seconds, then copy what it printed."];
    const hello = L.filter((l) => /^hello,? ?chip[!.]*$/.test(l)).length;
    const blinks = L.map((l) => l.match(/^blink\W*(\d+)/)).filter(Boolean).map((m) => +m[1]);
    if (hello === 0) return [false, "I can't find the greeting. The first TODO prints Hello, chip! once, in setup()."];
    if (hello > 1) return [false, `The greeting appears ${hello} times. Something that should happen once is in loop(). Which function runs again and again?`];
    if (blinks.length < 4) return [false, `I found ${blinks.length} BLINK line${blinks.length === 1 ? "" : "s"}. Let it run for at least five seconds, so there are four or more, then paste again.`];
    const gaps = blinks.slice(1).map((b, i) => b - blinks[i]);
    const bad = gaps.find((g) => Math.abs(g - 1000) > 60);
    if (bad != null) return [false, `One blink came ${bad} ms after the one before. The driver needs one blink a second: 1000 ms from one BLINK to the next, give or take 60. Add up your two delay() calls.`];
    const avg = Math.round(gaps.reduce((s, g) => s + g, 0) / gaps.length);
    return [true, `Hello, chip! once, then ${blinks.length} blinks about ${avg} ms apart. The board is alive and talking.`];
  }

  // ---------- Bench checks ----------
  const onOff = (V) => [V((c) => { if (c.t === "sw") c.on = true; }), V((c) => { if (c.t === "sw") c.on = false; })];
  // The status band: each switch on its own must light exactly one colour.
  function bandRuns(d, V) {
    const sws = parts(d, "sw").map(([, i]) => i);
    return sws.map((k) => {
      const r = V((c, j) => { if (c.t === "sw") c.on = j === k; });
      const lit = parts(r, "led").filter(([c, i]) => !c.blown && cur(r.res, i) > 0.001).map(([c, i]) => [c.col, cur(r.res, i)]);
      return { r, lit };
    });
  }

  const BENCH = {
    "n1-core": { cols: 6, rows: 7, tools: ["wire", "bat", "lamp", "sw"], bats: [1.5, 3, 9], lamps: [3],
      goal: "Wake OHMI's core: its 3 V lamp must sit at working power when the switch is on, and the loop must be fully dead when it's off. There are three batteries in the box.",
      spec: ["Switch on: core lamp between 80% and 115% of rated power", "Switch off: no current at all", "Nothing burnt out"],
      hints: ["The label on the lamp says 3 V. Which battery matches it?", "Current only flows round a complete loop. A switch is a gap you can close, so it has to sit in that loop, not beside the lamp.", "Battery +, switch, lamp, back to battery −. Predict with I = V ÷ R, where R = V² ÷ P for the lamp."],
      stuck: "<p><b>OHMI, a worked version with different numbers.</b> Say the lamp were 6 V, 1 W. Its resistance is R = V² ÷ P = 36 ÷ 1 = <b>36 Ω</b>. On a 6 V battery, I = 6 ÷ 36 = <b>0.167 A = 167 mA</b>, which is 100% of its power. On 12 V it would get (12² ÷ 36) = 4 W, 400%: gone. Now do the same with the real lamp: 3 V, 0.5 W.</p>",
      patch: () => ring(3, [{ t: "sw", a: [1, 1], b: [2, 1], on: true }, W([2, 1], [3, 1])], { t: "lamp", a: [4, 2], b: [4, 3], v: 3, p: 0.5 }),
      predict: { label: "Lamp current with the switch on", u: "mA", get: (d, V) => { const on = onOff(V)[0], l = parts(on, "lamp")[0]; return l ? mA(cur(on.res, l[1])) : 0; } },
      check(d, V) {
        const [on, off] = onOff(V), pOn = Math.round((lampPct(on)[0] || 0) * 100), iOff = batI(off);
        return [row("Switch fitted", parts(d, "sw").length ? "yes" : "no", parts(d, "sw").length > 0, "yes"),
          row("Core lamp, switch on", pOn + "% power", pOn >= 80 && pOn <= 115, "80–115%"),
          row("Current, switch off", fI(iOff), iOff < 1e-4, "0 mA"),
          row("Burnt parts", anyBlown(on) ? "yes" : "none", !anyBlown(on), "none")];
      } },
    "n2-torch": { cols: 6, rows: 7, tools: ["wire", "bat", "res", "led"], bats: [4.5], leds: ["white"],
      goal: "Build the wrist torch: one white LED on the 4.5 V pack (three AA cells). Bright enough to read a street sign at ten metres, without cooking the LED or the resistor.",
      spec: ["LED current between 14 mA and 20 mA", "Resistor under 125 mW (half its ¼ W rating)", "Nothing burnt out"],
      hints: ["The resistor takes whatever voltage the LED doesn't. The white LED uses about 3.0 V, so the resistor gets 4.5 − 3.0.", "R = (4.5 − 3.0) ÷ I. Work it out for 17 mA, in the middle of the window, then pick a real E12 value.", "The LED has about 12 Ω of its own inside, so the real current is (4.5 − 3.0) ÷ (R + 12). Check both ends of the window."],
      stuck: "<p><b>OHMI, a worked version with different numbers.</b> A red LED (1.9 V) on a 5 V supply, aiming for 10 mA. The resistor gets 5 − 1.9 = 3.1 V. R = 3.1 ÷ 0.010 = <b>310 Ω</b>. The E12 values either side are 270 Ω and 330 Ω. With the LED's own 12 Ω: 3.1 ÷ (330 + 12) = 9.1 mA, and 3.1 ÷ (270 + 12) = 11.0 mA. Pick whichever lands inside the window. Now do yours: 4.5 V, a white LED, 14 to 20 mA.</p>",
      patch: () => ring(4.5, [{ t: "res", a: [1, 1], b: [2, 1], v: 82, w: 0.25 }, W([2, 1], [3, 1])], { t: "led", a: [4, 2], b: [4, 3], col: "white" }),
      predict: { label: "LED current", u: "mA", get: (d) => { const l = parts(d, "led")[0]; return l ? mA(cur(d.res, l[1])) : 0; } },
      check(d) {
        const L = parts(d, "led")[0], I = L && !L[0].blown ? cur(d.res, L[1]) : 0, r = parts(d, "res")[0], P = r ? cur(d.res, r[1]) ** 2 * r[0].v : 0;
        return [row("LED current", fI(I), I >= 0.014 && I <= 0.020, "14–20 mA"),
          row("Resistor power", r ? (P * 1000).toFixed(0) + " mW" : "no resistor", r && P <= 0.125, "≤ 125 mW"),
          row("Burnt parts", anyBlown(d) ? "yes" : "none", !anyBlown(d), "none")];
      } },
    "n3-band": { cols: 6, rows: 7, tools: ["wire", "bat", "res", "led", "sw"], bats: [3], leds: ["green", "yellow", "red"],
      goal: "Build Mags's status band: green, yellow and red lights, each on its own switch, from a 3 V pack that holds 80 mAh. It must last a 12-hour shift with one light on.",
      spec: ["Each switch on its own lights exactly one colour", "Green, yellow and red all present", "Each light between 4 mA and 6.6 mA (bright enough indoors, lasts 12 h on 80 mAh)", "All switches off: no current", "Nothing burnt out"],
      hints: ["Three LEDs, three switches. Give each colour its own branch from the battery: switch, resistor, LED.", "The runtime sets the top of the window: 80 mAh ÷ 12 h = 6.67 mA. Visibility sets the bottom: 4 mA.", "Each colour has its own forward voltage: red 1.9 V, yellow 2.0 V, green 2.1 V. Work out R = (3 − Vf) ÷ I for each, then check with the LED's 12 Ω added."],
      stuck: "<p><b>OHMI, a worked version with different numbers.</b> A blue LED (3.0 V) on a 5 V pack holding 120 mAh, which must last 20 hours. The top of the window is 120 ÷ 20 = <b>6 mA</b>. The resistor gets 5 − 3 = 2 V. For 5 mA, R = 2 ÷ 0.005 = 400 Ω; the nearest E12 values are 390 Ω and 470 Ω. With the 12 Ω inside the LED, 390 Ω gives 2 ÷ 402 = 4.98 mA. One branch done. Now do yours, one colour at a time, on 3 V.</p>",
      patch: () => {
        const c = [{ t: "bat", a: [0, 1], b: [0, 2], v: 3 }, W([0, 1], [1, 1]), W([1, 1], [2, 1]), W([2, 1], [3, 1])];
        ["green", "yellow", "red"].forEach((col, k) => { const x = k + 1; c.push({ t: "sw", a: [x, 1], b: [x, 2], on: false }, { t: "res", a: [x, 2], b: [x, 3], v: 180, w: 0.25 }, { t: "led", a: [x, 3], b: [x, 4], col }, W([x, 4], [x - 1, 4])); });
        c.push(W([0, 4], [0, 3]), W([0, 3], [0, 2]));
        return c;
      },
      predict: { label: "Green light's current with only its switch on", u: "mA", get: (d, V) => { const g = bandRuns(d, V).find((x) => x.lit.length === 1 && x.lit[0][0] === "green"); return g ? mA(g.lit[0][1]) : 0; } },
      check(d, V) {
        const runs = bandRuns(d, V), off = onOff(V)[1], iOff = batI(off);
        const single = runs.length > 0 && runs.every((x) => x.lit.length === 1);
        const cols = runs.filter((x) => x.lit.length === 1).map((x) => x.lit[0][0]);
        const all = ["green", "yellow", "red"].every((k) => cols.includes(k));
        const I = runs.filter((x) => x.lit.length === 1).map((x) => x.lit[0][1]);
        const lo = I.length ? Math.min(...I) : 0, hi = I.length ? Math.max(...I) : 0;
        const burnt = anyBlown(d) || runs.some((x) => anyBlown(x.r));
        return [row("One switch, one colour", runs.length ? (single ? "yes" : "a switch lights " + (runs.find((x) => x.lit.length !== 1).lit.length || "no") + " lights") : "no switches", single, "each switch: one light"),
          row("Colours", cols.length ? [...new Set(cols)].join(", ") : "none", all, "green, yellow, red"),
          row("Light currents", I.length ? `${(lo * 1000).toFixed(1)} to ${(hi * 1000).toFixed(1)} mA` : "–", I.length && lo >= 0.004 && hi <= 0.00667, "4–6.6 mA each"),
          row("All switches off", fI(iOff), iOff < 1e-4, "0 mA"),
          row("Burnt parts", burnt ? "yes" : "none", !burnt, "none")];
      } }
  };
  Object.entries(BENCH).forEach(([id, b]) => { b.id = id; });

  // ---------- Maths generators ----------
  // Each returns { q, a, u, tol, noPrefix, work }. Numbers change every time.
  const G = {
    units() {
      const { pick, int } = M();
      return pick([
        () => { const x = int(110, 240); return { q: `OHMI's core label says it draws <b>${x} mA</b>. Your meter shows amps, not milliamps. What will it read?`, a: x / 1000, u: "A", noPrefix: true, work: `Milli means one thousandth. ${x} mA ÷ 1000 = <b>${x / 1000} A</b>. Going via the base unit (amps) is the safe habit.` }; },
        () => { const k = pick([1.2, 2.2, 3.3, 4.7, 6.8, 10, 22, 47]); return { q: `A resistor in the skip is marked <b>${k} kΩ</b>. How many ohms is that?`, a: k * 1000, u: "Ω", noPrefix: true, work: `Kilo means a thousand. ${k} × 1000 = <b>${r2(k * 1000)} Ω</b>.` }; },
        () => { const v = pick([0.25, 0.35, 0.6, 0.85, 1.2]); return { q: `The street lamp's sensor wire carries <b>${v} V</b>. The meter is on its millivolt range. What does it read?`, a: v * 1000, u: "mV", noPrefix: true, work: `One volt is 1000 millivolts. ${v} × 1000 = <b>${r2(v * 1000)} mV</b>.` }; },
        () => { const a = pick([0.004, 0.012, 0.025, 0.08, 0.15]); return { q: `OHMI's standby draw is <b>${a} A</b>. In milliamps?`, a: a * 1000, u: "mA", noPrefix: true, work: `${a} A × 1000 = <b>${r2(a * 1000)} mA</b>.` }; }
      ])();
    },
    vfResistor() {
      const { pick, int } = M();
      const vf = pick([2.92, 2.96, 3.0, 3.04, 3.08]), vs = pick([4.5, 5]), i = int(12, 18);
      const R = (vs - vf) / (i / 1000);
      return { q: `The meter on diode mode reads <b>${vf} V</b> across a white LED. The supply is <b>${vs} V</b>, and you want <b>${i} mA</b>. What resistor value does that need, before rounding to a real part?`, a: R, u: "Ω", tol: 0.03,
        work: `The resistor takes what the LED doesn't: ${vs} − ${vf} = ${r2(vs - vf)} V. Convert to amps: ${i} mA = ${i / 1000} A. R = V ÷ I = ${r2(vs - vf)} ÷ ${i / 1000} = <b>${R.toFixed(0)} Ω</b>.` };
    },
    e12Pick() {
      const { pick } = M();
      const R = pick([71, 88, 105, 128, 150, 205, 236, 310, 390, 455]);
      const up = M().e12up(R);
      return { q: `Your sum says <b>${R} Ω</b>. Real resistors come in E12 values (10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 and those times 10, 100…). Which is the <b>next value up</b>, so the current comes out a little under your target rather than over?`, a: up, u: "Ω", tol: 0.001,
        work: `List the E12 values around ${R}: … ${M().E12.map((x) => x * (R >= 100 ? 10 : 1)).join(", ")} … The first one at or above ${R} is <b>${up} Ω</b>. A bigger resistor means a little less current, which is the safe side.` };
    },
    power() {
      const { pick, int } = M();
      const R = pick([10, 22, 33, 47, 68]), I = int(60, 140);
      const P = (I / 1000) ** 2 * R * 1000;
      return { q: `The resistor that scorched OHMI's supply board is <b>${R} Ω</b>, and <b>${I} mA</b> was flowing through it. How much power was it turning into heat?`, a: P, u: "mW", tol: 0.03, noPrefix: true,
        work: `P = I² × R. In amps: ${I} mA = ${I / 1000} A. P = ${I / 1000}² × ${R} = ${((I / 1000) ** 2).toFixed(5)} × ${R} = ${(P / 1000).toFixed(4)} W = <b>${P.toFixed(0)} mW</b>.` };
    },
    rating() {
      const { pick } = M();
      const p = pick([90, 140, 180, 230, 310, 420, 560, 700]);
      const RAT = [0.25, 0.5, 1, 2], need = p * 2 / 1000, a = RAT.find((r) => r >= need);
      return { q: `A resistor will turn <b>${p} mW</b> into heat. Engineers keep a resistor under half its rating. The box has ¼ W, ½ W, 1 W and 2 W. Which is the smallest rating that's safe? Type it in watts.`, a, u: "W", tol: 0.001, noPrefix: true,
        work: `Double the heat for margin: ${p} × 2 = ${p * 2} mW = ${need} W. The smallest rating at or above that is <b>${a} W</b>.` };
    },
    fuse() {
      const { pick, int } = M();
      const n = int(70, 380), F = [100, 160, 250, 500, 1000, 2000], need = n * 1.25, a = F.find((f) => f >= need);
      return { q: `In normal use OHMI's supply draws <b>${n} mA</b>. The fuse box has 100, 160, 250, 500, 1000 and 2000 mA fuses. Use the smallest one at least 1.25 times the normal current. Which, in mA?`, a, u: "mA", tol: 0.001, noPrefix: true,
        work: `1.25 × ${n} = ${need.toFixed(0)} mA. The smallest fuse at or above that is <b>${a} mA</b>. Too small and it blows in normal use; too big and it won't save anything.` };
    },
    pinResistor() {
      const { pick, int } = M();
      const vf = pick([1.9, 2.0, 2.1]), col = { 1.9: "red", 2.0: "yellow", 2.1: "green" }[vf], i = int(10, 16);
      const R = (5 - vf) / (i / 1000);
      return { q: `The tram board's pin gives <b>5 V</b>. A ${col} LED drops <b>${vf} V</b>. You want <b>${i} mA</b>. What resistor, before rounding?`, a: R, u: "Ω", tol: 0.03,
        work: `5 − ${vf} = ${r2(5 - vf)} V across the resistor. R = ${r2(5 - vf)} ÷ ${i / 1000} = <b>${R.toFixed(0)} Ω</b>. Then round up to the next E12 value.` };
    },
    dezResistor() {
      const { pick } = M();
      const R = pick([220, 270, 330]), I = (5 - 1.9) / (R + 12);
      return { q: `Dez, over the radio: "If I put a <b>${R} Ω</b> in the socket with a red LED off the 5 V pin, how much current does the light get?" (Red LED 1.9 V, about 12 Ω inside.)`, a: I * 1000, u: "mA", tol: 0.05, noPrefix: true,
        work: `5 − 1.9 = 3.1 V for the resistor and the LED's own 12 Ω. I = 3.1 ÷ (${R} + 12) = <b>${(I * 1000).toFixed(1)} mA</b>.` };
    },
    dezSetup() {
      return { q: `Dez: "The board's been running for an hour. How many times has <b>setup()</b> run?"`, a: 1, u: "times", tol: 0, abs: 0,
        work: `setup() runs <b>once</b>, at power-up. Everything after that is loop().` };
    },
    dezLoop() {
      const { pick } = M();
      const d = pick([100, 200, 250, 500]), t = pick([2, 3, 4]), n = (t * 1000) / d;
      return { q: `Dez: "Say loop() prints one line and then waits <b>delay(${d})</b>. About how many lines in <b>${t} seconds</b>?"`, a: n, u: "lines", tol: 0, abs: 1,
        work: `Each pass of loop() takes about ${d} ms. ${t} s = ${t * 1000} ms. ${t * 1000} ÷ ${d} = <b>${n}</b> lines (give or take one at the edges).` };
    }
  };

  // ---------- Code ----------
  const STARTER4 = [
    "// Harbour Street, board 22. Pin 13 -> resistor -> LED -> GND.",
    "const int LED_PIN = 13;",
    "",
    "void setup() {",
    "  Serial.begin(9600);",
    "  pinMode(LED_PIN, OUTPUT);",
    "  // TODO 1: print Hello, chip! once.",
    "}",
    "",
    "void loop() {",
    "  digitalWrite(LED_PIN, HIGH);",
    "  Serial.print(\"BLINK \");",
    "  Serial.println(millis());",
    "  // TODO 2: wait, switch the LED off, and wait again,",
    "  //         so there's one blink every second.",
    "}"
  ].join("\n");
  const SOLVED4 = STARTER4.replace("  // TODO 1: print Hello, chip! once.", "  Serial.println(\"Hello, chip!\");")
    .replace("  // TODO 2: wait, switch the LED off, and wait again,\n  //         so there's one blink every second.", "  delay(500);\n  digitalWrite(LED_PIN, LOW);\n  delay(500);");
  const EIGHTH = [
    "const int LED_PIN = 13;",
    "",
    "void setup() {",
    "  pinMode(LED_PIN, OUTPUT);",
    "}",
    "",
    "void loop() {",
    "  digitalWrite(LED_PIN, HIGH);",
    "  delay(500);",
    "  digitalWrite(LED_PIN, HIGH);",
    "  delay(500);",
    "}"
  ];

  // ---------- The chapters ----------
  // Each part's file (sfn-p1.js, sfn-p2.js, ...) adds its chapters with add().
  const CH = [], byN = {}, JOBS = {};
  const PARTS = [
    { n: 1, name: "Lights Out", chapters: [1, 2, 3, 4], blurb: "A Quiet Night on the east side. A dead AI core in a skip, a shelter for Strays, and a chip's first words." },
    { n: 2, name: "Strays", chapters: [5, 6, 7, 8], blurb: "The Lanterns find Juno before the Wardens do." },
    { n: 3, name: "Hounds", chapters: [9, 10, 11, 12], blurb: "The hunt turns professional." },
    { n: 4, name: "Locks", chapters: [13, 14, 15, 16], blurb: "Logic, interlocks, and what OHMI really is." },
    { n: 5, name: "The Hound", chapters: [17, 18, 19, 20], blurb: "Someone comes back wrong." },
    { n: 6, name: "The Archive", chapters: [21, 22, 23, 24], blurb: "Datasheets, dead drops and the truth about Patch." },
    { n: 7, name: "Skyline", chapters: [25, 26, 27, 28], blurb: "Wireless, collars, and the fall." },
    { n: 8, name: "Zero Hour", chapters: [29, 30, 31, 32, 33], blurb: "Everything you've learned, at once." }
  ];
  function add(chapters, jobs) {
    for (const c of chapters) { const k = CH.findIndex((x) => x.n === c.n); if (k >= 0) CH[k] = c; else CH.push(c); byN[c.n] = c; }
    CH.sort((a, b) => a.n - b.n);
    Object.assign(JOBS, jobs || {});
  }
  // Deeper prose without moving any block: saved progress counts blocks by position, so
  // extra writing is added inside existing scenes, before or after their text.
  // deepen({ 5: { "Scene title": { pre: "…", post: "…" } } })
  function deepen(map) {
    for (const [n, scenes] of Object.entries(map)) {
      const c = byN[n]; if (!c) throw new Error("deepen: no chapter " + n);
      for (const [title, d] of Object.entries(scenes)) {
        const [t, w] = title.split(" @ ");   // "Title @ when" picks one of two same-named scenes
        const hits = c.blocks.filter((b) => b.k === "scene" && b.title === t && (w == null || b.when === w));
        if (!hits.length) throw new Error(`deepen: chapter ${n} has no scene "${title}"`);
        for (const b of hits) b.text = (d.pre ? d.pre.trim() + "\n\n" : "") + b.text + (d.post ? "\n\n" + d.post.trim() : "");
      }
    }
  }

  const CAST = {
    mags: { name: "Mags", bg: "#4b3b2a", fg: "#f0d9a8", mark: "radio" },
    dez: { name: "Dez (radio)", bg: "#23402f", fg: "#b6f0c6", mark: "radio" },
    latch: { name: "Latch (in code)", bg: "#101418", fg: "#7dff9b", mark: "chip" },
    patch: { name: "Patch's note", bg: "#2d2d2d", fg: "#ffd479", mark: "chip" },
    lodestar: { name: "Lodestar (Orrin Hale)", bg: "#4a0f14", fg: "#ff8a8a", mark: "visor" },
    rook: { name: "Rook", bg: "#3a1838", fg: "#ffb3e6", mark: "chip" },
    atlas: { name: "Atlas (Dr Kell)", bg: "#2f3a52", fg: "#c9d6ff", mark: "chip" },
    spectra: { name: "Spectra", bg: "#183a3a", fg: "#9ff2f2", mark: "radio" },
    anvil: { name: "Anvil", bg: "#3a3a3a", fg: "#e0e0e0", mark: "chip" },
    vesper: { name: "Vesper", bg: "#0d0d18", fg: "#9a9ad0", mark: "null" },
    relay: { name: "Relay", bg: "#1d2f4a", fg: "#9fd0ff", mark: "radio" },
    brandt: { name: "Sgt Brandt", bg: "#2b2f36", fg: "#d0d6de", mark: "radio" },
    wren: { name: "Wren", bg: "#2d2d2d", fg: "#ffd479", mark: "chip" },
    vik: { name: "Vik", bg: "#33302a", fg: "#e6dcc8", mark: "radio" }
  };
  const SHAPES = { build: "🔧 Build chapter", investigation: "🔍 Investigation", breather: "🌙 Breather", gauntlet: "⚔️ Gauntlet", run: "🏃 Run", twist: "🌀 Twist" };

  return { CH, byN, JOBS, PARTS, add, deepen, BENCH, G, CAST, SHAPES, lines, checkFirstWords, STARTER4, SOLVED4, EIGHTH };
})();
