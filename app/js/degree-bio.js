// Degree, Year 3: Biomedical Electronics (five units). Step format: see maths-data.js.
(function () {
  const { M, G, r3, eng, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table } = EB.DEGREE.kit;

  // ---------- Unit 1 ----------
  G.add("bio", 1, {
    icon: "💓", summary: "The body speaks in millivolts and slow waves. Learn what each signal looks like before you try to catch it.",
    formulas: [
      { f: "rate = 60 ÷ gap", says: "Beats a minute, from the seconds between two beats.", ex: "0.85 s: 71" },
      { f: "V = 61 mV × log₁₀(outside ÷ inside)", says: "Nernst: what a cell's wall does with charged salt, at 37 °C.", ex: "Potassium, 4 ÷ 140: −94 mV" },
      { f: "wobble = √(mean of the squared jumps)", says: "RMSSD: how much the gap changes from beat to beat.", ex: "20 to 100 ms at rest" }],
    steps: [
      card("Every cell is a tiny battery", `<p>A cell keeps lots of potassium inside and lots of sodium outside. Its wall lets a little potassium leak out, and so the inside becomes negative: about <b>−70 mV</b>.</p><p>A nerve or a muscle “fires” when gates open and sodium rushes in. For a millisecond the voltage flips to +30 mV. That's all that nerves ever say.</p>`,
        plain("Potassium: 5 outside and 150 inside. Which voltage does Nernst give, in mV (without the minus)?", 90.1, "mV", "61 × log₁₀(5 ÷ 150) = <b>−90 mV</b>.")),
      card("What arrives at the skin", `<p>Millions of cells firing together can be felt on the skin, a thousand times weaker:</p>${table([["Signal", "From", "Size", "Speed"], ["ECG", "heart", "1 mV", "0.05 to 150 Hz"], ["EMG", "muscles", "0.1 to 5 mV", "20 to 500 Hz"], ["EEG", "brain", "10 to 100 µV", "0.5 to 50 Hz"]])}`,
        choice("You want to control a game with your forearm. Which signal, and how fast must you sample?", ["EMG, at least 1,000 a second", "EEG, 100 a second"], 0, "Up to 500 Hz, so at least twice as many samples.")),
      card("The other way: light", `<p>With each beat your vessels swell a little. More blood swallows more light. An LED and a light sensor on your finger see that as a dip of about <b>1%</b>. It's called PPG, and it needs <b>no contact with any voltage</b>.</p><p>So that's what you'll build. It's the safe way in.</p>`,
        choice("Why do watches use green light?", ["It looks nice", "Blood swallows green strongly, so the dip is larger"], 1, "For oxygen, a sensor compares red with infrared.")),
      card("Find the beat", `<p>The wave rides on slow swings from breathing, and it carries fast noise. So: take away what's slower than 0.3 Hz, then what's faster than 6 Hz. Then wait until it climbs past <b>half</b> of its usual height.</p>`,
        calc("The gaps are 0.80 and 0.84 s. What's the mean rate, in beats a minute?", 73.2, "", "60 ÷ 0.82 = <b>73</b>.")),
      worked("the wobble", [
        ["Four gaps: 820, 850, 840, 870 ms", meas], ["Jumps: 30, −10, 30 ms", sum], ["Squares: 900, 100, 900. Mean: 633", sum], ["√633 = <b>25 ms</b>", sum], ["A calm, healthy heart speeds up as you breathe in, and slows as you breathe out", ""], ["So a perfect clock would be a bad sign here", ""]]),
      ask(plain("Three gaps: 900, 940, 910 ms. How large is the wobble (RMSSD), in ms?", 35.4, "ms", "Jumps 40 and −30. √((1,600 + 900) ÷ 2) = <b>35 ms</b>.")),
      card("Fault finding: exactly twice the rate", `<p>Your friend's pulse shows 140, but at the wrist you count 70.</p>`,
        choice("What's going on?", ["The program also counts the second, smaller bump", "The friend is ill"], 0, "Raise the threshold, or make the dead time longer. And don't frighten people with an unchecked number.")),
      lab("deg-j1", "see your own pulse", `<p>First a pretend finger in Wokwi, then yours. The laptop runs on its battery while you do it.</p>`),
      reading("r", "In the simulation, once it has settled: which rate?", "", 66, 74),
      compare("r", "pretend rate", 70.6, "", "60 ÷ 0.85 s. The breathing makes it swing between about 67 and 74."),
      practice],
    gens: [
      () => { const g = M.pick([600, 750, 800, 900, 1000, 1200]); return plain(`${g} ms between two beats. What's the rate, in beats a minute?`, 60000 / g, "", `60,000 ÷ ${g} = <b>${r3(60000 / g)}</b>.`); },
      () => { const [n, o, i] = M.pick([["Potassium", 4, 140], ["Potassium", 5, 150], ["Potassium", 3.5, 140]]); const v = -61 * Math.log10(o / i); return plain(`${n}: ${o} outside and ${i} inside. Which voltage does Nernst give, in mV (without the minus)?`, v, "mV", `61 × log₁₀(${o} ÷ ${i}) = <b>−${r3(v)} mV</b>.`); },
      () => { const a = M.pick([800, 850, 900]), d = M.pick([20, 30, 40]), e = M.pick([10, 20, 50]); const v = Math.sqrt((d * d + e * e) / 2); return plain(`Three gaps: ${a}, ${a + d} and ${a + d - e} ms. How large is the wobble (RMSSD), in ms?`, v, "ms", `√((${d * d} + ${e * e}) ÷ 2) = <b>${r3(v)} ms</b>.`); },
      () => { const [s, f] = M.pick([["an ECG up to 150 Hz", 150], ["an EMG up to 500 Hz", 500], ["an EEG up to 50 Hz", 50], ["a pulse wave up to 10 Hz", 10]]); return plain(`You want to record ${s}. At least how many samples a second?`, 2 * f, "", `Twice ${f} = <b>${2 * f}</b>. In practice, take 3 to 5 times ${f}.`); },
      () => oneOf([["Which signal is the smallest on the skin?", ["ECG", "EMG", "EEG"], 2, "Tens of microvolts."], ["Which method needs no electrical contact?", ["ECG", "PPG, with light"], 1, "That's why every watch has it."], ["You press hard on the pulse sensor. What happens?", ["The wave gets larger", "The wave disappears"], 1, "You push the blood out."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("bio", 2, {
    icon: "🩺", summary: "Pick one millivolt out of a volt of hum: amplify the difference, keep both sides equal, and give the hum back upside down.",
    formulas: [
      { f: "gain = 1 + 2R ÷ RG", says: "Instrumentation amplifier: one resistor sets it.", ex: "2 × 50 k ÷ 1 k + 1 = 101" },
      { f: "CMRR (dB) = 20 log₁₀(gain(diff) ÷ gain(common))", says: "", ex: "101 ÷ 0.005: 86 dB" },
      { f: "hum left = hum × ΔR × 2π f C", says: "Unequal skin turns common hum into a difference.", ex: "1 V, 10 kΩ, 100 pF, 50 Hz: 0.3 mV" }],
    steps: [
      card("The heart against the wall socket", `<p>The mains around you pushes a tiny current through the air into your body. It lifts your whole body up and down by a volt or so, 50 times a second.</p><p>The heart makes <b>1 mV</b> between two places on your skin. But the hum is almost the <b>same</b> at both. So amplify only the difference.</p>`,
        plain("1 V of hum and 1 mV of signal. How many dB is the hum above the signal?", 60, "dB", "1,000 times = <b>60 dB</b>. For a clean picture you need about 100 dB of rejection.")),
      card("Three op-amps", `<p>Two buffers take the signals without loading the skin. They share <b>one</b> resistor R<sub>G</sub>. If both inputs move together, no current flows in it, so the gain is 1. For a difference, it's 1 + 2R ÷ R<sub>G</sub>. The third op-amp subtracts.</p>`,
        plain("R = 25 kΩ and R<sub>G</sub> = 500 Ω. What's the gain?", 101, "", "1 + 50 k ÷ 500 = <b>101</b>.")),
      card("Resistors decide", `<p>The third op-amp subtracts exactly only if four resistors match. If one is 1% off, about 0.5% of the hum gets through. That's 86 dB with a gain of 101 in front.</p><p>Bought chips are trimmed by laser: 110 to 130 dB.</p>`,
        choice("What makes the rejection better, besides better resistors?", ["More gain in the first stage", "A larger supply"], 0, "The first stage amplifies only the difference. So whatever leaks behind it counts less.")),
      card("The skin spoils it", `<p>Skin under an electrode has 10 to 100 kΩ, and never the same twice. With the cable's capacitance, the hum arrives slightly <b>differently</b> on each side. Now it's a real difference, and no amplifier can remove it.</p>`,
        plain("1 V of hum at 50 Hz. The skin differs by 20 kΩ, and the cable has 100 pF. How much hum is left at the input, in mV?", 0.628, "mV", "1 × 20 k × 2π × 50 × 100 p = <b>0.63 mV</b>, more than half of a heartbeat.")),
      worked("what helps, and how much", [
        ["Clean skin and gel: 100 kΩ → 5 kΩ", sheet], ["Thin cables with a driven shield: 100 pF → about 2 pF", ""], ["Driven right leg: measure the hum, invert it, and feed it back into the body through a large resistor", ""], ["1 V of hum becomes some mV", ""], ["Then a filter from 0.5 to 40 Hz", mine], ["Each one brings a factor of 10 to 50. Together: over 100 dB", sum]]),
      card("Steady voltages don't belong", `<p>Each electrode is also a small battery. Two of them can differ by <b>300 mV</b>, 300 times the heart. With a gain of 1,000 in the first stage, the amplifier would hit its limit. So keep the first gain small, block 0 Hz with a capacitor, and then amplify more.</p>`,
        plain("The electrodes differ by 200 mV, and the output can reach 3 V. How large may the first gain be at most?", 15, "", "3 ÷ 0.2 = <b>15</b>.")),
      ask(plain("R = 50 kΩ. Which R<sub>G</sub> gives a gain of 11, in kΩ?", 10, "", "2 × 50 ÷ 10 = <b>10 kΩ</b>.")),
      card("Fault finding: a thick band", `<p>An ECG shows the beats, but as a thick, regular fuzz. The room has old fluorescent lamps. Then someone puts a hand on the bed frame, and it gets worse.</p>`,
        choice("What would you do first?", ["Set a 50 Hz trap", "Check the electrodes: one of them sits badly"], 1, "Find the cause first. A trap also bends the shape of the beat.")),
      lab("deg-j2", "a millivolt under a volt of hum", `<p>Simulation only. Find out where the hum gets in, and why nobody should build this at home and stick it on.</p>`),
      reading("h", "In LTspice, hum only, with unequal skin: the output at 50 Hz?", "V", 0.029, 0.035),
      compare("h", "hum at the output", 0.0317, "V", "0.31 mV at the input, times 101. The sum was 1 × 10 k × 2π × 50 × 100 p."),
      practice],
    gens: [
      () => { const r = M.pick([10, 25, 50]), g = M.pick([0.5, 1, 2, 5]); return plain(`R = ${r} kΩ and R<sub>G</sub> = ${g} kΩ. What's the gain of the instrumentation amplifier?`, 1 + 2 * r / g, "", `1 + ${2 * r} ÷ ${g} = <b>${r3(1 + 2 * r / g)}</b>.`); },
      () => { const d = M.pick([5, 10, 20, 50]), c = M.pick([10, 50, 100, 200]); const v = d * 1e3 * 2 * PI * 50 * c * 1e-12; return calc(`1 V of hum at 50 Hz, the skin differs by ${d} kΩ, the cable has ${c} pF. How much hum is left at the input?`, v, "V", `${d} k × 2π × 50 × ${c} p = <b>${eng(v, "V")}</b>.`); },
      () => { const c = M.pick([80, 90, 100, 120]), h = M.pick([0.5, 1, 2]); const v = h / 10 ** (c / 20); return calc(`${h} V of hum and a CMRR of ${c} dB. How much looks like a signal at the input?`, v, "V", `${h} ÷ ${10 ** (c / 20) >= 1e4 ? r3(10 ** (c / 20)).toLocaleString("en-GB") : r3(10 ** (c / 20))} = <b>${eng(v, "V")}</b>.`); },
      () => { const o = M.pick([100, 200, 300]), m = M.pick([1.5, 2.4, 3]); return plain(`The electrodes differ by ${o} mV, and the output can reach ${m} V. How large may the first gain be at most?`, m / o * 1e3, "", `${m} ÷ ${o / 1e3} = <b>${r3(m / o * 1e3)}</b>.`); },
      () => oneOf([["Why does a heart monitor have a third electrode?", ["It gives the body the inverted hum, or a quiet reference", "As a spare"], 0, "The driven right leg."], ["Why gel under the electrode?", ["It lowers the skin's resistance and evens it out", "It cools"], 0, "Unequal skin turns hum into a signal."], ["What does R<sub>G</sub> do for a voltage that both inputs share?", ["Nothing: no current flows in it", "It amplifies it"], 0, "Both ends move together."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("bio", 3, {
    icon: "🧪", summary: "Turn salt, acid or sugar into a voltage or a current. The tricks are calibration, temperature and patience.",
    formulas: [
      { f: "conductivity = cell constant ÷ R", says: "Calibrate with a liquid that you know.", ex: "1 /cm ÷ 100 Ω: 10 mS/cm" },
      { f: "pH electrode: 59 mV for each step of pH", says: "At 25 °C. Nernst again.", ex: "pH 7 → 4: 177 mV" },
      { f: "glucose sensor: current ∝ sugar", says: "An enzyme eats it and gives electrons.", ex: "nanoamps" }],
    steps: [
      card("Chemistry turns into electricity", `<p>There are three ways:</p><ul><li><b>Resistance:</b> how well a liquid conducts. For all salts together.</li><li><b>Voltage:</b> a membrane lets only one kind of charge through, and a voltage builds up. For pH, sodium, potassium.</li><li><b>Current:</b> a reaction gives electrons, and you count them. For sugar and oxygen.</li></ul>`,
        choice("Which one tells sodium from potassium?", ["Resistance", "Voltage across a membrane that passes only one of them"], 1, "To conductivity, salt is salt.")),
      card("Conductivity", `<p>Two pins and a liquid make a resistor. Its value depends on the liquid <b>and</b> on the pins. So measure one known liquid, and work out the <b>cell constant</b>. From then on, only the liquid counts.</p>`,
        plain("In a liquid with 12.9 mS/cm you measure 100 Ω. What's the cell constant, in 1/cm?", 1.29, "", "0.0129 × 100 = <b>1.29</b>.")),
      card("Never steady current", `<p>Steady current pulls charges to the pins, where they pile up. Above about 1.2 V water splits, gas bubbles form, and the metal dissolves. So turn the current round, a thousand times a second, with <b>equal</b> times in both directions.</p>`,
        choice("A cheap moisture sensor for plants rusts within a week. Why?", ["The soil is acid", "It has steady current on it all day"], 1, "Switch it on for only a millisecond an hour, and turn the current round.")),
      worked("what's in the glass?", [
        ["Calibration: 17.6 mS/cm gave 75 Ω, so K = 1.32", meas], ["The unknown glass: 150 Ω", meas], ["1.32 ÷ 150 = <b>8.8 mS/cm</b>", sum], ["But it was 5 °C warmer than the known one", meas], ["2% a degree: 8.8 ÷ 1.10 = <b>8.0 mS/cm</b> at the same temperature", sum], ["About 4.4 g of salt a litre: like tears in the rain", sum]]),
      card("A voltage for acid", `<p>A pH electrode is a glass bulb that only hydrogen ions get into. Each step of pH gives <b>59 mV</b> at 25 °C. But the glass has 100 <b>mega</b>ohms and more. A normal meter would short it.</p>`,
        plain("At pH 7 the electrode gives 0 mV. How much does it give in vinegar, pH 3, in mV?", 236, "mV", "4 × 59 = <b>236 mV</b>.")),
      card("Counting sugar", `<p>A glucose strip carries an <b>enzyme</b>, a molecule that reacts with sugar and nothing else. For each sugar molecule it hands over two electrons. You hold the strip at a fixed voltage and measure the current: more sugar, more current.</p>`,
        choice("What makes the glucose sensor so choosy?", ["The enzyme", "The amplifier"], 0, "Biology does the choosing. Electronics only counts.")),
      ask(plain("K = 0.8 /cm and 200 Ω. What's the conductivity, in mS/cm?", 4, "", "0.8 ÷ 200 = 4 mS/cm. <b>4</b>.")),
      card("Fault finding: it drifts by the hour", `<p>Your salt sensor climbs by 1% each hour, in the same glass, in the sun.</p>`,
        choice("Name the two most likely reasons.", ["The water warms up, and some of it evaporates", "The Uno ages"], 0, "Measure the temperature too, and cover the glass.")),
      lab("deg-j3", "how salty is it?", `<p>Two screws, one resistor and your kitchen scales. Calibrate, then compare tap water, juice and milk.</p>`),
      reading("s", "In Wokwi, with 400 Ω as the water: how many mS?", "", 2.4, 2.6),
      compare("s", "conductance of 400 Ω", 2.5, "", "1 ÷ 400 = 2.5 mS."),
      practice],
    gens: [
      () => { const k = M.pick([0.5, 0.8, 1, 1.3]), r = M.pick([50, 100, 250, 500, 1000]); return plain(`Cell constant ${k} /cm and ${r} Ω. What's the conductivity, in mS/cm?`, 1000 * k / r, "", `${k} ÷ ${r} = <b>${r3(1000 * k / r)} mS/cm</b>.`); },
      () => { const c = M.pick([1.41, 12.9, 17.6]), r = M.pick([60, 100, 400]); return plain(`A known liquid has ${c} mS/cm, and you measure ${r} Ω. What's the cell constant, in 1/cm?`, c / 1e3 * r, "", `${c / 1e3} × ${r} = <b>${r3(c / 1e3 * r)}</b>.`); },
      () => { const [n, p] = M.pick([["lemon juice, pH 2", 2], ["vinegar, pH 3", 3], ["coffee, pH 5", 5], ["soapy water, pH 10", 10], ["ammonia, pH 11", 11]]); return plain(`A pH electrode gives 0 mV at pH 7 and 59 mV a step. How many mV in ${n} (without the sign)?`, 59 * Math.abs(7 - p), "mV", `${Math.abs(7 - p)} × 59 = <b>${59 * Math.abs(7 - p)} mV</b>.`); },
      () => { const g = M.pick([2, 5, 8, 10]), d = M.pick([5, 10, 15]); const v = g * (1 + 0.02 * d); return plain(`A liquid has ${g} mS/cm at 25 °C. It gains 2% for each degree. What does it have at ${25 + d} °C, in mS/cm?`, v, "", `${g} × ${r3(1 + 0.02 * d)} = <b>${r3(v)}</b>.`); },
      () => oneOf([["Why does the current turn round all the time?", ["So that nothing piles up at the pins", "To save power"], 0, "Otherwise you'd measure the pile."], ["What does an amplifier for a pH electrode need?", ["A huge input resistance", "Much power"], 0, "The glass has 100 MΩ and more."], ["What calibrates a conductivity probe?", ["A liquid with a known value", "A resistor alone"], 0, "It includes the pins' shape."]])
    ] });

  // ---------- Unit 4 ----------
  G.add("bio", 4, {
    icon: "🛡️", summary: "What current does to a body, how devices keep it away, and how you prove that you thought of everything.",
    formulas: [
      { f: "I = V ÷ R(body)", says: "Damp skin, hand to hand: roughly 1 to 2 kΩ.", ex: "230 V ÷ 2 kΩ = 115 mA" },
      { f: "risk = severity × chance", says: "Before and after each fix.", ex: "4 × 3 = 12: stop" },
      { f: "patient leakage ≤ 10 µA (to the heart), 100 µA (skin)", says: "The usual limits of IEC 60601 in normal use.", ex: "" }],
    steps: [
      card("How much is too much?", `<p>It's the <b>current</b> that hurts:</p>${table([["Through the chest, 50 Hz", "What happens"], ["0.5 mA", "you just feel it"], ["10 mA", "muscles cramp: you can't let go"], ["30 mA", "breathing stops, the heart may fail"], ["100 mA", "the heart very probably fails"]])}<p>That's why the RCD in your home trips at 30 mA.</p>`,
        calc("A body has 1.5 kΩ between two wet hands. How much current does 230 V drive through it?", 0.153, "A", "<b>153 mA</b>. Deadly.")),
      card("Under the skin it's worse", `<p>Electrodes with gel take away the skin's protection. And a wire straight to the heart needs only <b>50 to 100 µA</b> to stop it. So medical devices may leak only microamps, even with a broken part.</p>`,
        choice("Why must a homemade ECG never be connected to a laptop on its charger?", ["The hum gets worse", "A broken charger could put the mains on your chest"], 1, "One failed part, and nothing stands in between.")),
      card("Two barriers", `<p>Medical devices follow one idea: <b>one fault must never be enough</b>. So there are always two means of protection:</p><ul><li>batteries, or a special isolated supply</li><li>data across a gap: light or radio</li><li>resistors that limit the current if all else fails</li></ul>`,
        calc("A resistor should limit the current to 100 µA, even if 5 V end up on the electrode. How large must it be?", 5e4, "Ω", "5 ÷ 100 µ = <b>50 kΩ</b>.")),
      card("Rate every danger", `<p>For each thing that could go wrong: how bad (1 to 5), and how likely (1 to 5)? Multiply. Then fix the worst first, in this order:</p><ol><li><b>Design</b> it away.</li><li>Put a <b>guard</b> in front.</li><li><b>Warn</b>. That's the weakest.</li></ol>`,
        choice("A cell could get hot against the skin. Which fix is the best?", ["A sticker: “may get hot”", "Use AAA cells in a holder with a fuse", "A thicker case"], 1, "It takes away most of the energy and stops the current. Then test it.")),
      worked("one line in the file", [
        ["Danger: the band shows 70 when the pulse is 140", mine], ["Severity 3, chance 3: <b>9</b>, reduce", sum], ["Fix by design: show nothing if the beats are too uneven", mine], ["Test: walk on the spot for a minute. It says “too restless” each time", meas], ["Now chance 1: 3, accept", sum], ["Written down with a date and a name. Without that, it didn't happen", ""]]),
      ask(whole("Severity 4, chance 4. Which number, and would you let anyone wear it? (Type the number.)", 16, "<b>16</b>. Stop: nobody wears it.")),
      card("When is it a medical device?", `<p>In the UK, it depends on what you <b>claim</b>. “Counts beats for fun” isn't medical. “Detects heart problems” is, and then it needs a UKCA or CE mark for medical devices, with files, tests and an outside check, before anyone may get it.</p>`,
        choice("Which sentence may stand on your pulse band's page?", ["“Warns you before a heart attack”", "“Shows your pulse while you relax. Not a medical device.”"], 1, "And it must be true as well: don't let the app say the other thing.")),
      lab("deg-j4", "a risk file for something you wear", `<p>Write the rules, let the program catch weak fixes, then write a real file for one of your own wearables.</p>`),
      reading("o", "With all three parts written: how many open points does the program report?", "", 4, 4),
      compare("o", "open points", 4, "", "Two for the rash and two for the wrong pulse."),
      practice],
    gens: [
      () => { const v = M.pick([5, 12, 30, 230]), r = M.pick([1, 1.5, 2]); return calc(`${v} V across a body of ${r} kΩ. How much current?`, v / r / 1e3, "A", `<b>${eng(v / r / 1e3, "A")}</b>. ${v / r > 30 ? "That can kill." : v / r > 5 ? "That hurts." : "Most people feel little."}`); },
      () => { const v = M.pick([3.3, 5, 9]), i = M.pick([10, 50, 100]); return calc(`Even if ${v} V reach the electrode, no more than ${i} µA may flow. How large must the series resistor be?`, v / i * 1e6, "Ω", `${v} ÷ ${i} µ = <b>${eng(v / i * 1e6, "Ω")}</b>.`); },
      () => { const s = M.int(1, 5), c = M.int(1, 5); return whole(`Severity ${s}, chance ${c}. How large is the risk?`, s * c, `${s} × ${c} = <b>${s * c}</b>: ${s * c >= 12 ? "stop" : s * c >= 6 || s === 5 ? "reduce" : "accept"}.`); },
      () => oneOf([["Which fix is the strongest?", ["A warning label", "A design without the danger", "A guard"], 1, "What isn't there can't fail."], ["What does an RCD at home do?", ["It trips when about 30 mA go a wrong way", "It limits the current to 13 A"], 0, "That's the difference between a shock and a death."], ["What must hold after a single fault in a medical device?", ["It still works", "Nobody gets hurt"], 1, "It may stop, but safely."], ["Your prototype on the body gets its power from:", ["a USB charger", "AA cells"], 1, "No path to the mains."]])
    ] });

  // ---------- Unit 5 ----------
  G.add("bio", 5, {
    icon: "⌚", summary: "Something worn runs for weeks, not hours. Measure briefly, sleep deeply, and stay honest about what you don't know.",
    formulas: [
      { f: "average = Σ(current × time) ÷ period", says: "Add up all phases, with the sleep.", ex: "1.3 mA" },
      { f: "life = 0.8 × capacity ÷ average", says: "You never get the last fifth.", ex: "1,000 mAh: 26 days" },
      { f: "heat: about 20 µW/cm² from a wrist", says: "Indoor light: 10 µW/cm². Sun: 10,000.", ex: "" }],
    steps: [
      card("The sum that decides", `<p>A sensor and a chip take 45 mA. Always on, three AAA cells last 18 hours. But who needs the pulse in each second?</p><p>Measure 10 s, sleep the rest. What counts is the <b>average</b>.</p>`,
        calc("30 mA for 10 s in each 100 s, and nothing in between. What's the average?", 0.003, "A", "300 mAs ÷ 100 s = <b>3 mA</b>.")),
      card("Find the eater", `<p>Don't guess. Write each phase as current × time and compare. Often the radio looks scary with 100 mA, but lasts only 0.2 s: 20 mAs. The quiet sensor with 35 mA for 10 s takes <b>350</b>.</p>`,
        choice("Radio: 100 mA for 0.2 s. Sensor: 35 mA for 10 s. Sleep: 0.03 mA for 290 s. What do you improve first?", ["The radio", "The sensor's time", "The sleep"], 1, "20, 350 and 8.7 mAs.")),
      card("Sleep means everything sleeps", `<p>The ESP32-S3 sleeps at about 0.01 mA. But a sensor that keeps its LEDs on, a power LED on a module, or a voltage regulator can take a hundred times that. Switch off each part, or cut its supply with a MOSFET.</p>`,
        calc("The chip sleeps at 14 µA, and a power LED takes 2 mA. What does 1,000 mAh (80% usable) last, in hours?", 397, "", "800 ÷ 2.014 = <b>397 hours</b>. Without the LED: over 6 years.")),
      worked("a month on three AAA", [
        ["Wake 40 mA × 0.3 s = 12 mAs", sum], ["Measure 35 × 10 = 350, radio 100 × 0.2 = 20", sum], ["Sleep 0.03 × 289.5 = 8.7", sum], ["391 mAs ÷ 300 s = <b>1.30 mA</b>", sum], ["800 mAh ÷ 1.30 = 614 h = <b>26 days</b>", sum], ["With 5 s in place of 10: 47 days", sum]]),
      card("Can the body feed it?", `<p>The warmth of a wrist gives about 20 µW for each cm², and indoor light half of that. A band has perhaps 5 to 10 cm². That's <b>0.1 mW</b>: enough for the sleep and a short look now and then.</p><p>Sunlight gives a thousand times more. So solar watches work, if you go outside.</p>`,
        plain("10 cm² of solar cell at 10 µW/cm². How much current is that at 3 V, in µA?", 33.3, "", "100 µW ÷ 3 = <b>33 µA</b>.")),
      card("Honest numbers", `<p>If the wrist moves, the numbers are nonsense. A good device <b>says so</b>. In your band: if the longest gap between beats is more than 1.6 times the shortest, it shows no number at all.</p>`,
        choice("Your band misses a beat in ten seconds. What does it show?", ["A rate that's a bit too low", "“too restless, no number”"], 1, "The missing beat makes one gap twice as long. So it gives no number, and that's right.")),
      ask(calc("20 mA for 5 s in each minute, and 50 µA of sleep. What's the average?", 0.00171, "A", "(100 + 0.05 × 55) ÷ 60 = <b>1.71 mA</b>.")),
      lab("deg-j5", "a pulse band that sleeps", `<p>Work out its battery life, run it in Wokwi, then build it and wear it for a day.</p>`),
      reading("d", "With both sums written: how many days on three AAA, with 10 s each 5 minutes?", "", 25, 26.5),
      compare("d", "days on three AAA", 25.6, "", "Always on, it was 0.7 days."),
      practice],
    gens: [
      () => { const i = M.pick([20, 35, 50, 100]), t = M.pick([1, 5, 10]), p = M.pick([60, 300, 600]); const a = (i * t + 0.03 * (p - t)) / p; return calc(`${i} mA for ${t} s in each ${p} s, and 0.03 mA of sleep. What's the average?`, a / 1e3, "A", `(${i * t} + ${r3(0.03 * (p - t))}) ÷ ${p} = <b>${eng(a / 1e3, "A")}</b>.`); },
      () => { const c = M.pick([220, 500, 1000, 2300]), a = M.pick([0.2, 0.5, 1, 2, 5]); return plain(`${c} mAh, 80% usable, ${a} mA on average. How many days does it last?`, 0.8 * c / a / 24, "", `${r3(0.8 * c)} ÷ ${a} ÷ 24 = <b>${r3(0.8 * c / a / 24)} days</b>.`); },
      () => { const [n, w] = M.pick([["indoor light", 10], ["the wrist's warmth", 20], ["movement", 50]]), a = M.pick([2, 5, 10]); return plain(`${n[0].toUpperCase() + n.slice(1)} gives ${w} µW/cm², over ${a} cm². How much current is that at 3 V, in µA?`, w * a / 3, "", `${w * a} µW ÷ 3 = <b>${r3(w * a / 3)} µA</b>.`); },
      () => { const d = M.pick([7, 30, 90]), c = M.pick([500, 1000, 2300]); return calc(`It must last ${d} days on ${c} mAh, 80% usable. How much current may it take on average?`, 0.8 * c / d / 24 / 1e3, "A", `${0.8 * c} ÷ ${d * 24} h = <b>${eng(0.8 * c / d / 24 / 1e3, "A")}</b>.`); },
      () => oneOf([["What does RTC memory do in an ESP32?", ["It keeps some numbers during deep sleep", "It stores the program"], 0, "The normal memory goes dark."], ["Your band lasts 3 days in place of 26. What do you check first?", ["If a sensor or an LED stays on during sleep", "The antenna"], 0, "Measure the sleep current with a meter in line."], ["Which source could run the band on its own, indoors?", ["None, except for the sleep", "The wrist's warmth"], 0, "It gives 33 µA, and the band needs 1.3 mA."]])
    ] });
})();
