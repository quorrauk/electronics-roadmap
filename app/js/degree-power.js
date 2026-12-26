// Degree, Year 2: Power Electronics and Power Systems (six units). Step format: see maths-data.js.
(function () {
  const { M, G, r3, eng, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table } = EB.DEGREE.kit;

  // ---------- Unit 1 ----------
  G.add("pow", 1, {
    icon: "🔻", summary: "Switch the supply on and off a hundred thousand times a second and let a coil smooth it. Almost nothing gets lost.",
    formulas: [
      { f: "Vout = D × Vin", says: "D is the part of the time that the switch is closed.", ex: "12 V, D = 0.42: 5 V" },
      { f: "ΔI = (Vin − Vout) × D ÷ (f × L)", says: "How much the coil's current goes up and down.", ex: "12→5 V, 47 µH, 100 kHz: 0.62 A" },
      { f: "ΔV ≈ ΔI ÷ (8 f C)  +  ΔI × ESR", says: "Ripple at the output. In real parts the ESR often wins.", ex: "0.62 A × 40 mΩ: 25 mV" },
      { f: "linear regulator: efficiency = Vout ÷ Vin", says: "The rest is heat.", ex: "5 from 12: 42%" }],
    steps: [
      card("Why a 7805 gets hot", `<p>A linear regulator is a resistor that adjusts itself. All the current goes through it, and the volts you don't want turn into heat.</p><p>A <b>switch</b> loses nothing: when it's open there's no current, and when it's closed there's no voltage across it. So switch the full supply on and off quickly, and take the <b>average</b>.</p>`,
        calc("A 7805 makes 5 V from 12 V, at 0.8 A. How much power turns into heat?", 5.6, "W", "7 V × 0.8 A = <b>5.6 W</b>. It needs a heat sink the size of a matchbox.")),
      card("The coil smooths it", `<p>Behind the switch, the voltage jumps between 12 V and 0. A coil hates sudden change. While the switch is closed its current climbs slowly, and while it's open the current flows on <b>through the diode</b> and falls slowly.</p><p>In the steady state, it rises exactly as much as it falls: (Vin − Vout) × D = Vout × (1 − D). Solve that, and you get <b>Vout = D × Vin</b>.</p>`,
        plain("You want 3.3 V from 12 V. Which duty, in %?", 27.5, "%", "3.3 ÷ 12 = <b>27.5%</b>.")),
      card("Choose the coil", `<p>Let the current ripple be about <b>a third</b> of the full load. Less needs a big coil, and more makes everything else work harder.</p>`,
        calc("12 V to 5 V (D = 0.417) at 500 kHz. The ripple may be 0.6 A. How large is the coil?", 9.73e-6, "H", "7 × 0.417 ÷ (500 k × 0.6) = <b>9.7 µH</b>. Five times the frequency, a fifth of the coil.")),
      worked("the ripple you'll get", [
        ["12 V to 5 V, 1 A, 100 kHz, 47 µH", mine], ["ΔI = 7 × 0.417 ÷ (100 k × 47 µ) = <b>0.62 A</b>", sum], ["So the coil runs between 0.69 and 1.31 A. It must not saturate below that", sum], ["The capacitor has 220 µF and an ESR of 40 mΩ", sheet], ["Ideal part: 0.62 ÷ (8 × 100 k × 220 µ) = 3.5 mV", sum], ["ESR part: 0.62 × 0.04 = <b>25 mV</b>. That's what counts", sum]]),
      ask(calc("The coil's current swings by 0.5 A, and the capacitor has an ESR of 20 mΩ. How large is the ripple from that?", 0.01, "V", "0.5 × 0.02 = <b>10 mV</b>.")),
      card("When the coil runs dry", `<p>With a light load, the coil's current reaches <b>zero</b> before the next pulse. The diode blocks, and the balance no longer holds: the voltage <b>climbs</b>. Real chips have a feedback loop that shortens the pulses, or skips some.</p><p>And in modern ones a second MOSFET replaces the diode, because 0.05 V is less than 0.4 V.</p>`,
        choice("A converter for 5 V with a fixed duty loses its load. What happens to the output?", ["It falls to 0", "It climbs well above 5 V", "It stays"], 1, "In the lab it reaches nearly 9 V.")),
      card("Fault finding: radio silence", `<p>Your badge has a buck converter 1 cm from the antenna. With it, the range drops to a third.</p>`,
        choice("What's the likely reason?", ["The converter takes too much current", "Its fast edges radiate"], 1, "The loop of switch, diode and input capacitor carries jumps of a full amp. Keep that loop tiny, and away from the antenna.")),
      lab("deg-q1", "design a 12 V to 5 V converter", `<p>Choose duty, coil and capacitor, check them in LTspice, and starve the coil on purpose. Then measure a £2 module against a 7805.</p>`),
      reading("v", "In LTspice: the output with a coil of only 10 µH?", "V", 5.5, 6.1),
      compare("v", "output with 10 µH", 5.8, "V", "5.8 V in place of 5. The coil runs dry in each cycle, and Vout = D × Vin no longer holds."),
      practice],
    gens: [
      () => { const [i, o] = M.pick([[12, 5], [12, 3.3], [9, 5], [5, 3.3], [24, 12], [24, 5], [5, 1.8]]); return plain(`A buck makes ${o} V from ${i} V. Which duty does it need, in %?`, 100 * o / i, "%", `${o} ÷ ${i} = <b>${r3(100 * o / i)}%</b>.`); },
      () => { const [i, o] = M.pick([[12, 5], [9, 5], [24, 12], [12, 3.3]]), f = M.pick([100, 250, 500]), L = M.pick([10, 22, 47]); const d = (i - o) * o / i / (f * 1e3 * L * 1e-6); return calc(`${i} V to ${o} V at ${f} kHz with ${L} µH. By how much does the coil's current go up and down?`, d, "A", `(${i} − ${o}) × ${r3(o / i)} ÷ (${f} k × ${L} µ) = <b>${eng(d, "A")}</b>.`); },
      () => { const [i, o] = M.pick([[12, 5], [9, 5], [12, 3.3], [7.4, 5]]), a = M.pick([0.1, 0.2, 0.5, 1]); return calc(`A linear regulator makes ${o} V from ${i} V at ${a} A. How much heat is that?`, (i - o) * a, "W", `${r3(i - o)} × ${a} = <b>${eng((i - o) * a, "W")}</b>.`); },
      () => { const p = M.pick([1, 2, 5, 10]), e = M.pick([80, 85, 90, 95]); return calc(`A converter gives ${p} W with an efficiency of ${e}%. How much turns into heat?`, p / (e / 100) - p, "W", `${p} ÷ ${e / 100} − ${p} = <b>${eng(p / (e / 100) - p, "W")}</b>.`); },
      () => oneOf([["You double the switching frequency. How large may the coil be for the same ripple?", ["Half", "Twice"], 0, "But the switching losses double."], ["What does the diode in a buck do?", ["It rectifies the mains", "It gives the coil's current a path while the switch is open"], 1, "Without it, the voltage would shoot up."], ["A microphone amplifier needs 100 mW. Which regulator?", ["Linear, because it's quiet", "Switching, because it's efficient"], 0, "At so little power the waste hardly matters. The ripple would."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("pow", 2, {
    icon: "🔺", summary: "Load a coil with current, then let go. Its voltage adds to the battery's, and 3 V become 5.",
    formulas: [
      { f: "Vout = Vin ÷ (1 − D)", says: "In the ideal case.", ex: "3 V, D = 0.4: 5 V" },
      { f: "Iin = Vout × Iout ÷ (Vin × η)", says: "The input pays with current. η is the efficiency.", ex: "5 V, 0.2 A from 3 V at 90%: 0.37 A" },
      { f: "buck-boost: |Vout| = Vin × D ÷ (1 − D)", says: "Up or down.", ex: "A LiPo (3 to 4.2 V) to 3.3 V" }],
    steps: [
      card("Fill, then add", `<ol><li>Switch <b>closed</b>: the coil hangs straight across the battery. Its current climbs, and its field fills with energy.</li><li>Switch <b>open</b>: the coil wants to keep its current. It raises its voltage until the diode opens, and pushes into the output <b>on top of</b> the battery.</li></ol>`,
        choice("With the switch never closing, what's at the output?", ["0 V", "About the battery's voltage, less the diode's"], 1, "The current just runs through. So a booster can't switch its output off by itself.")),
      card("How much is it?", `<p>Again, up must equal down: Vin × D = (Vout − Vin) × (1 − D). That gives <b>Vout = Vin ÷ (1 − D)</b>.</p>`,
        plain("You want 12 V from 3 V. Which duty, in %?", 75, "%", "1 − 3 ÷ 12 = <b>75%</b>.")),
      card("The input pays", `<p>Power can't come from nowhere. If the voltage goes up by 1.7, the battery's current is at least 1.7 times the output's. A tired battery with 1 Ω inside then loses even more volts, the booster asks for even more current …</p>`,
        calc("5 V and 0.5 A from a 3.7 V cell, at 90%. How much current does the cell give?", 0.751, "A", "2.5 W ÷ 0.9 ÷ 3.7 = <b>0.75 A</b>.")),
      worked("how long does a torch run?", [
        ["White LEDs: 5 V, 60 mA, so 0.3 W", mine], ["Two AA cells hold about 6 Wh at low current", sheet], ["The booster has 85%, so the cells give 0.353 W", sum], ["6 ÷ 0.353 = <b>17 hours</b>", sum], ["Without a booster, white LEDs would go dim after a few hours, when each cell falls below 1.4 V", ""], ["With it, you use the cells down to 0.9 V each. That's where the hours come from", ""]]),
      ask(calc("The output takes 100 mA at 5 V, and the efficiency is 88%. How much current do two AA cells (3 V) give?", 0.189, "A", "0.5 ÷ 0.88 ÷ 3 = <b>189 mA</b>.")),
      card("There's a limit", `<p>The formula says that D → 1 gives any voltage. In truth, the coil and the battery have resistance. Near D = 0.9 nearly everything is lost in them, and the voltage <b>falls</b> again.</p><p>In practice, one stage gives 3 to 5 times its input. For more, use a transformer.</p>`,
        choice("A control loop sees “too low” and raises D from 0.9 to 0.95. The output falls. What does the loop do next?", ["It lowers D", "It raises D further, and gets stuck"], 1, "Past the peak, more is less. So a good chip limits D and the current.")),
      card("Fault finding: it works on the bench supply only", `<p>Your booster runs well from a bench supply of 3.0 V. On two AA cells it starts, stutters and stops.</p>`,
        choice("What do you measure first?", ["The output's ripple", "The cells' voltage while the booster runs", "The coil"], 1, "At the start it pulls an amp. The cells drop, the chip switches off, the cells recover, and it starts again. A large capacitor at the input helps.")),
      lab("deg-q2", "get 5 V out of two AA cells", `<p>Turn the duty up in LTspice until more is less. Then draw the efficiency curve of a £1.50 module.</p>`),
      reading("p", "In LTspice: the output at D = 0.9?", "V", 14.5, 16.5),
      compare("p", "output at D = 0.9", 15.5, "V", "15.5 V, where the ideal formula says 30. And at 0.95 it falls to 12.8."),
      practice],
    gens: [
      () => { const [i, o] = M.pick([[3, 5], [3.7, 5], [3, 12], [5, 12], [3.7, 9], [6, 24]]); return plain(`A booster makes ${o} V from ${i} V. Which duty, if nothing is lost, in %?`, 100 * (1 - i / o), "%", `1 − ${i} ÷ ${o} = <b>${r3(100 * (1 - i / o))}%</b>.`); },
      () => { const i = M.pick([3, 3.7, 5]), d = M.pick([20, 40, 50, 60, 75]); return calc(`${i} V in, and a duty of ${d}%. What does an ideal booster give?`, i / (1 - d / 100), "V", `${i} ÷ ${r3(1 - d / 100)} = <b>${r3(i / (1 - d / 100))} V</b>.`); },
      () => { const v = M.pick([3, 3.7]), a = M.pick([0.1, 0.2, 0.5, 1]), e = M.pick([80, 85, 90]); return calc(`5 V at ${a} A from ${v} V, with ${e}%. How much current does the battery give?`, 5 * a / (e / 100) / v, "A", `${r3(5 * a)} W ÷ ${e / 100} ÷ ${v} = <b>${eng(5 * a / (e / 100) / v, "A")}</b>.`); },
      () => { const c = M.pick([1000, 2000, 3000]), e = M.pick([85, 90]), p = M.pick([0.5, 1, 2]); return plain(`A cell holds ${c} mAh at 3.7 V. A booster with ${e}% feeds a load of ${p} W. How many hours does it run?`, c / 1000 * 3.7 * e / 100 / p, "", `${r3(c / 1000 * 3.7)} Wh × ${e / 100} ÷ ${p} = <b>${r3(c / 1000 * 3.7 * e / 100 / p)}</b>.`); },
      () => oneOf([["A booster is switched off, but its output still shows 2.7 V. Is it broken?", ["Yes", "No, current runs through coil and diode"], 1, "Some chips have an extra switch to cut it off."], ["A LiPo goes from 4.2 V to 3.0 V, and you need 3.3 V. What do you need?", ["A buck", "A boost", "A buck-boost"], 2, "Sometimes down, sometimes up."], ["Why not leave a booster without a load?", ["It gets cold", "Without feedback, the voltage climbs with each pulse"], 1, "Each cycle adds energy and nobody takes it out."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("pow", 3, {
    icon: "🔁", summary: "Two coils on one core. They trade volts for amps, and never touch.",
    formulas: [
      { f: "V₂ ÷ V₁ = N₂ ÷ N₁", says: "Volts follow the turns.", ex: "230 V, 23:1: 10 V" },
      { f: "I₂ ÷ I₁ = N₁ ÷ N₂", says: "Amps go the other way. Power stays.", ex: "2 A out: 87 mA in" },
      { f: "seen from the primary: R × (N₁ ÷ N₂)²", says: "A transformer also changes resistance.", ex: "8 Ω behind 10:1 looks like 800 Ω" },
      { f: "B = V ÷ (4.44 f N A)", says: "How full the core is, for a sine.", ex: "Twice the frequency, half the iron" }],
    steps: [
      card("One field, two coils", `<p>A changing current in the first coil makes a changing flux in the core. The same flux runs through the second coil. By Faraday, <b>each turn gets the same voltage</b>, on both sides. So volts are shared out by the number of turns.</p>`,
        plain("230 V on 1,150 turns. How many volts does each turn have?", 0.2, "", "230 ÷ 1,150 = <b>0.2</b>. For 12 V you need 60 turns.")),
      card("Amps the other way", `<p>Power in ≈ power out. Fewer volts mean more amps. A welding transformer turns 230 V and 10 A into 23 V and 100 A. A pylon does the reverse: 400,000 V, so that little current flows and the wires waste little.</p>`,
        plain("The same power goes through a line at 10 times the voltage. How many times smaller is the loss in the wire?", 100, "", "A tenth of the current, and I²R: <b>100</b> times. That's the whole reason for high voltage.")),
      card("Resistance in disguise", `<p>Volts ÷ 10 and amps × 10: seen from the primary, a resistor on the other side looks <b>10² = 100</b> times larger. That's how an 8 Ω loudspeaker is matched to a valve amplifier that likes 5,000 Ω.</p>`,
        plain("8 Ω must look like 5,000 Ω. Which ratio of turns do you need?", 25, "", "√(5,000 ÷ 8) = <b>25</b>.")),
      worked("a 12 V plug-in supply, the old way", [
        ["230 V, 50 Hz, core of 8 cm², at most 1.2 T", sheet], ["Turns: 230 ÷ (4.44 × 50 × 0.0008 × 1.2) = <b>1,079</b>", sum], ["For 12 V: 1,079 × 12 ÷ 230 = <b>56</b>", sum], ["Now at 100 kHz, with ferrite at 0.2 T: 230 ÷ (4.44 × 100,000 × 0.0001 × 0.2) = 26 turns on 1 cm²", sum], ["That's why a charger today weighs 50 g and not 500", ""]]),
      ask(plain("A transformer has 1,000 and 50 turns. 230 V go in. How many volts come out?", 11.5, "V", "230 × 50 ÷ 1,000 = <b>11.5 V</b>.")),
      card("What isn't ideal", `<ul><li>The windings have <b>resistance</b>: with a load, the voltage sags.</li><li>Not all the field meets both coils: <b>leakage</b>, which cuts the high tones.</li><li>The primary is a coil that draws current even with no load: <b>magnetising current</b>. At low frequency it becomes a short circuit.</li><li>The core heats up with each cycle: <b>hysteresis</b> and eddy currents.</li></ul>`,
        choice("You put 12 V DC on a 12 V AC winding of 2 Ω. What happens?", ["12 V DC comes out", "6 A flow, nothing comes out, and it gets hot"], 1, "No change, no voltage. Only the wire's resistance is left.")),
      card("Fault finding: it hums and gets hot", `<p>An American transformer for 120 V, 60 Hz runs in Europe behind a converter that gives 120 V at 50 Hz. It hums loudly and gets too hot.</p>`,
        choice("Why?", ["The voltage is wrong", "At 50 Hz the core holds a fifth more flux, and it saturates"], 1, "B goes with V ÷ f. The same volts at a lower frequency need more iron.")),
      lab("deg-q3", "test a small transformer", `<p>Simulate a 10:1 transformer and see how it hides its load. Then measure a £1.50 audio transformer from 50 Hz to 2 kHz.</p>`),
      reading("t", "In LTspice with 8 Ω: how many volts are at the primary, at 1 kHz?", "V", 0.4, 0.48),
      compare("t", "voltage at the primary", 0.447, "V", "0.447 V: 800 Ω against the source's 1 kΩ, plus a little for the wire. The primary “feels” the loudspeaker through the core."),
      practice],
    gens: [
      () => { const n = M.pick([500, 1000, 1200, 2000]), m = M.pick([25, 50, 60, 100]), v = M.pick([12, 24, 120, 230]); return calc(`${n} turns on the primary, ${m} on the secondary, and ${v} V go in (in a simulation). What comes out?`, v * m / n, "V", `${v} × ${m} ÷ ${n} = <b>${eng(v * m / n, "V")}</b>.`); },
      () => { const k = M.pick([2, 5, 10, 20]), r = M.pick([4, 8, 16, 50]); return calc(`${r} Ω hang on a ${k}:1 transformer. What does the source see?`, r * k * k, "Ω", `${r} × ${k * k} = <b>${eng(r * k * k, "Ω")}</b>.`); },
      () => { const [r, s, k] = M.pick([[4, 400, 10], [8, 800, 10], [8, 3200, 20], [4, 100, 5], [8, 5000, 25], [50, 200, 2]]); return whole(`${r} Ω must look like ${s} Ω. Which ratio of turns do you need?`, k, `√(${s} ÷ ${r}) = <b>${k}</b>.`); },
      () => { const v = M.pick([5, 12, 24]), i = M.pick([0.5, 1, 2, 4]); return calc(`A 230 V transformer gives ${v} V at ${i} A. How much current flows on the 230 V side, without losses?`, v * i / 230, "A", `${v * i} W ÷ 230 = <b>${eng(v * i / 230, "A")}</b>.`); },
      () => oneOf([["Why are aeroplane supplies 400 Hz?", ["They're safer", "Their transformers need much less iron"], 1, "Weight counts up there."], ["What does a transformer do to a steady voltage?", ["It passes it", "It blocks it"], 1, "That's also why it isolates and breaks ground loops."], ["No load is connected. Does current flow in the primary?", ["No", "Yes, a little, to magnetise the core"], 1, "It's why old chargers were always warm."]])
    ] });

  // ---------- Unit 4 ----------
  G.add("pow", 4, {
    icon: "🔱", summary: "Three sines, a third of a turn apart. Together they carry three times the power, on only half of the copper.",
    formulas: [
      { f: "line voltage = √3 × phase voltage", says: "Between two lines, against line to neutral.", ex: "230 V → 400 V" },
      { f: "a + b + c = 0", says: "With equal loads, the neutral carries nothing.", ex: "1 − 0.5 − 0.5" },
      { f: "P = √3 × V line × I line × cos φ", says: "All three together.", ex: "400 V, 16 A: 11 kW" },
      { f: "delta = 3 × star", says: "The same resistors, wired the other way.", ex: "6.9 kW → 20.7 kW" }],
    steps: [
      card("Why three?", `<p>One phase needs two wires, and its power pulses 100 times a second. Three phases, each a third of a turn later, need <b>three</b> wires and not six, and their power is <b>perfectly steady</b>. And they make a field that turns, which motors love.</p>`,
        plain("At one moment, phase a is at its peak of 325 V. What are b and c together, in V (without the minus)?", 325, "", "Each is at −162.5, so together <b>−325</b>. The sum of all three is zero.")),
      card("Two voltages in one cable", `<p>From a line to the neutral: <b>230 V</b>. From one line to another: the distance between two arrows that are 120° apart. That's √3 times as long: <b>400 V</b>.</p>`,
        plain("In the USA, the phase voltage is 120 V. What's between two lines of a three-phase supply there?", 208, "V", "√3 × 120 = <b>208 V</b>.")),
      card("Star and delta", `<p><b>Star</b>: one end of each load goes to a common point. Each gets 230 V.</p><p><b>Delta</b>: the loads sit between the lines, in a triangle. Each gets 400 V.</p><p>√3 times the voltage is <b>3 times</b> the power.</p>`,
        calc("Three heaters give 3 kW together in star. How much in delta?", 9000, "W", "× 3 = <b>9 kW</b>. If they're not made for it, not for long.")),
      worked("charge a car", [
        ["The wall box: three phases, 16 A each, 230 V to neutral", sheet], ["Each phase: 230 × 16 = 3.68 kW", sum], ["Three of them: <b>11 kW</b>", sum], ["Or by the other formula: √3 × 400 × 16 = 11.1 kW", sum], ["A battery of 55 kWh is full after 5 hours", sum], ["From a normal socket (10 A): 24 hours", sum]]),
      ask(calc("A three-phase motor takes 10 A from each 400 V line, with cos φ = 0.8. How much power is that?", 5543, "W", "√3 × 400 × 10 × 0.8 = <b>5.5 kW</b>.")),
      card("Not so equal", `<p>Houses don't share the load evenly. The neutral carries the <b>difference</b>. And if it breaks, the common point moves: whoever uses the least gets the <b>most</b> volts. In your simulation, 329 V.</p>`,
        plain("Phases a and b carry 10 A each, and c nothing. How much flows in the neutral, in A?", 10, "", "Two arrows of 10 at 120° add up to an arrow of <b>10</b>.")),
      card("Fault finding: lamps that brighten", `<p>In one house, some lamps get dimmer when you turn on the kettle, and others get <b>brighter</b>.</p>`,
        choice("What's wrong?", ["The kettle takes too much", "The neutral has a bad joint: switch off at the main switch, stay away, and call the electricity company at once"], 1, "In the UK, dial 105. It can burn devices and set fire to the joint.")),
      lab("deg-q4", "three phases at 230 V and at 5 V", `<p>Break a neutral in Python, where it hurts nobody. Then let an Uno make three slow phases, and watch the star point stand still.</p>`),
      reading("n", "The neutral breaks: how many volts does the smallest load get?", "V", 320, 335),
      compare("n", "voltage at the small load", 329, "V", "329 V for a device made for 230. The two larger loads get only 200."),
      practice],
    gens: [
      () => { const v = M.pick([120, 230, 277, 11000, 19]); return calc(`The phase voltage is ${v} V. What's the voltage between two lines?`, v * Math.sqrt(3), "V", `√3 × ${v} = <b>${eng(v * Math.sqrt(3), "V")}</b>.`); },
      () => { const i = M.pick([6, 10, 16, 32, 63]), c = M.pick([1, 0.9, 0.8]); return calc(`Three phases, 400 V between lines, ${i} A in each line, cos φ = ${c}. How much power?`, Math.sqrt(3) * 400 * i * c, "W", `√3 × 400 × ${i} × ${c} = <b>${eng(Math.sqrt(3) * 400 * i * c, "W")}</b>.`); },
      () => { const a = M.int(2, 16), c = M.int(0, a - 1); return whole(`Phases a and b carry ${a} A each, and c carries ${c} A. How many amps are in the neutral?`, a - c, `${a} in each would give 0. c is missing ${a - c}, so <b>${a - c}</b>.`); },
      () => { const p = M.int(1, 9); return calc(`Three heaters give ${p} kW together in star. How much in delta?`, 3000 * p, "W", `× 3 = <b>${3 * p} kW</b>.`); },
      () => oneOf([["Why do big motors start in star?", ["They run faster", "It takes a third of the current"], 1, "Then they switch to delta."], ["Three equal loads in star. You cut the neutral. What changes?", ["Nothing", "The lights go out"], 0, "It carried no current."], ["Whose voltage climbs when the neutral breaks?", ["Of the phase with the most load", "Of the phase with the least"], 1, "The common point moves towards the strong loads."]])
    ] });

  // ---------- Unit 5 ----------
  G.add("pow", 5, {
    icon: "🌪️", summary: "Three coils that stand still make a field that turns. A cage of copper bars runs after it, and never quite catches up.",
    formulas: [
      { f: "field speed = 120 × f ÷ poles  (rpm)", says: "Set by the grid and by the winding.", ex: "50 Hz, 4 poles: 1,500" },
      { f: "slip s = (field − rotor) ÷ field", says: "How far it falls behind.", ex: "1,430 of 1,500: 4.7%" },
      { f: "rotor sees s × f", says: "The frequency in the rotor's bars.", ex: "4.7% of 50 Hz: 2.3 Hz" },
      { f: "power lost in the rotor = s × power through the gap", says: "So little slip is good.", ex: "4.7%" }],
    steps: [
      card("A field that turns", `<p>Put three coils at 120° and feed each with its own phase. At each moment, their three arrows add up to <b>one arrow of constant length</b>. And it turns, once for each period.</p><p>Nothing moves but the field. Swap two of the wires, and it turns the other way.</p>`,
        choice("A three-phase motor runs backwards. What does the electrician do?", ["Reverse all three wires", "Swap any two"], 1, "Reversing all three in a circle changes nothing.")),
      card("The rotor runs after it", `<p>In the middle sits a cage of copper or aluminium bars, with no wires to it. The field sweeps past, so the flux in the cage changes, and a current flows. The field pushes on that current: the rotor <b>starts to turn</b>.</p><p>No brushes, no magnets, hardly any wear. Tesla and Ferraris found it around 1885, and it still uses nearly half of the world's electricity.</p>`,
        choice("Could the rotor ever run as fast as the field, by itself?", ["Yes, after some time", "No: then no flux would change in it, and there'd be no force"], 1, "It needs the difference.")),
      card("Slip", `<p>That difference is the <b>slip</b>. At rest it's 1. Running freely it's under 1%, and with full load 3 to 5%.</p>`,
        plain("The field turns at 1,500 rpm and the rotor at 1,440. What's the slip, in %?", 4, "%", "60 ÷ 1,500 = <b>4%</b>.")),
      worked("read a motor's plate", [
        ["“2,850 rpm, 50 Hz”", sheet], ["Possible field speeds: 3,000, 1,500, 1,000, 750 …", sum], ["The nearest one above is <b>3,000</b>: two poles", sum], ["Slip: 150 ÷ 3,000 = <b>5%</b>", sum], ["In the rotor's bars flow 2.5 Hz", sum], ["At 60 Hz it would run at about 3,450", sum]]),
      ask(whole("A motor for 50 Hz runs at 960 rpm with full load. How many poles has it?", 6, "The field turns at 1,000. 120 × 50 ÷ 1,000 = <b>6</b>.")),
      card("The torque curve", `<p>From standstill the torque climbs to a <b>peak</b>, at 10 to 30% slip, and then falls steeply to zero at full speed. In normal use the motor sits on that steep part: a bit more load, a bit more slip, more torque. It controls itself.</p><p>If the load asks for more than the peak, it <b>stalls</b>, and draws 5 to 7 times its normal current.</p>`,
        choice("A circular saw jams. Why must you switch it off quickly?", ["It could turn backwards", "Standing still, it draws several times its current, and burns out"], 1, "At slip 1 it's a transformer with a shorted secondary.")),
      card("Any speed you like", `<p>Its speed follows the frequency. So rectify the mains, and make <b>three new phases</b> with six switches, at any frequency from 1 to 400 Hz. That's an <b>inverter</b>: it's in your washing machine, in lifts and in electric cars.</p><p>To keep the iron from saturating, volts and hertz go up <b>together</b>.</p>`,
        plain("An inverter gives 400 V at 50 Hz. Which voltage does it give at 20 Hz, with V ÷ f constant?", 160, "V", "400 × 20 ÷ 50 = <b>160 V</b>.")),
      card("Fault finding: a motor that hums", `<p>A pump with a three-phase motor hums and doesn't start. If you gave the shaft a push, it would run, either way.</p>`,
        choice("What's missing?", ["Oil", "One of the three phases"], 1, "With two wires left, the field only swings to and fro. A swinging field can keep a motor going, but not start it. Off at once: it's burning.")),
      lab("deg-q5", "a field that turns", `<p>Add three arrows in Python, then wind three coils on bolts and make a compass needle spin.</p>`),
      reading("t", "In Python: at which speed (rpm) is the torque largest?", "", 1000, 1100),
      compare("t", "speed at the largest torque", 1050, "", "1,050 rpm, or 30% slip, with 1.07 Nm. In normal use it runs above 1,400."),
      practice],
    gens: [
      () => { const f = M.pick([50, 60]), p = M.pick([2, 4, 6, 8]); return whole(`A motor with ${p} poles at ${f} Hz. How fast does the field turn, in rpm?`, 120 * f / p, `120 × ${f} ÷ ${p} = <b>${120 * f / p}</b>.`); },
      () => { const s = M.pick([3000, 1500, 1000, 750]), k = M.pick([1, 2, 3, 4, 5]); return plain(`The field turns at ${s} rpm and the rotor at ${s - s * k / 100}. What's the slip, in %?`, k, "%", `${s * k / 100} ÷ ${s} = <b>${k}%</b>.`); },
      () => { const s = M.pick([2, 3, 4, 5, 10]); return plain(`A 50 Hz motor runs with ${s}% slip. Which frequency flows in its rotor, in Hz?`, s / 2, "", `${s}% of 50 = <b>${s / 2}</b>.`); },
      () => { const f = M.pick([10, 15, 25, 30, 40]); return calc(`An inverter gives 400 V at 50 Hz and keeps V ÷ f constant. Which voltage at ${f} Hz?`, 8 * f, "V", `400 × ${f} ÷ 50 = <b>${8 * f} V</b>.`); },
      () => { const [r, p] = M.pick([[2880, 2], [1440, 4], [960, 6], [715, 8], [1425, 4], [2900, 2]]); return whole(`A 50 Hz motor's plate says ${r} rpm. How many poles has it?`, p, `The next field speed above is ${6000 / p}. 6,000 ÷ ${6000 / p} = <b>${p}</b>.`); },
      () => oneOf([["You drive an induction motor faster than its field. What does it do?", ["It brakes, and gives power back", "It burns out"], 0, "Slip and torque change sign. Wind turbines use that."], ["More load is put on the shaft. What happens to the slip?", ["It grows", "It shrinks"], 0, "More slip, more current in the bars, more torque."], ["What's connected to the rotor of a squirrel-cage motor?", ["Two brushes", "Nothing"], 1, "Its current is only induced."]])
    ] });

  // ---------- Unit 6 ----------
  G.add("pow", 6, {
    icon: "🏙️", summary: "At each second, power stations must make exactly what everyone uses. The voltage and the frequency tell you if they do.",
    formulas: [
      { f: "S = V × I* = P + jQ", says: "Real power does work. Reactive power goes to and fro.", ex: "120 MW + j60 MVAr" },
      { f: "power factor = P ÷ |S|", says: "Which part of the current is useful.", ex: "120 ÷ 134 = 0.89" },
      { f: "voltage drop ≈ (R P + X Q) ÷ V", says: "In lines X is larger than R, so Q pulls the voltage down.", ex: "Capacitors in the town lift it" },
      { f: "P ≈ V₁ V₂ sin δ ÷ X", says: "Real power flows from the leading angle to the lagging one.", ex: "At most at 90°" }],
    steps: [
      card("Two kinds of power", `<p>A heater uses each bit of current. A motor's coils also borrow energy for their field and hand it back, 100 times a second. That's <b>reactive power Q</b>. It does no work, but its current heats the lines all the same.</p>`,
        plain("A factory takes 80 MW and 60 MVAr. How many MVA must the line carry?", 100, "", "√(80² + 60²) = <b>100</b>.")),
      card("Voltage follows Q", `<p>Lines are mostly coils: X is 3 to 10 times R. So the drop is mainly <b>X × Q</b>. If the voltage in a town is low, more power from far away hardly helps. Making the Q <b>on the spot</b> does: with capacitors.</p>`,
        choice("A town's voltage is low on a hot day, when all the air conditioners run. What's the best help?", ["A capacitor bank in the town", "A power station 200 km away turns up"], 0, "Q doesn't travel well.")),
      card("Power follows the angle", `<p>To push real power through a line, the sender's sine must be a bit <b>ahead</b>. The more ahead, the more power, up to 90°. Beyond that, both sides lose their grip: the grid falls apart.</p><p>In your simulator, the town lags by 5°. With one line gone it's 13°.</p>`,
        plain("X = 0.15, both voltages 1.0, and δ = 5°. What's P, per unit? (sin 5° = 0.0872.)", 0.581, "", "0.0872 ÷ 0.15 = <b>0.58</b>, so 58 MW if 1.0 is 100 MW.")),
      worked("what do capacitors save?", [
        ["The town takes 120 MW and 60 MVAr", mine], ["Without capacitors: 0.919 of full voltage, and 2.9 MW lost in the lines", meas], ["60 MVAr of capacitors in the town: 0.979, and 1.8 MW lost", meas], ["That saves 1.1 MW, day and night: 9.6 GWh a year", sum], ["At £80 for each MWh, that's <b>£770,000 a year</b>", sum], ["So factories pay extra for a bad power factor", ""]]),
      ask(plain("P = 90 MW and Q = 40 MVAr. What's the power factor?", 0.914, "", "|S| = 98.5. 90 ÷ 98.5 = <b>0.91</b>.")),
      card("The heartbeat", `<p>If more power is used than made, the difference comes from the <b>turning mass</b> of all generators. They slow down, and the frequency falls everywhere at once. Britain keeps it between 49.8 and 50.2 Hz. At 48.8 Hz whole districts are switched off, so that the rest survives.</p>`,
        choice("At half-time in a big match, a million kettles go on. What do you see at any socket?", ["The voltage doubles", "The frequency dips for a moment"], 1, "Then pumped storage and batteries jump in, within a second or less.")),
      card("Fault finding: one line too many", `<p>A line fails. The current finds another way by itself, and the next line is overloaded. It gets hot, <b>sags</b>, touches a tree, and trips. Then the next …</p><p>That's how 55 million people lost their power in 2003.</p>`,
        choice("The town takes 120 MW, and one line for 100 is left. Which move saves it?", ["Station B makes more", "More capacitors", "Switch off a fifth of the load, or use a battery in the town"], 2, "However B and C change, 120 MW must pass the line.")),
      lab("deg-q6", "run a power grid", `<p>Write the power formula, lift a town's voltage, lose a line and save the day. Then build a small grid from resistors.</p>`),
      reading("v", "Case 1: the town's voltage, as a part of the full one?", "", 0.9, 0.94),
      compare("v", "the town's voltage", 0.919, "", "0.919. With capacitors it's 0.979, and more than a megawatt less is lost."),
      practice],
    gens: [
      () => { const [p, q, s] = M.pick([[80, 60, 100], [40, 30, 50], [120, 50, 130], [60, 25, 65], [90, 48, 102], [150, 80, 170]]); return whole(`A town takes ${p} MW and ${q} MVAr. How many MVA is that?`, s, `√(${p}² + ${q}²) = <b>${s}</b>.`); },
      () => { const [p, q, s] = M.pick([[80, 60, 100], [120, 50, 130], [60, 25, 65], [150, 80, 170], [48, 55, 73]]); return plain(`${p} MW and ${q} MVAr. What's the power factor?`, p / s, "", `${p} ÷ ${s} = <b>${r3(p / s)}</b>.`); },
      () => { const d = M.pick([2, 5, 10, 20, 30]), x = M.pick([0.1, 0.15, 0.2, 0.25]); return plain(`Two nodes at full voltage, X = ${x}, and one lags by ${d}°. How much power flows, per unit?`, Math.sin(d * PI / 180) / x, "", `sin ${d}° ÷ ${x} = <b>${r3(Math.sin(d * PI / 180) / x)}</b>.`); },
      () => { const l = M.pick([1, 2, 3, 5]), k = M.pick([2, 3, 4]); return plain(`A line loses ${l * k * k} MW. The current falls to 1/${k}. How many MW does it lose now?`, l, "", `÷ ${k * k} = <b>${l}</b>.`); },
      () => oneOf([["The grid's frequency is 49.85 Hz. What does that tell you?", ["More is used than made", "More is made than used"], 0, "The generators are slowing down."], ["What does N − 1 mean?", ["One spare worker", "Any one thing may fail, and the lights stay on"], 1, "Planners test it for each line and station."], ["Noon in summer, and all roofs in a village have solar panels. What happens to the voltage there?", ["It rises", "It falls"], 0, "Now power flows the other way."]])
    ] });
})();
