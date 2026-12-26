// Degree, Year 4: Sensors (Imperial's topic list, own words). Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table, hide } = EB.DEGREE.kit;

  // ---------- Unit 1 ----------
  G.add("sen", 1, {
    icon: "🌡️", summary: "Every sensor lies a little. Learn the words for how it lies, and how to find out how much.",
    formulas: [
      { f: "sensitivity = change at the output ÷ change at the input", says: "How strongly it reacts.", ex: "10 mV per °C" },
      { f: "x(t) = end − (end − start) × e^(−t/τ)", says: "A slow sensor after a jump.", ex: "after τ: 63%" },
      { f: "R = R₂₅ × e^(B × (1/T − 1/298.15))", says: "A thermistor. T in kelvin.", ex: "" }],
    steps: [
      card("A translator", `<p>A sensor turns one thing into another: heat into resistance, pressure into charge, light into current. At the end there's always a <b>voltage</b>, a <b>current</b> or a <b>time</b> that a chip can read.</p><p>Each step on the way adds its own small lie.</p>`,
        choice("Your board reads 21.7 °C. What did the chip really measure?", ["A temperature", "A voltage"], 1, "All the rest is arithmetic, and trust in a formula.")),
      card("How strongly?", `<p><b>Sensitivity</b> says how much the output changes for one step of the input. The <b>range</b> says from where to where it works. You rarely get both: a sensitive scale breaks under a person.</p>`,
        plain("A sensor gives 0.50 V at 0 °C and 1.75 V at 50 °C. What's its sensitivity, in mV for each degree?", 25, "", "1.25 V ÷ 50 = <b>25 mV</b>.")),
      card("Exact or repeatable?", `<p>Shoot five arrows. All close together but far from the middle: <b>repeatable</b>, not exact. All around the middle but far apart: exact on average, not repeatable.</p><p>The first kind is better. You can <b>calibrate</b> it away.</p>`,
        choice("A thermometer always shows 1.5 °C too much. Is it useless?", ["No, take away 1.5", "Yes"], 0, "An error that stays the same is hardly an error.")),
      card("Up isn't down", `<p>Heat a sensor to 30 °C, and note its value. Now come from 60 °C down to 30. If it shows something else, that's <b>hysteresis</b>. It remembers where it came from.</p>`,
        choice("How do you find hysteresis?", ["Measure the same point twice in a row", "Measure the same point from below and from above"], 1, "Measuring only upwards hides it.")),
      card("It takes time", `<p>Put a cold sensor into warm water. What's missing shrinks by the same share each second. After one <b>time constant</b> τ, 37% is still missing, after three 5%, after five less than 1%.</p>`,
        plain("τ is 7.4 s. How many seconds do you wait for five time constants?", 37, "", "5 × 7.4 = <b>37</b>.")),
      card("Everything else, too", `<p>A gas sensor also reacts to humidity. A strain gauge also reacts to heat. That's <b>cross-sensitivity</b>, and it's the most common reason for puzzling data.</p><p>The cure: measure the disturber too, or build two equal sensors and let only one see the real thing.</p>`,
        choice("Your soil sensor shows more water every noon. What's your first suspicion?", ["The plants give back water", "The heat"], 1, "Put it in dry soil in the sun, and see.")),
      worked("how fine is it, really?", [
        ["LM35: 10 mV for each degree, ±0.5 °C", sheet], ["Uno: 5 V ÷ 1023 = 4.9 mV for each step", sum], ["So one step is 0.49 °C", sum], ["Noise: ±1 step", meas], ["Two sensors side by side show 0.5 °C apart", meas], ["Printing “21.73 °C” would be a lie. “21.7 ± 0.7” is honest", ""]]),
      ask(plain("From 20 °C into 60 °C. What does a sensor show after one time constant?", 45.3, "", "20 + 0.632 × 40 = <b>45.3</b>.", { tol: 0.01 })),
      card("Fault finding: it warms itself", `<p>A tiny thermistor shows 2 °C more than all others. In water, it's right.</p>`,
        choice("Why?", ["Its own current heats it, and air can't carry that away", "It's broken"], 0, "Use a larger resistor, or switch it on only for a moment.")),
      lab("deg-sen1", "write the datasheet yourself", `<p>A sensor without a name. Find its law, its errors and its speed, and write them down.</p>`),
      reading("t", "In the Python part: what time constant did you find, in seconds?", "", 7.2, 7.6),
      compare("t", "time constant in water", 7.4, "", "In air it's often ten times as long. So always say in what."),
      practice],
    gens: [
      () => { const s = M.pick([5, 10, 20, 25]), d = M.pick([20, 40, 50]); return plain(`The output rises by ${s * d} mV over ${d} °C. What's the sensitivity, in mV for each degree?`, s, "", `${s * d} ÷ ${d} = <b>${s}</b>.`); },
      () => { const a = M.pick([10, 20]), b = M.pick([40, 50, 80]), n = M.int(1, 3), v = b - (b - a) * Math.exp(-n); return plain(`From ${a} °C into ${b} °C. What does the sensor show after ${n} time constant${n > 1 ? "s" : ""}?`, v, "", `${b} − ${b - a} × e^−${n} = <b>${r3(v)}</b>.`); },
      () => { const s = M.pick([5, 10, 20]), bits = M.pick([10, 12]), step = 5000 / (2 ** bits - 1); return plain(`${s} mV for each degree, read with ${bits} bits over 5 V. How many degrees is one step?`, step / s, "", `${r3(step)} mV ÷ ${s} = <b>${r3(step / s)}</b>.`, { tol: 0.03 }); },
      () => { const up = M.int(200, 400), d = M.int(3, 20); return whole(`At 30 °C a sensor gives ${up} coming from below and ${up + d} coming from above. How large is the hysteresis, in the same units?`, d, `${up + d} − ${up} = <b>${d}</b>.`); },
      () => oneOf([["Five readings: 19.8, 19.9, 19.8, 19.9, 19.8. The truth is 21. What is it?", ["Repeatable, but not exact", "Exact, but not repeatable"], 0, "Add 1.2, and it's fine."], ["What does a second sensor in the shade of the first one help against?", ["Cross-sensitivity", "A small range"], 0, "Both feel the heat, only one feels the light. Take the difference."], ["Which one do you need for a door that slams?", ["A fast one", "A very exact one"], 0, "It's over before a slow one wakes up."]]),
      () => { const B = M.pick([3435, 3950]), t = M.pick([0, 10, 40, 50]), r = 10 * Math.exp(B * (1 / (t + 273.15) - 1 / 298.15)); return plain(`A thermistor: 10 kΩ at 25 °C, B = ${B} K. How many kΩ does it have at ${t} °C?`, r, "", `10 × e^(${B} × (1/${t + 273.15} − 1/298.15)) = <b>${r3(r)}</b>.`, { tol: 0.03 }); }
    ] });

  // ---------- Unit 2 ----------
  G.add("sen", 2, {
    icon: "🫁", summary: "Air, dust, light and water. What sensors for the world around you really see, and what they only guess.",
    formulas: [
      { f: "above outside: c(t) = c₀ × e^(−n × t)", says: "n: how many times an hour the air is replaced.", ex: "" },
      { f: "end level = outside + source ÷ (n × volume)", says: "What comes in goes out again.", ex: "2 people, 30 m³, n = 1: 1,625 ppm" },
      { f: "light left = e^(−k × c × length)", says: "A gas swallows one color.", ex: "" }],
    steps: [
      card("Parts in a million", `<p>Outside, about 425 of each million molecules are CO₂. That's <b>425 ppm</b>. In a full classroom it's soon 2,000. You don't smell it, but you get tired.</p>`,
        plain("1,000 ppm: how many percent is that?", 0.1, "", "1,000 ÷ 1,000,000 = <b>0.1%</b>.")),
      card("Three ways to smell", `<ul><li><b>Light:</b> CO₂ swallows infrared at 4.26 µm. Exact, and it can't be fooled by perfume.</li><li><b>Hot metal oxide</b> (MQ-2, BME680): any vapor changes its resistance. Cheap, but it can't say which one.</li><li><b>Electrochemical:</b> a tiny battery that runs on one gas. For real CO alarms. It wears out.</li></ul>`,
        choice("A £2 module promises “CO₂” and has a small heater. What does it really do?", ["It measures CO₂", "It guesses CO₂ from other vapors"], 1, "They call it eCO₂. An orange can fool it.")),
      card("Never your only alarm", `<p>Your own gas or smoke sensor is for <b>learning</b>. It has no approval, nobody tested it, and it doesn't notice when it fails. For sleep and safety, use a bought alarm that's tested to a standard.</p>`,
        choice("Your heater lets out carbon monoxide. What wakes you?", ["Your MQ-7 with an Arduino", "A certified CO alarm"], 1, "£20 that you should spend today.")),
      card("The room as a leaking tank", `<p>Nobody's in the room. What's above the outside air falls by the same share each hour. That share tells you <b>how often the air is replaced</b>.</p>`,
        plain("At first 1,425 ppm, an hour later 793. Outside: 425. How many changes an hour?", 1, "", "ln(1000 ÷ 368) = <b>1.0</b>.", { tol: 0.03 })),
      card("Dust, counted with light", `<p>A fan pulls air through a beam. Each grain flashes. Large ones flash more brightly. From that, the sensor <b>guesses</b> micrograms in a cubic metre (PM2.5).</p><p>Fog flashes too. So in humid weather, cheap ones show too much.</p>`,
        choice("PM2.5 is up at 6 in the morning, with 98% humidity. What do you do?", ["Shut the windows at once", "Look at the humidity before you believe it"], 1, "Droplets aren't dust.")),
      card("Where you put it", `<p>In the sun, a thermometer measures <b>itself</b>. Near your board it measures the board. At the ceiling, it's 3 °C warmer than at your feet.</p><p>Half of all measuring errors come from the place, not from the sensor.</p>`,
        choice("Where do you hang an outdoor thermometer?", ["On the south wall, where you can see it", "In the shade, with air around it, 1.5 m above grass"], 1, "That's how weather stations do it.")),
      worked("two people asleep", [
        ["Room: 30 m³. Each breathes out 18 litres of CO₂ an hour", mine], ["36 litres in 30,000 litres: 1,200 ppm more each hour, if nothing gets out", sum], ["Window shut: 0.35 changes an hour", meas], ["End level: 425 + 1200 ÷ 0.35 = 3,854 ppm", sum], ["Tilted, 1.6 changes: 425 + 750 = 1,175 ppm", sum]]),
      ask(plain("One person (18 L an hour) in 45 m³, with 2 changes an hour. Outside: 425. Where does it end, in ppm?", 625, "", "18 ÷ 45,000 = 400 ppm an hour. ÷ 2 = 200. 425 + 200 = <b>625</b>.")),
      card("Fault finding: below outside", `<p>After a week, your CO₂ sensor shows 310 ppm. That exists nowhere on Earth.</p>`,
        choice("What happened?", ["It sets its lowest value of the week to 400, but your room never got fresh air", "The plants ate it"], 0, "That's called automatic self-calibration. Air the room once a week, or switch it off and calibrate outdoors.")),
      lab("deg-sen2", "air that needs changing", `<p>Find out how often the air in a room is replaced, by watching a number fall.</p>`),
      reading("m", "Two people, window shut: how many ppm in the morning?", "", 3700, 4000),
      compare("m", "in the morning", 3854, "", "With the window tilted, it's 1,175. Sleep better tonight."),
      practice],
    gens: [
      () => { const p = M.int(1, 4), v = M.pick([20, 30, 40, 60]), n = M.pick([0.5, 1, 2, 4]), e = p * 18000 / v / n; return plain(`${p} ${p > 1 ? "people" : "person"} (18 litres of CO₂ an hour each) in ${v} m³, with ${n} changes an hour. Outside 425 ppm. Where does it end, in ppm?`, 425 + e, "", `425 + ${r3(p * 18000 / v)} ÷ ${n} = <b>${r3(425 + e)}</b>.`); },
      () => { const a = M.pick([800, 1000, 1600]), n = M.pick([0.5, 1, 2]), t = M.pick([0.5, 1, 2]); return plain(`An empty room is at ${425 + a} ppm, outside it's 425. The air changes ${n} times an hour. How many ppm after ${t} h?`, 425 + a * Math.exp(-n * t), "", `425 + ${a} × e^−${n * t} = <b>${r3(425 + a * Math.exp(-n * t))}</b>.`); },
      () => { const a = M.pick([900, 1200, 2000]), n = M.pick([0.4, 0.8, 1.5]), t = M.pick([1, 2]), b = Math.round(a * Math.exp(-n * t)); return plain(`Above the outside air: first ${a} ppm, ${t} h later ${b}. How many changes an hour?`, Math.log(a / b) / t, "", `ln(${a} ÷ ${b}) ÷ ${t} = <b>${r3(Math.log(a / b) / t)}</b>.`, { tol: 0.03 }); },
      () => { const p = M.pick([400, 2000, 5000]); return plain(`${p} ppm: how many percent is that?`, p / 10000, "", `${p} ÷ 10,000 = <b>${p / 10000}</b>.`); },
      () => oneOf([["Which one can tell CO₂ from alcohol?", ["Infrared light", "Hot metal oxide"], 0, "Each gas swallows its own colors."], ["Your air sensor sits right above the ESP32. What's wrong first?", ["The temperature", "The clock"], 0, "And with it the humidity."], ["You want to know if a plant needs water. What do you calibrate with?", ["Dry soil and wet soil from its pot", "Air and a glass of water"], 0, "Soil is neither."]]),
      () => { const n = M.pick([1, 2, 3]), p = M.int(1, 3), v = 30, need = p * 18000 / v / (1000 - 425); return plain(`${p} ${p > 1 ? "people" : "person"} in 30 m³ (18 litres an hour each, outside 425 ppm). How many changes an hour keep it at 1,000 ppm?`, need, "", `${600 * p} ÷ 575 = <b>${r3(need)}</b>.`); }
    ] });

  // ---------- Unit 3 ----------
  G.add("sen", 3, {
    icon: "👟", summary: "In a factory, the sensor sits in a pipe 200 metres away. On your body, it moves, sweats and itches. Both need tricks.",
    formulas: [
      { f: "4 mA = zero, 20 mA = full", says: "The current loop. 0 mA means: wire broken.", ex: "12 mA: half" },
      { f: "G = 1/R grows with the force", says: "Black foil. Conductance is nearly a straight line.", ex: "" },
      { f: "push = Σ force × time", says: "How much, not only how hard.", ex: "" }],
    steps: [
      card("200 metres of wire", `<p>A voltage gets smaller along a long wire, and picks up hum. A <b>current</b> doesn't: what goes in must come out. So factories send <b>4 to 20 mA</b>.</p><p>And why not from 0? Because then a cut wire would look like “zero”. Now 0 mA means “I'm dead”.</p>`,
        plain("A tank from 0 to 5 m, sent as 4 to 20 mA. You receive 8 mA. How high is the water, in metres?", 1.25, "", "(8 − 4) ÷ 16 = a quarter. 5 ÷ 4 = <b>1.25</b>.")),
      card("Flow, level, pressure", `<p>Most of it is a clever detour:</p><ul><li><b>Level:</b> the pressure at the bottom, 9.8 kPa for each metre of water. Or the echo of a click from above.</li><li><b>Flow:</b> a small wheel with a magnet, or how much sooner sound arrives <b>with</b> the stream than against it.</li><li><b>Full or empty:</b> a hand's capacitance through the plastic wall.</li></ul>`,
        plain("At the bottom of a tank: 14.7 kPa above the air. How many metres of water?", 1.5, "", "14.7 ÷ 9.8 = <b>1.5</b>.")),
      card("On a body", `<p>Wearable sensors have three enemies: <b>movement</b>, <b>sweat</b>, and that people forget them. A good place moves little and is easy to reach: wrist, chest, sole, ear.</p><p>And they must be light. What annoys you stays in the drawer.</p>`,
        choice("You want to count breaths. Where do you put a stretch sensor?", ["On the wrist", "Around the ribs"], 1, "Go where the thing happens.")),
      card("Pressure from a black bag", `<p>Black antistatic film holds soot. Press it, and more grains touch: the resistance falls. Look at <b>1/R</b>, the conductance, and you get nearly a straight line.</p>`,
        plain("A foil has 2 kΩ. How many millisiemens is that?", 0.5, "", "1 ÷ 2 kΩ = <b>0.5 mS</b>.")),
      card("Calibrate, then test", `<p>Two weights give you a line. A <b>third</b> one tells you if you may believe it. Never test with the same weights that you calibrated with.</p>`,
        choice("You calibrate at 0 and 20 N. At 5 N it shows 6.5. What does that tell you?", ["The line isn't quite a line", "The 5 N weight is wrong"], 0, "Add a point there, or live with 30% at small forces.")),
      card("Two limits", `<p>A step begins above 8 N and ends below 3 N. Between those, nothing changes. With a single limit, a trembling signal would count one step five times.</p>`,
        choice("The force goes 2, 9, 7, 9, 4, 9, 2. How many steps, with these two limits?", ["1", "3"], 0, "It never fell below 3 in between.")),
      worked("from volts to newtons", [
        ["Fixed resistor: 1 kΩ. Over it: 2.0 V", meas], ["Current: 2.0 mA. Over the foil: 5 − 2 = 3.0 V", sum], ["Conductance: 2.0 ÷ 3.0 = 0.667 mS", sum], ["Without weight it was 0.02 mS, and the gain is 18.2 N for each mS", meas], ["(0.667 − 0.02) × 18.2 = 11.8 N", sum]]),
      ask(plain("Range 0 to 10 bar as 4 to 20 mA. How many mA is 7 bar?", 15.2, "", "4 + 16 × 0.7 = <b>15.2</b>.")),
      card("Fault finding: heavier by the hour", `<p>You stand still on your foil sensor. It shows 600 N, after ten minutes 670.</p>`,
        choice("What is it?", ["Creep: the film slowly gives way", "You had a drink"], 0, "Fine for steps, no good for a scale. Set the zero anew whenever the foot is up.")),
      lab("deg-sen3", "a sensor made of a black bag", `<p>Two strips of foil and a black plastic bag count your steps and say how hard you stamp.</p>`),
      reading("p", "What push did each step have, in newton-seconds?", "", 9.2, 10.4),
      compare("p", "push of a step", 9.8, "", "The peak was 21 N. The area counts, not only the top."),
      practice],
    gens: [
      () => { const f = M.pick([5, 10, 100]), i = M.pick([6, 8, 10, 12, 16, 18]); return plain(`0 to ${f} bar as 4 to 20 mA. You receive ${i} mA. How many bar?`, (i - 4) / 16 * f, "", `(${i} − 4) ÷ 16 × ${f} = <b>${r3((i - 4) / 16 * f)}</b>.`); },
      () => { const h = M.pick([0.5, 1, 2, 3, 4]); return plain(`Water stands ${h} m high. How many kPa does it add at the bottom (9.8 for each metre)?`, 9.8 * h, "", `<b>${r3(9.8 * h)}</b>.`); },
      () => { const v = M.pick([0.5, 1, 1.5, 2, 2.5, 3]), g = v / (5 - v); return plain(`5 V, a fixed 1 kΩ, and ${v} V across it. What's the conductance of the foil above, in mS?`, g, "", `${v} mA ÷ ${5 - v} V = <b>${r3(g)}</b>.`); },
      () => { const f = M.int(10, 60), t = M.pick([0.2, 0.4, 0.5]); return plain(`A force of ${f} N acts for ${t} s. How large is the push, in Ns?`, f * t, "", `${f} × ${t} = <b>${r3(f * t)}</b>.`); },
      () => oneOf([["A 4 to 20 mA sensor gives 0 mA. What do you do?", ["Look for a broken wire", "Write down “empty”"], 0, "Empty would be 4 mA."], ["Why does sweat disturb a sensor on the skin?", ["It conducts", "It's warm"], 0, "It makes a bypass around your sensor."], ["Which quantity of black foil is nearly straight over the force?", ["Conductance", "Resistance"], 0, "Contacts side by side add up."]]),
      () => { const x = [], n = M.int(2, 5); for (let i = 0; i < n; i++) x.push(M.int(9, 25), M.pick([4, 5, 6, 7]), M.int(9, 25), M.int(0, 2)); return whole(`Forces: ${x.join(", ")}. A step begins above 8 and ends below 3. How many steps?`, n, `Count how often it falls below 3 after being above 8: <b>${n}</b>.`); }
    ] });

  // ---------- Unit 4 ----------
  G.add("sen", 4, {
    icon: "🔎", summary: "The electronics right behind the sensor. How to pick a whisper out of a shouting crowd.",
    formulas: [
      { f: "lock-in: mean of (signal × reference)", says: "Only what beats in step with you survives.", ex: "" },
      { f: "noise ∝ 1/√time", says: "Look 4 times as long: half the noise.", ex: "" },
      { f: "V = I × R (photodiode into a resistor)", says: "Large R: more signal, but slower.", ex: "1 µA in 47 kΩ: 47 mV" }],
    steps: [
      card("What comes out of it?", `<p>Before you pick an amplifier, ask what the sensor gives:</p>${table([["Gives", "Such as", "Behind it"], ["a resistance", "thermistor, foil", "divider or bridge"], ["a current", "photodiode", "current-to-voltage amplifier"], ["a charge", "piezo, some microphones", "charge amplifier"], ["a tiny capacitance", "touch, accelerometer", "a clock and a counter"]])}`,
        choice("A photodiode gives a current. What do you put behind it?", ["A resistor or a current-to-voltage amplifier", "A divider"], 0, "The op-amp version keeps its voltage at 0, so it stays fast.")),
      card("Large or fast", `<p>A photodiode with 100 pF into 1 MΩ: a lot of volts, but the time constant is 100 µs. With 10 kΩ it's 1 µs, and only a hundredth of the signal.</p>`,
        plain("100 pF and 470 kΩ: what's the time constant, in µs?", 47, "", "470,000 × 100 × 10⁻¹² = <b>47 µs</b>.")),
      card("Hum and drift", `<p>Three things sit on every weak signal: <b>drift</b> (slow, from heat), <b>hum</b> (100 or 120 Hz from lamps, 50 or 60 from the mains), and <b>noise</b> (at all frequencies). Around 0 Hz it's the worst.</p><p>So don't measure there. Make your signal <b>blink</b>, and take it to a quiet place.</p>`,
        choice("Which blinking is a good choice in Europe?", ["100 Hz", "440 Hz"], 1, "It sits between 400 and 500. Lamps have nothing there.")),
      card("On minus off", `<p>Look with your LED on. Look with your LED off. Take the difference. Daylight is in both, so it's gone. Do it 1,000 times and take the mean.</p><p>That's already a lock-in amplifier, in one line of code.</p>`,
        plain("With the LED: 524, 519, 530. Without: 520, 516, 525. What's the mean difference?", 4, "", "(4 + 3 + 5) ÷ 3 = <b>4</b>.")),
      card("Multiply and take the mean", `<p>The full version: multiply the signal with a sine at your frequency, and take the mean. Something at <b>another</b> frequency is as often plus as minus, and cancels. Yours always has the same sign.</p><p>Do it with a cosine as well, and the delay no longer matters.</p>`,
        plain("The sine gives 0.3 and the cosine 0.4. How large is the result of both?", 0.5, "", "√(0.09 + 0.16) = <b>0.5</b>.")),
      card("Patience instead of money", `<p>Noise shrinks with the <b>root</b> of the time. Four times as long: half as much. A hundred times: a tenth.</p>`,
        plain("After 1 s, the noise is 0.8 mV. How many seconds until 0.1 mV?", 64, "", "Eight times less needs 8² = <b>64</b> times longer.")),
      worked("one millivolt in the sun", [
        ["On the scope: 40 mV, wobbling by 21 mV", meas], ["My LED at 440 Hz: 1 mV", mine], ["After 0.1 s of lock-in: 2.1 mV. Still mostly luck", sum], ["After 10 s: 1.04 mV", sum], ["With the LED covered: 0.16 mV. That's what noise alone gives", meas], ["So I believe 1.0 ± 0.2", ""]]),
      ask(plain("You look 25 times longer. By what factor does the noise shrink?", 5, "", "√25 = <b>5</b>.")),
      card("Fault finding: 39 mV too many", `<p>Your lock-in runs at 100 Hz. With the LED unplugged, it still shows 39 mV.</p>`,
        choice("Where do they come from?", ["The lamps in the room blink 100 times a second", "From the LED's capacitor"], 0, "They're in step with you. Take another frequency.")),
      lab("deg-sen4", "your light among a thousand", `<p>Pull one millivolt out of a wobble that's twenty times larger. Then build a light barrier that works in the sun.</p>`),
      reading("l", "What did your lock-in find after 10 s, in mV?", "", 0.98, 1.1),
      compare("l", "my LED", 1, "", "Out of 40 mV that wobble by 21."),
      practice],
    gens: [
      () => { const n = M.pick([4, 9, 16, 25, 100]); return whole(`You look ${n} times longer. By what factor does the noise shrink?`, Math.sqrt(n), `√${n} = <b>${Math.sqrt(n)}</b>.`); },
      () => { const c = M.pick([50, 100, 200]), r = M.pick([10, 47, 100, 1000]); return plain(`A photodiode with ${c} pF into ${r} kΩ. What's the time constant, in µs?`, c * r / 1000, "", `${r} × 10³ × ${c} × 10⁻¹² = <b>${r3(c * r / 1000)} µs</b>.`); },
      () => { const i = M.pick([0.2, 1, 5]), r = M.pick([10, 47, 100]); return plain(`${i} µA flow through ${r} kΩ. How many mV is that?`, i * r, "", `${i} × ${r} = <b>${r3(i * r)}</b>.`); },
      () => { const [a, b, c] = M.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]), k = M.pick([0.1, 1]); return plain(`The sine gives ${r3(a * k)} and the cosine ${r3(b * k)}. What do both give together?`, c * k, "", `The root of the squares: <b>${r3(c * k)}</b>.`); },
      () => { const a = M.pick([1, 2, 3.14]), v = a / PI; return plain(`A square wave from 0 to ${a} mV goes into a lock-in. It gives A ÷ π. What does it show, in mV?`, v, "", `${a} ÷ 3.14 = <b>${r3(v)}</b>.`); },
      () => oneOf([["A lamp on a 60 Hz mains flickers at which speed?", ["120 Hz", "60 Hz"], 0, "It's bright at each peak, also the negative one."], ["Which one can a lock-in not repair?", ["A converter that's full", "Slow drift"], 0, "What's cut off is gone."], ["A piezo gives charge. What reads it?", ["A charge amplifier", "A divider"], 0, "A resistor would drain it away."]])
    ] });
})();
