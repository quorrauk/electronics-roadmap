// Sparkfall, the novel. The last of the old stand-alone Bench missions, written into the story:
// reading resistor bands (chapter 2), sharing heat between two resistors and the fused belt (chapter 3).
// These blocks go at the END of their chapters, because saved progress counts blocks by position.
(function () {
  const N = EB.SFN;
  const W = (a, b) => ({ t: "wire", a, b });
  const cur = (res, i) => Math.abs(res.cur[i] || 0);
  const parts = (d, t) => d.comps.map((c, i) => [c, i]).filter(([c]) => c.t === t);
  const batI = (d) => parts(d, "bat").reduce((s, [, i]) => s + cur(d.res, i), 0);
  const anyBlown = (d) => d.comps.some((c) => c.blown);
  const lampPct = (d) => parts(d, "lamp").map(([c, i]) => (c.blown ? 0 : (cur(d.res, i) ** 2 * EB.Sim.lampR(c)) / (c.p || 0.5)));
  const row = (label, value, ok, need) => ({ label, value, ok: !!ok, need });
  const mA = (a) => +(Math.abs(a) * 1000).toFixed(1);
  const fI = (a) => EB.Sim.fmtI(a), fR = (r) => EB.Colour.fmt(r);
  const ring = (v, top, part) => [{ t: "bat", a: [1, 2], b: [1, 3], v }, W([1, 2], [1, 1]), ...top, W([3, 1], [4, 1]), W([4, 1], [4, 2]), part, W([4, 3], [4, 4]), W([4, 4], [1, 4]), W([1, 4], [1, 3])];
  const swTo = (on) => (c) => { if (c.t === "sw") c.on = on; };

  // "was": the old mission with the same spec. Its saved design starts on the Bench.
  Object.assign(N.BENCH, {
    "n2-bands": { was: "bands", cols: 6, rows: 7, tools: ["wire", "bat", "res", "led"], bats: [9], leds: ["red"],
      goal: "Light the yard latch from a 9 V battery with one red LED, so dim that it shows from an arm's length and not from the sky. Three resistors are left in the bag. A: yellow, violet, red, gold. B: brown, black, red, gold. C: red, red, brown, gold. Fit the right one.",
      spec: ["One resistor, with the value of A, B or C", "One red LED, lit", "LED current between 1.2 mA and 1.8 mA", "Nothing burnt out"],
      hints: ["The first two bands are digits and the third says how many zeros to add. Gold is the tolerance, never a digit.", "Work out all three values, then the current each one gives: I = (9 − 1.9) ÷ (R + 12), counting the LED's own 12 Ω.", "Yellow is 4, violet is 7, red means two zeros. Select the resistor on the Bench and set that value."],
      stuck: "<p><b>OHMI, a worked version with different numbers.</b> Orange, orange, red, gold. Orange is 3, so the digits are 33. Red means two zeros: <b>3,300 Ω</b>. On 5 V with a red LED, I = (5 − 1.9) ÷ (3,300 + 12) = 3.1 ÷ 3,312 = <b>0.94 mA</b>. Now read A, B and C, and find which one lands between 1.2 and 1.8 mA on 9 V.</p>",
      patch: () => ring(9, [{ t: "res", a: [1, 1], b: [2, 1], v: 4700, w: 0.25 }, W([2, 1], [3, 1])], { t: "led", a: [4, 2], b: [4, 3], col: "red" }),
      predict: { label: "LED current", u: "mA", get: (d) => { const l = parts(d, "led")[0]; return l ? mA(cur(d.res, l[1])) : 0; } },
      check(d) {
        const rs = parts(d, "res"), leds = parts(d, "led"), L = leds[0], I = L && !L[0].blown ? cur(d.res, L[1]) : 0;
        return [row("Resistor", rs.length === 1 ? fR(rs[0][0].v) : rs.length + " resistors", rs.length === 1 && [4700, 1000, 220].includes(rs[0][0].v), "A, B or C"),
          row("LED", leds.length === 1 && I > 0.0005 ? "red, lit" : "not lit", leds.length === 1 && I > 0.0005, "one red LED"),
          row("LED current", fI(I), I >= 0.0012 && I <= 0.0018, "1.2–1.8 mA"),
          row("Burnt parts", anyBlown(d) ? "yes" : "none", !anyBlown(d), "none")];
      } },
    "n3-heat": { was: "heat", cols: 6, rows: 7, tools: ["wire", "bat", "res"], bats: [9],
      goal: "Build a test load for the new supply. It must draw 22 mA to 28 mA from 9 V all night, using quarter-watt resistors that each stay at or under 125 mW.",
      spec: ["Exactly two resistors, in series, so they share the job", "Current between 22 mA and 28 mA", "Each resistor at or under 125 mW", "Nothing burnt out"],
      hints: ["Start with the total: R = 9 ÷ I. For 25 mA, that's 360 Ω.", "In series the same current goes through both. Heat in each one is P = I² × R, so equal resistors share the heat equally.", "Split 360 Ω into two equal E12 values. Check the current, then check I² × R for one of them."],
      stuck: "<p><b>OHMI, a worked version with different numbers.</b> A load of 20 mA on 12 V needs 12 ÷ 0.020 = 600 Ω. One resistor would turn 12 × 0.020 = 240 mW into heat: too hot for ¼ W. Two 300 Ω parts would each get half, 120 mW. The nearest E12 value is 330 Ω: I = 12 ÷ 660 = 18.2 mA, and 0.0182² × 330 = <b>109 mW</b> each. Now yours: about 25 mA on 9 V.</p>",
      patch: () => ring(9, [{ t: "res", a: [1, 1], b: [2, 1], v: 180, w: 0.25 }, W([2, 1], [3, 1])], { t: "res", a: [4, 2], b: [4, 3], v: 180, w: 0.25 }),
      predict: { label: "Current from the supply", u: "mA", get: (d) => mA(batI(d)) },
      check(d) {
        const rs = parts(d, "res"), I = batI(d), P = rs.map(([c, i]) => cur(d.res, i) ** 2 * c.v);
        const same = rs.length === 2 && I > 0.001 && rs.every(([, i]) => Math.abs(cur(d.res, i) - I) < 0.0005);
        return [row("Two resistors in series", same ? "yes" : rs.length + " resistors" + (rs.length === 2 ? ", not one path" : ""), same, "one path, same current"),
          row("Current", fI(I), I >= 0.022 && I <= 0.028, "22–28 mA"),
          row("Hottest resistor", P.length ? (Math.max(...P) * 1000).toFixed(0) + " mW" : "–", P.length === 2 && P.every((p) => p <= 0.125), "≤ 125 mW each"),
          row("Burnt parts", anyBlown(d) ? "yes" : "none", !anyBlown(d), "none")];
      } },
    "n3-fuse": { was: "fuse", cols: 6, rows: 7, tools: ["wire", "bat", "lamp", "fuse", "sw"], bats: [9], lamps: [12], fuses: [0.05, 0.1, 0.25, 0.5, 1, 3],
      goal: "Build Mags's belt: a 9 V battery feeding a 12 V, 0.5 W lamp through a fuse. The switch stands in for her keys: put it where they would short the lamp, and leave it open for normal use.",
      spec: ["Normal use: lamp lit, at least 50% power", "Fuse rating at least 1.25 times the normal current", "Fuse rating no more than twice the normal current, so it blows fast", "Keys across the lamp (switch closed): the fuse blows and nothing else is damaged"],
      hints: ["Every path the current can take has to go through the fuse, so it belongs right next to the battery.", "The keys go across the lamp, side by side with it. Closing that switch gives the current a path with almost no resistance.", "The lamp is 12² ÷ 0.5 = 288 Ω, so on 9 V it takes 9 ÷ 288. Work out 1.25 times that and twice that, then look at the fuses."],
      stuck: "<p><b>OHMI, a worked version with different numbers.</b> A 6 V battery feeds a 6 V, 0.5 W lamp. R = 36 ÷ 0.5 = 72 Ω, so I = 6 ÷ 72 = <b>83 mA</b>. The fuse must be at least 1.25 × 83 = 104 mA and at most 2 × 83 = 167 mA. From 100, 160 and 250 mA, only <b>160 mA</b> fits. Now yours: 9 V and a 288 Ω lamp.</p>",
      patch: () => ring(9, [{ t: "fuse", a: [1, 1], b: [2, 1], v: 0.05 }, W([2, 1], [3, 1])], { t: "lamp", a: [4, 2], b: [4, 3], v: 12, p: 0.5 }).concat([W([4, 2], [5, 2]), { t: "sw", a: [5, 2], b: [5, 3], on: false }, W([5, 3], [4, 3])]),
      predict: { label: "Lamp current in normal use", u: "mA", get: (d, V) => { const n = V(swTo(false)), l = parts(n, "lamp")[0]; return l ? mA(cur(n.res, l[1])) : 0; } },
      check(d, V) {
        const norm = V(swTo(false)), fault = V(swTo(true)), f = parts(norm, "fuse")[0];
        const I = f ? cur(norm.res, f[1]) : 0, x = f && I ? f[0].v / I : 0, p = Math.round((lampPct(norm)[0] || 0) * 100);
        const blew = parts(fault, "fuse").some(([c]) => c.blown), other = fault.comps.some((c) => c.blown && c.t !== "fuse");
        return [row("Lamp, normal use", p + "% power", p >= 50 && !anyBlown(norm), "50% or more"),
          row("Fuse", f ? fI(f[0].v) + (x ? `, ${x.toFixed(1)}× normal current` : "") : "none", x >= 1.25 && x <= 2, "1.25× to 2×"),
          row("Keys on the belt: fuse blows", blew ? "yes" : "no", blew, "yes"),
          row("Keys on the belt: other damage", other ? "yes" : parts(d, "sw").length ? "none" : "no switch fitted", !other && parts(d, "sw").length > 0, "none")];
      } }
  });
  ["n2-bands", "n3-heat", "n3-fuse"].forEach((id) => { N.BENCH[id].id = id; });
  // The same goes for three Benches that chapters 6 to 8 already shared with a mission.
  Object.assign(N.BENCH["n6-visor"], { was: "visor" });
  Object.assign(N.BENCH["n7-wings"], { was: "wings" });
  Object.assign(N.BENCH["n8-hatches"], { was: "junction" });

  const c2 = N.byN[2], c3 = N.byN[3];
  c2.blocks.push(
    { k: "scene", title: "The latch", text: `The next night she walked straight past her own back gate.

It was that dark. She had a torch on her wrist and she didn't dare use it, because a drone was working its way along the parade, and so she felt along the wall for the latch, missed it, and ended up four yards on with her hand in somebody's bins.

"You could mark it," said OHMI, when she had stopped swearing. "A light on the latch. One so small that a drone would need to land to see it."

"How small?"

"Your torch runs at about seventeen milliamps. A tenth of that."

Juno tipped the bag from the Undermarket out on the bench. The boy had sold her thirty resistors and she had used most of the ones she could name. Three were left, and nobody had written anything on them, because nobody ever does. There were only the stripes.

"He read these faster than I could blink," she said.

"He was about nine," said OHMI. "I think you can catch up."` },
    { k: "concept", title: "What the stripes say", html: `<p>On a four-band resistor, the first two bands are <b>digits</b>, the third is <b>how many zeros to add</b>, and the last is the <b>tolerance</b>. Gold means the real value is within 5%.</p>${EB.Colour.svg(["orange", "orange", "red", "gold"])}<p>Orange, orange, red, gold: 3, 3, then two zeros. That's <b>3,300 Ω</b>, or 3.3 kΩ.</p><p>Black 0, brown 1, red 2, orange 3, yellow 4, green 5, blue 6, violet 7, grey 8, white 9.</p><p class="hint">How would you know which end to start from? The tolerance band sits a little apart, and gold is never a first digit.</p>` },
    { k: "idea", lesson: "b-colours", n: 2 },
    { k: "bench", id: "n2-bands" },
    { k: "scene", title: "An arm's length", text: `She wired it with the drone still droning two streets away, and taped it inside the lip of the latch where the rain couldn't reach.

From the landing window there was nothing to see. From the yard, nothing. She walked back along the wall with her hand out, and at the very last step there it was: a red speck no brighter than the end of a match after it has gone out.

"One and a half milliamps," said OHMI. "On that battery it will last about twelve days."

"I'll change it every Sunday."

In the morning Mags came up with the post and stood in the doorway a moment longer than she needed to.

"Somebody's put a light on my gate," she said.

"Is it a problem?"

"No," said Mags. "I found the latch first time." She put the letters down and went back to her dryers, and she never said what she had been doing in the yard at that hour.` });

  c3.blocks.push(
    { k: "scene", title: "Two to carry it", text: `OHMI would not go back on the wall supply.

It was very polite about it. "I would like to see it run all night first," it said, "with something on it that is not me."

So Juno built the new supply a stand-in: a test load, a thing with no purpose except to draw current and get warm. Twenty-five milliamps from nine volts, for eight hours. She found one resistor that gave the right current and had it halfway to the board before she stopped.

It was a quarter-watt part, the same size as the one that had gone black.

"Go on," said OHMI. "You have thought of something."

"It'd cook. Not tonight, maybe. But it'd be the same mistake." She put it down. Below them the launderette was settling for the night, and someone was carrying two sleeping children up the back stairs, one on each arm, because one alone would have been too heavy to hold in front. Juno listened to the footsteps go past.

"Two of them," she said. "They can carry half each."` },
    { k: "idea", lesson: "b-power", n: 2 },
    { k: "bench", id: "n3-heat" },
    { k: "scene", title: "The keys", text: `At six in the morning she put her thumb on each of the two resistors in turn. Warm. Not hot. OHMI went back on the wall, and said thank you, and the lamp in the dome burned very steadily all day.

It was the man with the burnt hand who gave her the next job, although he didn't know he had. Juno was changing his dressing at the folding table when she asked him how he'd done it.

"Battery," he said. "In my coat, for the radio. And my door keys in the same pocket. We were running." He turned his palm over and looked at it. "It got so hot I couldn't get it out."

Juno looked across the room at Mags. Mags, who walked people through the dark to the next safe house with a lamp on her belt, a nine-volt battery beside it, and the keys to half the substations on the east side swinging from the same loop.

She finished the dressing. Then she went over and held out her hand.

"I need your belt," she said.

"I beg your pardon?"

"An hour. I'll bring it back safer."` },
    { k: "bench", id: "n3-fuse" },
    { k: "real", tool: "Falstad circuit simulator", url: "https://www.falstad.com/circuit/circuitjs.html",
      lead: "Blow the fuse in a second simulator too. It costs nothing there, and you can watch it go.",
      how: `<ol><li>Open Falstad, then Circuits → Blank Circuit.</li><li>Draw → Inputs and Sources → <b>Add Voltage Source (2-terminal)</b>, set to 9 V. Draw → Passive Components → <b>Add Fuse</b> (set its current to your fuse's rating) and a <b>288 Ω resistor</b> to stand in for the lamp. Add a <b>switch</b> across the resistor for the keys.</li><li>With the switch open, hover over the resistor and read its current.</li><li>Close the switch. Watch the fuse, then read the current from the source again.</li></ol>`,
      inputs: [["i", "Normal current through the 288 Ω resistor", "mA"], ["f", "Current after the fuse has gone", "mA"]],
      verify(x) {
        if (Math.abs(x.i - 31.25) > 1.6) return [false, "Normal current should be about 9 ÷ 288 = 31.25 mA. Check the source is 9 V and the resistor is 288 Ω."];
        if (x.f > 1) return [false, "Once the fuse opens, the current drops to 0. Check the fuse is in the main line, before the switch, and has the rating from your design."];
        return [true, "The fuse blew and the current fell to zero. The belt fails safe."];
      } },
    { k: "scene", title: "On purpose", text: `She tested it in the back corridor with Mags watching. The lamp came on, dimmer than its label promised and quite bright enough for a pavement. Then Juno took the bunch of keys and laid them straight across the terminals.

Mags flinched. There was a tick, no louder than a fingernail on glass, and the lamp went out.

That was all. No smoke. The keys were cold. Juno opened the holder and tipped a little glass tube into Mags's palm, with the thin wire inside it parted in the middle.

"You broke it," said Mags.

"It broke itself. That's its whole job." Juno clicked a new one in, and the lamp came back. "There are five spares taped inside the buckle. If it goes out, move your keys, then change the glass. Don't ever put anything else in there."

"Such as a nail," said Mags.

Neither of them smiled. Mags threaded the belt back through its loops, and hung the keys on the other side.

Upstairs, Juno put the nail in the drawer where she kept her father's pencils. She wanted to know where it was.` });

  // The notebook pages mention the new work.
  const add = (c, html) => { const was = c.notebook; c.notebook = (p, f) => was(p, f) + html; };
  add(c2, `<p>Resistor bands: digit, digit, zeros, tolerance. The latch light runs at about 1.5 mA, so it shows at arm's length and not from the air.</p>`);
  add(c3, `<p>Two resistors in series share the heat. One alone at 9 V and 25 mA makes 225 mW; two make about 113 mW each.</p><p>Mags's belt has a real fuse now. I shorted it with her keys on purpose. It ticked, and nothing got hot.</p>`);
  c2.teaches.circuit += ", and reading resistor bands";
})();
