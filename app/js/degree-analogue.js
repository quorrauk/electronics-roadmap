// Degree, Year 3: Analogue Integrated Circuits (five units). Step format: see maths-data.js.
(function () {
  const { M, G, r3, eng, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table } = EB.DEGREE.kit;

  // ---------- Unit 1 ----------
  G.add("aic", 1, {
    icon: "👯", summary: "Make one good current, and copy it all over the chip with pairs of equal transistors.",
    formulas: [
      { f: "Iref = (Vcc − Vbe) ÷ R", says: "The current that you copy.", ex: "10 V, 9.35 kΩ: 1 mA" },
      { f: "Iout = Iref × size₂ ÷ size₁", says: "A transistor twice as large carries twice as much.", ex: "2:1 → 2 mA" },
      { f: "rout = VA ÷ I", says: "How stiff the copy is. VA is the Early voltage.", ex: "74 V ÷ 1 mA = 74 kΩ" },
      { f: "MOSFET: I = ½ k (W/L) (Vgs − Vt)²", says: "The width sets the current, at the same gate voltage.", ex: "" }],
    steps: [
      card("Chips have cheap transistors and poor resistors", `<p>On a chip, a 10 kΩ resistor takes more room than fifty transistors, and it may be 20% off. But two transistors side by side are <b>alike</b> to within a percent or less.</p><p>So the art of analogue chips is to rely on <b>likeness</b>, and never on exact values.</p>`,
        choice("Which one can a chip do well?", ["A resistor of exactly 10.0 kΩ", "Two resistors with exactly the same value, whatever it is"], 1, "Ratios are good. Absolute values are poor.")),
      card("The mirror", `<p>Join a transistor's collector to its base and send 1 mA in. It finds by itself the base voltage that fits to 1 mA. Give the <b>same</b> base voltage to a second, equal transistor, and it carries 1 mA too.</p><p>You copied a current without knowing the base voltage at all.</p>`,
        calc("A 5 V supply, a base at 0.65 V, and a resistor of 8.7 kΩ. How much current gets copied?", 5e-4, "A", "4.35 V ÷ 8.7 kΩ = <b>0.5 mA</b>.")),
      card("Copies in other sizes", `<p>Put two output transistors side by side, and you get twice the current. With MOSFETs, you just draw one <b>wider</b>. One reference feeds dozens of circuits, each with its own ratio.</p>`,
        calc("The reference has W = 4 µm and 20 µA. The output transistor has W = 22 µm and the same length. How much current?", 1.1e-4, "A", "20 × 22 ÷ 4 = <b>110 µA</b>.")),
      card("The copy isn't stiff", `<p>A perfect current source doesn't care about its voltage. A transistor does: with more voltage, its current creeps up. It looks like a resistor in parallel, <b>r<sub>out</sub> = V<sub>A</sub> ÷ I</b>.</p>`,
        calc("V<sub>A</sub> = 100 V and I = 0.2 mA. How large is the output resistance?", 5e5, "Ω", "100 ÷ 0.2 mA = <b>500 kΩ</b>.")),
      worked("how much the copy is off", [
        ["1 mA, V<sub>A</sub> = 74 V", sheet], ["r<sub>out</sub> = 74 ÷ 1 mA = 74 kΩ", sum], ["The output goes from 1 V to 10 V, so 9 V more", mine], ["9 V ÷ 74 kΩ = <b>0.12 mA</b>, so 12%", sum], ["A Wilson mirror adds a third transistor that holds the voltage steady: under 0.2%", meas], ["The price: it needs 0.75 V of room in place of 0.1 V", meas]]),
      ask(calc("A mirror at 0.5 mA has r<sub>out</sub> = 200 kΩ. By how much does its current change if the output goes up by 4 V?", 2e-5, "A", "4 ÷ 200 k = <b>20 µA</b>, or 4%.")),
      card("Fault finding: the drifting copy", `<p>You build a mirror from two 2N3904 on a breadboard. It starts at 1.00 mA. After a minute it shows 1.15 mA and keeps rising.</p>`,
        choice("What's happening?", ["The resistor is ageing", "The output transistor warms up, and at the same base voltage it carries more", "The meter is flat"], 1, "It has more voltage across it, so it gets warmer. Glue both together, or give each 100 Ω in its emitter.")),
      lab("deg-h1", "copy a current", `<p>Compare three mirrors in LTspice, then build one and disturb it with a warm finger.</p>`),
      reading("m", "In LTspice, the plain mirror: its current at 10 V?", "A", 0.00108, 0.00115),
      compare("m", "plain mirror at 10 V", 0.001113, "A", "1.11 mA in place of 0.99 at 1 V: that's r<sub>out</sub> ≈ 75 kΩ."),
      practice],
    gens: [
      () => { const v = M.pick([3.3, 5, 9, 12]), i = M.pick([0.1, 0.2, 0.5, 1]); const r = (v - 0.65) / (i / 1e3); return calc(`A mirror runs from ${v} V, and its base sits at 0.65 V. Which resistor gives ${i} mA?`, r, "Ω", `${r3(v - 0.65)} V ÷ ${i} mA = <b>${eng(r, "Ω")}</b>.`); },
      () => { const w = M.pick([2, 4, 5]), k = M.pick([2, 3, 5, 8]), i = M.pick([5, 10, 20]); return calc(`A reference of ${i} µA flows in a transistor of W = ${w} µm. The output one has ${w * k} µm and the same length. How much current?`, i * k * 1e-6, "A", `${k} times as wide: <b>${i * k} µA</b>.`); },
      () => { const va = M.pick([50, 74, 100, 120]), i = M.pick([0.1, 0.5, 1, 2]); return calc(`The Early voltage is ${va} V, and the current is ${i} mA. How large is the output resistance?`, va / i * 1e3, "Ω", `${va} ÷ ${i} mA = <b>${eng(va / i * 1e3, "Ω")}</b>.`); },
      () => { const r = M.pick([50, 100, 200, 500]), v = M.pick([2, 5, 8]); return calc(`A current source has an output resistance of ${r} kΩ. The voltage across it rises by ${v} V. How much more current flows?`, v / r / 1e3, "A", `${v} ÷ ${r} k = <b>${eng(v / r / 1e3, "A")}</b>.`); },
      () => oneOf([["What does a chip do best?", ["Exact values", "Equal pairs"], 1, "Everything rests on likeness."], ["What do small resistors in both emitters of a mirror do?", ["They make the copy better and calmer", "They double the current"], 0, "They're feedback. They cost about 0.1 V of room."], ["Which mirror fits a chip with a 1.2 V supply best?", ["The plain one, because it needs little room", "The Wilson one, because it's flat"], 0, "0.75 V of 1.2 would be gone."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("aic", 2, {
    icon: "⚖️", summary: "Two transistors share one current. A few millivolts tip the balance, and all that both have in common is ignored.",
    formulas: [
      { f: "gm = I ÷ 26 mV", says: "How strongly a transistor reacts, at its own current I.", ex: "0.5 mA → 19 mA/V" },
      { f: "gain = gm × R", says: "Between both collectors, for the difference at the input.", ex: "19 mA/V × 4 kΩ = 77" },
      { f: "CMRR = gain(difference) ÷ gain(common)", says: "How well it ignores what both inputs share.", ex: "10,000 = 80 dB" },
      { f: "offset = 26 mV × ln(size₁ ÷ size₂)", says: "What a mismatch looks like at the input.", ex: "10%: 2.5 mV" }],
    steps: [
      card("A seesaw", `<p>Join the emitters of two equal transistors, and let a current source take 1 mA out of them. If both bases have the same voltage, each carries half.</p><p>Raise the left one by a few mV: the left one takes more, and the right one <b>must</b> take less. The sum can't change.</p>`,
        calc("The pair shares 200 µA. The left one takes 130 µA. How much does the right one take?", 7e-5, "A", "200 − 130 = <b>70 µA</b>.")),
      card("How much does it react?", `<p>A transistor's slope is <b>g<sub>m</sub> = I ÷ 26 mV</b>, with its own current. Behind it, a resistor turns the change of current into a voltage.</p>`,
        plain("Each side carries 0.26 mA and has 10 kΩ on top. What's the gain?", 100, "", "0.26 mA ÷ 26 mV = 10 mA/V. Times 10 kΩ = <b>100</b>.")),
      card("Straight only near the middle", `<p>For small differences the pair is straight. At about 60 mV it bends, and beyond 100 mV one side has everything. More input changes nothing any more.</p><p>That isn't a fault. In an op-amp, feedback keeps the difference below a millivolt.</p>`,
        choice("The input difference is 0.5 V. What does the pair do?", ["It amplifies 0.5 V", "One side takes the whole current, and the other one is off"], 1, "It works as a switch then. Fast logic chips use it that way.")),
      worked("what the pair ignores", [
        ["Both inputs carry 1 V of hum and a 1 mV signal between them", mine], ["Gain for the difference: 77", sum], ["Gain for what's common: R ÷ (2 × output resistance of the current source)", ""], ["4 kΩ ÷ (2 × 200 kΩ) = 0.01", sum], ["CMRR = 77 ÷ 0.01 = 7,700, or <b>78 dB</b>", sum], ["At the output: 77 mV of signal and 10 mV of hum. Before it was 1 to 1,000", sum]]),
      ask(plain("The gain is 200 for the difference and 0.02 for the common part. What's the CMRR, in dB?", 80, "dB", "200 ÷ 0.02 = 10,000 = <b>80 dB</b>.")),
      card("A mirror as the load", `<p>In place of two resistors, put a <b>current mirror</b> on top. It copies the left side's change over to the right, where it adds up. You get the full gain from <b>one</b> output.</p><p>And since a mirror has a huge output resistance, the gain grows to several hundred.</p>`,
        choice("Why not just use a very large resistor?", ["It would need far too much voltage for the current to flow", "Large resistors are noisy"], 0, "1 mA through 500 kΩ would need 500 V.")),
      card("Fault finding: 3 mV out of nowhere", `<p>Your amplifier has a gain of 500. With both inputs shorted together, it shows 1.5 V.</p>`,
        choice("What's the cause?", ["Its input offset: the two transistors aren't quite equal", "It picks up a radio station", "The supply is too low"], 0, "1.5 V ÷ 500 = 3 mV of offset. Trim it, use a better op-amp, or measure it once and subtract it in software.")),
      lab("deg-h2", "only the difference counts", `<p>Tip the balance in LTspice, find the gain, spoil the match, and build a pair on the breadboard.</p>`),
      reading("g", "In LTspice: V(o2) − V(o1) at 5 mV of input?", "V", 0.35, 0.4),
      compare("g", "output at 5 mV", 0.374, "V", "A gain of 75. The sum g<sub>m</sub> × R said 77."),
      practice],
    gens: [
      () => { const i = M.pick([0.13, 0.26, 0.52, 1.3]), r = M.pick([1, 2, 5, 10]); return plain(`Each side of a pair carries ${i} mA and has ${r} kΩ on top. What's the gain, with 26 mV?`, i / 26 * r * 1e3, "", `${i} mA ÷ 26 mV = ${r3(i / 26 * 1e3)} mA/V. Times ${r} kΩ = <b>${r3(i / 26 * r * 1e3)}</b>.`); },
      () => { const a = M.pick([50, 100, 200, 500]), k = M.pick([3, 4, 5]), c = a / 10 ** k; return plain(`A pair amplifies a difference ${a} times and the common part ${r3(c)} times. What's its CMRR in dB?`, 20 * k, "dB", `${a} ÷ ${r3(c)} = 10<sup>${k}</sup> = <b>${20 * k} dB</b>.`); },
      () => { const g = M.pick([100, 200, 1000]), o = M.pick([0.5, 1, 2, 5]); return calc(`An amplifier with a gain of ${g} has ${o} mV of input offset. What does it show with its inputs shorted?`, g * o / 1e3, "V", `${g} × ${o} mV = <b>${eng(g * o / 1e3, "V")}</b>.`); },
      () => { const d = M.pick([60, 80, 100]), h = M.pick([0.5, 1, 2]); const e = h / 10 ** (d / 20); return calc(`${h} V of hum sit on both inputs, and the CMRR is ${d} dB. Which difference at the input would give the same error?`, e, "V", `${h} V ÷ ${10 ** (d / 20)} = <b>${eng(e, "V")}</b>.`); },
      () => oneOf([["What does a pair amplify?", ["The sum of its inputs", "The difference of its inputs"], 1, "And what both share, it ignores."], ["Where does the pair's limit of about ±100 mV matter?", ["When an op-amp must jump: then the pair gives all it has, and that sets the slew rate", "Nowhere"], 0, "You'll see it in the next unit."], ["What makes the CMRR better?", ["A stiffer current source below the pair", "A larger supply voltage"], 0, "Its output resistance stands in the denominator."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("aic", 3, {
    icon: "🔬", summary: "A pair, a mirror, one more stage and one tiny capacitor: that's an op-amp. You choose its speed and its calm.",
    formulas: [
      { f: "gain = gm₁ × R₁ × gm₂ × R₂", says: "Two stages multiply.", ex: "70 × 65 ≈ 4,500 = 73 dB" },
      { f: "gain-bandwidth = gm₁ ÷ (2π Cc)", says: "The first stage has to move the capacitor.", ex: "94 µA/V, 3 pF: 5 MHz" },
      { f: "slew rate = I(tail) ÷ Cc", says: "The fastest the output can move.", ex: "20 µA ÷ 3 pF = 6.7 V/µs" },
      { f: "phase margin = 180° − lag at gain 1", says: "Above 60° is calm. Below 45° it rings.", ex: "" }],
    steps: [
      card("Two stages", `<p>The first stage is a differential pair with a mirror on top. It amplifies about 70 times. The second one is a single strong transistor, and it adds another 65 times. Together: 4,500 times.</p><p>And a small mirror below hands each of them its current.</p>`,
        plain("The first stage has a gain of 80 and the second one of 125. What's the total, in dB?", 80, "dB", "10,000 times = <b>80 dB</b>.")),
      card("MOSFETs have a slope too", `<p>For a MOSFET, <b>g<sub>m</sub> = √(2 k (W/L) I)</b>. So a wide one with little current reacts strongly. That's why the input transistors are wide.</p>`,
        calc("g<sub>m</sub> = 100 µA/V. The gate moves by 5 mV. By how much does the drain current change?", 5e-7, "A", "100 µ × 0.005 = <b>0.5 µA</b>.")),
      card("Why it would howl", `<p>Each stage lags. At some high frequency the lags add up to <b>180°</b>, and your negative feedback has turned positive. If the gain is still above 1 there, it oscillates.</p><p>The way out: make <b>one</b> stage slow on purpose, so that the gain is below 1 before the second lag arrives.</p>`,
        choice("At gain 1, an op-amp lags by 130°. What's its phase margin?", ["50°", "130°", "310°"], 0, "180 − 130 = <b>50°</b>. It'll overshoot a little.")),
      card("A small capacitor that looks large", `<p>C<sub>C</sub> goes from the second stage's output back to its input. When the input moves by 1 mV, the other end moves by 65 mV the other way. So the first stage feels a capacitor <b>66 times larger</b>. That's the Miller effect, and it saves a lot of chip area.</p>`,
        calc("C<sub>C</sub> = 2 pF, and the second stage has a gain of −99. How large does the capacitor look from its input?", 2e-10, "F", "2 pF × (1 + 99) = <b>200 pF</b>.")),
      worked("the numbers of your op-amp", [
        ["Tail current 20 µA, C<sub>C</sub> = 3 pF", mine], ["M1: g<sub>m</sub> = √(2 × 110 µ × 4 × 10 µ) = 94 µA/V", sum], ["Gain-bandwidth: 94 µ ÷ (2π × 3 p) = <b>5.0 MHz</b>", sum], ["LTspice says 5.0 MHz, with 75° of phase margin", meas], ["Slew rate: 20 µ ÷ 3 p = <b>6.7 V/µs</b>. LTspice says 6.5", meas], ["With 0.3 pF: 34 MHz, but only 39°, and the step rings", meas]]),
      ask(plain("The tail current is 50 µA and C<sub>C</sub> is 5 pF. What's the slew rate, in V/µs?", 10, "V/µs", "50 µ ÷ 5 p = 10⁷ V/s = <b>10 V/µs</b>.")),
      card("Fault finding: it howls with a cable", `<p>Your follower works alone. With a metre of cable (100 pF) at its output, it oscillates at 3 MHz.</p>`,
        choice("What does the cable do?", ["It adds more lag, and eats up the phase margin", "It works as an antenna"], 0, "Put 50 to 100 Ω between output and cable. Many datasheets show exactly this circuit.")),
      lab("deg-h3", "an op-amp from seven transistors", `<p>Simulate the whole thing, measure gain, margin and slew rate, then make it ring on purpose.</p>`),
      reading("p", "In LTspice, with C<sub>C</sub> = 1 pF: at which frequency does the gain cross 0 dB?", "Hz", 1.25e7, 1.5e7),
      compare("p", "unity-gain frequency", 1.38e7, "Hz", "13.8 MHz, not quite three times 5. The second stage's lag already makes itself felt."),
      practice],
    gens: [
      () => { const i = M.pick([10, 20, 50, 100]), c = M.pick([1, 2, 5, 10]); return plain(`The tail current is ${i} µA, and C<sub>C</sub> is ${c} pF. What's the slew rate in V/µs?`, i / c, "V/µs", `${i} µ ÷ ${c} p = <b>${r3(i / c)} V/µs</b>.`); },
      () => { const g = M.pick([50, 100, 200, 400]), c = M.pick([1, 2, 3, 5]); const f = g * 1e-6 / (2 * PI * c * 1e-12); return calc(`g<sub>m</sub> of the first stage is ${g} µA/V, and C<sub>C</sub> is ${c} pF. What's the gain-bandwidth?`, f, "Hz", `${g} µ ÷ (2π × ${c} p) = <b>${eng(f, "Hz")}</b>.`); },
      () => { const l = M.pick([95, 105, 115, 125, 140]); return plain(`At gain 1, an op-amp lags by ${l}°. What's its phase margin, in degrees?`, 180 - l, "°", `180 − ${l} = <b>${180 - l}°</b>. ${180 - l >= 60 ? "Calm." : "It will ring a little."}`); },
      () => { const c = M.pick([1, 2, 5]), a = M.pick([49, 99, 199]); return calc(`${c} pF sit across a stage with a gain of −${a}. How large do they look from the input?`, c * (a + 1) * 1e-12, "F", `${c} × ${a + 1} = <b>${eng(c * (a + 1) * 1e-12, "F")}</b>.`); },
      () => { const v = M.pick([1, 2, 5]), f = M.pick([20, 50, 100]); const s = 2 * PI * f * 1e3 * v / 1e6; return plain(`A sine of ${f} kHz with a peak of ${v} V. Which slew rate does it need, in V/µs?`, s, "V/µs", `2π × ${f} k × ${v} = <b>${r3(s)} V/µs</b>.`); },
      () => oneOf([["You make C<sub>C</sub> smaller. What happens?", ["Faster, and less phase margin", "Slower, and more phase margin"], 0, "It's the one big trade in op-amp design."], ["What happens to a large step that the slew rate limits?", ["It rises in a straight line", "It overshoots at once"], 0, "A constant current fills a capacitor."], ["Which phase margin gives a step with almost no overshoot?", ["20°", "45°", "70°"], 2, "Above 60° it's calm."]])
    ] });

  // ---------- Unit 4 ----------
  G.add("aic", 4, {
    icon: "🏎️", summary: "Choose an op-amp by its weakest point: speed, noise, offset, or how near it gets to the rails.",
    formulas: [
      { f: "voltage feedback: bandwidth = GBW ÷ gain", says: "Ten times the gain, a tenth of the speed.", ex: "100 MHz at gain 11: 9.1 MHz" },
      { f: "current feedback: bandwidth ≈ 1 ÷ (2π Rf C)", says: "Rf alone sets the speed. The gain hardly matters.", ex: "1 kΩ, 2 pF: 80 MHz" },
      { f: "noise = en × √bandwidth", says: "At the input. Multiply by the gain.", ex: "5 nV/√Hz over 10 kHz: 0.5 µV" }],
    steps: [
      card("There's no best op-amp", `<p>A shop lists 3,000 op-amps, because each one gives something up. Fast ones need more current. Quiet ones have large input transistors, and those take input current. Tiny ones drift.</p><p>So ask first: <b>what would spoil my circuit?</b> Then look at that line of the datasheet.</p>`,
        choice("A thermocouple gives 41 µV a degree, and changes slowly. Which number matters most?", ["Gain-bandwidth", "Offset and its drift", "Slew rate"], 1, "1 mV of offset would be an error of 24 degrees.")),
      card("The old bargain", `<p>For the usual op-amp, gain × bandwidth is a constant. So split a large gain over two stages. Two stages of 10 are far faster than one of 100.</p>`,
        calc("An op-amp has a gain-bandwidth of 10 MHz. How much bandwidth is left at a gain of 50?", 2e5, "Hz", "10 M ÷ 50 = <b>200 kHz</b>.")),
      card("Current feedback breaks it", `<p>Here the − input is a small <b>output</b>: a buffer that copies the + input. If the voltages don't fit, a current flows through it. A mirror sends that current into the capacitor inside.</p><p>The current comes through <b>R<sub>F</sub></b>. So R<sub>F</sub> sets the speed, and R<sub>G</sub> sets the gain, each for itself.</p>`,
        choice("You double the gain of a current-feedback amplifier through R<sub>G</sub>. What happens to the bandwidth?", ["It halves", "It hardly changes"], 1, "In your lab: 75 MHz at gain 2 and 60 MHz at gain 11.")),
      worked("a video buffer", [
        ["1 V signals up to 60 MHz, gain 2", mine], ["Voltage feedback would need a GBW of at least 120 MHz, better 500", sum], ["Slew rate: 2π × 60 M × 1 = 377 V/µs", sum], ["Current feedback: 1 kΩ and 2 pF give about 75 MHz, and thousands of V/µs", meas], ["But its offset is some mV and its − input takes microamps", sheet], ["For video, nobody minds. Take the current-feedback one", ""]]),
      card("Rails and rooms", `<p>“Rail-to-rail output” means that the output gets within some tens of mV of the supply. “Rail-to-rail input” is another matter: the LM358 can't handle inputs near its + supply, but it's happy at 0 V.</p>`,
        choice("An LM358 on 5 V works as a follower. You feed in 4.5 V. What comes out?", ["4.5 V", "About 3.5 to 4 V"], 1, "Its inputs and its output both give up 1.2 to 1.5 V below the supply.")),
      ask(calc("e<sub>n</sub> = 10 nV/√Hz and a bandwidth of 1 MHz. How much noise is that at the input?", 1e-5, "V", "10 n × √(10⁶) = <b>10 µV</b>.")),
      card("Fault finding: the smoothing capacitor", `<p>A colleague puts 10 pF across R<sub>F</sub> of a current-feedback op-amp, to calm it. Now it oscillates.</p>`,
        choice("Why?", ["At high frequencies the capacitor shorts R<sub>F</sub>, and R<sub>F</sub> is what kept it steady", "The capacitor has the wrong polarity"], 0, "What helps one kind kills the other. Read which kind you have.")),
      lab("deg-h4", "two ways to be fast", `<p>Compare both kinds from ideal parts, then measure a real op-amp's bandwidth.</p>`),
      reading("b", "In LTspice: the bandwidth of the voltage-feedback one at gain 11?", "Hz", 8.5e6, 9.6e6),
      compare("b", "bandwidth at gain 11", 9.1e6, "Hz", "100 MHz ÷ 11. The other kind still has 60 MHz."),
      practice],
    gens: [
      () => { const g = M.pick([1, 10, 50, 100]), a = M.pick([5, 10, 20, 100]); return calc(`Voltage feedback, gain-bandwidth ${g} MHz, gain ${a}. How much bandwidth?`, g * 1e6 / a, "Hz", `${g} M ÷ ${a} = <b>${eng(g * 1e6 / a, "Hz")}</b>.`); },
      () => { const r = M.pick([500, 750, 1000, 1500]), c = M.pick([1, 2, 4]); const f = 1 / (2 * PI * r * c * 1e-12); return calc(`A current-feedback op-amp has ${c} pF inside, and R<sub>F</sub> is ${eng(r, "Ω")}. Roughly how fast is it?`, f, "Hz", `1 ÷ (2π × ${r} × ${c} p) = <b>${eng(f, "Hz")}</b>.`); },
      () => { const e = M.pick([1, 5, 10, 20]), k = M.pick([1e4, 1e6]); return calc(`e<sub>n</sub> = ${e} nV/√Hz over ${eng(k, "Hz")}. How much noise is that at the input?`, e * 1e-9 * Math.sqrt(k), "V", `${e} n × ${Math.sqrt(k)} = <b>${eng(e * 1e-9 * Math.sqrt(k), "V")}</b>.`); },
      () => { const a = M.pick([100, 400, 900]), g = M.pick([1, 10]); const n = Math.sqrt(a); return calc(`You need a gain of ${a} from op-amps with ${g} MHz. Two equal stages: how much bandwidth has each one?`, g * 1e6 / n, "Hz", `Each has a gain of ${n}: ${g} M ÷ ${n} = <b>${eng(g * 1e6 / n, "Hz")}</b>. One stage would have ${eng(g * 1e6 / a, "Hz")}.`); },
      () => oneOf([["A scale with a load cell. Which matters most?", ["Slew rate", "Offset drift"], 1, "It must show the same weight in an hour."], ["A microphone amplifier. Which matters most?", ["Noise", "Offset"], 0, "A capacitor blocks the offset anyway."], ["A photodiode with 1 nA. Which matters most?", ["Input bias current", "Bandwidth"], 0, "An input that takes 100 nA would drown the signal. Choose a CMOS op-amp."], ["A driver for a fast ADC. Which matters most?", ["Slew rate and settling", "The price"], 0, "It must reach its final value before the ADC looks."]])
    ] });

  // ---------- Unit 5 ----------
  G.add("aic", 5, {
    icon: "🔁", summary: "A small capacitor that swings between two places acts like a resistor. With a few more switches, it doubles a voltage.",
    formulas: [
      { f: "R = 1 ÷ (f × C)", says: "What the swinging capacitor looks like.", ex: "10 nF at 1 kHz: 100 kΩ" },
      { f: "time constant = C₂ ÷ (f × C₁)", says: "Only a ratio and a clock. Both are exact on a chip.", ex: "100 ÷ 1 kHz = 0.1 s" },
      { f: "doubler: V = 2 Vin − I ÷ (f × C)", says: "A charge pump sags under load.", ex: "5 V, 9.5 mA, 50 Ω: 9.5 V" }],
    steps: [
      card("Buckets instead of a pipe", `<p>Fill a capacitor on the left, and empty it on the right. Each trip carries <b>Q = C × V</b>. With f trips a second, that's a current of f × C × V.</p><p>Current in step with voltage: that's a <b>resistor</b>, R = 1 ÷ (f × C).</p>`,
        calc("C = 1 nF swings at 100 kHz. Which resistor is that?", 1e4, "Ω", "1 ÷ (10⁵ × 10⁻⁹) = <b>10 kΩ</b>.")),
      card("Why chips love it", `<p>A filter's corner is 1 ÷ (2π R C). On a chip, R and C may each be 20% off. Replace R, and the time constant becomes <b>C₂ ÷ (f × C₁)</b>: a ratio of two capacitors, good to 0.1%, and a clock from a crystal.</p>`,
        calc("C₂ = 20 pF, C₁ = 1 pF, clock 100 kHz. What's the time constant?", 2e-4, "s", "20 ÷ 100 k = <b>200 µs</b>. With tiny capacitors, and no resistor of 10 MΩ.")),
      card("Never both at once", `<p>If both switches are closed for even a moment, the current runs straight through. So the two clocks have a <b>gap</b> between them. This is true for each circuit in this unit, and for the H-bridge that you know.</p>`,
        choice("What does the program for your lab do between two swings?", ["It waits 5 µs with both switches open", "It closes both to save time"], 0, "The switches need a moment to open.")),
      card("Voltages without a coil", `<p>Fill a capacitor to 5 V. Then lift its lower end up to 5 V: its upper end now sits at <b>10 V</b>. Or put its upper end on ground: the lower one is at <b>−5 V</b>.</p><p>That's a charge pump. It sits in every flash chip, in RS-232 chips and in display drivers.</p>`,
        choice("What's a charge pump good for?", ["Motors", "Milliamps, where a coil would be too large"], 1, "It has an inner resistance of 1 ÷ (f × C).")),
      worked("the pump sags", [
        ["5 V in, 1 µF, 20 kHz, 1 kΩ of load", mine], ["Inner resistance: 1 ÷ (20 k × 1 µ) = 50 Ω", sum], ["10 V × 1000 ÷ 1050 = <b>9.52 V</b>", sum], ["LTspice says 9.52 V", meas], ["With 100 Ω of load: 10 × 100 ÷ 150 = 6.7 V. LTspice says 6.6", meas], ["To make it stiffer, switch faster or take a larger capacitor", ""]]),
      ask(calc("A doubler runs at 100 kHz with 1 µF, from 3.3 V. The load takes 20 mA. What's at the output?", 6.4, "V", "6.6 − 20 mA × 10 Ω = <b>6.4 V</b>.")),
      card("Fault finding: a whistle in the filter", `<p>Your switched-capacitor filter has its corner at 1 kHz and a clock of 100 kHz. A 99 kHz disturbance goes in, and you hear 1 kHz.</p>`,
        choice("Where does it come from?", ["The filter samples. 99 kHz folds down to 1 kHz", "The clock leaks"], 0, "It's a sampled system, so it needs a small RC low-pass in front, like every ADC.")),
      lab("deg-h5", "a resistor that isn't there", `<p>Simulate it, double a voltage, then build one with a 4066 chip and let the Uno check the formula.</p>`),
      reading("u", "In LTspice: the doubler's output with 1 kΩ?", "V", 9.3, 9.7),
      compare("u", "doubler with 1 kΩ", 9.52, "V", "The 0.48 V are lost in its 50 Ω."),
      practice],
    gens: [
      () => { const c = M.pick([1, 2, 5, 10]), f = M.pick([10, 50, 100, 200]); const r = 1 / (c * 1e-12 * f * 1e3); return calc(`${c} pF swing at ${f} kHz. Which resistor is that?`, r, "Ω", `1 ÷ (${f} k × ${c} p) = <b>${eng(r, "Ω")}</b>.`); },
      () => { const n = M.pick([10, 20, 50, 100]), f = M.pick([10, 100, 1000]); return calc(`C₂ is ${n} times as large as C₁, and the clock runs at ${eng(f * 1e3, "Hz")}. What's the time constant?`, n / (f * 1e3), "s", `${n} ÷ ${f} k = <b>${eng(n / (f * 1e3), "s")}</b>.`); },
      () => { const v = M.pick([3.3, 5]), i = M.pick([5, 10, 20]), r = M.pick([10, 20, 50]); return calc(`A doubler from ${v} V has an inner resistance of ${r} Ω and gives ${i} mA. What's its output?`, 2 * v - i * r / 1e3, "V", `${2 * v} − ${r3(i * r / 1e3)} = <b>${r3(2 * v - i * r / 1e3)} V</b>.`); },
      () => { const c = M.pick([10, 47, 100]), v = M.pick([2, 3, 5]), f = M.pick([1, 10, 50]); return calc(`${c} nF are filled to ${v} V and emptied ${f},000 times a second. How large is the average current?`, c * 1e-9 * v * f * 1e3, "A", `${c} n × ${v} × ${f} k = <b>${eng(c * 1e-9 * v * f * 1e3, "A")}</b>.`); },
      () => oneOf([["You double the clock of a switched-capacitor low-pass. What happens to its corner?", ["It doubles", "It halves"], 0, "R halves, so the corner doubles."], ["Why does a flash chip need a charge pump?", ["To write, it needs 10 V or more, and it has only 3.3 V", "To save current"], 0, "It makes that voltage inside."], ["What must two switches in series never do?", ["Be open together", "Be closed together"], 1, "Then the current runs straight through."]])
    ] });
})();
