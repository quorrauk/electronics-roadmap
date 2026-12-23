// The degree syllabus: four years, following the published structure and topic order of Imperial College London's
// MEng in Electrical and Electronic Engineering (H604, 2026-27). The lessons, problems and labs are our own.
// This is not an Imperial course, and Imperial has no part in it.
//
// A unit is ["Title", "Lab", "old-level-id"?]. Its lesson, when written, is registered with EB.DEGREE.add(moduleId, n, unit)
// from a degree-<module>.js file, in the same step format as the maths modules (see maths-data.js), and runs in the same runner.
EB.DEGREE = (function () {
  const mod = (id, title, credits, term, units, extra) => Object.assign({ id, title, credits, term, units: units.map((u, i) => ({ n: i + 1, title: u[0], lab: u[1], old: u[2] || null, lesson: null })) }, extra || {});
  const stages = (a) => a.map((t) => [t, ""]);
  const YEARS = [
    { n: 1, title: "Year 1", weight: 7.5, pass: 40, blurb: "Maths, circuits, digital and programming, then one project that uses all of it.", modules: [
      mod("ma1", "Mathematics 1A", 7.5, "Autumn", [
        ["Complex numbers", "Measure the phase shift of an RC circuit and plot it as an arrow", "deg-m4"], ["Functions: sines, exponentials, logs", "Breathing LED from a sine table", "deg-m2"],
        ["Limits", "Shrink the time step in a simulation until the answer settles", "deg-m5"], ["Differentiation", "Find a capacitor's current from the slope of its voltage", "deg-m6"], ["Integration", "Count the charge a capacitor, then a battery, delivers", "deg-m7"],
        ["Series", "Make a chip calculate sine from a power series", "deg-m8"], ["First and second-order differential equations", "Measure an RC curve, then predict an RLC circuit's ringing", "deg-m3"], ["Multivariable calculus, part 1", "Find which part's tolerance matters most in a divider", "deg-m9"]]),
      mod("ma2", "Mathematics 1B", 7.5, "Spring", [
        ["Double integration", "Estimate the light falling on a panel from a grid of readings"], ["Fourier series", "Build a square wave out of sine waves"], ["Fourier transforms", "See the notes inside a recorded sound"],
        ["Laplace transforms", "Solve an RLC circuit on paper and check it in simulation"], ["Multivariable calculus, part 2", "Fit a sensor calibration by walking downhill on the error"], ["Vectors", "Tilt meter from an accelerometer"], ["Linear algebra", "Solve a five-node circuit as a matrix"]]),
      mod("cir", "Analysis and Design of Circuits", 10, "Autumn and spring", [
        ["Kirchhoff's laws and nodal analysis", "Two sources, one node: predict it, then measure it", "deg-c1"], ["Superposition, Thévenin and Norton", "Find the hidden circuit inside a sealed box", "deg-c2"],
        ["Phasors, AC power and filters", "Turn PWM into a smooth voltage", "deg-c3"], ["Diodes, transistors and small-signal models", "Trace a diode's curve with an Arduino", "deg-a1"],
        ["SPICE simulation", "Four circuits in LTspice, and why they differ from paper", "deg-c5"], ["Amplifier stages and transistor logic", "Microphone preamp, then a two-MOSFET inverter", "deg-a2"],
        ["Op-amps and feedback", "Light meter from a photodiode and an op-amp", "deg-a3"], ["RC and RL transients", "Watch a relay coil charge, and tame its spike", "deg-c4"]]),
      mod("dig", "Digital Electronics and Computer Architecture", 10, "Autumn and spring", [
        ["Data representation and two's complement", "Signed-number display on eight LEDs"], ["Boolean algebra and combinational logic", "Simplify a door-lock circuit and build it", "deg-d1"], ["Gates and how they're made", "Measure the switching levels of a real 74HC chip"],
        ["Multiplexers, adders, flip-flops, memory", "4-bit adder and subtractor with an overflow light", "deg-d2"], ["Timing and state machines", "Pedestrian crossing controller", "deg-d3"], ["Putting the blocks together", "Reaction timer from counters and a display"],
        ["Designing a simple CPU", "Tiny processor in Logisim Evolution"], ["Hardware and code for an embedded processor", "Assembly routine that polls a button"]]),
      mod("dpc", "Devices, Power and Communications", 7.5, "Autumn and spring", [
        ["Electrons, holes and energy bands", "LED colour against forward voltage"], ["The pn diode", "Diode as a thermometer"], ["Solar cells", "Plot a small panel's curve and find its best operating point"], ["Bipolar transistors", "Measure gain across several transistors"],
        ["MOSFETs", "Threshold voltage and on-resistance"], ["The electricity grid and connecting solar", "Simulated solar inverter"], ["Switch-mode supplies", "Buck converter in LTspice, then measure a module", "deg-p2"], ["Signals, AM and FM", "Send a tone over a beam of light using AM"]]),
      mod("prg", "Programming for Engineers", 10, "Autumn and spring", [
        ["Variables, types and control flow in C++", "Resistor calculator that checks for bad input"], ["Functions and testing", "Unit converter with its own tests"], ["Arrays, structs and strings", "Packed sensor message"],
        ["Pointers, memory and bits", "Drive a shift register one bit at a time", "deg-e1"], ["Classes", "Reusable button and LED library"], ["Data structures and algorithms", "Circuit solver that reads a list of parts"]]),
      mod("dp1", "Electronics Design Project 1", 7.5, "All year", stages(["The client brief", "The specification", "The design", "Build and test plan", "Report and demonstration"]), { note: "The brief: a rover that finds and identifies hidden signal beacons." })
    ] },
    { n: 2, title: "Year 2", weight: 20, pass: 40, blurb: "From single circuits to whole systems: signals, fields, power, radio and control.", modules: [
      mod("mfe", "Mathematics for Engineers", 5, "Autumn", [["Probability and random variables", "Test how random a noisy sensor is"], ["Statistics and measurement error", "Honest error bars on a resistor batch"], ["Eigenvalues and systems of equations", "Two linked RC circuits and their natural speeds"], ["Numerical methods", "Write a small circuit simulator"]], { note: "Imperial's page for this module couldn't be read, so these four units are our own proposal." }),
      mod("sas", "Signals and Systems", 5, "Autumn", [["Types of data and signals", "Record and sort four real signals"], ["Linear time-invariant systems", "Test whether a circuit really is linear"], ["Convolution", "Add the echo of a room to a clean sound"], ["Sampling and aliasing", "Make a fast tone pretend to be a slow one", "deg-s1"], ["Laplace, Fourier and z-transforms", "Live spectrum display from a microphone", "deg-s2"], ["Filter design", "Heart-rate filter running on a chip", "deg-s3"]]),
      mod("emf", "Electromagnetism", 10, "Autumn and spring", [["Fields, vectors and differential operators", "Map the field around a magnet with a Hall sensor"], ["Line, surface and volume integrals", "Check Gauss's law numerically"], ["Maxwell's equations", "Induce a voltage in a hand-wound coil"], ["Electric fields and capacitance", "Homemade touch sensor from foil"], ["Magnetic fields and inductance", "Wind a coil, predict its inductance, measure it"], ["Transmission lines and scattering parameters", "See reflections on a simulated cable"], ["Waves, waveguides and antennas", "Quarter-wave antenna compared by signal strength", "deg-p3"], ["Radio communication and radar", "Presence detector with a ready-made radar module"]]),
      mod("cas", "Circuits and Systems", 7.5, "Autumn", [["Sensors and low-noise front ends", "Amplifier for a load cell"], ["Sampling and quantisation", "Measure a converter's real resolution"], ["DAC and ADC designs", "R-2R converter from resistors"], ["Analogue filters", "Sallen-Key filter to a specification", "deg-a4"], ["High-current drive", "Motor driver with an H-bridge", "deg-p1"], ["Shift registers, memory and FPGA structure", "LED matrix driver"], ["Verilog and state machines", "Blink, counter and traffic lights in Verilog", "deg-d4"], ["Interfacing and testbenches", "Serial link with a self-checking test"]]),
      mod("pow", "Power Electronics and Power Systems", 7.5, "Spring", [["Step-down converters", "Design a 12 V to 5 V buck converter in LTspice"], ["Step-up converters", "Battery booster, efficiency measured on a module"], ["Transformers", "Low-voltage signal transformer model"], ["Three-phase supplies, star and delta", "Three-phase simulation"], ["Induction machines", "Rotating field shown with three driven coils"], ["Grid power flow and voltage control", "Three-node grid simulator"]]),
      mod("com", "Communications", 7.5, "Spring", [["Modulation and demodulation", "AM and FM decoded in software"], ["Time, frequency and spectrum", "Compare the spectra of real transmissions"], ["Noise", "Find the range where a link starts to fail"], ["Digital communication", "Light-beam modem"], ["Information theory and compression", "Huffman coder for sensor messages"], ["Error correction and link budgets", "Hamming code over a noisy link", "deg-p4"]]),
      mod("ctl", "Control Systems", 7.5, "Spring", [["Closed-loop control", "Hold a light level steady", "deg-s4"], ["Dynamic models and transfer functions", "Work out a motor's model from its step response"], ["Sampled-data systems", "Slow the loop down until it becomes unstable"], ["Stability: Nyquist and Bode", "Predict the gain that causes oscillation"], ["Controller design and root locus", "Motor position control to a specification"], ["PID in practice", "Ball-on-beam balancer"]]),
      mod("dp2", "Electronics Design Project 2", 10, "All year", stages(["The client brief", "The specification", "The design", "Build, test plan and security review", "Report and demonstration"]), { note: "The brief: a self-balancing robot with a live data page." })
    ] },
    { n: 3, title: "Year 3", weight: 36.25, pass: 40, blurb: "Seven options that lead to wearables, smart glasses, edge AI and your own boards, then a client project.", modules: [
      mod("aic", "Analogue Integrated Circuits and Systems", 5, "Autumn", [["Current sources and mirrors", "Two-transistor current mirror"], ["Differential pairs", "Simulated matched pair"], ["CMOS op-amp design", "Op-amp from seven transistors in LTspice"], ["High-performance and current-feedback op-amps", "Compare two op-amps' speed"], ["Switched-capacitor filters and converters", "Resistor made from a switch and a capacitor"]]),
      mod("dsp", "Digital Signal Processing", 5, "Autumn", [["The z-transform and system functions", "Pole and zero plots in Python"], ["FIR filters", "Linear-phase audio filter"], ["IIR filters", "Bass and treble control"], ["DFT and FFT", "Instrument tuner"], ["Multirate processing", "Guitar effect on a chip"]]),
      mod("bio", "Biomedical Electronics", 5, "Autumn", [["Body signals", "Pulse wave from a light sensor"], ["Biopotential amplifiers", "Instrumentation amplifier in simulation"], ["Biochemical sensing", "Conductivity probe for salt water"], ["Safety and regulation", "Risk file for a wearable"], ["Wearables and their energy sources", "Battery-powered pulse band"]]),
      mod("mlr", "Machine Learning", 5, "Autumn", [["Framing a problem", "Collect and label your own gestures"], ["Overfitting and regularisation", "Break a model on purpose"], ["Neural networks", "Train a small network from scratch"], ["Support vector machines", "Two-class sound detector"], ["Nearest neighbours, PCA and clustering", "Gesture recogniser on the XIAO"]]),
      mod("ems", "Embedded Systems", 5, "Spring", [["Low-level interfacing", "Decode a bus with a logic analyser", "deg-e4"], ["Lightweight internet messaging", "Sensor that reports over MQTT"], ["Interrupts", "Missed-press-proof button counter", "deg-e2"], ["Real-time operating systems", "Multi-task firmware with a queue", "deg-e3"], ["Proving deadlines are met", "Pocket synthesiser on an RTOS"]]),
      mod("ins", "Instrumentation", 5, "Spring", [["Accuracy and noise", "Lab write-up with honest errors", "deg-x2"], ["Bridges and amplifiers", "Strain gauge bridge"], ["Oversampling", "Two extra bits from a cheap converter"], ["Oscillators and frequency measurement", "Frequency counter"], ["Correlation, spectrum and reflectometry", "Self-calibrating bench meter"]]),
      mod("dsd", "Digital Systems Design", 5, "Spring", [["FPGA structure and buses", "Memory-mapped LED block"], ["Multipliers", "Shift-and-add multiplier in Verilog"], ["Memory and DMA", "Data mover with a testbench"], ["Hazards and metastability", "Two-flip-flop synchroniser"], ["High-speed design", "CORDIC sine engine"]]),
      mod("pcb", "PCB Design and Manufacture", 5, "Any term", [["Stack-ups and four-layer boards", "Redesign a board on four layers", "deg-b1"], ["Impedance and high-speed routing", "USB-C layout", "deg-b2"], ["EMC and design review", "20-point review of your own board", "deg-b3"], ["Manufacture and testing", "Pass or fail test jig", "deg-b4"]], { note: "Our addition, in the slot where Imperial students take a subject outside the department." }),
      mod("gcp", "Group Consultancy Project", 20, "Summer", stages(["Find a client and agree the brief", "Specification, costs and plan", "Design", "Pre-production prototype", "Hand over and present"]), { note: "The client is a real person you choose: a maker, a cosplayer or a shop owner." })
    ] },
    { n: 4, title: "Year 4", weight: 36.25, pass: 50, blurb: "Six electives, a professional portfolio and your own large project.", modules: [
      ...[["sen", "Sensors", "Autumn", "Every wearable and prop starts with one."], ["rob", "Human-Centered Robotics", "Autumn", "Armour, animatronics and assistive builds."], ["soc", "Digital VLSI System-on-Chip Design", "Autumn", "How the chips you use are made."],
        ["cvp", "Computer Vision and Pattern Recognition", "Spring", "Smart glasses."], ["rfs", "Radio Frequency Subsystems", "Spring", "Your own wireless hardware."], ["ssn", "Sensor Systems and Networks", "Spring", "Home automation at scale."]]
        .map(([id, t, term, why]) => mod(id, t, 5, term, stages(["Unit 1", "Unit 2", "Unit 3", "Unit 4"]), { note: why + " The four topics will be set from Imperial's module page when this elective is written." })),
      mod("prf", "Ethics, Sustainability and Professional Portfolio", 10, "All year", [["Ethics", "Case study"], ["Sustainability", "Repair and power audit of one build"], ["Safety and UK product rules", "Technical file for one project", "deg-x3"], ["Your evidence portfolio", "Portfolio"]]),
      mod("ind", "Individual Project", 30, "All year", [["Proposal", "", "deg-x4"], ...stages(["Background reading", "Specification", "Design", "Build and testing", "Final report and demonstration"])], { note: "You choose the topic." })
    ] }
  ];
  // The current levels that belong before Year 1.
  const FOUNDATION = ["deg-m1", "deg-x1"];
  const UNITS = [], byId = {}, MODULES = YEARS.flatMap((y) => y.modules.map((m) => Object.assign(m, { year: y }))), modById = Object.fromEntries(MODULES.map((m) => [m.id, m]));
  // Links that work in the app and on the website's degree.html.
  const SITE = typeof window !== "undefined" && !!window.DEGREE_SITE;
  const buildHref = (id) => (SITE ? `build-${id}.html` : `#build/${id}`);
  const mathsHref = (id) => (SITE ? `maths.html#${id}` : `#maths/${id}`);
  function add(moduleId, n, unit) {
    const m = modById[moduleId], u = m.units[n - 1];
    Object.assign(unit, { id: `${moduleId}${n}`, code: `Unit ${n}`, title: u.title, module: m, track: "degree", home: "#degree/u/", back: `#degree/${moduleId}`, backName: m.title });
    m.lessons = m.lessons || []; m.lessons[n - 1] = unit; unit.list = m.lessons;
    u.lesson = unit; UNITS.push(unit); byId[unit.id] = unit;
  }
  return { YEARS, MODULES, modById, FOUNDATION, UNITS, byId, add, buildHref, mathsHref, SITE };
})();
