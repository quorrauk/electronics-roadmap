// Degree, Year 2: Control Systems (six units). Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table } = EB.DEGREE.kit;

  // ---------- Unit 1 ----------
  G.add("ctl", 1, {
    icon: "🎯", summary: "Measure, compare, correct. A loop beats a good guess, because it notices when the world changes.",
    formulas: [
      { f: "error = target − measured", says: "The only thing a controller reacts to.", ex: "500 − 480 = 20" },
      { f: "result = L ÷ (1 + L) × target", says: "L is the gain once round the loop. Bigger L, smaller error.", ex: "L = 9: 90% of the target" },
      { f: "drive = Kp × error + Ki × ∫ error dt", says: "The integral goes on pushing until the error is zero.", ex: "PI control" }],
    steps: [
      card("Open and closed", `<p>A toaster heats for 2 minutes, whatever happens. That's <b>open loop</b>. A thermostat looks at the temperature and decides again and again. That's <b>closed loop</b>.</p><p>Four blocks: the thing you control (the <b>plant</b>), the <b>sensor</b>, the <b>controller</b> and the <b>target</b>.</p>`,
        choice("A lamp dims itself when the sun comes out, so that the desk always gets the same light. Which is it?", ["Open loop", "Closed loop"], 1, "It measures the light and corrects.")),
      card("Proportional: push harder when you're further off", `<p>drive = Kp × error. It's simple, and it leaves an error. Why? With no error there'd be no drive, and then the lamp would be off.</p><p>With a gain of <b>L</b> once round the loop, you get L ÷ (1 + L) of what you asked for.</p>`,
        plain("The loop gain is 4. What percentage of the target do you get?", 80, "%", "4 ÷ 5 = <b>80%</b>.")),
      worked("a lamp with P control", [
        ["One step of drive gives 3 units of light, and the room adds 20", mine], ["Target 100, Kp = 1. So L = 3", sum], ["light = 3 × (100 − light) + 20", sum], ["4 × light = 320, so light = <b>80</b>, not 100", sum], ["Somebody opens the curtain, and the room gives 50: 350 ÷ 4 = <b>87.5</b>", sum], ["The error depends on the room. That's the weak point of P alone.", ""]]),
      ask(plain("The same lamp with Kp = 3 and 50 units from the room. What's the light?", 95, "", "9 × (100 − light) + 50 = light, so 950 ÷ 10 = <b>95</b>.")),
      card("Integral: don't forget the past", `<p>Add up the error over time. As long as there's <b>any</b> error, the sum grows and pushes harder. It only rests when the error is exactly zero.</p><p>So a PI loop has no steady error. The price: it can overshoot, because the sum has to be worked off again.</p>`,
        choice("A PI loop has settled. What's the error, and what's the integral?", ["Both are 0", "The error is 0, and the integral is whatever the lamp needs"], 1, "That's how it can push with no error.")),
      card("Fault finding: wind-up", `<p>You cover the lamp for a minute and uncover it. The light jumps far too high and stays there for a long time.</p>`,
        choice("What happened?", ["The sensor broke", "The integral grew all that minute, and now it must shrink again", "Kp is too small"], 1, "It's called wind-up. Stop adding when the drive is already at its limit. The sketch in the lab does that in one line.")),
      card("What a loop can't do", `<p>It can't be better than its <b>sensor</b>. It can't push harder than its <b>actuator</b>. And it can't react before it has seen something. A loop fixes a bad lamp, but never a bad sensor.</p>`,
        choice("Your light sensor reads 10% too high. What does a perfect PI loop do?", ["Corrects it", "Holds the real light about 10% too low"], 1, "It makes the reading right, not the light.")),
      lab("deg-s4", "hold a light level steady", `<p>Tune it in Python, then build it and shine a torch at it.</p>`),
      reading("k", "In the Python table, what light does Kp = 1 with no Ki give at 4 s? (Target 100.)", "", 80, 95),
      compare("k", "light with Kp = 1", 87.5, "", "(3 × 100 + 50) ÷ 4 = 87.5. You can work out a P loop's error before you build it."),
      practice],
    gens: [
      () => { const L = M.pick([1, 3, 4, 9, 19, 24, 49]); return plain(`A P loop has a loop gain of ${L}. What percentage of the target do you get?`, 100 * L / (1 + L), "%", `${L} ÷ ${1 + L} = <b>${r3(100 * L / (1 + L))}%</b>.`); },
      () => { const e = M.pick([1, 2, 4, 5, 10]); return whole(`You can live with an error of ${e}%. Which loop gain do you need at least?`, 100 / e - 1, `1 ÷ (1 + L) = ${e / 100}, so L = ${100 / e} − 1 = <b>${100 / e - 1}</b>.`); },
      () => { const kp = M.pick([0.5, 1, 2, 4]), t = M.int(30, 90) * 10, m = t - M.int(1, 9) * 10; return plain(`Kp = ${kp}, target ${t}, reading ${m}. What's the drive from P?`, kp * (t - m), "", `${kp} × ${t - m} = <b>${kp * (t - m)}</b>.`); },
      () => { const e = M.int(2, 20), ki = M.pick([0.5, 2, 5]), s = M.int(2, 8); return plain(`The error stays at ${e} for ${s} seconds, and Ki = ${ki}. How much drive has the integral added?`, e * ki * s, "", `${ki} × ${e} × ${s} = <b>${e * ki * s}</b>.`); },
      () => oneOf([["Which part removes the steady error?", ["P", "I"], 1, "It goes on adding until the error is zero."], ["A washing machine runs each programme for a fixed time. Which is it?", ["Open loop", "Closed loop"], 0, "It doesn't look at how clean the clothes are."], ["Your loop reads the wrong temperature. What does it hold?", ["The right temperature", "The wrong temperature"], 1, "It trusts its sensor."], ["You raise Kp in a P loop. What happens to the error?", ["It gets smaller", "It gets bigger"], 0, "Until the loop starts to swing."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("ctl", 2, {
    icon: "📐", summary: "Push it once and watch. Two numbers from that curve describe a motor well enough to design for it.",
    formulas: [
      { f: "τ dv/dt + v = K u", says: "First order: a gain K and a time constant τ.", ex: "Motor speed, a room's warmth, an RC filter" },
      { f: "G(s) = K ÷ (τs + 1)", says: "The same as a transfer function. Speed over drive.", ex: "K = 7 ÷ (0.08 s + 1)" },
      { f: "position = speed ÷ s", says: "Turning speed into position adds an integrator.", ex: "K ÷ (s(τs + 1))" },
      { f: "closed loop = CG ÷ (1 + CG)", says: "Controller C, plant G, feedback 1.", ex: "Learn this one by heart" }],
    steps: [
      card("What's a model for?", `<p>You could tune a loop by trying. With a <b>model</b> you can try a thousand settings on a computer, find the limits, and break nothing.</p><p>A good model is as simple as it can be. For a small motor, two numbers are enough.</p>`,
        choice("Your model leaves out the gear wheels' weight, and still predicts the motor within 3%. What do you do?", ["Add the gears", "Leave it. It's good enough for the job"], 1, "Every extra number has to be measured, and brings its own error.")),
      card("Why a motor is first order", `<p>The drive makes a torque. A motor that turns works as a generator too and pushes back, the more the faster it goes. So it speeds up quickly at first, then less and less, until both balance.</p><p>That's the RC curve again: 63% after τ, 95% after 3τ.</p>`,
        calc("A motor's time constant is 80 ms. After how long is it at 95% of its speed?", 0.24, "s", "3 × 80 ms = <b>240 ms</b>.")),
      card("Reading a step", `<p>Speed from a coarse encoder jumps about. The <b>position</b> is much smoother. After a while it's a straight line, and two things can be read off:</p><ul><li>its <b>slope</b> is the final speed</li><li>drawn backwards, it meets the time axis at exactly <b>t = τ</b></li></ul>`,
        choice("Why does the straight line start late?", ["The motor lost some way while it was speeding up", "The encoder is slow"], 0, "It lost v × τ of distance, so it looks as if it had started τ later.")),
      worked("a motor from two readings", [
        ["Drive 200. At 0.4 s: 450 counts. At 0.6 s: 731 counts", meas], ["Speed: (731 − 450) ÷ 0.2 = <b>1,405</b> counts a second", sum], ["K = 1,405 ÷ 200 = <b>7.0</b> counts a second for each step of drive", sum], ["731 counts at this speed take 0.52 s", sum], ["τ = 0.60 − 0.52 = <b>0.08 s</b>", sum], ["So G(s) = 7.0 ÷ (0.08 s + 1)", ""]]),
      ask(calc("At 0.5 s a motor has done 800 counts, and its final speed is 2,000 counts a second. What's τ?", 0.1, "s", "800 ÷ 2,000 = 0.4 s, and 0.5 − 0.4 = <b>0.1 s</b>.")),
      card("Blocks in a loop", `<p>Controller C, plant G. What comes out is Y = CG × (target − Y). Solve for Y:</p><p><b>Y ÷ target = CG ÷ (1 + CG)</b></p><p>The bottom, <b>1 + CG = 0</b>, gives the poles of the closed loop. They're new. Feedback moves poles, and that's its whole point.</p>`,
        choice("G = 7 ÷ (0.08s + 1) with C = 1. What's the time constant with the loop closed?", ["Still 0.08 s", "0.08 ÷ 8 = 0.01 s"], 1, "7 ÷ (0.08s + 8). The loop made it 8 times faster.")),
      card("Fault finding: it doesn't move at first", `<p>Below a drive of about 15 your motor only hums. The model says that it should creep.</p>`,
        choice("What's missing in the model?", ["Friction, which has to be broken first", "A bigger τ", "The battery"], 0, "It's not linear, so no transfer function has it. Remember it: it leaves a small error in every P loop.")),
      lab("deg-t1", "measure a motor's model", `<p>The program has a pretend motor inside, so you can do it all with no parts.</p>`),
      reading("t", "Which time constant did you get?", "ms", 40, 160),
      compare("t", "τ of the pretend motor", 80, "ms", "80 ms, from two points on a curve. A real small geared motor is usually between 30 and 150 ms."),
      practice],
    gens: [
      () => { const t = M.pick([20, 50, 80, 100, 150]); return calc(`A motor's time constant is ${t} ms. After how long is it at 95% of its speed?`, 3 * t / 1000, "s", `3 × ${t} ms = <b>${3 * t} ms</b>.`); },
      () => { const K = M.int(2, 12), u = M.int(5, 25) * 10; return plain(`A motor gives ${K} counts a second for each step of drive. How fast is it at a drive of ${u}, in counts a second?`, K * u, "", `${K} × ${u} = <b>${K * u}</b>.`); },
      () => { const v = M.int(5, 20) * 100, tau = M.pick([0.05, 0.1, 0.15]), t = M.pick([0.5, 0.6, 0.8]); return calc(`At ${t} s a motor has done ${r3(v * (t - tau))} counts, and its final speed is ${v} counts a second. What's τ?`, tau, "s", `${r3(v * (t - tau))} ÷ ${v} = ${r3(t - tau)} s, and ${t} − ${r3(t - tau)} = <b>${tau} s</b>.`); },
      () => { const K = M.int(2, 9), t = M.pick([60, 120, 240, 360]); return calc(`G = ${K} ÷ (${t / 1000}s + 1), and the loop is closed with C = 1. What's the new time constant?`, t / 1000 / (1 + K), "s", `${t} ms ÷ ${1 + K} = <b>${r3(t / (1 + K))} ms</b>.`); },
      () => { const c = M.int(2, 6), g = M.int(1, 5); return plain(`At very low frequency C = ${c} and G = ${g}. What's the closed-loop gain?`, c * g / (1 + c * g), "", `${c * g} ÷ ${1 + c * g} = <b>${r3(c * g / (1 + c * g))}</b>.`); }
    ] });

  // ---------- Unit 3 ----------
  G.add("ctl", 3, {
    icon: "⏱️", summary: "Code looks, thinks and acts, and then looks away. If it looks away for too long, the loop falls apart.",
    formulas: [
      { f: "z = e^(sT)", says: "The way from s to z, for a loop time of T.", ex: "τ = 80 ms, T = 20 ms: z = 0.78" },
      { f: "x[k+1] = a x[k] + b u[k]", says: "The plant from one look to the next. a = e^(−T/τ), b = K(1 − a).", ex: "a = 0.78" },
      { f: "Extra delay ≈ T ÷ 2", says: "Holding the output is on average half a loop time old.", ex: "20 ms loop: 10 ms" },
      { f: "Loop time < τ ÷ 10", says: "Then you can nearly forget that it's sampled.", ex: "τ = 80 ms: 8 ms or less" }],
    steps: [
      card("Look, think, act, wait", `<p>A chip reads the sensor, works out the drive, sets it, and then does something else until the next round. In between, the drive is <b>held</b>. The plant goes on moving, and nobody's watching.</p>`,
        choice("You drive with your eyes shut and open them for a moment every 2 seconds. What do you do to stay on the road?", ["Steer harder", "Steer more gently, or look more often"], 1, "It's the same for a loop. A slow loop needs a low gain.")),
      card("From s to z", `<p>From one look to the next, a first-order plant does this:</p><p><b>v[k+1] = a·v[k] + b·u[k]</b>, with a = e^(−T/τ) and b = K(1 − a)</p><p>It's exact, not a rough guess, because the drive really is constant in between.</p>`,
        plain("τ = 80 ms and T = 40 ms. What's a?", 0.607, "", "e^(−0.5) = <b>0.607</b>.", { tol: 0.005 })),
      worked("when does a speed loop break?", [
        ["u = Kp × (target − v). So v[k+1] = (a − b·Kp) v[k] + …", sum], ["The pole is <b>a − b·Kp</b>. It must stay between −1 and 1", sum], ["τ = 80 ms, T = 40 ms, K = 7: a = 0.607, b = 2.75", sum], ["Limit: 0.607 − 2.75 Kp = −1", sum], ["Kp = <b>0.58</b>. With T = 8 ms it would be 2.9", sum], ["The same loop in smooth time would never break. Sampling alone sets the limit.", ""]]),
      ask(plain("a = 0.8 and b = 0.6. At which Kp does the loop start to grow?", 3, "", "0.8 − 0.6 Kp = −1, so Kp = 1.8 ÷ 0.6 = <b>3</b>.")),
      card("Delay is the enemy", `<p>Holding makes the output old by <b>half a loop time</b> on average. Reading and working things out take time too. Filters add their own. All of it is <b>delay</b>, and delay eats up phase: at frequency f it costs 360° × f × delay.</p>`,
        plain("A total delay of 10 ms. How many degrees does it cost at 5 Hz?", 18, "°", "360 × 5 × 0.01 = <b>18°</b>.")),
      card("How fast is fast enough?", `<p>Rule of thumb: loop time ≤ τ ÷ 10. Faster is better, but not without end. With a coarse encoder and a very short loop, the speed you work out from two readings jumps between 0 and 1 count.</p>`,
        calc("A heater has a time constant of 5 minutes. What's a good loop time?", 30, "s", "300 s ÷ 10 = <b>30 s</b>. There's no need for a fast loop here.")),
      card("Fault finding: it only fails with Wi-Fi on", `<p>Your balancing robot is fine, until it sends data to a phone. Then it shakes for a moment.</p>`,
        choice("What's the likely cause?", ["Radio waves disturb the motor", "Sending holds up the loop, so some rounds come late", "The battery is flat"], 1, "Run the loop from a timer or in its own task, and let sending wait. You'll do it in design project 2.")),
      lab("deg-t2", "slow a loop down until it breaks", `<p>Work out the limit in Python, then watch the (pretend or real) motor go wild.</p>`),
      reading("m", "Above which loop time does the Python program say it's unstable?", "ms", 90, 170),
      compare("m", "limit for the loop time", 126, "ms", "About 126 ms, and in the sketch 100 ms still settles while 150 ms doesn't. The time constant is 80 ms, so τ ÷ 10 leaves a wide margin."),
      practice],
    gens: [
      () => { const tau = M.pick([50, 80, 100, 200]), T = M.pick([10, 20, 40, 50]); return plain(`τ = ${tau} ms and T = ${T} ms. What's a = e^(−T/τ)?`, Math.exp(-T / tau), "", `e^(−${r3(T / tau)}) = <b>${r3(Math.exp(-T / tau))}</b>.`, { tol: 0.005 }); },
      () => { const a = M.int(5, 9) / 10, b = M.pick([0.1, 0.2, 0.5, 1, 2]); return plain(`a = ${a} and b = ${b}. At which Kp does the loop start to grow?`, (1 + a) / b, "", `${a} − ${b} Kp = −1, so Kp = ${r3(1 + a)} ÷ ${b} = <b>${r3((1 + a) / b)}</b>.`); },
      () => { const f = M.int(1, 10), d = M.pick([2, 5, 10, 20]); return plain(`A delay of ${d} ms. How many degrees does it cost at ${f} Hz?`, 0.36 * f * d, "°", `360 × ${f} × ${d / 1000} = <b>${r3(0.36 * f * d)}°</b>.`); },
      () => { const t = M.pick([50, 100, 200, 500, 2000]); return calc(`A plant has a time constant of ${t} ms. What loop time does the rule of thumb give?`, t / 10000, "s", `${t} ÷ 10 = <b>${t / 10} ms</b>.`); },
      () => { const p = M.pick([0.4, -0.7, -1.1, 0.95, 1.02, -0.98]); return choice(`A sampled loop has its pole at z = ${String(p).replace("-", "−")}. What does it do after a push?`, ["It settles", "It grows"], Math.abs(p) < 1 ? 0 : 1, `The pole is ${Math.abs(p) < 1 ? "inside" : "outside"} the unit circle.`); }
    ] });

  // ---------- Unit 4 ----------
  G.add("ctl", 4, {
    icon: "📢", summary: "Feedback that arrives half a turn late isn't a correction any more. It's a push. Bode and Nyquist show you how close you are.",
    formulas: [
      { f: "It sings when the loop's phase is −180° and its gain is 1", says: "The correction comes back as an echo of itself.", ex: "A microphone too near its speaker" },
      { f: "gain margin = 1 ÷ gain where the phase is −180°", says: "How many times more gain it can take.", ex: "Gain 0.25 there: margin 4, or 12 dB" },
      { f: "phase margin = 180° + phase where the gain is 1", says: "How much more delay it can take. Aim for 45° to 60°.", ex: "Phase −130°: margin 50°" },
      { f: "Nyquist: don't go round −1", says: "Draw the loop gain as an arrow for every frequency.", ex: "The distance from −1 is your safety" }],
    steps: [
      card("The echo that feeds itself", `<p>In a loop, the correction has a minus sign: too high, so push down. If the loop's delay turns a tone by <b>180°</b>, the minus becomes a plus. Now it pushes in the direction in which it's already going.</p><p>If the gain round the loop is 1 or more at that frequency, the swing keeps itself alive.</p>`,
        choice("A microphone squeals when it's near its speaker. What do you do first?", ["Turn the gain down", "Turn it up"], 0, "Below a gain of 1 round the loop, each echo is weaker than the last.")),
      card("How far can a phase turn?", `<p>One RC turns a tone by <b>90°</b> at most, and only at endless frequency. Two reach 180° only at the very end, where nothing is left. <b>Three</b> pass 180° at a frequency where there's still signal. That's why so many circuits need three stages before they sing.</p>`,
        choice("Can a loop with a single RC and any (constant) gain oscillate?", ["Yes, with enough gain", "No"], 1, "Its phase never gets near −180°. Real loops always have a bit more delay hidden somewhere, though.")),
      worked("three RCs in a row", [
        ["10 kΩ and 10 µF each: RC = 0.1 s", mine], ["Loaded by each other, together they give 1 ÷ (s³ + 5s² + 6s + 1), with s in units of 1 ÷ RC", sum], ["Put in s = jω. The part with j is 6ω − ω³. It's zero at ω = √6", sum], ["f = √6 ÷ (2π × 0.1) = <b>3.9 Hz</b>", sum], ["The rest there: 1 − 5 × 6 = −29", sum], ["So the gain is 1 ÷ 29 at −180°. The loop sings from a gain of <b>29</b>", sum]]),
      ask(plain("At −180° a loop has a gain of 0.2. How many times more gain can it take?", 5, "", "1 ÷ 0.2 = <b>5</b> times, or 14 dB.")),
      card("Margins on a Bode plot", `<p>Two places to look:</p><ul><li>Where the <b>phase</b> crosses −180°, how far is the gain below 0 dB? That's the <b>gain margin</b>.</li><li>Where the <b>gain</b> crosses 0 dB, how far is the phase from −180°? That's the <b>phase margin</b>.</li></ul><p>With 60° it settles calmly. With 30° it rings. With 0° it sings.</p>`,
        plain("Where the gain is 1, the phase is −135°. What's the phase margin, in degrees?", 45, "°", "180 − 135 = <b>45°</b>.")),
      card("Nyquist's picture", `<p>Draw the loop gain as an arrow, for each frequency from 0 up. The tips make a curve that ends in the middle. The point to fear is <b>−1</b>: gain 1, turned by 180°.</p><p>If the curve goes round −1, the loop is unstable. (That's for a plant that's stable by itself.) How near it passes tells you how much it'll ring.</p>`,
        choice("The curve crosses the left axis at −0.5. What happens if you double the gain?", ["Nothing", "It goes through −1, and the loop just sings", "It becomes calmer"], 1, "Gain stretches the whole curve.")),
      card("More phase when you need it", `<p>A <b>lead</b> network turns the phase forward by 30° to 60° around one frequency. That's what the D in PID does too: it reacts to where things are going. A <b>lag</b> network lowers the gain at high frequencies only. That's slower and calmer.</p>`,
        choice("Your loop rings, but you can't give up speed. What do you add?", ["Lag", "Lead (or D)"], 1, "It buys phase where the gain is 1.")),
      card("Fault finding: a longer cable", `<p>A loop was fine on the bench. Now the sensor hangs on a slow bus that adds 15 ms, and it rings at 8 Hz.</p>`,
        choice("How much phase did you lose at 8 Hz?", ["About 4°", "About 43°"], 1, "360 × 8 × 0.015 = 43°. That's nearly a whole phase margin.")),
      lab("deg-t3", "predict the gain that makes it sing", `<p>Three resistors, three capacitors and a loop in code. Work out the gain and the tone first.</p>`),
      reading("g", "At which gain does the theory say it starts?", "", 25, 34),
      compare("g", "critical gain of three equal RCs", 29, "", "29, at 3.9 Hz. In the sketch, 25 still dies away slowly and 30 keeps swinging."),
      practice],
    gens: [
      () => { const g = M.pick([0.1, 0.2, 0.25, 0.4, 0.5]); return plain(`At −180° a loop has a gain of ${g}. How many times more gain can it take?`, 1 / g, "", `1 ÷ ${g} = <b>${1 / g}</b>.`); },
      () => { const p = M.int(100, 170); return plain(`Where the gain is 1, the phase is −${p}°. What's the phase margin, in degrees?`, 180 - p, "°", `180 − ${p} = <b>${180 - p}°</b>.`); },
      () => { const R = M.pick([1, 2.2, 4.7, 10, 22]), C = M.pick([1, 10, 100]); const f = Math.sqrt(6) / (2 * PI * R * C / 1000); return calc(`Three equal RC stages in a row: ${R} kΩ and ${C} µF. At which frequency would a loop sing?`, f, "Hz", `√6 ÷ (2π × ${r3(R * C / 1000)}) = <b>${r3(f)} Hz</b>.`); },
      () => { const f = M.int(2, 12), d = M.pick([5, 10, 15, 20]), p = M.int(60, 90), left = p - 0.36 * f * d; return left > 2 ? plain(`A loop has a phase margin of ${p}° at ${f} Hz. You add ${d} ms of delay. What's left, in degrees?`, left, "°", `360 × ${f} × ${d / 1000} = ${r3(0.36 * f * d)}°. ${p} − ${r3(0.36 * f * d)} = <b>${r3(left)}°</b>.`) : plain(`A delay of ${d} ms. How many degrees does it cost at ${f} Hz?`, 0.36 * f * d, "°", `360 × ${f} × ${d / 1000} = <b>${r3(0.36 * f * d)}°</b>.`); },
      () => oneOf([["Which phase margin would you aim for?", ["5°", "50°", "180°"], 1, "Calm, and still quick."], ["What does Nyquist's curve have to stay away from?", ["0", "+1", "−1"], 2, "Gain 1, turned by half a turn."], ["You add D to a loop. What do you gain around the crossing?", ["Phase", "Less noise"], 0, "And you pay for it with more noise."], ["A loop's gain margin is 1.05. Would you ship it?", ["Yes", "No"], 1, "A warm day could use up 5%."]])
    ] });

  // ---------- Unit 5 ----------
  G.add("ctl", 5, {
    icon: "🛤️", summary: "Turn “quick, but no overshoot” into two pole positions. Then the gains follow from algebra.",
    formulas: [
      { f: "s² + 2ζωs + ω² = 0", says: "ω is how quick, ζ is how calm.", ex: "ω = 22 a second, ζ = 0.8" },
      { f: "overshoot = e^(−πζ/√(1−ζ²))", says: "It depends on ζ only.", ex: "ζ = 0.5: 16%. 0.7: 5%. 0.8: 1.5%" },
      { f: "settling time ≈ 4 ÷ (ζω)", says: "To within 2%.", ex: "4 ÷ 17.6 = 0.23 s" },
      { f: "Kp = ω²τ ÷ K · Kd = (2ζωτ − 1) ÷ K", says: "For a motor K ÷ (s(τs + 1)).", ex: "Kp = 5.5, Kd = 0.26" }],
    steps: [
      card("A specification in poles", `<p>“Turn 90° in under 0.3 s with less than 10% overshoot.” You can translate that:</p><ul><li>overshoot below 10%: <b>ζ above 0.6</b></li><li>settled in 0.3 s: <b>ζω above 4 ÷ 0.3 = 13</b></li></ul><p>So the poles have to lie far enough to the left, and not too far from the real axis.</p>`,
        plain("You want to settle within 0.5 s. What must ζω be at least?", 8, "", "4 ÷ 0.5 = <b>8</b> a second.")),
      card("Root locus: watch the poles move", `<p>A motor with only Kp: τs² + s + K·Kp = 0. Turn Kp up slowly and draw both poles.</p><p>They start at 0 and −1/τ, run towards each other, <b>meet</b> at −1/(2τ), and then go straight up and down. So more gain makes it swing faster, but <b>it never settles any sooner</b>.</p>`,
        plain("τ = 0.08 s. How far left do the poles get with Kp alone? Give the size of the real part.", 6.25, "", "1 ÷ (2 × 0.08) = <b>6.25</b>. So the settling time can't get below 4 ÷ 6.25 = 0.64 s. Kp alone can't meet this specification.")),
      card("D moves them to the left", `<p>Take away Kd × speed. Now the equation is τs² + (1 + K·Kd)s + K·Kp = 0. Kd works like more friction, but made by the motor itself. It moves the poles <b>left</b>, and then you can use more Kp.</p>`,
        choice("What does Kd do that Kp can't?", ["Remove the steady error", "Move the poles further to the left", "Save power"], 1, "It adds damping.")),
      worked("choose both gains", [
        ["K = 7.06, τ = 0.08 s", meas], ["Wanted: ζ = 0.8, ω = 22, so ζω = 17.6. That settles in about 0.23 s", mine], ["Divide by τ: s² + (1 + K·Kd)/τ s + K·Kp/τ", sum], ["ω² = K·Kp ÷ τ, so Kp = 484 × 0.08 ÷ 7.06 = <b>5.5</b>", sum], ["2ζω = (1 + K·Kd) ÷ τ, so Kd = (35.2 × 0.08 − 1) ÷ 7.06 = <b>0.26</b>", sum], ["Check at the start: 90° is 87.5 counts, and 5.5 × 87.5 = 481. The motor takes 255 at most!", sum]]),
      ask(plain("K = 5, τ = 0.1 s, ω = 10 a second. What's Kp?", 2, "", "100 × 0.1 ÷ 5 = <b>2</b>.")),
      card("The model isn't the motor", `<p>For the first moment the drive is at its limit, and the loop is wide open. It works here because the limit only makes it slower. Always run a simulation <b>with</b> the limits, and then a test on the real thing.</p><p>Friction leaves an error of about (drive that friction eats) ÷ Kp.</p>`,
        plain("The motor needs a drive of 15 to move at all, and Kp = 5. By how many counts can it stay off target?", 3, "", "15 ÷ 5 = <b>3</b> counts. A larger Kp helps, and an I part removes it.")),
      card("Fault finding: it buzzes when it stands still", `<p>The position is right, but the motor buzzes and gets warm.</p>`,
        choice("What's the likely cause?", ["Kp too small", "The speed jumps between 0 and 1 count, and Kd makes a big drive out of it", "The battery"], 1, "Smooth the speed, lower Kd, or switch the drive off when it's close enough.")),
      lab("deg-t4", "turn a shaft to a specification", `<p>Overshoot below 10%, settled within 0.3 s, no more than 3° off. The program marks you with PASS or FAIL.</p>`),
      reading("o", "With your design in the sketch, after how long was it settled?", "s", 0.1, 0.35),
      compare("o", "settling time with Kp 5.5 and Kd 0.26", 0.19, "s", "0.19 s, with 1% overshoot. Other pairs pass as well. What counts is that you can say why yours does."),
      practice],
    gens: [
      () => { const t = M.pick([0.1, 0.2, 0.25, 0.4, 0.5, 1, 2]); return plain(`You want to settle within ${t} s. What must ζω be at least?`, 4 / t, "", `4 ÷ ${t} = <b>${4 / t}</b> a second.`); },
      () => { const K = M.int(2, 10), tau = M.pick([0.05, 0.1, 0.2]), w = M.pick([5, 10, 15, 20]); return plain(`A motor has K = ${K} and τ = ${tau} s. You want ω = ${w} a second. What's Kp?`, w * w * tau / K, "", `${w * w} × ${tau} ÷ ${K} = <b>${r3(w * w * tau / K)}</b>.`); },
      () => { const z = M.pick([0.3, 0.4, 0.5, 0.6, 0.7]), o = 100 * Math.exp(-PI * z / Math.sqrt(1 - z * z)); return plain(`A loop has a damping ζ of ${z}. How many % does it overshoot?`, o, "%", `e^(−π × ${z} ÷ √(1 − ${r3(z * z)})) = <b>${r3(o)}%</b>.`, { tol: 0.03 }); },
      () => { const K = M.int(2, 8), tau = M.pick([0.05, 0.1, 0.2]), zw = M.pick([15, 20, 30]), kd = (2 * zw * tau - 1) / K; return kd > 0 ? plain(`K = ${K}, τ = ${tau} s, and you want ζω = ${zw}. What's Kd?`, kd, "", `(2 × ${zw} × ${tau} − 1) ÷ ${K} = <b>${r3(kd)}</b>.`) : plain(`τ = ${tau} s and Kp only. How far left do the poles get? Give the size of the real part.`, 1 / (2 * tau), "", `1 ÷ (2 × ${tau}) = <b>${1 / (2 * tau)}</b>.`); },
      () => { const f = M.int(5, 30), k = M.pick([1, 2, 5, 10]); return plain(`Friction eats a drive of ${f}, and Kp = ${k}. By how many counts can it stay off target?`, f / k, "", `${f} ÷ ${k} = <b>${f / k}</b>.`); }
    ] });

  // ---------- Unit 6 ----------
  G.add("ctl", 6, {
    icon: "⚖️", summary: "PID runs most of industry. The formula is one line, and the work is in the ten lines around it.",
    formulas: [
      { f: "u = Kp·e + Ki·∫e dt + Kd·de/dt", says: "Now, the past, and where it's heading.", ex: "Tune P, then D, then I" },
      { f: "ball: a = 5/7 × g × sin θ", says: "A ball that rolls takes 2/7 of the push for its spin.", ex: "1°: 12.2 cm/s²" },
      { f: "Kp = ω² ÷ A · Kd = 2ζω ÷ A", says: "For a plant A ÷ s², such as ball and beam.", ex: "ω = 2, A = 12.2: Kp = 0.33" }],
    steps: [
      card("Three voices", `<p><b>P</b> says: you're off by this much. <b>I</b> says: you've been off for a while. <b>D</b> says: at this speed you'll shoot past.</p><p>Each has its weakness. P leaves an error, I overshoots, and D makes noise louder.</p>`,
        choice("The value is near the target and moving towards it fast. Which part brakes?", ["P", "I", "D"], 2, "It's the only one that looks at the speed.")),
      card("A plant that never rests", `<p>Tilt a beam by 1°, and a ball on it doesn't move <b>to</b> a place. It gets faster and faster. The tilt sets the acceleration: that's two integrators, <b>A ÷ s²</b>, already turned by −180°.</p><p>So with P alone it swings for ever. Here D isn't a luxury.</p>`,
        choice("Ball and beam with P only. What happens?", ["It settles slowly", "It rolls to and fro, and never settles"], 1, "It's like a pendulum with no friction.")),
      worked("gains for ball and beam", [
        ["a = 5/7 × 981 cm/s² × sin 1° = <b>12.2 cm/s²</b> for each degree", sum], ["Wanted: ω = 2 a second, ζ = 0.8", mine], ["Kp = ω² ÷ A = 4 ÷ 12.2 = <b>0.33</b> degrees for each cm", sum], ["Kd = 2ζω ÷ A = 3.2 ÷ 12.2 = <b>0.26</b> degrees for each cm/s", sum], ["Is the servo quick enough? It needs about 0.06 s, and 1 ÷ ω is 0.5 s ✓", sum], ["A little Ki (0.1) for a table that isn't level", mine]]),
      ask(plain("A = 12.2 and you want ω = 3 a second. What's Kp?", 0.738, "", "9 ÷ 12.2 = <b>0.74</b>.")),
      card("The ten lines around it", `<ul><li><b>Fixed loop time</b>, from a timer</li><li><b>Limits</b> on the output</li><li><b>No wind-up</b>: stop adding while it's at the limit</li><li><b>D from the measurement</b>, not from the error, or each new target gives a kick</li><li><b>Smooth</b> the D part</li><li><b>A safe state</b> when the sensor fails</li></ul>`,
        choice("You change the target in one jump, and the servo jerks hard for a moment. What helps?", ["More Ki", "Taking D from the measured value", "A faster loop"], 1, "The error jumps, but the ball doesn't.")),
      card("Tuning with no model", `<p>If you have no model:</p><ol><li>Ki = Kd = 0. Raise Kp until it swings steadily.</li><li>Add Kd until it's calm.</li><li>If you can, raise Kp again a little.</li><li>Add Ki until the last bit of error goes in good time.</li></ol><p>Change one number at a time, and write down each try.</p>`,
        choice("It settles nicely, but always 1 cm off. What do you change?", ["Kp down", "A little more Ki", "More Kd"], 1, "A steady error is I's job.")),
      card("Fault finding: it works until you change the direction", `<p>The ball is balanced well at 10 cm. With the target at 25 cm, it runs away to the end.</p>`,
        choice("What would you check first?", ["The colour of the ball", "If the sensor still reads right at 25 cm", "The code's comments"], 1, "Infrared distance sensors get coarse far away. Print the readings against a ruler before you blame the gains.")),
      lab("deg-t5", "balance a ball on a beam", `<p>The sketch has a pretend beam inside. You can tune it in a simulator, then build it from a ruler and a servo.</p>`),
      reading("i", "In the simulation, at which tilt does the beam end up when the ball rests? (The table is 1° off. Give the size.)", "°", 0.5, 1.6),
      compare("i", "tilt at rest", 1, "°", "It ends at about −1°, which is just what's needed to cancel a table that's 1° off. The I part found that number by itself."),
      practice],
    gens: [
      () => { const w = M.pick([1.5, 2, 2.5, 3, 4]), A = M.pick([8, 10, 12.2, 15]); return plain(`A plant is ${A} ÷ s². You want ω = ${w} a second. What's Kp?`, w * w / A, "", `${w * w} ÷ ${A} = <b>${r3(w * w / A)}</b>.`); },
      () => { const w = M.pick([2, 3, 4]), z = M.pick([0.6, 0.7, 0.8, 1]), A = M.pick([8, 10, 12.2]); return plain(`A plant is ${A} ÷ s², and you want ω = ${w} and ζ = ${z}. What's Kd?`, 2 * z * w / A, "", `2 × ${z} × ${w} ÷ ${A} = <b>${r3(2 * z * w / A)}</b>.`); },
      () => { const e = M.int(3, 9), v = M.int(1, 5), kp = M.pick([2, 3, 4]), kd = M.pick([0.1, 0.2, 0.5]); return plain(`Kp = ${kp}, Kd = ${kd}. The error is ${e} and it's shrinking by ${v} a second. What's P + D?`, kp * e - kd * v, "", `${kp} × ${e} − ${kd} × ${v} = <b>${r3(kp * e - kd * v)}</b>.`); },
      () => { const d = M.int(1, 5); return plain(`A ball on a beam that's tilted by ${d}°. How fast does it speed up, in cm/s²?`, 5 / 7 * 981 * Math.sin(d * PI / 180), "", `5/7 × 981 × sin ${d}° = <b>${r3(5 / 7 * 981 * Math.sin(d * PI / 180))}</b>.`, { tol: 0.02 }); },
      () => oneOf([["It swings more and more slowly but never quite ends. What do you add?", ["Kd", "Ki"], 0, "It needs damping."], ["It rests, but beside the target. What do you add?", ["Kd", "Ki"], 1, "The integral removes the steady error."], ["The drive is noisy and the motor buzzes. What do you lower first?", ["Kd", "Ki"], 0, "D makes noise louder."], ["Your sensor comes unplugged. What should the loop do?", ["Go on with the last reading", "Go to a safe state"], 1, "An endless push with no eyes is how things break."]])
    ] });
})();
