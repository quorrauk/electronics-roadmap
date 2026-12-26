// Degree, Year 2: Signals and Systems (six units). Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table } = EB.DEGREE.kit;
  const alias = (f, fs) => { const m = ((f % fs) + fs) % fs; return m > fs / 2 ? fs - m : m; };

  // ---------- Unit 1 ----------
  G.add("sas", 1, {
    icon: "📈", summary: "A signal is a number that changes. Sort it by type first, and you know which tools will work on it.",
    formulas: [
      { f: "energy = Σ x² × Δt · power = energy ÷ time", says: "A short burst has energy. A signal that never stops has power.", ex: "1 V sine: power 0.5 V²" },
      { f: "x[n] = x(n × T), T = 1 ÷ sample rate", says: "Square brackets: a list of samples. Round ones: a smooth signal.", ex: "100 samples a second: x[25] is at 0.25 s" },
      { f: "x(t − d): the same signal, d later", says: "Minus means later. x(2t) is twice as fast.", ex: "x(t − 3) starts at t = 3" }],
    steps: [
      card("Five questions about any signal", `<ul><li><b>Continuous or sampled?</b> A voltage on a wire, or a list of readings.</li><li><b>Analogue or digital?</b> Any value, or only certain steps.</li><li><b>Periodic or not?</b> Does it repeat for ever?</li><li><b>Known or random?</b> Could you work out the next value?</li><li><b>Energy or power?</b> Does it end, or go on?</li></ul>`,
        choice("A thermometer that you read once a minute, to 0.1 °C. What kind of signal is that?", ["Continuous and analogue", "Sampled and digital", "Periodic"], 1, "It's a list in time (sampled) and it has steps (digital).")),
      card("Energy and power", `<p>Across 1 Ω, a voltage x heats with x² watts. So Σ x² × Δt is called its <b>energy</b>, even when there's no resistor anywhere.</p><p>A clap has a finite energy, and an average power of zero in the long run. A hum has endless energy but a definite <b>power</b>, and that's its RMS squared.</p>`,
        plain("A signal has an RMS of 3 V. What's its power, in V²?", 9, "", "3² = <b>9</b>.")),
      card("Three basic signals", table([["Impulse δ[n]", "1 at n = 0 and 0 everywhere else", "a tap with a hammer"], ["Step u[n]", "0 before n = 0, then 1 for ever", "switching on"], ["Complex exponential e^(jωn)", "goes round and round", "a pure tone"]]) + `<p>Any list of samples is a sum of scaled, shifted impulses. It sounds trivial, and it's the key to the next two units.</p>`,
        plain("u[n] − u[n − 5]. How many samples of this are 1?", 5, "", "From n = 0 to 4: <b>5</b> samples. It's a pulse.")),
      worked("shift, flip and stretch", [
        ["x[n] = 1, 2, 3 at n = 0, 1, 2", ""], ["x[n − 2] is 1, 2, 3 at n = <b>2, 3, 4</b>: later", sum], ["x[−n] is 3, 2, 1 at n = <b>−2, −1, 0</b>: flipped in time", sum], ["x[4 − n]: when is it x[0]? At n = 4. So it's 3, 2, 1 at n = <b>2, 3, 4</b>", sum], ["Always check one point like this. Guessing the direction goes wrong half of the time.", ""]]),
      ask(whole("x has its peak at n = 3. At which n is the peak of x[n − 7]?", 10, "n − 7 = 3, so n = <b>10</b>.")),
      card("Does it repeat?", `<p>Compare a signal with itself, a little later: multiply and average. That's <b>autocorrelation</b>. At a shift of one period, it matches again.</p><p>It finds a rhythm hidden in noise that you couldn't see by eye, because noise never matches itself later.</p>`,
        choice("The match comes back to 0.95 every 20 ms. What have you found?", ["Noise", "Something that repeats 50 times a second"], 1, "1 ÷ 0.02 = 50 Hz.")),
      card("Fault finding: too short a look", `<p>You record 0.1 s and report “not periodic”. It's a heartbeat.</p>`,
        choice("What went wrong?", ["The sensor", "The recording is shorter than one beat", "Heartbeats are random"], 1, "You need at least two full periods, and better ten.")),
      lab("deg-s5", "record and sort signals", `<p>Four mystery signals in Python, and then the light in your own room.</p>`),
      reading("p", "After how many seconds does signal D repeat?", "s", 0.2, 0.9),
      compare("p", "period of D", 0.5, "s", "0.5 s, so twice a second. It's on for a fifth of the time, which is why its mean is 0.20 and its power is 0.20 as well."),
      practice],
    gens: [
      () => { const p = M.int(1, 9), s = M.int(2, 9); return whole(`x has its peak at n = ${p}. At which n is the peak of x[n − ${s}]?`, p + s, `n − ${s} = ${p}, so n = <b>${p + s}</b>.`); },
      () => { const a = [M.int(1, 4), M.int(1, 4), M.int(1, 4)]; const e = a.reduce((q, v) => q + v * v, 0); return whole(`x = ${a.join(", ")}, and 0 everywhere else. What's its energy, Σ x²?`, e, `${a.map((v) => v * v).join(" + ")} = <b>${e}</b>.`); },
      () => { const v = M.int(1, 9), d = M.pick([10, 20, 25, 50]); return plain(`A pulse is ${v} V for ${d}% of the time and 0 for the rest. What's its power, in V²?`, v * v * d / 100, "", `${v}² × ${d / 100} = <b>${r3(v * v * d / 100)}</b>.`); },
      () => { const f = M.pick([50, 100, 200, 500]), n = M.int(5, 60); return calc(`You take ${f} samples a second. At what time is x[${n}]?`, n / f, "s", `${n} ÷ ${f} = <b>${r3(n / f)} s</b>.`); },
      () => oneOf([["A clap: energy or power signal?", ["Energy", "Power"], 0, "It ends."], ["The mains voltage: energy or power signal?", ["Energy", "Power"], 1, "It goes on and on."], ["The hiss of an amplifier: known or random?", ["Known", "Random"], 1, "You can say how big, but not what comes next."], ["A list of 12-bit readings, 1,000 a second. Which words fit?", ["Continuous and analogue", "Sampled and digital"], 1, "A list, with steps."], ["x(3t) compared with x(t) is…", ["three times slower", "three times faster"], 1, "It reaches everything in a third of the time."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("sas", 2, {
    icon: "⚖️", summary: "If a system is linear and doesn't change with time, one test tells you everything it will ever do.",
    formulas: [
      { f: "Linear: a·x + b·y in → a·X + b·Y out", says: "Scaling and adding go straight through.", ex: "A divider is. A diode isn't." },
      { f: "Time-invariant: the same input later gives the same output later", says: "The system doesn't look at the clock.", ex: "An RC filter is. A fading volume knob isn't." },
      { f: "LTI = both", says: "Tones come out as the same tones, only bigger or smaller, and shifted.", ex: "50 Hz in, 50 Hz out" }],
    steps: [
      card("A box with an input and an output", `<p>An amplifier, a filter, a room, a piece of code. You don't look inside. You ask how the output depends on the input.</p><p>For most boxes you'd have to try every input there is. For one kind you don't: those that are <b>linear</b> and <b>time-invariant</b>, LTI for short.</p>`,
        choice("Why do engineers like LTI systems so much?", ["They're cheaper", "One test is enough to predict the answer to any input", "They make no noise"], 1, "That test is the impulse response, in the next unit.")),
      card("Linear", `<p>Two checks in one: feed it a mixture, 3a + 2b. Is the answer 3 times the answer to a, plus 2 times the answer to b?</p><p>From this follows: nothing in gives <b>nothing out</b>. So y = x + 1 is <b>not</b> linear, even though its graph is a straight line.</p>`,
        choice("y = 5x. y = x². y = x + 2. How many are linear?", ["One", "Two", "Three"], 0, "Only y = 5x. x² bends, and x + 2 gives 2 when nothing goes in.")),
      card("Time-invariant", `<p>Do the same experiment tomorrow. Do you get the same result, a day later? Resistors, capacitors and gains that don't change: yes. A box that multiplies by the time, or a switch that opens every second: no.</p>`,
        choice("A radio mixer multiplies the signal by a 1 MHz sine. Is it LTI?", ["Yes", "No: it's linear, but it changes with time"], 1, "And that's why a new frequency can come out of it.")),
      worked("is this circuit linear?", [
        ["A diode and a 10 kΩ resistor to ground", ""], ["In 0.948 V → out 0.464 V", meas], ["In 1.862 V → out 1.329 V", meas], ["Both together: 2.81 V in should give 0.464 + 1.329 = <b>1.79 V</b>", sum], ["In 2.776 V → out <b>2.214 V</b>", meas], ["Not linear. The diode takes its 0.5 V or so from every input, large or small.", ""]]),
      ask(plain("A linear box turns 2 V into 0.5 V. What does it make of 7 V, in V?", 1.75, "V", "7 ÷ 2 × 0.5 = <b>1.75 V</b>.")),
      card("Tones go in, tones come out", `<p>Put a sine into an LTI system. The output is a sine of <b>the same frequency</b>. Only its size and its phase can change.</p><p>It gives you the best test for non-linearity: feed in a pure tone and look for <b>new</b> frequencies. Audio engineers call them harmonic distortion.</p>`,
        choice("1 kHz goes into an amplifier. 1 kHz comes out, and a little 2 kHz and 3 kHz. What do you know?", ["It's LTI", "It bends the signal a little", "The meter is broken"], 1, "New frequencies can't come from an LTI system.")),
      card("Linear enough", `<p>Nothing real is perfectly linear. Every amplifier clips at its supply. But for <b>small</b> signals round a working point, almost anything is nearly a straight line. You did this with the transistor's g<sub>m</sub>.</p><p>So always say <b>for which range</b> you treat something as linear.</p>`,
        choice("An amplifier with a gain of 100 on a 5 V supply gets 0.1 V. What comes out?", ["10 V", "About 5 V, with flat tops"], 1, "The straight-line model ended at 0.05 V.")),
      lab("deg-s6", "test whether a circuit really is linear", `<p>Six black boxes in Python, then one linear and one non-linear circuit on the bench.</p>`),
      reading("r", "With the diode in place, what out/in did you get at about 1 V in?", "", 0.3, 0.7),
      compare("r", "out ÷ in at 1 V", 0.49, "", "About 0.49 at 1 V and 0.80 at 3 V. In a linear circuit, the two would be the same."),
      practice],
    gens: [
      () => { const a = M.int(2, 8), k = M.pick([0.25, 0.5, 1.5, 2, 3]), b = M.int(9, 20); return plain(`A linear box turns ${a} V into ${r3(a * k)} V. What does it make of ${b} V, in V?`, b * k, "V", `${b} ÷ ${a} × ${r3(a * k)} = <b>${r3(b * k)} V</b>.`); },
      () => { const p = M.int(1, 9), q = M.int(1, 9), a = M.int(2, 5), b = M.int(2, 5); return plain(`A linear box answers x with ${p} and y with ${q}. What does it answer to ${a}x + ${b}y?`, a * p + b * q, "", `${a} × ${p} + ${b} × ${q} = <b>${a * p + b * q}</b>.`); },
      () => { const t = M.int(2, 9), d = M.int(3, 12); return whole(`A time-invariant box peaks ${t} ms after a pulse at 0 ms. The pulse comes at ${d} ms. When's the peak, in ms?`, t + d, `Everything moves along: ${d} + ${t} = <b>${t + d} ms</b>.`); },
      () => oneOf([["y[n] = 3x[n] − x[n − 1]. LTI?", ["Yes", "No"], 0, "Only scaling, delaying and adding."], ["y[n] = x[n] × x[n − 1]. Linear?", ["Yes", "No"], 1, "Double the input and the output becomes four times as big."], ["y[n] = n × x[n]. Time-invariant?", ["Yes", "No"], 1, "It multiplies by the clock."], ["y[n] = |x[n]|. Linear?", ["Yes", "No"], 1, "−1 and 1 add up to 0, but their answers add up to 2."], ["440 Hz goes into a guitar pedal, and 440, 880 and 1,320 Hz come out. LTI?", ["Yes", "No"], 1, "There are new frequencies."], ["A long cable: linear and time-invariant?", ["Yes, very nearly", "No"], 0, "It delays and weakens, the same way every time."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("sas", 3, {
    icon: "🏛️", summary: "Clap once in a cathedral, record the answer, and you can put any sound inside it.",
    formulas: [
      { f: "y[n] = Σ x[k] × h[n − k]", says: "Each input sample starts its own copy of h. Add up all the copies.", ex: "[1, 2, 3] ∗ [1, 1] = [1, 3, 5, 3]" },
      { f: "length of y = length of x + length of h − 1", says: "The last copy starts at the last input sample.", ex: "3 + 2 − 1 = 4" },
      { f: "Σ y = Σ x × Σ h", says: "A quick check.", ex: "6 × 2 = 12 = 1 + 3 + 5 + 3" },
      { f: "Convolution in time ↔ multiplication in frequency", says: "The reason why filters are easy to design by frequency.", ex: "Y(f) = X(f) × H(f)" }],
    steps: [
      card("The impulse response", `<p>Give an LTI system one sample of 1, and then silence. What comes out is its <b>impulse response h[n]</b>. For a room it's the echo of one clap. For an RC circuit it's a decaying exponential.</p><p>It holds everything there is to know about the system.</p>`,
        plain("h = [0.5, 0.3, 0.2]. The input is one single sample of 4. What's the second output sample?", 1.2, "", "4 × 0.3 = <b>1.2</b>. The box is linear, so the whole of h is scaled by 4.")),
      card("Any input is a row of impulses", `<p>The input [1, 2, 3] is an impulse of 1 now, one of 2 a step later, and one of 3 a step after that. Each starts <b>its own copy of h</b>, scaled and delayed. Then you add up the copies.</p><p>That's allowed because the system is linear (add, scale) and time-invariant (delay). It's called <b>convolution</b>, written ∗.</p>`,
        choice("Which two properties make this work?", ["Cheap and small", "Linear and time-invariant", "Digital and fast"], 1, "Without them, the copies would influence each other or change shape.")),
      worked("[1, 2, 3] ∗ [1, 1]", [
        ["Copy from 1: &nbsp;1, 1", sum], ["Copy from 2, one later: &nbsp;0, 2, 2", sum], ["Copy from 3, two later: &nbsp;0, 0, 3, 3", sum], ["Add them: <b>1, 3, 5, 3</b>", sum], ["Length: 3 + 2 − 1 = 4 ✓", sum], ["Sum: 6 × 2 = 12, and 1 + 3 + 5 + 3 = 12 ✓", sum]]),
      ask(plain("[2, 1] ∗ [3, 4]. What's the middle number of the three?", 11, "", "2 × 4 + 1 × 3 = <b>11</b>. All three: 6, 11, 4.")),
      card("You've done this before", `<p>A moving average of 4 is a convolution with [¼, ¼, ¼, ¼]. An edge finder is one with [1, −1]. Multiplying polynomials is one too: (1 + 2x + 3x²)(1 + x) = 1 + 3x + 5x² + 3x³.</p><p>And even long multiplication: 123 × 11 = 1353.</p>`,
        choice("What does convolving with [1, −1] show?", ["The average", "How much each sample changed from the last", "The biggest one"], 1, "y[n] = x[n] − x[n − 1]. It's 0 wherever nothing changes.")),
      card("One system after another", `<p>Two LTI boxes in a row act as one, with h = h₁ ∗ h₂. And the order doesn't matter. In frequency it's even simpler: the gains <b>multiply</b> (or add, in dB).</p>`,
        plain("At 1 kHz the first filter has a gain of 0.5 and the second 0.2. What do both do together?", 0.1, "", "0.5 × 0.2 = <b>0.1</b>.")),
      card("Counting the cost", `<p>Half a second of echo at 8,000 samples a second is 4,000 numbers. For each second of sound, that's 8,000 × 4,000 = 32 million multiplications. At 44,100 a second and 3 seconds of cathedral it's 5.8 thousand million.</p><p>The trick is to go to frequency with the FFT, multiply there, and come back.</p>`,
        plain("An h of 500 samples at 8,000 samples a second. How many million multiplications each second?", 4, "", "500 × 8,000 = <b>4 million</b>.")),
      card("Fault finding: it starts too early", `<p>You add a room's echo to a voice, and hear a faint echo <b>before</b> each word.</p>`,
        choice("What have you probably done?", ["Used too long an h", "Used h back to front, or started it before n = 0", "Sampled too fast"], 1, "A real system can't answer before it's asked. That's called causal: h[n] = 0 for n below 0.")),
      lab("deg-s7", "put a sound in a room", `<p>Write the convolution yourself, in four lines, and hear the difference.</p>`),
      reading("l", "How many samples long is the sound with the room?", "", 9000, 14000),
      compare("l", "output length", 11999, "", "8,000 + 4,000 − 1 = 11,999. The last sample of the sound still has its whole echo to come."),
      practice],
    gens: [
      () => { const a = [M.int(1, 5), M.int(1, 5)], b = [M.int(1, 5), M.int(1, 5)]; const m = a[0] * b[1] + a[1] * b[0]; return whole(`[${a}] ∗ [${b}]. What's the middle one of the three numbers?`, m, `${a[0]} × ${b[1]} + ${a[1]} × ${b[0]} = <b>${m}</b>.`); },
      () => { const a = M.int(3, 200), b = M.int(3, 60); return whole(`A signal of ${a} samples and an h of ${b} samples. How long is the output?`, a + b - 1, `${a} + ${b} − 1 = <b>${a + b - 1}</b>.`); },
      () => { const x = [M.int(1, 5), M.int(1, 5), M.int(1, 5)], h = [M.int(1, 3), M.int(1, 3)], s = (x[0] + x[1] + x[2]) * (h[0] + h[1]); return whole(`[${x}] ∗ [${h}]. What do all of the output samples add up to?`, s, `${x[0] + x[1] + x[2]} × ${h[0] + h[1]} = <b>${s}</b>. You don't have to do the convolution.`); },
      () => { const x = [M.int(2, 9), M.int(2, 9), M.int(2, 9), M.int(2, 9)], s = (x[1] + x[2] + x[3]) / 3; return plain(`The last four readings are ${x.join(", ")}. A moving average of 3 gives what now?`, s, "", `(${x[1]} + ${x[2]} + ${x[3]}) ÷ 3 = <b>${r3(s)}</b>.`); },
      () => { const a = M.pick([0.5, 0.8, 0.25, 0.4]), b = M.pick([0.5, 0.2, 0.1, 0.9]); return plain(`Two filters in a row have gains of ${a} and ${b} at some frequency. What do both do together?`, a * b, "", `${a} × ${b} = <b>${r3(a * b)}</b>.`); }
    ] });

  // ---------- Unit 4 ----------
  G.add("sas", 4, {
    icon: "🎞️", summary: "Look often enough and you lose nothing. Look too seldom, and you see things that aren't there.",
    formulas: [
      { f: "sample rate > 2 × the highest frequency", says: "Then the samples hold everything.", ex: "20 kHz of sound: more than 40,000 a second" },
      { f: "alias = |f − nearest multiple of fs|", says: "Too fast a tone comes out as this slower one.", ex: "1,040 Hz at 1,000 per second: 40 Hz" },
      { f: "Filter first, then sample", says: "Afterwards nobody can tell a real 40 Hz from a false one.", ex: "The anti-alias filter sits before the ADC" }],
    steps: [
      card("Between the dots", `<p>You take 1,000 readings a second. What happens between them, you don't see. Can you still get the whole signal back?</p><p><b>Yes, exactly</b>, as long as it contains nothing at or above half of the sample rate. That's the sampling theorem. Half of the sample rate is called the <b>Nyquist frequency</b>.</p>`,
        plain("You sample at 8,000 per second, as a telephone does. Below which frequency must the sound stay, in Hz?", 4000, "Hz", "8,000 ÷ 2 = <b>4,000 Hz</b>.")),
      card("The wheel that turns backwards", `<p>In films, wheels sometimes seem to turn slowly backwards. The camera takes 24 pictures a second, and the wheel makes almost a full turn between two of them.</p><p>Your ADC does the same. A tone just <b>above</b> the sample rate looks like a slow one. It's called an <b>alias</b>.</p>`,
        calc("You sample a 1,040 Hz tone 1,000 times a second. What does it look like?", 40, "Hz", "1,040 − 1,000 = <b>40 Hz</b>.")),
      worked("where does it land?", [
        ["Sample rate 1,000 per second", ""], ["490 Hz: below 500, so it stays <b>490 Hz</b>", sum], ["790 Hz: the nearest multiple is 1,000, so 1,000 − 790 = <b>210 Hz</b>", sum], ["2,300 Hz: the nearest is 2,000, so <b>300 Hz</b>", sum], ["Nothing can come out above 500 Hz. Think of the frequency axis as a strip of paper, folded at 500, at 1,000, at 1,500 …", ""]]),
      ask(calc("Sample rate 200 per second. Where does 50 Hz mains hum's third harmonic, 150 Hz, land?", 50, "Hz", "200 − 150 = <b>50 Hz</b>. It lands right on top of the hum itself.")),
      card("Filter first", `<p>Once sampled, a false 40 Hz looks exactly like a true one. So whatever is too fast must go <b>before</b> the ADC, with a real, analogue low-pass filter.</p><p>No filter cuts off like a knife. So sample faster than twice, to leave it some room: CDs sample at 44,100 for 20,000 Hz.</p>`,
        choice("Can you remove the alias in software afterwards?", ["Yes, with a good digital filter", "No, it can't be told apart from a real signal"], 1, "The information is gone.")),
      card("Getting it back", `<p>A DAC holds each value until the next one, so it makes a staircase. The sharp steps are extra frequencies, all above Nyquist. A low-pass filter after the DAC takes them away, and what's left is the original.</p>`,
        choice("Why does a DAC need a filter?", ["To make it louder", "To take away the extra frequencies in the staircase"], 1, "Sampling and playing back each need one.")),
      card("Aliasing on purpose", `<p>Sometimes you want it. A sampling oscilloscope looks at a 10 GHz signal by taking one point from each of thousands of repeats, each a little later. A strobe lamp makes a spinning fan stand still.</p>`,
        plain("A fan turns 25 times a second. You flash 24 times a second. How many turns a second does it seem to make?", 1, "", "25 − 24 = <b>1</b> turn a second.")),
      card("Fault finding: a slow wave in the log", `<p>You log a temperature sensor every 0.99 s. The log shows a smooth wave with a period of about 2 s. The sensor's cable runs beside a mains lead.</p>`,
        choice("What is it?", ["A real change in temperature", "50 Hz hum, sampled much too slowly"], 1, "49.5 periods fit into each 0.99 s, so each reading lands half a wave further on. Average over a whole number of mains periods, or filter the input.")),
      lab("deg-s1", "make a fast tone pretend to be a slow one", `<p>One wire and an Arduino are enough to fool yourself.</p>`),
      reading("a", "What did the 1,040 Hz tone look like?", "Hz", 30, 50),
      compare("a", "alias of 1,040 Hz", 40, "Hz", "It has exactly the same pattern as the real 40 Hz tone. From the samples alone, nobody could tell them apart."),
      practice],
    gens: [
      () => { const fs = M.pick([1000, 2000, 8000]), f = fs + M.int(1, 9) * fs / 20; return calc(`You sample a ${f} Hz tone ${fs} times a second. What does it look like?`, alias(f, fs), "Hz", `${f} − ${fs} = <b>${r3(alias(f, fs))} Hz</b>.`); },
      () => { const fs = M.pick([1000, 2000, 8000]), f = fs - M.int(1, 9) * fs / 20; return calc(`You sample a ${f} Hz tone ${fs} times a second. What does it look like?`, alias(f, fs), "Hz", `${fs} − ${f} = <b>${r3(alias(f, fs))} Hz</b>.`); },
      () => { const f = M.int(2, 40) * 100; return calc(`The highest frequency in a signal is ${f} Hz. Above which sample rate do you lose nothing (in hertz)?`, 2 * f, "Hz", `2 × ${f} = <b>${2 * f} Hz</b>.`); },
      () => { const a = M.int(12, 40), b = a - M.int(1, 4); return whole(`A wheel turns ${a} times a second. A camera takes ${b} pictures a second. How many turns a second does it seem to make?`, a - b, `${a} − ${b} = <b>${a - b}</b>.`); },
      () => oneOf([["Where does the anti-alias filter go?", ["Before the ADC", "After the ADC", "After the DAC"], 0, "Afterwards it's too late."], ["100 samples a second, and a 60 Hz tone. Is that fast enough?", ["Yes", "No"], 1, "You need more than 120."], ["A signal holds nothing above 3 kHz, and you sample at 8 kHz. What's lost?", ["The part between the samples", "Nothing"], 1, "That's the sampling theorem."]])
    ] });

  // ---------- Unit 5 ----------
  G.add("sas", 5, {
    icon: "🗺️", summary: "Three maps of the same signal. Learn which one makes your problem easy.",
    formulas: [
      { f: "z = e^(sT), T = 1 ÷ sample rate", says: "The way from smooth time to samples.", ex: "s = −100, T = 1 ms: z = 0.905" },
      { f: "z⁻¹ = one sample later", says: "Turns code into algebra.", ex: "y[n] = 0.9y[n−1] + 0.1x[n] → H = 0.1 ÷ (1 − 0.9z⁻¹)" },
      { f: "Stable: poles left of the axis (s), or inside the circle (z)", says: "|z| < 1 fades. |z| > 1 grows.", ex: "0.9 fades, 1.1 runs away" },
      { f: "FFT: step = fs ÷ N", says: "How finely it can tell frequencies apart.", ex: "4,000 ÷ 128 = 31.25 Hz" }],
    steps: [
      card("Which map when?", table([["Fourier", "Which frequencies are in it?", "spectra, radio, sound"], ["Laplace, s", "How do smooth circuits start, ring and settle?", "filters, control"], ["z", "The same for code that runs once per sample", "digital filters"]]) + `<p>s = jω gives Fourier back from Laplace, and z = e^(jωT) gives it back from z.</p>`,
        choice("You want to know whether your filter code will run away. Which map?", ["Fourier", "z"], 1, "Look at where its poles are.")),
      card("One sample later", `<p>In code you write y[n − 1]. In z it's Y × z⁻¹. So a line of code becomes algebra:</p><p>y[n] = 0.9 y[n − 1] + 0.1 x[n]<br>Y = 0.9 z⁻¹ Y + 0.1 X<br><b>H = Y ÷ X = 0.1 ÷ (1 − 0.9 z⁻¹)</b></p><p>The <b>pole</b> is where the bottom is zero: z = 0.9.</p>`,
        plain("y[n] = 0.7 y[n − 1] + 0.3 x[n]. Where's its pole?", 0.7, "", "1 − 0.7 z⁻¹ = 0 gives z = <b>0.7</b>.")),
      worked("from an RC filter to code", [
        ["RC = 10 ms, so the pole is at s = −1 ÷ RC = <b>−100</b>", sum], ["1,000 samples a second: T = 1 ms", mine], ["z = e^(sT) = e^(−0.1) = <b>0.905</b>", sum], ["So y[n] = 0.905 y[n − 1] + 0.095 x[n]", sum], ["The two numbers add up to 1, so a steady input comes through unchanged", sum], ["In code: y += 0.095 × (x − y). You've been using this since Year 1.", ""]]),
      ask(plain("A pole at s = −50, with 1,000 samples a second. Where is it in z?", 0.951, "", "e^(−50 × 0.001) = e^(−0.05) = <b>0.951</b>.", { tol: 0.003 })),
      card("Inside the circle", `<p>Each step, a pole's part is multiplied by the pole. 0.9 × 0.9 × 0.9 … fades. 1.1 × 1.1 … grows. −0.9 fades too, but flips its sign at each step.</p><p>So: <b>stable means that every pole is inside the unit circle</b>, |z| &lt; 1. It's the left half of the s-plane, rolled up.</p>`,
        choice("Poles at 0.5 and −1.02. Stable?", ["Yes", "No"], 1, "1.02 is outside. It grows slowly, and flips at every sample.")),
      card("The FFT", `<p>The discrete Fourier transform compares your N samples with N tones. Done directly, that's N × N steps. The <b>FFT</b> splits them into even and odd ones, again and again, and needs only about N × log₂ N.</p><p>For N = 1,024: a million against ten thousand. This one trick made digital radio, MP3 and MRI scanners practical.</p>`,
        plain("4,000 samples a second, N = 128. How far apart are the FFT's frequencies, in Hz?", 31.25, "Hz", "4,000 ÷ 128 = <b>31.25 Hz</b>. To see finer, record for longer.")),
      card("Windows", `<p>The FFT acts as if your recording repeats for ever. If the end doesn't fit the start, there's a jump, and it smears the tone over many frequencies: <b>leakage</b>. Fade the recording in and out with a <b>window</b>, and the smear shrinks. In return each peak gets a little wider.</p>`,
        choice("Two tones, 1 Hz apart and equally strong, in a recording of 1 s. What helps to separate them?", ["A window", "A longer recording"], 1, "The step is 1 ÷ time. A window makes the peaks wider, not narrower.")),
      card("Fault finding: a peak that moves", `<p>Your spectrum shows a peak at 30 Hz. You change the sample rate from 1,000 to 1,010 per second, and the peak moves to 40 Hz.</p>`,
        choice("What's the tone's true frequency?", ["30 Hz", "970 Hz", "1,030 Hz"], 1, "1,000 − 970 = 30, and 1,010 − 970 = 40. A true 30 Hz tone wouldn't have moved.")),
      lab("deg-s2", "a live spectrum display", `<p>Write out the FFT once by hand, then run it on an Arduino with a microphone.</p>`),
      reading("f", "In the Python program, how much was left of the smaller tone (true size 0.5, at 120.5 Hz) without a window?", "", 0.15, 0.45),
      compare("f", "size at 120 Hz", 0.32, "", "A tone exactly half way between two steps shares itself out, so each side shows at most 64% of it: 0.32. Noise moves it a little, and the program gives 0.27."),
      practice],
    gens: [
      () => { const a = M.int(50, 97) / 100; return plain(`y[n] = ${a} y[n − 1] + ${r3(1 - a)} x[n]. Where's its pole?`, a, "", `z = <b>${a}</b>.`, { tol: 0.001 }); },
      () => { const s = M.pick([20, 50, 100, 200, 300]), z = Math.exp(-s / 1000); return plain(`A pole at s = −${s}, with 1,000 samples a second. Where is it in z?`, z, "", `e^(−${s / 1000}) = <b>${r3(z)}</b>.`, { tol: 0.003 }); },
      () => { const fs = M.pick([1000, 4000, 8000, 16000]), n = M.pick([64, 128, 256, 512, 1024]); return plain(`${fs} samples a second, and an FFT of ${n}. How far apart are its frequencies, in Hz?`, fs / n, "Hz", `${fs} ÷ ${n} = <b>${r3(fs / n)} Hz</b>.`); },
      () => { const fs = M.pick([1000, 2000, 4000]), n = 200, k = M.int(5, 60); return plain(`${fs} samples a second, N = ${n}. Which frequency is bin ${k}, in Hz?`, k * fs / n, "Hz", `${k} × ${fs} ÷ ${n} = <b>${k * fs / n} Hz</b>.`); },
      () => { const p = M.pick([0.3, 0.95, -0.8, 1.05, -1.2, 0.99, 1.3]); return choice(`A filter has one pole at z = ${String(p).replace("-", "−")}. Is it stable?`, ["Yes", "No"], Math.abs(p) < 1 ? 0 : 1, `|z| = ${Math.abs(p)}, which is ${Math.abs(p) < 1 ? "inside" : "outside"} the circle.`); }
    ] });

  // ---------- Unit 6 ----------
  G.add("sas", 6, {
    icon: "🎛️", summary: "Say what should pass and what shouldn't. Then choose the smallest filter that does it.",
    formulas: [
      { f: "FIR: y = Σ bₖ x[n − k]", says: "Only inputs. Always stable, and can delay all frequencies equally.", ex: "Moving average" },
      { f: "IIR: also uses its own past outputs", says: "Much less work, but it can run away.", ex: "y += a × (x − y)" },
      { f: "a = 1 − e^(−2π fc ÷ fs)", says: "The smoothing number for a cut-off fc.", ex: "4 Hz at 100 per second: 0.222" },
      { f: "delay of an N-point symmetric FIR = (N − 1) ÷ 2 samples", says: "The price of being smooth.", ex: "101 points: 50 samples" }],
    steps: [
      card("Write down what you need", `<p>Before you choose a filter, write four numbers:</p><ul><li><b>Pass band</b>: what must come through, and how evenly</li><li><b>Stop band</b>: what must go, and by how much</li><li>The gap between the two. The narrower it is, the bigger the filter.</li><li>The <b>delay</b> you can put up with</li></ul>`,
        choice("A pulse sensor: keep 0.7 to 3 Hz. Which unwanted things are lower and higher than that?", ["Hum below, drift above", "Slow drift from moving below, mains hum above"], 1, "So you need a band-pass: a high-pass and a low-pass in a row.")),
      card("FIR or IIR?", table([["", "FIR", "IIR"], ["Uses", "inputs only", "its own outputs too"], ["Stable", "always", "only if the poles are inside the circle"], ["Steps for a sharp cut", "50 to 500", "5 to 20"], ["Wave shapes", "can keep them exactly", "shifts frequencies differently"]]),
        choice("A tiny chip has to smooth a temperature. Which one?", ["FIR with 200 points", "IIR with one line of code"], 1, "The shape hardly matters here, and the chip is small.")),
      worked("a one-line low-pass", [
        ["Cut-off 4 Hz, 100 samples a second", mine], ["a = 1 − e^(−2π × 4 ÷ 100) = 1 − e^(−0.251)", sum], ["a = <b>0.222</b>", sum], ["Code: y += 0.222 × (x − y)", ""], ["At 50 Hz one stage leaves about 0.125", sum], ["Two in a row leave 0.125² = <b>0.016</b>. Stages multiply.", sum]]),
      ask(plain("Cut-off 1 Hz, 100 samples a second. What's a?", 0.0609, "", "1 − e^(−0.0628) = <b>0.061</b>.", { tol: 0.03 })),
      card("Low-pass to high-pass", `<p>Smooth heavily and you have the slow part: the drift. <b>Take it away</b> from the signal, and the fast part is left. That's a high-pass:</p><p>slow += a × (x − slow)<br>fast = x − slow</p><p>You could also subtract 1 − H(f). It's the same thing.</p>`,
        choice("The input is a steady 500. What does this high-pass give after a while?", ["500", "0"], 1, "slow becomes 500, so nothing is left. A steady level is the lowest frequency of all.")),
      card("Designing an FIR", `<p>The perfect low-pass has an impulse response that never ends, sin(x) ÷ x. So cut it to N points, and <b>fade the ends</b> with a window, or you'll get ripples.</p><p>Rule of thumb: N ≈ 3.3 × fs ÷ the width of the gap (with a Hamming window, which gives about 50 dB).</p>`,
        plain("fs = 8,000 per second, pass up to 1,000 Hz and stop from 1,200 Hz. About how many points?", 132, "", "3.3 × 8,000 ÷ 200 = <b>132</b>.", { tol: 0.03 })),
      card("Delay", `<p>Smoothing needs the past, so the output is always a little late. For a heartbeat on a screen, 0.1 s doesn't matter. In a balancing robot, 0.1 s makes it fall over. That's why control loops use as little filtering as they can.</p>`,
        plain("A symmetric FIR with 101 points at 1,000 samples a second. How late is its output, in ms?", 50, "ms", "(101 − 1) ÷ 2 = 50 samples = <b>50 ms</b>.")),
      card("Fault finding: works on the PC, not on the chip", `<p>Your IIR filter with a cut-off of 0.1 Hz at 10,000 samples a second is fine in Python. On the chip, with whole numbers, the output sticks before it reaches the right value.</p>`,
        choice("Why?", ["The chip is too slow", "a is about 0.00006, so a × (x − y) is rounded to 0", "It has too many poles"], 1, "Keep y with extra bits, or sample more slowly. A cut-off far below the sample rate always causes this.")),
      lab("deg-s3", "a heart-rate filter on a chip", `<p>Design it with numbers, test it on a spoilt signal, then run it on an Arduino.</p>`),
      reading("b", "How many beats did your filter find in 25 s, where there were really 30?", "", 25, 35),
      compare("b", "beats in 25 s", 30, "", "All 30, where the raw signal gave 147. The sensor was never the problem."),
      practice],
    gens: [
      () => { const fc = M.pick([0.5, 1, 2, 5]), fs = M.pick([50, 100, 200]), a = 1 - Math.exp(-2 * PI * fc / fs); return plain(`y += a × (x − y), with a cut-off of ${fc} Hz at ${fs} samples a second. What's a?`, a, "", `1 − e^(−2π × ${fc} ÷ ${fs}) = <b>${M.round(a, 4)}</b>.`, { tol: 0.03 }); },
      () => { const g = M.pick([0.1, 0.2, 0.3, 0.5]), n = M.int(2, 3); return plain(`One stage leaves ${g} of the hum. What do ${n} stages in a row leave?`, Math.pow(g, n), "", `${g}^${n} = <b>${r3(Math.pow(g, n))}</b>.`); },
      () => { const n = 2 * M.int(5, 100) + 1, fs = M.pick([500, 1000, 2000]); return plain(`A symmetric FIR with ${n} points at ${fs} samples a second. How late is its output, in ms?`, (n - 1) / 2 / fs * 1000, "ms", `${(n - 1) / 2} samples ÷ ${fs} = <b>${r3((n - 1) / 2 / fs * 1000)} ms</b>.`); },
      () => { const x = M.int(20, 90), y = M.int(1, 19), a = M.pick([0.1, 0.2, 0.25, 0.5]); return plain(`y is ${y} and a new reading is ${x}. What does y += ${a} × (x − y) make of y?`, y + a * (x - y), "", `${y} + ${a} × ${x - y} = <b>${r3(y + a * (x - y))}</b>.`, { tol: 0.005 }); },
      () => oneOf([["Which kind of filter can never become unstable?", ["FIR", "IIR"], 0, "It doesn't use its own output."], ["You must keep the exact shape of a pulse. Which one?", ["Symmetric FIR", "IIR"], 0, "It delays all frequencies by the same time."], ["You halve the gap between pass band and stop band. What happens to an FIR's length?", ["It halves", "It doubles", "Nothing"], 1, "Sharper costs more."], ["What removes a slow drift?", ["A low-pass", "A high-pass"], 1, "Drift is a very low frequency."]])
    ] });
})();
