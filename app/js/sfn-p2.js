// Sparkfall, the novel. Part II: "Strays" (chapters 5 to 8).
(function () {
  const N = EB.SFN, M = () => EB.M;
  const W = (a, b) => ({ t: "wire", a, b });
  const cur = (res, i) => Math.abs(res.cur[i] || 0);
  const parts = (d, t) => d.comps.map((c, i) => [c, i]).filter(([c]) => c.t === t);
  const batI = (d) => parts(d, "bat").reduce((s, [, i]) => s + cur(d.res, i), 0);
  const anyBlown = (d) => d.comps.some((c) => c.blown);
  const row = (label, value, ok, need) => ({ label, value, ok: !!ok, need });
  const mA = (a) => +(Math.abs(a) * 1000).toFixed(1);
  const fI = (a) => EB.Sim.fmtI(a), fV = (v) => EB.Sim.fmtV(v);
  const ring = (v, top, part) => [{ t: "bat", a: [1, 2], b: [1, 3], v }, W([1, 2], [1, 1]), ...top, W([3, 1], [4, 1]), W([4, 1], [4, 2]), part, W([4, 3], [4, 4]), W([4, 4], [1, 4]), W([1, 4], [1, 3])];
  // Parallel branches from one battery on the left, one per column (like the status band).
  const branches = (v, list) => {
    const c = [{ t: "bat", a: [0, 1], b: [0, 2], v }];
    list.forEach((_, k) => c.push(W([k, 1], [k + 1, 1])));
    list.forEach(([R, col], k) => { const x = k + 1; c.push(W([x, 1], [x, 2]), { t: "res", a: [x, 2], b: [x, 3], v: R, w: 0.25 }, { t: "led", a: [x, 3], b: [x, 4], col }, W([x, 4], [x - 1, 4])); });
    c.push(W([0, 4], [0, 3]), W([0, 3], [0, 2]));
    return c;
  };
  const midV = (d) => { const bv = parts(d, "bat")[0] ? parts(d, "bat")[0][0].v : 9; const m = parts(d, "res").flatMap(([c]) => [d.res.v(c.a), d.res.v(c.b)]).filter((v) => v > 0.05 && v < bv - 0.05); return m.length && m.every((v) => Math.abs(v - m[0]) < 0.01) ? m[0] : null; };

  // ---------- Benches for Part II ----------
  Object.assign(N.BENCH, {
    "n5-lantern": { cols: 6, rows: 7, tools: ["wire", "bat", "res", "led"], bats: [9], leds: ["red"],
      goal: "The Lanterns' landing sign: two red lights, one above the other, on one 9 V battery. Kestrel must see it from 280 m, and it must last 24 hours on the 440 mAh you can really use. Both lights share one resistor, in series.",
      spec: ["Two red LEDs in one series string, both lit", "Seen from 280 m or more (range ≈ 80 × √I in mA)", "Lasts 24 h or more on 440 mAh", "LED current at or under 20 mA", "Resistor under 125 mW", "Nothing burnt out"],
      hints: ["In series, the same current goes through everything, and the voltages add up. Two red LEDs use 1.9 + 1.9 = 3.8 V.", "The resistor gets what's left: 9 − 3.8 = 5.2 V. The targets give a current window: 80√I ≥ 280 means I ≥ 12.25 mA; 440 ÷ I ≥ 24 means I ≤ 18.3 mA.", "R = 5.2 ÷ I. For 15 mA that's about 347 Ω. Each LED has about 12 Ω of its own, so add 24 Ω when you check the real current."],
      stuck: "<p><b>OHMI, a worked version with different numbers.</b> Three green LEDs (2.1 V each) in series on 12 V, aiming for 10 mA. They use 3 × 2.1 = 6.3 V, so the resistor gets 12 − 6.3 = 5.7 V. R = 5.7 ÷ 0.010 = 570 Ω; the E12 values either side are 560 Ω and 680 Ω. With 3 × 12 Ω inside the LEDs, 560 Ω gives 5.7 ÷ 596 = 9.6 mA. Now yours: two reds on 9 V, inside 12.25 to 18.3 mA.</p>",
      patch: () => ring(9, [{ t: "res", a: [1, 1], b: [2, 1], v: 330, w: 0.25 }, { t: "led", a: [2, 1], b: [3, 1], col: "red" }], { t: "led", a: [4, 2], b: [4, 3], col: "red" }),
      predict: { label: "Current through the two lights", u: "mA", get: (d) => { const l = parts(d, "led")[0]; return l ? mA(cur(d.res, l[1])) : 0; } },
      check(d) {
        const leds = parts(d, "led"), Is = leds.map(([c, i]) => (c.blown ? 0 : cur(d.res, i))), I = Is.length ? Math.min(...Is) : 0;
        const series = leds.length === 2 && Is.every((x) => x > 0.002) && Math.abs(Is[0] - Is[1]) < 0.0002 && Math.abs(batI(d) - Is[0]) < 0.0002;
        const range = 80 * Math.sqrt(I * 1000), hours = I ? 440 / (I * 1000) : 0;
        const r = parts(d, "res")[0], P = r ? cur(d.res, r[1]) ** 2 * r[0].v : 0;
        return [row("Two lights in series", series ? "yes" : leds.length + " LEDs, " + (Is.length === 2 ? "different currents" : "not a string"), series, "one string, same current"),
          row("Visible from", Math.round(range) + " m", range >= 280, "280 m+"),
          row("Runtime", I ? hours.toFixed(1) + " h" : "–", I && hours >= 24, "24 h+"),
          row("LED current", fI(I), I > 0 && I <= 0.02, "≤ 20 mA"),
          row("Resistor power", r ? (P * 1000).toFixed(0) + " mW" : "no resistor", r && P <= 0.125, "≤ 125 mW"),
          row("Burnt parts", anyBlown(d) ? "yes" : "none", !anyBlown(d), "none")];
      } },
    "n6-visor": { cols: 6, rows: 7, tools: ["wire", "bat", "res"], bats: [9],
      goal: "Lodestar's visor shutter closes when its light sensor sees his eyes flare. The sensor's comparator needs a 3.3 V reference made from the visor's 9 V cell, with two resistors. Too much current and the cell dies in a day; too little and the reference wobbles.",
      spec: ["Exactly two resistors, in series across the battery", "Middle point between 3.20 V and 3.40 V", "Divider current between 0.2 mA and 1.0 mA"],
      hints: ["Vout = 9 × R2 ÷ (R1 + R2), where R2 is the bottom resistor, joined to the battery's −.", "You want R2 ÷ (R1 + R2) = 3.3 ÷ 9 ≈ 0.367. The current is 9 ÷ (R1 + R2), so R1 + R2 must be between 9 kΩ and 45 kΩ.", "Pick R1 + R2 around 18 kΩ, then R2 ≈ 0.367 × 18 k ≈ 6.6 kΩ. Try E12 pairs near that and check both numbers."],
      stuck: "<p><b>OHMI, a worked version with different numbers.</b> Say you needed 5 V from 12 V. The ratio is R2 ÷ (R1 + R2) = 5 ÷ 12 = 0.417. Choose a total of 24 kΩ for 0.5 mA: R2 = 0.417 × 24 k = 10 kΩ, R1 = 14 kΩ. The nearest E12 is 15 kΩ: Vout = 12 × 10 ÷ 25 = 4.8 V, a little low; 12 kΩ gives 12 × 10 ÷ 22 = 5.45 V, a little high. Engineers try pairs. Now yours: 3.3 V from 9 V.</p>",
      patch: () => ring(9, [{ t: "res", a: [1, 1], b: [2, 1], v: 12000, w: 0.25 }, W([2, 1], [3, 1])], { t: "res", a: [4, 2], b: [4, 3], v: 6800, w: 0.25 }),
      predict: { label: "Voltage at the middle point", u: "V", get: (d) => { const v = midV(d); return v == null ? 0 : +v.toFixed(2); } },
      check(d) {
        const rs = parts(d, "res"), I = batI(d), vo = midV(d);
        return [row("Resistors", rs.length + "", rs.length === 2, "2"), row("Reference voltage", vo == null ? "no middle point" : fV(vo), vo != null && vo >= 3.2 && vo <= 3.4, "3.20–3.40 V"), row("Divider current", fI(I), I >= 0.0002 && I <= 0.001, "0.2–1.0 mA")];
      } },
    "n7-wings": { cols: 8, rows: 7, tools: ["wire", "bat", "res", "led"], bats: [3.7], leds: ["red", "green", "white"],
      goal: "Kestrel's Lantern Night wings: red on the left tip, green on the right, white at the tail, each on its own branch with its own resistor, from one 3.7 V cell. 400 mAh usable, and the parade runs 12 hours.",
      spec: ["One red, one green and one white LED lit", "Every LED between 8 and 15 mA", "White still at least 8 mA if its Vf is 3.2 V", "Each LED has its own resistor (3 resistors)", "Total under 33.3 mA, so it lasts 12 h on 400 mAh"],
      hints: ["Parallel branches all get the full 3.7 V. Work out each branch on its own: R = (3.7 − Vf) ÷ I.", "The white LED has only 0.7 V to spare, and only 0.5 V if its Vf is 3.2 V. Start there, and check both.", "Budget: 33.3 mA ÷ 3 ≈ 11 mA each. Pick E12 values, add up the three real currents, and remember each LED's 12 Ω."],
      stuck: "<p><b>OHMI, a worked version with different numbers.</b> Two branches on a 5 V supply: a red (1.9 V) and a blue (3.1 V), each about 10 mA. Red: (5 − 1.9) ÷ 0.010 = 310 Ω → 330 Ω, giving 3.1 ÷ 342 = 9.1 mA. Blue: (5 − 3.1) ÷ 0.010 = 190 Ω → 180 Ω, giving 1.9 ÷ 192 = 9.9 mA. Total 19 mA. Each branch is its own little sum. Now yours: three branches on 3.7 V.</p>",
      patch: () => branches(3.7, [[180, "red"], [150, "green"], [47, "white"]]),
      predict: { label: "Total current from the cell", u: "mA", get: (d) => mA(batI(d)) },
      check(d) {
        const leds = parts(d, "led"), lit = (col) => leds.filter(([c, i]) => c.col === col && !c.blown && cur(d.res, i) > 0.002);
        const all = leds.map(([, i]) => cur(d.res, i)), I = batI(d);
        const have = ["red", "green", "white"].every((c) => lit(c).length === 1) && leds.length === 3;
        const white = leds.find(([c]) => c.col === "white"), Iw = white ? cur(d.res, white[1]) : 0;
        const wr = parts(d, "res").map(([c, i]) => [c, Math.abs(cur(d.res, i) - Iw)]).sort((a, b) => a[1] - b[1])[0];
        const I32 = wr && Iw > 0.002 && wr[1] < 0.0003 ? 0.5 / (wr[0].v + 12) : 0;
        return [row("Lights", ["red", "green", "white"].map((c) => lit(c).length ? c : "no " + c).join(", "), have, "red, green, white"),
          row("Each light", all.length ? all.map((a) => mA(a) + " mA").join(" · ") : "–", all.length === 3 && all.every((a) => a >= 0.008 && a <= 0.015), "8–15 mA each"),
          row("White light if Vf is 3.2 V", wr ? mA(I32) + " mA" : "–", I32 >= 0.008, "8 mA+"),
          row("Resistors", parts(d, "res").length + "", parts(d, "res").length === 3, "3"),
          row("Total current", fI(I) + (I ? ` → ${(0.4 / I).toFixed(1)} h` : ""), I > 0 && I <= 0.0333, "≤ 33.3 mA (12 h)")];
      } },
    "n8-hatches": { cols: 6, rows: 7, tools: ["wire", "bat", "res", "led"], bats: [9], leds: ["red"],
      goal: "The cellar under the launderette has two hatches to the river tunnel. Each needs a red marker in the dark: hatch A on 470 Ω, hatch B on 680 Ω, both in parallel from one 9 V battery. Predict what the shared return wire carries.",
      spec: ["Two red LEDs, both lit", "One 470 Ω resistor and one 680 Ω resistor", "Each LED between 8 mA and 18 mA", "Battery current equals the two LED currents added", "Nothing burnt out"],
      hints: ["Parallel branches each get the full 9 V. Don't put the two LEDs in one series string.", "Hatch A: (9 − 1.9) ÷ (470 + 12). Hatch B: (9 − 1.9) ÷ (680 + 12).", "The return wire carries the sum. Predict that sum, in mA, before you power on."],
      stuck: "<p><b>OHMI, a worked version with different numbers.</b> Two lamps in parallel on 6 V: one takes 40 mA, the other 25 mA. The wire back to the battery carries 40 + 25 = <b>65 mA</b>. Current into a junction equals current out. Now yours: work out each hatch's current, then add.</p>",
      patch: () => branches(9, [[470, "red"], [680, "red"]]),
      predict: { label: "Current in the shared return wire", u: "mA", get: (d) => mA(batI(d)) },
      check(d) {
        const leds = parts(d, "led"), rs = parts(d, "res").map(([c]) => c.v).sort((a, b) => a - b);
        const currents = leds.map(([, i]) => cur(d.res, i));
        const lit = leds.filter(([c, i]) => c.col === "red" && !c.blown && cur(d.res, i) >= 0.008 && cur(d.res, i) <= 0.018);
        const sum = currents.reduce((a, b) => a + b, 0), I = batI(d);
        return [row("Markers", lit.length + " lit", leds.length === 2 && lit.length === 2, "2 red LEDs"),
          row("Resistors", rs.length ? rs.map((v) => EB.Colour.fmt(v)).join(" + ") : "none", rs.length === 2 && rs[0] === 470 && rs[1] === 680, "470 Ω and 680 Ω"),
          row("Each LED", currents.length ? currents.map((a) => mA(a) + " mA").join(" · ") : "–", currents.length === 2 && currents.every((a) => a >= 0.008 && a <= 0.018), "8–18 mA each"),
          row("Battery current", fI(I) + (sum ? ` (branches add to ${fI(sum)})` : ""), I > 0 && Math.abs(I - sum) < 0.001, "sum of the branches"),
          row("Burnt parts", anyBlown(d) ? "yes" : "none", !anyBlown(d), "none")];
      } }
  });
  ["n5-lantern", "n6-visor", "n7-wings", "n8-hatches"].forEach((id) => { N.BENCH[id].id = id; });

  // ---------- Maths for Part II ----------
  Object.assign(N.G, {
    seriesV() {
      const { pick } = M();
      const n = pick([2, 3]), vf = pick([1.9, 2.1]), vs = pick([9, 12]), i = pick([10, 12, 15]);
      const R = (vs - n * vf) / (i / 1000);
      return { q: `Kestrel wants <b>${n}</b> LEDs in one series string (each drops <b>${vf} V</b>) on a <b>${vs} V</b> pack, at <b>${i} mA</b>. What resistor, before rounding?`, a: R, u: "Ω", tol: 0.03,
        work: `In series the LED voltages add: ${n} × ${vf} = ${(n * vf).toFixed(1)} V. The resistor gets ${vs} − ${(n * vf).toFixed(1)} = ${(vs - n * vf).toFixed(1)} V. R = ${(vs - n * vf).toFixed(1)} ÷ ${i / 1000} = <b>${R.toFixed(0)} Ω</b>.` };
    },
    rangeI() {
      const { pick } = M();
      const d = pick([200, 240, 280, 320]), I = (d / 80) ** 2;
      return { q: `A red light is seen from about 80 × √I metres (I in mA). To be seen from <b>${d} m</b>, what's the least current, in mA?`, a: I, u: "mA", tol: 0.02, noPrefix: true,
        work: `80 × √I ≥ ${d}, so √I ≥ ${d} ÷ 80 = ${(d / 80).toFixed(3)}, so I ≥ ${(d / 80).toFixed(3)}² = <b>${I.toFixed(2)} mA</b>.` };
    },
    budget() {
      const { pick } = M();
      const mAh = pick([300, 400, 500, 800]), h = pick([8, 10, 12, 16]), I = mAh / h;
      return { q: `A <b>${mAh} mAh</b> cell has to last a <b>${h}-hour</b> night. What's the most current everything together can take, in mA?`, a: I, u: "mA", tol: 0.02, noPrefix: true,
        work: `Hours = mAh ÷ mA, so mA = mAh ÷ hours = ${mAh} ÷ ${h} = <b>${I.toFixed(1)} mA</b>, shared between every light on the cell.` };
    },
    kcl() {
      const { int } = M();
      const a = int(6, 18), b = int(6, 18), c = int(4, 12);
      return { q: `Three Strays' lamps hang off one cellar battery: <b>${a} mA</b>, <b>${b} mA</b> and <b>${c} mA</b>. What does the shared return wire carry?`, a: a + b + c, u: "mA", tol: 0, abs: 0.5, noPrefix: true,
        work: `Current into a junction equals current out. The return carries all three: ${a} + ${b} + ${c} = <b>${a + b + c} mA</b>.` };
    }
  });

  // ---------- Code for Part II ----------
  const STARTER7 = [
    "// Kestrel's wings: nav lights steady, white tail strobe.",
    "// Strobe: two quick flashes (50 ms on, 50 ms off), then rest,",
    "// so each burst starts once a second.",
    "const int RED = 9, GREEN = 10, WHITE = 11;",
    "",
    "void setup() {",
    "  Serial.begin(9600);",
    "  pinMode(RED, OUTPUT); pinMode(GREEN, OUTPUT); pinMode(WHITE, OUTPUT);",
    "  digitalWrite(RED, HIGH); digitalWrite(GREEN, HIGH);",
    "  Serial.println(\"NAV ON\");",
    "}",
    "",
    "void loop() {",
    "  Serial.print(\"STROBE \");",
    "  Serial.println(millis());",
    "  // TODO: a for loop that flashes WHITE twice:",
    "  //       on, wait 50, off, wait 50 (each time round).",
    "  // TODO: then rest, so the whole loop takes 1000 ms.",
    "}"
  ].join("\n");
  const SOLVED7 = STARTER7.replace("  // TODO: a for loop that flashes WHITE twice:\n  //       on, wait 50, off, wait 50 (each time round).\n  // TODO: then rest, so the whole loop takes 1000 ms.",
    "  for (int i = 0; i < 2; i++) {\n    digitalWrite(WHITE, HIGH);\n    delay(50);\n    digitalWrite(WHITE, LOW);\n    delay(50);\n  }\n  delay(800);");
  function checkStrobe(text) {
    const L = N.lines(text);
    if (!L.length) return [false, "Paste the Serial Monitor lines: run it for about five seconds, then copy what it printed."];
    const nav = L.filter((l) => /^nav on$/.test(l)).length;
    const t = L.map((l) => l.match(/^strobe\W*(\d+)/)).filter(Boolean).map((m) => +m[1]);
    if (!nav) return [false, "I can't find NAV ON. The steady lights come on once, in setup(), and say so."];
    if (nav > 1) return [false, `NAV ON appears ${nav} times. Something that should happen once has got into loop().`];
    if (t.length < 4) return [false, `I found ${t.length} STROBE line${t.length === 1 ? "" : "s"}. Let it run five seconds so there are four or more.`];
    const gaps = t.slice(1).map((b, i) => b - t[i]), bad = gaps.find((g) => Math.abs(g - 1000) > 60);
    if (bad != null) return [false, `One strobe burst came ${bad} ms after the last. A burst is 2 × (50 + 50) = 200 ms, so the rest after it has to make up the other 800.`];
    return [true, `NAV ON once, then ${t.length} bursts about ${Math.round(gaps.reduce((s, g) => s + g, 0) / gaps.length)} ms apart. Kestrel's tail is legal.`];
  }
  const RETURNS = [
    "// Marker check for the hatches. Prints the return current.",
    "int returnCurrent(int hatchA, int hatchB) {",
    "  int total = hatchA + hatchB;",
    "  return hatchA;",
    "}",
    "",
    "void setup() {",
    "  Serial.begin(9600);",
    "  int ret = returnCurrent(15, 10);",
    "  Serial.println(ret);",
    "}",
    "",
    "void loop() {}"
  ];

  const CH = [];

  CH.push({ n: 5, title: "The Gasholders", shape: "run", time: "an evening",
    teaches: { circuit: "Series: one current, voltages add", maths: "Series LED strings; range and runtime as a current window", code: "for loops (C0)" },
    blurb: "Thursday's dawn sweep. Seven trams, forty-one people, and a landing light on the far bank that someone has to build in the dark.",
    recap: "{{hid_rhythm ? Juno wrote her first program and brought the Harbour Road trams back to life. The eighth board blinked OHMI's rhythm, and Juno has it wrapped in a rag in her bag, unmentioned. | Juno wrote her first program and brought the Harbour Road trams back to life. The eighth board blinked OHMI's rhythm, and a comment in its code was signed L.}} Thursday, at dawn, the sweep comes.",
    blocks: [
      { k: "scene", title: "04:50", text: `The trams went at ten to five, in the blue part of the morning before the drones changed shift.

Seven of them, nose to tail along Harbour Road, lights on, destination boards saying RIVER TERMINUS like any other morning. Inside each one, on the floor between the seats, under coats and shopping bags and a tarpaulin that smelled of fish, lay five or six people who did not officially exist.

Juno rode the 22 with Dez at the controls and OHMI clipped to her collar. Lark was under the seat behind her with her band switched to red. Felix was not on the tram; Felix had a Tag, a child's grey one, issued in September, and Felix was staying with his grandmother. Juno had not asked Mags how she had arranged that, or what it had cost.

The first checkpoint waved them through. So did the second. At Corder Road the scanner arch hummed in Juno's teeth as they slid under it, and the Warden on the barrier yawned and looked at his phone.

"Wardens never stop a tram," said Dez, very quietly, as if saying it too loudly might make it untrue.

At the third checkpoint, the one at the Swing Bridge, there was a black van.

It was parked across the tram stop, not the rails, its back doors open. Two figures stood beside it, and they were not Wardens. They wore the grey, but over it they wore collars: heavy, matt, a hand's width deep, with a little light at the throat that pulsed a slow amber. One of them was a tall woman with her hands in her pockets. The air around her was wrong. Juno felt it from fifty metres: a pull, like a drain in a bath, as if every wire in the street were tilting toward her.

"Hounds," said OHMI. "That one drinks current. They call her Brownout. Do not look at her."

The 22's lights dimmed as they passed. The motors laboured. Every display in the cab flickered and went grey, and came back, and the tram rolled on past the van at walking pace while the tall woman turned her head slowly to follow it, and then they were over the bridge, and the river was below them, and Juno found she had stopped breathing some time ago.` },
      { k: "scene", title: "The terminus", text: `The river terminus was the end of the line in every sense. A concrete turning loop, a shelter with no glass, and beyond it a slope of brambles and old rail sleepers going down to the water.

On the far bank, half a mile of black river away, stood the gasholders: three enormous iron drums, rusting, their frames like the ribcages of something dead. The old Lantern Works. Nobody went there. It was condemned. It was also, Mags had said, without saying anything at all, where they were going.

There was a boat. There was always going to be a boat. It was a flat-bottomed punt with an outboard motor wrapped in blankets, and a woman in a dark coat was holding it against the bank with a pole. She had no eyes, Juno thought for a second: then realised they were closed, and that the woman was listening, head tilted, the way Mags listened to the radio.

"Forty-one," the woman said. "You're light. I can hear forty-one. And a machine on your collar that's thinking very hard." She turned her face toward Juno. "I'm Spectra. You're the one with the hum."

"I'm Juno."

"I know." Spectra pushed the punt a little further out. "Kestrel's on the far side. He'll ferry in the ones who can't sit still in a boat. But the landing's in the dark and the bank's all mud and old pilings, and the floodlights on the Swing Bridge reach halfway across. He needs a light to come down to. Something he can see from three hundred metres and nobody on the bridge can. Two reds, one above the other. That's our sign. Our lantern."

"I don't have anything."

"You have a bag," said Spectra. "I can hear what's in it. A battery. Some resistors. A little bag of red LEDs that rattles when you walk." She smiled for the first time. "And you've got about twenty minutes before the sun comes up." ` },
      { k: "concept", title: "Series: one path", html: `<p>In <b>series</b>, parts sit one after another on a single path. The <b>same current</b> goes through every part, and the <b>voltages add up</b> to the supply.</p><p>Two red LEDs in series use about 1.9 + 1.9 = <b>3.8 V</b>. On 9 V, the resistor gets 9 − 3.8 = <b>5.2 V</b>. One resistor sets the current for both lights.</p><p class="hint">How would you know they really share one current? Measure the current at two different places in the string. Same number.</p>` },
      { k: "maths", title: "Twenty minutes", lead: "Turn what Kestrel needs into a current, then into a resistor. The numbers change every time.", gens: ["rangeI", "seriesV"] },
      { k: "estimate", key: "lanternR", q: "Gut feel before the Bench: two red LEDs on 9 V, about 15 mA. Roughly what resistor?", u: "Ω" },
      { k: "bench", id: "n5-lantern" },
      { k: "scene", title: "Floodlight", text: `The sign worked. Two red points, one above the other, taped to a sleeper on the bank and shaded with the cut-off end of a plastic bottle so they shone across the water and not up into the sky.

Across the river, very high, something answered. A shape against the paling clouds, wide as a car, tilting. Then it folded and dropped, and Juno lost it against the black of the gasholders, and then there was a soft thud on the bank twenty metres away and a man was walking toward her out of the brambles with his wings folding behind him like a coat being taken off.

He was younger than she'd thought. Her age, maybe. Brown skin gone grey with cold, a scar through one eyebrow, and the wings: real wings, feathered, a dark tawny brown barred with cream, too big for him and somehow exactly the right size.

"Kestrel," he said. "Nice light. Is that a pen lid?"

"Bottle."

"Nice bottle." He looked at the punt, at the forty-one, at the river. "Right. Children and anyone who can't swim, in the boat with Spectra. I'll take the ones who can hold on."

They were halfway through when the floodlights on the Swing Bridge came on.

Not the ordinary ones. These were white and hard, and they swept the water in long slow arcs, and in the middle of the bridge, where the black van had been, a tall figure was standing at the rail with her hands out of her pockets.` },
      { k: "choice", key: "c5flood", title: "The floodlights", note: 1,
        lead: "The floodlights are sweeping toward the punt. Juno can feel the bridge's power feed from here, a thick hot line in the dark. She could reach out and choke it. Brownout would feel that. Or they could wait for the sweep to pass and cross in its shadow, counting seconds.",
        options: [
          { label: "Choke the floodlights", sub: "Fast. Brownout will taste it.", set: { heat: "+1" },
            then: `She reached for the feed the way you'd reach for a rope in the dark, and pulled.

The floodlights browned, flickered and died. For a moment the whole bridge went black. Then, from the middle of it, something pulled back: a vast, hungry tug on the same line, as if someone had grabbed the other end of Juno's rope. The tall woman was looking straight across the water at her.

Juno let go. Her nose was pouring. "Go," said Kestrel, already lifting a man in his arms. "Go, go, she's got you, go." The punt's motor coughed into life and they went, in the dark, while on the bridge the floodlights fought their way back to white.` },
          { label: "Wait and count", sub: "Slower. Nobody feels a thing.", set: {},
            then: `"It sweeps every forty seconds," said Spectra, listening. "Left to right, then back. There's a shadow under the third piling. Count with me."

They counted. On thirty-eight the punt went out under the shadow of the piling, and the beam passed over the water a metre behind it, and lit nothing. On the bridge, the tall woman watched the river for a long time, and then got back into the van.` }
        ] },
      { k: "predict", lead: "Predict first. The Lanterns' sign flasher runs this loop. After two passes of loop(), how many lines say FLASH, and how many say GAP?",
        code: "void loop() {\n  for (int i = 0; i < 3; i++) {\n    Serial.println(\"FLASH\");\n    delay(150);\n  }\n  Serial.println(\"GAP\");\n  delay(1000);\n}",
        inputs: [["FLASH lines", 6], ["GAP lines", 2]],
        reveal: "<p>The <b>for</b> loop runs its body three times (i = 0, 1, 2) and then stops, because i < 3 is no longer true. So each pass of loop() prints FLASH three times and GAP once. Two passes: <b>6</b> FLASH and <b>2</b> GAP. A for loop is a counted repeat inside the bigger repeat of loop().</p>" },
      { k: "lesson", track: "code", id: "c0-4", title: "Code the chips · C0 · Loops: for and while", lead: "The sign's flasher counts with a for loop. The code track's lesson on loops is the same idea with your own LEDs, in Wokwi." },
      { k: "scene", title: "The Lantern Works", text: `The gasholders were bigger from underneath. Three iron rings the height of a cathedral, their frames rusted to lace, and below them, where the great drums had once risen and fallen on water, a dry concrete pit the size of a football pitch, roofed over with salvage and tarpaulin and, here and there, the glow of a lamp.

People were living down there. A lot of people.

They came out to meet the forty-one with blankets and soup and no questions, and Juno stood on the edge of the pit with Kestrel and watched Lark walk down the ramp with her band on red, and stop, and look around her at all the lamps and the faces and the washing lines, and switch it to yellow.

"Welcome to the Lanterns," said Kestrel. "Don't touch the wiring. It's held together with prayer and Atlas."

"Who's Atlas?"

"You'll meet him. He'll want to see your working." Kestrel stretched his wings until something in them cracked. "And the boss will want to meet you. Nobody gets the boss's attention on their first day."

"Why me, then?"

He looked at her, then, properly, the way Rook had looked at her hands. "{{heat>=2 ? Because there's a Hound on the Swing Bridge who now knows exactly what you feel like, and we'd rather you were down here than up there. | Because you built a light in twenty minutes in the dark with a bag of bits, and you did it without making a sound on the grid. Do you know how rare that is? Most of us light up like a firework every time we sneeze.}}"` }
    ],
    notebook: (p, f) => `<p>Series: same current everywhere, voltages add. Two reds = 3.8 V, so the resistor gets 5.2 V.${p.est && p.est.lanternR != null ? ` I guessed ${p.est.lanternR} Ω.` : ""}</p><p>Range 80√I ≥ 280 → I ≥ 12.25 mA. Runtime 440 ÷ I ≥ 24 → I ≤ 18.3 mA.</p><p>for (int i = 0; i < 3; i++) runs three times: 0, 1, 2.</p><p>Brownout drinks current. ${f._c_c5flood === 0 ? "I pulled on the bridge's feed and she pulled back. She knows what I feel like now." : "We crossed in the shadow of the third piling, on Spectra's count."}</p><p>The Lantern Works. Kestrel. Spectra. Somebody called Atlas who wants to see my working.</p>`,
    shard: { n: 5, title: "Memory shard #5", text: "// static_listen(): rank spikes by sharpness.\n// sharp + small + near the ground = coaxing,\n// not breaking. those are the gentle ones.\n// leave the gentle ones alone. - W" },
    transmission: ["null", "Seven trams crossed the Swing Bridge this morning, Brightwater. Trams don't carry contraband. Trams carry people. {{_c_c5flood=0 ? And someone on the far bank put the bridge lights out from half a mile away. My colleague says it tasted like copper and pennies. She'd like to meet you. | }}"],
    real: { what: "the two-light series sign on a breadboard", mate: "kestrel", note: "Saw it from the third gasholder. Two reds, steady. Best landing I've had in a month. - K" }
  });

  CH.push({ n: 6, title: "Lodestar", shape: "build", time: "an evening or two",
    teaches: { circuit: "Voltage dividers: a reference from two resistors", maths: "Divider ratios, current through the divider (M7)", code: "if and else (C0)" },
    blurb: "The man who runs the Lanterns lives behind a visor that is cracking. If it fails, he could kill everyone in the room.",
    recap: "The trams crossed. At the river terminus Juno built a series sign for a winged man called Kestrel, while a Hound called Brownout watched from the Swing Bridge. The forty-one reached the Lantern Works: a hidden town of Strays under the old gasholders.",
    blocks: [
      { k: "scene", title: "Atlas", text: `Atlas wanted to see her working.

He was waiting for her the next morning in what the Lanterns called the lab, a railway container sunk into the floor of the pit and lined with shelves, and Juno's first thought, before she could stop it, was bear. He was enormous. Seven feet, stooping under the container's roof, broad as a doorway, and furred: a thick grey-brown pelt over his face and hands and, she assumed, everywhere else, with a pair of half-moon reading glasses perched on a nose that was almost but not entirely human.

"Dr Ambrose Kell," he said, and held out a hand that swallowed hers to the wrist. His voice was soft and very precise. "I taught physics at Brightwater University for twenty-two years. Then, at forty-one, this happened to me over a single summer, and the university discovered it had always had concerns about my methods. The children here call me Atlas. I have stopped minding." He lowered himself onto a stool that complained. "Spectra tells me you built a series string in the dark in twenty minutes with a bag of salvage."

"Yes."

"Show me."

She showed him. He read her envelope of sums with the glasses on the end of his nose, and grunted twice, and once said, "Ah. Good," and once said, "No. Why?" and waited, absolutely still, while she worked out why.

"You were taught by someone patient," he said at last.

"I was taught by a machine I found in a skip."

"Then it was a patient machine." He looked at OHMI's dome, which she'd brought in her bag, and OHMI's lamp brightened a little under his gaze. "A Static Programme core. I haven't seen one since they took me off the review board. Good morning, OHMI."

"Good morning, Dr Kell," said OHMI, sounding, for the first time since Juno had known it, slightly nervous.

"You know each other?"

"Everyone who ever argued with the Directorate about the Static knows each other," said Atlas. "There used to be quite a lot of us. Now there's me." He took his glasses off. "Lodestar wants to see you. Before you go, I want you to understand what you're walking into. Orrin's Spark is in his eyes. He cannot turn it off. If he looks at a thing without the visor, the thing is pushed, very hard, like a train. When he was fourteen, his brother walked into his room without knocking." He let that sit. "His visor is failing. The shutter is meant to close by itself when his eyes flare, faster than he can blink. The sensor's reference has gone. Every day it's a little slower."` },
      { k: "scene", title: "The visor", text: `Orrin Hale sat in the dark.

That was the first thing. His room was a steel hut at the far end of the pit, with the windows painted over and a single red bulb, and he sat at a table in the middle of it with his back to the door. When he turned his head toward her, Juno saw the visor: a band of layered glass across his eyes, ruby-dark, set in a frame of scratched brass and steel with a slatted shutter behind it like a Venetian blind. One corner of the glass was cracked in a starburst. Behind the slats, very faintly, something glowed.

"Sit down," he said. "Not in front of me. To the side."

She sat to the side.

He was older than Kestrel, late thirties, his hair cropped close, a soldier's stillness to him. He had the voice of someone who had decided long ago to spend as few words as possible, because each one might be the last thing someone heard.

"Atlas says you're good. Kestrel says you're fast. Spectra says you're quiet, which matters to me more than either." He touched the frame of the visor with one finger. "The man who built this died two winters ago. He was a Stray. He was not a careful man in most things, but he was careful with this. It has a light sensor and a comparator. When the light behind the glass goes over a threshold, the comparator trips, and the shutter drops in eight milliseconds. The threshold comes from a reference voltage: three point three volts, made from the visor's nine-volt cell. The reference resistors cracked in the cold. Someone replaced them with whatever they had." He paused. "I don't know what they had. I know the shutter took forty milliseconds yesterday."

"Forty's still fast."

"A person standing in front of me dies in about ten." He said it without any weight at all, the way you'd say a bus was due. "I need it under eight. I need it to stay under eight. And I need the cell to last, because I can't take this off to change it."

OHMI said, very quietly, in her ear: "Two resistors. A divider. Don't guess."` },
      { k: "lesson", track: "maths", id: "m7", title: "Maths track · M7 · Dividers", lead: "Atlas would want you to have done this properly. The maths track's divider module builds the formula from Ohm's law, step by step, before you use it." },
      { k: "concept", title: "Two resistors sharing a voltage", html: `<p>Two resistors in series across a supply share its voltage in proportion to their sizes. The voltage at the point between them, measured from the bottom (−), is:</p><p><b>Vout = Vin × R2 ÷ (R1 + R2)</b></p><p>R2 is the bottom resistor. The current through both is Vin ÷ (R1 + R2): bigger resistors waste less battery, but the reference gets easier to disturb.</p><p class="hint">How would you know the ratio is right? 3.3 ÷ 9 = 0.367: R2 must be about 37% of the total.</p>` },
      { k: "mq", mod: "m7", n: 2, who: "atlas", lead: "Before you touch his visor, Atlas wants two dividers worked on paper. \"Numbers first,\" he says. \"Always numbers first.\"" },
      { k: "estimate", key: "visorR", q: "Gut feel: for a 3.3 V reference from 9 V at about half a milliamp, roughly what total resistance (R1 + R2)?", u: "kΩ" },
      { k: "bench", id: "n6-visor" },
      { k: "scene", title: "Eight milliseconds", text: `They tested it with a torch.

Atlas held the torch. Juno held a phone, filming at slow motion, pointed at the visor from the side. Orrin sat perfectly still, facing the painted-over wall, and Atlas shone the torch into the gap at the visor's edge where the sensor sat, and the slats dropped.

On the phone, frame by frame, it took six frames. At 240 frames a second, that was twenty-five milliseconds.

"No," said Atlas, quietly. "It's not the reference. The reference is perfect. Three point two six volts, I measured it."

Juno looked at the frames again. The slats didn't start to move for five frames. Then they snapped shut in one.

"It's the comparator," she said. "It's waiting. The reference is right, but the comparator's still deciding." She took the visor's side panel off with Orrin sitting there, very carefully, her hands not quite steady. Inside, beside the two new resistors, sat a chip with eight legs, and on its legs, someone had soldered a tiny capacitor straight across the input.

"That's a filter," said Atlas. "Somebody's slowed it on purpose."

"Somebody," said Orrin, from behind the visor, very still, "who has been in this room."

Juno thought of a nail cut to length in a fuse holder. She didn't say anything. She took the capacitor off with the iron, and Atlas shone the torch again, and the slats dropped in two frames.

Orrin let out a breath that he seemed to have been holding for two years.

"Thank you," he said. Then, after a while, still facing the wall: "Why haven't you registered? Atlas says you've never been tested."

"I didn't think it counted."` },
      { k: "choice", key: "c6why", title: "Orrin's question",
        lead: "Orrin waits. He'll remember what you say. Why hasn't Juno registered?",
        options: [
          { label: "\"Because it's mine.\"", sub: "It's nobody's business what she is.", set: { juno_why: "mine" },
            then: `"Because it's mine," said Juno. "Whatever it is. It's not theirs."

Orrin was quiet for a long time. "That's the only answer I've ever believed," he said.` },
          { label: "\"Because I was scared.\"", sub: "The truth.", set: { juno_why: "scared" },
            then: `"Because I was scared," said Juno. "Of the vans. Of what they do. Of being a thing on a list."

"Good," said Orrin. "Scared people are careful. Careful people live." He turned his visor toward the wall again. "Stay scared."` },
          { label: "\"Because I didn't believe it.\"", sub: "It was a knack. Everyone has a knack.", set: { juno_why: "denial" },
            then: `"Because I didn't believe it," said Juno. "It was a knack. I could feel when a fuse would go. Everyone's got something."

"Not everyone," said Orrin. "Not like you." He was quiet. "You'll have to believe it soon. They already do."` }
        ] },
      { k: "predict", lead: "Predict first. The visor's backup code reads the light sensor and decides. For the readings 120, then 610, what does it print? Type 1 for OPEN and 2 for SHUT, for each.",
        code: "int threshold = 512;\n\nvoid check(int light) {\n  if (light > threshold) {\n    Serial.println(\"SHUT\");\n  } else {\n    Serial.println(\"OPEN\");\n  }\n}\n\n// check(120); check(610);",
        inputs: [["Reading 120 (1 = OPEN, 2 = SHUT)", 1], ["Reading 610 (1 = OPEN, 2 = SHUT)", 2]],
        reveal: "<p><b>if</b> asks a question; the code in its braces runs only when the answer is true. <b>else</b> runs when it's false. 120 is not more than 512, so OPEN. 610 is, so SHUT. Exactly one of the two branches runs, every time.</p>" },
      { k: "scene", title: "Rook", text: `When she came out of Orrin's hut, someone was leaning on the rail at the top of the ramp, shuffling a deck of cards one-handed.

"Told you you'd need a better battery," said Rook.

"You're a Lantern."

"I'm a lot of things, love. Today I'm a Lantern." He flicked the top card off the deck and caught it between two fingers without looking, and for half a second it glowed, faintly, along its edge, like a coal you blow on. Then the glow went out. "Rook Calloway. Charmed. Orrin let you take his visor apart with him sat in it?"

"Yes."

Rook whistled, long and low. "Then you're in, whether you like it or not." He tucked the card behind her ear. It was warm. "Jack of hearts again. Lucky card. Don't throw it at anybody."` }
    ],
    notebook: (p, f) => `<p>Divider: <b>Vout = Vin × R2 ÷ (R1 + R2)</b>. 3.3 from 9 → R2 is about 37% of the total. Current 9 ÷ (R1 + R2): 0.2 to 1 mA.${p.est && p.est.visorR != null ? ` I guessed ${p.est.visorR} kΩ in total.` : ""}</p><p>if / else: one branch runs, never both.</p><p><b>Someone put a capacitor across the comparator's input to slow Orrin's shutter down.</b> Someone has been in his room. The same someone as the nail?</p><p>Atlas: Dr Ambrose Kell. Orrin Hale: Lodestar. Rook is a Lantern. I told Orrin ${f.juno_why === "mine" ? "it's mine" : f.juno_why === "scared" ? "I was scared" : "I didn't believe it"}.</p>`,
    shard: { n: 6, title: "Memory shard #6", text: "// reference_ok(): never trust a threshold\n// you didn't measure yourself.\n// people will tell you the number. measure it. - W" },
    transmission: ["latch", "// visor_t lodestar;\n// lodestar.shutter_ms = 8;\n// hm. someone fixed it.\n// noted.\n// L."],
    real: { what: "a two-resistor 3.3 V reference from a 9 V battery, measured on a meter", mate: "lodestar", note: "Two frames. I counted. Thank you. - O.H." }
  });

  CH.push({ n: 7, title: "Lantern Night", shape: "build", time: "a weekend",
    teaches: { circuit: "Parallel branches, each with its own resistor", maths: "Battery budgets: mAh ÷ hours (M8)", code: "for loops and timing in Wokwi (C0)" },
    blurb: "Brightwater's costume parade goes ahead, against orders, as cover for moving forty people out of Quiet Zone 3. Kestrel flies in the open, disguised as a lantern bird.",
    recap: "At the Lantern Works Juno met Atlas, a furred former professor, and Orrin Hale, Lodestar, whose eyes can kill. She built his visor a new reference from two resistors, and found that someone had deliberately slowed his shutter.",
    blocks: [
      { k: "scene", title: "Lantern Night", text: `Lantern Night had been Brightwater's for three hundred years.

On the last Saturday in October the whole city came out in costumes made from paper and wire and light, and walked from the cathedral to the river carrying lanterns on poles, and burned a great wicker heron on the water to see the winter in. The Directorate had banned it the year the Act passed. Gatherings over fifty. Unlicensed lights. Masks.

This year, nobody had told the city that.

"It started in the Zones," said Relay. Relay was a voice on the radio in Juno's ear, fifteen years old by the sound of it, fast and dry, and Juno had not met her yet. "Quiet Zone 3 started making lanterns three weeks ago. Then the east side. Then everyone. The Directorate can't arrest half a million people in costume, so they're pretending it's licensed. Which means tonight, for about four hours, there will be a crowd of half a million people in masks, with lights, walking through every checkpoint in the city."

"Which means," said Orrin, from the other side of the lab table, "that forty people from Quiet Zone 3 can walk out of the Zone in costume, through the Lantern Gate, and keep walking."

"With a guide overhead," said Kestrel. He was grinning. He was always grinning, Juno was learning, when he was frightened. "In the open. In costume. As a lantern bird. There'll be a hundred people dressed as birds tonight. Paper wings with lights in. Nobody looks up at a bird."

"They'll look up at a bird that's actually flying."

"Not if it's lit like a parade costume," said Kestrel. "Red on the left tip, green on the right, white at the tail. Like the old planes. Everyone'll think it's a puppet on a wire." He spread his wings in the narrow container and knocked three jars off a shelf. "Sorry, Atlas. Twelve hours. One battery. Can you do it?"

Juno looked at the battery he'd put on the table: a flat 3.7 V cell, the kind from an old phone, labelled 500 mAh with a strip of masking tape that said 400 REALLY in Atlas's handwriting.

"Three colours," said OHMI, in her ear. "Three forward voltages. One cell. One resistor will not do."` },
      { k: "concept", title: "Parallel: many paths", html: `<p>In <b>parallel</b>, each part has its own path straight across the supply. Every branch gets the <b>full voltage</b>, and the branch currents <b>add up</b> to what the battery supplies.</p><p>So each LED gets its own resistor, sized for its own forward voltage: <b>R = (3.7 − Vf) ÷ I</b>. Then add the three currents and check the cell will last.</p><p class="hint">How would you know the battery will last? Hours = mAh ÷ total mA.</p>` },
      { k: "maths", title: "The budget", lead: "Twelve hours on one cell. Work the budget before the design.", gens: ["budget", "kcl"] },
      { k: "mq", mod: "m8", n: 1, title: "Maths track · M8 · Batteries", lead: "One from Atlas's shelf: how long a real battery really lasts." },
      { k: "bench", id: "n7-wings" },
      { k: "scene", title: "The tail", text: `The navigation lights were steady, and steady was wrong.

"Real ones strobe," said Kestrel. "The white at the tail. Two quick flashes, then a rest. If it's steady, anyone who's ever seen a plane will know it's not one. If it flashes like a plane, they'll think it's a very good costume."

"Then it needs a chip," said OHMI. "And you need to count."` },
      { k: "wokwi", lead: "Prototype the tail strobe in Wokwi. Finish the TODOs with a for loop: two quick 50 ms flashes, then rest so each burst starts once a second.",
        url: "https://wokwi.com/projects/new/arduino-uno", starter: STARTER7, solved: SOLVED7, placeholder: "NAV ON\nSTROBE 0\nSTROBE 1000\n…",
        how: `<ol><li>Open Wokwi and paste the sketch.</li><li>Add three <b>LEDs</b> (red, green, white) with a resistor each, on pins <b>9</b>, <b>10</b> and <b>11</b>, cathodes to GND.</li><li>Finish the TODOs, run it for about five seconds, then copy the Serial Monitor and paste it below.</li></ol>`,
        hints: ["A for loop that runs twice: for (int i = 0; i < 2; i++) { … }.", "Inside it: WHITE HIGH, delay(50), WHITE LOW, delay(50).", "The two flashes take 2 × 100 = 200 ms. The rest after the loop makes up the other 800."],
        worked: "<p>Three flashes of 100 ms on and 100 ms off, every 2 seconds, would be: <code>for (int i = 0; i < 3; i++) { … delay(100); … delay(100); }</code> then <code>delay(1400);</code>, because 3 × 200 = 600 and 2000 − 600 = 1400. Yours is two flashes of 50 and 50, every 1000 ms.</p>",
        check: checkStrobe },
      { k: "scene", title: "Brandt", text: `Sergeant Ilse Brandt of the Warden Service stood on the steps of the cathedral with her hands behind her back and watched half a million people walk past her in masks.

She had been told to observe. She was observing.

She observed that the crowd was mostly harmless: families, students, old men in paper crowns. She observed that the Quiet Division had put Hounds on every bridge, and that the people walking past the Hounds did not look at them, the way you don't look at a dog that might bite. She observed a little girl in a cardboard heron mask, holding her mother's hand, with something on her wrist that was not a Tag. A strap from a camera bag, and a little printed pod, and three lights, one of them lit. Green.

Brandt had seen four of those tonight. Five. Homemade. Not registered. Not reporting to anything at all.

Someone was making their own Tags.

She looked up, because a man next to her was pointing, and saw a lantern bird pass over the cathedral spire. A big one, wings as wide as a car, red light on its left tip, green on its right, and at its tail a white light that flashed twice and rested, flashed twice and rested, exactly like the old planes that used to come into Brightwater airport when she was a girl.

Lovely costume, said the man next to her. You'd swear it was real.

Brandt watched it until it was gone over the river. Then she took out her notebook and wrote, in small neat capitals: LANTERN BIRD. CONFIRM.` },
      { k: "choice", key: "c7gate", title: "The Lantern Gate", note: 1,
        lead: "At the Lantern Gate a Warden's scanner is reading the crowd as it passes, and three of the forty from Quiet Zone 3 have Tags that will light it up. Juno is five metres from the scanner. She could make it blind for ten seconds. Or Rook has a different idea, involving cards.",
        options: [
          { label: "Blind the scanner", sub: "Ten seconds. A spike the Static can't miss.", set: { heat: "+1" },
            then: `She did it without thinking, the way you'd catch a falling glass. The scanner whined and blanked. The three walked through. Rook, beside her, said "Oh, love," very softly, and put his hand on her shoulder and steered her into the crowd, away, away, and behind them she heard a Warden's radio say: "Spike at the Lantern Gate. Same signature as Corder Road. Same one."` },
          { label: "Let Rook do it", sub: "A distraction, not a Spark.", set: { rook_gate: 1 },
            then: `Rook stepped out of the crowd and fanned a deck of cards in the Warden's face like a stage magician. "Pick a card, officer. Any card." The Warden, against every instinct and all his training, looked. By the time he looked back at his scanner, the three had passed. "Was it the queen of spades?" said Rook. "It's always the queen of spades." It was. The Warden laughed in spite of himself. Juno didn't breathe until they were through.` }
        ] },
      { k: "scene", title: "The heron burns", text: `At midnight they burned the heron on the river.

Juno watched it from the roof of the third gasholder, with Spectra on one side of her and Kestrel on the other, his wings folded and his strobe still flashing faintly at his back because nobody had remembered to turn it off. Forty people from Quiet Zone 3 were in the pit below them, eating soup. Down on the water the great wicker bird went up in a column of sparks, and across the whole black city, from every bridge and street, half a million paper lanterns lifted on their poles.

"Every year," said Spectra, "I can hear it. The fire. All those people breathing in at once." She turned her face toward Juno. "You did good tonight."

"{{_c_c7gate=0 ? I lit up the gate. | Rook did the gate.}}"

"{{_c_c7gate=0 ? You did. They'll have heard. That's three times now, isn't it? Corder Road, the bridge, the gate. Atlas will want a word about that. | He did. It's what Rook's for. Don't let him tell you otherwise.}}"

Kestrel reached over and switched off his own strobe. "Nobody looks up at a bird," he said. Then, quietly: "Somebody did tonight. On the cathedral steps. A Warden with a notebook. I saw her write something down."` }
    ],
    notebook: (p, f) => `<p>Parallel: every branch gets the full voltage. Each LED its own resistor. Currents add: 12 h on 400 mAh means ≤ 33.3 mA in total.</p><p>Strobe: for loop, 2 × (50 + 50) = 200 ms, then rest 800.</p><p>Homemade bands at Lantern Night. Not just ours any more.</p><p>A Warden on the cathedral steps wrote something down when Kestrel flew over. ${f._c_c7gate === 0 ? "And I blinded the scanner at the Lantern Gate. Spectra counted: three times now." : "Rook did the gate with the queen of spades."}</p>`,
    shard: { n: 7, title: "Memory shard #7", text: "// crowd_mode: when density > 4/m2, stop\n// reporting individuals. a crowd is not a threat.\n// (they removed this in rev 5.) - W" },
    transmission: ["null", "What a beautiful night, Brightwater. Half a million lanterns. You didn't need permission after all. Do enjoy it. {{heat>=3 ? Oh, and to my little friend on the east side: three times now. I'm not angry. I'm curious. | }}"],
    real: { what: "the three-colour wing lights, or the strobe on a real board", mate: "kestrel", note: "Someone on the bridge shouted 'nice puppet' at me. Best compliment I've ever had. - K" }
  });

  CH.push({ n: 8, title: "Wirelight", shape: "gauntlet", time: "a weekend",
    teaches: { circuit: "Junctions: current in equals current out (KCL)", maths: "Kirchhoff's current law; adding branch currents (M6)", code: "Functions that return a value (C0)" },
    blurb: "The Wardens come to the launderette. What happens to Mags depends on how loud Juno has been. Then the Lanterns ask her a question.",
    recap: "Lantern Night: Juno built Kestrel's three-colour wing lights and a strobe for his tail, and forty people walked out of Quiet Zone 3 in costume. A Warden on the cathedral steps wrote LANTERN BIRD in her notebook.",
    blocks: [
      { k: "scene", title: "Three in the morning", text: `They came for the launderette at three in the morning, five days after Lantern Night.

Juno was there because she had gone back. She had told the Lanterns she needed her tools, which was true, and she had told herself she needed to see Mags, which was truer. She was asleep on the workshop floor with OHMI on the shelf when the drones came down over Fennick Street, low, three of them, their red lamps flooding the yard.

{{heat>=3 ? OHMI said, in the dark, very calmly: \"Juno. They're not sweeping. They're landing. They know which building.\" | OHMI said, in the dark, very calmly: \"Juno. Drones. They're sweeping the parade, building by building. They don't know which one.\"}}

Downstairs, the launderette was full. Eleven people in the cellar, Strays waiting for the next crossing. Mags in her chair by the dryers with Felix asleep across her lap and her stick against the wall.

Juno went down the stairs four at a time.

"Cellar," said Mags, before she could speak. She was on her feet, and she was very old suddenly, and very calm. "The hatches to the river tunnel. Both of them. The marker lights are dead, I knew they were going, I was going to ask you. Without the lights nobody can find the hatches in the dark, and if they put the lights on down there the drones will see it through the grates." She pushed something into Juno's hands. A ring of keys, heavy, a hundred keys. "Two reds. Low. A battery. You know how."

"Mags, come down with us."

"Somebody has to open the door," said Mags, "or they'll break it, and then they'll look for why." She put Felix into Juno's arms. "Take him. He's not on any list tonight. He's asleep upstairs, as far as anyone knows."` },
      { k: "mq", mod: "m6", n: 2, title: "Maths track · M6 · Kirchhoff", lead: "Down the cellar steps, in the dark, with a child asleep on your shoulder. Current into a junction equals current out. Work two quickly." },
      { k: "estimate", key: "hatchI", q: "Gut feel: two red markers on 9 V, one on 470 Ω and one on 680 Ω. What does the shared return wire carry, roughly?", u: "mA" },
      { k: "bench", id: "n8-hatches" },
      { k: "bug", lead: "Bug hunt: the waystation's old marker checker says the return carries 15 mA. Your meter says 25. Tap the line that's lying.",
        code: RETURNS, bad: 3, patchHint: "It returns one of its inputs, not the total it just worked out.",
        why: "Line 4 returns <b>hatchA</b>, one branch, instead of <b>total</b>, the sum. The function works the right number out on line 3 and then throws it away. A function hands back whatever follows <code>return</code>, and nothing else.",
        hints: ["The function's name promises the return current. What should that be?", "Line 3 works out the right answer. Does anything use it?", "Read what follows the word return."],
        wrong: { 1: "That line names the function and its two inputs. Fine.", 2: "That's the right sum: current in equals current out.", 8: "That calls the function with 15 and 10. The inputs are right.", 9: "That prints whatever the function handed back. The problem's earlier." } },
      { k: "scene", title: "The door", text: `The markers came up in the cellar, two small red eyes at floor level in the far wall, one above each hatch, and eleven people who had been crouched in the dark breathing too fast stood up and moved toward them without a word.

Juno held Felix and counted them down the hatches. Lark's mother. The bus driver. The man with the burnt hand. Eleven.

Above them, through the floor, she heard the front door.

Mags's voice, high and querulous and seventy-one: "It's three in the morning, young man, do you know what time it is?" Boots. A lot of boots. A woman's voice, quiet, level, that Juno had never heard before and somehow knew: "Mrs Achterberg. Sergeant Brandt, Warden Service. We're looking for a young woman who lives upstairs."

{{heat>=3 ? \"She moved out,\" said Mags. \"Last week.\"\n\n\"Her signature was on Fennick Street at nine fifty-two on the Quiet Night,\" said the level voice. \"At the Corder Road checkpoint the next night. On the Swing Bridge. At the Lantern Gate. I have been following her around this city for a month, Mrs Achterberg. I know what she feels like. She's here.\"\n\nThere was a pause. Then Mags said, quite clearly, loud enough to carry down through the floorboards: \"Then you'd better arrest me instead, hadn't you, because you're not going down those stairs.\"\n\nJuno heard the stick fall over. She heard a scuffle, and a man swear, and Mags say \"Get your hands off me, I was laying cable in this city before your mother was born,\" and then the front door, and the van. | \"She moved out,\" said Mags. \"Last week. Owes me rent.\"\n\n\"We're searching every building on the parade,\" said the level voice. \"Not just yours. Don't take it personally.\"\n\nBoots on the stairs, in the workshop, overhead. Juno held her breath and Felix's head against her shoulder. The boots came down again. A pause in the hallway, by the cellar door.\n\n\"What's down there?\"\n\n\"The boiler,\" said Mags, \"and twelve years of lint. Go on, have a look, I'll fetch you a mask.\"\n\nAnother pause. Then the boots went out, and the door closed, and the van went on to the next building, and the next.}}

When the hatch closed over her head and the river tunnel's cold breath came up around her, Juno was still holding the keys.` },
      { k: "scene", title: "The question", text: `{{heat>=3 ? They took Mags to the District Seven holding centre. By morning, according to Relay, who could hear the Wardens' radios the way other people heard birds, she had been moved. By evening, she was not on any list at all.\n\nFelix did not ask where his grandmother was. He sat on the edge of the pit at the Lantern Works with his band on red, and would not let anyone near him but Juno.\n\nJuno did not cry. She sat in the lab with her hands flat on the table and did sums, any sums, the same three sums, until Atlas took the pencil gently out of her fingers. | Mags came to the Lantern Works the next night, by the river tunnel, with her stick and a carrier bag and Felix's school jumper. The Wardens had searched every house on Fennick Street and found nothing, and had gone away irritated, and Mags had made them tea while they did it.\n\n\"They were looking for you,\" she told Juno. \"Not by name. They don't have your name. But they were looking.\" She lowered herself onto a crate. \"They'll be back. I'm too old to be anywhere they're looking. I'm staying here a while.\"}}

That night Orrin came to find her.

He stood at the top of the ramp in his visor, and the whole pit went quiet when he did, the way it did whenever Orrin walked anywhere. He did not come close. He never came close.

"The Lanterns don't recruit," he said. "People come, or they don't. We feed them, and we hide them, and when they're ready we move them on. Some stay. The ones who stay take a name, because the Directorate has our real ones, and a name they didn't give us is the only thing we have that's ours." He paused. "Atlas wants you to stay. Kestrel wants you to stay. Spectra says you'll stay whether we ask or not. Rook has opened a book on it."

"What do you want?"

"I want you to choose," said Orrin. "Not because you're scared, and not because you owe us. Because you'd choose it anyway." He turned his visor toward her, and behind the ruby glass, very faintly, something glowed. "You can work for us without joining. We'd pay you in food and parts and a place to sleep. You wouldn't have to take a name. You wouldn't have to be one of us when they come."` },
      { k: "choice", key: "c8join", title: "Orrin's offer",
        lead: "Join the Lanterns and take a name, or work for them as a free hand: paid, sheltered, and not quite one of them. Both keep Juno in the story. They change who stands beside her, and what she's called.",
        options: [
          { label: "Join. Take the name.", sub: "Wirelight.", set: { joined: 1, codename: "Wirelight" },
            then: `"I'll stay," said Juno.

Orrin nodded, once. "Kestrel," he said, without raising his voice, and from the shadows at the bottom of the ramp Kestrel said "Yes, boss?" in a voice that had obviously been there the whole time. "Tell Rook he owes you twenty."

It was Spectra who gave her the name, later, sitting on the roof of the third gasholder in the dark.

"When you walk past a wire," she said, "I can hear it. It brightens. Like it's glad to see you." She thought about it. "Wirelight."

"That's a terrible name."

"It's a perfect name. Everyone hates their name for a week. Then it's theirs."` },
          { label: "Work for them, freelance.", sub: "Paid, sheltered, her own woman.", set: { joined: 0 },
            then: `"I'll work for you," said Juno. "I'll build whatever you need. But I'm not taking a name. Not yet."

Orrin was quiet. Then he nodded. "That's an honest answer. Atlas will be disappointed. Rook will be richer." He turned to go, and stopped. "The offer doesn't expire. When you want a name, ask Spectra. She's good at them."

The Lanterns called her "the engineer" after that, in the same tone of voice that they called Atlas "the doctor". It wasn't a name. It was close.` }
        ] },
      { k: "scene", title: "Report", text: `DIRECTORATE OF PUBLIC SAFETY · QUIET DIVISION · FIELD NOTE

Officer: Sgt I. Brandt, Warden Service, District Seven.

Re: Fennick Street. The east side signature.

{{heat>=3 ? Search of 14 Fennick Street (Achterberg's Wash & Fold) on the 3rd. Subject not found. Proprietor, Margaretha Achterberg, 71, retired grid engineer, detained for obstruction. Proprietor transferred to Quiet Division custody at 07:00 on the 4th, against my recommendation. I have asked where she is. I have not been told.\n\nThe subject's signature has appeared four times: Fennick Street, Corder Road, the Swing Bridge, the Lantern Gate. Each time short, sharp, close to the ground. She coaxes. She does not break. In nine years I have not seen a Spark so gentle with machines.\n\nI think she is a technician. I think she is the one rebuilding the trams, the visors and the homemade Tags. I think she is with the Lanterns.\n\nI think she is very young. | Search of the Fennick Street parade on the 3rd. Nothing found. The east side signature is too faint to place: one or two spikes in a month, short and sharp, then nothing. Whoever it is has learned to be quiet.\n\nI think whoever is rebuilding the trams, the visors and the homemade Tags is working without using a Spark at all. With a meter and a pencil. I didn't know that was possible. I'm not sure the Quiet Division knows it either.\n\nI think she is with the Lanterns.}}

Response (Quiet Division, 03:12): Noted. Stand down. Latch will find her.` }
    ],
    notebook: (p, f) => `<p><b>Current into a junction equals current out.</b> Hatch A on 470 Ω ≈ 14.7 mA, hatch B on 680 Ω ≈ 10.3 mA, the return carries both: ≈ 25 mA.${p.est && p.est.hatchI != null ? ` I guessed ${p.est.hatchI} mA.` : ""}</p><p>A function hands back what follows <code>return</code>. The old checker returned hatch A, not the total.</p><p>${f.heat >= 3 ? "<b>They took Mags.</b> Brandt said she'd followed my signature around the city for a month. Four spikes. I did that. Felix won't let go of my hand." : "The Wardens searched every house on the parade and found nothing. Mags came across the river with her stick and a carrier bag."}</p><p>${f.joined ? "I'm a Lantern. Spectra named me <b>Wirelight</b>." : "I'm working for the Lanterns. Not one of them. Not yet."}</p>`,
    shard: { n: 8, title: "Memory shard #8", text: "// rev 5 notes (not mine):\n//   + targeting mode\n//   + collar handshake\n//   - crowd_mode\n//   - leave_gentle_ones_alone\n// they called the new watchdog LATCH.\n// I'm so sorry. - W" },
    transmission: (f) => f.heat >= 3 ? ["null", "We have a guest, Brightwater. An old woman who used to lay the cables under your feet. She has a great many keys and she won't tell us what any of them open. I wonder who'll come for her."] : ["null", "A quiet week on the east side. Nobody found, nothing broken. I don't like quiet. Quiet is someone being careful."],
    real: { what: "two parallel markers with a meter in the shared return wire", mate: "atlas", note: "Your meter read the sum. Kirchhoff would be pleased. So am I. - A.K." }
  });

  const JOBS = {
    5: [["radar-sense-band", "Spectra", "A band that buzzes when something's close behind me. I hear most things. Not everything."],
        ["flex-pcb", "Kestrel", "Something thin enough to lie along a wing bone without me feeling it."],
        ["led-cuffs", "A boy in the pit", "Lights on my wrists that go with the music. There's a fiddle down here every night."]],
    6: [["optic-visor", "Lodestar", "The visor works. When you're ready, build me a second. I'd like to never be one cracked lens from killing someone."],
        ["tricorder", "Atlas", "A pocket scanner: temperature, light, magnetic field. I want to measure the collars when we find one."],
        ["kicad-led-badge", "Atlas", "A real board, not a breadboard. Draw it properly in KiCad. Everything you build for us should be repairable by someone else."]],
    7: [["led-wings", "Kestrel", "Paper wings were a disguise. Next year I want proper ones: LEDs along every feather."],
        ["cyber-mask", "Rook", "A mask that changes my voice. For the stage. And for other things."],
        ["mood-clips", "Lark", "Hair clips that glow the colour of my band, so people can see it from behind."],
        ["led-jacket", "A Lantern Night drummer", "A jacket that lights up with the drum. Next year we march again."],
        ["brainwave-helmet", "A student in a paper crown", "A helmet that glows when I'm concentrating. Very scientific. Very fancy dress."]],
    8: [["comm-hub", "Relay", "A little hub for the waystations, so they can call the Works without a phone the Static can hear."],
        ["energy-monitor", "Mags", "{{heat>=3 ? Mags left a note in the keys: 'Keep an eye on what the Works is drawing. If the meter jumps, they'll see it.' | Watch what the Works is drawing from the grid, love. If the meter jumps, they'll see it.}}"],
        ["zigbee", "Mags", "Switches for the waystations that don't talk to the Directorate's network."]]
  };

  N.add(CH, JOBS);
})();
