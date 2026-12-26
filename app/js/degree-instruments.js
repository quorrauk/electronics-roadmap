// Degree, Year 3: Instrumentation (five units). Step format: see maths-data.js.
(function () {
  const { M, G, r3, eng, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table } = EB.DEGREE.kit;
  const root = Math.sqrt;

  // ---------- Unit 1 ----------
  G.add("ins", 1, {
    icon: "🎯", summary: "A measurement without “plus or minus” is only half a measurement.",
    formulas: [
      { f: "limit ±a → standard uncertainty a ÷ √3", says: "If any value inside is equally likely.", ex: "±0.044 V: 0.025 V" },
      { f: "u = √(u₁² + u₂² + …)", says: "Independent errors rarely all pull the same way.", ex: "3 and 4 give 5" },
      { f: "U = 2 × u", says: "Covers about 95 of 100 cases.", ex: "" },
      { f: "mean of n: u = s ÷ √n", says: "4 times the readings halve the noise.", ex: "" }],
    steps: [
      card("Close, or close together?", `<p>Five darts in one spot, far from the middle: <b>precise</b>, but not <b>accurate</b>. Darts spread around the middle: accurate on average, but not precise.</p><p>Repeating shows you the spread. It never shows you that the whole ruler is wrong.</p>`,
        choice("Your meter reads 2% too high. You average 1,000 readings. What's left?", ["Nearly nothing", "The 2%"], 1, "Averaging removes only what changes.")),
      card("What the datasheet promises", `<p>Multimeters say something like <b>±(0.5% + 2 digits)</b>. On the 20 V range one digit is 0.01 V. So at 5.00 V: 0.025 + 0.02 = ±0.045 V.</p><p>That's a <b>limit</b>, not a typical error.</p>`,
        plain("±(0.5% + 2 digits), one digit is 0.01 V, and it shows 8.00 V. How large is the limit, in mV?", 60, "", "40 mV + 20 mV = <b>60 mV</b>.")),
      card("From a limit to a typical error", `<p>If any value within ±a is equally likely, the typical error (the <b>standard uncertainty</b>) is <b>a ÷ √3</b>. It's what you can add up with others.</p>`,
        plain("A resistor has ±5% of 1,000 Ω. What's its standard uncertainty in ohms?", 28.9, "", "50 ÷ 1.732 = <b>28.9 Ω</b>.")),
      card("They rarely all agree", `<p>Two errors of 3 and 4 seldom hit at the same time in the same direction. So you add their <b>squares</b> and take the root: 5, not 7.</p><p>This has a use: the largest one rules. Halving a small one is wasted work.</p>`,
        plain("Errors of 10, 2 and 1. What's the total?", 10.25, "", "√(100 + 4 + 1) = <b>10.2</b>. Forget the small ones and improve the 10.")),
      worked("a resistance, with its doubt", [
        ["U = 4.70 V, with u = 0.025 V, or 0.54%", meas], ["I = 1.000 mA, with u = 0.0069 mA, or 0.69%", meas], ["R = U ÷ I = 4,700 Ω", sum], ["For a quotient, the percentages add as squares: √(0.54² + 0.69²) = 0.88%", sum], ["u = 41 Ω. Doubled: 82 Ω", sum], ["<b>R = (4.70 ± 0.08) kΩ</b>. The current causes most of it", sum]]),
      card("Say no more than you know", `<p>“4.6983 kΩ ± 0.0826 kΩ” sounds careful and is nonsense. Round the doubt to one or two figures, then the value to the same place: (4.70 ± 0.08) kΩ.</p>`,
        choice("You work out 12.3456 V with a doubt of 0.21 V. How do you write it?", ["(12.3 ± 0.2) V", "(12.3456 ± 0.21) V"], 0, "The third figure is already uncertain.")),
      card("Noise from nowhere", `<p>Every resistor hisses, because its electrons jitter with heat: <b>4 nV for each √Hz at 1 kΩ</b>. Over a bandwidth of 10,000 Hz that's 4 × 100 = 400 nV.</p><p>Four times the resistance, or four times the bandwidth: twice the noise.</p>`,
        plain("1 kΩ, 1,000,000 Hz of bandwidth, 4 nV/√Hz. How many µV of noise?", 4, "", "4 nV × 1,000 = <b>4 µV</b>.")),
      ask(plain("16 readings spread by 8 mV. What's the uncertainty of their mean, in mV?", 2, "", "8 ÷ √16 = <b>2 mV</b>.")),
      card("Fault finding: two people, two answers", `<p>You measure 9.02 V ± 0.03, your friend 9.05 V ± 0.03. “One of us is wrong!”</p>`,
        choice("Is that so?", ["Yes", "No, the two ranges overlap"], 1, "The difference is smaller than the doubt. At 9.02 and 9.30, you'd have to search.")),
      lab("deg-x2", "a write-up that a stranger believes", `<p>Work out a budget in which every error has a line, then measure and write it up.</p>`),
      reading("o", "Which standard uncertainty does your 4.7 kΩ have, in ohms?", "Ω", 39, 44),
      compare("o", "uncertainty of the resistance", 41.3, "Ω", "About 0.9%."),
      practice],
    gens: [
      () => { const v = M.pick([2, 5, 8, 12]), p = M.pick([0.5, 0.8, 1]), d = M.pick([1, 2, 3]); return plain(`±(${p}% + ${d} digit${d > 1 ? "s" : ""}), one digit is 0.01 V, it shows ${v}.00 V. How large is the limit, in mV?`, v * p * 10 + d * 10, "", `${r3(v * p * 10)} + ${d * 10} = <b>${r3(v * p * 10 + d * 10)} mV</b>.`); },
      () => { const a = M.pick([10, 20, 50, 100]); return plain(`The limit is ±${a} mV. What's the standard uncertainty, in mV?`, a / root(3), "", `${a} ÷ √3 = <b>${r3(a / root(3))} mV</b>.`); },
      () => { const [a, b, c] = M.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]); return plain(`Two independent errors of ${a} mV and ${b} mV. What's the total, in mV?`, c, "", `√(${a * a} + ${b * b}) = <b>${c} mV</b>.`); },
      () => { const s = M.pick([6, 10, 20]), n = M.pick([4, 16, 25, 100]); return plain(`${n} readings spread by ${s} mV. What's the uncertainty of their mean, in mV?`, s / root(n), "", `${s} ÷ ${root(n)} = <b>${r3(s / root(n))} mV</b>.`); },
      () => { const r = M.pick([1, 4, 100]), b = M.pick([100, 10000, 1000000]); return plain(`${r} kΩ over ${b} Hz. How many nV of noise? (1 kΩ gives 4 nV/√Hz.)`, 4 * root(r * b), "", `4 × √${r} × √${b} = <b>${r3(4 * root(r * b))} nV</b>.`); },
      () => oneOf([["What does averaging remove?", ["Random errors", "A wrong calibration"], 0, "What's always there stays there."], ["How do you write 0.04567 A with a doubt of 0.0012 A?", ["(45.7 ± 1.2) mA", "(45.67 ± 1.2) mA"], 0, "Same last place for both."], ["Errors of 9 and 1. Which do you work on?", ["The 9", "The 1"], 0, "Without the 1, the total falls only from 9.06 to 9."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("ins", 2, {
    icon: "⚖️", summary: "How do you see a change of a tenth of a percent? Compare it with something that doesn't change.",
    formulas: [
      { f: "ΔR ÷ R = k × strain", says: "Gauge factor k, about 2 for metal.", ex: "1,000 µε: 0.2%" },
      { f: "U = Us × (number active) × k × ε ÷ 4", says: "A bridge with 1, 2 or 4 working arms.", ex: "5 V: 2.5, 5, 10 mV" },
      { f: "1 µε = 1 millionth longer", says: "1 m stretches by 1 µm.", ex: "" }],
    steps: [
      card("A wire that gets longer", `<p>Stretch a wire, and it gets longer and thinner: its resistance rises. A <b>strain gauge</b> is such a wire in zigzag on a foil, glued to the part.</p><p>But steel at full load stretches by only 0.1%. So the resistance changes by about <b>0.2%</b>.</p>`,
        plain("A 350 Ω gauge with k = 2, at 500 µε. How much does it change, in ohms?", 0.35, "", "2 × 0.0005 × 350 = <b>0.35 Ω</b>.")),
      card("The bridge", `<p>A divider with that gauge gives 2.5000 V, and then 2.5025 V. You'd have to see 2.5 mV on top of 2.5 V.</p><p>So build a <b>second</b> divider that doesn't change, and measure <b>between</b> the two: 0 V, and then 2.5 mV. That's a Wheatstone bridge.</p>`,
        choice("The supply sinks by 1%. What does a balanced bridge do?", ["It still shows 0", "It shows 1% of the supply"], 0, "Both sides sink together.")),
      card("Let more arms work", `<p>Bend a bar: the top gets longer, the bottom shorter. Glue a gauge to each, and put them into the same divider: twice the signal. With four, two on each side: <b>four times</b>.</p>`,
        plain("5 V, k = 2, 1,000 µε, all four arms at work. How many mV?", 10, "", "5 × 2 × 0.001 = <b>10 mV</b>.")),
      card("Heat fools one, not two", `<p>If it gets warmer, the resistance changes too, just as if you'd pulled. But with two gauges in one divider, both change alike, and it cancels out.</p>`,
        choice("One gauge only, and the sun shines on it. What does your scale show?", ["Weight that isn't there", "Zero"], 0, "Use at least a second gauge that isn't stretched.")),
      worked("a ruler as a scale", [
        ["Steel ruler, 30 mm wide, 1 mm thick. A load of 200 g hangs 100 mm from the gauge", mine], ["Moment: 1.96 N × 0.1 m = 0.196 N m", sum], ["Stress = 6 × 0.196 ÷ (0.03 × 0.001²) = 39 million Pa", sum], ["Strain = stress ÷ 200 billion = <b>196 µε</b>", sheet], ["One gauge, 5 V: 5 × 2 × 0.000196 ÷ 4 = <b>0.49 mV</b>", sum], ["A gain of 100 or more, and only now the converter", ""]]),
      card("The amplifier", `<p>You want the difference between two wires at 2.5 V, and nothing else. That's a job for the instrumentation amplifier, or for a chip such as the <b>HX711</b>, which has gain and a 24-bit converter in one.</p>`,
        choice("Why feed the bridge and the converter from the same supply?", ["If it wanders, both wander together", "It saves a wire"], 0, "The result depends on their ratio only.")),
      ask(plain("3.3 V, k = 2, 600 µε, two working arms. How many mV?", 1.98, "", "3.3 × 2 × 2 × 0.0006 ÷ 4 = <b>1.98 mV</b>.")),
      card("Fault finding: the cable weighs something", `<p>Your gauge sits at the end of a thin cable with 0.5 Ω in total, wired to one arm. The bridge shows 1.8 mV with no load at all.</p>`,
        choice("What's a good cure?", ["A third wire, so that each arm has the same length of cable", "A larger supply"], 0, "Then both sides change alike. Or four gauges on the part itself.")),
      lab("deg-o1", "weigh with a ruler", `<p>Simulate a bridge with 1, 2 and 4 gauges, and with sunshine. Then teach the Uno to weigh.</p>`),
      reading("b", "What does the bridge with one gauge give at 1,000 µε?", "V", 0.00245, 0.00252),
      compare("b", "one gauge", 0.0025, "V", "With four: 10 mV."),
      practice],
    gens: [
      () => { const r = M.pick([120, 350, 1000]), e = M.pick([200, 500, 1000, 1500]); return plain(`A gauge of ${r} Ω with k = 2, at ${e} µε. How much does it change, in ohms?`, r * 2e-6 * e, "", `${r} × 2 × ${e} millionths = <b>${r3(r * 2e-6 * e)} Ω</b>.`); },
      () => { const v = M.pick([3.3, 5, 10]), n = M.pick([1, 2, 4]), e = M.pick([200, 500, 1000]); return plain(`${v} V, k = 2, ${e} µε, ${n} working arm${n > 1 ? "s" : ""}. How many mV?`, v * n * 2 * e / 4e3, "", `${v} × ${n} × 2 × ${e} ÷ 4 millionths = <b>${r3(v * n * 2 * e / 4e3)} mV</b>.`); },
      () => { const m = M.pick([0.5, 1, 2, 4]), g = M.pick([100, 128, 500]); return plain(`${m} mV from a bridge, amplified ${g} times. How many volts?`, m * g / 1000, "V", `${m} × ${g} = <b>${r3(m * g / 1000)} V</b>.`); },
      () => { const l = M.pick([100, 200, 500]), e = M.pick([100, 400, 1000]); return plain(`A bar of ${l} mm is stretched by ${e} µε. How many µm longer is it?`, l * e / 1000, "", `${l} mm × ${e} millionths = <b>${r3(l * e / 1000)} µm</b>.`); },
      () => { const w = M.pick([100, 200, 500]), z = M.int(100, 900), s = M.pick([4, 5, 8]); const x = M.pick([50, 150, 250]); return plain(`Empty, the scale reads ${z}. With ${w} g it reads ${z + s * w}. Now it reads ${z + s * x}. How many grams?`, x, "", `${s} counts for each gram: ${s * x} ÷ ${s} = <b>${x} g</b>.`); },
      () => oneOf([["Where do you glue the second gauge on a bent bar?", ["On the other side", "Beside the first"], 0, "It gets shorter while the first gets longer."], ["What removes the effect of heat?", ["A second gauge in the same divider", "A larger resistor"], 0, "Both change alike."], ["What does a bridge show with four equal resistors?", ["0", "Half the supply"], 0, "Both middles sit at the same voltage."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("ins", 3, {
    icon: "🪜", summary: "Get between the steps of a cheap converter, with nothing but many readings, a little noise and one capacitor.",
    formulas: [
      { f: "one more bit = 4 times the readings", says: "Plain averaging.", ex: "4 more bits: 256" },
      { f: "bits gained = ½ log₂(ratio)", says: "Averaging only.", ex: "16: 2 bits" },
      { f: "first-order loop: 1½ bits for each doubling", says: "Noise shaping pushes the error to where you filter it off.", ex: "" }],
    steps: [
      card("Between two steps", `<p>A 10-bit converter at 5 V has steps of 4.9 mV. The voltage lies between two: it says 512, 512, 512, for ever.</p><p>If a little <b>noise</b> is there, it says 512, 513, 512, 512. A quarter are 513. So the voltage is at <b>512.25</b>. The noise helped!</p>`,
        choice("There's no noise at all, and you average 1,000 readings. What do you gain?", ["Nothing", "Five bits"], 0, "1,000 times the same is the same.")),
      card("What it costs", `<p>The noise of a mean falls with √n. One more bit means half the error: <b>4 times</b> as many readings. Two more: 16. Four more: 256.</p>`,
        whole("How many readings do you need for 3 more bits?", 64, "4 × 4 × 4 = <b>64</b>.")),
      card("Remember the error", `<p>Now a better idea. With one bit only, you're off by a lot. But you <b>know</b> by how much. Add that error to the next value before you round. Now the errors cancel out over time.</p><p>That's a <b>sigma-delta</b> converter: one integrator, one comparison, one bit.</p>`,
        plain("The input is 0.3 of full scale. In 1,000 bits, how many are 1?", 300, "", "On average the bits must equal the input: <b>300</b>.")),
      card("Push the noise aside", `<p>The error isn't gone. The loop pushes it up, to <b>high</b> frequencies. There you cut it off with a low-pass, and what you wanted stays.</p><p>So each doubling of the speed brings 1½ bits in place of ½. With two integrators it's 2½.</p>`,
        plain("A first-order loop runs 16 times faster than before. How many bits do you gain?", 6, "", "16 is 4 doublings: 4 × 1.5 = <b>6</b>.")),
      worked("a converter from two resistors", [
        ["A capacitor, 100 kΩ from the input, 100 kΩ from an output pin", mine], ["Each 32 µs: is the capacitor below 2.5 V? Then pin high, otherwise pin low", ""], ["Now it hovers around 2.5 V", ""], ["So the input and the mean of the pin lie equally far from 2.5 V, on opposite sides", sum], ["High in 10,774 of 16,384 rounds: the pin's mean is 5 × 0.658 = 3.288 V", meas], ["Input = 5 − 3.288 = <b>1.712 V</b>. It was set to 1.700", sum]]),
      card("Where you've met it", `<p>Your phone's microphone, each audio chip and the HX711 in a kitchen scale work like this. It's cheap: one bit is exact by nature, and digital filters cost nearly nothing.</p><p>The price is time. The filter needs many bits before it has an answer.</p>`,
        choice("You want to catch a single flash of 1 µs. Would you use a 24-bit sigma-delta?", ["Yes, it's the most precise", "No, it averages the flash away"], 1, "For quick things, use a fast converter with fewer bits.")),
      ask(plain("10 bits, 5 V. How large is one step after 16-fold oversampling, in mV?", 1.22, "", "Two more bits: 5 ÷ 4,096 = <b>1.22 mV</b>.")),
      card("Fault finding: 16 bits and still wrong", `<p>With 4,096 readings your Uno shows 16 bits. But compared with a good meter, it's 1.5% off.</p>`,
        choice("Why?", ["More bits don't make the reference more accurate", "Too few readings"], 0, "Finer steps on a wrong ruler. Measure the reference and correct for it.")),
      lab("deg-o2", "one bit is enough", `<p>Build a converter from one comparison, in Python and then with a capacitor and an Uno.</p>`),
      reading("w", "The first-order loop at 256 times: how many bits?", "", 14, 15.6),
      compare("w", "bits at 256 times", 14.9, "", "Plain averaging of one bit gives 6.9."),
      practice],
    gens: [
      () => { const b = M.int(1, 5); return whole(`How many readings do you average for ${b} more bit${b > 1 ? "s" : ""}?`, 4 ** b, `4<sup>${b}</sup> = <b>${4 ** b}</b>.`); },
      () => { const a = M.pick([10, 12]), n = M.pick([4, 16, 64, 256]), v = M.pick([3.3, 5]); const b = Math.log2(n) / 2; return plain(`${a} bits, ${v} V, averaging ${n}. How large is a step now, in mV?`, 1000 * v / 2 ** (a + b), "", `${a} + ${b} bits: ${v} ÷ ${2 ** (a + b)} = <b>${r3(1000 * v / 2 ** (a + b))} mV</b>.`); },
      () => { const n = M.pick([1000, 2000, 5000]), x = M.pick([0.1, 0.25, 0.4, 0.62, 0.8]); return whole(`A one-bit loop gets an input of ${x} of full scale. How many of ${n} bits are 1?`, Math.round(n * x), `${n} × ${x} = <b>${Math.round(n * x)}</b>.`); },
      () => { const d = M.int(1, 8), o = M.pick([1, 2]); return plain(`A loop of order ${o} runs ${2 ** d} times faster. How many bits do you gain?`, d * (o + 0.5), "", `${d} doubling${d > 1 ? "s" : ""} × ${o + 0.5} = <b>${d * (o + 0.5)}</b>.`); },
      () => { const f = M.pick([8000, 9600]), n = M.pick([16, 64, 256]); return plain(`${f} readings a second, averaged in groups of ${n}. How many results a second?`, f / n, "", `${f} ÷ ${n} = <b>${r3(f / n)}</b>.`); },
      () => oneOf([["The converter always shows the same number. What helps?", ["A little noise before the averaging", "More averaging"], 0, "It needs something to tip it over the edge."], ["What does noise shaping do?", ["Moves the noise to high frequencies", "Removes it"], 0, "The filter removes it afterwards."], ["Which is best for a kitchen scale?", ["Sigma-delta with 24 bits", "A fast converter with 8 bits"], 0, "It has all the time in the world."]])
    ] });

  // ---------- Unit 4 ----------
  G.add("ins", 4, {
    icon: "⏱️", summary: "Time is what we can measure best. So turn everything else into time.",
    formulas: [
      { f: "counting: ±1 in f × gate time", says: "Good for fast signals.", ex: "1 MHz, 1 s: 1 ppm" },
      { f: "timing a period: ±1 in clock × period", says: "Good for slow ones.", ex: "50 Hz, 16 MHz: 3 ppm" },
      { f: "reciprocal: f = periods ÷ time", says: "Good for both.", ex: "" },
      { f: "1 ppm = 1 in a million", says: "0.09 s a day.", ex: "20 ppm: 1.7 s a day" }],
    steps: [
      card("What makes a clock?", `<p>An <b>oscillator</b> is an amplifier that feeds itself. Two conditions: once round the loop, the wave must come back <b>at least as strong</b>, and <b>in step</b>.</p><p>The loop picks the one frequency for which both are true.</p>`,
        choice("Your amplifier howls though it shouldn't. What does that tell you?", ["Some frequency comes back in step, and strong enough", "The supply is too low"], 0, "Any amplifier with a hidden path back is an oscillator.")),
      card("Why quartz?", `<p>An RC oscillator drifts by a few percent. A <b>quartz</b> is a tiny tuning fork: it rings at one frequency so sharply that the rest hardly matters. Typical: <b>20 ppm</b>, that's 1.7 seconds a day.</p>`,
        plain("A quartz is off by 50 ppm. How many seconds a day?", 4.32, "s", "86,400 × 50 ÷ 1,000,000 = <b>4.32 s</b>.")),
      card("Count for a second", `<p>The simplest counter: open the gate for 1 s and count the waves. You may be off by <b>one</b>. At 1 MHz, that's nothing. At 50 Hz, it's 2%.</p>`,
        plain("You count 200 Hz for half a second. How large is an error of one count, in %?", 1, "%", "100 waves: 1 of 100 is <b>1%</b>.")),
      card("Time one wave", `<p>For slow signals, turn it round: count the <b>clock</b> during one wave. At 50 Hz and 16 MHz, that's 320,000 clocks. One more or less hardly matters.</p><p>But at 1 MHz it would be only 16.</p>`,
        whole("A clock of 16 MHz, a signal of 1,000 Hz. How many clocks fit into one wave?", 16000, "<b>16,000</b>.")),
      worked("the best of both", [
        ["Start at an edge of the signal. Wait about 1 s. Stop at the <b>next edge of the signal</b>", mine], ["So the number of waves N is exact", ""], ["Meanwhile the 16 MHz clock counted T", meas], ["f = N × 16,000,000 ÷ T", sum], ["The only doubt is one clock in 16 million: <b>0.06 ppm</b>, at any frequency", sum], ["Now the quartz itself is the weakest link, with 20 ppm or worse", sheet]]),
      card("Everything is a frequency", `<p>A 555 turns resistance into frequency. A coil with metal near it changes its tone. A quartz with a film on it gets slower. Once it's a frequency, you can send it far, and noise hardly touches it.</p>`,
        choice("A light sensor sits 10 m away. What survives the wire best?", ["A voltage", "A frequency"], 1, "The number of edges stays the same, even if they get rounded.")),
      ask(plain("250,000 edges come in, and a divider lets through one in 147. How many are left in 1 s?", 1700.7, "", "250,000 ÷ 147 = <b>1,700.7</b>.")),
      card("Fault finding: exactly 0.5% low", `<p>Your counter shows 995.0 Hz where a good one shows 1,000.0. It's always the same factor. Your board is a copy with a small three-legged part in place of the quartz.</p>`,
        choice("What is that part?", ["A ceramic resonator, good to about 0.5%", "A regulator"], 0, "Steady, but not exact. Compare it once with something better, and put the factor into your program.")),
      lab("deg-o3", "a counter that beats its own ruler", `<p>Let the Uno count in all three ways, and feed it a frequency that you know exactly.</p>`),
      reading("f", "What does the reciprocal method show for the 1,000 Hz test signal?", "Hz", 995, 1005),
      compare("f", "the test signal", 1000, "Hz", "It comes from the same quartz, so it can't show you the quartz's own error."),
      practice],
    gens: [
      () => { const f = M.pick([50, 200, 1000, 5000, 20000]), g = M.pick([0.1, 1, 10]); return plain(`You count ${f} Hz for ${g} s. How large is an error of one count, in %?`, 100 / (f * g), "%", `1 of ${f * g} = <b>${r3(100 / (f * g))}%</b>.`); },
      () => { const f = M.pick([50, 100, 500, 2000]), c = M.pick([1, 8, 16]); return whole(`A clock of ${c} MHz, a signal of ${f} Hz. How many clocks fit into one wave?`, c * 1e6 / f, `<b>${c * 1e6 / f}</b>.`); },
      () => { const p = M.pick([2, 10, 20, 100]); return plain(`A quartz is off by ${p} ppm. How many seconds a day?`, 0.0864 * p, "s", `86,400 × ${p} ÷ 1,000,000 = <b>${r3(0.0864 * p)} s</b>.`); },
      () => { const n = M.pick([500, 750, 1200]), t = M.pick([8, 12, 16]); return plain(`${n} waves took ${t} million clocks of a 16 MHz counter. What's the frequency?`, n * 16 / t, "Hz", `${n} × 16 ÷ ${t} = <b>${r3(n * 16 / t)} Hz</b>.`); },
      () => { const f = M.pick([10, 25, 100]), p = M.pick([1, 5, 20]); return plain(`${f} MHz, off by ${p} ppm. How many hertz is that?`, f * p, "Hz", `${f} million × ${p} millionths = <b>${f * p} Hz</b>.`); },
      () => oneOf([["10 MHz. Which method?", ["Count the waves for 1 s", "Time one wave"], 0, "One wave would be only 1 or 2 clocks long."], ["1 Hz. Which method?", ["Count the waves for 1 s", "Time one wave"], 1, "Otherwise you're off by up to 100%."], ["The loop gain of an oscillator is 0.9. What happens?", ["It dies away", "It grows"], 0, "Each round is a bit weaker."], ["What limits a good reciprocal counter?", ["Its quartz", "The number of digits"], 0, "Digits are cheap."]])
    ] });

  // ---------- Unit 5 ----------
  G.add("ins", 5, {
    icon: "🦇", summary: "Find a whisper that you know in noise that you don't. Then use it to find a break in a cable. And check yourself first.",
    formulas: [
      { f: "correlation: Σ x[k] × y[k + shift]", says: "Large where the two fit.", ex: "" },
      { f: "distance = speed × time ÷ 2", says: "There and back.", ex: "2 × 10⁸ m/s, 100 ns: 10 m" },
      { f: "reflection = (Z − Z₀) ÷ (Z + Z₀)", says: "Open +1, short −1, matched 0.", ex: "" },
      { f: "supply = reference × 1023 ÷ reading", says: "How an Uno measures its own supply.", ex: "" }],
    steps: [
      card("Slide and compare", `<p>You know the pattern that you sent. In the noise, you see nothing. So lay the pattern over it, multiply each pair and add up. Shift by one and repeat.</p><p>Where it fits, all products are positive, and a <b>peak</b> stands out.</p>`,
        plain("Pattern +1, −1, +1. Signal +2, −1, +3. What's the correlation?", 6, "", "2 + 1 + 3 = <b>6</b>.")),
      card("Longer is better", `<p>The signal grows with the number of samples n, the noise only with √n. So a pattern of 100 samples stands out 10 times better than one.</p><p>GPS lives on this: its signals are far <b>below</b> the noise.</p>`,
        plain("Your pattern gets 16 times as long. How many times better does the peak stand out?", 4, "", "√16 = <b>4</b>.")),
      card("Which pattern?", `<p>A single tone fits again after each wave: many peaks, and you don't know which one is right. A <b>pattern that never repeats itself</b>, such as a sweep (chirp) or random-looking bits, fits only once.</p>`,
        choice("Bats sweep their call from high to low. Why?", ["It gives one sharp peak", "It's louder"], 0, "So they know the distance to within millimetres.")),
      card("Echo in a cable", `<p>Send a step into a cable. If it's cut, the wave comes back the same way up. If it's shorted, it comes back <b>upside down</b>. The time tells you <b>where</b>.</p><p>In a cable, a signal runs at about two thirds of the speed of light: 200 m each µs.</p>`,
        plain("The echo comes after 150 ns, at 200 m each µs. How far away is the fault, in metres?", 15, "", "200 × 0.15 ÷ 2 = <b>15 m</b>.")),
      worked("a cable, end to end", [
        ["Coax with 50 Ω, a step of 1 V", mine], ["At 40 m it's joined to a piece of 75 Ω", mine], ["Reflection: (75 − 50) ÷ (75 + 50) = <b>+0.2</b>", sum], ["So a step of 0.2 V comes back", sum], ["After 2 × 40 ÷ 200 = <b>0.4 µs</b>", sum], ["A crushed spot has a lower Z, and comes back upside down", ""]]),
      card("A spectrum that lies less", `<p>One spectrum of noise is as jagged as the noise. More points don't make it smoother, only finer. So cut the recording into pieces, take the spectrum of each, and <b>average the power</b>.</p>`,
        choice("You average 25 spectra. How much smaller does the scatter get?", ["5 times", "25 times"], 0, "√25, as always.")),
      card("Check yourself first", `<p>An Uno compares with its supply, and that may be 4.7 or 5.1 V. But inside is a <b>reference</b> of about 1.1 V that hardly cares. Measure it against the supply, and you know the supply.</p><p>Good instruments do this each time you switch them on.</p>`,
        plain("The reference is 1.10 V, and the Uno reads it as 225 of 1,023. What's the supply?", 5.0, "V", "1.10 × 1,023 ÷ 225 = <b>5.00 V</b>.")),
      ask(plain("Z₀ = 50 Ω, and the end has 150 Ω. How large is the reflection?", 0.5, "", "100 ÷ 200 = <b>0.5</b>.")),
      card("Fault finding: the ghost at 0 m", `<p>Your cable tester always reports a fault at 0 m, whatever you connect.</p>`,
        choice("What does it see?", ["Its own pulse on the way out", "A break in the plug"], 0, "It correlates best of all. Ignore the first moments, or subtract a measurement without a cable.")),
      lab("deg-o4", "a meter that knows its own faults", `<p>Find an echo in the noise in Python. Then build the bench meter that ends this module: volts, ohms and farads, each with its doubt.</p>`),
      reading("c", "Where does your program find the break in the first cable, in metres?", "", 22.5, 24.5),
      compare("c", "distance to the break", 23.44, "", "You couldn't see that echo with your eyes."),
      practice],
    gens: [
      () => { const t = M.pick([50, 80, 120, 300, 500]), v = M.pick([200, 210, 250]); return plain(`An echo comes after ${t} ns, at ${v} m each µs. How far away is the fault, in metres?`, v * t / 2000, "", `${v} × ${t / 1000} ÷ 2 = <b>${r3(v * t / 2000)} m</b>.`); },
      () => { const z0 = M.pick([50, 75, 100]), k = M.pick([1.5, 2, 3, 4]); const z = z0 * k; return plain(`A cable of ${z0} Ω meets ${z} Ω. How large is the reflection?`, (z - z0) / (z + z0), "", `${r3(z - z0)} ÷ ${r3(z + z0)} = <b>${r3((z - z0) / (z + z0))}</b>.`); },
      () => { const p = [1, M.pick([1, -1]), -1, 1], s = p.map((x) => x * M.int(1, 4)); return plain(`Pattern ${p.join(", ")}. Signal ${s.join(", ")}. What's the correlation?`, s.reduce((a, x, i) => a + x * p[i], 0), "", `${s.map((x, i) => x * p[i]).join(" + ")} = <b>${s.reduce((a, x, i) => a + x * p[i], 0)}</b>.`); },
      () => { const n = M.pick([4, 25, 100, 400]); return plain(`A pattern gets ${n} times as long. How many times better does its peak stand out?`, root(n), "", `√${n} = <b>${root(n)}</b>.`); },
      () => { const r = M.pick([1.08, 1.1, 1.12]), n = M.int(215, 240); return plain(`The reference is ${r} V, and the Uno reads it as ${n} of 1,023. What's the supply?`, r * 1023 / n, "V", `${r} × 1,023 ÷ ${n} = <b>${r3(r * 1023 / n)} V</b>.`); },
      () => oneOf([["The echo comes back upside down. What's at the end?", ["A short", "A cut"], 0, "The voltage there must be 0, so the wave cancels it."], ["A cable ends in exactly its own Z₀. What comes back?", ["Nothing", "Half"], 0, "It looks like more cable."], ["Which signal gives the clearest single peak?", ["Random-looking bits", "A steady tone"], 0, "It fits itself only once."], ["How do you smooth a noisy spectrum?", ["Average several", "Take one with more points"], 0, "More points only show finer noise."]])
    ] });
})();
