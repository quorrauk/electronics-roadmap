// Degree, Year 2: Circuits and Systems (eight units). Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table, code } = EB.DEGREE.kit;

  // ---------- Unit 1 ----------
  G.add("cas", 1, {
    icon: "⚖️", summary: "A load cell answers a kilogram with a thousandth of a volt. Getting that number out cleanly is the whole art.",
    formulas: [
      { f: "bridge output = supply × sensitivity × load ÷ full load", says: "A load cell's datasheet gives mV per volt of supply.", ex: "5 V × 1 mV/V = 5 mV at full load" },
      { f: "CMRR = gain for the difference ÷ gain for what's common", says: "How well an amplifier ignores what both wires share.", ex: "100 dB: 2.5 V counts as 25 µV" },
      { f: "noise of averages = noise ÷ √n", says: "Only for noise that's random.", ex: "100 readings: 10 times less" }],
    steps: [
      card("Strain and bridges", `<p>Glue a thin zigzag of metal on a bar. Bend the bar, and the metal stretches by a thousandth. Its resistance changes by two thousandths. That's a <b>strain gauge</b>.</p><p>Nobody can measure 350.7 Ω against 350.0 Ω with a simple divider in a warm room. So four gauges form a <b>bridge</b>: two dividers side by side. You measure the <b>difference</b> between their middles, and heat, which changes all four, cancels out.</p>`,
        choice("All four gauges get 10 °C warmer. What does a perfect bridge show?", ["More load", "No change"], 1, "Both dividers keep their ratio.")),
      card("Millivolts on top of volts", `<p>With 5 V across the bridge, both outputs sit near <b>2.5 V</b>. The load only moves them apart by up to <b>5 mV</b>. The amplifier has to see the 5 mV and ignore the 2.5 V.</p><p>The part that both wires share is called <b>common mode</b>.</p>`,
        calc("A 5 kg load cell gives 1 mV/V, and its supply is 5 V. What does it give with 1 kg on it?", 0.001, "V", "5 V × 1 mV/V = 5 mV at 5 kg. A fifth of that is <b>1 mV</b>.")),
      card("The instrumentation amplifier", `<p>Two op-amps in front (each with a very high input resistance, so the bridge isn't loaded), and a third that takes the difference. One resistor sets the gain for both sides at once.</p><p>Its quality is its <b>CMRR</b>. With 1% resistors of your own it's poor. Chips have resistors trimmed by laser and reach 100 dB.</p>`,
        calc("A CMRR of 80 dB, and 2.5 V in common. How large an error is that, as if it were at the input?", 0.00025, "V", "80 dB is 10,000. 2.5 V ÷ 10,000 = <b>250 µV</b>, or 5% of a 5 mV signal.")),
      worked("one gram on a 5 kg cell", [
        ["1 mV/V and 5 V: 5 mV for 5,000 g", sheet], ["1 g gives <b>1 µV</b>", sum], ["An Uno's step is 4.9 mV: nearly 5,000 times too coarse", sum], ["An HX711 has a gain of 128 and 24 bits: a step is about 2.3 nV", sheet], ["Its noise is about 50 nV, or 0.05 g", sheet], ["So noise sets the limit here, and not the number of bits", ""]]),
      ask(calc("A 1 kg cell with 2 mV/V on a 5 V supply. What does 10 g give?", 0.0001, "V", "10 mV for 1,000 g. 10 g gives <b>100 µV</b>.")),
      card("Where noise comes from", `<ul><li><b>Thermal noise</b>: every resistor hisses. 1 kΩ gives 4 nV for each √Hz.</li><li><b>Flicker</b>: slow drift, stronger the slower you look</li><li><b>Pick-up</b>: mains hum and switching supplies. That's not random, and you can prevent it.</li></ul><p>So: amplify <b>first</b>, close to the sensor. Twist the two wires. Measure only as fast as you need to.</p>`,
        calc("4 nV for each √Hz, and you look at a band of 100 Hz. How much noise is that?", 40e-9, "V", "4 nV × √100 = <b>40 nV</b>.")),
      card("Fault finding: it creeps", `<p>Your scale shows 0.0 g. An hour later, with nothing on it, it shows 3 g.</p>`,
        choice("What's the likely cause?", ["The code", "Temperature and creep in the metal", "A broken bridge"], 1, "That's why kitchen scales set themselves to zero when you turn them on, and why there's a “tare” button.")),
      lab("deg-a5", "an amplifier and scale for a load cell", `<p>Find out in Python which amplifier is good enough. Then read the chip that has it inside.</p>`),
      reading("e", "In the Python program, how far off is ONE op-amp with 1% resistors? (In % of full load.)", "%", 4, 8),
      compare("e", "error with 1% resistors", 5.8, "%", "About 6% of full load, just from resistors that aren't quite equal. With three op-amps it's half as much. Only matched resistors make it good."),
      practice],
    gens: [
      () => { const s = M.pick([1, 2, 3]), f = M.pick([1, 5, 10, 20]), k = M.pick([0.1, 0.2, 0.5]) * f; return calc(`A ${f} kg load cell gives ${s} mV/V on a 5 V supply. What does it give with ${r3(k)} kg on it?`, 5 * s / 1000 * k / f, "V", `${5 * s} mV × ${r3(k)} ÷ ${f} = <b>${r3(5 * s * k / f)} mV</b>.`); },
      () => { const d = M.pick([60, 80, 100, 120]), v = M.pick([1, 2, 2.5, 5]); return calc(`A CMRR of ${d} dB, and ${v} V in common. How large an error is that, as if it were at the input?`, v / Math.pow(10, d / 20), "V", `${d} dB is ${Math.pow(10, d / 20).toLocaleString("en-GB")}. The error is <b>${EB.M.eng(v / Math.pow(10, d / 20), "V")}</b>.`); },
      () => { const n = M.pick([4, 9, 16, 25, 100]), s = M.pick([1, 2, 5, 10]); return plain(`Your readings have a noise of ${s} mV. You average ${n} of them. What noise is left, in mV?`, s / Math.sqrt(n), "mV", `${s} ÷ √${n} = <b>${r3(s / Math.sqrt(n))} mV</b>.`); },
      () => { const e = M.pick([4, 7, 10]), b = M.pick([25, 100, 400, 10000]); return calc(`An amplifier has a noise of ${e} nV for each √Hz. You look at a band of ${b} Hz. How much noise is that?`, e * 1e-9 * Math.sqrt(b), "V", `${e} × √${b} = <b>${e * Math.sqrt(b)} nV</b>.`); },
      () => oneOf([["Why do the bridge's two outputs go to an amplifier with a high input resistance?", ["To save power", "So it doesn't load the bridge"], 1, "Current drawn from the bridge would change its voltages."], ["Where does the first amplifier belong?", ["Next to the sensor", "Next to the computer"], 0, "Make the signal big before it picks up noise."], ["What does averaging NOT remove?", ["Hiss", "A steady offset"], 1, "It's the same in every reading."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("cas", 2, {
    icon: "🪜", summary: "A converter with 10 bits rarely gives you 10 good ones. Here's how to count them, and how to get more.",
    formulas: [
      { f: "step = range ÷ 2ᴺ", says: "The smallest difference that it can show.", ex: "5 V, 10 bits: 4.9 mV" },
      { f: "rounding noise = step ÷ √12", says: "What rounding alone does to a busy signal.", ex: "4.9 mV: 1.4 mV" },
      { f: "best signal to noise = 6.02 N + 1.76 dB", says: "For a sine that fills the whole range.", ex: "10 bits: 62 dB" },
      { f: "average 4ⁿ readings: n more bits", says: "Only if there's enough noise in the first place.", ex: "256 readings: 4 bits" }],
    steps: [
      card("Two kinds of cutting", `<p><b>Sampling</b> cuts up time, and you know its rule: more than twice as fast. <b>Quantising</b> cuts up the voltage into steps. Whatever lies between two steps is rounded.</p><p>Sampling can lose nothing. Quantising always loses something.</p>`,
        calc("A 12-bit converter with a range of 3.3 V. How big is one step?", 3.3 / 4096, "V", "3.3 ÷ 4,096 = <b>0.81 mV</b>.")),
      card("Rounding is noise", `<p>With a lively signal, the rounding error is anywhere between −½ and +½ of a step, all equally likely. Its RMS value is <b>step ÷ √12</b>.</p><p>Compare that with the largest sine that fits, and you get the formula of every datasheet: <b>6.02 N + 1.76 dB</b>. Each bit is worth 6 dB.</p>`,
        plain("What's the best signal-to-noise ratio of an 8-bit converter, in dB?", 49.9, "dB", "6.02 × 8 + 1.76 = <b>49.9 dB</b>.")),
      worked("how many bits are left?", [
        ["An Uno: 10 bits, 5 V", sheet], ["Readings of a steady voltage spread by 0.5 steps", meas], ["A perfect one has 1 ÷ √12 = 0.289 steps", sum], ["0.5 ÷ 0.289 = 1.73 times more noise", sum], ["log₂ 1.73 = 0.8 bits lost", sum], ["So it's a <b>9.2-bit</b> converter. That number is called ENOB, the effective number of bits", ""]]),
      ask(plain("Your readings spread by 1.16 steps, four times a perfect converter's 0.29. How many bits have you lost?", 2, "", "log₂ 4 = <b>2</b>.")),
      card("More bits from averaging", `<p>Average 4 readings and the noise halves: one more bit. 16 give two, 256 give four. That's <b>oversampling</b>, and it's how a 1-bit converter in a phone can record music with 16 bits.</p><p>But there must be <b>noise of at least half a step</b>. If all the readings are the same, their average is the same too.</p>`,
        choice("A perfectly quiet 2.0024 V goes into a converter with steps of 5 mV. You average a million readings. What do you get?", ["2.0024 V", "2.000 V"], 1, "Every reading says the same. Add a little noise on purpose (dither), and it works.")),
      card("The reference", `<p>A converter only compares. If its reference moves, all your readings move. On an Uno that's the USB's 5 V by default, and it's somewhere between 4.7 and 5.2 V.</p><p>If the sensor is a divider on the <b>same</b> supply, this cancels out. That's called <b>ratiometric</b>, and it's why a knob or a load cell needs no good reference.</p>`,
        choice("You measure a battery's voltage against a 5 V that comes from USB. What do you need?", ["More bits", "A better reference", "More averaging"], 1, "The error is the same in every reading.")),
      card("Fault finding: 3 LSBs of jumping", `<p>Your readings jump by three steps, always when the motor runs.</p>`,
        choice("What do you do first?", ["Average more", "Look at the wiring: ground, supply, a 100 nF at the pin", "Buy a 16-bit converter"], 1, "More bits would only show the same disturbance in finer steps.")),
      lab("deg-a6", "measure a converter's real resolution", `<p>First in Python with a converter that's perfect. Then on your Uno, which isn't.</p>`),
      reading("s", "In Python, with noise of 0.5 steps and 256 readings: what's the typical error, in steps?", "", 0.02, 0.07),
      compare("s", "error after averaging", 0.036, "", "√(0.5² + 0.289²) ÷ 16 = 0.036 steps. Without any noise it stays at 0.29, however often you read."),
      practice],
    gens: [
      () => { const n = M.pick([8, 10, 12, 16]), v = M.pick([1.1, 2.5, 3.3, 5]); return calc(`A ${n}-bit converter with a range of ${v} V. How big is one step?`, v / 2 ** n, "V", `${v} ÷ ${(2 ** n).toLocaleString("en-GB")} = <b>${EB.M.eng(v / 2 ** n, "V")}</b>.`); },
      () => { const n = M.int(6, 16); return plain(`What's the best signal-to-noise ratio of a ${n}-bit converter, in dB?`, 6.02 * n + 1.76, "dB", `6.02 × ${n} + 1.76 = <b>${r3(6.02 * n + 1.76)} dB</b>.`); },
      () => { const n = M.int(1, 5); return whole(`How many readings do you average to gain ${n} bit${n > 1 ? "s" : ""}?`, 4 ** n, `4${"²³⁴⁵"[n - 2] || ""} = <b>${4 ** n}</b>.`); },
      () => { const s = M.pick([1, 2, 5, 10]); return calc(`A converter's step is ${s} mV. How large is its rounding noise (RMS)?`, s / 1000 / Math.sqrt(12), "V", `${s} ÷ √12 = <b>${r3(s / Math.sqrt(12))} mV</b>.`); },
      () => { const n = M.pick([10, 12, 14]), l = M.int(1, 3); return whole(`A ${n}-bit converter has ${2 ** l} times the noise of a perfect one. What's its effective number of bits?`, n - l, `log₂ ${2 ** l} = ${l}. ${n} − ${l} = <b>${n - l}</b>.`); }
    ] });

  // ---------- Unit 3 ----------
  G.add("cas", 3, {
    icon: "🎚️", summary: "Build a converter from resistors, then use it backwards. That's how most ADC chips work inside.",
    formulas: [
      { f: "V = Vref × code ÷ 2ᴺ", says: "What a DAC gives.", ex: "5 V × 11 ÷ 16 = 3.44 V" },
      { f: "R-2R: each node sees R to its left, whatever the length", says: "So only two values are needed, for any number of bits.", ex: "10 kΩ and 20 kΩ" },
      { f: "SAR: N comparisons for N bits", says: "Halve what's left each time.", ex: "10 bits: 10 steps, not 1,024" },
      { f: "INL, DNL", says: "How far each code is off, and how uneven the steps are.", ex: "DNL below −1: a code is missing" }],
    steps: [
      card("Bits to volts", `<p>Give each bit a resistor: R for the highest, 2R for the next, 4R, 8R … With 10 bits, the last one is 512 R, and the first must be exact to 0.1%, or its mistake is bigger than the lowest bit.</p><p>A <b>ladder</b> of only R and 2R does the same with two values. Each step along it halves the voltage.</p>`,
        choice("Why is it easier to make 20 equal resistors than one R and one 512 R that fit?", ["Equal ones are cheaper", "Neighbours on a chip come out nearly the same, whatever their exact value"], 1, "A ladder only needs equal parts, not exact ones. 2R is just two of them.")),
      card("Why a ladder halves", `<p>Look from the far end. 2R to ground and 2R to bit 0: side by side that's R. Add the R in the rail: 2R again. So each node sees the same thing as the last, and each step on the way to the output halves a bit's effect once more.</p>`,
        plain("A 4-bit ladder on 5 V, with the code 1000. What comes out, in V?", 2.5, "V", "5 × 8 ÷ 16 = <b>2.5 V</b>.")),
      worked("4 bits, code 1011", [
        ["1011 is 11", sum], ["5 V × 11 ÷ 16 = <b>3.44 V</b>", sum], ["One step is 0.3125 V", sum], ["The highest bit's resistor is 1% off: about 0.5% of 2.5 V = 13 mV", sum], ["That's 0.04 steps: no problem with 4 bits. With 10 bits, a step is 4.9 mV, and it would be <b>2.6 steps</b>", sum]]),
      ask(plain("An 8-bit DAC on 3.3 V gets the code 200. What comes out, in V?", 2.578, "V", "3.3 × 200 ÷ 256 = <b>2.58 V</b>.")),
      card("Three ways to go back", table([["Flash", "a comparator for each step", "as fast as light, and 1,023 comparators for 10 bits"], ["SAR", "guess, compare, halve", "most microcontrollers, up to a few million a second"], ["Delta-sigma", "1 bit, very fast, then average", "audio and scales, up to 24 bits"]]),
        choice("A kitchen scale has to show 0.1 g and has half a second. Which one?", ["Flash", "SAR", "Delta-sigma"], 2, "Slow and very fine. The HX711 is one.")),
      card("Guess from the top", `<p>SAR stands for <b>successive approximation</b>: Try 8 of 16. Too much? Then take it away. Try 4 more. And so on. It's like weighing with weights of 8, 4, 2 and 1.</p><p>While it's guessing, the input must <b>not move</b>. So a small capacitor takes a copy first: <b>sample and hold</b>. That capacitor also draws a gulp of charge from your sensor.</p>`,
        whole("How many comparisons does a 12-bit SAR converter need?", 12, "One for each bit: <b>12</b>.")),
      card("Fault finding: 0111 to 1000", `<p>You count up, and the output rises evenly. Except from 7 to 8, where it goes <b>down</b> a little.</p>`,
        choice("What's the matter?", ["The highest bit's resistor is too large", "The lowest bit is broken", "The supply is weak"], 0, "All the bits change at once there, so the highest one alone must beat the three others together. That's where a converter is at its worst.")),
      lab("deg-a7", "a converter from plain resistors", `<p>First it makes a staircase. Then, with the comparator inside your Uno, it measures.</p>`),
      reading("v", "Your ladder at code 10: how many volts?", "V", 2.9, 3.4),
      compare("v", "code 10 of 16 on 5 V", 3.125, "V", "3.125 V. Pin resistance (about 25 Ω) and 1% resistors make it differ by a few mV. The Uno's 5 V is usually the larger error."),
      practice],
    gens: [
      () => { const n = M.pick([4, 8, 10]), c = M.int(1, 2 ** n - 1), v = M.pick([3.3, 5]); return plain(`A ${n}-bit DAC on ${v} V gets the code ${c}. What comes out, in V?`, v * c / 2 ** n, "V", `${v} × ${c} ÷ ${2 ** n} = <b>${r3(v * c / 2 ** n)} V</b>.`); },
      () => { const v = M.int(5, 48) / 10; return whole(`A 4-bit SAR converter on 5 V gets ${v} V. Which code does it end up with? (It keeps a bit if the guess isn't above the input.)`, Math.floor(v / 5 * 16 + 1e-9) || 0, `${v} ÷ 5 × 16 = ${r3(v / 5 * 16)}, so <b>${Math.floor(v / 5 * 16 + 1e-9)}</b>.`); },
      () => { const n = M.pick([4, 6, 8]); return whole(`How many comparators does a ${n}-bit flash converter need?`, 2 ** n - 1, `One between each two steps: ${2 ** n} − 1 = <b>${2 ** n - 1}</b>.`); },
      () => { const n = M.pick([8, 10, 12]), us = M.pick([1, 2, 10]); return calc(`A ${n}-bit SAR converter needs ${us} µs for each comparison. How long does a conversion take?`, n * us * 1e-6, "s", `${n} × ${us} = <b>${n * us} µs</b>.`); },
      () => { const n = M.pick([4, 6, 8, 10]); return whole(`How many resistors of 10 kΩ do you need for a ${n}-bit R-2R ladder, if you make each 20 kΩ from two?`, 3 * n + 1, `${n} for the bits and 1 at the end are 2R: ${2 * (n + 1)}. ${n - 1} in the rail. Together <b>${3 * n + 1}</b>.`); }
    ] });

  // ---------- Unit 4 ----------
  G.add("cas", 4, {
    icon: "🎛️", summary: "Two RCs give a soft knee. Add one amplifier and a little feedback, and you choose how sharp it is.",
    formulas: [
      { f: "H = 1 ÷ (s² + s/Q + 1), s in units of ω₀", says: "Every second-order low-pass. Q sets the shape of the knee.", ex: "Q = 0.707: Butterworth, as flat as possible" },
      { f: "f₀ = 1 ÷ (2πR√(C₁C₂))", says: "Sallen-Key with equal resistors.", ex: "10 kΩ, 22 nF and 11 nF: 1,023 Hz" },
      { f: "Q = ½ √(C₁ ÷ C₂)", says: "C₁ is the one that goes to the output.", ex: "C₁ = 2C₂: 0.707" },
      { f: "order n: −20n dB per decade", says: "Each pole takes 20 dB more.", ex: "2nd order: −40 dB at 10 × f₀" }],
    steps: [
      card("Why not just two RCs?", `<p>Two RC stages in a row fall steeply far away, but already lose <b>6 dB at the knee</b>, and 3.5 dB well before it. The corner is round.</p><p>Without a coil, passive parts can't do any better: their Q never gets above ½. An amplifier that <b>feeds a little back</b> props the corner up.</p>`,
        choice("What does the amplifier in an active filter do that resistors and capacitors can't?", ["Get Q above ½ without a coil", "Remove noise"], 0, "Coils at 1 kHz would be heavy and expensive.")),
      card("Sallen and Key's circuit", `<p>Input — R — a — R — b. <b>C₂</b> goes from b to ground. A buffer copies b to the output. <b>C₁</b> goes from a <b>back to the output</b>.</p><p>Well below the knee nothing happens. Near the knee, C₁ pushes the signal up at just the right moment. Far above, both capacitors are short circuits and nothing gets through.</p>`,
        plain("C₁ = 40 nF and C₂ = 10 nF, equal resistors. What's Q?", 1, "", "½ × √4 = <b>1</b>.")),
      worked("Butterworth at 1 kHz", [
        ["Butterworth has Q = 0.707, so C₁ = 2 × C₂", sum], ["C₂ = 11 nF (10 nF and 1 nF side by side), C₁ = 22 nF", mine], ["√(22 × 11) = 15.6 nF", sum], ["R = 1 ÷ (2π × 1,000 × 15.6 nF) = 10.2 kΩ", sum], ["Buy <b>10 kΩ</b>. f₀ = 1,023 Hz", sum], ["At 10 kHz: −40 dB, so a hundredth", sum]]),
      ask(calc("R = 10 kΩ, C₁ = 20 nF and C₂ = 5 nF. What's f₀?", 1591.5, "Hz", "√(20 × 5) = 10 nF. 1 ÷ (2π × 10k × 10n) = <b>1.59 kHz</b>.")),
      card("Which shape?", table([["Butterworth", "flat, then falls", "the safe choice"], ["Chebyshev", "ripples, but falls sooner", "when a neighbour is close"], ["Bessel", "soft, but keeps the shape of pulses", "for data and scopes"]]) + `<p>For higher orders, put second-order stages in a row, each with its own Q from a table.</p>`,
        choice("You filter a digital pulse, and its shape matters. Which one?", ["Chebyshev", "Bessel"], 1, "It delays all frequencies by about the same time.")),
      card("What the op-amp can't do", `<p>It must still be quick at frequencies you want to <b>stop</b>. An LM358 has a gain-bandwidth of about 1 MHz. For a unity-gain Sallen-Key at 1 kHz that's plenty. At 100 kHz the filter would start to leak: far above its knee, the signal goes through C₁ straight to the output.</p>`,
        choice("Your 1 kHz filter stops 10 kHz well, but at 5 MHz something gets through. Why?", ["The op-amp is too slow there to hold its output down", "The capacitors are too small"], 0, "Put a simple RC after it, for the very high frequencies.")),
      card("Fault finding: a hump at the knee", `<p>Your low-pass makes 900 Hz <b>louder</b> than 100 Hz.</p>`,
        choice("What's wrong?", ["R is too large", "C₁ and C₂ are swapped, or C₁ is too large", "The op-amp has no power"], 1, "Q is above 0.707. If C₁ and C₂ are swapped, Q is 0.35 and the knee is too soft. With C₁ too large you get the hump.")),
      lab("deg-a4", "a filter to a specification", `<p>Design it, check it in LTspice, then let an Uno play tones through it and draw its curve.</p>`),
      reading("d", "In LTspice, what's the Sallen-Key's level at 700 Hz? (Without the minus sign, in dB.)", "dB", 0.4, 1.5),
      compare("d", "loss at 700 Hz", 0.86, "dB", "0.9 dB, where the two plain RC stages have already lost 3.5 dB. Far above the knee, both fall just as steeply."),
      practice],
    gens: [
      () => { const c2 = M.pick([1, 2.2, 4.7, 10]), k = M.pick([1, 2, 4, 9, 16]); return plain(`A Sallen-Key low-pass with equal resistors has C₂ = ${c2} nF and C₁ = ${r3(c2 * k)} nF. What's Q?`, Math.sqrt(k) / 2, "", `½ × √${k} = <b>${r3(Math.sqrt(k) / 2)}</b>.`); },
      () => { const r = M.pick([4.7, 10, 22, 47]), a = M.pick([1, 4.7, 10]), k = M.pick([2, 4]); const f = 1 / (2 * PI * r * 1e3 * a * 1e-9 * Math.sqrt(k)); return calc(`R = ${r} kΩ (both), C₂ = ${a} nF, C₁ = ${r3(a * k)} nF. What's f₀?`, f, "Hz", `1 ÷ (2π × ${r}k × ${r3(a * Math.sqrt(k))}n) = <b>${EB.M.eng(f, "Hz")}</b>.`); },
      () => { const n = M.int(1, 5); return plain(`An order-${n} low-pass. How many dB does it lose from 10 × f₀ to 100 × f₀?`, 20 * n, "dB", `20 × ${n} = <b>${20 * n} dB</b>.`); },
      () => { const n = M.int(2, 4), d = M.pick([1, 2]); return whole(`A Butterworth filter of order ${n}, ${d === 1 ? "ten" : "a hundred"} times above its knee. What fraction of the voltage is left? Answer the number under “one …th”.`, 10 ** (n * d), `10^${n * d} = <b>${(10 ** (n * d)).toLocaleString("en-GB")}</b>.`); },
      () => oneOf([["Which Q gives the flattest response?", ["0.5", "0.707", "2"], 1, "Butterworth."], ["Two buffered RC stages, both at 1 kHz. How much do you lose at 1 kHz?", ["3 dB", "6 dB"], 1, "3 dB for each."], ["You want to move f₀ but keep Q. What do you change?", ["Both resistors by the same factor", "C₁ only"], 0, "Q depends on the ratio of the capacitors."]])
    ] });

  // ---------- Unit 5 ----------
  G.add("cas", 5, {
    icon: "🏎️", summary: "Four switches turn a motor both ways. Close the wrong two, and you've made a heater.",
    formulas: [
      { f: "forward: 1 and 4 · back: 2 and 3", says: "Always one at the top and one at the bottom, on opposite sides.", ex: "Same side: a short circuit" },
      { f: "heat = I² × R(on)", says: "For MOSFETs.", ex: "1 A through 0.5 Ω: 0.5 W" },
      { f: "heat = I × V(lost)", says: "For old bipolar drivers.", ex: "L293D: about 2.5 V × 0.6 A = 1.5 W" },
      { f: "stall current = V ÷ R(winding)", says: "The most it ever draws. Design for this.", ex: "6 V ÷ 4 Ω = 1.5 A" }],
    steps: [
      card("The H", `<p>Draw an H. The motor is the bar in the middle. In each leg sits a switch: two on top to the supply, two below to ground.</p><p>Top left and bottom right: current flows one way. Top right and bottom left: the other way. That's an <b>H-bridge</b>.</p>`,
        choice("Both switches on the left side close. What happens?", ["The motor brakes", "The supply is shorted"], 1, "It's called shoot-through. Drivers leave a short gap, the dead time, so that it can't happen.")),
      card("Coast or brake", `<p>Open all four: the motor rolls on, <b>coasts</b>. Close both at the bottom: the motor is a generator with its ends joined. It pushes a large current through itself and <b>brakes</b> hard.</p><p>So “off” isn't enough of a word. You have to say which one.</p>`,
        choice("A robot has to stop exactly at a line. Which one?", ["Coast", "Brake"], 1, "It would roll past the line.")),
      card("Speed by switching", `<p>PWM switches the bridge a few thousand times a second. The motor's coil keeps the current flowing in between, through diodes or through the lower switches. So the current is nearly smooth, and the motor feels the <b>average</b> voltage.</p><p>Below 1 kHz it hums. Above 20 kHz nobody hears it, but the switches get warmer.</p>`,
        plain("A 12 V supply and 40% PWM. What average voltage does the motor feel, in V?", 4.8, "V", "12 × 0.4 = <b>4.8 V</b>.")),
      worked("two drivers for a 6 V motor", [
        ["The winding has 4 Ω, so it stalls at 6 ÷ 4 = <b>1.5 A</b>", meas], ["L293D: only 0.6 A, and it loses about 2.5 V", sheet], ["TB6612: 1.2 A (3.2 A for a moment), 0.5 Ω in all", sheet], ["At 0.5 A the L293D makes 1.25 W of heat and leaves 3.5 V for the motor", sum], ["The TB6612 makes 0.125 W and leaves 5.75 V", sum], ["So use the TB6612, and don't let it stall for long", ""]]),
      ask(calc("A driver has 0.3 Ω in all, and the motor draws 2 A. How much heat is that?", 1.2, "W", "4 × 0.3 = <b>1.2 W</b>.")),
      card("Gates and high sides", `<p>The lower MOSFET is easy: its source is at ground. The upper N-MOSFET's source rides up with the motor to the supply. So its gate needs a voltage <b>above</b> the supply. Driver chips make it with a small capacitor that's pumped up at each cycle (<b>bootstrap</b>).</p><p>Small bridges use a P-MOSFET on top instead.</p>`,
        choice("A bootstrap driver runs at 100% PWM for minutes. What goes wrong?", ["Nothing", "The capacitor never gets recharged, and the upper switch fades"], 1, "That's why some drivers allow only 98%.")),
      card("Fault finding: the chip resets", `<p>Whenever the motor starts, your microcontroller starts again from the beginning.</p>`,
        choice("What's the first thing to do?", ["Reinstall the software", "Give the motor its own supply, join the grounds, and put a big capacitor at the driver"], 1, "At the start a motor draws its stall current, and that pulls the supply down.")),
      lab("deg-p1", "drive a motor both ways", `<p>In Tinkercad first, where nothing burns. Then with a real driver.</p>`),
      reading("m", "In the L293D's datasheet: how many volts does it lose in all, at 0.6 A? (High side plus low side, typical.)", "V", 2, 3.7),
      compare("m", "voltage lost in an L293D", 2.6, "V", "1.4 V at the top and 1.2 V at the bottom: 2.6 V typical, and up to 3.6 V. At 0.6 A that's about 1.6 W of heat, in a chip the size of a fingernail."),
      practice],
    gens: [
      () => { const v = M.pick([3, 6, 9, 12]), r = M.pick([1.5, 2, 3, 4, 6]); return calc(`A ${v} V motor has a winding of ${r} Ω. What's its stall current?`, v / r, "A", `${v} ÷ ${r} = <b>${r3(v / r)} A</b>.`); },
      () => { const i = M.pick([0.5, 1, 1.5, 2, 3]), r = M.pick([0.1, 0.2, 0.5]); return calc(`A MOSFET bridge has ${r} Ω in all, and the motor draws ${i} A. How much heat is that?`, i * i * r, "W", `${r3(i * i)} × ${r} = <b>${r3(i * i * r)} W</b>.`); },
      () => { const v = M.pick([6, 9, 12, 24]), d = M.int(2, 9) * 10; return plain(`A ${v} V supply and ${d}% PWM. What average voltage does the motor feel, in V?`, v * d / 100, "V", `${v} × ${d / 100} = <b>${r3(v * d / 100)} V</b>.`); },
      () => { const i = M.pick([0.2, 0.3, 0.5, 0.6]); return calc(`An L293D loses 2.5 V in all, and the motor draws ${i} A. How much heat is that?`, 2.5 * i, "W", `2.5 × ${i} = <b>${r3(2.5 * i)} W</b>.`); },
      () => oneOf([["Which two switches must never close together?", ["Top left and bottom right", "Top left and bottom left"], 1, "That shorts the supply."], ["Both lower switches are closed. What does the motor do?", ["It coasts", "It brakes"], 1, "Its own current stops it."], ["What are the diodes across the switches for?", ["They let the coil's current go on when a switch opens", "They show the direction"], 0, "Without them, the coil makes a high voltage."]])
    ] });

  // ---------- Unit 6 ----------
  G.add("cas", 6, {
    icon: "🧮", summary: "Shift registers turn 3 pins into 64. Memories turn addresses into answers. Put both on one chip, and you have an FPGA.",
    formulas: [
      { f: "shift register: one bit per clock, then latch", says: "Slow in, then all at once out.", ex: "16 bits at 1 MHz: 16 µs" },
      { f: "matrix: rows × columns LEDs, rows + columns pins", says: "Light one row at a time, faster than the eye.", ex: "8 × 8: 64 LEDs, 16 pins" },
      { f: "a LUT with k inputs: 2ᵏ bits of memory", says: "Any logic function of k inputs is just a small table.", ex: "4 inputs: 16 bits" }],
    steps: [
      card("Saving pins", `<p>64 LEDs would need 64 pins. A <b>matrix</b> joins them in 8 rows and 8 columns: 16 pins. You light one row, then the next, 100 times a second or more, and the eye sees them all.</p><p>A <b>shift register</b> brings it down to 3 pins: data, clock and latch.</p>`,
        plain("A matrix lights one of 8 rows at a time. For what percentage of the time is each LED on, at most?", 12.5, "%", "1 ÷ 8 = <b>12.5%</b>. So each needs a higher current while it's on.")),
      card("Shift, then latch", `<p>On each rising clock, every bit moves along by one, and a new one comes in. During that time the outputs would flicker. So there's a second row of flip-flops: only when the <b>latch</b> rises do all the bits go to the outputs, together.</p>`,
        calc("You shift 32 bits with a 1 MHz clock. How long does that take?", 32e-6, "s", "32 × 1 µs = <b>32 µs</b>.")),
      worked("a word for the MAX7219", [
        ["It takes 16 bits: 4 unused, a 4-bit address and 8 bits of data", sheet], ["Row 3 should show 0110 0110", mine], ["Address 3, data 66 in hex: the word is <b>0366</b>", sum], ["Highest bit first, then CS up: that stores it", sheet], ["Eight words for one picture: 128 clocks", sum], ["The chip then scans the rows by itself, 800 times a second", sheet]]),
      card("Kinds of memory", table([["Flip-flops", "a few hundred", "at once, inside the logic"], ["SRAM", "fast, 6 transistors a bit", "gone without power"], ["DRAM", "a tiny capacitor for each bit", "must be refreshed all the time"], ["Flash", "stays without power", "slow to write, wears out"]]),
        choice("Where does an Uno keep your program when it's unplugged?", ["SRAM", "Flash"], 1, "Variables are in SRAM. That's why they start again.")),
      card("A table can be any gate", `<p>Take a memory with 4 address lines and 1 bit out. Fill in its 16 bits as you like, and it's <b>any</b> function of 4 inputs: AND, XOR, a vote, whatever. That's a <b>look-up table</b>, LUT for short.</p><p>An <b>FPGA</b> is thousands of LUTs, each with a flip-flop, blocks of SRAM, and wires with switches between them. Your “program” only fills in the tables and sets the switches.</p>`,
        whole("How many different functions of 2 inputs are there? (A table with 4 entries, each 0 or 1.)", 16, "2⁴ = <b>16</b>.")),
      ask(whole("How many bits does a LUT with 6 inputs hold?", 64, "2⁶ = <b>64</b>.")),
      card("Fault finding: ghost pixels", `<p>In your own row scanner, each LED's neighbour in the next row glows faintly.</p>`,
        choice("What's missing?", ["Resistors", "Turning the columns off before you go to the next row", "A faster clock"], 1, "For a moment the new row shows the old picture. Blank, switch, then show.")),
      lab("deg-d10", "drive an LED matrix with no library", `<p>Three wires, one shift register, and pictures in flash memory.</p>`),
      reading("w", "How many clock pulses does one full picture take?", "", 100, 160),
      compare("w", "clocks for one picture", 128, "", "8 rows × 16 bits = 128. At the Uno's digitalWrite speed that takes a little over 1 ms. With its SPI hardware it's about 16 µs."),
      practice],
    gens: [
      () => { const r = M.pick([5, 8, 16]), c = M.pick([7, 8, 16, 32]); return whole(`A matrix has ${r} rows and ${c} columns. How many pins does it need?`, r + c, `${r} + ${c} = <b>${r + c}</b>, for ${r * c} LEDs.`); },
      () => { const n = M.pick([8, 16, 24, 64]), f = M.pick([0.5, 1, 2, 8]); return calc(`You shift ${n} bits with a ${f} MHz clock. How long does that take?`, n / f * 1e-6, "s", `${n} ÷ ${f} = <b>${r3(n / f)} µs</b>.`); },
      () => { const k = M.int(2, 7); return whole(`How many bits does a LUT with ${k} inputs hold?`, 2 ** k, `2 to the power ${k} is <b>${2 ** k}</b>.`); },
      () => { const a = M.int(1, 8), d = M.int(16, 255); return choice(`Which 16-bit word writes ${d.toString(16).toUpperCase()} (hex) to address ${a}?`, [`${d.toString(16).toUpperCase()}0${a}`, `0${a}${d.toString(16).toUpperCase()}`], 1, "The address comes first, and the data is the low byte."); },
      () => oneOf([["Which memory loses its contents without power?", ["Flash", "SRAM"], 1, ""], ["What does the latch of a shift register do?", ["Moves the bits along", "Shows all the bits at once"], 1, ""], ["What's in an FPGA's logic cell?", ["A LUT and a flip-flop", "A small processor"], 0, "And switches for the wires."]])
    ] });

  // ---------- Unit 7 ----------
  G.add("cas", 7, {
    icon: "🚦", summary: "Verilog looks like a program. It isn't one. You're describing wires, and everything happens at once.",
    formulas: [
      { f: "always @(posedge clk) q <= d;", says: "A flip-flop. Use <= here.", ex: "Everything on the right is the old value" },
      { f: "assign y = a & b;", says: "Just wires and gates, always active.", ex: "The order of the lines doesn't matter" },
      { f: "counter bits = ⌈log₂(count)⌉", says: "How wide a counter has to be.", ex: "27 million: 25 bits" }],
    steps: [
      card("Describe, don't command", `<p>In C, lines run one after the other. In Verilog each line is a piece of <b>hardware</b>, and all of them are there at the same time. Two always blocks are two circuits side by side.</p>${code("module and_gate(input a, input b, output y);\n  assign y = a & b;\nendmodule")}`,
        choice("You swap two assign lines. What changes?", ["Nothing", "The result comes later"], 0, "It's like drawing the same two gates in another order.")),
      card("Flip-flops", `<p>State lives in flip-flops. They change on the clock's rising edge, all together:</p>${code("always @(posedge clk) begin\n  a <= b;\n  b <= a;\nend")}<p>With <b>&lt;=</b> both read the <b>old</b> values first. So this swaps a and b, with no helper variable.</p>`,
        choice("What would C do with a = b; b = a;?", ["Swap them too", "Make both equal to the old b"], 1, "There the second line already sees the new a.")),
      worked("one tick a second from 27 MHz", [
        ["The board's clock: 27,000,000 a second", sheet], ["Count from 0 to 26,999,999, then start again", sum], ["log₂ 27,000,000 = 24.7, so <b>25 bits</b>", sum], ["tick = (count == 26,999,999): 1 for a single clock", sum], ["Everything else runs on the same clock and does something only when tick is 1", mine], ["For the test, make the divider a parameter and set it to 4. Otherwise the simulation takes for ever", ""]]),
      ask(whole("How many bits does a counter need that counts from 0 to 999?", 10, "2⁹ = 512 is too few, 2¹⁰ = 1,024 is enough: <b>10</b>.")),
      card("A state machine in three parts", `<ol><li><b>State register</b>: always @(posedge clk) state &lt;= next</li><li><b>Next state</b>: from the state and the inputs</li><li><b>Outputs</b>: from the state only</li></ol><p>That's your Year 1 pedestrian crossing, written down. Give each state a name with localparam.</p>`,
        choice("Why take the outputs from the state only?", ["It's shorter", "So a glitch on an input can't make the lamps flicker"], 1, "That's called a Moore machine.")),
      card("The two traps", `<ul><li><b>A latch by accident.</b> In a block without a clock, if you don't say what an output is in every case, the tool builds memory to keep the old value. Give each output a value first.</li><li><b>No reset.</b> In a simulator, registers start as x, “unknown”, and everything they touch becomes x.</li></ul>`,
        choice("Your simulation shows red lines with x everywhere. What do you check first?", ["The reset", "The clock's speed"], 0, "One register that never got a value spoils all the rest.")),
      card("Fault finding: it works in the simulator only", `<p>On the board, a button makes your counter jump by 3 or 7.</p>`,
        choice("What's different on the real board?", ["The button bounces, and it isn't in step with the clock", "The FPGA is too slow"], 0, "Pass it through two flip-flops, then wait until it's been steady for 10 ms.")),
      lab("deg-d4", "traffic lights in Verilog", `<p>A counter, a state machine and three lamps, with a test that says PASS.</p>`),
      reading("r", "At which tick does the light turn green for the first time?", "", 5, 9),
      compare("r", "first green", 7, "", "5 ticks of red and 2 of red and amber: tick 7. The whole cycle takes 14."),
      practice],
    gens: [
      () => { const n = M.pick([10, 60, 100, 250, 1000, 5000, 50000]); return whole(`How many bits does a counter need that counts from 0 to ${(n - 1).toLocaleString("en-GB")}?`, Math.ceil(Math.log2(n)), `2 to the power ${Math.ceil(Math.log2(n))} is ${2 ** Math.ceil(Math.log2(n))}: <b>${Math.ceil(Math.log2(n))}</b>.`); },
      () => { const f = M.pick([12, 25, 27, 50, 100]), h = M.pick([1, 10, 1000]); return whole(`A ${f} MHz clock should give ${h} tick${h > 1 ? "s" : ""} a second. How many clocks is that for each tick?`, f * 1e6 / h, `${f},000,000 ÷ ${h} = <b>${(f * 1e6 / h).toLocaleString("en-GB")}</b>.`); },
      () => { const a = M.int(1, 9), b = M.int(11, 19); return whole(`a is ${a} and b is ${b}. After one clock with a <= b; b <= a + b; what's b?`, a + b, `Both use the old values: ${a} + ${b} = <b>${a + b}</b>.`); },
      () => { const n = M.pick([3, 5, 6, 9, 12, 20]); return whole(`A state machine has ${n} states. How many flip-flops does it need at least?`, Math.ceil(Math.log2(n)), `2 to the power ${Math.ceil(Math.log2(n))} is enough for ${n}: <b>${Math.ceil(Math.log2(n))}</b>.`); },
      () => oneOf([["Two always blocks. Which runs first?", ["The upper one", "Neither: both at once"], 1, "They're separate circuits."], ["Which do you use inside always @(posedge clk)?", ["<=", "="], 0, "So that all registers read the old values."], ["What does x mean in a simulation?", ["Unknown", "Off"], 0, "Usually a missing reset."]])
    ] });

  // ---------- Unit 8 ----------
  G.add("cas", 8, {
    icon: "🔌", summary: "Two chips with two clocks have to agree on every bit. And your test has to be stricter than you are.",
    formulas: [
      { f: "bit time = 1 ÷ baud rate", says: "How long each bit stays on the line.", ex: "9,600: 104 µs" },
      { f: "8N1: 10 bits for 8", says: "One start bit, eight data bits, one stop bit.", ex: "9,600 baud: 960 bytes a second" },
      { f: "allowed clock error ≈ ½ bit ÷ 9.5 bits = 5%", says: "The last bit must still be read inside itself.", ex: "Both sides together. Aim for 2%" }],
    steps: [
      card("Three common links", table([["UART", "2 wires, no clock", "both must know the speed"], ["SPI", "clock, two data lines, and a select for each chip", "fast and simple"], ["I²C", "clock and one data line for up to 100 chips", "slow, with addresses"]]),
        choice("A display needs 10 million bits a second. Which one?", ["UART", "SPI", "I²C"], 1, "The clock wire lets it run at tens of megahertz.")),
      card("A UART frame", `<p>The line rests at 1. A <b>start bit</b> (0) says “now”. Then come 8 data bits, lowest first, and a <b>stop bit</b> (1).</p><p>There's no clock wire. So the receiver starts its own stopwatch at the first edge, waits half a bit to get to the middle, and then looks once every bit time.</p>`,
        calc("At 115,200 baud, how long is one bit?", 1 / 115200, "s", "1 ÷ 115,200 = <b>8.68 µs</b>.")),
      worked("how wrong may the clocks be?", [
        ["The receiver looks at the middle of each bit", ""], ["The stop bit's middle comes 9.5 bits after the edge", sum], ["It may be off by half a bit at most", sum], ["0.5 ÷ 9.5 = <b>5.3%</b> between the two clocks", sum], ["It also only sees the edge at its next clock: 1/16 of a bit lost", sum], ["So keep both within 2%. A crystal is 0.01% off, but a chip's own oscillator can be 5%", sheet]]),
      ask(whole("9,600 baud, 8N1. How many bytes a second?", 960, "9,600 ÷ 10 = <b>960</b>.")),
      card("A signal from another world", `<p>The line changes whenever it likes, not on your clock. If it changes just as a flip-flop looks, the flip-flop can hang between 0 and 1 for a moment: <b>metastable</b>.</p><p>Two flip-flops in a row give it a whole clock to make up its mind. Put them on <b>every</b> input from outside.</p>`,
        choice("Where do you put the two flip-flops?", ["On the outputs", "On each input that isn't in step with your clock"], 1, "Your own outputs already follow the clock.")),
      card("A test that marks itself", `<p>Looking at waves is fine for finding a bug. But a test should say <b>PASS</b> or <b>FAIL</b> without you:</p><ul><li>send, wait, <b>compare</b>, count</li><li>the edges: 00, FF, 55</li><li>then hundreds of random bytes</li><li>and a <b>time limit</b>, in case nothing arrives at all</li></ul>`,
        choice("Why test 55 (hex)?", ["It's 0101 0101, so the line changes at every bit", "It's the biggest byte"], 0, "It shows timing errors at once.")),
      card("Fault finding: ÿ and other strange letters", `<p>The serial monitor shows signs like “ÿ⸮x”. The board is running.</p>`,
        choice("What do you check first?", ["The baud rate on both sides", "The cable's length", "The chip"], 0, "Bytes arrive, but cut at the wrong places.")),
      lab("deg-d11", "a serial link that tests itself", `<p>You get the sender and the receiver. You write the test, and then you break them on purpose to see if it notices.</p>`),
      reading("n", "How many bytes did the finished test check?", "", 190, 215),
      compare("n", "bytes tested", 203, "", "3 + 200. It takes the simulator less than a second. By hand, you'd have stopped after five."),
      practice],
    gens: [
      () => { const b = M.pick([1200, 2400, 9600, 19200, 57600, 115200]); return calc(`At ${b.toLocaleString("en-GB")} baud, how long is one bit?`, 1 / b, "s", `1 ÷ ${b} = <b>${EB.M.eng(1 / b, "s")}</b>.`); },
      () => { const b = M.pick([2400, 9600, 19200, 38400, 115200]); return whole(`${b.toLocaleString("en-GB")} baud, 8N1. How many bytes a second?`, b / 10, `${b} ÷ 10 = <b>${b / 10}</b>.`); },
      () => { const f = M.pick([12, 16, 27, 50]), b = M.pick([9600, 115200]); return whole(`A ${f} MHz clock and ${b.toLocaleString("en-GB")} baud. How many clocks is one bit? (Nearest whole number.)`, Math.round(f * 1e6 / b), `${f},000,000 ÷ ${b} = ${r3(f * 1e6 / b)}, so <b>${Math.round(f * 1e6 / b)}</b>.`); },
      () => { const n = M.pick([10, 24, 100, 256]), b = M.pick([9600, 19200]); return calc(`How long does it take to send ${n} bytes at ${b.toLocaleString("en-GB")} baud, 8N1?`, n * 10 / b, "s", `${n} × 10 ÷ ${b} = <b>${EB.M.eng(n * 10 / b, "s")}</b>.`); },
      () => oneOf([["Which link has no clock wire?", ["UART", "SPI", "I²C"], 0, ""], ["Which bit of a byte does a UART send first?", ["The highest", "The lowest"], 1, ""], ["Your test passes. What do you do before you trust it?", ["Break the design on purpose, and see it fail", "Run it again"], 0, "A test that can't fail tells you nothing."]])
    ] });
})();
