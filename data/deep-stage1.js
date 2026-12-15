// Deeper guidance for Stage 1: the why, what to look up, quizzes and online-to-real bridges.
// enrich(id, {learn, quiz, bridge, challenge, steps: {stepNumber: {why, lookup, code, quiz}}, insert: [{after, step}]})
// Step numbers are the final numbers, after any inserts.
window.enrich = function (id, x) {
  const g = GUIDES[id];
  if (!g) return;
  ["learn", "quiz", "bridge", "challenge", "intro", "doneWhen"].forEach((k) => { if (x[k]) g[k] = x[k]; });
  // Inserts first, so step numbers in x.steps refer to the final numbering.
  (x.insert || []).sort((a, b) => b.after - a.after).forEach((ins) => g.steps.splice(ins.after, 0, ins.step));
  Object.entries(x.steps || {}).forEach(([n, extra]) => {
    if (!g.steps[n - 1]) throw new Error(`enrich(${id}): no step ${n}`);
    Object.assign(g.steps[n - 1], extra);
  });
};
const Q = (q, options, answer, why) => ({ q, options, answer, why });

enrich("breadboard-basics", {
  learn: ["Explain voltage, current and resistance in your own words", "Choose a resistor for any LED", "Measure voltage, current and resistance with a multimeter", "Predict what series and parallel circuits will do"],
  steps: {
    1: { why: "Almost every circuit you build for the next year starts on a breadboard. If you don't know which holes are connected, you'll create shorts and open circuits without realising.", lookup: ["how a breadboard works inside", "multimeter continuity mode"],
      quiz: Q("Two legs of a resistor are pushed into holes in the same 5-hole row. What happens?", ["It works normally", "The resistor is shorted out: current bypasses it", "The breadboard gets hot"], 1, "Both legs are connected to each other by the row's metal strip, so current takes the easy path round the resistor. Always put each leg in a different row.") },
    2: { why: "Voltage is the 'push' that makes current flow. Measuring it is the first thing you do when anything doesn't work.", lookup: ["what is voltage simple explanation", "breadboard power supply module MB102"] },
    3: { why: "A wrong resistor value is one of the most common beginner bugs, and it's invisible until you measure.", lookup: ["resistor colour code chart", "E12 resistor values"],
      quiz: Q("What value is a resistor with bands brown, black, red?", ["120 Ω", "1 kΩ (1,000 Ω)", "10 kΩ"], 1, "Brown = 1, black = 0, red = 2 zeros: 1, 0, 00 = 1,000 Ω.") },
    4: { why: "LEDs don't limit their own current. Without a resistor, current rises until the LED burns out. Ohm's law (V = I × R) lets you set the current exactly.", lookup: ["Ohm's law explained", "LED forward voltage by colour", "LED current limiting resistor"],
      quiz: Q("Supply 5 V, blue LED drops 3 V, you want 20 mA. Which resistor?", ["100 Ω", "250 Ω (use 270 Ω)", "1 kΩ"], 0, "The resistor sees 5 − 3 = 2 V. R = 2 ÷ 0.02 = 100 Ω. (If you chose 250 Ω, you divided 5 V instead of the 2 V left over.)") },
    5: { why: "LEDs are diodes: current only flows one way. Getting polarity right becomes second nature here, and it matters for every diode, capacitor and chip later.", lookup: ["LED anode cathode identify", "what is a diode"] },
    6: { why: "Kirchhoff's voltage law is how engineers check a circuit adds up. If the voltages don't add up, something's wrong.", lookup: ["Kirchhoff's voltage law simple"],
      quiz: Q("Across the LED you measure 2.0 V, and the supply is 5.0 V. What should you measure across the resistor?", ["2.0 V", "3.0 V", "5.0 V"], 1, "The voltages around the loop add up to the supply: 5.0 − 2.0 = 3.0 V.") },
    7: { why: "Measuring current means breaking the circuit and putting the meter inside it. Get into this habit safely now, because current draw is how you'll judge battery life later.", lookup: ["how to measure current with a multimeter"],
      quiz: Q("Why must the meter be in series to measure current?", ["Because the current has to flow through the meter to be counted", "Because it's more accurate in parallel", "It doesn't matter"], 0, "A current meter counts what flows through it. In parallel it becomes a near-zero-ohm path, a short circuit, which is how meter fuses get blown.") },
    8: { why: "Predicting before testing is how engineers think. When your prediction is wrong, you've learned something.", lookup: ["LED brightness vs current"] },
    9: { why: "Real circuits are full of series and parallel combinations: sensors, voltage dividers, LED arrays. You'll use these two rules constantly.", lookup: ["resistors in series and parallel calculator"],
      quiz: Q("Two 1 kΩ resistors in parallel give…", ["2 kΩ", "1 kΩ", "500 Ω"], 2, "Two equal resistors in parallel give half the value. Two paths make it easier for current to flow.") },
    10: { why: "This is why every LED strip and LED matrix you'll build is designed the way it is.", lookup: ["why each LED needs its own resistor in parallel"] },
    11: { why: "Schematics are the language of electronics. In Stage 3 you'll draw them in KiCad, and they become real boards.", lookup: ["basic schematic symbols", "Falstad circuit simulator tutorial"] }
  },
  quiz: [
    Q("Which law links voltage, current and resistance?", ["Kirchhoff's law", "Ohm's law", "Moore's law"], 1, "Ohm's law: V = I × R."),
    Q("You add a second identical resistor in series with your LED. The LED gets…", ["Brighter", "Dimmer", "No change"], 1, "More resistance means less current, so it's dimmer."),
    Q("Your multimeter reads 0 V across a lit LED. What's most likely?", ["The LED is broken", "The probes aren't on the LED's legs (or are in the same row)", "LEDs have no voltage"], 1, "A lit LED always has roughly 2–3 V across it. Check where your probes are.")
  ],
  bridge: "<p>Move your Tinkercad circuit onto a real breadboard: place parts in the <em>same rows</em> as your design so you can compare side by side. Real LEDs differ slightly in brightness and voltage, and real resistors have a tolerance (often ±5%), so expect numbers close to, not exactly the same as, the simulator. Look up: <em>resistor tolerance</em>.</p>",
  challenge: "Design a circuit that lights a red, a green and a blue LED from a 5 V supply at about 10 mA each, using the fewest resistors possible while keeping each LED safe. Then explain your choice."
});

enrich("soldering-kit", {
  learn: ["Make reliable through-hole joints", "Remove parts without damaging the board", "Assemble a kit from a parts list and test it"],
  steps: {
    1: { why: "Burns and flicked wire ends are the main beginner injuries. A tidy bench prevents both.", lookup: ["soldering safety tips"] },
    2: { why: "Solder only flows onto clean, hot metal. An oxidised tip stops heat getting into the joint.", lookup: ["how to tin a soldering iron tip", "leaded vs lead-free solder"] },
    3: { why: "The pad and the leg must both be hot enough to melt solder themselves. Melting solder on the iron and 'painting' it on creates cold joints that fail later.", lookup: ["good vs bad solder joint", "cold solder joint"],
      quiz: Q("Your joint is a ball sitting on top of the pad, not wetting it. Why?", ["Too much flux", "The pad wasn't hot enough", "The solder is too thin"], 1, "Solder flows towards heat. Touch the iron to both pad and leg before feeding solder.") },
    4: { why: "Everyone makes mistakes. Being able to remove a part cleanly is what makes mistakes fixable.", lookup: ["how to use desoldering braid"] },
    6: { why: "Low parts first means the board lies flat on the bench while you solder, so parts stay pressed in place.", lookup: ["electrolytic capacitor polarity marking", "diode band direction"],
      quiz: Q("Which part does NOT care which way round it goes?", ["Resistor", "LED", "Electrolytic capacitor"], 0, "Resistors work either way. Diodes, LEDs, electrolytic capacitors and chips all have a direction.") },
    8: { why: "A short between power and ground can damage a battery or supply. Checking first costs ten seconds.", lookup: ["check for short circuit with multimeter"] }
  },
  quiz: [
    Q("What does flux do?", ["Makes solder stronger", "Cleans the metal so solder flows and sticks", "Cools the joint faster"], 1, "Flux removes oxide from the metal surfaces as you heat them."),
    Q("A dull, grainy joint usually means…", ["It moved while cooling", "Perfect joint", "Too little heat"], 0, "Movement while the solder solidifies gives a grainy 'disturbed' joint. Reheat with a little flux.")
  ],
  bridge: "<p>This one is real parts only. While you wait for your iron to arrive, watch the Adafruit soldering guide and a few slow-motion soldering videos, so you know what a good joint looks like before you try.</p>",
  challenge: "Solder a 10-joint row on perfboard, photograph it, and grade every joint yourself as good, OK or redo. Redo the bad ones."
});

enrich("555-timer", {
  learn: ["Explain how a capacitor and resistors set a time delay", "Build an oscillator from a datasheet", "Switch a large load safely with a MOSFET", "Explain PWM and duty cycle"],
  steps: {
    1: { why: "Reading pinouts and datasheets is the most important skill in electronics. Every new chip you meet starts here.", lookup: ["NE555 datasheet", "555 timer pinout explained"] },
    2: { why: "Capacitors take time to charge through a resistor. That delay is how the 555 keeps time, and how many sensors and filters work.", lookup: ["555 astable calculator", "RC time constant"],
      quiz: Q("If you double the capacitor value, the blink rate…", ["Doubles", "Halves", "Stays the same"], 1, "A bigger capacitor takes twice as long to charge and discharge, so the frequency halves.") },
    3: { why: "Following a datasheet's application circuit is exactly what professional engineers do before adapting it.", lookup: ["555 astable circuit breadboard"] },
    5: { why: "Seeing the capacitor voltage rise and fall makes the 555 stop being magic. You'll see the same 'charge to a threshold' idea in sensors later.", lookup: ["555 timer threshold 1/3 2/3"] },
    6: { why: "Microcontroller pins can only supply a few milliamps. MOSFETs are how every project here drives motors, LED strips, fans and solenoids.", lookup: ["logic level MOSFET explained", "IRLZ44N pinout", "MOSFET gate pull-down resistor why"],
      quiz: Q("Why a logic-level MOSFET?", ["It's cheaper", "It switches fully on with only 3–5 V on the gate", "It can handle AC"], 1, "Standard MOSFETs may need 10 V on the gate to turn fully on. Logic-level ones work from microcontroller pins.") },
    7: { why: "Coils fight changes in current. Without a diode, the voltage spike when switching off can kill your MOSFET.", lookup: ["flyback diode explained"] },
    8: { why: "PWM is how microcontrollers fake 'in-between' power levels: LED dimming, motor speed, servo position and audio all use it.", lookup: ["what is PWM", "duty cycle explained", "555 PWM diode circuit"],
      quiz: Q("An LED gets PWM at 25% duty cycle. Compared with fully on, it looks…", ["Off", "Dimmer", "Brighter"], 1, "It's on a quarter of the time, so it looks about a quarter as bright (your eye averages it).") }
  },
  quiz: [
    Q("What sets a 555 astable's frequency?", ["The supply voltage", "The two resistors and the capacitor", "The LED"], 1, "f ≈ 1.44 ÷ ((R1 + 2 × R2) × C)."),
    Q("What protects a MOSFET switching a motor?", ["A flyback diode across the motor", "A bigger battery", "A capacitor on the gate"], 0, "The diode gives the coil's energy somewhere safe to go.")
  ],
  bridge: "<p>In Tinkercad and Falstad, parts are perfect. On a real breadboard, add a 100 nF capacitor between the 555's pins 8 and 1 (power and ground) to smooth out supply noise, which is called decoupling. Look up: <em>decoupling capacitor why</em>. Motors also make electrical noise, so keep their wires short and away from the 555.</p>",
  challenge: "Design a 555 circuit that blinks an LED exactly every 2 seconds. Calculate the parts, build it, and time 10 blinks to check."
});

enrich("bench-psu", {
  learn: ["Charge and protect lithium batteries safely", "Choose between linear and switching regulators", "Calculate battery life for any project"],
  steps: {
    1: { why: "Lithium cells power every wearable and prop on this site. Knowing their limits keeps you and your builds safe.", lookup: ["LiPo battery safety", "LiPo voltage range 3.0 4.2"] },
    3: { why: "Charging too fast overheats small cells and shortens their life. Matching the charge current to the cell is basic safety.", lookup: ["TP4056 PROG resistor table", "what is 1C charge rate"],
      quiz: Q("Your cell is 300 mAh. A safe maximum charge current is about…", ["300 mA", "1 A", "3 A"], 0, "1C for a 300 mAh cell is 300 mA. Less is gentler.") },
    5: { why: "Linear regulators are simple and quiet, but turn the extra voltage into heat. Knowing how much heat tells you when they're a bad choice.", lookup: ["linear regulator power dissipation", "LDO dropout voltage"],
      quiz: Q("12 V in, 3.3 V out, 200 mA. Power wasted in a linear regulator?", ["0.66 W", "1.74 W", "2.4 W"], 1, "(12 − 3.3) × 0.2 = 1.74 W. That's hot, so a buck converter is better here.") },
    6: { why: "Switching (buck/boost) regulators waste far less energy, which means longer battery life and cooler builds.", lookup: ["how does a buck converter work", "buck vs boost converter"] },
    8: { why: "Every project you build later starts with 'how long will the battery last?' This is the method.", lookup: ["battery life calculator mAh"],
      quiz: Q("A project draws 200 mA from a 1000 mAh battery. Roughly how long will it last?", ["About 4 hours (allowing for losses)", "200 hours", "1 hour"], 0, "1000 ÷ 200 = 5 hours, minus about 20% for real-world losses, so about 4 hours.") }
  },
  quiz: [
    Q("A fully charged LiPo cell reads about…", ["3.0 V", "3.7 V", "4.2 V"], 2, "4.2 V full, about 3.7 V nominal, and don't go below about 3.0 V."),
    Q("Which regulator suits a noisy-sensitive audio circuit from a battery that's only slightly higher voltage?", ["A linear (LDO) regulator", "A boost converter", "No regulator"], 0, "Small voltage drop means little wasted heat, and linear regulators are electrically quiet.")
  ],
  bridge: "<p>Falstad lets you see what regulators do, but heat, real batteries and charging can only be experienced with parts. When your parts arrive, repeat Steps 5 and 6 and compare the heat you feel with your calculations.</p>",
  challenge: "Plan the power system for the arc reactor (Step 10): pick a battery, a charger setting and a regulator (if any), and justify each choice in two sentences."
});
