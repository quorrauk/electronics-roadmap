// Degree path, part B: Signals & control, Power & RF, Embedded pro, PCB pro, Professional + capstone.
(function () {
  const F = SIMLINKS;
  const Q = (q, options, answer, why) => ({ q, options, answer, why });
  const S = (t, d, check, hint, extra) => Object.assign({ t, do: d, check, hint }, extra || {});

  /* ================= SIGNALS & CONTROL ================= */
  addDegreeTrack("🎛️ Signals and control", "Sampling, frequency, filtering in code, and feedback control: how sensors and motors are tamed.", [
    { id: "deg-s1", after: 8, title: "Sampling and aliasing", summary: "Why you must sample fast enough, and what goes wrong when you don't. See aliasing with your own ESP32 code.",
      skills: ["Sampling rate", "Nyquist theorem", "Aliasing", "ADC resolution"], parts: ["Desmos or Python", "Wokwi or ESP32 + pot"],
      online: { mode: "online", parts: [], note: `Graph it in ${F.desmos} or Python and sample in ${F.wokwi}.` },
      steps: [
        S("Sampling a wave", "<p>In Desmos, plot a 5 Hz sine, then add dots only at sample times (every 1/50 s, then every 1/8 s).</p>", "With slow sampling, the dots trace a different, slower wave.", "That fake wave is an alias.", { lookup: ["Nyquist sampling theorem", "aliasing explained wagon wheel"], why: "Every ADC reading you take is a sample. Too slow and your data lies." }),
        S("The Nyquist rule", "<p>Learn the rule: sample at more than twice the highest frequency present.</p>", "You can state it.", "Audio CDs use 44.1 kHz to capture up to about 20 kHz.", { quiz: Q("To capture a 1 kHz tone you must sample faster than…", ["500 Hz", "1 kHz", "2 kHz"], 2, "More than twice the frequency.") }),
        S("ADC resolution", "<p>The ESP32 ADC is 12-bit. Work out how many steps that gives and the voltage per step at 3.3 V.</p>", "4096 steps, about 0.8 mV each.", "2¹² = 4096."),
        S("Prototype: sample on purpose", "<p>Write code that reads analogRead at a fixed rate using micros() timing (not delay), and prints the values for the Serial Plotter.</p>", "A steady plot at exactly your chosen rate.", "Store the next sample time, and only read when micros() passes it.", { code: "const unsigned long PERIOD_US = 10000; // 100 samples per second\nunsigned long next = 0;\n\nvoid loop() {\n  if (micros() >= next) {\n    // TODO: schedule the next sample time\n    // TODO: read the ADC and print it\n  }\n}" })
      ],
      quiz: [Q("Why add a low-pass filter before an ADC?", ["To remove frequencies above half the sample rate, preventing aliasing", "To make it faster", "To add gain"], 0, "That's called an anti-aliasing filter.")],
      challenge: "Sample a 50 Hz signal at 60 Hz in Python and predict, then check, the alias frequency." },
    { id: "deg-s2", after: 12, title: "Frequency and the FFT", summary: "Break any signal into its frequencies with the FFT, then build a sound-reactive spectrum display.",
      skills: ["Fourier series", "FFT", "Frequency bins", "Windowing"], parts: ["Python (numpy)", "Optional: ESP32 + mic + LEDs"],
      online: { mode: "mixed", parts: [4], note: "Steps 1–3 in Python on your computer. Step 4 needs a real mic (the XIAO ESP32-S3 Sense has one built in)." },
      steps: [
        S("Waves add up", "<p>Look up how a square wave is made of sine waves (a Fourier series). Recreate it in Desmos by adding sin(x) + sin(3x)/3 + sin(5x)/5…</p>", "A wave that looks more square with each term.", "Only odd harmonics.", { lookup: ["Fourier series square wave", "3Blue1Brown Fourier transform"], why: "Thinking in frequencies explains filters, audio, radio and noise." }),
        S("FFT in Python", "<p>Make a signal of 50 Hz + 120 Hz in numpy, run np.fft.rfft, and plot the magnitudes.</p>", "Two peaks at 50 and 120 Hz.", "Frequency of each bin = index × sample rate ÷ number of samples.", { code: "import numpy as np, matplotlib.pyplot as plt\nfs, N = 1000, 1000\nt = np.arange(N) / fs\nx = np.sin(2*np.pi*50*t) + 0.5*np.sin(2*np.pi*120*t)\nX = np.abs(np.fft.rfft(x))\nf = None  # TODO: frequency for each bin (look up np.fft.rfftfreq)\nplt.plot(f, X); plt.show()" }),
        S("Add noise", "<p>Add random noise and see that the peaks still stand out.</p>", "Clear peaks above a noisy floor.", "This is how engineers find hidden signals."),
        S("Prototype: spectrum display", "<p>Use the arduinoFFT library with your mic to light LEDs for bass, mid and treble.</p>", "LEDs respond to different sounds.", "Sample rate and N set the resolution. Start with N = 128.")
      ],
      quiz: [Q("A 1000-sample FFT at 1000 Hz has bins every…", ["1 Hz", "10 Hz", "0.1 Hz"], 0, "1000 ÷ 1000 = 1 Hz.")],
      challenge: "Build a guitar tuner that shows the strongest frequency on your OLED." },
    { id: "deg-s3", after: 12, title: "Digital filters in code", summary: "Clean up noisy sensor readings in software with moving-average and IIR filters.",
      skills: ["Moving average", "IIR (exponential) filters", "Filter trade-offs"], parts: ["Wokwi or ESP32 + any analogue sensor"],
      online: { mode: "online", parts: [], note: `All in ${F.wokwi} with a pot (wiggle it to make 'noise').` },
      steps: [
        S("Moving average", "<p>Keep the last 8 readings in a circular buffer and output their average.</p>", "A smoother line in Serial Plotter.", "Keep a running total: add the new value, subtract the oldest.", { lookup: ["moving average filter arduino circular buffer"], why: "Raw sensor data is noisy. Every real product filters it." }),
        S("Exponential filter", "<p>Implement y = y + α × (x − y). Try α = 0.5, 0.1 and 0.02.</p>", "Smaller α is smoother but slower.", "This IIR filter needs only one variable of memory.", { code: "float y = 0;\nconst float ALPHA = 0.1;\n\nvoid loop() {\n  float x = analogRead(34);\n  // TODO: update y using the formula\n  Serial.print(x); Serial.print(\" \"); Serial.println(y);\n  delay(10);\n}" }),
        S("Prototype: compare them", "<p>Plot raw, moving-average and IIR outputs together. Make a sudden change and measure how long each takes to respond.</p>", "You can describe the smoothness vs speed trade-off.", "This is the same trade-off as the RC filter from Circuit theory 3.")
      ],
      quiz: [Q("The IIR filter here behaves most like…", ["An RC low-pass filter", "An amplifier", "A high-pass filter"], 0, "It's the digital twin of an RC low-pass.")],
      challenge: "Add a median filter to remove single-sample spikes, and explain when you'd use it." },
    { id: "deg-s4", after: 15, title: "Feedback and PID control", summary: "Make a system hold a target by itself. Build a PID controller that keeps a light level steady.",
      skills: ["Open vs closed loop", "P, I and D terms", "Tuning", "Stability"], parts: ["Wokwi or real: ESP32, LED, LDR, resistor"],
      online: { mode: "mixed", parts: [3, 4], note: `Learn the ideas online. Steps 3–4 work best with a real LED pointing at a real LDR (Wokwi's LDR is a slider).` },
      steps: [
        S("Open vs closed loop", "<p>Look up open-loop and closed-loop control. Give two everyday examples of each.</p>", "Four examples.", "A toaster on a timer is open loop. A thermostat is closed loop.", { lookup: ["open loop vs closed loop control", "PID controller explained simply"], why: "Feedback control keeps drones level, motors at speed and rooms warm." }),
        S("Proportional control", "<p>Set LED brightness = Kp × (target − measured light). Try several Kp values.</p>", "Higher Kp corrects faster, but it settles just short of the target.", "That leftover gap is called steady-state error."),
        S("Add I and D", "<p>Add an integral term (to remove the leftover error) and a derivative term (to reduce overshoot).</p>", "It settles on target.", "Limit the integral so it can't grow forever (anti-windup).", { code: "float Kp = 0.5, Ki = 0.1, Kd = 0.0;\nfloat integral = 0, lastError = 0;\n\nvoid loop() {\n  float error = target - readLight();\n  // TODO: integral += ...\n  // TODO: derivative = ...\n  // TODO: output = Kp*... + Ki*... + Kd*...\n  // TODO: constrain output to 0..255 and write to the LED\n  lastError = error;\n  delay(20);\n}" }),
        S("Prototype: disturb it", "<p>Shine a torch on the LDR while it runs and watch the LED dim to compensate. Plot target, measured and output.</p>", "It recovers to the target.", "Tune one term at a time: P first, then I, then D.")
      ],
      quiz: [Q("Which term removes steady-state error?", ["P", "I", "D"], 1, "The integral keeps adding up the leftover error until it's gone.")],
      challenge: "Use PID to hold a servo or fan speed steady (a tachometer or encoder gives the feedback)." }
  ]);

  /* ================= POWER & RF ================= */
  addDegreeTrack("⚡ Power and RF", "Motor drivers, efficient power supplies, antennas and long-range radio.", [
    { id: "deg-v1", after: 12, title: "Colour and energy", summary: "Measure five LEDs and get a rough value for Planck's constant from one straight line.",
      skills: ["Energy bands", "Photon energy", "Straight-line fits"], parts: ["Python (online or on your computer)", "Optional: five LEDs, 4.7 kΩ resistor, multimeter"],
      online: { mode: "online", parts: [], note: "Python first, then five real LEDs." },
      steps: [
        S("One photon", "<p>Work out the energy of a red photon at 630 nm.</p>", "About 1.97 eV.", "1240 ÷ nm."),
        S("Prototype: five colours", "<p>Plot each LED's voltage against the energy of its photons.</p>", "The points lie close to one rising line.", "Use the same small current for each.", { why: "It's why white and blue LEDs need more than two AA cells." })
      ],
      quiz: [Q("Which LED needs the most voltage?", ["Infrared", "Red", "Blue"], 2, "Its photons carry the most energy.")],
      challenge: "Find an unknown LED's wavelength from its voltage." },
    { id: "deg-v2", after: 12, title: "Heat and diodes", summary: "Read a temperature from a 2p diode.",
      skills: ["pn junctions", "Temperature effects", "Calibration"], parts: ["LTspice", "Optional: Uno, 1N4148, 10 kΩ resistor"],
      online: { mode: "online", parts: [], note: "LTspice, then an Uno." },
      steps: [
        S("The slope", "<p>A diode loses 2.1 mV per °C. How much does it lose from 20 to 40 °C?</p>", "42 mV.", "Multiply."),
        S("Prototype: finger thermometer", "<p>Read a diode with the Uno's 1.1 V reference and turn it into degrees.</p>", "It climbs when you hold it.", "Average 2,000 readings.", { why: "Processors measure their own temperature in this way." })
      ],
      quiz: [Q("The same current flows and the diode gets warmer. Its voltage…", ["Rises", "Falls", "Stays the same"], 1, "About 2 mV for each degree.")],
      challenge: "Find your own diode's slope." },
    { id: "deg-v3", after: 12, title: "The best point on a curve", summary: "Find the load that gets the most power out of a solar panel.",
      skills: ["Solar cells", "Maximum power point", "Simple search"], parts: ["Python (online or on your computer)", "Optional: small solar panel, resistors, multimeter"],
      online: { mode: "online", parts: [], note: "Python first, then a panel in daylight." },
      steps: [
        S("Two ends", "<p>What power does a panel give when it's shorted, and with nothing connected?</p>", "None, both times.", "Power is volts × amps, and one of them is 0."),
        S("Prototype: hunt for the top", "<p>Write a tracker that nudges the voltage and keeps going while the power rises.</p>", "It settles near 80% of the open-circuit voltage.", "Turn round when the power falls.", { why: "Every solar charger does this." })
      ],
      quiz: [Q("A panel reads 7 V open and 0.2 A shorted. What power can it give?", ["1.4 W", "About 1.1 W", "2.8 W"], 1, "You never get both at once. About 75 to 80% of the product is good.")],
      challenge: "Make the tracker's steps shrink near the top." },
    { id: "deg-v4", after: 12, title: "Why β can't be trusted", summary: "Build a gain meter and test a handful of transistors.",
      skills: ["Bipolar transistors", "Active region and saturation", "Part-to-part spread"], parts: ["Tinkercad", "Optional: Uno, ten NPN transistors, 470 kΩ and 1 kΩ resistors"],
      online: { mode: "online", parts: [], note: `Do it in ${F.tinkercad}.` },
      steps: [
        S("Two currents", "<p>The collector's 1 kΩ drops 1.67 V and the base current is 9.3 µA. What's the gain?</p>", "About 180.", "1.67 mA ÷ 9.3 µA."),
        S("Prototype: gain meter", "<p>Measure two voltages, use Ohm's law twice and divide.</p>", "A gain between about 100 and 500.", "Make sure that the collector stays above 0.3 V.", { why: "Good designs work with any transistor from the bag." })
      ],
      quiz: [Q("Two transistors from one bag have gains of 210 and 310. Is one faulty?", ["Yes", "No"], 1, "That spread is normal.")],
      challenge: "Test PNP transistors as well." },
    { id: "deg-v5", after: 12, title: "On, and fully on", summary: "Find a MOSFET's threshold, then see why a half-open one burns.",
      skills: ["MOSFET regions", "Threshold voltage", "On-resistance"], parts: ["Tinkercad", "LTspice", "Optional: Uno, 2N7000, resistors, multimeter"],
      online: { mode: "online", parts: [], note: `Do it in ${F.tinkercad} and LTspice.` },
      steps: [
        S("Read a datasheet", "<p>Find the threshold and the on-resistance of a 2N7000, and the gate voltage each was measured at.</p>", "Two figures with their conditions.", "The threshold is measured at a tiny current."),
        S("Prototype: catch the moment", "<p>Raise the gate slowly and record the drain current.</p>", "A curve that starts near 2 V.", "Plot the root of the current to get a straight line.", { why: "A motor driver that's half on gets hot enough to fail." })
      ],
      quiz: [Q("Is a MOSFET fully on at its threshold voltage?", ["Yes", "No, it's only just starting"], 1, "Look for the gate voltage beside R<sub>DS(on)</sub>.")],
      challenge: "Predict the on-resistance from your own K." },
    { id: "deg-v6", after: 12, title: "Joining the grid, on paper", summary: "Simulate a solar inverter that feeds the mains. Simulation only.",
      skills: ["AC power", "PWM inverters", "Power angle"], parts: ["LTspice"],
      online: { mode: "online", parts: [], note: "LTspice only. Never build this one." },
      steps: [
        S("Why high voltage?", "<p>Compare the loss of 10 MW at 11 kV and at 132 kV in a 5 Ω line.</p>", "4.1 MW against 29 kW.", "I = P ÷ V, then I²R."),
        S("Prototype: a few degrees ahead", "<p>Set the inverter 3.4° ahead of the grid and read the power.</p>", "About 0.9 kW.", "Power flows from the wave that's ahead.", { why: "It's how every solar roof and wind farm feeds the grid." })
      ],
      quiz: [Q("The inverter's wave is behind the grid's. Which way does power flow?", ["Into the grid", "Out of the grid, into the inverter"], 1, "Power flows from the wave that's ahead.")],
      challenge: "Find the smallest current that gives 1 kW." },
    { id: "deg-v8", after: 12, title: "Sidebands", summary: "Send a tone across your desk on a beam of light and find its two sidebands.",
      skills: ["Modulation", "Spectra", "Envelope detection"], parts: ["Python (online or on your computer)", "Optional: Uno, LED, phototransistor"],
      online: { mode: "online", parts: [], note: "Python first, then a light beam." },
      steps: [
        S("Three frequencies", "<p>A 500 Hz carrier has a 50 Hz tone on it. Which frequencies are in it?</p>", "450, 500 and 550 Hz.", "Add and subtract."),
        S("Prototype: light radio", "<p>Drive an LED with an AM wave and measure all three at the other end.</p>", "The depth stays the same as you move it away.", "Use a phototransistor, not a light-dependent resistor.", { why: "Radio, remote controls and fibre broadband all start here." })
      ],
      quiz: [Q("How big is each sideband at a depth of 0.5?", ["0.5 of the carrier", "0.25 of the carrier", "The same as the carrier"], 1, "Half of the depth.")],
      challenge: "Send two tones on two carriers." },
    { id: "deg-g1", after: 12, title: "A program that says no", summary: "Write a resistor calculator that bad input can't fool.",
      skills: ["C++ basics", "Input checking", "Standard values"], parts: ["C++ compiler (online or on your computer)"],
      online: { mode: "online", parts: [], note: "A C++ compiler in your browser." },
      steps: [
        S("By hand first", "<p>9 V supply, 2 V LED, 15 mA. Which resistor do you buy?</p>", "470 Ω.", "7 V ÷ 15 mA, then the next value up."),
        S("Prototype: resistor calculator", "<p>Ask for three numbers, refuse nonsense, and print the next E12 value up.</p>", "9, 2, 15 gives 470 and abc gives a clear message.", "Check before you calculate.", { why: "You'll use it in every build with an LED." })
      ],
      quiz: [Q("In C++, what's 7 / 2 with two ints?", ["3.5", "3", "4"], 1, "The fraction is thrown away.")],
      challenge: "Handle several LEDs in series." },
    { id: "deg-g2", after: 12, title: "Red, then green", summary: "Make 18 failing tests pass by writing a unit converter.",
      skills: ["Functions", "Testing", "Text handling"], parts: ["C++ compiler (online or on your computer)"],
      online: { mode: "online", parts: [], note: "A C++ compiler in your browser." },
      steps: [
        S("Read the tests", "<p>List the rules that the tests set for parse().</p>", "At least five rules.", "Look at what must be refused as well."),
        S("Prototype: unit converter", "<p>Write parse() and show(), one test at a time.</p>", "All 18 tests pass.", "Do plain numbers first, then letters.", { why: "Tests let you change old code without fear." })
      ],
      quiz: [Q("When is a passing test worth something?", ["Always", "When you've also seen it fail"], 1, "A test that can't fail tells you nothing.")],
      challenge: "Write three more tests that surprise you." },
    { id: "deg-g3", after: 12, title: "Eight bytes", summary: "Pack a sensor reading into 8 bytes and find out how good a checksum is.",
      skills: ["Structs", "Bytes and shifts", "Checksums"], parts: ["Wokwi", "Optional: Uno"],
      online: { mode: "online", parts: [], note: `Do it in ${F.wokwi}.` },
      steps: [
        S("Two bytes", "<p>Split 3,712 into a high and a low byte.</p>", "0x0E and 0x80.", "Divide by 256. The remainder is the low byte."),
        S("Prototype: packed message", "<p>Pack, damage and unpack a message three thousand times.</p>", "Every single-bit error is refused and about 8% of double ones get through.", "XOR all the bytes.", { why: "Radios and sensors all pack data in this way." })
      ],
      quiz: [Q("Two bits flip in the same column of two bytes. What does an XOR checksum say?", ["Damaged", "All is well"], 1, "They cancel each other out.")],
      challenge: "Replace the XOR with a CRC-8." },
    { id: "deg-g5", after: 12, title: "Your own library", summary: "Write a Button and an Led class that you'll use in every later build.",
      skills: ["Classes", "Timing without waiting", "Header files"], parts: ["Wokwi", "Optional: Uno, two buttons, two LEDs, two 220 Ω resistors"],
      online: { mode: "online", parts: [], note: `Do it in ${F.wokwi}.` },
      steps: [
        S("Outside in", "<p>Write the three lines of loop() you wish you could write.</p>", "Something like: if (b.update() == SHORT) led.toggle();", "Design how it's used before how it works."),
        S("Prototype: two buttons, two lights", "<p>A tap toggles, a long hold blinks, and both pairs work at once.</p>", "B still answers while A blinks.", "Never use delay().", { why: "Props have many buttons and lights running at once." })
      ],
      quiz: [Q("Two Led objects. You turn one on. What does the other do?", ["Turns on too", "Nothing"], 1, "Each object has its own data.")],
      challenge: "Add a double press." },
    { id: "deg-g6", after: 12, title: "SPICE in a hundred lines", summary: "Write a program that solves any circuit of resistors and sources you type in.",
      skills: ["Data structures", "Gaussian elimination", "Nodal analysis"], parts: ["C++ compiler (online or on your computer)", "LTspice, to check it"],
      online: { mode: "online", parts: [], note: "A C++ compiler in your browser." },
      steps: [
        S("Count the unknowns", "<p>A circuit has 3 nodes besides ground and 1 voltage source. How many equations?</p>", "4.", "One for each node and one for each voltage source."),
        S("Prototype: circuit solver", "<p>Write the elimination and the four numbers that each resistor adds.</p>", "V(a) = 5.70 V, the same as by hand.", "Bring up the row with the biggest number first.", { why: "It's the core of every circuit simulator." })
      ],
      quiz: [Q("Ten times as many nodes. How much more work is elimination?", ["10 times", "100 times", "1,000 times"], 2, "It grows with the cube.")],
      challenge: "Add a diode with Newton's method." },
    { id: "deg-r1", after: 12, title: "Which one is it?", summary: "Make four infrared beacons and a sensor that can name them.",
      skills: ["Design choices", "Rate detection", "Measuring range"], parts: ["Uno", "Four infrared LEDs", "Infrared phototransistor", "Resistors"],
      online: { mode: "online", parts: [], note: "Choose the rates and write the detector first. The beam of light itself needs real parts." },
      steps: [
        S("Pick the rates", "<p>Choose four flashing rates that don't disturb each other in 50 ms of listening.</p>", "Four multiples of 20 Hz, with no 3rd harmonic on another's rate.", "A square wave has parts at 3, 5 and 7 times its rate."),
        S("Prototype: beacon finder", "<p>Measure the strength of all four rates from one phototransistor and print the name.</p>", "It names each beacon, and says \"nothing sure\" when they're all off.", "Multiply by a sine and a cosine, and add up.", { why: "Remote controls and light barriers ignore room light in the same way." })
      ],
      quiz: [Q("A beacon is twice as far away. How strong is it?", ["Half", "A quarter", "The same"], 1, "Light spreads over four times the area.")],
      challenge: "Choose rates for eight beacons." },
    { id: "deg-r2", after: 13, title: "Seek and report", summary: "Design, build and test a rover that finds three hidden beacons in three minutes.",
      skills: ["Search plans", "Motor control", "Test plans"], parts: ["Python (online or on your computer)", "Uno", "Two-wheel chassis", "TB6612FNG motor driver", "4×AA holder", "USB power bank"],
      online: { mode: "online", parts: [], note: "Write and test the search plan in a Python arena before you buy any parts." },
      steps: [
        S("Simulate", "<p>Write a search plan and run it 200 times in the simulated arena.</p>", "It finds all three beacons in at least 180 runs.", "Go part of the way, then look again."),
        S("Prototype: the rover", "<p>Build your own design, calibrate it, and do ten timed runs.</p>", "A table of ten runs, and a pass or a fail for each requirement.", "Test one block at a time.", { why: "It's the whole of Year 1 in one machine." })
      ],
      quiz: [Q("Three good runs in a row. Is it proved to work 90% of the time?", ["Yes", "No"], 1, "Even a 70% robot does that one time in three.")],
      challenge: "Cope with furniture in the room." },
    { id: "deg-n1", after: 13, title: "Is it random?", summary: "Score a coin, a bent coin and your own Arduino's noise with three tests.",
      skills: ["Probability", "Standard deviation", "Random bits"], parts: ["Python (online or on your computer)", "Optional: Uno, a jumper wire"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The Uno part is optional." },
      steps: [
        S("Predict", "<p>A 60% coin is tossed 4,000 times. How many standard deviations from fair is that?</p>", "About 12.6.", "σ = √(n × p × (1 − p))."),
        S("Prototype: judge your noise", "<p>Test the last bit of a floating input for ones and for changes.</p>", "Two scores, and a verdict you can defend.", "A score beyond 3 is very unlikely to be luck.", { why: "Passwords, games and simulations all need numbers that nobody can guess." })
      ],
      quiz: [Q("0, 1, 0, 1, 0, 1 … has exactly half ones. Is it random?", ["Yes", "No"], 1, "One test isn't enough. It changes every single time.")],
      challenge: "Write a fourth test: the longest run." },
    { id: "deg-n2", after: 13, title: "Honest error bars", summary: "Say what a batch of resistors averages, and by how much you could be wrong.",
      skills: ["Mean and spread", "Confidence ranges", "Systematic errors"], parts: ["Python (online or on your computer)", "Optional: ten resistors, multimeter"],
      online: { mode: "online", parts: [], note: "Run it in your browser. Measure real resistors when you have some." },
      steps: [
        S("By hand", "<p>Find the mean, spread and error of the mean of 98, 100, 101 and 101.</p>", "100, 1.41 and 0.71.", "Divide the squares by n − 1."),
        S("Prototype: test your claim", "<p>Simulate 2,000 batches and count how often the 95% range holds the true mean.</p>", "Close to 95%.", "Use the t number for your count of readings.", { why: "A reading without an error bar can't prove anything." })
      ],
      quiz: [Q("Does averaging remove your meter's 0.5% error?", ["Yes", "No"], 1, "It's the same in every reading.")],
      challenge: "How many readings give ± 0.5 Ω?" },
    { id: "deg-n3", after: 13, title: "Two linked circuits", summary: "Find the two natural speeds of a linked pair of RC circuits, then measure one.",
      skills: ["Eigenvalues", "Differential equations", "Curve measurement"], parts: ["Python (online or on your computer)", "Optional: Uno, two 10 kΩ, two 100 µF"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The Uno part is optional." },
      steps: [
        S("Write the matrix", "<p>Two equal RC circuits in a row, RC = 1 s. Write dA/dt and dB/dt.</p>", "−2A + B, and A − B.", "Add up the currents into each capacitor."),
        S("Prototype: measure the slow one", "<p>Let both capacitors empty and time the fall after the first two seconds.</p>", "About 2.6 s, and B ÷ A near 1.6.", "Wait until the fast part has died away.", { why: "Bridges, filters and robots all have natural speeds like these." })
      ],
      quiz: [Q("What does an eigenvalue of −0.5 per second mean?", ["A pattern that fades with a time constant of 2 s", "A pattern that grows"], 0, "τ = 1 ÷ 0.5.")],
      challenge: "Add a third circuit." },
    { id: "deg-n4", after: 13, title: "Write a small simulator", summary: "Step a ringing circuit through time in two ways, and find out why one of them lies.",
      skills: ["Euler and midpoint", "Error against step size", "Newton's method"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Everything runs in your browser." },
      steps: [
        S("Two slopes", "<p>Write dv/dt and di/dt for a capacitor that empties through L and R.</p>", "−i ÷ C, and (v − iR) ÷ L.", "What's left after the resistor is across the coil."),
        S("Prototype: two methods", "<p>Write the slopes, the midpoint method and Newton's method for a diode.</p>", "Midpoint is off by 0.0024 V with 1,000 steps, and Euler by 0.40 V.", "Take half a step first, and read the slope there.", { why: "It's what LTspice does when you press Run." })
      ],
      quiz: [Q("You halve Euler's step. What happens to its error?", ["It halves", "It falls four times"], 0, "Euler is a first-order method.")],
      challenge: "Write the four-slope Runge–Kutta method." },
    { id: "deg-s5", after: 13, title: "Four mystery signals", summary: "Name the type of four unlabelled signals by measuring them.",
      skills: ["Energy and power", "Autocorrelation", "Sampling"], parts: ["Python (online or on your computer)", "Optional: Uno, light sensor, 10 kΩ"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The Uno part is optional." },
      steps: [
        S("Make a table", "<p>For each signal: its average, does it repeat, energy or power, known or random?</p>", "An empty table with four rows.", "Look at the numbers only."),
        S("Prototype: light in your room", "<p>Find out whether your lamps flicker, and how fast.</p>", "Many mains lamps repeat every 10 ms.", "Compare the signal with a later copy of itself.", { why: "Sorting a signal first tells you which tools will work." })
      ],
      quiz: [Q("A clap: energy or power signal?", ["Energy", "Power"], 0, "It ends.")],
      challenge: "Count a fan's blades with light." },
    { id: "deg-s6", after: 13, title: "Is it linear?", summary: "Write two tests that find out if a black box is linear and time-invariant.",
      skills: ["Superposition", "Time invariance", "Black-box testing"], parts: ["Python (online or on your computer)", "Optional: Uno, 1N4148, resistors, 100 µF"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The Uno part is optional." },
      steps: [
        S("Predict", "<p>Is y = x + 1 linear?</p>", "No.", "What comes out if nothing goes in?"),
        S("Prototype: divider against diode", "<p>Compare the answer to a sum with the sum of the answers.</p>", "The divider passes and the diode fails.", "Feed in 1, 2 and 3 V.", { why: "Every method in this module works only on systems that pass." })
      ],
      quiz: [Q("A pure 1 kHz tone goes in, and 1 kHz and 2 kHz come out. Linear?", ["Yes", "No"], 1, "LTI systems can't make new frequencies.")],
      challenge: "Test an op-amp near its supply voltage." },
    { id: "deg-s7", after: 13, title: "Put a sound in a room", summary: "Write convolution in four lines and play a tune in a room of your choice.",
      skills: ["Convolution", "Impulse response", "WAV files"], parts: ["Python (online or on your computer)", "Optional: a phone to record a clap"],
      online: { mode: "online", parts: [], note: "The chart works in your browser. To hear the result, run it on a computer." },
      steps: [
        S("By hand", "<p>Work out [1, 2, 3] ∗ [1, 1].</p>", "1, 3, 5, 3.", "One row for each input sample, then add the columns."),
        S("Prototype: your stairwell", "<p>Record one clap and use it as the impulse response.</p>", "Your tune sounds as if it's played there.", "Every sample starts its own copy of the echo.", { why: "Film sound, guitar effects and phone calls all use it." })
      ],
      quiz: [Q("How long is 8,000 samples convolved with 4,000?", ["8,000", "11,999", "12,000"], 1, "8,000 + 4,000 − 1.")],
      challenge: "Do it through the FFT." },
    { id: "deg-p1", after: 8, title: "Motor drivers and H-bridges", summary: "Drive motors forwards and backwards and control their speed, first with a simulator, then with a real driver.",
      skills: ["H-bridges", "PWM speed control", "MOSFETs as switches", "Back-EMF"], parts: ["Tinkercad", "Optional: DRV8833 or L293D, small DC motor"],
      online: { mode: "mixed", parts: [4], note: `${F.tinkercad} has an L293D and DC motors. Step 4 uses a real driver board.` },
      steps: [
        S("How an H-bridge works", "<p>Draw an H-bridge with four switches. Show which two close for forward and which for reverse.</p>", "A diagram with both directions.", "Never close both switches on the same side: that shorts the supply ('shoot-through').", { lookup: ["H-bridge explained", "shoot-through H-bridge"], why: "Every robot, drone and motorised prop uses one." }),
        S("Simulate it", "<p>In Tinkercad, wire an L293D to an Arduino and a DC motor. Make it go forward, stop, reverse.</p>", "The motor changes direction.", "Two direction pins and one enable pin per motor."),
        S("Speed control", "<p>Add PWM on the enable pin and ramp the speed up and down.</p>", "Smooth acceleration.", "Motors often don't move at all below about 30% duty.", { quiz: Q("Why do motor drivers have diodes across the switches?", ["To absorb the motor's voltage spikes", "For decoration", "To make it faster"], 0, "Same reason as the flyback diode in Step 3.") }),
        S("Prototype: real motor", "<p>Use a DRV8833 board with your ESP32 and a small motor, powered from a separate supply.</p>", "It works without resetting the ESP32.", "Share grounds, and add a big capacitor near the driver.")
      ],
      quiz: [Q("Why use a modern MOSFET driver (DRV8833) over an L293D?", ["Lower voltage loss, so less heat", "It's bigger", "No reason"], 0, "The L293D loses about 2 V as heat.")],
      challenge: "Add current sensing and stop the motor if it stalls." },
    { id: "deg-p2", after: 12, title: "Switch-mode power supplies", summary: "Find out how buck and boost converters work, simulate one in LTspice, and measure efficiency.",
      skills: ["Buck and boost converters", "Efficiency", "Inductor and capacitor selection"], parts: ["LTspice", "Optional: MP1584 buck module, multimeter"],
      online: { mode: "mixed", parts: [4], note: `Simulate in ${F.ltspice}. Step 4 measures a real cheap buck module.` },
      steps: [
        S("Why not a linear regulator?", "<p>Calculate the heat in a linear regulator dropping 12 V to 5 V at 1 A.</p>", "7 W of heat, which is far too hot.", "Power = voltage dropped × current.", { why: "Battery wearables and armour need efficient supplies or they die fast and get hot." }),
        S("How a buck converter works", "<p>Look up how a buck converter switches quickly and uses an inductor to step voltage down.</p>", "You can explain it in three sentences.", "Vout ≈ Vin × duty cycle.", { lookup: ["buck converter how it works", "boost converter explained"] }),
        S("Simulate it", "<p>LTspice includes example regulator circuits. Open a buck example, run it and measure output ripple and efficiency.</p>", "Efficiency above 80%.", "Efficiency = power out ÷ power in.", { quiz: Q("A buck with 50% duty from 12 V gives about…", ["24 V", "6 V", "12 V"], 1, "Vout ≈ Vin × D.") }),
        S("Prototype: measure a real one", "<p>Set an MP1584 module to 5 V. Measure input and output voltage and current under a load, and calculate efficiency.</p>", "A real efficiency figure.", "Use a resistor or LED strip as a load. Check the resistor's power rating.")
      ],
      quiz: [Q("A boost converter…", ["Steps voltage up", "Steps voltage down", "Converts AC to DC"], 0, "Used to run 5 V LEDs from a single 3.7 V cell.")],
      challenge: "Pick a converter IC for your armour (7.4 V battery to 5 V at 3 A) and justify the choice." },
    { id: "deg-p3", after: 15, title: "Antennas and wireless range", summary: "How antennas work, and how to map your Wi-Fi signal strength around your home.",
      skills: ["Wavelength", "Antenna types", "RSSI and dBm", "Path loss"], parts: ["ESP32 (real)"],
      online: { mode: "mixed", parts: [3], note: "Steps 1–2 are reading and maths. Step 3 needs your real ESP32 (Wokwi can't simulate signal strength)." },
      steps: [
        S("Wavelength", "<p>Calculate the wavelength of 2.4 GHz Wi-Fi and 868 MHz LoRa. A quarter-wave antenna is ¼ of that.</p>", "About 12.5 cm and 34.5 cm, so ~3 cm and ~8.6 cm quarter-wave antennas.", "Wavelength = speed of light ÷ frequency.", { lookup: ["quarter wave antenna length", "antenna basics"], why: "Antenna size explains why your boards have that wiggly PCB trace." }),
        S("dBm and RSSI", "<p>Learn dBm. What power is 0 dBm, −30 dBm and −90 dBm?</p>", "1 mW, 1 µW, 1 pW.", "Every −10 dB is ÷10.", { quiz: Q("Which signal is stronger?", ["−40 dBm", "−80 dBm"], 0, "Closer to zero is stronger.") }),
        S("Prototype: signal heatmap", "<p>Print WiFi.RSSI() every second. Walk around your home and log readings at points on a floor plan. Colour them in.</p>", "A heatmap showing where signal drops.", "Walls, water (including people) and metal absorb 2.4 GHz.")
      ],
      quiz: [Q("Doubling distance in free space loses about…", ["3 dB", "6 dB", "20 dB"], 1, "Inverse square law: ¼ the power = −6 dB.")],
      challenge: "Compare the XIAO's external antenna with its connector unplugged, and measure the difference." },
    { id: "deg-p4", after: 17, title: "Long-range radio and link budgets", summary: "Work out how far a radio link will reach before you build it, then test LoRa or ESP-NOW range.",
      skills: ["Link budget", "Receiver sensitivity", "LoRa / ESP-NOW"], parts: ["Spreadsheet", "Optional: 2 ESP32s (ESP-NOW) or 2 LoRa modules"],
      online: { mode: "mixed", parts: [3], note: "Steps 1–2 are a spreadsheet. Step 3 needs two real boards." },
      steps: [
        S("Link budget", "<p>Received power = transmit power + antenna gains − path loss. Build this in your calculator spreadsheet.</p>", "A working link budget tab.", "Look up the free-space path loss formula.", { lookup: ["link budget calculation", "free space path loss formula"], why: "Engineers predict range on paper before buying anything." }),
        S("Sensitivity", "<p>Find the receiver sensitivity in a LoRa (SX1276) datasheet and an ESP32 datasheet. Calculate the theoretical range for each.</p>", "Two predicted ranges.", "LoRa's sensitivity is much better, which is why it reaches kilometres.", { quiz: Q("Link margin is…", ["Received power minus sensitivity", "Transmit power", "Antenna size"], 0, "A positive margin means the link works.") }),
        S("Prototype: range test", "<p>Send numbered packets between two boards and log RSSI and lost packets as you walk away.</p>", "Your measured range compared with the prediction.", "Real range is usually much less than free space because of obstacles.")
      ],
      quiz: [Q("Adding a 6 dB antenna gain roughly…", ["Doubles range in free space", "Halves range", "Does nothing"], 0, "+6 dB = double the distance.")],
      challenge: "Use LoRa to make your sci-fi comm hub reach the end of the garden." }
  ]);

  /* ================= EMBEDDED PRO ================= */
  addDegreeTrack("🧠 Embedded systems pro", "Professional firmware: C, registers, interrupts, real-time operating systems and protocols.", [
    { id: "deg-e1", after: 8, title: "C, pointers and bits", summary: "The C skills firmware engineers use every day: pointers, structs and bit manipulation.",
      skills: ["Pointers", "Structs", "Bitwise operators", "Masks"], parts: ["OnlineGDB (online C compiler)"],
      online: { mode: "online", parts: [], note: `Everything runs in ${F.onlinegdb}.` },
      steps: [
        S("Pointers", "<p>Write a function swap(int *a, int *b) that swaps two variables.</p>", "Values swap in main().", "*a means 'the value at address a'.", { lookup: ["C pointers explained beginners"], why: "Pointers are how firmware reaches hardware registers." }),
        S("Bit manipulation", "<p>Given uint8_t flags, write code to set bit 3, clear bit 5, toggle bit 0 and test bit 7.</p>", "Correct output printed in binary.", "Set: |= (1 << n). Clear: &= ~(1 << n). Toggle: ^= (1 << n).", { code: "#include <stdio.h>\n#include <stdint.h>\n\nvoid printBin(uint8_t v) { for (int i = 7; i >= 0; i--) putchar(v & (1 << i) ? '1' : '0'); putchar('\\n'); }\n\nint main(void) {\n  uint8_t flags = 0b10100001;\n  // TODO: set bit 3\n  // TODO: clear bit 5\n  // TODO: toggle bit 0\n  printBin(flags);\n  // TODO: print whether bit 7 is set\n  return 0;\n}", quiz: Q("flags |= (1 << 2) …", ["Sets bit 2", "Clears bit 2", "Shifts flags left"], 0, "OR with a mask sets that bit.") }),
        S("Prototype: pack a sensor packet", "<p>Make a struct for a sensor reading (id, temperature ×100, humidity, battery), then pack it into bytes for sending.</p>", "It packs and unpacks correctly.", "Look up sizeof and struct padding.")
      ],
      quiz: [Q("What is 0x0F in binary?", ["00001111", "11110000", "00000101"], 0, "F = 1111.")],
      challenge: "Write a ring buffer in C with push, pop and isFull functions, and test it." },
    { id: "deg-e2", after: 12, title: "Registers and interrupts", summary: "Go beneath Arduino functions: control pins via registers and respond instantly with interrupts and timers.",
      skills: ["GPIO registers", "Interrupt service routines", "Hardware timers", "volatile"], parts: ["Wokwi (ESP32 + button + LED)"],
      online: { mode: "online", parts: [], note: `All in ${F.wokwi}.` },
      steps: [
        S("Interrupts", "<p>Use attachInterrupt to count button presses in an ISR instead of checking in loop().</p>", "No presses missed, even with a long delay in loop().", "Mark shared variables volatile and keep ISRs very short.", { lookup: ["ESP32 attachInterrupt IRAM_ATTR", "volatile keyword embedded"], why: "Interrupts let a chip react in microseconds while doing other work." }),
        S("Hardware timer", "<p>Set a hardware timer to toggle an LED exactly every 100 ms.</p>", "Steady blink, even while loop() is busy.", "Look up the ESP32 Arduino timer API for your core version."),
        S("Prototype: register-level GPIO", "<p>Find the ESP32 GPIO output set/clear registers in the technical reference manual and blink an LED by writing them directly. Time it against digitalWrite.</p>", "It blinks, and it's faster.", "Look up GPIO_OUT_W1TS_REG.", { quiz: Q("Why keep an ISR short?", ["Other interrupts and code are blocked while it runs", "It uses more battery", "No reason"], 0, "Long ISRs cause missed events.") })
      ],
      quiz: [Q("Why is a shared variable marked volatile?", ["So the compiler always re-reads it, because an ISR may change it", "To make it faster", "To save memory"], 0, "Otherwise the compiler may cache a stale value.")],
      challenge: "Measure a button bounce with an interrupt and timestamps, and design a debounce from the data." },
    { id: "deg-e3", after: 15, title: "Real-time operating systems", summary: "Run several jobs at once with FreeRTOS tasks, queues and priorities. The ESP32 already runs it underneath.",
      skills: ["Tasks", "Queues", "Priorities", "Mutexes"], parts: ["Wokwi (ESP32)"],
      online: { mode: "online", parts: [], note: `FreeRTOS works in ${F.wokwi}.` },
      steps: [
        S("Two tasks", "<p>Create two tasks with xTaskCreate: one blinks an LED, one prints a counter, each at its own rate.</p>", "Both run independently.", "Use vTaskDelay instead of delay inside tasks.", { lookup: ["ESP32 FreeRTOS xTaskCreate tutorial"], why: "Real products juggle sensors, displays and radios at once." }),
        S("Queues", "<p>A sensor task reads a pot and sends values through a queue to a display task.</p>", "Values pass cleanly between tasks.", "xQueueSend and xQueueReceive.", { code: "QueueHandle_t q;\n\nvoid sensorTask(void *p) {\n  for (;;) {\n    int v = analogRead(34);\n    // TODO: send v to the queue\n    vTaskDelay(pdMS_TO_TICKS(100));\n  }\n}\n\nvoid displayTask(void *p) {\n  int v;\n  for (;;) {\n    // TODO: wait for a value from the queue, then print it\n  }\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  q = xQueueCreate(10, sizeof(int));\n  // TODO: create both tasks\n}\n\nvoid loop() {}" }),
        S("Prototype: shared resource", "<p>Make two tasks print to Serial at the same time and see garbled lines. Fix it with a mutex.</p>", "Clean output.", "xSemaphoreCreateMutex, then take and give around each print.", { quiz: Q("A mutex is for…", ["Letting only one task use a resource at a time", "Speeding up tasks", "Sleeping"], 0, "MUTual EXclusion.") })
      ],
      quiz: [Q("A high-priority task never calls vTaskDelay. What happens?", ["Lower-priority tasks never run", "Nothing", "It runs slower"], 0, "That's called starvation.")],
      challenge: "Restructure your armour or wrist terminal firmware into tasks: input, display, LEDs and comms." },
    { id: "deg-e4", after: 17, title: "Protocols and debugging", summary: "See I²C, SPI and UART signals bit by bit with a logic analyser, and debug like a pro.",
      skills: ["UART framing", "I²C addressing", "SPI modes", "Logic analysers"], parts: ["Wokwi logic analyser", "Optional: £10 USB logic analyser + PulseView"],
      cost: "£0 online, ~£10 real",
      online: { mode: "mixed", parts: [4], note: `${F.wokwi} has a built-in logic analyser. Step 4 uses a real one.` },
      steps: [
        S("UART on the wire", "<p>In Wokwi, add a logic analyser to the TX pin and send the letter 'A'. Open the capture (VCD) in PulseView.</p>", "You can see the start bit, 8 data bits and stop bit.", "'A' is 0x41. Bits are sent least-significant first.", { lookup: ["Wokwi logic analyser", "UART frame start stop bit"], why: "When a sensor 'doesn't work', looking at the wire tells you why." }),
        S("I²C on the wire", "<p>Capture an I²C read from a sensor. Find the address byte and the ACK.</p>", "You can label address, read/write bit and ACKs.", "PulseView has an I²C decoder."),
        S("SPI", "<p>Look up the four SPI modes and capture a transfer to an SPI display.</p>", "You can identify the clock and data lines and the mode.", "Mode = clock polarity + phase.", { quiz: Q("I²C needs how many signal wires?", ["2", "4", "1"], 0, "SDA and SCL (plus ground).") }),
        S("Prototype: debug a real bus", "<p>Connect a real logic analyser to your OLED's I²C lines and decode a screen update.</p>", "Decoded traffic in PulseView.", "Set the sample rate at least 4× the bus clock.")
      ],
      quiz: [Q("An I²C device doesn't ACK its address. Likely cause?", ["Wrong address or wiring", "Too much RAM", "Wi-Fi is on"], 0, "Run your I²C scanner from Stage 2.")],
      challenge: "Write a driver for a new I²C sensor straight from its datasheet, without using a library." }
  ]);

  /* ================= PCB PRO ================= */
  addDegreeTrack("🟩 PCB design pro", "Board design at a professional level: layer stack-ups, impedance, EMC and manufacturing.", [
    { id: "deg-b1", after: 12, title: "Stack-ups and 4-layer boards", summary: "Why professional boards use four or more layers, and how to plan ground and power planes in KiCad.",
      skills: ["Layer stack-ups", "Ground planes", "Return paths"], parts: ["KiCad"],
      online: { mode: "online", parts: [], note: `All in ${F.kicad} on your computer.` },
      steps: [
        S("Return current", "<p>Look up 'return current path'. Every signal's current returns through ground, and it follows the path right under the trace.</p>", "You can explain why a gap in the ground plane is bad.", "The return current has to detour around the gap, making a loop that acts like an antenna.", { lookup: ["PCB return current path", "4 layer PCB stackup signal ground power signal"], why: "Most noisy, unreliable boards come from bad return paths." }),
        S("Choose a stack-up", "<p>Look up JLCPCB's standard 4-layer stack-up. Set it up in KiCad's Board Setup.</p>", "Your board shows 4 copper layers.", "A common choice is Signal / Ground / Power / Signal."),
        S("Prototype: redesign a board", "<p>Take your Step 13 or 14 board and lay it out on 4 layers with a solid ground plane on layer 2.</p>", "DRC passes and no signal crosses a plane gap.", "Use the 3D viewer and plane-by-plane views to check.", { quiz: Q("Why put ground on layer 2 next to the top layer?", ["Signals on top get a close return path", "It's cheaper", "It looks better"], 0, "Close planes keep loops small.") })
      ],
      quiz: [Q("A 4-layer board costs more but gives…", ["Lower noise and easier routing", "Nothing", "More heat"], 0, "Professional boards are rarely 2-layer.")],
      challenge: "Get quotes for 2- and 4-layer versions and write one paragraph on whether 4 is worth it." },
    { id: "deg-b2", after: 15, title: "Impedance and high-speed signals", summary: "Route USB and fast signals correctly with controlled impedance and differential pairs.",
      skills: ["Controlled impedance", "Differential pairs", "Length matching"], parts: ["KiCad", "Online impedance calculator"],
      online: { mode: "online", parts: [], note: `${F.kicad} plus a free online trace-impedance calculator.` },
      steps: [
        S("When does it matter?", "<p>Look up the rule of thumb for when a trace acts as a transmission line.</p>", "You can explain why USB needs care but an LED doesn't.", "Fast edges, not just high frequencies, cause problems.", { lookup: ["when is a PCB trace a transmission line", "USB 90 ohm differential pair"], why: "Wrong impedance causes reflections and data errors." }),
        S("Calculate trace width", "<p>Use JLCPCB's impedance calculator to find the trace width and gap for 90 Ω differential on your 4-layer stack-up.</p>", "A width and gap written down.", "It depends on the distance to the ground plane below."),
        S("Prototype: route USB", "<p>Add a USB-C connector to your design and route D+ and D− as a differential pair with KiCad's router, length-matched.</p>", "Pair routed and matched within tolerance.", "Use the differential pair router and the length tuning tool.", { quiz: Q("USB 2.0 data lines want…", ["90 Ω differential", "50 Ω single", "Any width"], 0, "90 Ω differential.") })
      ],
      quiz: [Q("Why route differential pairs close together?", ["Noise hits both equally and cancels", "To save space only", "For looks"], 0, "The receiver only looks at the difference.")],
      challenge: "Route the camera or display interface on a board for your smart glasses." },
    { id: "deg-b3", after: 17, title: "EMC and design review", summary: "Make boards that pass emissions tests and don't upset nearby devices. Run a professional design review.",
      skills: ["EMC basics", "Decoupling", "Design review checklists"], parts: ["KiCad", "Your own board files"],
      online: { mode: "online", parts: [], note: "All on paper and in KiCad." },
      steps: [
        S("EMC basics", "<p>Look up what EMC means and the UK/EU requirement that electronic products don't cause interference.</p>", "One paragraph in your own words.", "Emissions (what you give off) and immunity (what you survive).", { lookup: ["EMC basics for PCB designers", "PCB decoupling capacitor placement"] }),
        S("Decoupling done right", "<p>Check each chip on your board has a 100 nF capacitor right next to its power pin, with a short path to ground.</p>", "Every chip checked.", "Small loop = less noise."),
        S("Prototype: review checklist", "<p>Write a 20-item design review checklist (power, decoupling, return paths, connectors, test points, silkscreen, DFM) and review one of your old boards.</p>", "A checklist and at least three issues found and fixed.", "Search for published PCB review checklists to start from.", { why: "Companies review every board before it's made. Catching errors now saves money." })
      ],
      quiz: [Q("A long, looping trace carrying a fast clock is…", ["An accidental antenna", "Fine", "A capacitor"], 0, "Loops radiate.")],
      challenge: "Swap reviews: post your board to a forum (like r/PrintedCircuitBoard) and apply the feedback." },
    { id: "deg-b4", after: 18, title: "Manufacturing and testing", summary: "Design for assembly, testing and production: panels, test points, BOMs and a test jig.",
      skills: ["DFM and DFA", "BOM management", "Test points", "Test jigs"], parts: ["KiCad", "Optional: pogo pins, a test PCB"],
      online: { mode: "mixed", parts: [4], note: "Steps 1–3 in KiCad. Step 4 builds a real test jig." },
      steps: [
        S("Design for manufacture", "<p>Read your fab's DFM guidelines. Check your board against minimum trace, gap and drill sizes.</p>", "No violations.", "Set KiCad's design rules to match your fab.", { lookup: ["JLCPCB capabilities", "design for manufacturing PCB"] }),
        S("BOM for assembly", "<p>Export a BOM and pick-and-place file, with stock part numbers for every component.</p>", "Every part is in stock at the assembler.", "Prefer 'basic' parts to save setup fees."),
        S("Test points", "<p>Add test points for power, ground and key signals, on one side, at least 2.54 mm apart.</p>", "Test points placed.", "Label them on the silkscreen.", { why: "Every product is tested on the production line. Test points make that possible." }),
        S("Prototype: test jig", "<p>Design a simple pogo-pin jig (3D-printed or a second PCB) and an ESP32 sketch that checks voltages on each test point and prints PASS or FAIL.</p>", "Your jig tests a board in under 10 seconds.", "Start with just power rails.")
      ],
      quiz: [Q("Why panelise small boards?", ["Assembly machines handle bigger panels faster and cheaper", "To make them stronger", "No reason"], 0, "Many small boards in one panel.")],
      challenge: "Order a small run of 5 assembled boards for one of your projects." }
  ]);

  /* ================= PROFESSIONAL + CAPSTONE ================= */
  addDegreeTrack("🎓 Professional skills and capstone", "Datasheets, test equipment, UK safety and product rules, and a final project that brings it all together.", [
    { id: "deg-x1", after: 5, title: "Reading datasheets", summary: "Find what matters in any datasheet: absolute maximums, typical circuits and timing diagrams.",
      skills: ["Datasheet structure", "Absolute maximum ratings", "Application circuits"], parts: ["Datasheets (PDF)"],
      online: { mode: "online", parts: [], note: "All reading. Datasheets are free from the manufacturer's website." },
      steps: [
        S("Anatomy", "<p>Open the datasheet for the SHT40 or BME280 sensor. Find: supply voltage, absolute maximums, I²C address, current draw and the typical application circuit.</p>", "Five facts with their page numbers.", "Start with the first page summary and the table of contents.", { lookup: ["how to read a datasheet"], why: "Datasheets are the engineer's real textbook." }),
        S("Typical vs maximum", "<p>Find a parameter with typical, minimum and maximum columns. Which should you design with?</p>", "You can explain why.", "Design for the worst case, not the typical.", { quiz: Q("Absolute maximum ratings are…", ["Limits you must never exceed, not normal operating values", "Recommended values", "Typical values"], 0, "Operate well inside them.") }),
        S("Prototype: datasheet-first build", "<p>Pick a component you've never used. Using only its datasheet (no tutorials), wire it in Wokwi or for real and get one reading.</p>", "It works, from the datasheet alone.", "Look for the 'typical application' figure first.")
      ],
      quiz: [Q("Where do you find the correct capacitor values for a regulator?", ["The datasheet's application section", "A forum guess", "Anywhere"], 0, "Manufacturers specify them.")],
      challenge: "Write a one-page summary sheet for a part you use often, for your future self." },
    { id: "deg-x2", after: 8, title: "Test and measurement", summary: "Use a multimeter and oscilloscope properly and write up measurements like an engineer.",
      skills: ["Oscilloscope basics", "Measurement uncertainty", "Lab notebooks"], parts: ["Falstad scope", "Optional: multimeter, low-cost oscilloscope"],
      online: { mode: "mixed", parts: [3], note: `Learn with ${F.falstad}'s scope. Step 3 uses real equipment if you have it.` },
      steps: [
        S("Scope controls", "<p>Learn timebase, volts/div and trigger. Practise in Falstad on your 555 circuit.</p>", "A stable trace, with frequency and duty cycle measured.", "Trigger makes the trace stand still.", { lookup: ["oscilloscope basics trigger timebase"], why: "A scope lets you see what a multimeter can't: timing, noise and glitches." }),
        S("Uncertainty", "<p>Look up your multimeter's accuracy spec (like ±0.5% + 2 digits). Work out the uncertainty of a 4.70 V reading.</p>", "A ± value.", "% of reading plus a number of least-significant digits.", { quiz: Q("Why record uncertainty?", ["So others know how much to trust the number", "It's optional decoration", "To make it longer"], 0, "A number without uncertainty is half a measurement.") }),
        S("Prototype: lab write-up", "<p>Measure a real or simulated circuit and write a one-page lab report: aim, method, results table, graph, conclusion.</p>", "A complete report.", "Keep a lab notebook (paper or digital) from now on.")
      ],
      quiz: [Q("Your scope trace keeps scrolling. Adjust the…", ["Trigger", "Volume", "Probe colour"], 0, "Set the trigger level within the signal.")],
      challenge: "Buy or borrow a cheap scope and repeat your Circuit theory 3 Bode plot with real measurements." },
    { id: "deg-x3", after: 17, title: "Safety, standards and UK product rules", summary: "What it takes to sell electronics in the UK: risk assessment, UKCA/CE, batteries and documentation.",
      skills: ["Risk assessment", "UKCA and CE marking", "Battery safety", "Technical files"], parts: ["Pen and paper"],
      online: { mode: "online", parts: [], note: "Research and writing only." },
      steps: [
        S("Risk assessment", "<p>Do a risk assessment for your armour or wearable: hazards (heat, battery, sharp edges, skin contact), likelihood, severity and controls.</p>", "A filled-in table.", "Search the HSE website for a simple risk assessment template.", { lookup: ["HSE risk assessment template", "lithium battery safety wearables"], why: "Safety is designed in, not added later. It matters even more for builds worn on the body." }),
        S("UK product marking", "<p>Look up UKCA marking on GOV.UK. Which rules apply to a battery-powered gadget with Wi-Fi?</p>", "A list of relevant regulations.", "Radio equipment, EMC and RoHS usually apply. Low-voltage battery devices often aren't covered by the Low Voltage Directive.", { quiz: Q("Selling a product with Wi-Fi in the UK falls under…", ["The Radio Equipment Regulations", "Nothing", "Food safety"], 0, "Using a pre-certified module helps a lot.") }),
        S("Prototype: technical file", "<p>Create a short technical file for one project: description, schematic, BOM, risk assessment, test results and user instructions.</p>", "A complete folder.", "This is a simplified version of what companies keep for every product.")
      ],
      quiz: [Q("Why use a pre-certified ESP32 module rather than a bare chip?", ["The radio part already has certification", "It's always cheaper", "No reason"], 0, "It saves a huge amount of testing.")],
      challenge: "Write clear safety instructions for someone else wearing your build." },
    { id: "deg-x4", after: 20, level: 5, title: "Capstone project", summary: "Your final-year project: design, build, test and document an original product from start to finish.",
      skills: ["Requirements", "System design", "Project planning", "Documentation"], parts: ["Everything you've learned"],
      cost: "Your choice", time: "4–12 weeks",
      online: { mode: "mixed", parts: [4, 5], note: "Plan and simulate online first. Build and test with real parts." },
      steps: [
        S("Pick and specify", "<p>Choose an original product (a wearable, prop, home device or something for one of your communities). Write 10 measurable requirements.</p>", "Requirements like 'runs 6 hours on battery', not 'good battery'.", "Each requirement should be testable.", { lookup: ["writing engineering requirements"], why: "University final-year projects are judged on how well you specify, design and prove your work." }),
        S("System design", "<p>Draw a block diagram: power, MCU, sensors, outputs, comms. Choose parts with reasons.</p>", "A diagram and a parts table with justifications.", "Use your link budget, power and filter skills to justify choices."),
        S("Simulate and prototype", "<p>Simulate the risky parts first (Wokwi, LTspice, Falstad), then build a breadboard prototype.</p>", "A working prototype.", "Test one block at a time."),
        S("PCB and enclosure", "<p>Design a custom PCB in KiCad and an enclosure in Fusion. Order them.</p>", "Boards and enclosure in hand.", "Run your design review checklist first."),
        S("Test and write up", "<p>Test against each requirement, then write a report and make a short demo video. Publish it on GitHub.</p>", "Every requirement marked pass or fail with evidence.", "Failures are fine if you explain why and what you'd change.")
      ],
      quiz: [Q("A good requirement is…", ["Measurable and testable", "Vague", "Optional"], 0, "If you can't test it, you can't prove it.")],
      challenge: "Show your capstone to a community (maker meetup, forum or convention) and collect feedback for version 2.",
      doneWhen: "You've built, tested and published an original product. That's graduate-level engineering." }
  ]);
})();
