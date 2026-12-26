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
    { id: "deg-a5", after: 14, title: "A scale from a load cell", summary: "Find an amplifier that can see a millionth of a volt, then weigh a coin.",
      skills: ["Bridges", "Instrumentation amplifiers", "24-bit converters"], parts: ["Wokwi (Uno)", "Python (online or on your computer)", "Optional: load cell with HX711"],
      online: { mode: "online", parts: [], note: "Python for the amplifier, Wokwi for the scale." },
      steps: [
        S("How small is it?", "<p>A 1 kg cell gives 1 mV/V on 5 V. What does 1 g give?</p>", "5 µV.", "5 mV at full load, divided by 1,000."),
        S("Prototype: weigh a coin", "<p>Read an HX711 with your own code, set zero and scale, and weigh something ten times.</p>", "A weight with an error bar.", "Wait until DT goes low before you read.", { why: "Scales, bed sensors and robot fingers all use strain." })
      ],
      quiz: [Q("Why a bridge and not one gauge?", ["Heat cancels out", "It's cheaper"], 0, "All four change in the same way when they get warm.")],
      challenge: "Log its creep overnight." },
    { id: "deg-a6", after: 14, title: "How many bits do you really have?", summary: "Count your converter's useful bits, and get some back by averaging.",
      skills: ["Quantisation noise", "ENOB", "Oversampling"], parts: ["Python (online or on your computer)", "Optional: Uno, potentiometer, 100 nF"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("One step", "<p>How big is one step of a 10-bit converter on 5 V?</p>", "4.9 mV.", "5 ÷ 1,024."),
        S("Prototype: judge your converter", "<p>Draw a bar chart of 1,000 readings of a steady voltage, then average 256.</p>", "Useful bits between 9 and 10, and far less noise in the average.", "Put 100 nF right at the pin.", { why: "It tells you if you need a better converter or better wiring." })
      ],
      quiz: [Q("A perfectly quiet signal between two steps. Does averaging help?", ["Yes", "No"], 1, "All readings are the same. You need a little noise.")],
      challenge: "Compare with a meter at ten voltages." },
    { id: "deg-a7", after: 14, title: "A converter from plain resistors", summary: "Build a 4-bit R-2R ladder, then use it to convert back by guessing.",
      skills: ["R-2R ladders", "Successive approximation", "Linearity"], parts: ["LTspice", "Optional: Uno, 10 kΩ resistors, potentiometer"],
      online: { mode: "online", parts: [], note: "Simulate the staircase in LTspice. The Uno part is optional." },
      steps: [
        S("Three codes", "<p>5 V and 4 bits. What do the codes 1, 8 and 15 give?</p>", "0.3125 V, 2.5 V and 4.6875 V.", "5 × code ÷ 16."),
        S("Prototype: out and in", "<p>Make a staircase, then measure a knob's voltage with four guesses.</p>", "Your result agrees with the Uno's own converter.", "Highest bit first.", { why: "Nearly every microcontroller's converter works like this." })
      ],
      quiz: [Q("How many guesses for 12 bits?", ["12", "4,096"], 0, "One for each bit.")],
      challenge: "Find out how many bits 1% resistors allow." },
    { id: "deg-d10", after: 14, title: "LED matrix with no library", summary: "Write a driver for 64 LEDs on three wires, straight from the datasheet.",
      skills: ["Shift registers", "Multiplexing", "Flash memory"], parts: ["Wokwi (Uno)", "Optional: 8×8 matrix with MAX7219"],
      online: { mode: "online", parts: [], note: "Wokwi has the matrix." },
      steps: [
        S("One word", "<p>Which 16-bit word sets register 0A to 2?</p>", "0A02.", "Address first, then data."),
        S("Prototype: pictures that slide", "<p>Send 16 bits, latch them, and draw three pictures from flash.</p>", "A smile, a frown and a heart slide by.", "The bit must be there before the clock rises.", { why: "Costume eyes, signs and clocks use it." })
      ],
      quiz: [Q("What does the latch do?", ["Shows all the bits at once", "Moves the bits"], 0, "Without it, the display would flicker while you shift.")],
      challenge: "Do it with the SPI hardware." },
    { id: "deg-d11", after: 14, title: "A serial link that tests itself", summary: "Write a testbench that checks 203 bytes by itself, then sabotage the design.",
      skills: ["UART", "Self-checking tests", "Synchronisers"], parts: ["EDA Playground (online)"],
      online: { mode: "online", parts: [], note: "Write and simulate it in EDA Playground." },
      steps: [
        S("Draw a byte", "<p>Draw the line for 55 (hex), with start and stop bit.</p>", "It changes at every bit.", "Lowest bit first."),
        S("Prototype: a test that marks itself", "<p>Send, wait, compare and count: 55, 00, FF and 200 random bytes.</p>", "203 right, 0 wrong, PASS.", "Add a time limit in case nothing arrives.", { why: "Chip companies spend more time on tests than on designs." })
      ],
      quiz: [Q("Your test has never failed. Do you trust it?", ["Yes", "Not before I've broken the design on purpose"], 1, "A test that can't fail tells you nothing.")],
      challenge: "Find the largest clock difference that it can take." },
    { id: "deg-t1", after: 14, title: "Measure a motor's model", summary: "Give a motor one push, and get its gain and time constant from the curve.",
      skills: ["Step response", "Transfer functions", "Encoders"], parts: ["Wokwi (Uno)", "Python (online or on your computer)", "Optional: motor with encoder, TB6612FNG"],
      online: { mode: "online", parts: [], note: "Everything runs in Wokwi with a pretend motor. Real parts are optional." },
      steps: [
        S("Sketch it", "<p>Draw speed and position after switching on.</p>", "Speed like a charging capacitor, position bending into a straight line.", "Position is the sum of the speed."),
        S("Prototype: two numbers", "<p>Record 60 positions, and read off K and tau.</p>", "K about 7 and tau 80 ms for the pretend motor.", "Where does the straight line cross zero?", { why: "With a model you can design on paper." })
      ],
      quiz: [Q("At which part of its final speed is a motor after one time constant?", ["50%", "63%", "95%"], 1, "Like an RC circuit.")],
      challenge: "Do it with a wheel on the shaft." },
    { id: "deg-t2", after: 14, title: "Slow the loop down", summary: "Find the loop time at which a good controller goes wild.",
      skills: ["Sampled systems", "Poles in z", "Delay"], parts: ["Wokwi (Uno)", "Python (online or on your computer)", "Optional: motor with encoder, TB6612FNG"],
      online: { mode: "online", parts: [], note: "Everything runs in Wokwi with a pretend motor. Real parts are optional." },
      steps: [
        S("One step", "<p>τ = 80 ms, T = 80 ms. How much of its speed is left after one step?</p>", "37%.", "e to the power −1."),
        S("Prototype: seven loop times", "<p>Predict the limit, then let the sketch try seven loop times.</p>", "It breaks between 100 and 150 ms, and the theory says 126.", "Same gain each time.", { why: "It's why robots shake when the Wi-Fi is busy." })
      ],
      quiz: [Q("A pole at z = −1.1. What does the loop do?", ["Settles", "Swings more and more"], 1, "It's outside the circle.")],
      challenge: "Make 150 ms stable again." },
    { id: "deg-t3", after: 14, title: "Make it sing", summary: "Predict the gain and the tone at which a loop starts to swing by itself.",
      skills: ["Bode plots", "Gain margin", "Oscillation"], parts: ["Python (online or on your computer)", "Optional: Uno, three 10 kΩ, three 10 µF"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("By hand", "<p>1 ÷ (s³ + 5s² + 6s + 1): at which ω is it turned by 180°, and what's left?</p>", "ω = √6, and 1/29.", "Put in s = jω and make the j part zero."),
        S("Prototype: raise the gain", "<p>Kick the loop at gains from 10 to 45, and see when it stops dying away.</p>", "It starts at about 30, near 3.9 Hz.", "Look only at the last two seconds.", { why: "Squealing microphones and shaking robots are the same thing." })
      ],
      quiz: [Q("The gain at −180° is 0.25. How much more gain can you use?", ["4 times", "A quarter"], 0, "1 ÷ 0.25.")],
      challenge: "Swap in 4.7 kΩ and predict the tone." },
    { id: "deg-t4", after: 14, title: "A quarter turn to a specification", summary: "Choose two poles, work out Kp and Kd, and pass a test that marks itself.",
      skills: ["Root locus", "PD control", "Specifications"], parts: ["Wokwi (Uno)", "Python (online or on your computer)", "Optional: motor with encoder, TB6612FNG"],
      online: { mode: "online", parts: [], note: "Everything runs in Wokwi with a pretend motor. Real parts are optional." },
      steps: [
        S("From words to numbers", "<p>Overshoot below 10%, settled in 0.3 s. Which ζ and ω?</p>", "ζ above 0.6, and ζω above 13.", "Settling time is about 4 ÷ (ζω)."),
        S("Prototype: PASS", "<p>Work out Kp and Kd, and put them into the sketch.</p>", "PASS for both directions, settled in about 0.2 s.", "Compare your equation with s² + 2ζωs + ω².", { why: "Printers, camera gimbals and robot arms all do this." })
      ],
      quiz: [Q("What does Kd do to the poles?", ["Moves them to the left", "Moves them up"], 0, "More damping.")],
      challenge: "Halve the settling time." },
    { id: "deg-t5", after: 14, title: "Ball on a beam", summary: "Keep a rolling ball at any place you like on a tilting beam.",
      skills: ["PID", "Wind-up", "Double integrators"], parts: ["Wokwi (Uno)", "Optional: servo, Sharp distance sensor, 30 cm channel"],
      online: { mode: "online", parts: [], note: "The sketch has a pretend beam inside." },
      steps: [
        S("Two gains", "<p>1° gives 12.2 cm/s². You want ω = 2 and ζ = 0.8. Find Kp and Kd.</p>", "0.33 and 0.26.", "ω² ÷ A, and 2ζω ÷ A."),
        S("Prototype: balance it", "<p>Tune it in the simulator, then on a real beam if you like.</p>", "It settles within a few seconds after each new target.", "D first, I last.", { why: "It's the step before a balancing robot." })
      ],
      quiz: [Q("What happens with P only?", ["It settles slowly", "It rolls to and fro for ever"], 1, "There's nothing that brakes it.")],
      challenge: "Two servos and a tray." },
    { id: "deg-w1", after: 14, title: "Decode AM and FM", summary: "Turn a radio wave into arrows, and read the message from their length or their turning.",
      skills: ["I and Q", "Demodulation", "FM threshold"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Everything runs in your browser." },
      steps: [
        S("Two arrows", "<p>(1, 0) and then (0.81, 0.59), 0.1 ms later. Which frequency is that?</p>", "1,000 Hz.", "36° is a tenth of a turn."),
        S("Prototype: two decoders", "<p>Write one line for AM and one for FM, then compare them in noise.</p>", "FM wins at a noise of 0.3 and loses at 1.0.", "abs() for one, phase() for the other.", { why: "Every phone and Wi-Fi chip starts like this." })
      ],
      quiz: [Q("Where's the message in FM?", ["In the arrow's length", "In how fast it turns"], 1, "Its length stays the same.")],
      challenge: "Listen to real stations on a WebSDR." },
    { id: "deg-w2", after: 14, title: "How wide is a signal?", summary: "Compare the radio space that four signals take, then measure real ones.",
      skills: ["Bandwidth", "Carson's rule", "Pulse shaping"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Python, and a real receiver on the web." },
      steps: [
        S("Predict", "<p>A 2.9 kHz voice in AM, and in FM with 5 kHz of swing. How wide?</p>", "5.8 kHz, and up to 15.8 kHz.", "2 × f, and 2 × (swing + f)."),
        S("Prototype: measure the air", "<p>Measure AM, SSB, Morse and FT8 on a waterfall.</p>", "About 9 kHz, 3 kHz, 150 Hz and 50 Hz.", "Zoom in until you see both edges.", { why: "Radio space is limited, and shared." })
      ],
      quiz: [Q("The same bits with rounded edges. How wide?", ["Wider", "Much narrower"], 1, "Edges are high frequencies.")],
      challenge: "Write a raised-cosine filter." },
    { id: "deg-w3", after: 14, title: "Where a link starts to fail", summary: "Count wrong bits on a light link while you move away.",
      skills: ["Bit error rate", "Noise floor", "Link distance"], parts: ["Python (online or on your computer)", "Optional: Uno, LED, phototransistor"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Guess", "<p>1 bit in 80 is wrong at 4 dB. How many at 8 dB?</p>", "1 in 5,000.", "It falls much faster than you'd think."),
        S("Prototype: find the edge", "<p>Send 1,000 bits at each distance and count the errors.</p>", "None for a long time, then everything fails within a few centimetres.", "Note the gap and the noise too.", { why: "It's why your Wi-Fi is either fine or useless." })
      ],
      quiz: [Q("The gap is 6 times the noise. How many bits go wrong?", ["About 1 in 700", "1 in 6"], 0, "The noise would have to be 3σ.")],
      challenge: "Send each bit three times." },
    { id: "deg-w4", after: 14, title: "A modem over light", summary: "Send text over a beam with preamble, sync, length and check.",
      skills: ["Manchester code", "Framing", "Clock recovery"], parts: ["Uno, LED, phototransistor"],
      online: { mode: "online", parts: [], note: "Do the paper part first. The sketch needs an LED and a phototransistor." },
      steps: [
        S("Draw a byte", "<p>Draw AB (hex) in Manchester code.</p>", "16 half bits, with one extra change at the end.", "1 is on-off, 0 is off-on."),
        S("Prototype: hello from the light", "<p>Send a sentence across the table and check it.</p>", "“check OK” after each message.", "LED and sensor must face each other.", { why: "Infrared remotes and fibre links are built the same way." })
      ],
      quiz: [Q("Why start with 1010…?", ["It's easy to remember", "There's only one change per bit, so the receiver can't lock on wrongly"], 1, "1111 has changes in the middle and in between.")],
      challenge: "Use a second Uno and cross the room." },
    { id: "deg-w5", after: 14, title: "Pack a sensor log", summary: "Write Huffman's code and shrink 2,000 readings nine times.",
      skills: ["Entropy", "Huffman coding", "Prediction"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Everything runs in your browser." },
      steps: [
        S("By hand", "<p>A 50%, B 25%, C 15%, D 10%. How long are the codes?</p>", "1, 2, 3 and 3 bits.", "Join the two rarest first."),
        S("Prototype: eight lines", "<p>Join the two rarest groups until one is left.</p>", "1.74 bits a reading, and every reading comes back.", "heapq keeps the rarest on top.", { why: "Less to send means longer battery life." })
      ],
      quiz: [Q("You pack a JPEG again. What happens?", ["It halves", "Hardly anything"], 1, "There's no surprise left to save.")],
      challenge: "Send the code table along too." },
    { id: "deg-f1", after: 15, title: "Draw the field of a magnet", summary: "Work out divergence and curl from tiny steps, then map a real magnet with a Hall sensor.",
      skills: ["Vector fields", "Divergence and curl", "Hall sensors"], parts: ["Python (online or on your computer)", "Optional: Uno, 49E Hall sensor, magnet"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Guess", "<p>A small magnet gives 25 mT at 2 cm. What does it give at 4 cm?</p>", "About 3 mT.", "It falls with the cube of the distance."),
        S("Prototype: a field meter", "<p>Measure at five distances, and multiply each by the distance cubed.</p>", "The products are about equal from 3 cm on.", "Measure from the middle of the magnet.", { why: "Compasses, motor sensors and lid switches all use it." })
      ],
      quiz: [Q("Where does a magnetic field begin?", ["At the north pole", "Nowhere"], 1, "Its lines are closed loops.")],
      challenge: "Three sensors at right angles measure the whole arrow." },
    { id: "deg-f2", after: 15, title: "Test Gauss's law", summary: "Add up the field through the walls of a box, wherever you put the charge.",
      skills: ["Flux", "Gauss's law", "Ampère's law"], parts: ["Python (online or on your computer)", "Optional: a phone with a light sensor"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Predict", "<p>1 nC in a box: how much flux comes out? And with the charge outside?</p>", "113 V·m, and 0.", "Q ÷ ε₀."),
        S("Prototype: 21,600 squares", "<p>Write the sum over six sides, then a walk round a wire.</p>", "113 for each box, and 12.57 µT·m for each path round the wire.", "Outwards counts as plus.", { why: "It's how field simulators check themselves." })
      ],
      quiz: [Q("The box gets twice as large. What happens to the flux?", ["Nothing", "It falls to a quarter"], 0, "More area, less field.")],
      challenge: "Do it with a ball in place of a box." },
    { id: "deg-f3", after: 15, title: "Catch a falling magnet", summary: "Predict the pulse from a coil with Faraday's law, then record a real one.",
      skills: ["Induction", "Lenz's law", "Flux from an area"], parts: ["Python (online or on your computer)", "Optional: Uno, enamelled wire, magnet"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Sketch it", "<p>A magnet falls through a coil. Draw the voltage.</p>", "One hump up, one down, and zero in the middle.", "It's the change that counts."),
        S("Prototype: a coil on a straw", "<p>Wind 200 turns, drop a magnet through, and compare the two areas.</p>", "Different heights, the same area.", "Scrape the varnish off the wire's ends.", { why: "Generators, pickups and card readers work like this." })
      ],
      quiz: [Q("Why is the second pulse taller?", ["The magnet is faster by then", "The coil is stronger on that side"], 0, "Faster change, more voltage.")],
      challenge: "Get g from two coils." },
    { id: "deg-f4", after: 15, title: "A touch key from foil", summary: "Notice a finger with one resistor and a stopwatch, then measure ε₀ with paper and foil.",
      skills: ["Capacitance", "Permittivity", "RC timing"], parts: ["Wokwi (Uno)", "Optional: 1 MΩ, foil, paper"],
      online: { mode: "online", parts: [], note: "The sketch has a pretend finger inside." },
      steps: [
        S("Paper and foil", "<p>A5 foil on both sides of 0.1 mm of paper. What's the capacitance?</p>", "About 8 nF.", "ε₀ × 3 × area ÷ gap."),
        S("Prototype: touch it through paper", "<p>Measure picofarads and light an LED at a touch.</p>", "5 to 20 pF for a finger through paper.", "Average 200 measurements.", { why: "Every phone screen does this." })
      ],
      quiz: [Q("The gap doubles. What happens to C?", ["It halves", "It doubles"], 0, "C = εA ÷ d.")],
      challenge: "Use it as a water level meter." },
    { id: "deg-f5", after: 15, title: "Wind a coil and predict it", summary: "Work out a coil's inductance before you wind it, then time its ring.",
      skills: ["Inductance", "Wheeler's rule", "Resonance"], parts: ["Python (online or on your computer)", "LTspice", "Optional: Uno, enamelled wire, 100 nF"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Three times the turns", "<p>A coil has 90 µH. Three times the turns on the same length?</p>", "810 µH.", "The square of the turns."),
        S("Prototype: 50 turns", "<p>Predict, wind, measure. Then put a bolt inside.</p>", "Within 10% of your prediction.", "A short coil counts as 0.9 r longer than it is.", { why: "You'll need coils in radios, chargers and metal detectors." })
      ],
      quiz: [Q("An aluminium rod goes into the coil. What does L do?", ["Rises", "Falls"], 1, "Eddy currents work against the field.")],
      challenge: "Work out Q from the ring." },
    { id: "deg-f6", after: 15, title: "Echoes in a cable", summary: "Watch a pulse come back from an open end, a short circuit and a bad match.",
      skills: ["Characteristic impedance", "Reflections", "Termination"], parts: ["Python (online or on your computer)", "LTspice", "Optional: a rope"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Three ends", "<p>50 Ω cable. How large is the echo from an open end, a short circuit and 75 Ω?</p>", "+1, −1 and +0.2.", "(Z − 50) ÷ (Z + 50)."),
        S("Prototype: cure the ringing", "<p>A 5 V signal reaches 7.14 V at the end of a cable. Fix it with one resistor.</p>", "5.00 V from the first moment.", "The source should match the cable.", { why: "Fast boards and long LED strips need this." })
      ],
      quiz: [Q("The echo is upside down. What's at the end?", ["Something above 50 Ω", "Something below 50 Ω"], 1, "A negative reflection.")],
      challenge: "Find a break in a cable by the time of its echo." },
    { id: "deg-f8", after: 15, title: "A radar that knows you're there", summary: "Find echoes with a chirp and an FFT, then read a real presence sensor.",
      skills: ["FMCW radar", "Doppler", "Parsing serial frames"], parts: ["Wokwi (XIAO ESP32-S3)", "Python (online or on your computer)", "Optional: LD2410C radar module"],
      online: { mode: "online", parts: [], note: "The sketch makes up the radar's reports by itself." },
      steps: [
        S("Detail", "<p>A radar sweeps over 250 MHz. How close may two people stand?</p>", "0.6 m.", "c ÷ (2 × bandwidth)."),
        S("Prototype: a presence light", "<p>Decode the module's reports byte by byte, and refuse the damaged ones.</p>", "The LED follows you, without flicker.", "Low byte first.", { why: "Smart lamps, cars and alarm systems use it." })
      ],
      quiz: [Q("What gives finer detail?", ["More power", "More bandwidth"], 1, "Power gives range.")],
      challenge: "Count your breaths." },
    { id: "deg-q1", after: 15, title: "Design a 12 V to 5 V converter", summary: "Choose duty, coil and capacitor for a buck converter, then measure a real one.",
      skills: ["Buck converters", "Ripple", "Efficiency"], parts: ["LTspice", "Optional: MP1584 module, 7805, multimeter"],
      online: { mode: "online", parts: [], note: "Simulate it in LTspice. The parts are optional." },
      steps: [
        S("Ripple", "<p>12 V to 5 V, 100 kHz, 47 µH. How much does the coil's current swing?</p>", "0.62 A.", "(12 − 5) × 0.417 ÷ (f × L)."),
        S("Prototype: starve the coil", "<p>Simulate it, then use a coil of 10 µH and a light load.</p>", "The output climbs well above 5 V.", "Look at the coil's current.", { why: "Every gadget with a battery has one of these." })
      ],
      quiz: [Q("How much heat does a 7805 make from 12 V at 1 A?", ["0.5 W", "7 W"], 1, "7 V × 1 A.")],
      challenge: "Redesign it for 500 kHz." },
    { id: "deg-q2", after: 15, title: "5 V from two AA cells", summary: "Boost 3 V to 5 V, and find out why more duty isn't always more.",
      skills: ["Boost converters", "Efficiency curves", "Battery resistance"], parts: ["LTspice", "Optional: MT3608 module, AA cells, multimeter"],
      online: { mode: "online", parts: [], note: "Simulate it in LTspice. The parts are optional." },
      steps: [
        S("Predict", "<p>3 V in, 5 V and 0.2 A out, 90%. What do the cells give?</p>", "0.37 A.", "Power in = power out ÷ 0.9."),
        S("Prototype: turn it up", "<p>Try duties up to 0.95, then measure a module at four loads.</p>", "15.5 V at 0.9, and less at 0.95.", "Watch the battery's current.", { why: "Torches, badges and power banks need it." })
      ],
      quiz: [Q("A booster has no load and no feedback. What happens?", ["Nothing", "Its voltage climbs"], 1, "Each pulse adds energy.")],
      challenge: "Build a controller that never goes past the peak." },
    { id: "deg-q3", after: 15, title: "Test a small transformer", summary: "See how a transformer trades volts for amps and disguises a load.",
      skills: ["Turns ratio", "Reflected impedance", "Magnetising current"], parts: ["LTspice", "Optional: Uno, 600:600 Ω audio transformer"],
      online: { mode: "online", parts: [], note: "Simulate it in LTspice. The parts are optional." },
      steps: [
        S("Disguise", "<p>8 Ω behind a 10:1 transformer. What does the source see?</p>", "800 Ω.", "The square of the ratio."),
        S("Prototype: 50 to 2,000 Hz", "<p>Measure both sides of a real one, with and without load.</p>", "It works well above 200 Hz and fades at 50.", "Never put DC on a winding for long.", { why: "Audio gear, chargers and Ethernet sockets have them." })
      ],
      quiz: [Q("Does a transformer pass DC?", ["Yes", "No"], 1, "No change, no voltage.")],
      challenge: "Work out its inductance from the drop at 50 Hz." },
    { id: "deg-q4", after: 15, title: "Three phases", summary: "Why three wires are enough, and what a broken neutral does.",
      skills: ["Three-phase supplies", "Star and delta", "Phasors"], parts: ["Python (online or on your computer)", "Optional: Uno, resistors, capacitors"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Neutral", "<p>Three equal heaters with 10 A each. How much flows in the neutral?</p>", "0 A.", "Three arrows at 120° cancel."),
        S("Prototype: a star that stands still", "<p>Make three slow phases at 5 V, and measure the common point.</p>", "It stays at 2.5 V until you remove a load.", "A third of a turn between them.", { why: "It's how all large machines and wall boxes are fed." })
      ],
      quiz: [Q("The neutral breaks. Which load gets too much?", ["The largest", "The smallest"], 1, "The common point moves towards the strong loads.")],
      challenge: "Add a third harmonic to each phase." },
    { id: "deg-q5", after: 15, title: "A field that turns", summary: "Add three coils' fields, then spin a compass with coils that don't move.",
      skills: ["Rotating fields", "Slip", "Torque curves"], parts: ["Python (online or on your computer)", "Optional: Uno, L293D, wire, bolts, compass"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Slip", "<p>The field turns at 1,500 rpm and the rotor at 1,440. How much slip is that?</p>", "4%.", "60 ÷ 1,500."),
        S("Prototype: three coils", "<p>Wind three coils and let a needle follow the field.</p>", "It follows in both directions.", "If it only trembles, one coil is the wrong way round.", { why: "Lifts, pumps, trains and electric cars." })
      ],
      quiz: [Q("Swap two of the three wires. What happens?", ["It stops", "It turns the other way"], 1, "The order of the phases is reversed.")],
      challenge: "Switch the coils by a Hall sensor." },
    { id: "deg-q6", after: 15, title: "Run a power grid", summary: "Keep a town supplied when the voltage sags and a line fails.",
      skills: ["Load flow", "Reactive power", "N − 1"], parts: ["Python (online or on your computer)", "Optional: resistors, AA cells, multimeter"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("MVA", "<p>80 MW and 60 MVAr. What must the line carry?</p>", "100 MVA.", "Pythagoras."),
        S("Prototype: save the town", "<p>Lift its voltage with capacitors, then lose a line and stay below 100%.</p>", "Voltage at 0.98, line at 98%.", "No generator can get 120 MW through a line for 100.", { why: "Batteries and solar roofs change this right now." })
      ],
      quiz: [Q("The town's voltage is low. What helps most?", ["More power from far away", "Capacitors in the town"], 1, "Reactive power doesn't travel well.")],
      challenge: "Add a fourth node." },
    { id: "deg-y1", after: 15, title: "Balance it in a simulation", summary: "Find four gains that keep a two-wheeled robot up through a hundred knocks.",
      skills: ["State feedback", "Inverted pendulum", "Choosing parts from a model"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Everything runs in your browser." },
      steps: [
        S("Which way?", "<p>The robot leans to the right. Where do the wheels go?</p>", "To the right, under it.", "Balance a broom on your hand."),
        S("Prototype: four gains", "<p>Add one gain at a time, and note what each one cures.</p>", "25 of 25 stand after a knock of 150 degrees/s.", "The sign for speed feels wrong. Try both.", { why: "Rockets and self-balancing scooters do the same." })
      ],
      quiz: [Q("It stands, but wanders off. Which gain is missing?", ["Lean", "Place"], 1, "Nothing tells it where it belongs.")],
      challenge: "Make it twice as tall." },
    { id: "deg-y2", after: 15, title: "Build the balancing robot", summary: "The same gains in a real loop, 200 times a second.",
      skills: ["Sensor fusion", "Real-time loops", "Encoders"], parts: ["Wokwi (XIAO ESP32-S3)", "Optional: motors with encoders, DRV8833, MPU6050"],
      online: { mode: "online", parts: [], note: "The sketch has a pretend robot inside." },
      steps: [
        S("Two sensors", "<p>Why isn't an accelerometer enough to find “down”?</p>", "It also feels the push of the wheels.", "Think of a bus that brakes."),
        S("Prototype: let go of it", "<p>Check four signs, measure two numbers, and put in your gains.</p>", "It stands for a minute.", "Most robots that fall have a wrong sign.", { why: "It's the heart of this year's project." })
      ],
      quiz: [Q("A sensor goes silent. What must the motors do?", ["Go on", "Stop"], 1, "It no longer knows which way is up.")],
      challenge: "Let it stand up by itself." },
    { id: "deg-y3", after: 15, title: "A live page, and who may use it", summary: "Show the robot's lean on your phone, then try to break in.",
      skills: ["Web server on a chip", "Threat models", "Rate limits"], parts: ["XIAO ESP32-S3 (real)"],
      online: { mode: "online", parts: [], note: "You need a bare board and a phone, and no robot." },
      steps: [
        S("Arrows from outside", "<p>List four ways in which a stranger could disturb the robot.</p>", "Join its Wi-Fi, guess the PIN, send wild numbers, flood it.", "Look at each arrow that comes from outside."),
        S("Prototype: attack it", "<p>Send nonsense, guess the PIN, flood the page.</p>", "It refuses, pauses for 30 s, and keeps balancing.", "Only ever attack your own devices.", { why: "Anything with a radio needs this review." })
      ],
      quiz: [Q("Who may press STOP?", ["Whoever has the PIN", "Everybody"], 1, "Safety first.")],
      challenge: "Replace the PIN by a token." },
    { id: "deg-h1", after: 17, title: "Copy a current", summary: "Compare three current mirrors, then build one and upset it with a warm finger.",
      skills: ["Current mirrors", "Output resistance", "Matching"], parts: ["LTspice (free)", "Optional: 2 × 2N3904, resistors"],
      online: { mode: "online", parts: [], note: "Simulate it in LTspice. The parts are optional." },
      steps: [
        S("Guess", "<p>A mirror gives 1 mA at 1 V. What does it give at 10 V?</p>", "About 1.11 mA.", "A transistor isn't a perfect current source."),
        S("Prototype: two transistors", "<p>Build a mirror and change its load from 1 to 2.2 kΩ.</p>", "The current hardly changes.", "Join one collector to both bases.", { why: "Every op-amp has several of these inside." })
      ],
      quiz: [Q("Why do chip designers like mirrors?", ["Equal transistors are easy, exact resistors aren't", "They look nice"], 0, "Likeness is what a chip does best.")],
      challenge: "Make one that gives a quarter of its input." },
    { id: "deg-h2", after: 17, title: "Only the difference counts", summary: "Tip the balance between two transistors that share one current.",
      skills: ["Differential pair", "Transconductance", "Offset voltage"], parts: ["LTspice (free)", "Optional: 2 × 2N3904, resistors, potentiometer"],
      online: { mode: "online", parts: [], note: "Simulate it in LTspice. The parts are optional." },
      steps: [
        S("Predict", "<p>1 mA is shared by two equal transistors with equal inputs. How much for each?</p>", "0.5 mA.", "Nobody has an advantage."),
        S("Prototype: a pair", "<p>Balance it with a potentiometer, then measure its gain.</p>", "A few mV in, hundreds of mV out.", "Use the meter's 200 mV range.", { why: "It sits at the front of nearly every op-amp." })
      ],
      quiz: [Q("Both inputs go up by 1 V. What does the output do?", ["Hardly anything", "It goes up by 77 V"], 0, "The pair sees only the difference.")],
      challenge: "Put a current mirror on top in place of both resistors." },
    { id: "deg-h3", after: 17, title: "An op-amp from seven transistors", summary: "Find out why an op-amp needs a tiny capacitor that nobody asked for.",
      skills: ["CMOS op-amp", "Phase margin", "Slew rate"], parts: ["LTspice (free)"],
      online: { mode: "online", parts: [], note: "It all happens in LTspice." },
      steps: [
        S("Name the parts", "<p>Find the pair, the mirrors and the second stage in the netlist.</p>", "Seven transistors, each with a job.", "The pair has the two inputs."),
        S("Prototype: make it ring", "<p>Shrink the capacitor from 3 pF to 0.3 pF and look at a step.</p>", "It overshoots.", "Less capacitor means less phase margin.", { why: "Each datasheet number of an op-amp comes from choices like these." })
      ],
      quiz: [Q("20 µA fill 3 pF. How fast does the output climb?", ["6.7 V/µs", "0.15 V/µs"], 0, "I ÷ C.")],
      challenge: "Reach 10 MHz with 70° of margin." },
    { id: "deg-h4", after: 17, title: "Two ways to be fast", summary: "Compare voltage and current feedback, then find the limit of a real op-amp.",
      skills: ["Gain-bandwidth", "Current feedback", "Choosing op-amps"], parts: ["LTspice (free)", "Optional: MCP6002, oscilloscope"],
      online: { mode: "online", parts: [], note: "Simulate it in LTspice. The parts are optional." },
      steps: [
        S("Predict", "<p>100 MHz of gain-bandwidth, at a gain of 11. How fast?</p>", "9.1 MHz.", "Divide."),
        S("Prototype: a real one", "<p>Find the frequency at which an MCP6002 with a gain of 11 has lost 3 dB.</p>", "About 90 kHz.", "1 MHz ÷ 11.", { why: "The wrong op-amp ruins a good circuit." })
      ],
      quiz: [Q("What sets the speed of a current-feedback op-amp?", ["The gain", "The feedback resistor"], 1, "And the gain is set by the other one.")],
      challenge: "Get a gain of 100 at 1 MHz from 20 MHz op-amps." },
    { id: "deg-h5", after: 17, title: "A resistor that isn't there", summary: "Swing a small capacitor back and forth, and it behaves like 100 kΩ.",
      skills: ["Switched capacitors", "Charge pumps", "Clocks with a gap"], parts: ["LTspice (free)", "Optional: Uno, CD4066, two capacitors"],
      online: { mode: "online", parts: [], note: "Simulate it in LTspice. The parts are optional." },
      steps: [
        S("Predict", "<p>10 nF swing 1,000 times a second. Which resistor is that?</p>", "100 kΩ.", "1 ÷ (f × C)."),
        S("Prototype: let the Uno check it", "<p>Drive a CD4066 at four speeds and time how a capacitor fills.</p>", "Twice the speed, half the resistance.", "Never close both switches at once.", { why: "It's in filters, touch keys and flash chips." })
      ],
      quiz: [Q("How do you tune a switched-capacitor filter?", ["With its clock", "With a screwdriver"], 0, "The clock sets the resistance.")],
      challenge: "Make −5 V with the two spare switches." },
    { id: "deg-i1", after: 17, title: "Read a filter from a map", summary: "Tell from a few points what a filter stops, what it loves, and if it blows up.",
      skills: ["z-transform", "Poles and zeros", "Stability"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Place it", "<p>1,000 samples a second. At which angle does 250 Hz sit?</p>", "90°.", "The full circle is 1,000 Hz."),
        S("Prototype: your own trap", "<p>Place zeros at 100 and 200 Hz.</p>", "Both tones are gone, and the rest is still there.", "Put a pole just behind each zero.", { why: "The map makes filter design something you can see." })
      ],
      quiz: [Q("A pole sits at 1.01. What happens?", ["It rings for a long time", "It grows without end"], 1, "Outside the circle, each echo is louder.")],
      challenge: "Make a bell that rings for exactly one second." },
    { id: "deg-i2", after: 17, title: "A filter that keeps the shape", summary: "Design a low-pass that delays every tone by the same 30 samples.",
      skills: ["FIR design", "Windows", "Linear phase"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Predict", "<p>61 taps, the same from both ends. How late is the output?</p>", "30 samples.", "The middle one."),
        S("Prototype: clean a wave", "<p>Remove a whistle from three tones, and compare the shape.</p>", "The same within 0.001, 30 samples late.", "Fade the ends with a window.", { why: "An ECG or a data bit must keep its shape." })
      ],
      quiz: [Q("What does a window cost?", ["A wider slope", "Twice the work"], 0, "You trade steepness for silence.")],
      challenge: "Reach 40 dB at 1,600 Hz with 41 taps." },
    { id: "deg-i3", after: 17, title: "Bass and treble", summary: "Build both knobs of an amplifier from ten numbers, then ruin them by rounding.",
      skills: ["IIR filters", "Biquads", "Rounding"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Predict", "<p>+12 dB of bass. How many times larger does the wave get?</p>", "4 times.", "20 dB is 10 times, 6 dB is 2 times."),
        S("Prototype: two knobs", "<p>Write the three lines of a biquad and measure the curve.</p>", "+6 dB exactly at the corner.", "The order of the lines matters.", { why: "Every equaliser you've used is made of these." })
      ],
      quiz: [Q("Rounding pushed a pole onto the circle. What helps?", ["More bits", "A louder signal"], 0, "Or fewer samples a second.")],
      challenge: "Add a knob for the middle." },
    { id: "deg-i4", after: 17, title: "A tuner for six strings", summary: "Write an FFT in six lines, and use the phase to hear between the bars.",
      skills: ["FFT", "Phase", "Fixed-point sums"], parts: ["Python (online or on your computer)", "Optional: Uno, microphone module"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Predict", "<p>2,000 samples a second, 256 points. How far apart are the bars?</p>", "7.8 Hz.", "Divide."),
        S("Prototype: a tuner", "<p>Run it on an Uno with a microphone, and tune a string.</p>", "Within a few cents of an app.", "Damp the other strings.", { why: "The same trick is in vocal effects and radar." })
      ],
      quiz: [Q("Your tuner is an octave too high. Why?", ["The overtone is louder than the note", "The battery is low"], 0, "Look at half the frequency too.")],
      challenge: "Tune a ukulele." },
    { id: "deg-i5", after: 17, title: "An echo in two kilobytes", summary: "Drop three samples in four without damage, and get them back.",
      skills: ["Decimation", "Interpolation", "Real-time audio"], parts: ["Python (online or on your computer)", "Optional: Uno, small speaker"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Predict", "<p>You keep one sample in four out of 16,000. Where does 3,000 Hz end up?</p>", "At 1,000 Hz.", "It folds at 2,000 Hz."),
        S("Prototype: a plucked string", "<p>Play it with an echo, with and without the filters.</p>", "You can hear the difference in the echo.", "Start with the volume at its lowest.", { why: "Effects, phones and audio converters all change rates." })
      ],
      quiz: [Q("What comes first when you lower the rate?", ["Filter", "Drop samples"], 0, "Afterwards it's too late.")],
      challenge: "Turn the echo into a chorus." },
    { id: "deg-j1", after: 17, title: "See your own pulse", summary: "Find each heartbeat in a noisy wave of light.",
      skills: ["PPG", "Peak detection", "Filters"], parts: ["Wokwi (Uno)", "Optional: pulse sensor module"],
      online: { mode: "online", parts: [], note: "Try the program with its pretend signal first. The parts come second." },
      steps: [
        S("Predict", "<p>850 ms between two beats. What's the rate?</p>", "About 71 a minute.", "60 ÷ 0.85."),
        S("Prototype: your finger", "<p>Read your pulse with the laptop on its battery, and check it at your wrist.</p>", "Within 3 or 4 beats.", "Rest the finger, don't press.", { why: "It's the start of every fitness watch." })
      ],
      quiz: [Q("Your sensor shows twice the real rate. Why?", ["It counts the small second bump", "The LED is too bright"], 0, "Raise the threshold.")],
      challenge: "Draw your breathing from the gaps." },
    { id: "deg-j2", after: 17, title: "A millivolt under a volt of hum", summary: "Simulate the amplifier that can hear a heart beside a wall socket.",
      skills: ["Instrumentation amplifier", "CMRR", "Electrodes"], parts: ["LTspice (free)"],
      online: { mode: "online", parts: [], note: "Simulation only. Nothing goes on your skin." },
      steps: [
        S("Predict", "<p>R is 50 kΩ and RG 1 kΩ. What's the gain?</p>", "101.", "1 + 2R ÷ RG."),
        S("Prototype: find the leak", "<p>Feed in only hum, and find out what lets it through.</p>", "The unequal skin, not the amplifier.", "Make both sides equal and try again.", { why: "It explains gel, shielded cables and the third electrode." })
      ],
      quiz: [Q("May you build this and stick it on?", ["Yes, at 5 V nothing can happen", "No, it needs isolation that holds even if a part fails"], 1, "One broken charger would be enough.")],
      challenge: "Add a driven right leg." },
    { id: "deg-j3", after: 17, title: "How salty is it?", summary: "Measure the salt in a glass with two screws and one resistor.",
      skills: ["Conductivity", "Calibration", "Alternating current"], parts: ["Wokwi (Uno)", "Optional: 2 steel screws, salt, scales"],
      online: { mode: "online", parts: [], note: "Try the program with its pretend signal first. The parts come second." },
      steps: [
        S("Predict", "<p>Twice as much salt. What happens to the resistance?</p>", "It nearly halves.", "Twice as many charges."),
        S("Prototype: kitchen lab", "<p>Calibrate with 10 g of salt a litre, then test tap water and juice.</p>", "Tap water: 0.1 to 0.8 mS/cm.", "Always dip to the same depth.", { why: "Sweat sensors and aquarium meters work this way." })
      ],
      quiz: [Q("Why does the current turn round?", ["Otherwise charges pile up and gas forms", "To save power"], 0, "You'd measure the pile.")],
      challenge: "Correct for temperature." },
    { id: "deg-j4", after: 17, title: "A risk file for something you wear", summary: "Rate every danger, and let a program catch the fixes you haven't tested.",
      skills: ["Risk analysis", "Medical rules", "Testing"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it in your browser. Then write a file for a build of your own." },
      steps: [
        S("Rate two", "<p>A hot cell (4 × 3) or a scratchy strap (2 × 4). Which first?</p>", "The cell.", "Multiply."),
        S("Prototype: a real file", "<p>List ten dangers of one of your wearables, and fix the worst.</p>", "No “STOP” is left, and each fix has a test.", "Design first, then guard, then warn.", { why: "Buyers, clubs and customs ask for this." })
      ],
      quiz: [Q("Which fix is the weakest?", ["A label", "A guard", "A better design"], 0, "People don't read labels.")],
      challenge: "Ask a friend for an eleventh danger." },
    { id: "deg-j5", after: 17, title: "A pulse band that sleeps", summary: "From 17 hours of battery life to nearly a month.",
      skills: ["Energy budget", "Deep sleep", "Honest data"], parts: ["Wokwi (XIAO ESP32-S3)", "Optional: MAX30102, 3×AAA holder"],
      online: { mode: "online", parts: [], note: "Try the program with its pretend signal first. The parts come second." },
      steps: [
        S("Predict", "<p>45 mA from 1,000 mAh, 80% usable. How long?</p>", "18 hours.", "800 ÷ 45."),
        S("Prototype: wear it", "<p>Run it from AAA cells for a day and compare it with your own count.</p>", "Within 5 beats when you sit still.", "Never batteries and USB at once.", { why: "Each of your wearables needs this sum." })
      ],
      quiz: [Q("It misses a beat. What should it show?", ["A slightly low number", "No number"], 1, "No number is better than a wrong one.")],
      challenge: "Let it last a year." },
    { id: "deg-k1", after: 17, title: "Teach it, and don't fool yourself", summary: "A program that seems 92% right drops to 84% when you ask it fairly.",
      skills: ["Labelled data", "Honest splits", "Precision and recall"], parts: ["Python (online or on your computer)", "Optional: XIAO ESP32-S3, MPU6050"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Predict", "<p>A rare event happens 10 times in 1,000. A program always says “no”. How accurate is it?</p>", "99%, and it's useless.", "990 ÷ 1,000."),
        S("Prototype: your own data", "<p>Record 20 examples each of three gestures, from more than one person.</p>", "A file with a label in every line.", "Mix the order and the conditions.", { why: "What you collect decides more than which model you use." })
      ],
      quiz: [Q("How do you split the data for a product for strangers?", ["By person", "At random"], 0, "Strangers are new people.")],
      challenge: "Add a fourth gesture that looks like one of the others." },
    { id: "deg-k2", after: 17, title: "Break a model on purpose", summary: "Give a curve too many knobs, watch it go wild, then tame it.",
      skills: ["Overfitting", "Regularisation", "Cross-validation"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Predict", "<p>15 points and a curve with 13 knobs. How large is its error on new points?</p>", "Enormous.", "It fits the noise."),
        S("Prototype: tame it", "<p>Find the penalty that works best, without looking at the test data.</p>", "About 0.01, and an error near 0.39.", "Cut the data into five parts.", { why: "It's the most common mistake in machine learning." })
      ],
      quiz: [Q("How often may you use the test data?", ["Once, at the end", "After each change"], 0, "Otherwise they become part of the learning.")],
      challenge: "Find out how many points make degree 12 harmless without a penalty." },
    { id: "deg-k3", after: 17, title: "A brain with 33 numbers", summary: "Write a small neural network from nothing and teach it to see a ring.",
      skills: ["Neural networks", "Backpropagation", "Quantisation"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Predict", "<p>2 inputs, 8 cells, 1 output. How many weights?</p>", "33.", "24 + 9."),
        S("Prototype: teach it", "<p>Write the backward pass, check it with tiny steps, and train it.</p>", "More than 80% right on new points.", "If it learns nothing, check the slopes first.", { why: "Large models learn in the very same way." })
      ],
      quiz: [Q("What do you need to store on the chip?", ["The weights", "The learning data"], 0, "The learning happened elsewhere.")],
      challenge: "Get to 90% with fewer than 60 weights." },
    { id: "deg-k4", after: 17, title: "Clap on, whistle off", summary: "Two features, three numbers, and an Uno that tells sounds apart.",
      skills: ["Support vector machines", "Features", "Sound"], parts: ["Python (online or on your computer)", "Optional: Uno, microphone module"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Predict", "<p>A clap or a whistle: which one crosses zero more often?</p>", "The whistle.", "It's a high, steady tone."),
        S("Prototype: a listening lamp", "<p>Train the line and copy its three numbers to an Uno.</p>", "It answers correctly at least 8 times out of 10.", "Scale the features with the numbers from learning.", { why: "The same idea wakes a smart speaker." })
      ],
      quiz: [Q("Why the widest gap?", ["It leaves room for new points", "It's the fastest"], 0, "New data always differ a little.")],
      challenge: "Add a third class: a finger snap." },
    { id: "deg-k5", after: 17, title: "It learns while you watch", summary: "Show a XIAO each gesture a few times, and it knows them at once.",
      skills: ["Nearest neighbours", "PCA", "Clustering"], parts: ["Python (online or on your computer)", "Wokwi (XIAO ESP32-S3)", "Optional: MPU6050"],
      online: { mode: "online", parts: [], note: "Try the program with its pretend signal first. The parts come second." },
      steps: [
        S("Predict", "<p>The three nearest say: circle, circle, shake. What's the answer?</p>", "Circle.", "They vote."),
        S("Prototype: teach it live", "<p>Teach it three gestures, five times each, and test it.</p>", "At least 8 of 10 right.", "Always hold the sensor the same way round.", { why: "A glove or a wand that learns its wearer." })
      ],
      quiz: [Q("What does the glove say to a movement it has never seen?", ["The nearest one", "“I don't know that one”"], 1, "Check the distance, not only the vote.")],
      challenge: "Let it use its answer to switch the colour of an LED." },
    { id: "deg-l1", after: 17, title: "A sensor that posts", summary: "Build a message of 22 bytes by hand, and let a XIAO send it.",
      skills: ["MQTT", "Topics", "Last will"], parts: ["Python (online or on your computer)", "Wokwi (XIAO ESP32-S3)", "Optional: a light sensor"],
      online: { mode: "online", parts: [], note: "Try the program with its pretend signal first. The parts come second." },
      steps: [
        S("Predict", "<p>Does house/+/temp match house/attic/box/temp?</p>", "No.", "A + is exactly one level."),
        S("Prototype: pull the plug", "<p>Let your board post, then cut its power.</p>", "After a while, the broker posts “offline”.", "Use a topic name that nobody else has.", { why: "Most home automation speaks MQTT." })
      ],
      quiz: [Q("Why does a sensor post, and not call each listener?", ["It sends once, whoever listens", "It's more secret"], 0, "The broker does the copying.")],
      challenge: "Let a second board show the value on an LED." },
    { id: "deg-l2", after: 17, title: "A synthesiser with proof", summary: "Show on paper that the sound never stutters, then build it.",
      skills: ["Scheduling", "Worst case", "Audio"], parts: ["Python (online or on your computer)", "Wokwi (XIAO ESP32-S3)", "Optional: MAX98357A, speaker"],
      online: { mode: "online", parts: [], note: "Try the program with its pretend signal first. The parts come second." },
      steps: [
        S("Predict", "<p>256 samples at 44,100 a second. How long do you have for each block?</p>", "5.8 ms.", "Divide."),
        S("Prototype: play it", "<p>Run the tasks and compare the measured times with your sums.</p>", "Never later than you worked out.", "Shortest period first.", { why: "Drones, brakes and medical pumps need such a proof." })
      ],
      quiz: [Q("Which task gets the highest priority?", ["The one with the shortest period", "The one you care about most"], 0, "No fixed order does better.")],
      challenge: "Add a second voice and prove that it still fits." },
    { id: "deg-o1", after: 17, title: "Weigh with a ruler", summary: "A bridge shows a change of a tenth of a percent.",
      skills: ["Strain gauges", "Wheatstone bridge", "Calibration"], parts: ["LTspice (free)", "Optional: Uno, load cell with HX711"],
      online: { mode: "online", parts: [], note: "Simulate it in LTspice. The parts are optional." },
      steps: [
        S("Predict", "<p>One gauge at 1,000 microstrain, 5 V. How many mV?</p>", "2.5 mV.", "5 × 2 × 0.001 ÷ 4."),
        S("Prototype: a scale", "<p>Calibrate with a known weight, then weigh something else.</p>", "Within a few grams.", "Water is a good weight: 100 ml is 100 g.", { why: "Every electronic scale works like this." })
      ],
      quiz: [Q("Why two gauges and not one?", ["Heat cancels out", "It looks better"], 0, "And the signal doubles.")],
      challenge: "Tell two coins apart by their weight." },
    { id: "deg-o2", after: 17, title: "One bit is enough", summary: "Build a 14-bit converter from two resistors and a capacitor.",
      skills: ["Oversampling", "Noise shaping", "Sigma-delta"], parts: ["Python (online or on your computer)", "Optional: Uno, resistors, capacitors"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. The parts are optional." },
      steps: [
        S("Predict", "<p>How many readings do you average for four more bits?</p>", "256.", "4 for each bit."),
        S("Prototype: the converter", "<p>Let the Uno flip one pin and count.</p>", "Within about 1% of your multimeter.", "Compare with your meter, not with the setting.", { why: "Your phone's microphone works this way." })
      ],
      quiz: [Q("The input is steady, with no noise. What does averaging bring?", ["Nothing", "More bits"], 0, "The same number again and again.")],
      challenge: "Watch a temperature move by a tenth of a degree." },
    { id: "deg-o3", after: 17, title: "A counter that beats its own ruler", summary: "Three ways to measure a frequency, and one that's always good.",
      skills: ["Frequency", "Reciprocal counting", "Quartz"], parts: ["Uno", "1 wire"],
      online: { mode: "online", parts: [], note: "Try the program with its pretend signal first. The parts come second." },
      steps: [
        S("Predict", "<p>You count 50 Hz for one second. How large is an error of one?</p>", "2%.", "1 of 50."),
        S("Prototype: compare all three", "<p>Feed it slow and fast signals, and note which method wins.</p>", "The reciprocal one is always as good as the best.", "Join the test pin to the input.", { why: "Many sensors give a frequency." })
      ],
      quiz: [Q("Why can't the test signal show the quartz's error?", ["It comes from the same quartz", "It's too slow"], 0, "Both are wrong by the same factor.")],
      challenge: "Find out how far off your board is, with a watch and a whole day." },
    { id: "deg-o4", after: 17, title: "A meter that knows its own faults", summary: "Find an echo in noise, then build a meter that checks itself.",
      skills: ["Correlation", "Reflectometry", "Self-calibration"], parts: ["Python (online or on your computer)", "Uno", "A few resistors and capacitors"],
      online: { mode: "online", parts: [], note: "Try the program with its pretend signal first. The parts come second." },
      steps: [
        S("Predict", "<p>An echo comes back after 100 ns, at 200 m each µs. How far is the break?</p>", "10 m.", "There and back."),
        S("Prototype: the bench meter", "<p>Measure a battery, a resistor and a capacitor, each with its doubt.</p>", "Your multimeter's value lies inside the range.", "Only for batteries, never for mains.", { why: "A tool you'll use for every later build." })
      ],
      quiz: [Q("How does the Uno find out its own supply voltage?", ["It measures its inner reference", "It asks the USB port"], 0, "The reference hardly changes.")],
      challenge: "Add a page that warns when a battery is nearly empty." },
    { id: "deg-u1", after: 17, title: "LEDs that look like memory", summary: "Build a block that a processor sees as four addresses.",
      skills: ["Buses", "Registers", "Verilog"], parts: ["EDA Playground in your browser (free)"],
      online: { mode: "online", parts: [], note: "All in the browser, with a test that marks it." },
      steps: [
        S("Predict", "<p>The block begins at 0x40000100, and BRIGHT has the offset 04. Which address is that?</p>", "0x40000104.", "Base plus offset."),
        S("Prototype: the block", "<p>Write the reads, the writes and the light, until the test says PASS.</p>", "9 right, 0 wrong.", "Read the name first. If it's wrong, all is wrong.", { why: "Every chip you've ever used is controlled this way." })
      ],
      quiz: [Q("What does a 4-input LUT hold?", ["16 bits", "4 bits"], 0, "One for each combination.")],
      challenge: "Give it four LEDs with a brightness each." },
    { id: "deg-u2", after: 17, title: "Multiply with a single adder", summary: "Sixteen clocks, one adder, and any two numbers.",
      skills: ["Shift and add", "Carry", "Testbenches"], parts: ["EDA Playground in your browser (free)"],
      online: { mode: "online", parts: [], note: "All in the browser, with a test that marks it." },
      steps: [
        S("Do it by hand", "<p>Multiply 13 by 11 in binary, on paper.</p>", "10001111, or 143.", "Add and shift."),
        S("Prototype: the multiplier", "<p>Write the addition and the shift.</p>", "506 right, 16 clocks each.", "The sum needs 17 bits.", { why: "It shows what a × costs, before you write one in a hurry." })
      ],
      quiz: [Q("How many bits does 16 × 16 need?", ["32", "17"], 0, "n + n.")],
      challenge: "Do two bits in each step." },
    { id: "deg-u3", after: 17, title: "Move data while you sleep", summary: "A small machine that copies memory, one word in each clock.",
      skills: ["DMA", "Pipelines", "Off by one"], parts: ["EDA Playground in your browser (free)"],
      online: { mode: "online", parts: [], note: "All in the browser, with a test that marks it." },
      steps: [
        S("Predict", "<p>A memory answers one clock late. How many clocks do 100 words take, if you don't wait?</p>", "101.", "Ask for the next while the first is on its way."),
        S("Prototype: the mover", "<p>Write the asking and the writing.</p>", "63 moves right.", "Count both separately.", { why: "Sound, displays and cameras all need one." })
      ],
      quiz: [Q("The last word never arrives. Why?", ["It stops asking and writing at the same moment", "The clock is too fast"], 0, "The answer is still on its way.")],
      challenge: "Let it copy backwards when the areas overlap." },
    { id: "deg-u4", after: 17, title: "Between two clocks", summary: "See flip-flops hang in between, and get a number across all the same.",
      skills: ["Metastability", "Synchronisers", "Gray code"], parts: ["EDA Playground in your browser (free)"],
      online: { mode: "online", parts: [], note: "All in the browser, with a test that marks it." },
      steps: [
        S("Predict", "<p>A counter goes from 0111 to 1000. How many wires change?</p>", "Four.", "And not at the same moment."),
        S("Prototype: a safe crossing", "<p>Add a second flip-flop, then Gray code.</p>", "0 not settled, 0 jumped.", "Do them one at a time, and see what each one cures.", { why: "Each button and each sensor is a second clock." })
      ],
      quiz: [Q("What does the second flip-flop bring?", ["Time for the first to settle", "A stronger signal"], 0, "Nearly a whole clock.")],
      challenge: "Build a queue between two clocks." },
    { id: "deg-u5", after: 17, title: "Sine without a multiplier", summary: "Turn an arrow left and right until it points the right way.",
      skills: ["CORDIC", "Pipelines", "Latency"], parts: ["EDA Playground in your browser (free)", "Optional: Tang Nano 9K, small amplifier"],
      online: { mode: "online", parts: [], note: "All in the browser, with a test that marks it. You can hear it on a real board." },
      steps: [
        S("Aim by hand", "<p>Use 45, 26.6, 14 and 7.1 degrees, each once, left or right. Reach 38°.</p>", "45 − 26.6 + 14 + 7.1 = 39.5.", "Always towards the goal."),
        S("Prototype: 16 steps", "<p>Write the turn to the left and the one to the right.</p>", "Worst error: 2 of 32760.", "Shift with >>>, which keeps the sign.", { why: "Radios, drones and calculators use it." })
      ],
      quiz: [Q("17 steps in a row, one input each clock. How often does a result come out?", ["Every clock", "Every 17 clocks"], 0, "17 are at work at once.")],
      challenge: "Turn it round to get an angle from x and y." },
    { id: "deg-z1", after: 17, title: "A plan that tells the truth", summary: "Let 5,000 pretend projects find the date that you can promise.",
      skills: ["Critical path", "Estimates", "Risk"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser." },
      steps: [
        S("Guess three times", "<p>How long will your next build take: at best, likely, at worst?</p>", "Three numbers.", "Think of the last time."),
        S("Prototype: your own plan", "<p>Put your tasks into the program.</p>", "A date for 9 of 10.", "Each task ends with something you can show.", { why: "Being on time is worth more than being fast." })
      ],
      quiz: [Q("Help is offered. Where does it count?", ["On the critical path", "Anywhere"], 0, "The other tasks have time to spare.")],
      challenge: "Compare the plan with the real days, and find your own factor." },
    { id: "deg-z2", after: 17, title: "Five are fine. And a hundred?", summary: "Find the weak spot in five boards that all passed.",
      skills: ["Spread", "Cpk", "Yield"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser." },
      steps: [
        S("Predict", "<p>Five boards: 22, 31, 24, 36, 27. The limit is 40. Are you worried?</p>", "You should be.", "Look at the spread."),
        S("Prototype: your own five", "<p>Measure four things on three to five boards.</p>", "You know your weakest number.", "Same day, same method.", { why: "It tells you what to change before you pay for a hundred." })
      ],
      quiz: [Q("All boards are 2 too high. What do you change?", ["The program, once", "The parts"], 0, "The same error each time is yours.")],
      challenge: "Find out at which share of bad boards a test begins to pay." },
    { id: "deg-sen1", after: 18, title: "Write the datasheet yourself", summary: "A sensor with no name gets a law, an error and a speed, all found by you.",
      skills: ["Calibration", "Hysteresis", "Time constant"], parts: ["Python (online or on your computer)", "Wokwi (free, in the browser)", "Optional: waterproof 10k thermistor, 10k resistor"],
      online: { mode: "online", parts: [], note: "Python in the browser first, then the same idea on an Uno in Wokwi. You need no parts." },
      steps: [
        S("Predict", "<p>A thermistor has 12.25 kΩ at 20 °C and 8.21 kΩ at 30 °C. At 25 °C, does it have more or less than the middle?</p>", "Less: about 10.0 to 10.1 kΩ.", "The curve hangs below a straight line."),
        S("Prototype: a sensor that measures itself", "<p>Dip it into warm water and let the Uno find the time constant.</p>", "A time constant in water and one in air.", "Dry it at once for the second one.", { why: "A mask, a glove and a fridge alarm all need to know how slow their sensor is." })
      ],
      quiz: [Q("After one time constant, how much of the way is done?", ["63%", "50%"], 0, "37% is still missing.")],
      challenge: "Correct for the delay, and look at what happens to the noise." },
    { id: "deg-sen2", after: 18, title: "Air that needs changing", summary: "Find out how often the air in your room is replaced, by watching a number fall.",
      skills: ["CO2", "Exponential decay", "CRC"], parts: ["Python (online or on your computer)", "Wokwi (free, in the browser)", "Optional: SCD40 or SCD41 board, XIAO ESP32-S3"],
      online: { mode: "online", parts: [], note: "Python first, then a XIAO ESP32-S3 in Wokwi with a pretend room." },
      steps: [
        S("Predict", "<p>Two people sleep in 30 m³ with the window shut. How many ppm of CO2 in the morning?</p>", "Nearly 4,000.", "36 litres go in each hour, and hardly anything out."),
        S("Prototype: a window monitor", "<p>Read the sensor, check its check bytes, and print the air changes.</p>", "About 1.6 changes an hour in the pretend room.", "Only what's above the outside air dies away.", { why: "You'll air your room and workshop differently." })
      ],
      quiz: [Q("May this replace a carbon monoxide alarm?", ["Never", "If it's calibrated"], 0, "It can't even see carbon monoxide.")],
      challenge: "Work out how many people are in the room." },
    { id: "deg-sen3", after: 18, title: "A sensor made of a black bag", summary: "Foil and black plastic count your steps, and say how hard you stamp.",
      skills: ["Conductance", "Calibration", "Schmitt trigger"], parts: ["Wokwi (free, in the browser)", "Optional: Velostat, foil, 1k resistor"],
      online: { mode: "online", parts: [], note: "All in Wokwi, with a pretend foot." },
      steps: [
        S("Predict", "<p>The film conducts better when pressed. Which is nearly straight over the force: R or 1/R?</p>", "1/R.", "Contacts side by side add up."),
        S("Prototype: a step counter", "<p>Calibrate it with 2 kg, test with 500 g, then count.</p>", "Ten steps, 21 N and 9.8 Ns each.", "Begin above 8 N, end below 3 N.", { why: "Boots that light up when you stamp." })
      ],
      quiz: [Q("Why test with a third weight?", ["Two points always lie on a line", "To be sure of the 2 kg"], 0, "Only a third one can prove you wrong.")],
      challenge: "Use one at the heel and one at the toe." },
    { id: "deg-sen4", after: 18, title: "Your light among a thousand", summary: "Pull one millivolt out of a wobble that's twenty times larger.",
      skills: ["Lock-in", "Noise", "Photodiode"], parts: ["Python (online or on your computer)", "Wokwi (free, in the browser)", "Optional: LED, BPW34 photodiode, 47k resistor"],
      online: { mode: "online", parts: [], note: "Python in the browser first, then the same idea on an Uno in Wokwi. You need no parts." },
      steps: [
        S("Predict", "<p>Which blinking speed is foolish in a room with lamps on a 50 Hz mains?</p>", "100 Hz.", "Lamps get brighter and darker twice in each period."),
        S("Prototype: a light barrier for sunny days", "<p>Add with the LED on, take away with the LED off, 500 times.</p>", "About 4 with the way free, near 0 with a hand in it.", "First make sure that the converter isn't full.", { why: "A finish line for robots, outdoors." })
      ],
      quiz: [Q("You want a tenth of the noise. How much longer do you look?", ["100 times", "10 times"], 0, "Noise shrinks with the root of the time.")],
      challenge: "Run two barriers side by side." },
    { id: "deg-rob1", after: 18, title: "An arm that draws", summary: "Say where the pen should be. The arm finds its angles and draws a star.",
      skills: ["Inverse kinematics", "Singularity", "Servos"], parts: ["Python (online or on your computer)", "Wokwi (free, in the browser)", "Optional: 2 servos, 5 V supply, card, pen"],
      online: { mode: "online", parts: [], note: "Python in the browser first, then the same idea on an Uno in Wokwi. You need no parts." },
      steps: [
        S("Predict", "<p>Two bones of 80 mm. How far can it reach, and in how many ways can it reach a place in between?</p>", "160 mm, and two ways.", "Elbow left or elbow right."),
        S("Prototype: the arm", "<p>Write the two angles, then walk along each line in small steps.</p>", "A star.", "Set both zeros before you screw on the arms.", { why: "A robot's leg and an animatronic neck use the same maths." })
      ],
      quiz: [Q("cos e comes out as 1.2. What now?", ["Out of reach: don't move", "Use 1.2 degrees"], 0, "No angle has that cosine.")],
      challenge: "Draw your initials." },
    { id: "deg-rob2", after: 18, title: "Help, but don't take over", summary: "A robot guesses what a trembling hand wants. Until it guesses wrong.",
      skills: ["Bayes", "Shared control", "Ethics"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Predict", "<p>When should a robot begin to help?</p>", "When it's fairly sure what you want.", "And never fully."),
        S("Prototype: your cure", "<p>Change it so that people also reach things that the robot doesn't know.</p>", "At least 95% get there.", "Three hints are there if you want them.", { why: "Help that can't be refused isn't help." })
      ],
      quiz: [Q("The robot is sure and wrong. What should win?", ["The person", "The robot"], 0, "Always.")],
      challenge: "Give the person a knob for how much help they want." },
    { id: "deg-rob3", after: 18, title: "A gentle robot", summary: "What software can soften when an arm meets a hand, and what it can't.",
      skills: ["Impedance control", "Collision force", "Safety"], parts: ["Python (online or on your computer)", "Wokwi (free, in the browser)", "Optional: servo, 5 V supply, pressure sensor"],
      online: { mode: "online", parts: [], note: "Python in the browser first, then the same idea on an Uno in Wokwi. You need no parts." },
      steps: [
        S("Predict", "<p>A 2 kg arm at half a metre a second goes soft at the first touch. Does it still hurt?</p>", "It still knocks with about 100 N.", "Its mass must be stopped by your hand."),
        S("Prototype: a servo that gives way", "<p>Pretend that the arm hangs on a spring.</p>", "12 N give about 40 degrees, and it comes back gently.", "Acceleration, then speed, then angle.", { why: "A creature that leans into your hand." })
      ],
      quiz: [Q("Which halves the knock?", ["Half the speed", "Half the mass"], 0, "Half the mass takes away only 30%.")],
      challenge: "Turn the sign round: it follows your finger." },
    { id: "deg-rob4", after: 18, title: "Show it, don't code it", summary: "Five clumsy examples become one good movement.",
      skills: ["Learning from examples", "Time warping", "Interpolation"], parts: ["Python (online or on your computer)", "Wokwi (free, in the browser)", "Optional: servo, 5 V supply, knob, button"],
      online: { mode: "online", parts: [], note: "Python in the browser first, then the same idea on an Uno in Wokwi. You need no parts." },
      steps: [
        S("Predict", "<p>Five people pour a cup, some fast, some slow. What does the plain mean look like?</p>", "Mushy, a tilt that's too slow.", "Some already pour while others are still on their way."),
        S("Prototype: record and replay", "<p>Record a movement with a knob, and play it at three speeds.</p>", "The largest step is about 6 degrees, not 15.", "Draw a straight line between two kept angles.", { why: "Animatronics in films are often made like this." })
      ],
      quiz: [Q("Where may the arm be soft?", ["Where the examples differ", "Where they all agree"], 0, "There it doesn't matter.")],
      challenge: "Keep three movements and choose with a button." },
    { id: "deg-soc1", after: 18, title: "Paint a transistor", summary: "Write the program that checks a chip drawing and tells you what it does.",
      skills: ["Layout", "DRC and LVS", "CMOS"], parts: ["Python (online or on your computer)", "SiliWiz in your browser (free)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Draw it", "<p>Draw the inverter's rectangles on squared paper. Where does the gate cross a stripe?</p>", "Twice: two transistors.", "One color for each layer."),
        S("Prototype: your own inverter", "<p>Draw one in SiliWiz and simulate it.</p>", "The output falls when the input rises.", "The p transistor needs to be wider.", { why: "Every gate in every chip looks like this." })
      ],
      quiz: [Q("The rules show 0 errors. Is the drawing right?", ["Not necessarily", "Yes"], 0, "A missing hole breaks no rule.")],
      challenge: "Draw a NOR." },
    { id: "deg-soc2", after: 18, title: "How fast can it go?", summary: "Find the slowest path of a chip without ever running it.",
      skills: ["Static timing", "Setup and hold", "Critical path"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Predict", "<p>Inputs arrive after 0.3 and 0.5 ns, the gate takes 0.1. When is the output sure?</p>", "After 0.6 ns.", "The later one counts."),
        S("Prototype: 1.8 ns", "<p>Make the chip run at 556 MHz, without a gate more.</p>", "No path FAILS.", "Who comes last?", { why: "It's how each chip gets its speed." })
      ],
      quiz: [Q("Which error can't be cured by a slower clock?", ["Hold", "Setup"], 0, "Both come from the same edge.")],
      challenge: "Speed up the carry chain, too." },
    { id: "deg-soc3", after: 18, title: "Sort it out, then wire it", summary: "Place 25 cells by “cooling”, and find a way for 19 nets.",
      skills: ["Annealing", "Routing", "Optimisation"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Predict", "<p>You keep only swaps that help. Will you find the best order?</p>", "Hardly ever.", "Sometimes two swaps help only together."),
        S("Prototype: place and route", "<p>Allow foolish swaps while it's hot, then let a wave find the wires.</p>", "37 units instead of 78, and 19 of 19 nets.", "Each layer runs in one direction only.", { why: "The board tool on your computer uses the same ideas." })
      ],
      quiz: [Q("When are bad swaps allowed most often?", ["While it's hot", "When it's cold"], 0, "Cooling makes order.")],
      challenge: "Put in your own circuit." },
    { id: "deg-soc4", after: 18, title: "Is this chip broken?", summary: "Build a side door into a chip, and find 39 of 40 faults with eight patterns.",
      skills: ["Scan chain", "Fault coverage", "Verilog"], parts: ["EDA Playground in your browser (free)"],
      online: { mode: "online", parts: [], note: "All in the browser, with a test that marks it." },
      steps: [
        S("Predict", "<p>What must you be able to do to notice a broken wire deep inside?</p>", "Set the state before it, and see the state after it.", "Two verbs."),
        S("Prototype: the chain", "<p>Give each flip-flop a second input and join them all.</p>", "39 of 40, and PASS.", "The last item in curly brackets is bit 0.", { why: "Every chip you buy went through this." })
      ],
      quiz: [Q("One fault can't be found by anything. What does it mean?", ["That gate does nothing useful", "The test is bad"], 0, "Leave the gate out.")],
      challenge: "Send your design through Tiny Tapeout's free tools." },
    { id: "deg-cvp1", after: 18, title: "Measure with a photo", summary: "A slanted photo and a sheet of A4 tell you how long your pen is.",
      skills: ["Pinhole camera", "Homography", "Measurement errors"], parts: ["Python (online or on your computer)", "A phone with a camera"],
      online: { mode: "online", parts: [], note: "The first part needs only a browser. For the second, take one photo." },
      steps: [
        S("Predict", "<p>The far edge of a sheet looks shorter than the near one. Would a ruler on the screen do?</p>", "No, it's wrong by a quarter here.", "Farther means smaller."),
        S("Prototype: your own photo", "<p>Measure a pen in your own photo.</p>", "Within 1 to 2 mm of a real ruler.", "Keep the same order of corners in both lists.", { why: "Smart glasses pin labels to walls with the same eight numbers." })
      ],
      quiz: [Q("A mug stands on the sheet. Is its rim measured correctly?", ["No, it's too large", "Yes"], 0, "It's closer to the camera than the table.")],
      challenge: "Straighten the whole picture." },
    { id: "deg-cvp2", after: 18, title: "Two eyes and a vote", summary: "Turn a jump between two pictures into metres, and find the floor by majority.",
      skills: ["Stereo", "Depth", "RANSAC"], parts: ["Python (online or on your computer)", "Optional: a phone and a ruler"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Try it", "<p>Hold up a thumb and blink left, right. Then half as far away. What changes?</p>", "It jumps twice as much.", "The jump goes with 1 over the distance."),
        S("Prototype: a depth map", "<p>Compare patches, turn shifts into metres, let points vote.</p>", "The floor, 0.48 m below.", "Three points make a plane.", { why: "A robot needs to know where the floor is, and what stands on it." })
      ],
      quiz: [Q("Half of the points are wrong. What finds the floor?", ["A vote", "A mean"], 0, "In a vote, a wild point has only one voice.")],
      challenge: "Take the floor's points away and vote again." },
    { id: "deg-cvp3", after: 18, title: "Many weak questions", summary: "Twenty simple questions together find faces. See whom they miss.",
      skills: ["Features", "AdaBoost", "Fairness"], parts: ["Python (online or on your computer)", "Optional: a webcam"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Look", "<p>Half shut your eyes and look at a face. What's always darker than its neighbours?</p>", "The eyes, for example.", "Compare, don't measure."),
        S("Prototype: a detector", "<p>Write the box sum, the learning from mistakes and the tidying up.</p>", "93.2% with 20 questions.", "The last corner was taken away twice.", { why: "An animatronic head that finds its audience." })
      ],
      quiz: [Q("What do you do with what a question got wrong?", ["It counts more next time", "Throw it away"], 0, "That's boosting.")],
      challenge: "Let three questions throw out most windows first." },
    { id: "deg-cvp4", after: 18, title: "Don't lose it", summary: "Follow two balls through ghosts, gaps and a box in the way.",
      skills: ["Kalman filter", "Data association", "Tracking"], parts: ["Python (online or on your computer)", "Wokwi (free, in the browser)", "Optional: HC-SR04 echo sensor"],
      online: { mode: "online", parts: [], note: "Python first, then the same idea on an Uno in Wokwi." },
      steps: [
        S("Predict", "<p>A ball rolls behind a box at 3 pixels a picture. Where is it after 8?</p>", "24 pixels further on.", "And you're less sure than before."),
        S("Prototype: a tracker", "<p>Predict, correct, and decide who is who.</p>", "Lost in 5 of 100 films, not in 27.", "Measure distances in your own doubt.", { why: "Eyes and gimbals that don't twitch." })
      ],
      quiz: [Q("Nothing lies near enough. What do you do?", ["Only predict", "Take the nearest anyway"], 0, "The nearest may be a ghost.")],
      challenge: "Let it say when it's lost." },
    { id: "deg-rfs1", after: 18, title: "Wake up a deaf antenna", summary: "Two tiny parts, and 38% of echo becomes 1.7%.",
      skills: ["Reflection", "Matching", "S11"], parts: ["Python (online or on your computer)", "Optional: NanoVNA"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Predict", "<p>A 50 Ω line ends in 100 Ω. How much of the power comes back?</p>", "11%.", "A third of the voltage, squared."),
        S("Prototype: a match", "<p>Find the coil and the capacitor.</p>", "10.82 nH and 4.89 pF.", "First in series, then to ground.", { why: "A band on your wrist reaches further." })
      ],
      quiz: [Q("Does a longer cable cure an echo?", ["No, it only turns it", "Yes"], 0, "Put the parts at the antenna.")],
      challenge: "Match an antenna with more than 50 Ω." },
    { id: "deg-rfs2", after: 18, title: "How quiet, how loud?", summary: "Order four parts between a receiver's own hiss and its neighbours' ghosts.",
      skills: ["Noise figure", "Friis", "Intermodulation"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Predict", "<p>Where does the quiet amplifier go?</p>", "As far forward as possible.", "What's amplified can't get lost any more."),
        S("Prototype: a budget", "<p>Write both sums.</p>", "3.3 dB with the amplifier, 12.4 without.", "Noise is divided by the gain before it, ghosts are multiplied.", { why: "Choose a radio for a hall full of badges." })
      ],
      quiz: [Q("Neighbours get 10 dB louder. And their ghost?", ["30 dB", "10 dB"], 0, "Three times as fast.")],
      challenge: "Find the gain with the largest range." },
    { id: "deg-rfs3", after: 18, title: "Lock on", summary: "See how a chip holds 868.3 MHz. Then let a lamp pick up a beat and keep it.",
      skills: ["PLL", "Mixers", "Loop bandwidth"], parts: ["Python (online or on your computer)", "Wokwi (free, in the browser)", "Optional: LDR, LED"],
      online: { mode: "online", parts: [], note: "Python first, then an Uno in Wokwi." },
      steps: [
        S("Clap along", "<p>You clap along with a band, a little late. What two things do you change?</p>", "The next clap, and your speed.", "Phase and frequency."),
        S("Prototype: a lamp that keeps the beat", "<p>Correct phase and period at each flash.</p>", "From 1000 to about 800 ms, and locked.", "Half of the error at once, a tenth into the period.", { why: "Costumes that glow in step, without a radio." })
      ],
      quiz: [Q("Which loop is quicker?", ["The wide one", "The narrow one"], 0, "But it lets more noise through.")],
      challenge: "Ten lamps and no leader: do they agree?" },
    { id: "deg-rfs4", after: 18, title: "Out into the air", summary: "A filter for the harmonics, a link that holds, and the rose of your own antenna.",
      skills: ["Low-pass filter", "Link budget", "Antenna pattern"], parts: ["Python (online or on your computer)", "Wokwi (free, in the browser)", "Optional: XIAO ESP32-S3"],
      online: { mode: "online", parts: [], note: "Python first, then a XIAO ESP32-S3 in Wokwi, with pretend readings." },
      steps: [
        S("Predict", "<p>Twice as far in open space. How many dB less?</p>", "6 dB.", "A quarter of the power."),
        S("Prototype: the rose", "<p>Measure your board's antenna in twelve directions.</p>", "Two lobes and two holes.", "Take the middle of nine readings.", { why: "So you know where to sew it in." })
      ],
      quiz: [Q("How many parts does the filter need here?", ["5", "3"], 0, "With 3 the second harmonic is still too strong.")],
      challenge: "How much does a tilted antenna cost?" },
    { id: "deg-ssn1", after: 18, title: "One at a time, please", summary: "Three rules for forty sensors on one channel, and what listening costs.",
      skills: ["ALOHA and CSMA", "Duty cycle", "Clock drift"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Predict", "<p>Forty sensors just send, and want half of the channel. How much gets through?</p>", "Less than a fifth.", "Each collision costs two messages."),
        S("Prototype: a timetable", "<p>Ten badges, one leader, 400 mAh, one week.</p>", "Below 2.38 mA on average.", "Wake up a little early.", { why: "Badges that live through a whole convention." })
      ],
      quiz: [Q("What eats a sensor's battery?", ["Listening", "Sending once a minute"], 0, "It could be spoken to at any time.")],
      challenge: "Solve the hidden node." },
    { id: "deg-ssn2", after: 18, title: "Say less", summary: "A day of readings in 51 messages, and a sensor that finds its own faults.",
      skills: ["Encoding", "Send on change", "Anomaly detection"], parts: ["Python (online or on your computer)", "Wokwi (free, in the browser)", "Optional: XIAO ESP32-S3, thermistor"],
      online: { mode: "online", parts: [], note: "Python first, then a XIAO ESP32-S3 in Wokwi, with pretend readings." },
      steps: [
        S("Predict", "<p>A reading every ten seconds as JSON. How much is that in a day?</p>", "About 1 MB.", "Most of it is envelope."),
        S("Prototype: a quiet sensor", "<p>Send only news, and a sign of life.</p>", "About 50 of 720 readings.", "Compare with the last sent value.", { why: "Less radio, longer life." })
      ],
      quiz: [Q("Why a sign of life?", ["To tell “nothing new” from “dead”", "To set the clock"], 0, "Both would be silence.")],
      challenge: "Let it send “I'm broken”." },
    { id: "deg-ssn3", after: 18, title: "Where am I?", summary: "Beacons that lie and steps that drift: together they find you.",
      skills: ["Trilateration", "Time of flight", "Sensor fusion"], parts: ["Python (online or on your computer)", "Wokwi (free, in the browser)", "Optional: XIAO ESP32-S3"],
      online: { mode: "online", parts: [], note: "Python first, then a XIAO ESP32-S3 in Wokwi, with pretend readings." },
      steps: [
        S("Draw", "<p>One beacon says 3 m. Where are you?</p>", "Somewhere on a circle.", "Three circles meet in one point."),
        S("Prototype: how far is my router?", "<p>Calibrate at 1 m and 4 m, then walk.</p>", "n between 2 and 4.", "Your body counts as a wall.", { why: "A wand that gets warmer near the treasure." })
      ],
      quiz: [Q("Which drifts away with time?", ["Steps", "Radio"], 0, "Each error stays.")],
      challenge: "Put one beacon in the wrong place, and find it." },
    { id: "deg-ssn4", after: 18, title: "Can you trust it?", summary: "Break nodes, catch liars, and learn what a power meter gives away.",
      skills: ["Mesh networks", "Voting", "Privacy"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. Then look round your own home." },
      steps: [
        S("Predict", "<p>25 sensors in a tree. Three die. How many of the others get through?</p>", "About two thirds.", "A whole branch hangs on each."),
        S("Prototype: your home on one page", "<p>For each device: what does it know, where does it send it, who can read it?</p>", "A table and three things you've changed.", "Only your own network.", { why: "Your own builds should be the best on that list." })
      ],
      quiz: [Q("Five sensors, take the middle one. How many may lie?", ["Two", "Four"], 0, "Three are still the majority.")],
      challenge: "Hide when you send, not only what." },
    { id: "deg-prf2", after: 18, title: "What does it really cost?", summary: "A lamp's year in energy, money and CO₂, and what helps most. Then one of your own builds.",
      skills: ["Energy audit", "Footprint", "Design for repair"], parts: ["Python (online or on your computer)", "Optional: a USB power meter"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. Then audit one of your own builds." },
      steps: [
        S("Predict", "<p>A lamp takes 6 W for 3 hours a day, and 0.6 W for the other 21. Which part uses more?</p>", "Lit: 59%. Dark: 41%.", "Watts times hours."),
        S("Prototype: an audit", "<p>Work out a year, spread the making over its life, and compare five ideas.</p>", "14.9 kWh, 5.0 kg a year. Lasting longer helps most.", "Divide the making by the years.", { why: "So your next build lasts, and sleeps." })
      ],
      quiz: [Q("What makes up most of a small gadget's footprint?", ["Making it", "Charging it"], 0, "A badge uses only a few watt-hours a year.")],
      challenge: "Give one build a battery that can be changed." },
    { id: "deg-spe1", after: 19, title: "A voice from nothing", summary: "Clicks through three echoes become vowels. Then find the pitch of a voice.",
      skills: ["Formants", "Resonators", "Autocorrelation"], parts: ["Python (online or on your computer)", "Optional: a spectrum app"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Say it", "<p>Say “ah”, then “ee”, on one note. What moved?</p>", "Tongue and lips, not the pitch.", "The mouth is a filter."),
        S("Prototype: four vowels", "<p>Write one echo, then the pitch finder.</p>", "98 and 258 Hz, and 0 for a hiss.", "Two fed-back numbers for each echo.", { why: "A skull that speaks without a sound file." })
      ],
      quiz: [Q("What makes “ah” into “ee”?", ["The echoes in the mouth", "The pitch"], 0, "Same buzz, another tube.")],
      challenge: "Let one vowel slide into the next." },
    { id: "deg-spe2", after: 19, title: "Which word was that?", summary: "Five words, heard once each, then faster, higher and in noise.",
      skills: ["Mel scale", "Dynamic time warping", "Rejection"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Predict", "<p>The same word, twice as slow. Slice by slice, does it fit?</p>", "No, only at the start.", "Time must stretch."),
        S("Prototype: a small ear", "<p>Fill the table, cell by cell.</p>", "49 of 50 in the noisy hall.", "The cheapest of three, plus the distance.", { why: "Props that obey a word, with no internet." })
      ],
      quiz: [Q("What should it do with a cough?", ["Say “I don't know”", "Take the nearest word"], 0, "Set a limit.")],
      challenge: "Three examples of each word." },
    { id: "deg-ddf1", after: 19, title: "A filter that teaches itself", summary: "It learns what the hum looks like and takes it away, even when it moves.",
      skills: ["LMS", "Adaptive filters", "Stability"], parts: ["Python (online or on your computer)", "Wokwi (free, in the browser)", "Optional: Arduino Uno and a wire"],
      online: { mode: "online", parts: [], note: "Python first, then an Uno in Wokwi." },
      steps: [
        S("Predict", "<p>A notch at 50 Hz meets a hum at 53. What's left?</p>", "Nearly 20%.", "It was built for one frequency."),
        S("Prototype: two lines that learn", "<p>Guess, subtract, correct.</p>", "3.1% left, whatever the frequency.", "Weight + step × rest × input.", { why: "Pulse bands take your steps out of the beat like this." })
      ],
      quiz: [Q("The step is too large. What happens?", ["It runs away", "It learns nothing"], 0, "Each correction overshoots.")],
      challenge: "Normalise the step." },
    { id: "deg-asp1", after: 19, title: "Three filters in one", summary: "High, band and low at once, with two knobs that don't disturb each other.",
      skills: ["State-variable filter", "Q", "Filter shapes"], parts: ["LTspice (free) on a computer"],
      online: { mode: "online", parts: [], note: "All in LTspice." },
      steps: [
        S("Predict", "<p>10 kΩ and 1.5 nF. Where's the peak?</p>", "10.6 kHz.", "1 ÷ (2πRC)."),
        S("Prototype: turn the knobs", "<p>Change R, then Q, then slow the op-amp down.</p>", "14.0 dB, and 16.6 with 1 MHz.", "Late feedback lifts the peak.", { why: "The sound of old synthesizers." })
      ],
      quiz: [Q("Which shape keeps a heartbeat's form?", ["Bessel", "Chebyshev"], 0, "No ringing.")],
      challenge: "Make a notch from two outputs." },
    { id: "deg-fci1", after: 19, title: "How large should each gate be?", summary: "Four gates and a heavy load: find the fastest sizes on an envelope.",
      skills: ["Logical effort", "Path delay", "Buffer chains"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Predict", "<p>Which of four gates in a row should be the largest?</p>", "The last one.", "It carries the load."),
        S("Prototype: the rule", "<p>Share the effort evenly, and walk back from the load.</p>", "24.4 units. Luck finds nothing better.", "The fourth root of 444.", { why: "How the gates in every chip got their sizes." })
      ],
      quiz: [Q("A good effort for each stage?", ["About 4", "About 20"], 0, "From 2.5 to 6 is fine.")],
      challenge: "Count the energy, too." },
    { id: "deg-fci2", after: 19, title: "Six transistors, one bit", summary: "Read a bit without spoiling it, then write one that fights back.",
      skills: ["SRAM", "Read stability", "Write margin"], parts: ["LTspice (free) on a computer"],
      online: { mode: "online", parts: [], note: "All in LTspice." },
      steps: [
        S("Predict", "<p>The door opens, and a full bit line pushes against a stored 0. What happens to it?</p>", "It rises a little.", "Two transistors make a divider."),
        S("Prototype: a cell", "<p>Read it, weaken it, write it, and make it stubborn.</p>", "0.25 V with a strong keeper, 0.52 with a weak one.", "Keeper, door, PMOS: in this order.", { why: "Every chip has millions of these." })
      ],
      quiz: [Q("Which transistor must be the weakest?", ["The PMOS", "The door"], 0, "Or writing fails.")],
      challenge: "Lower the voltage until it fails." },
    { id: "deg-hma1", after: 19, title: "A box that clicks", summary: "A program draws a box for any size, sheet and laser, and its fingers hold without glue.",
      skills: ["Kerf", "Press fits", "Parametric drawing"], parts: ["Python (online or on your computer)", "Optional: a laser cutter at a makerspace"],
      online: { mode: "online", parts: [], note: "Draw it in your browser. Cutting it needs a makerspace, or cardboard and a knife." },
      steps: [
        S("Predict", "<p>Fingers and gaps are drawn 10 mm wide. The beam eats 0.16 mm. How much play is there?</p>", "0.32 mm.", "The finger shrinks and the gap grows."),
        S("Prototype: draw a box", "<p>Odd numbers of fingers, and make up for the beam.</p>", "A squeeze of 0.08 mm.", "Fingers wider, gaps narrower.", { why: "A case for any build, in one evening." })
      ],
      quiz: [Q("Your sheet is 2.7 mm, not 3. What changes?", ["THICK", "KERF"], 0, "Measure each sheet.")],
      challenge: "Add a hole for a socket." },
    { id: "deg-hap1", after: 19, title: "A wall that isn't there", summary: "A motor makes a wall that you can feel, as long as the computer looks often enough.",
      skills: ["Force feedback", "Sampled stiffness", "Hysteresis"], parts: ["Python (online or on your computer)", "Wokwi (free, in the browser)", "Optional: potentiometer, coin motor, 2N2222"],
      online: { mode: "online", parts: [], note: "Python first, then an Uno in Wokwi with an LED as the motor." },
      steps: [
        S("Predict", "<p>A stiffer wall of code: calmer or shakier?</p>", "Shakier.", "It pushes with old news."),
        S("Prototype: clicks in a knob", "<p>Change only past the edge, then kick.</p>", "6 clicks where there were 56.", "A sixth of a width past the edge.", { why: "Dials that feel different in every menu." })
      ],
      quiz: [Q("How often do haptic loops run?", ["About 1,000 times a second", "About 60 times"], 0, "Fingers are quicker than eyes.")],
      challenge: "Test three patterns on a friend." },
    { id: "deg-imr1", after: 19, title: "Lost in a flat", summary: "A robot with a map but no idea where it is. 1,500 guesses find out.",
      skills: ["Particle filter", "Sensor model", "Resampling"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Look", "<p>Find two places in the plan that look alike to four echo sensors.</p>", "There are several.", "Then only driving on can help."),
        S("Prototype: survive", "<p>Weigh each guess, then draw again.</p>", "It finds itself in about 9 of 10 drives.", "If I were there, what would I see?", { why: "How robot vacuums know your home." })
      ],
      quiz: [Q("Somebody carries it away. What helps?", ["A few new random guesses each time", "More weight for the old ones"], 0, "Otherwise none is ever near.")],
      challenge: "Use only one eye." },
    { id: "deg-imr2", after: 19, title: "From here to there", summary: "Write A*, keep it from cutting corners, and make it shy of walls.",
      skills: ["A* search", "Heuristics", "Cost maps"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("By hand", "<p>Find the shortest way from S to G on the plan.</p>", "About 28 squares.", "Slanted steps count 1.41."),
        S("Prototype: a way finder", "<p>Straight-line guess, no cut corners, dear walls.</p>", "28.0 squares, 109 tried in place of 196.", "Never guess too much.", { why: "Your robot, and every game." })
      ],
      quiz: [Q("The guess is larger than the real way. What may happen?", ["It misses the shortest way", "It never ends"], 0, "It throws the best one away too early.")],
      challenge: "Draw your own flat." },
    { id: "deg-rkd1", after: 19, title: "Which motor does an arm need?", summary: "Holding, moving, and what's left of the number in the advert.",
      skills: ["Torque", "Inertia", "Servo choice"], parts: ["Python (online or on your computer)", "Optional: a servo and a kitchen scale"],
      online: { mode: "online", parts: [], note: "Run the Python part in your browser. A servo and a kitchen scale are optional." },
      steps: [
        S("Predict", "<p>Which pose is worst for the shoulder?</p>", "Stretched out level.", "Sideways distance counts."),
        S("Prototype: choose a servo", "<p>Torque to hold, plus torque to speed up.</p>", "2.80 at rest, 4.38 for 80° in half a second.", "Half the time, four times the push.", { why: "So your animatronic arm doesn't sag." })
      ],
      quiz: [Q("“20 kg·cm”: when does it have that?", ["While it stands still", "At full speed"], 0, "At full speed there's nothing left.")],
      challenge: "Let a spring carry the arm." },
    { id: "deg-sec1", after: 19, title: "A lock that gives itself away", summary: "Your own make-believe lock leaks its code through the time it takes. Listen, then make it silent.",
      skills: ["Side channels", "Averaging", "Constant-time code"], parts: ["Python (online or on your computer)", "Wokwi (free, in the browser)"],
      online: { mode: "online", parts: [], note: "Python first, then an Uno in Wokwi." },
      steps: [
        S("Predict", "<p>Six digits, and the lock lets slip which place was wrong. How many guesses at most?</p>", "60.", "10 for each place."),
        S("Prototype: a silent lock", "<p>Look at all digits, then judge.</p>", "It stays shut after 30,000 questions.", "Collect differences with |= and ^.", { why: "Logins, badges and prop safes." })
      ],
      quiz: [Q("What hides the time best?", ["Always the same work", "A random pause"], 0, "The mean sees through random pauses.")],
      challenge: "Lengthen the wait after each wrong code." },
    { id: "deg-sec2", after: 19, title: "A key that never says the same thing twice", summary: "A thief records everything and plays it back. Counters and questions stop them.",
      skills: ["Message seals (HMAC)", "Rolling counters", "Challenge and response"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Predict", "<p>An encrypted “open”, played back. What happens?</p>", "It opens.", "The lock sees what it always sees."),
        S("Prototype: three keys", "<p>A seal, then a counter, then a fresh question.</p>", "Two of the three locks are safe.", "Each message only once.", { why: "Team badges that nobody can fake." })
      ],
      quiz: [Q("What should be secret?", ["Only the key", "The method too"], 0, "Methods leak out.")],
      challenge: "Make the counter survive a new battery." },
    { id: "deg-ens1", after: 19, title: "Who's in charge?", summary: "Seven lamps choose a leader by radio, and get over a dead leader and a split hall.",
      skills: ["Leader election", "Majorities", "Partitions"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Predict", "<p>2 lamps here, 5 there. Which side gets a leader?</p>", "Only the 5.", "More than half of all."),
        S("Prototype: an election", "<p>Dice, majority, newer term wins.</p>", "All agree on 100 of 100 evenings.", "Two majorities always share a member.", { why: "A light show that goes on when one goes home." })
      ],
      quiz: [Q("How many of 7 are a majority?", ["4", "3"], 0, "More than 3.5.")],
      challenge: "Try it with 40% loss." },
    { id: "deg-rtc1", after: 19, title: "A robot on Mars", summary: "Rebuild the famous fault of 1997: three tasks, one lock, and a cure.",
      skills: ["Priority inversion", "Rank inheritance", "Earliest deadline first"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Predict", "<p>The alarm waits for a lock held for 8 ms. Can it take longer than that?</p>", "Yes, if a middle task pushes in.", "Who pushes the holder aside?"),
        S("Prototype: lend a rank", "<p>The holder borrows the best rank among those who wait.</p>", "35 ms become 10.", "min over all that want the bus.", { why: "Smooth motors beside slow displays." })
      ],
      quiz: [Q("Which FreeRTOS lock lends ranks?", ["A mutex", "A binary semaphore"], 0, "They look alike, but only one lends.")],
      challenge: "Add a fourth task." },
    { id: "deg-grn1", after: 19, title: "A sensor that lives from light", summary: "A small solar cell, a capacitor, and a rule that never runs dry.",
      skills: ["Energy harvesting", "Supercapacitors", "Energy budgets"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Predict", "<p>A cell of 5 × 8 cm in a living room: how many µW on average?</p>", "About 130.", "Rooms are far darker than they look."),
        S("Prototype: spend wisely", "<p>Look at the tank each hour.</p>", "236 readings a day, never dead.", "Above 70%: spend. Below: save.", { why: "Sensors that you never open again." })
      ],
      quiz: [Q("The plan fits on average, but it dies at weekends. Why?", ["The tank is too small for the gap", "The cell is broken"], 0, "Averages don't store energy.")],
      challenge: "Move to Norway." },
    { id: "deg-bsd1", after: 19, title: "A sugar meter, make-believe", summary: "The program plays strip and drop. You turn a few µA into a number that's right in the cold, too.",
      skills: ["Enzyme curves", "Calibration", "Limit of detection"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser. No blood, no needles." },
      steps: [
        S("Predict", "<p>Twice the sugar: twice the current?</p>", "Only when there's little.", "Enzymes can be busy."),
        S("Prototype: write the meter", "<p>A calm part of the curve, a bent calibration, and the warmth.</p>", "0.7% error in place of 33%.", "1/i over 1/s is a straight line.", { why: "Any gas, light or humidity sensor." })
      ],
      quiz: [Q("What do you measure to find the limit of detection?", ["Plain water, many times", "A strong sample once"], 0, "What does the sensor say about nothing?")],
      challenge: "Let the strips age." },
    { id: "deg-pho1", after: 19, title: "A mirror made of glass", summary: "Clear layers thinner than a wave make shine vanish, or a mirror better than silver.",
      skills: ["Interference", "Thin films", "Transfer matrices"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Predict", "<p>A clear layer on glass: more shine or less?</p>", "Less, with the right thickness.", "Two echoes can cancel."),
        S("Prototype: any stack of layers", "<p>A quarter wave each, then layer by layer from the back.</p>", "1.26% for the coating, 8 pairs for 99.9%.", "Same maths as waves on a cable.", { why: "Lens coatings, lasers, filters for sensors." })
      ],
      quiz: [Q("You tilt such a mirror. Where does its color go?", ["Toward blue", "Toward red"], 0, "Shorter waves fit now.")],
      challenge: "Design a coating with two layers." },
    { id: "deg-qco1", after: 19, title: "A quantum computer in forty lines", summary: "Play qubits on your own computer, link two, and find a needle with few questions.",
      skills: ["Qubits and gates", "Entanglement", "Grover's search"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Predict", "<p>The gate H twice, starting from 0. What do you see?</p>", "Always 0.", "Signs can cancel."),
        S("Prototype: a simulator", "<p>One rule for all gates, the odds, then an oracle.</p>", "94.5% after 2 questions among 8.", "Work out both new numbers from the old ones.", { why: "Reading quantum news with a clear head." })
      ],
      quiz: [Q("Twice as many rounds as needed. What happens?", ["It gets much worse", "It gets surer"], 0, "It turns past the goal.")],
      challenge: "Two needles in the haystack." },
    { id: "deg-mfl1", after: 19, title: "Mixing without stirring", summary: "A chip makes five strengths from two bottles. Work it out like a circuit, then build one from paper.",
      skills: ["Flow as a circuit", "Diffusion", "Paper chips"], parts: ["Python (online or on your computer)", "Optional: coffee filters, crayon, food coloring"],
      online: { mode: "online", parts: [], note: "The design runs in your browser. The paper chip needs only things from the kitchen." },
      steps: [
        S("Predict", "<p>A channel half as high: how many times the pressure?</p>", "About 8, here 6.5.", "Height counts to the third power."),
        S("Prototype: five strengths", "<p>Resistance of a channel, lengths for each share, time to mix.</p>", "10, 25, 50, 75 and 90%.", "The shorter channel gives more.", { why: "Tests that need no lab." })
      ],
      quiz: [Q("Two streams in a hair-thin channel. What mixes them?", ["Only diffusion", "Swirls"], 0, "The Reynolds number is far below 2,000.")],
      challenge: "Seven strengths, each half of the last." },
    { id: "deg-nan1", after: 19, title: "Feel a surface", summary: "A make-believe needle feels gold balls, trenches and steps as high as one layer of atoms.",
      skills: ["Force microscopy", "Tip effects", "Averaging"], parts: ["Python (online or on your computer)"],
      online: { mode: "online", parts: [], note: "Run it all in your browser." },
      steps: [
        S("Predict", "<p>A ball of 10 nm under a round tip: wider or higher?</p>", "Wider.", "The height stays right."),
        S("Prototype: needle and loop", "<p>Where does it touch first? Then follow with a gain, then average.</p>", "0.34 nm, give or take 0.007.", "The highest contact decides.", { why: "Knowing which part of a picture is real." })
      ],
      quiz: [Q("Each speck in your picture has the same odd shape. What is it?", ["Your broken needle", "A crystal"], 0, "Each speck draws the needle.")],
      challenge: "Work out the ball's true width." },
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
      cost: "Your choice", time: "10–20 weeks",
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
