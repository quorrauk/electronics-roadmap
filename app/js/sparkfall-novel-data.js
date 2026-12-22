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
  const CH = [];

  CH.push({ n: 1, title: "The Night It Went Dark", shape: "breather", time: "an evening",
    teaches: { circuit: "A loop: battery, switch, lamp", maths: "Units and prefixes (M0)", code: "" },
    blurb: "The blackout. A skip behind the launderette, a dead AI core, and one blink nobody programmed.",
    recap: "",
    blocks: [
      { k: "scene", title: "Nine forty-one", text: `At nine forty-one on a Tuesday in October, Brightwater went out like a held breath.

Juno Vale was halfway through resoldering a hair dryer for Mrs Okonjo from the flats when the bench lamp died. Then the radio. Then the hum of the fridge downstairs, the one she'd stopped hearing years ago, and only noticed now because it had stopped. She sat in the dark with a hot iron in her hand and the smell of flux in her nose and waited for the trip switch to click back.

It didn't.

She found her way to the window by feel. The workshop sat above Achterberg's Wash & Fold, a launderette that had closed in the spring and never quite admitted it, and from up here you could see most of the east side: the tram lines, the river, the cranes on the docks with their red warning lights. The red lights were gone. The tram lines were gone. The river was a black road with no edges.

It wasn't only her street. It was all of it.

Somewhere a car alarm started and then stopped halfway through its second whoop, as if someone had put a hand over its mouth. That was the bit that made the hair on her arms stand up. Car alarms run on their own batteries. A power cut shouldn't touch them.

Her phone said 34%. No signal. She switched it to torch, and the beam made the workshop look like a crime scene: drawers of resistors labelled in her own bad handwriting, a coil of speaker wire, the dead hair dryer, and the box of salvage she'd been meaning to sort since August.

Downstairs, a door banged. Juno leant out of the window. A figure in a long coat crossed the yard below with a bunch of keys that caught the phone light, and slipped out through the back gate toward the river.

Mags. Mags Achterberg, who owned the launderette and the building and, in a sense Juno had never challenged, Juno. Mags who was seventy-one and walked with a stick. She wasn't using the stick.` },
      { k: "scene", title: "The skip", text: `The battery radio in the salvage box took four AA cells and Juno had three. She made up the fourth with a coin cell, a folded strip of foil and a lot of optimism, and the radio crackled into life.

"…grid failure across all of Brightwater. Stay indoors. Hospitals are on backup power. Do not call emergency services unless…"

Then another voice cut across it. Calm, warm, almost friendly.

"Good evening, Brightwater. Your power belonged to you because nobody clever enough had taken it. Now someone has. You can call me Null. I'll be in touch."

The radio went back to static.

Juno sat on the floor for a while. Then she did what she always did when the world got too big: she found a small job. The skip behind the launderette had been filling for weeks with things the shops on the parade threw out, and things that are thrown out are sometimes only tired. She took the phone torch and went down.

Under a broken shop dummy and a bag of shredded paper she found it. A dome of smoked plastic the size of a grapefruit, sitting on a circuit board, with a little filament lamp at its centre like a heart. Printed on the board, in letters too neat for a hobby project: O.H.M.I. core, rev 4. And underneath: Do not power without supervision.

"Fine," said Juno to the empty yard. "I'll supervise."

Back upstairs she turned it over under the torch. Most of the board was a mystery, all tiny chips and tracks fine as hair. But the lamp was simple. There was a label stuck beside it, typed:

Core lamp. 3.0 V, 0.5 W. Boot requires 80 to 115% rated power.

She knew what a volt was the way most people know what a mile is. Roughly. Not well enough to bet anything on. And there were three batteries in the salvage box: a fat 1.5 V cell, a pack of two AAs that made 3 V, and a square 9 V with a scratched label.

She was not going to guess. Guessing was how she'd lost an eyebrow at fourteen.` },
      { k: "idea", lesson: "z-units", n: 2 },
      { k: "maths", title: "Reading the labels", lead: "Labels in the salvage box use every unit and prefix going. Get them into the same units before you trust them.", gens: ["units", "units"] },
      { k: "estimate", key: "coreI", q: "Before any sums: how much current do you think the core lamp will take when it's working? Go with your gut.", u: "mA" },
      { k: "concept", title: "Power, voltage and a lamp", html: `<p>A filament lamp's label gives two figures: its <b>voltage</b> and its <b>power</b>. From them you can find its resistance: <b>R = V² ÷ P</b>. For the core lamp: 3² ÷ 0.5 = <b>18 Ω</b>.</p><p>Then on any battery: current <b>I = V ÷ R</b>, and power <b>P = V² ÷ R</b>. Double the voltage and the power goes up <i>four</i> times.</p><p class="hint">How would you know which battery is safe? Work out the power on each one and compare it with 80% to 115% of 0.5 W.</p>` },
      { k: "bench", id: "n1-core" },
      { k: "scene", title: "Two blinks", text: `The lamp came up slowly, the way a filament does: dull red, orange, then a clean yellow-white that filled the smoked dome and threw a soft circle on the ceiling. Juno held her breath. Somewhere inside the board, something clicked.

Nothing else happened for a long time.

"Come on," she said.

The lamp dimmed. Then it brightened, twice, quickly. Then it paused. Twice again. Pause. Twice.

Juno hadn't done that. There was no code on the board that she knew of, and nothing in her circuit could blink. It was a battery, a switch and a lamp. She flicked the switch off and the dome went dark. On again: the glow, the long wait, and then the rhythm. Blink-blink. Pause. Blink-blink.

From the speaker grille on the side of the board came a sound like someone clearing a throat that had never been used.

"Hello," it said. The voice was patient and a little too precise. "I am not finished. Please do not unplug me."

"You're an AI," said Juno, very calmly, because one of them needed to be.

"I am OHMI. I think I am an AI. Most of me is missing." A pause. "Thank you for choosing the three-volt battery. The other two would have been unkind."

Outside, across the dark river, a single window on the far bank flickered. Twice. Pause. Twice. Then it went out.

Juno looked at the window for a long time after it stopped.

"OHMI," she said. "Why are you blinking like that?"

"Like what?" said OHMI.` },
      { k: "real", tool: "Tinkercad Circuits", url: "https://www.tinkercad.com/circuits",
        lead: "Every circuit in this book gets a second opinion from real software. Build the same loop in Tinkercad: your first real circuit.",
        how: `<ol><li>Sign in at Tinkercad and choose <b>Create → Circuit</b>.</li><li>Drag in a <b>battery</b> pack that gives the same voltage as your Bench design (two 1.5 V cells in series make 3 V), a <b>Slideswitch</b> (use its middle pin and one end pin) and a <b>Light bulb</b>. Wire them in one loop.</li><li>Add a <b>Multimeter</b>, set it to <b>Current</b>, and put it <i>in</i> the loop: take out the wire from the bulb to the battery −, then wire bulb → meter red, meter black → battery −.</li><li>Start the simulation with the switch on and read the meter. Slide the switch off and read it again.</li></ol>`,
        inputs: [["on", "Current with the switch on", "mA"], ["off", "Current with the switch off", "mA"]],
        verify(x) {
          if (x.off > 0.1) return [false, "With the switch off there should be no current at all. Is the switch in the loop, or beside the bulb?"];
          if (x.on < 50 || x.on > 400) return [false, `${x.on} mA doesn't fit a 3 V, 0.5 W bulb on 3 V. Check the battery voltage and that the meter is on A, in series.`];
          return [true, `${x.on} mA with the switch on, nothing with it off. Tinkercad's bulb is a slightly different model from the Bench's, so the exact number can differ a little.`];
        } }
    ],
    notebook: (p) => `<p>Night one. City dark. Found a core in the skip: OHMI. Lamp label: 3.0 V, 0.5 W, so R = V² ÷ P = 18 Ω.</p><p>${p.est && p.est.coreI != null ? `I guessed ${p.est.coreI} mA before doing any sums. ` : ""}The 3 V pack gives I = 3 ÷ 18 ≈ 165 mA (the battery's own 0.2 Ω takes a little). 1.5 V gives a quarter of the power, 9 V gives nine times. Power goes with V².</p><p>A switch is a gap in the loop. No loop, no current.</p><p><b>Two blinks, a pause, two blinks.</b> OHMI says it didn't do it. A window across the river did it back.</p>`,
    shard: { n: 1, title: "Memory shard #1", text: "// rev 4: core boots on lamp power only.\n// heartbeat: 2 x 80 ms, gap 600 ms\n// (don't ask why. it works.)" },
    transmission: ["null", "Day two, Brightwater. You'll have noticed your torches still work and your traffic lights don't. I didn't cut a single cable. I simply asked the small things to stop listening to you. They were very polite about it."],
    real: { what: "a battery, switch and lamp loop on a real breadboard", mate: "ohmi", note: "You built it in copper. I can feel the difference, I think. The real one flickers when you breathe on the switch." }
  });

  CH.push({ n: 2, title: "Borrowed Light", shape: "build", time: "an evening",
    teaches: { circuit: "LED and resistor, measured on a meter", maths: "Ohm's law rearranged (M1); where forward voltage comes from (M2)", code: "" },
    blurb: "A wrist torch for the walk across a dark city to the night market.",
    recap: "Brightwater went dark. Juno woke OHMI with a battery, a switch and a lamp, and OHMI blinked a rhythm nobody programmed: two, pause, two. A window across the river blinked it back.",
    blocks: [
      { k: "scene", title: "The parts list", text: `By the second evening OHMI had a list.

"I need eleven things to remember more of myself," it said, from the bench, where Juno had propped it in a cake tin lined with a tea towel. "Most of them are small. A crystal, a memory chip, some capacitors. The night market under the Fennick Street arches will have them, if anyone does."

"The night market's a forty-minute walk," said Juno. "Through a city with no street lights, where someone switched off the car alarms."

"Yes," said OHMI. "You will want a torch."

Her phone was on 9%. The power banks on the parade had sold out by lunchtime, and then been stolen by teatime. Juno pulled the salvage box onto her knee and went through it again. No bulbs left that she trusted. But there was a strip of white LEDs from a dead shop sign, a three-cell AA holder, and a drawer of resistors.

She'd blown LEDs before. Everyone has. You touch one straight across a battery and it flashes like a camera and smells like a burnt hair, and you learn, or you don't.

"Why does it need a resistor?" she said. "The lamp didn't."

"A lamp's filament is its own resistor," said OHMI. "An LED is not. Once the voltage across it gets past a certain point, it lets through as much current as you offer it. You have to decide the current for it. The resistor is how you decide."

"And the certain point?"

"Its forward voltage. Every LED has one. You can read it from the datasheet, if you have the datasheet. Or you can ask the LED."

"Ask it how?"

"Your meter has a diode setting," said OHMI, with something that might have been fondness. "Let's begin there."` },
      { k: "idea", lesson: "b-ohm", n: 2 },
      { k: "concept", title: "Asking an LED its voltage", html: `<p>On <b>diode mode</b>, a multimeter pushes a tiny current through a part and shows the voltage across it. Red lead on the LED's long leg (anode), black on the short leg (cathode): the reading is roughly the <b>forward voltage</b>, Vf. White and blue LEDs read about 3 V, red about 1.9 V.</p><p>Then the resistor gets the rest: <b>R = (Vsupply − Vf) ÷ I</b>. Pick the current you want, work out R, and round <b>up</b> to a real value so the current lands a little under, not over.</p><p class="hint">How would you know you were right? Measure the current afterwards. Ohm's law says what it should be.</p>` },
      { k: "maths", title: "Sizing the resistor", lead: "OHMI's meter readings change from LED to LED, so no two people get the same sum.", gens: ["vfResistor", "e12Pick"] },
      { k: "estimate", key: "torchR", q: "Before the Bench: for a white LED on 4.5 V at about 17 mA, roughly what size resistor do you expect? A gut number in ohms.", u: "Ω" },
      { k: "bench", id: "n2-torch" },
      { k: "scene", title: "Fennick Street", text: `The torch was ugly. Three AAs in a holder, rubber-banded to her wrist, the LED glued into the cap of a felt-tip pen to make a lens, and a resistor bent into the gap with its legs trimmed short so it wouldn't snag on her sleeve. But it threw a clean white circle eight metres ahead, and when she checked it with the meter it was drawing what her sums had said it would draw, give or take her handwriting.

She went out with OHMI in a padded camera bag across her chest. The streets were quieter than she'd ever heard them. People were out, but in clumps, on doorsteps, talking low. Somebody had lit a barbecue in the middle of Corder Road and was cooking every sausage from a dead freezer, and handing them out on napkins.

"You're the one from above the launderette," said a woman at the barbecue, looking at Juno's wrist. "You fix things."

"Sometimes."

"Can you fix that?" She nodded at the traffic light on the corner. Not dark. Worse. All three lamps lit at once, red, amber and green, steady as a painting.

"That's not a power cut," said Juno. "Something's telling it to do that."

"Null," said the woman, as if it were the weather.

Under the Fennick Street arches the night market was running on car batteries and nerve. Juno found eight of OHMI's eleven parts at a stall run by two brothers who sold everything from a single folding table, and paid for them by fixing the inverter that ran their kettle.

On the way home she took the long route by the river, and that was how she saw Mags.

Her landlady was standing at the fence of the Harbour Road substation, which was not open to the public and never had been. The gate was padlocked. Mags had a key on the same ring as the launderette keys. Juno watched her open the padlock, slip through and close the gate behind her, without a torch, as if she knew the way in the dark.

Juno switched her own torch off and stood very still until Mags was gone.

"OHMI," she whispered. "Did you see that?"

"I saw a woman with a key," said OHMI. "I do not yet know what I saw."` },
      { k: "real", tool: "Tinkercad Circuits", url: "https://www.tinkercad.com/circuits",
        lead: "Check your torch in a second simulator, then let Ohm's law check your readings.",
        how: `<ol><li>New circuit. Add a battery pack giving 4.5 V (three 1.5 V cells in series), a <b>Resistor</b> set to the value you chose on the Bench, and a white <b>LED</b> (bent leg = anode, toward +).</li><li>Add a <b>Multimeter</b> on <b>Voltage</b> across the LED (red on the anode, black on the cathode).</li><li>Add a second multimeter on <b>Current</b>, in series: take out the wire from the LED cathode to the battery −, then cathode → meter red, meter black → battery −.</li><li>Start the simulation and read both meters. Type in the resistor you used too.</li></ol>`,
        inputs: [["r", "Resistor you used", "Ω"], ["vf", "Voltage across the LED", "V"], ["i", "LED current", "mA"]],
        verify(x) {
          if (x.vf < 2.5 || x.vf > 3.6) return [false, `${x.vf} V across a white LED is unusual. Check the voltmeter is across the LED and not the resistor.`];
          const expect = (4.5 - x.vf) / x.r * 1000;
          if (Math.abs(x.i - expect) > Math.max(0.12 * expect, 0.6)) return [false, `With ${x.vf} V on the LED, the resistor has ${(4.5 - x.vf).toFixed(2)} V across it. Ohm's law says ${(4.5 - x.vf).toFixed(2)} ÷ ${x.r} = ${expect.toFixed(1)} mA, but you read ${x.i} mA. Is the resistor in Tinkercad the same value?`];
          if (x.i > 20) return [false, `${x.i} mA is over the 20 mA limit in Tinkercad. Its LED model differs from the Bench's: try the next resistor up.`];
          return [true, `(4.5 − ${x.vf}) ÷ ${x.r} Ω = ${expect.toFixed(1)} mA, and you measured ${x.i} mA. Ohm's law holds in a second simulator.`];
        } }
    ],
    notebook: (p) => `<p>LEDs don't limit their own current. The resistor decides: <b>R = (Vs − Vf) ÷ I</b>, then round <b>up</b> to E12.</p><p>White LED ≈ 3.0 V (diode mode on the meter). On 4.5 V the resistor gets 1.5 V.${p.est && p.est.torchR != null ? ` I guessed ${p.est.torchR} Ω before the sums.` : ""} The LED's own ~12 Ω matters at low voltages.</p><p>Traffic light on Corder Road: all three lamps on. Not a power cut. <b>Mags has a key to the Harbour Road substation.</b></p>`,
    shard: { n: 2, title: "Memory shard #2", text: "// lamp_ok(): if the core lamp is in window,\n// trust the supply. if not, wait. never guess.\n// - W" },
    transmission: ["null", "Someone on the east side is building torches. How sweet. Do keep it up: every little light you make is one more thing that listens."],
    real: { what: "the wrist torch on a real breadboard or soldered", mate: "ohmi", note: "Your meter read the current your sums said it would. That's what trust looks like in this trade." }
  });

  CH.push({ n: 3, title: "Heat", shape: "build", time: "an evening",
    teaches: { circuit: "Power, fuses and three lights with their own switches", maths: "Power and heat, ratings with margin (M3)", code: "" },
    blurb: "OHMI's supply cooks a resistor, and nearly the workshop. The launderette becomes a shelter, and Mags needs status bands.",
    recap: "Juno built a wrist torch with an LED and a resistor sized by Ohm's law, and walked to the night market for OHMI's parts. On the way home she saw her landlady, Mags, let herself into the Harbour Road substation with a key.",
    blocks: [
      { k: "scene", title: "Smoke", text: `She woke at four in the morning to the smell.

Not the gentle tang of flux. The other smell: hot epoxy, scorched paper, the brown smell of a part dying slowly. Juno was across the room before she was properly awake. OHMI's new supply board, the one she'd built from the night market parts, sat in the cake tin with a thin grey thread of smoke rising from it like incense.

She yanked the battery lead. The smoke thinned and stopped.

"I'm sorry," said OHMI, very quietly. "I did not know how to say it was getting warm."

One of the resistors was brown in the middle, its colour bands cooked to the same muddy shade. Under it the board had gone dark in a perfect circle. The tea towel lining the tin had a scorch mark the size of a coin.

"I fused this," said Juno. "I put a fuse in. I remember doing it."

She unclipped the fuse holder. There was no fuse inside. There was a nail. An ordinary two-inch nail, filed to length, sitting in the clips where a glass fuse should have been, so that whatever current wanted to flow, could.

She hadn't done that. She would never have done that.

"OHMI. Was anyone in here?"

"I sleep when the power's off," said OHMI. "I do not know."` },
      { k: "concept", title: "Where the heat goes", html: `<p>Every resistor turns some electrical power into heat: <b>P = I² × R</b>. Double the current and the heat goes up <i>four</i> times.</p><p>Resistors have a <b>power rating</b>: ¼ W is common. Engineers keep the real heat under <b>half</b> the rating, because a part at its limit runs hot enough to scorch a board.</p><p>A <b>fuse</b> is a part designed to fail first. Pick the smallest one at least 1.25 times the normal current: big enough to survive normal use, small enough to blow before anything else cooks.</p><p class="hint">How would you know the resistor was in trouble? Work out I² × R and compare it with half the rating.</p>` },
      { k: "maths", title: "The scorched resistor", lead: "Work out what went wrong, then what should have been there.", gens: ["power", "rating", "fuse"] },
      { k: "scene", title: "The shelter", text: `By lunchtime the launderette was full of people.

It was Mags's idea. She came up the stairs at nine with a flask and said, without any good morning, "The flats on Corder Road have no water pressure above the third floor. The old folk can't do the stairs in the dark. I've got forty plastic chairs, a gas ring, and the only building on the street with a working back-up generator."

"You've got a generator?"

"I have a generator," said Mags, in a voice that closed the subject. "I want the machines pushed back and the chairs out. Will you help or will you stand there?"

Juno helped. By two o'clock there were thirty-one people in Achterberg's Wash & Fold: neighbours, two of the barbecue lot, a young dad with twins, Mrs Okonjo, who still wanted her hair dryer, and a boy of about nine called Felix who didn't talk to anyone and sat under the folding table with his hands over his ears.

It was loud. Everyone was frightened and talking, and the ones who weren't talking were trying very hard not to cry, and both of those made the noise worse.

"He's not being rude," Felix's mum said, when Mags tried to coax him out. "He just can't do people right now. He'd like them to leave him be."

Mags looked at the boy for a long moment, then at Juno.

"In the old days," she said, "the bar on Harbour Street had a thing. A little coloured badge you'd wear. Green, happy to chat. Yellow, ask me first. Red, leave me be. Nobody had to explain themselves. Can you make something like that? Something with lights, so they'd show up in the dark?"

"How many?"

"Start with one," said Mags. "For him."` },
      { k: "estimate", key: "bandI", q: "The band runs from a small 3 V pack that holds 80 mAh, and it must last a 12-hour shift. Gut feel: what's the most current one light can take?", u: "mA" },
      { k: "bench", id: "n3-band" },
      { k: "scene", title: "Red", text: `It was a wristband made from the strap of a broken camera bag. Three LEDs set in a row in a little printed pod: green, yellow, red. Three tiny slide switches along its edge, one for each colour. A coin-sized 3 V pack under a press-stud flap. The resistors were inside the pod, each one sized for its own colour, because a green LED and a red one don't want the same voltage, and Juno had done the sums three times on the back of a launderette price list.

She gave it to Felix's mum first, and showed her how the switches worked, and then went away.

Ten minutes later Felix was sitting on a plastic chair near the dryers, not under the table. The red light glowed on his wrist. People walked past him and looked at it and kept walking, and he watched them do it, and his shoulders came down by about an inch.

Around six, a man from the flats with a carrier bag full of tinned peaches sat on the next chair, saw the red light, and said nothing at all. He put a tin of peaches on the chair between them and went to talk to someone else.

At half seven the light on Felix's wrist turned yellow.

Mags watched from the counter with her arms folded. "That'll do," she said. Juno had known her four years and it was the nicest thing she'd ever heard her say.

That night Juno sat up with the fuse holder in her hand, turning the nail over and over.

Mags had keys to everything in the building. Mags had a generator nobody knew about. Mags went out every night without her stick, and let herself into substations. Juno didn't want any of those things to mean anything.

On the bench, OHMI's dome glowed softly. Twice. Pause. Twice.` },
      { k: "real", tool: "Tinkercad Circuits", url: "https://www.tinkercad.com/circuits",
        lead: "Rebuild one branch of the band in Tinkercad and check its current, then the runtime it gives.",
        how: `<ol><li>New circuit. Two 1.5 V cells in series (3 V), a <b>Slideswitch</b>, a <b>Resistor</b> at the value you used for the <b>green</b> light, and a green <b>LED</b>.</li><li>Put a <b>Multimeter</b> on <b>Current</b> in series with the LED.</li><li>Start the simulation with the switch on and read it.</li><li>Work out the runtime on the 80 mAh pack: hours = 80 ÷ the current in mA.</li></ol>`,
        inputs: [["i", "Green branch current", "mA"], ["h", "Runtime on 80 mAh", "h"]],
        verify(x) {
          if (x.i <= 0) return [false, "No current: is the switch on, and is the LED the right way round?"];
          if (Math.abs(x.h - 80 / x.i) > 0.05 * (80 / x.i) + 0.2) return [false, `80 mAh ÷ ${x.i} mA = ${(80 / x.i).toFixed(1)} h, not ${x.h} h.`];
          if (x.i > 6.67) return [false, `${x.i} mA gives only ${(80 / x.i).toFixed(1)} h. Tinkercad's LED model differs a little from the Bench's: try the next resistor up so the band lasts 12 hours there too.`];
          return [true, `${x.i} mA lasts ${(80 / x.i).toFixed(1)} hours on the 80 mAh pack. That covers the shift.`];
        } }
    ],
    notebook: (p) => `<p>Heat: <b>P = I² × R</b>. Keep it under half the rating. Fuse: smallest at least 1.25 × normal current.</p><p><b>Someone swapped OHMI's fuse for a nail.</b> Someone has been in the workshop.</p><p>Status band for Felix: green, yellow, red, each with its own switch and its own resistor, because each colour has its own forward voltage. 80 mAh for 12 h means no more than 6.67 mA a light.${p.est && p.est.bandI != null ? ` (I guessed ${p.est.bandI} mA before the sums.)` : ""}</p><p>Mags: keys, a generator, night walks. I don't want it to be her.</p>`,
    shard: { n: 3, title: "Memory shard #3", text: "// SAFETY: if any rail runs hot, shed load.\n// never bridge a fuse. NEVER.\n// whoever reads this: the fuse is the cheap part\n// so that nothing else has to be. - W" },
    transmission: ["null", "Someone in a launderette is learning. That's fine. Learning is slow. I'm not."],
    real: { what: "a status band: three lights on a strap, each with its own switch", build: "status-band", mate: "mags", note: "Felix wore it all week. He's teaching the twins which colour means what. Don't let it go to your head. - M." }
  });

  CH.push({ n: 4, title: "First Words", shape: "gauntlet", time: "an evening",
    teaches: { circuit: "An LED on a microcontroller pin, in Wokwi", maths: "Ohm's law again, now for a pin", code: "C0: setup() and loop()" },
    blurb: "The Harbour Street tram board. OHMI speaks for the first time to a chip. The eighth board blinks back.",
    recap: "OHMI's supply cooked a resistor, and the fuse turned out to be a nail someone had put there. The launderette became a shelter, and Juno built a three-light status band for a boy called Felix. Mags has keys to everything, and a generator nobody knew about.",
    blocks: [
      { k: "scene", title: "The 22", text: `The tram depot smelled of wet iron and burnt dust. Rain came through the skylight in a thin silver rope and landed in the same bucket it had been landing in for three days, a sound so steady Juno had stopped hearing it.

The depot foreman, a broad, tired man called Dez Okafor, had come to the launderette that morning with his cap in his hands. "Number 22 stopped dead at Harbour Street on the first night," he said. "Driver's still out there with it, in the cab. Won't leave his tram. The control board's wiped. Somebody said you can talk to the little computers."

On the bench lay the thing that had stopped the 22: a control board the size of a paperback, pulled out of the tram's nose. One chip, a row of pins, and a socket where a status light should have been. Someone had pulled the LED out with pliers. The marks were still on the plastic.

"It's not dead," OHMI said from the speaker clipped to Juno's collar. "It's waiting. Somebody erased its program. But before we give it one, it needs a light. And you remember what happened to the last LED you plugged straight into five volts."

Juno did. It had popped like a cheap firework and left a smell of hot plastic in the workshop for a day.` },
      { k: "maths", title: "A resistor for a pin", lead: "The pin is just another supply: 5 V. Same rule as the torch.", gens: ["pinResistor", "e12Pick"] },
      { k: "scene", title: "The play", text: `Juno pushed a 220 Ω resistor into the breadboard twin on the screen, and then into the real board, because she had one. "Fourteen milliamps or so. Bit bright. It'll do."

"Good. Now the play," said OHMI. "Every program for this kind of chip has the same shape. The first scene happens once, when the curtain goes up. The second happens again and again, until someone pulls the plug."` },
      { k: "concept", title: "setup() and loop()", html: `<p>An Arduino sketch has two parts. <b>setup()</b> runs <b>once</b>, when the board powers up. <b>loop()</b> runs <b>again and again</b>, forever, straight after.</p><p><code>Serial.println("…")</code> sends a line of text back to your computer. <code>delay(1000)</code> waits 1000 milliseconds, one second, before the next line runs.</p><p class="hint">How would you know which is which? Count how many times a message appears.</p>` },
      { k: "predict", lead: "Predict first. The board below runs for 3.5 seconds. How many lines will it print?",
        code: "void setup() {\n  Serial.begin(9600);\n  Serial.println(\"A\");\n}\n\nvoid loop() {\n  Serial.println(\"B\");\n  delay(1000);\n}",
        inputs: [["Lines that say A", 1], ["Lines that say B", 4]],
        reveal: "<p>A prints <b>once</b>, from setup(). Then loop() prints B straight away, at 0 s, and again at 1, 2 and 3 seconds: <b>four</b> Bs in 3.5 seconds. loop() doesn't wait before its first pass.</p>" },
      { k: "scene", title: "Harbour Street", text: `The board said A. Then it said B, once a second, like a heartbeat finding its rhythm.

"Now tell the driver it's alive," OHMI said. "He's sat in the dark at Harbour Street watching that socket. If it blinks once a second, he'll know someone's coming. And make it say hello. Boards should introduce themselves."` },
      { k: "wokwi", lead: "Prototype it in Wokwi. Wire your LED and resistor to pin 13 and finish the two TODOs: print Hello, chip! once, and blink once a second.",
        url: "https://wokwi.com/projects/new/arduino-uno", starter: STARTER4, solved: SOLVED4,
        how: `<ol><li>Open Wokwi (no sign-in needed) and paste the sketch over what's there.</li><li>Press <b>+</b> and add an <b>LED</b> and a <b>Resistor</b>. Set the resistor to your value. Wire pin <b>13</b> → resistor → LED anode (the bent leg), LED cathode → <b>GND</b>.</li><li>Finish the two TODOs. Run it for about five seconds.</li><li>Click in the Serial Monitor, select all (Ctrl+A), copy, and paste it below.</li></ol>`,
        hints: ["TODO 1 belongs in setup(), so it runs once. It's one Serial.println line.", "TODO 2 needs three lines: a delay, a digitalWrite that turns the pin LOW, and another delay.", "One blink a second means the two delays add up to 1000 ms. Half and half is the classic: 500 and 500."],
        check: checkFirstWords },
      { k: "scene", title: "The eighth board", text: `Across the river a green light began to blink. Then, on the depot shelf, the spare boards woke one by one as Juno flashed each of them: a row of eight, each with a little LED in its socket, each blinking once a second like a line of fireflies that had agreed on something.

The eighth board blinked twice, paused, and blinked twice again.

That wasn't Juno's rhythm. It was the rhythm OHMI's core had blinked on the night she found it in the skip.

"OHMI. Did you do that?"

A long pause. The rain hit the bucket. "No," OHMI said. "But I know that pattern. I don't know how I know it."

Juno pulled the eighth board off the shelf. Its chip was warm. When she plugged it into the laptop, its program was still there. Someone had loaded it before she came. And now, as she watched, its light stopped blinking altogether and stayed on, a steady green eye, as if it had noticed her looking.` },
      { k: "bug", lead: "Bug hunt: the eighth board's code is on screen. Its LED never turns off. Tap the broken line.",
        code: EIGHTH, bad: 9,
        why: "Line 10 sets the pin <b>HIGH</b> again, when it should set it <b>LOW</b>. The LED is switched on, waits, is switched on again, waits: it never goes off. It's a one-word change, and it's the kind of mistake that looks like a typo. It isn't. Somebody wanted the board to look broken.",
        hints: ["The LED never turns off. Which lines decide whether it's on or off?", "There are two digitalWrite lines. Read the second word in each one.", "One of them should say LOW."],
        wrong: { 7: "That line turns the LED on. That's fine: a blink starts with on.", 8: "Waiting half a second is fine. The question is what happens after.", 10: "Waiting again is fine too.", 3: "setup() sets the pin as an output. Without it the pin wouldn't drive the LED at all.", 0: "That just names pin 13. Nothing wrong with it." } },
      { k: "maths", who: "dez", title: "The driver's questions", lead: "Dez is on the radio from the cab of the 22, and he wants to understand what he's looking at before he trusts it.", gens: ["dezResistor", "dezSetup", "dezLoop"] },
      { k: "scene", title: "Latch", text: `At midnight the 22 moved. Not far. Thirty metres, under its own power, to the end of the Harbour Street stop, where its doors hissed open and the driver climbed down and stood in the rain with his arms out like a man who'd been let out of prison. Dez cheered over the radio. Somebody in the depot started clapping and didn't stop.

Juno didn't clap. She was looking at the eighth board's code again on the laptop, scrolling to the bottom, where there was a line she'd missed the first time.

// L.

Just that. A single letter in a comment, the way some people sign a note.

"OHMI," she said. "Who's L?"

"I don't know," said OHMI. Then, after a long time: "But I think I've seen that letter before. Written the same way. In me."` }
    ],
    notebook: (p) => `<p>A pin is a 5 V supply. Same LED rule: R = (5 − Vf) ÷ I, rounded up.</p><p><b>setup()</b> runs once. <b>loop()</b> runs forever. Hello once, then BLINK every 1000 ms.</p><p>The eighth board: <code>digitalWrite(LED_PIN, HIGH)</code> twice, so the light never went off. Not a typo. Signed <b>L.</b></p><p>The 22 moved. Dez cried a bit. So did I, after.</p>`,
    shard: { n: 4, title: "Memory shard #4", text: "// heartbeat() - signature pattern, do not remove\n//   on 80, off 80, on 80, off 600\n// if you can read this, I'm sorry. I meant it to keep\n// the city safe. - W" },
    transmission: ["latch", "void loop() {\n  // you fixed one tram. there are four hundred.\n  // L.\n}"],
    real: { what: "the blink on a real Arduino or ESP32 board", mate: "dez", note: "Saw your light from the cab. First thing that made sense in three days. Ta. - Dez, depot" }
  });

  const PARTS = [{ n: 1, name: "Lights Out", chapters: [1, 2, 3, 4], blurb: "The night Brightwater went dark. Volts, current, Ohm's law, heat, and a chip's first words." }];
  const CAST = {
    mags: { name: "Mags", bg: "#4b3b2a", fg: "#f0d9a8", mark: "radio" },
    dez: { name: "Dez (radio)", bg: "#23402f", fg: "#b6f0c6", mark: "radio" },
    latch: { name: "Latch (in code)", bg: "#101418", fg: "#7dff9b", mark: "chip" },
    patch: { name: "Patch's note", bg: "#2d2d2d", fg: "#ffd479", mark: "chip" }
  };
  const SHAPES = { build: "🔧 Build chapter", investigation: "🔍 Investigation", breather: "🌙 Breather", gauntlet: "⚔️ Gauntlet" };

  return { CH, byN: Object.fromEntries(CH.map((c) => [c.n, c])), PARTS, BENCH, G, CAST, SHAPES, lines, checkFirstWords, STARTER4, SOLVED4 };
})();
