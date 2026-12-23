// Degree path, part A: framework + Maths, Circuit theory, Analogue, Digital.
// Each level is a guided page with a hands-on prototype (online sim or real parts).
(function () {
  TRACKS.degree = { name: "Degree path", icon: "🎓", blurb: "University-level electronics engineering, in gentle levels, each with a hands-on prototype." };
  window.DEGREE = window.DEGREE || [];
  const L = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
  window.SIMLINKS = {
    falstad: L("https://www.falstad.com/circuit/", "Falstad"),
    ltspice: L("https://www.analog.com/en/resources/design-tools-and-calculators/ltspice-simulator.html", "LTspice (free download)"),
    wokwi: L("https://wokwi.com/", "Wokwi"),
    tinkercad: L("https://www.tinkercad.com/circuits", "Tinkercad Circuits"),
    desmos: L("https://www.desmos.com/calculator", "Desmos"),
    circuitverse: L("https://circuitverse.org/simulator", "CircuitVerse"),
    edaplay: L("https://www.edaplayground.com/", "EDA Playground"),
    onlinegdb: L("https://www.onlinegdb.com/online_c_compiler", "OnlineGDB (C compiler)"),
    kicad: L("https://www.kicad.org/", "KiCad")
  };
  const Q = (q, options, answer, why) => ({ q, options, answer, why });
  const S = (t, d, check, hint, extra) => Object.assign({ t, do: d, check, hint }, extra || {});

  // add(track title, blurb, levels[])
  window.addDegreeTrack = function (title, blurb, levels) {
    DEGREE.push({ title, blurb, ids: levels.map((l) => l.id) });
    levels.forEach((l, i) => {
      PROJECTS.push({ id: l.id, track: "degree", level: l.level || Math.min(4, 2 + i), after: l.after, side: true, degree: true,
        title: `${title.replace(/^\S+\s/, "")} ${i + 1}: ${l.title}`, summary: l.summary, skills: l.skills, parts: l.parts,
        cost: l.cost || "£0 online", time: l.time || "1–2 evenings", links: l.links || [] });
      GUIDES[l.id] = { intro: l.intro, learn: l.learn, steps: l.steps, quiz: l.quiz, challenge: l.challenge, bridge: l.bridge,
        doneWhen: l.doneWhen || "You can explain this level's ideas in your own words and your prototype works." };
      ONLINE[l.id] = l.online;
    });
  };
  const F = SIMLINKS;

  /* ================= MATHS ================= */
  addDegreeTrack("📐 Maths for engineers", "Only the maths electronics actually uses, each idea tied to a circuit you build.", [
    { id: "deg-m1", after: 4, title: "Algebra for circuits", summary: "Rearrange any formula to find the value you need, and build your own component calculator.",
      skills: ["Rearranging formulas", "Units and prefixes", "Spreadsheet calculators"], parts: ["A spreadsheet (Google Sheets / Excel) or Desmos", "Falstad to check answers"],
      learn: ["Rearrange V = IR, P = VI and the 555 formula for any unknown", "Use prefixes (m, µ, k, M) without mistakes", "Build a calculator you'll reuse"],
      online: { mode: "online", parts: [], note: `All online: a spreadsheet or ${F.desmos} for maths, and ${F.falstad} to check.` },
      steps: [
        S("Prefixes and units", "<p>Make a cheat sheet: pico, nano, micro, milli, kilo, mega, and what each multiplies by. Convert 4.7 kΩ, 220 nF and 15 mA into plain units.</p>", "Three correct conversions.", "Each step is ×1000. 220 nF = 220 × 10⁻⁹ F.", { why: "Most calculation mistakes in electronics are prefix mistakes, not maths mistakes.", lookup: ["SI prefixes table", "engineering notation"], quiz: Q("10 mA is…", ["0.1 A", "0.01 A", "0.001 A"], 1, "milli = ÷1000, so 10 ÷ 1000 = 0.01 A.") }),
        S("Rearranging", "<p>Starting from V = I × R, rearrange it to find I, then R. Do the same for P = V × I. Then rearrange the 555 formula to find C.</p>", "All rearrangements written out, each checked by putting numbers back in.", "Whatever you do to one side, do to the other. To get R alone from V = I × R, divide both sides by I.", { lookup: ["rearranging formulas step by step"] }),
        S("Prototype: your calculator", "<p>Build a spreadsheet with three tabs: LED resistor (supply, LED voltage, current → R and power), voltage divider (R1, R2, Vin → Vout) and 555 timer (R1, R2, C → frequency).</p>", "Each tab gives the same answers as your hand calculations.", "Put inputs in one colour and formulas in another so you never overwrite a formula.", { why: "Engineers build small tools to avoid repeating sums. You'll use this all the time." }),
        S("Check it in a simulator", "<p>Pick one result from each tab and build that circuit in Falstad. Compare.</p>", "Simulated values within a few percent of your calculator.", "If they disagree, check units first.")
      ],
      quiz: [Q("Rearrange P = V × I to find V.", ["V = P × I", "V = P ÷ I", "V = I ÷ P"], 1, "Divide both sides by I.")],
      challenge: "Add a 'nearest standard resistor (E12)' column that picks the closest real value." },
    { id: "deg-m2", after: 5, title: "Trigonometry and waves", summary: "Sine waves are everywhere in electronics: mains, audio, radio. Learn amplitude, frequency and phase, then make your own wave.",
      skills: ["Sine and cosine", "Frequency and period", "Phase", "Lookup tables"], parts: ["Desmos", "Wokwi (ESP32 + LED) or a real ESP32 + LED"],
      learn: ["Describe a wave by amplitude, frequency and phase", "Convert between frequency and period", "Generate a sine wave with code"],
      online: { mode: "online", parts: [], note: `Graph waves in ${F.desmos}, see AC in ${F.falstad}, and code it in ${F.wokwi}.` },
      steps: [
        S("Graph a sine wave", "<p>In Desmos, plot y = A·sin(2π·f·x + φ). Add sliders for A, f and φ and play with them.</p>", "You can describe what each slider does.", "A = height, f = how many cycles per second, φ = shift left or right.", { lookup: ["sine wave amplitude frequency phase"], why: "AC electricity, audio and radio signals are all built from sine waves." }),
        S("Period and frequency", "<p>UK mains is 50 Hz. Work out its period. A 1 kHz tone? A 2.4 GHz Wi-Fi wave?</p>", "Three periods with correct units.", "Period = 1 ÷ frequency.", { quiz: Q("50 Hz has a period of…", ["50 ms", "20 ms", "2 ms"], 1, "1 ÷ 50 = 0.02 s = 20 ms.") }),
        S("See AC on a scope", "<p>In Falstad, add an AC source and a scope. Measure the peak voltage and the period from the trace.</p>", "Your scope readings match the source settings.", "Right-click the scope to change the time scale."),
        S("Prototype: breathing LED from a sine table", "<p>In Wokwi (or on your ESP32), make a table of 64 sine values (0–255), then step through it to set LED brightness with PWM.</p>", "A smooth breathing LED.", "Compute the table in setup() with sin(), shifting and scaling it from −1…1 to 0…255.", { code: "const int N = 64;\nuint8_t table[N];\n\nvoid setup() {\n  for (int i = 0; i < N; i++) {\n    float angle = 2 * PI * i / N;\n    // TODO: turn sin(angle) (-1..1) into 0..255 and store it\n  }\n}\n\nvoid loop() {\n  // TODO: step through the table, writing each value to the LED with analogWrite\n}" })
      ],
      quiz: [Q("Two waves are 180° out of phase. Added together they…", ["Double", "Cancel out", "Change frequency"], 1, "One is at its peak when the other is at its trough.")],
      challenge: "Make two LEDs breathe 90° out of phase, so one is brightest when the other is halfway." },
    { id: "deg-m3", after: 8, title: "Exponentials, logs and decibels", summary: "Capacitors charge along an exponential curve, and engineers measure gain in decibels. Measure a real charging curve.",
      skills: ["Exponential growth and decay", "Time constant τ = RC", "Logarithms and decibels"], parts: ["Falstad", "Optional: ESP32, 10 µF capacitor, 100 kΩ resistor"],
      learn: ["Predict a capacitor's voltage at any time", "Explain τ = RC", "Convert ratios to decibels"],
      online: { mode: "mixed", parts: [4], note: `Do it all in ${F.falstad} and ${F.desmos}. Step 4 optionally measures a real capacitor with your ESP32.` },
      steps: [
        S("The charging curve", "<p>Build an RC circuit in Falstad (10 kΩ, 100 µF) with a switch, and watch the capacitor voltage on the scope.</p>", "A curve that rises fast, then slows.", "This shape is V = Vs × (1 − e^(−t/RC)).", { lookup: ["RC charging curve", "time constant RC explained"], why: "This curve explains timers, filters, debouncing and sensor settling." }),
        S("The time constant", "<p>Work out τ = R × C. Measure the voltage at t = τ, 2τ and 5τ in Falstad.</p>", "About 63%, 86% and 99% of the supply.", "After 5τ a capacitor is considered fully charged.", { quiz: Q("10 kΩ and 100 µF give τ = …", ["1 s", "0.1 s", "10 s"], 0, "10,000 × 0.0001 = 1 second.") }),
        S("Decibels", "<p>Look up the decibel formula for voltage gain. Convert gains of 2×, 10× and 100× into dB.</p>", "About 6 dB, 20 dB and 40 dB.", "dB = 20 × log₁₀(Vout ÷ Vin).", { lookup: ["decibels voltage gain 20 log"] }),
        S("Prototype: measure a real curve", "<p>Charge a 10 µF capacitor through 100 kΩ from an ESP32 pin, read the voltage with analogRead every 50 ms, and paste the numbers into a spreadsheet chart.</p>", "Your real curve matches the predicted one.", "Discharge the capacitor first by setting the pin LOW for a few seconds.")
      ],
      quiz: [Q("A filter reduces a signal to 1/10 of its voltage. That's…", ["−10 dB", "−20 dB", "−40 dB"], 1, "20 × log₁₀(0.1) = −20 dB.")],
      challenge: "Use your measured curve to work out the real capacitance, and compare it with the label." },
    { id: "deg-m4", after: 12, title: "Complex numbers and a taste of calculus", summary: "Complex numbers make AC circuits easy, and calculus explains how capacitors and inductors behave. Plot both with Python.",
      skills: ["Complex numbers and impedance", "Derivatives as rate of change", "Integrals as accumulation", "Plotting with Python"], parts: ["Python on your computer (or an online Python notebook)", "Falstad"],
      learn: ["Write impedance as a complex number", "Explain i = C·dv/dt in words", "Plot a circuit's response in Python"],
      online: { mode: "online", parts: [], note: `All on your computer: Python for plotting and ${F.falstad} to compare.` },
      steps: [
        S("Complex numbers", "<p>Learn what j (engineers' i) means, and how to add and multiply complex numbers. Then look up the impedance of a resistor, capacitor and inductor.</p>", "You can write the impedance of a 1 µF capacitor at 1 kHz.", "Capacitor: Z = 1 ÷ (j·2πfC).", { lookup: ["complex numbers for electrical engineering", "impedance of capacitor"], why: "Complex numbers let you treat capacitors like resistors in AC calculations." }),
        S("Derivatives in words", "<p>A derivative is 'how fast something changes'. A capacitor's current is i = C × dv/dt. In words: what does that say?</p>", "One sentence explaining it.", "Current only flows when the voltage is changing. Steady voltage = no current.", { quiz: Q("The voltage across a capacitor is steady. Its current is…", ["Large", "Zero", "Negative"], 1, "No change in voltage, no current.") }),
        S("Prototype: plot an RC circuit in Python", "<p>Write a Python script that steps time in small increments and updates the capacitor voltage, then plots it. Compare with Falstad.</p>", "Your plot matches Falstad's curve.", "Each tiny step: current = (Vs − Vc) ÷ R; Vc increases by current × dt ÷ C. This is calculus done by computer.", { code: "import matplotlib.pyplot as plt\n\nVs, R, C = 5.0, 10e3, 100e-6\ndt = 0.001\nvc, t = 0.0, 0.0\nts, vs = [], []\n\nwhile t < 5:\n    i = 0     # TODO: current through the resistor\n    vc += 0   # TODO: how much does vc change in dt?\n    t += dt\n    ts.append(t); vs.append(vc)\n\nplt.plot(ts, vs); plt.xlabel('time (s)'); plt.ylabel('Vc (V)'); plt.show()" })
      ],
      quiz: [Q("A capacitor's impedance as frequency rises…", ["Rises", "Falls", "Stays the same"], 1, "Z = 1 ÷ (2πfC): higher f, lower Z. That's why capacitors pass high frequencies.")],
      challenge: "Extend your Python model to an RL circuit and compare with Falstad." },
    { id: "deg-m5", after: 12, title: "Limits", summary: "Write a circuit simulator in a dozen lines, shrink its time step, and watch the answer settle.",
      skills: ["Limits", "Step size and error", "A first simulator"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "All in Python, in your browser if you like." },
      steps: [
        S("Creep up on it", "<p>Work out sin(x) ÷ x for x = 1, 0.1 and 0.01, in radians. What is it heading for?</p>", "You can name the number it gets close to.", "You can't put in x = 0, but you can get as near as you like.", { lookup: ["limits introduction"] }),
        S("Prototype: shrink the step", "<p>Simulate a charging capacitor with steps of 0.5 s, 0.25 s and so on. Write down the answer each time.</p>", "Halving the step roughly halves the error.", "Compare with V × (1 − e^(−t ÷ RC)).", { why: "Every circuit simulator, game and weather forecast works in small steps like this." })
      ],
      quiz: [Q("You halve a simulation's step and the answer doesn't change. What does that tell you?", ["The step was already small enough", "The simulation is broken", "Nothing"], 0, "It has settled close to its limit.")],
      challenge: "Find the largest step that still gives an answer within 1%." },
    { id: "deg-m6", after: 12, title: "Differentiation", summary: "Work out a capacitor's current from nothing but the slope of its voltage, and check it against Ohm's law.",
      skills: ["Slope and rate of change", "i = C × dv/dt", "Noise in measurements"], parts: ["Tinkercad", "Optional: Uno, 100 µF capacitor, 10 kΩ resistor"],
      online: { mode: "online", parts: [], note: `Build it in ${F.tinkercad}. It works on a real Uno too.` },
      steps: [
        S("Read a slope", "<p>From two voltage readings and the time between them, work out volts per second.</p>", "An answer with the right units.", "Change ÷ time.", { why: "Speed, current and heating are all slopes of something else." }),
        S("Prototype: current from a slope", "<p>Log a charging capacitor's voltage and turn its slope into a current. Compare with the resistor's current.</p>", "The two agree within about 20%.", "The same current flows through both parts.")
      ],
      quiz: [Q("A capacitor's voltage is steady at 5 V. Its current is…", ["Zero", "Large", "5 A"], 0, "No slope, no current.")],
      challenge: "Try 10 ms between readings instead of 200 ms, and explain why it gets worse." },
    { id: "deg-m7", after: 12, title: "Integration", summary: "Build a coulomb counter: add up tiny slices of current to find how much charge has flowed.",
      skills: ["Area under a curve", "Trapezium rule", "Battery capacity"], parts: ["Tinkercad", "Optional: Uno, 470 µF capacitor, 10 kΩ and 22 Ω resistors, AAA battery"],
      online: { mode: "mixed", parts: [], note: `Check your counter in ${F.tinkercad}, then use it on a real battery.` },
      steps: [
        S("Slices", "<p>Sketch a current that falls from 5 mA to 0 over 10 seconds in a straight line. Find the charge from the area.</p>", "25 mC.", "It's a triangle."),
        S("Prototype: count the charge", "<p>Let a capacitor discharge through a resistor and add up the charge. You already know how much it should be.</p>", "Within 20% of C × V.", "Average each pair of readings, then multiply by the time between them.", { why: "The battery gauge in a phone counts charge in this way." })
      ],
      quiz: [Q("The area under a power against time graph is…", ["Energy", "Voltage", "Charge"], 0, "Watts × seconds = joules.")],
      challenge: "Measure the real capacity of a tired AAA battery." },
    { id: "deg-m8", after: 12, title: "Series", summary: "Make a chip work out a sine using only adding and multiplying, and race it against the built-in one.",
      skills: ["Power series", "Error bounds", "Timing code"], parts: ["Wokwi (Uno)"],
      online: { mode: "online", parts: [], note: `All in ${F.wokwi}.` },
      steps: [
        S("By hand first", "<p>Work out x − x³ ÷ 6 for x = 0.5 and compare it with sin(0.5).</p>", "They agree to about three figures.", "Radians, not degrees."),
        S("Prototype: your own sine", "<p>Write a function that adds up the series with any number of terms, and print it beside the real sine.</p>", "Each extra term makes the error much smaller.", "Get each term from the one before: multiply by −x² ÷ ((2n)(2n + 1)).", { why: "Chips can only add, subtract, multiply and divide. Everything else is built from those." })
      ],
      quiz: [Q("Where is a series around 0 most accurate?", ["Near 0", "Far from 0", "Everywhere the same"], 0, "The left-out terms have high powers of x, which are tiny when x is small.")],
      challenge: "Make it accurate for any angle by folding the angle first." },
    { id: "deg-m9", after: 12, title: "Several variables at once", summary: "Find which part's tolerance spoils your circuit most, by building 10,000 of them in Python.",
      skills: ["Partial derivatives", "Sensitivity", "Monte Carlo simulation"], parts: ["Python (online or on your computer)", "Optional: ten resistors and a multimeter"],
      online: { mode: "online", parts: [], note: "All in Python, in your browser if you like." },
      steps: [
        S("One at a time", "<p>In a divider, raise R2 by 1% and find the new output. Then do the same for R1 and for the supply.</p>", "Three percentages.", "Change one thing and keep the others still."),
        S("Prototype: 10,000 dividers", "<p>Give each part a random error inside its tolerance, work out the output, and repeat 10,000 times.</p>", "You can say which part causes most of the spread.", "Set the other tolerances to zero and see how much spread is left.", { why: "Factories do this before they build thousands of anything." })
      ],
      quiz: [Q("You want a more accurate circuit. Which part do you improve first?", ["The one that causes the biggest error", "The cheapest one", "All of them equally"], 0, "Improving a small contributor changes almost nothing.")],
      challenge: "Do the same for a 555 timer and find what limits its accuracy." },
    { id: "deg-m10", after: 12, title: "Double integration", summary: "Work out how much light really lands on a panel by adding up a grid of readings.",
      skills: ["Double integrals", "Grids and averages", "Light in lux and lumens"], parts: ["Python (online or on your computer)", "A phone with a light meter app"],
      online: { mode: "mixed", parts: [], note: "Python first, then your own desk and a phone." },
      steps: [
        S("Guess first", "<p>Work out the light if the whole panel were as bright as its middle.</p>", "A number you know is too high.", "The corners are dimmer than the middle."),
        S("Prototype: add up a grid", "<p>Take the brightness in the middle of each small square, multiply by its area and add.</p>", "The answer settles as the grid gets finer.", "Two loops, one inside the other.", { why: "Light, charge on a chip and current in a wire are all worked out this way." })
      ],
      quiz: [Q("Where in each square is the best place to take one reading?", ["The middle", "A corner", "The edge"], 0, "The middle is the most typical point.")],
      challenge: "Measure your own desk and find the best place for your lamp." },
    { id: "deg-m11", after: 12, title: "Fourier series", summary: "Make a square wave, then find and measure the sine waves hidden inside it.",
      skills: ["Fourier series", "Harmonics", "Pulse waves"], parts: ["Tinkercad", "Optional: Uno, one jumper wire"],
      online: { mode: "online", parts: [], note: `Build it in ${F.tinkercad}. It works on a real Uno too.` },
      steps: [
        S("Stack some sines", "<p>In Desmos, add sin(x), sin(3x) ÷ 3 and sin(5x) ÷ 5.</p>", "It starts to look like a square wave.", "Keep going with sin(7x) ÷ 7."),
        S("Prototype: measure each harmonic", "<p>Multiply a recorded wave by one sine at a time and average it.</p>", "The third harmonic is about a third of the first.", "Everything that isn't the harmonic you want cancels out.", { why: "Harmonics decide how instruments sound and why fast circuits cause radio interference." })
      ],
      quiz: [Q("Which harmonics does an even square wave (half on, half off) have?", ["All of them", "Only odd ones", "Only even ones"], 1, "The even ones cancel by symmetry.")],
      challenge: "Find the duty that removes the 5th harmonic." },
    { id: "deg-m12", after: 12, title: "Fourier transforms", summary: "Pull three notes out of a noisy recording with ten lines of Python.",
      skills: ["Fourier transform", "Resolution", "Aliasing"], parts: ["Python (online or on your computer)", "A phone with a spectrum analyser app"],
      online: { mode: "mixed", parts: [], note: "Python first, then real sounds on your phone." },
      steps: [
        S("How long to listen", "<p>Work out the finest detail you can see in half a second of sound.</p>", "2 Hz.", "1 ÷ the recording time."),
        S("Prototype: name that chord", "<p>Compare the sound with every frequency from 200 to 450 Hz and print the peaks.</p>", "Three notes you can name.", "Add up sound × cosine and sound × sine.", { why: "Music apps, radios and vibration sensors all do this." })
      ],
      quiz: [Q("You want finer detail between frequencies. What do you need?", ["A longer recording", "A louder sound", "A faster computer"], 0, "Detail = 1 ÷ recording time.")],
      challenge: "Write a guitar tuner." },
    { id: "deg-m13", after: 12, title: "Laplace transforms", summary: "Solve a circuit's start-up with fractions and a table, then check it in LTspice.",
      skills: ["Laplace transform", "Partial fractions", "Poles"], parts: ["Pen and paper", "LTspice"],
      online: { mode: "online", parts: [], note: "Paper and a free simulator." },
      steps: [
        S("Split a fraction", "<p>Write 6 ÷ (s(s + 2)) as A ÷ s + B ÷ (s + 2).</p>", "A = 3 and B = −3.", "Cover up one part of the bottom and put in the value that makes it zero."),
        S("Prototype: paper against computer", "<p>Find a formula for the capacitor's voltage in a series RLC circuit and compare it with LTspice.</p>", "They agree at every point you check.", "Treat the coil as sL and the capacitor as 1 ÷ (sC).", { why: "The same method designs filters, motor controllers and power supplies." })
      ],
      quiz: [Q("All of a circuit's poles are negative. What does it do?", ["Settles", "Grows for ever", "Nothing"], 0, "Each negative pole is a piece that dies away.")],
      challenge: "Solve it again with the capacitor already charged to 4 V." },
    { id: "deg-m14", after: 12, title: "Fitting a model to data", summary: "Calibrate an Arduino against a multimeter with the method that trains neural networks.",
      skills: ["Gradient descent", "Least squares", "Calibration"], parts: ["Python (online or on your computer)", "Tinkercad", "Optional: Uno, 10 kΩ potentiometer, multimeter"],
      online: { mode: "online", parts: [], note: `Python for the fit and ${F.tinkercad} for the readings.` },
      steps: [
        S("One step downhill", "<p>Take one point and a bad guess for the line. Work out which way to change it.</p>", "A new guess with a smaller error.", "The slope of the error tells you which way is up. Go the other way."),
        S("Prototype: teach the Arduino what a volt is", "<p>Collect nine readings, fit a line, and test it on a tenth.</p>", "The tenth point is right within about 0.02 V.", "Scale the reading to 0 to 1 first.", { why: "Every accurate instrument has been calibrated." })
      ],
      quiz: [Q("The error gets bigger at every step. What's wrong?", ["The step is too big", "The step is too small", "Too much data"], 0, "It jumps over the valley and lands higher up the other side.")],
      challenge: "Fit a curve to a sensor that isn't straight." },
    { id: "deg-m15", after: 12, title: "Vectors", summary: "Measure gravity as an arrow and turn it into a tilt angle with a dot product.",
      skills: ["Vectors", "Dot and cross products", "Accelerometers"], parts: ["Wokwi (Uno and MPU6050)", "Optional: Uno, MPU6050 module"],
      online: { mode: "online", parts: [], note: `Build it in ${F.wokwi}. It works on a real Uno too.` },
      steps: [
        S("Size of an arrow", "<p>Work out the size of (0.5, 0, 0.87).</p>", "Very close to 1.", "Square, add, take the root."),
        S("Prototype: tilt meter", "<p>Compare the reading with the one at switch-on, using a dot product.</p>", "The right angle, whichever way the sensor is mounted.", "Divide the dot product by both sizes, then take cos⁻¹.", { why: "Phones, drones and wearables all need to know which way is up." })
      ],
      quiz: [Q("Two arrows are at right angles. What's their dot product?", ["0", "1", "−1"], 0, "cos 90° = 0.")],
      challenge: "Ignore readings taken while it's being shaken." },
    { id: "deg-m16", after: 12, title: "Linear algebra", summary: "Write a five-node circuit as one matrix, solve it yourself and check it three ways.",
      skills: ["Matrices", "Gaussian elimination", "Nodal analysis"], parts: ["Python (online or on your computer)", "LTspice", "Optional: ten 1 kΩ resistors, 9 V battery, multimeter"],
      online: { mode: "online", parts: [], note: "Python and a free simulator. The real ladder is optional." },
      steps: [
        S("Two unknowns by elimination", "<p>Solve 3x + y = 11 and x + 2y = 7 by removing x from the second line.</p>", "x = 3 and y = 2.", "Subtract a third of the first line from the second."),
        S("Prototype: five unknowns at once", "<p>Fill in the 5 × 5 matrix for a ladder of ten resistors and let Python solve it.</p>", "Five voltages that match LTspice.", "The diagonal is everything touching that node.", { why: "This is how SPICE solves circuits with thousands of nodes." })
      ],
      quiz: [Q("A matrix has a determinant of 0. What does that mean for the circuit?", ["No single answer: something is probably unconnected", "All voltages are 0", "It's a perfect circuit"], 0, "A floating node could sit at any voltage.")],
      challenge: "Add a second battery to the ladder." }
  ]);

  /* ================= CIRCUIT THEORY ================= */
  addDegreeTrack("🔁 Circuit theory", "The tools engineers use to analyse any circuit, from Kirchhoff to filters.", [
    { id: "deg-c1", after: 4, title: "Kirchhoff and nodal analysis", summary: "Solve circuits too complex for series and parallel rules, then check your answers in a simulator.",
      skills: ["Kirchhoff's current and voltage laws", "Nodal analysis", "Simultaneous equations"], parts: ["Paper", "Falstad"],
      online: { mode: "online", parts: [], note: `Solve on paper and check in ${F.falstad}.` },
      steps: [
        S("Kirchhoff's current law", "<p>Current into a junction equals current out. Build a circuit in Falstad with one source and three resistors branching, and check KCL at each junction.</p>", "Currents add up at every junction.", "Hover over wires in Falstad to see current.", { lookup: ["Kirchhoff current law"], why: "KCL and KVL are the foundation of every circuit analysis method." }),
        S("Nodal analysis", "<p>Learn nodal analysis. Pick a circuit with two unknown node voltages and write one KCL equation per node.</p>", "Two equations with two unknowns.", "Label every node, choose ground, then write 'currents leaving this node add to zero'.", { lookup: ["nodal analysis step by step"] }),
        S("Prototype: solve and verify", "<p>Solve your equations by hand (or with an online equation solver), then build the circuit in Falstad and compare every node voltage.</p>", "Hand answers match the simulation.", "If one node is off, recheck the sign of each current in that node's equation.")
      ],
      quiz: [Q("Three currents enter a node: 2 mA, 3 mA, and one leaves. The leaving current is…", ["1 mA", "5 mA", "6 mA"], 1, "In = out: 2 + 3 = 5 mA.")],
      challenge: "Solve a Wheatstone bridge with an unknown resistor, and explain why it's used in sensors." },
    { id: "deg-c2", after: 5, title: "Thevenin and Norton", summary: "Replace any messy circuit with one source and one resistor. Prove it on a breadboard or in a simulator.",
      skills: ["Thevenin equivalents", "Norton equivalents", "Loading effects"], parts: ["Falstad or Tinkercad", "Optional: resistors, multimeter"],
      online: { mode: "online", parts: [], note: `${F.tinkercad} has a multimeter for open-circuit voltage and short-circuit current. ${F.falstad} works too.` },
      steps: [
        S("Measure the circuit's 'output'", "<p>Build a voltage divider with a load. Measure the open-circuit voltage (load removed) and short-circuit current.</p>", "Two measurements written down.", "Open circuit: nothing connected. Short circuit: an ammeter straight across the output.", { lookup: ["Thevenin theorem explained"] }),
        S("Build the equivalent", "<p>Vth = open-circuit voltage. Rth = Vth ÷ short-circuit current. Build a single source with Rth in series, and compare it with the original circuit under three different loads.</p>", "Both circuits give the same load voltages.", "That's the magic: from outside, they're indistinguishable.", { why: "This explains why sensor readings sag when you connect a load, and why outputs need low resistance." }),
        S("Prototype: explain a real sag", "<p>Connect your LDR voltage divider (from Step 5) to a low-resistance load and watch the reading drop. Use Thevenin to predict by how much.</p>", "Your prediction matches the measurement.", "The divider's Thevenin resistance is R1 and R2 in parallel.")
      ],
      quiz: [Q("A divider of two 10 kΩ resistors from 10 V has Rth = …", ["20 kΩ", "10 kΩ", "5 kΩ"], 2, "Rth = R1 ∥ R2 = 5 kΩ, and Vth = 5 V.")],
      challenge: "Find the Norton equivalent of the same circuit and show it gives identical results." },
    { id: "deg-c3", after: 8, title: "AC, reactance and filters", summary: "Build low-pass and high-pass filters, find their cut-off frequency, and turn PWM into a smooth voltage.",
      skills: ["Reactance", "RC filters", "Cut-off frequency", "Bode plots"], parts: ["Falstad", "Optional: ESP32, 10 kΩ, 10 µF"],
      online: { mode: "mixed", parts: [4], note: `Filters and frequency sweeps in ${F.falstad}. Step 4 uses your ESP32 (or Wokwi to write the code).` },
      steps: [
        S("Low-pass filter", "<p>Build an RC low-pass in Falstad: resistor in series, capacitor to ground. Feed it sine waves of different frequencies.</p>", "Low frequencies pass, high ones shrink.", "The capacitor's impedance falls with frequency, shorting high frequencies to ground.", { lookup: ["RC low pass filter explained"], why: "Filters remove noise, separate bass and treble, and smooth PWM into analog voltages." }),
        S("Cut-off frequency", "<p>Calculate fc = 1 ÷ (2πRC). Check that the output is about 70.7% (−3 dB) of the input at fc.</p>", "Calculation and simulation agree.", "−3 dB is the standard definition of 'cut-off'.", { quiz: Q("At the cut-off frequency, output voltage is about…", ["50%", "70.7%", "100%"], 1, "That's −3 dB.") }),
        S("Bode plot", "<p>Record the output at 10 frequencies and plot gain (dB) against frequency (log scale) in a spreadsheet.</p>", "A flat line that bends down at fc.", "Above fc, a first-order filter falls 20 dB per decade (×10 frequency)."),
        S("Prototype: PWM to analog", "<p>Filter an ESP32 PWM output with an RC low-pass and measure the smooth DC voltage as you change the duty cycle.</p>", "Smooth voltage proportional to duty cycle.", "Choose fc well below the PWM frequency, but not so low that changes are sluggish.")
      ],
      quiz: [Q("Swap R and C in a low-pass and you get…", ["A high-pass filter", "No filter", "An amplifier"], 0, "Now the capacitor blocks low frequencies.")],
      challenge: "Design a band-pass filter for 1 kHz from a high-pass and a low-pass, and show it in a Bode plot." },
    { id: "deg-c4", after: 12, title: "Transients and resonance", summary: "See what happens the instant a circuit switches, and build an LC circuit that rings at its own frequency.",
      skills: ["RL and RC transients", "LC resonance", "Q factor", "SPICE simulation"], parts: ["LTspice (free)", "Falstad"],
      online: { mode: "online", parts: [], note: `${F.ltspice} on your computer, plus ${F.falstad}.` },
      steps: [
        S("Install and learn LTspice", "<p>Install LTspice and simulate a simple RC circuit with a step input (.tran analysis).</p>", "A plot of the capacitor voltage after the step.", "LTspice is what professionals use. Follow a beginner video for the first circuit.", { lookup: ["LTspice beginner tutorial transient analysis"], why: "SPICE simulation is a core professional skill used in every electronics company." }),
        S("RL transient", "<p>Replace the capacitor with an inductor. Plot the current when switched on and off.</p>", "Current rises gradually, and a voltage spike appears at switch-off.", "That spike is why motors need flyback diodes (Step 3)."),
        S("Prototype: LC resonance", "<p>Simulate an LC circuit and an RLC band-pass filter with an AC sweep (.ac). Find the resonant frequency and compare with f = 1 ÷ (2π√LC).</p>", "Peak at the calculated frequency.", "Higher resistance makes the peak wider and lower (lower Q).", { quiz: Q("Doubling the capacitance makes the resonant frequency…", ["Double", "Fall by about 30% (÷√2)", "Halve"], 1, "f ∝ 1/√C.") })
      ],
      quiz: [Q("What is resonance used for?", ["Tuning radios to one station", "Making circuits hotter", "Nothing"], 0, "An LC circuit picks out one frequency.")],
      challenge: "Simulate your metal detector coil's oscillator (from the side quest) and predict how adding a coin changes its frequency." },
    { id: "deg-c5", after: 12, title: "SPICE simulation", summary: "Make a computer solve four circuits you've already solved by hand, and learn to tell when it's wrong.",
      skills: ["Netlists", "Operating point, DC, AC and transient analysis", "Checking a simulation"], parts: ["LTspice (free)"],
      online: { mode: "online", parts: [], note: `All in ${F.ltspice}.` },
      steps: [
        S("Your first netlist", "<p>Write the two-battery circuit from Circuit theory 1 as text, one line for each part, and find its node voltage with .op.</p>", "LTspice's node voltage matches your sum.", "Node 0 is always ground. The first letter of each line says what the part is.", { lookup: ["LTspice netlist syntax"], why: "Every SPICE schematic is turned into a netlist before it's solved. Reading one tells you what's really being simulated." }),
        S("Pick the right analysis", "<p>Sweep a filter's frequency with .ac, sweep a diode's voltage with .dc, and watch a capacitor charge with .tran.</p>", "Three plots, each checked against one number you worked out first.", "Ask what's on the bottom axis: frequency, a source's voltage, or time.", { quiz: Q("In SPICE, 10M means…", ["Ten million", "Ten thousandths", "It's an error"], 1, "M is milli, whatever the capitals. Ten million is 10MEG.") }),
        S("Prototype: break it on purpose", "<p>Change one value by a factor of 1,000 and see how confidently wrong the answer looks.</p>", "You can say which check would have caught it.", "Estimate before you run.")
      ],
      quiz: [Q("Which analysis can show an amplifier clipping?", [".ac", ".tran", ".op"], 1, ".ac uses the small-signal circuit, which can't clip.")],
      challenge: "Simulate a circuit you've really built, and explain every difference between the simulation and your measurements." }
  ]);

  /* ================= ANALOGUE ================= */
  addDegreeTrack("📈 Analogue electronics", "Diodes, transistors and op-amps: the building blocks of amplifiers, sensors and power supplies.", [
    { id: "deg-a1", after: 4, title: "Diodes and rectifiers", summary: "Turn AC into DC with diodes and smoothing capacitors, the first stage of every mains power supply.",
      skills: ["Diode behaviour", "Half- and full-wave rectifiers", "Smoothing and ripple"], parts: ["Falstad", "Optional: 1N4001 diodes, capacitors, low-voltage AC adaptor"],
      online: { mode: "online", parts: [], note: `All in ${F.falstad}. Never experiment with mains: low-voltage AC adaptors only.` },
      steps: [
        S("One-way valve", "<p>In Falstad, put a diode in series with a resistor and an AC source. Watch which half of the wave gets through.</p>", "Only one half of each cycle appears.", "A diode conducts when its anode is about 0.7 V above its cathode.", { lookup: ["how a diode works", "half wave rectifier"] }),
        S("Full-wave bridge", "<p>Build a four-diode bridge rectifier. Compare its output with the half-wave version.</p>", "Both halves of the wave come out positive.", "Trace current through two diodes for each half of the cycle.", { why: "Every mains-powered device starts with this circuit." }),
        S("Prototype: smoothing", "<p>Add capacitors of different sizes across the output and measure the ripple (wobble) with Falstad's scope under a load.</p>", "Bigger capacitor = less ripple.", "Ripple ≈ I ÷ (f × C) for a full-wave rectifier, where f is twice the mains frequency.", { quiz: Q("Doubling the smoothing capacitor makes ripple…", ["Double", "Halve", "Unchanged"], 1, "Ripple is inversely proportional to C.") })
      ],
      quiz: [Q("A silicon diode drops about…", ["0.07 V", "0.7 V", "7 V"], 1, "About 0.6–0.7 V when conducting.")],
      challenge: "Design a 5 V supply from a 9 V AC adaptor: rectifier, smoothing and a linear regulator. Simulate it under a 200 mA load." },
    { id: "deg-a2", after: 8, title: "Transistor amplifiers", summary: "Make a single transistor amplify a small signal, and set it up (bias it) so it doesn't distort.",
      skills: ["Common-emitter amplifier", "Biasing", "Gain and distortion"], parts: ["Falstad or LTspice", "Optional: BC547, resistors, capacitors, electret mic"],
      online: { mode: "mixed", parts: [4], note: `Design and test in ${F.falstad} or ${F.ltspice}. Step 4 builds it for real.` },
      steps: [
        S("Switch vs amplifier", "<p>You've used transistors as switches. Look up the difference between a switch (fully on or off) and an amplifier (in between).</p>", "One sentence on each.", "An amplifier works in the 'active' region, where a small base current controls a proportionally bigger collector current.", { lookup: ["transistor amplifier vs switch", "BJT active region"] }),
        S("Biasing", "<p>Build a common-emitter amplifier with a voltage-divider bias in Falstad. Set the collector at about half the supply with no signal.</p>", "Collector at roughly half supply.", "Half supply gives the most room for the signal to swing up and down.", { why: "Without correct bias, an amplifier clips and distorts." }),
        S("Gain", "<p>Feed in a small sine wave and measure the output. Compare with the gain estimate Rc ÷ Re.</p>", "Measured gain close to the estimate.", "Increase the input until the output flattens at the top or bottom. That's clipping.", { quiz: Q("Rc = 4.7 kΩ, Re = 470 Ω. Approximate gain?", ["1", "10", "100"], 1, "4700 ÷ 470 = 10.") }),
        S("Prototype: microphone preamp", "<p>Build it with an electret mic and listen through headphones (via a capacitor), or read it with your ESP32's ADC.</p>", "Your voice comes through louder.", "Electret mics need a resistor (about 2.2 kΩ) from the supply to power them.")
      ],
      quiz: [Q("Clipping happens when…", ["The output tries to swing beyond the supply rails", "The input is too small", "The transistor is cold"], 0, "It can't go above the supply or below ground.")],
      challenge: "Add a second stage to get a gain of 100, and show where clipping starts." },
    { id: "deg-a3", after: 12, title: "Op-amps", summary: "Op-amps make precise amplifiers, comparators and filters with just a few resistors. Build a light-activated switch and a preamp.",
      skills: ["Inverting and non-inverting amplifiers", "Comparators", "Virtual ground"], parts: ["Falstad", "Optional: LM358 or MCP6002, resistors, LDR"],
      online: { mode: "mixed", parts: [4], note: `${F.falstad} has ideal op-amps. Step 4 builds a real one.` },
      steps: [
        S("The golden rules", "<p>Learn the two op-amp golden rules (with negative feedback).</p>", "You can state both rules.", "1) The inputs draw no current. 2) The output does whatever it takes to make the two inputs equal.", { lookup: ["op amp golden rules"], why: "With these two rules you can analyse almost any op-amp circuit in your head." }),
        S("Non-inverting amplifier", "<p>Build one in Falstad with a gain of 11.</p>", "Output is 11 × input.", "Gain = 1 + Rf ÷ Rg.", { quiz: Q("Rf = 100 kΩ, Rg = 10 kΩ, non-inverting. Gain?", ["10", "11", "0.1"], 1, "1 + 100/10 = 11.") }),
        S("Comparator", "<p>Remove feedback and compare an LDR divider against a reference voltage set by a pot.</p>", "Output snaps fully high or low as the light crosses the threshold.", "Add a little positive feedback (hysteresis) to stop chattering."),
        S("Prototype: real op-amp", "<p>Build the comparator for real with an LM358 or MCP6002, lighting an LED in the dark.</p>", "A clean dark-activated LED with no flicker.", "Real op-amps can't always swing right to the supply rails. Look up 'rail-to-rail'.")
      ],
      quiz: [Q("In an inverting amplifier with gain −10, a +0.2 V input gives…", ["+2 V", "−2 V", "−0.2 V"], 1, "Gain −10 × 0.2 V = −2 V (needs a negative supply or offset).")],
      challenge: "Design a microphone preamp with an op-amp running from a single 3.3 V supply (hint: virtual ground)." },
    { id: "deg-a4", after: 15, title: "Oscillators and active filters", summary: "Make circuits that create their own sine waves, and sharper filters with op-amps.",
      skills: ["Feedback oscillators", "Sallen-Key filters", "Filter order"], parts: ["LTspice or Falstad", "Optional: op-amp, resistors, capacitors"],
      online: { mode: "mixed", parts: [3], note: `Design in ${F.ltspice} or ${F.falstad}; Step 3 can be built for real.` },
      steps: [
        S("How oscillators work", "<p>Look up the Barkhausen criterion: an oscillator is an amplifier whose output feeds back to its input with the right gain and phase.</p>", "You can explain it in two sentences.", "Too little gain: it dies away. Too much: it clips into a square wave.", { lookup: ["Barkhausen criterion", "Wien bridge oscillator"] }),
        S("Wien bridge oscillator", "<p>Simulate a Wien bridge oscillator for 1 kHz.</p>", "A steady sine wave near 1 kHz.", "f = 1 ÷ (2πRC). Gain must be slightly above 3."),
        S("Prototype: sharper filter", "<p>Design a second-order Sallen-Key low-pass at 1 kHz and compare its Bode plot with your first-order RC filter from Circuit theory 3.</p>", "It falls twice as steeply (40 dB per decade).", "Use an online Sallen-Key calculator, then check it in simulation.", { quiz: Q("A second-order filter falls at…", ["20 dB/decade", "40 dB/decade", "6 dB/decade"], 1, "Each order adds 20 dB per decade.") })
      ],
      quiz: [Q("An oscillator's output is a clipped square wave instead of a sine. The loop gain is…", ["Too low", "Too high", "Perfect"], 1, "Reduce the gain slightly.")],
      challenge: "Feed your oscillator through your filter and show the improvement in waveform shape." }
  ]);

  /* ================= DIGITAL ================= */
  addDegreeTrack("🔢 Digital electronics", "From logic gates to flip-flops, state machines and programming real FPGA hardware.", [
    { id: "deg-d1", after: 4, title: "Logic gates and Boolean algebra", summary: "Design logic circuits online, simplify them with Boolean algebra, and build an adder.",
      skills: ["Boolean algebra", "Truth tables", "Karnaugh maps", "Half and full adders"], parts: ["CircuitVerse (online)"],
      online: { mode: "online", parts: [], note: `All in ${F.circuitverse}, a free online logic simulator.` },
      steps: [
        S("Gates online", "<p>In CircuitVerse, build AND, OR, NOT, NAND and XOR with switches and LEDs. Write each truth table.</p>", "Five tables matching the simulator.", "You built these from switches in the Logic gates side quest. Same logic.", { lookup: ["logic gates truth tables"] }),
        S("Boolean algebra", "<p>Learn De Morgan's laws. Prove that NAND alone can make NOT, AND and OR.</p>", "Three circuits made only of NAND gates.", "NOT A = A NAND A.", { why: "NAND is 'universal': whole computers can be made from it.", lookup: ["De Morgan's laws", "NAND universal gate"] }),
        S("Prototype: a 4-bit adder", "<p>Build a half adder, then a full adder, then chain four into a 4-bit adder in CircuitVerse.</p>", "5 + 6 shows 11 in binary (1011).", "A full adder has three inputs: A, B and carry-in.", { quiz: Q("1 + 1 in a half adder gives…", ["Sum 1, carry 0", "Sum 0, carry 1", "Sum 1, carry 1"], 1, "Binary 1 + 1 = 10.") })
      ],
      quiz: [Q("NOT (A AND B) equals…", ["(NOT A) AND (NOT B)", "(NOT A) OR (NOT B)", "A OR B"], 1, "That's De Morgan's law.")],
      challenge: "Build a 7-segment decoder that shows 0–9 from a 4-bit input." },
    { id: "deg-d2", after: 8, title: "Flip-flops, counters and memory", summary: "Circuits that remember: latches, flip-flops and counters, the basis of all digital memory.",
      skills: ["SR latches", "D flip-flops", "Counters", "Clocks"], parts: ["CircuitVerse", "Optional: 74HC74 and 74HC393 chips, LEDs"],
      online: { mode: "mixed", parts: [4], note: `Design in ${F.circuitverse}. Step 4 optionally builds a real counter on a breadboard.` },
      steps: [
        S("A circuit that remembers", "<p>Build an SR latch from two NOR (or NAND) gates. Set it, reset it, and notice it remembers in between.</p>", "The output stays put after you release Set.", "The feedback loop is what holds the value.", { lookup: ["SR latch NOR gates"], why: "This is how every bit of memory works, from registers to RAM." }),
        S("D flip-flop", "<p>Use a D flip-flop with a clock. Show that the output only changes on the clock edge.</p>", "Output follows D only at each clock tick.", "Clock edges keep all parts of a digital system in step."),
        S("Counter", "<p>Chain flip-flops into a 4-bit binary counter. Watch it count from 0 to 15.</p>", "It counts up in binary.", "Each flip-flop toggles at half the rate of the one before.", { quiz: Q("A 4-bit counter counts up to…", ["4", "15", "16"], 1, "0 to 15: 16 states.") }),
        S("Prototype: real counter", "<p>Optional: build a counter with a 74HC393 and LEDs, clocked by your 555 from Step 3.</p>", "LEDs count in binary.", "Add 100 nF decoupling to each chip.")
      ],
      quiz: [Q("What does a clock do in a digital circuit?", ["Tells the time", "Keeps all changes happening in step", "Provides power"], 1, "Everything updates on the clock edge.")],
      challenge: "Make a counter that counts 0–9 then resets (a decade counter)." },
    { id: "deg-d3", after: 12, title: "State machines in hardware", summary: "Design a traffic-light controller as a hardware state machine, and compare it with the software state machines you've written.",
      skills: ["State diagrams", "State tables", "Hardware FSMs"], parts: ["CircuitVerse"],
      online: { mode: "online", parts: [], note: `Build it in ${F.circuitverse}.` },
      steps: [
        S("Draw the state diagram", "<p>Draw a traffic light: RED → RED+AMBER → GREEN → AMBER → RED, with a pedestrian button.</p>", "A complete diagram with every transition labelled.", "You've done this for the repulsor (Step 16). Same thinking.", { why: "Hardware state machines are inside every chip: USB controllers, CPUs, displays." }),
        S("State table and encoding", "<p>Give each state a binary code, then write a table: current state + inputs → next state + outputs.</p>", "A full table.", "Four states need 2 bits.", { lookup: ["finite state machine state table design"] }),
        S("Prototype: build it", "<p>Build it with flip-flops and gates in CircuitVerse, clocked slowly.</p>", "Lights cycle correctly, and the button works.", "Build the next-state logic from your table, one bit at a time.")
      ],
      quiz: [Q("How many flip-flops do 5 states need?", ["2", "3", "5"], 1, "2 bits give 4 states, 3 give 8.")],
      challenge: "Add a night mode where it just flashes amber." },
    { id: "deg-d5", after: 12, title: "Signed numbers", summary: "Type a number and see its two's complement bits on eight LEDs, and what happens when it doesn't fit.",
      skills: ["Two's complement", "Overflow", "Number ranges"], parts: ["Wokwi (Uno)", "Optional: Uno, 8 LEDs, 8 resistors"],
      online: { mode: "online", parts: [], note: `Do it in ${F.wokwi}.` },
      steps: [
        S("By hand first", "<p>Write 20 in 8 bits. Flip every bit and add 1.</p>", "1110 1100, which is −20.", "Check it: add 20 and the 8 bits should all be 0."),
        S("Prototype: eight LEDs", "<p>Show a signed byte on LEDs and print how it reads as signed and as unsigned.</p>", "−5 and 251 light the same LEDs.", "Bit 0 is the lowest pin.", { why: "Sensors send negative numbers this way." })
      ],
      quiz: [Q("What's 1000 0000 as a signed byte?", ["−128", "−0", "128"], 0, "Only the −128 place is set.")],
      challenge: "Write down the bits for −77, then check." },
    { id: "deg-d6", after: 12, title: "Inside a real gate", summary: "Sweep a gate's input from 0 to 5 V and find where a 0 becomes a 1.",
      skills: ["Logic levels", "Noise margins", "CMOS"], parts: ["Tinkercad", "Optional: Uno, 74HC04, resistor, capacitor"],
      online: { mode: "online", parts: [], note: `Do it in ${F.tinkercad}.` },
      steps: [
        S("Read the datasheet", "<p>Find V<sub>IH</sub> and V<sub>IL</sub> for a 74HC04 on a 5 V supply.</p>", "About 3.5 V and 1.5 V.", "They're 0.7 and 0.3 times the supply."),
        S("Prototype: draw the cliff", "<p>Raise the input slowly and record the output at every step.</p>", "A flat top, a steep drop and a flat bottom.", "Smooth a PWM pin with a resistor and a capacitor.", { why: "It shows why digital circuits shrug off noise." })
      ],
      quiz: [Q("An input sits at 2.5 V on a 5 V 74HC chip. What's the output?", ["High", "Low", "Nobody promises"], 2, "It's between the two levels that the datasheet guarantees.")],
      challenge: "Compare a 74HC04 with a 74HC14." },
    { id: "deg-d7", after: 12, title: "Counters at work", summary: "Build a reaction timer from a divider, a counter and a capture register.",
      skills: ["Prescalers", "Hardware timers", "Input capture"], parts: ["CircuitVerse", "Wokwi (Uno)", "Optional: Uno, button"],
      online: { mode: "online", parts: [], note: `Do it in ${F.wokwi}.` },
      steps: [
        S("Choose the divider", "<p>A 16-bit counter must last a second on a 16 MHz clock. What do you divide by?</p>", "256.", "It must give fewer than 65,536 ticks a second."),
        S("Prototype: how fast are you?", "<p>Turn on a light after a random wait and time the button press in hardware.</p>", "Five times in milliseconds, and an average.", "Reset the counter as the light comes on.", { why: "The same hardware times motors, radar echoes and engines." })
      ],
      quiz: [Q("What does a capture register do?", ["Stores the count at the instant a pin changes", "Counts faster", "Stops the program"], 0, "The program can read it later without losing accuracy.")],
      challenge: "Make it a two-player game." },
    { id: "deg-d8", after: 12, title: "A processor of your own", summary: "Build an 8-bit processor in Logisim Evolution and make it multiply 3 by 4.",
      skills: ["Datapath and control", "Machine code", "Tracing"], parts: ["Logisim Evolution (free, on a computer)", "Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Do it in Logisim Evolution, free." },
      steps: [
        S("Write some machine code", "<p>Write the three-digit hex words that load 7 and show it.</p>", "507, e00, f00.", "5 is LDI, E is OUT and F is HLT."),
        S("Prototype: build it block by block", "<p>Build the program counter, then the memories, the sums, and last the jumps. Test each part.</p>", "The display shows 0C.", "Compare it with the Python model and find the first tick that differs.", { why: "Every phone, car and washing machine runs on this idea." })
      ],
      quiz: [Q("STA stores A in memory. Is A's load signal on?", ["Yes", "No"], 1, "A doesn't change, so its enable stays at 0.")],
      challenge: "Add a “jump if carry” instruction." },
    { id: "deg-d9", after: 12, title: "Talking to the chip directly", summary: "Wait for a button in three machine instructions, and count the cycles you save.",
      skills: ["Assembly", "Registers and masks", "Counting cycles"], parts: ["Wokwi (Uno)", "Optional: Uno, button"],
      online: { mode: "online", parts: [], note: `Do it in ${F.wokwi}.` },
      steps: [
        S("One bit at a time", "<p>Turn on pin 13 with PORTB and a mask, without digitalWrite().</p>", "The LED is on and the other pins haven't changed.", "Pin 13 is bit 5 of port B."),
        S("Prototype: three instructions", "<p>Write the waiting loop in assembly, and time a pin read with Timer 1.</p>", "5 cycles against about 40.", "Measure an empty piece of code first and subtract it.", { why: "It shows what the chip does under all the layers of code." })
      ],
      quiz: [Q("How long is one cycle at 16 MHz?", ["62.5 ns", "16 ns", "1 µs"], 0, "1 ÷ 16 MHz.")],
      challenge: "Write a delay of exactly 1 µs." },
    { id: "deg-d4", after: 17, title: "FPGAs and Verilog", summary: "Describe hardware in code (Verilog), simulate it online, then run it on a real FPGA board for about £15.",
      skills: ["Verilog basics", "Testbenches", "FPGA toolchains"], parts: ["EDA Playground (online)", "Optional: Tang Nano 9K FPGA board (~£15)"],
      cost: "£0 online, ~£15 real",
      online: { mode: "mixed", parts: [4], note: `Write and simulate Verilog in ${F.edaplay}. Step 4 runs it on a real FPGA.` },
      steps: [
        S("What is an FPGA?", "<p>Look up how an FPGA differs from a microcontroller.</p>", "One sentence explaining the difference.", "A microcontroller runs instructions one after another. An FPGA becomes the circuit you describe, with everything happening at once.", { lookup: ["FPGA vs microcontroller", "what is Verilog"] }),
        S("First Verilog module", "<p>In EDA Playground, write a module that divides a fast clock down to toggle an LED.</p>", "It compiles.", "A counter register that increments every clock, and an LED that follows its top bit.", { code: "module blink(input clk, output led);\n  reg [23:0] count = 0;\n  always @(posedge clk) begin\n    // TODO: add 1 to count\n  end\n  // TODO: connect led to the top bit of count\nendmodule" }),
        S("Testbench", "<p>Write a testbench that generates a clock and view the waveform (tick 'Open EPWave').</p>", "The LED signal toggles in the waveform.", "Use a small counter in simulation, or you'll wait a long time for it to toggle."),
        S("Prototype: real FPGA", "<p>Install the Gowin tools (for the Tang Nano), map clk and led to the board's pins, and program it.</p>", "Your LED blinks, made from hardware you described.", "The board's documentation lists the pin names for the clock and LEDs.")
      ],
      quiz: [Q("In an FPGA, two always blocks run…", ["One after the other", "At the same time, in parallel", "Only when called"], 1, "They're separate pieces of hardware.")],
      challenge: "Recreate your traffic-light state machine in Verilog and run it on the FPGA." }
  ]);
})();
