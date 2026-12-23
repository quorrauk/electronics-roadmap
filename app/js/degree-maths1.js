// Degree, Year 1: Mathematics 1A (eight units). Step format: see maths-data.js.
(function () {
  const M = EB.M, G = EB.DEGREE, eng = (x, u) => M.eng(x, u), r3 = (x) => M.round(x, 3);
  const PI = Math.PI, deg = (r) => r * 180 / PI;
  const sum = "🧮 worked out", part = "🏷️ on the part", pick = "🎯 your choice";
  const calc = (q, a, unit, working, more) => Object.assign({ kind: "calc", q, a, unit, tol: 0.02, working }, more || {});
  const plain = (q, a, unit, working, more) => Object.assign({ kind: "plain", q, a, unit, tol: 0.02, working }, more || {});
  const choice = (q, options, answer, why) => ({ kind: "choice", q, options, answer, why });
  const recap = (ids) => `<p class="hint">Rusty? Go back to ${ids.map(([id, t]) => `<a href="${G.mathsHref(id)}">${t}</a>`).join(" or ")} first.</p>`;
  const lab = (id, title, html) => ({ t: "card", title: `Lab: ${title}`, html: `${html}<p><a class="btn" href="${G.buildHref(id)}">🛠️ Open the step-by-step build</a></p><p class="hint">Make your prediction before you build. Come back here with your reading.</p>` });
  const practice = { t: "practice", title: "Problem sheet" };
  const ALL = ["+", "−", "×", "÷", "(", ")"];

  // ---------- Unit 1 ----------
  G.add("ma1", 1, {
    icon: "🧭", summary: "Numbers that hold a size and a direction at once, which is exactly what AC circuits need.",
    formulas: [
      { f: "j² = −1 · |a + jb| = √(a² + b²) · angle = tan⁻¹(b ÷ a)", says: "From across-and-up to size-and-angle.", ex: "3 + j4 → 5 at 53.1°" },
      { f: "Multiply: sizes multiply, angles add", says: "Dividing does the opposite.", ex: "(2 at 30°) × (3 at 15°) = 6 at 45°" },
      { f: "e^(jθ) = cos θ + j sin θ", says: "Euler's formula: a point on a circle.", ex: "e^(j90°) = j" }],
    steps: [
      { t: "card", title: "Why a second number line?", html: `<p>A temperature needs one number. A place on a map needs two: how far across, and how far up. AC signals also need two: how big, and how far along the wave.</p><p>A <b>complex number</b> a + jb carries both. <b>a</b> is the distance across (the “real” part) and <b>b</b> is the distance up (the “imaginary” part). Nothing about it is imaginary: it's a point on a map.</p><p>Mathematicians write i. Engineers write <b>j</b>, because i already means current.</p>`,
        q: choice("Where is 3 − j2 on the map?", ["3 right, 2 up", "3 right, 2 down", "3 left, 2 down"], 1, "The real part is +3, so go right. The j part is −2, so go down.") },
      { t: "card", title: "j is a quarter turn", html: `<p>Multiply 1 by j and you get j: the point has turned 90° anticlockwise, from pointing right to pointing up. Multiply by j again and it points left, at −1. So <b>j × j = −1</b>.</p><p>That's all j is: an instruction to turn by 90°.</p>`,
        how: "Four quarter turns bring you back to the start: j⁴ = 1.",
        q: choice("What's j³?", ["j", "−j", "1"], 1, "Three quarter turns from “right” leaves you pointing down: −j.") },
      { t: "card", title: "Adding and multiplying", html: `<p><b>Add</b> like a walk: across with across, up with up. (3 + j2) + (1 − j5) = 4 − j3.</p><p><b>Multiply</b> like ordinary brackets, then replace j² with −1:</p><p>(2 + j3)(4 + j1) = 8 + j2 + j12 + j²3 = 8 − 3 + j14 = <b>5 + j14</b></p>`,
        q: plain("What's the real part of (3 + j2)(5 − j1)?", 17, "", "15 − j3 + j10 − j²2 = 15 + 2 + j7. The real part is <b>17</b>.", { tol: 0.001 }) },
      { t: "build", title: "Build it: the size of a complex number", spec: { target: "size", unit: "Ω", vars: { a: { v: 300, u: "Ω" }, b: { v: 400, u: "Ω" } }, ops: [...ALL, "²", "√"], solution: "√(a² + b²)", placeholder: "sqrt(a^2 + b^2)", why: "Pythagoras: 500 Ω. The size is the straight-line distance from the centre of the map." } },
      { t: "ask", q: plain("What's the angle of 300 + j400, in degrees? (The calculator's atan works in degrees: atan(400/300).)", deg(Math.atan2(4, 3)), "°", "tan⁻¹(400 ÷ 300) = <b>53.1°</b>.") },
      { t: "card", title: "Size and angle make multiplying easy", html: `<p>Written as size and angle, multiplying is two small sums: <b>multiply the sizes and add the angles</b>. Dividing: divide the sizes and subtract the angles.</p><p>So use a + jb when you add and size-and-angle when you multiply. AC work switches between them all the time.</p><p class="hint">Take care when a is negative: tan⁻¹ gives an angle 180° out. Sketch the point first.</p>`,
        q: plain("Voltage is 12 at 0°. Impedance is 500 at 53.1°. What's the angle of the current, in degrees behind the voltage?", 53.1, "°", "I = V ÷ Z, so subtract: 0 − 53.1 = −53.1°. The current is <b>53.1°</b> behind.") },
      { t: "card", title: "Dividing with the conjugate", html: `<p>To divide without angles, multiply top and bottom by the <b>conjugate</b> of the bottom: the same number with the sign of j flipped. The bottom becomes a plain number, a² + b².</p><p>1 ÷ (1 + j2) = (1 − j2) ÷ (1 + 4) = <b>0.2 − j0.4</b></p>`,
        q: plain("What's the real part of 10 ÷ (3 + j1)?", 3, "", "10(3 − j1) ÷ (9 + 1) = <b>3</b> − j1.") },
      { t: "card", title: "Euler: circles and waves", html: `<p><b>e^(jθ) = cos θ + j sin θ</b> is a point on a circle of radius 1, at angle θ. Let θ grow with time and the point goes round and round. Its shadow on the across line is a cosine wave.</p><p>That's the link between AC and complex numbers: a sine wave is a spinning arrow seen from the side. A phasor is that arrow with the spin frozen.</p>`,
        q: plain("What's the real part of e^(jθ) when θ = 60°?", 0.5, "", "cos 60° = <b>0.5</b>.") },
      { t: "worked", title: "Worked example: the RC filter at one frequency", lines: [
        ["R = 10 kΩ, C = 1 µF, at 15.9 Hz. What does the output look like next to the input?", ""], ["ωRC = 2π × 15.9 × 10,000 × 0.000001 = 1.00", part], ["H = 1 ÷ (1 + jωRC) = 1 ÷ (1 + j1)", sum], ["Conjugate: (1 − j1) ÷ 2 = 0.5 − j0.5", sum], ["Size √(0.5² + 0.5²) = <b>0.707</b>. Angle <b>−45°</b>.", sum], ["The output is 70.7% of the input and 45° behind. One complex number said both.", sum]] },
      { t: "card", title: "Fault finding: the angle that makes no sense", html: `<p>You work out Z = −100 + j100 Ω and your calculator says tan⁻¹(100 ÷ −100) = −45°.</p>`,
        q: choice("What's the real angle?", ["−45°", "135°", "45°"], 1, "The point is left and up, so the angle is between 90° and 180°. Add 180° when the real part is negative: 135°.") },
      lab("deg-m4", "a phase meter", `<p>An Arduino sends a square wave through an RC filter, picks out the sine wave hidden inside it, and works out the filter's complex number H.</p>`),
      { t: "measure", id: "ph", ask: "At 15.9 Hz, how many degrees behind was the output?", unit: "°", min: 30, max: 60 },
      { t: "compare", label: "phase lag", pred: () => 45, meas: (v) => v.ph, unit: "°", explain: "Capacitors are often 10% or more off their label, and each 10% moves the angle by nearly 3°." },
      practice],
    gens: [
      () => { const a = M.int(1, 9), b = M.int(1, 9); return plain(`Size of ${a} + j${b}?`, Math.hypot(a, b), "", `√(${a * a} + ${b * b}) = <b>${r3(Math.hypot(a, b))}</b>.`); },
      () => { const a = M.int(1, 9), b = M.int(1, 9); return plain(`Angle of ${a} + j${b}, in degrees?`, deg(Math.atan2(b, a)), "°", `tan⁻¹(${b} ÷ ${a}) = <b>${r3(deg(Math.atan2(b, a)))}°</b>.`); },
      () => { const a = M.int(3, 7), b = M.int(1, 4), c = M.int(4, 8), d = M.int(1, 3), im = a * d + b * c; return plain(`What's the j part of (${a} + j${b})(${c} + j${d})?`, im, "", `${a} × ${d} + ${b} × ${c} = <b>${im}</b>. (The real part is ${a * c - b * d}.)`, { tol: 0.001 }); },
      () => { const k = M.int(5, 9); return choice(`What's j to the power ${k}?`, ["1", "j", "−1", "−j"], k % 4, `Every four turns is a full circle, so j^${k} = j^${k % 4}.`); },
      () => { const m1 = M.pick([2, 3, 5, 12]), a1 = M.pick([20, 35, 60, 80]), m2 = M.pick([4, 8, 10]), a2 = M.pick([10, 25, 45]); return plain(`(${m1} at ${a1}°) × (${m2} at ${a2}°). Angle of the answer?`, a1 + a2, "°", `Angles add: <b>${a1 + a2}°</b>. (Size ${m1 * m2}.)`, { tol: 0.001 }); },
      () => { const a = M.int(1, 5), b = M.int(1, 5), k = M.pick([10, 20, 50]); return plain(`Real part of ${k} ÷ (${a} + j${b})?`, k * a / (a * a + b * b), "", `${k} × ${a} ÷ (${a * a} + ${b * b}) = <b>${r3(k * a / (a * a + b * b))}</b>.`); },
      () => { const x = M.pick([0.5, 1, 2, 3]); return plain(`H = 1 ÷ (1 + j${x}). How many degrees behind is the output?`, deg(Math.atan(x)), "°", `tan⁻¹(${x}) = <b>${r3(deg(Math.atan(x)))}°</b>.`); }
    ] });

  // ---------- Unit 2 ----------
  G.add("ma1", 2, {
    icon: "🎢", summary: "Three families of curve cover most of electronics: sines, exponentials and logs.",
    formulas: [
      { f: "v = A × sin(2πft + φ) · T = 1 ÷ f", says: "A sine: height, speed and starting point.", ex: "50 Hz → T = 20 ms" },
      { f: "degrees = radians × 180 ÷ π", says: "Radians are the natural unit for turning.", ex: "π ÷ 2 = 90°" },
      { f: "ln(ab) = ln a + ln b · ln(aⁿ) = n ln a", says: "Logs turn multiplying into adding.", ex: "ln 100 = 2 × ln 10 = 4.61" },
      { f: "dB = 20 × log₁₀(Vout ÷ Vin)", says: "Gain on a log scale.", ex: "×10 → 20 dB" }],
    steps: [
      { t: "card", title: "A function is a machine", html: `<p>A <b>function</b> takes one number in and gives exactly one number out: f(x) = 2x + 1 turns 3 into 7. A sensor is a function too: temperature in, voltage out.</p><p>An <b>inverse</b> runs it backwards: voltage in, temperature out. It only works if two different inputs never give the same output.</p>`,
        q: choice("A light sensor gives 2 V at both 100 lux and 900 lux. Can you make an inverse?", ["Yes", "No: 2 V could mean either", "Only in code"], 1, "The inverse has to give one answer. This sensor doesn't tell you which one it is.") },
      { t: "card", title: "Sines", html: `<p><b>v = A × sin(2πft + φ)</b> has three knobs. <b>A</b> is the height, <b>f</b> is how many waves a second and <b>φ</b> (phi) is where it starts.</p><p>The angle is in <b>radians</b>. One radian is the angle where the arc is as long as the radius, so a full circle is 2π radians, or 360°.</p>`,
        q: plain("How many degrees is 1 radian?", 180 / PI, "°", "180 ÷ π = <b>57.3°</b>.") },
      { t: "ask", q: calc("A sine has f = 440 Hz. What's its period?", 1 / 440, "s", "1 ÷ 440 = <b>2.27 ms</b>. That's the note A.") },
      { t: "card", title: "Exponentials", html: `<p>An <b>exponential</b> changes by the same <b>fraction</b> in every equal step of time. A capacitor discharging loses 63% of what's left in every time constant, however much is left.</p><p>Write it as V = V₀ × e^(−t ÷ τ). The number e = 2.718… is chosen so that the slope works out neatly, as you'll see in Unit 4.</p>`,
        how: "Same amount each step: a straight line. Same fraction each step: an exponential.",
        q: plain("A capacitor drops from 8 V to 4 V in 1 second. What does it read after 3 seconds in total?", 1, "V", "It halves each second: 8, 4, 2, <b>1</b>.", { tol: 0.001 }) },
      { t: "card", title: "Logs undo exponentials", html: `<p><b>ln x</b> asks: “e to what power gives x?” <b>log₁₀ x</b> asks the same for 10. Logs turn multiplying into adding, and powers into multiplying.</p><p>Use one whenever the unknown is stuck in the power: from V = V₀e^(−t ÷ τ), <b>t = τ × ln(V₀ ÷ V)</b>.</p>`,
        q: calc("τ = 2 s. How long does it take to fall from 9 V to 3 V?", 2 * Math.log(3), "s", "2 × ln(9 ÷ 3) = 2 × 1.0986 = <b>2.20 s</b>.") },
      { t: "build", title: "Build it: put a sine into a 0 to 255 range", spec: { target: "peak", unit: "", vars: { mid: { v: 127.5, u: "" }, amp: { v: 127.5, u: "" }, s: { v: 1, u: "" } }, solution: "mid + amp × s", placeholder: "mid + amp * s", why: "s is the sine, from −1 to 1. The biggest value is 255 and the smallest is 0, which is just what analogWrite wants." } },
      { t: "worked", title: "Worked example: decibels", lines: [
        ["A filter lets through 5% of a signal. How many dB is that?", ""], ["Ratio = 0.05", pick], ["log₁₀(0.05) = −1.301", sum], ["× 20 = <b>−26 dB</b>", sum], ["Two filters like that in a row: multiply the ratios, 0.0025, or add the decibels, −52 dB. Adding is easier.", sum]] },
      { t: "card", title: "Your eye is a log", html: `<p>Your eye judges ratios, not amounts: from 1 to 2 lamps looks like the same jump as from 10 to 20. So an LED driven straight from a sine seems to rush through the dark end and hang around at the bright end.</p><p>Squaring the 0-to-1 brightness, or raising it to the power 2.2, fixes most of it. That's called gamma correction.</p>`,
        q: plain("Brightness should look like 50%. With squaring, what duty percentage do you send?", 25, "%", "0.5² = 0.25, so <b>25%</b>.") },
      { t: "card", title: "Fault finding: the wrong sine", html: `<p>Your sketch works out <code>sin(90)</code>, expecting 1, and gets 0.894.</p>`,
        q: choice("Why?", ["The chip's sine is inaccurate", "The code's sin() takes radians, so it worked out the sine of 90 radians", "It needs a capital S"], 1, "Almost every programming language uses radians. Write sin(90 * PI / 180). The calculator in this app uses degrees, so always check which you've got.") },
      lab("deg-m2", "breathing LED from a sine table", `<p>Work out 64 sine values once, then let the LED walk through them. Then add gamma correction and see the difference.</p>`),
      { t: "measure", id: "t", ask: "With 64 steps of 31 ms, how long was one breath?", unit: "s", min: 1.5, max: 2.6 },
      { t: "compare", label: "breath", pred: () => 64 * 0.031, meas: (v) => v.t, unit: "s", explain: "64 × 31 ms = 1.98 s. Time ten breaths and divide by ten to make your reaction time matter less." },
      practice],
    gens: [
      () => { const f = M.pick([20, 50, 60, 100, 440, 1000, 5000]); return calc(`Period of a ${eng(f, "Hz")} sine?`, 1 / f, "s", `1 ÷ ${f} = <b>${eng(1 / f, "s")}</b>.`); },
      () => { const d = M.pick([30, 45, 60, 90, 120, 135, 270]); return plain(`${d}° in radians?`, d * PI / 180, "rad", `${d} × π ÷ 180 = <b>${r3(d * PI / 180)}</b>.`); },
      () => { const v0 = M.pick([5, 9, 12]), t = M.pick([0.1, 0.5, 2, 10]), k = M.pick([2, 3, 5, 10]); return calc(`Decaying from ${v0} V with τ = ${t} s. Time to fall to ${r3(v0 / k)} V?`, t * Math.log(k), "s", `${t} × ln(${k}) = <b>${eng(t * Math.log(k), "s")}</b>.`); },
      () => { const g = M.pick([2, 5, 10, 20, 50, 100, 200]); return plain(`Voltage gain of ×${g}. How many dB?`, 20 * Math.log10(g), "dB", `20 × log₁₀(${g}) = <b>${r3(20 * Math.log10(g))} dB</b>.`); },
      () => { const d = M.pick([3, 6, 12, 26, 40, 46]); return plain(`+${d} dB is a voltage gain of how many times?`, Math.pow(10, d / 20), "×", `10^(${d} ÷ 20) = <b>${r3(Math.pow(10, d / 20))}</b>.`); },
      () => { const a = M.pick([2, 3, 5]), p = M.pick([30, 45, 60]); return calc(`v = ${a} × sin(θ) volts. What is it when θ = ${p}°?`, a * Math.sin(p * PI / 180), "V", `${a} × ${r3(Math.sin(p * PI / 180))} = <b>${r3(a * Math.sin(p * PI / 180))} V</b>.`); },
      () => { const h = M.pick([2, 5, 10]), n = M.pick([2, 3, 4]), s = M.pick([80, 64, 48]); return plain(`Something halves every ${h} minutes, starting at ${s}. What's left after ${h * n} minutes?`, s / Math.pow(2, n), "", `${n} halvings: ${s} ÷ ${Math.pow(2, n)} = <b>${s / Math.pow(2, n)}</b>.`, { tol: 0.001 }); }
    ] });

  // ---------- Unit 3 ----------
  const euler = (v, n, k) => v * (1 - Math.pow(1 - k / n, n));
  G.add("ma1", 3, {
    icon: "🎯", summary: "What a sum gets closer and closer to. It's the idea calculus and circuit simulators both stand on.",
    formulas: [
      { f: "lim (x→0) sin x ÷ x = 1", says: "For small angles in radians, sin x ≈ x.", ex: "sin(0.1) = 0.0998" },
      { f: "lim (n→∞) (1 + x ÷ n)ⁿ = e^x", says: "Many tiny percentage changes make an exponential.", ex: "(1 − 1 ÷ 100)¹⁰⁰ = 0.366 ≈ e⁻¹" },
      { f: "Error ∝ step size", says: "For the simplest simulator: half the step, half the error.", ex: "dt 0.1 s → 0.096 V, 0.05 s → 0.047 V" }],
    steps: [
      { t: "card", title: "Getting closer", html: `<p>Halve the distance to a wall, then halve what's left, and again. You never touch it, but there's no doubt where you're heading. The wall is the <b>limit</b>.</p><p>We write lim (x→a) f(x) = L: as x gets close to a, f(x) gets as close to L as you like. What happens exactly <b>at</b> a doesn't matter.</p>`,
        q: plain("1 + ½ + ¼ + ⅛ + … What does it get closer and closer to?", 2, "", "Each term covers half of what's left to <b>2</b>.", { tol: 0.001 }) },
      { t: "card", title: "0 ÷ 0 isn't always a dead end", html: `<p>Put x = 2 into (x² − 4) ÷ (x − 2) and you get 0 ÷ 0, which has no meaning. Try 2.1 and you get 4.1. Try 2.01 and you get 4.01. The limit is plainly 4.</p><p>Algebra shows why: x² − 4 = (x − 2)(x + 2), so the awkward part cancels and leaves x + 2.</p>`,
        how: "Stuck on a limit? Put in numbers that creep up on it from both sides.",
        q: plain("What's the limit of (x² − 9) ÷ (x − 3) as x → 3?", 6, "", "It cancels to x + 3, which heads for <b>6</b>.", { tol: 0.001 }) },
      { t: "card", title: "Small angles", html: `<p>In radians, sin(0.1) = 0.09983 and sin(0.01) = 0.0099998. So <b>sin x ≈ x</b> for small x, and the ratio heads for exactly 1.</p><p>Engineers use this all the time. A tilt sensor reads g × sin(angle), so for small tilts the reading is simply in step with the angle.</p>`,
        q: plain("By how many percent is “sin x ≈ x” out at x = 0.5 radians?", (0.5 / Math.sin(0.5) - 1) * 100, "%", "0.5 ÷ 0.4794 = 1.043, so <b>4.3%</b> too high. At 0.1 radians it's only 0.17%.", { tol: 0.03 }) },
      { t: "card", title: "Going to infinity", html: `<p>As x gets huge, only the biggest term matters: (3x² + 5x) ÷ (x² + 1) heads for 3.</p><p>The same trick tells you what a circuit does at the ends of its range. A divider's V × R2 ÷ (R1 + R2) heads for V when R2 is huge, and 0 when R2 is tiny.</p>`,
        q: plain("What does 12R ÷ (R + 1000) head for as R gets huge?", 12, "", "The 1000 stops mattering, so it heads for 12R ÷ R = <b>12</b>.", { tol: 0.001 }) },
      { t: "card", title: "Where e comes from", html: `<p>A capacitor loses charge at a rate that depends on how much is left. Pretend it loses 1% of itself, 100 times: (1 − 0.01)¹⁰⁰ = 0.366. Now 0.1%, 1,000 times: 0.3677. The steps shrink, and the answer settles at <b>e⁻¹ = 0.3679</b>.</p><p>So the exponential is what you get from endless tiny steps, each in proportion to what's there.</p>`,
        q: plain("What's (1 + 1 ÷ 1000)^1000, to 3 significant figures?", Math.pow(1.001, 1000), "", "<b>2.717</b>, on its way to e = 2.718.", { tol: 0.002 }) },
      { t: "worked", title: "Worked example: a simulator with big steps", lines: [
        ["5 V charges a capacitor with τ = 1 s. Simulate 1 second in steps of dt = 0.5 s.", ""], ["Each step: V goes up by (5 − V) × dt ÷ τ", sum], ["Step 1: 0 + 5 × 0.5 = 2.5 V", sum], ["Step 2: 2.5 + 2.5 × 0.5 = <b>3.75 V</b>", sum], ["The true answer is 5 × (1 − e⁻¹) = 3.161 V, so we're 0.59 V too high.", sum], ["Why too high? Each step uses the slope from its start, and the slope is falling all the time.", sum]] },
      { t: "ask", q: calc("Same circuit with four steps of 0.25 s. What do you get after 1 second?", euler(5, 4, 1), "V", "5 × (1 − 0.75⁴) = <b>3.42 V</b>. The error went from 0.59 V to 0.26 V.") },
      { t: "build", title: "Build it: one simulator step", spec: { target: "Vnew", unit: "V", vars: { V: { v: 2, u: "V" }, Vs: { v: 5, u: "V" }, dt: { v: 0.1, u: "s" }, tau: { v: 1, u: "s" } }, solution: "V + (Vs − V) × dt ÷ tau", placeholder: "V + (Vs - V) * dt / tau", why: "2.3 V. Repeat this line a few hundred times and you have a circuit simulator." } },
      { t: "card", title: "Has it settled?", html: `<p>You usually don't know the true answer, so how do you know a simulation is good enough? <b>Halve the step and run it again.</b> If the answer barely moves, you're near the limit. If it moves a lot, halve again.</p>`,
        q: choice("dt = 1 ms gives 3.172 V and dt = 0.5 ms gives 3.171 V. What now?", ["Keep halving until they're identical", "Stop: 1 mV is smaller than anything you can measure here", "Go back to 1 ms steps, because it's a rounder number"], 1, "Good enough is a real answer. Your resistor's tolerance matters far more than that last millivolt.") },
      { t: "card", title: "Fault finding: the simulation that explodes", html: `<p>With τ = 1 s you try dt = 2.5 s. The voltage goes 12.5, −6.25, 21.9, and gets wilder.</p>`,
        q: choice("What went wrong?", ["The circuit is unstable", "The step is so big that it jumps past the target further each time", "The capacitor is backwards"], 1, "Each step multiplies the gap to 5 V by (1 − 2.5) = −1.5. For this method, dt must be under 2τ or it blows up, and far smaller to be accurate.") },
      lab("deg-m5", "watch a simulation settle", `<p>Write a circuit simulator in a dozen lines of Python, shrink the step, and watch the answer settle.</p>`),
      { t: "measure", id: "v", ask: "With dt = 0.01 s, what did your simulator give at 1 second?", unit: "V", min: 3, max: 3.4 },
      { t: "compare", label: "voltage at 1 s", pred: () => euler(5, 100, 1), meas: (v) => v.v, unit: "V", explain: "3.170 V, against a true 3.161 V. If yours differs, check that you update V only once in each step." },
      practice],
    gens: [
      () => { const a = M.int(2, 9); return plain(`Limit of (x² − ${a * a}) ÷ (x − ${a}) as x → ${a}?`, 2 * a, "", `It cancels to x + ${a}, which heads for <b>${2 * a}</b>.`, { tol: 0.001 }); },
      () => { const a = M.int(2, 9), b = M.int(1, 9), c = M.int(1, 5); return plain(`What does (${a}x² + ${b}x) ÷ (${c}x² + 7) head for as x gets huge?`, a / c, "", `Only the x² terms matter: ${a} ÷ ${c} = <b>${r3(a / c)}</b>.`); },
      () => { const v = M.pick([5, 9, 12]), n = M.pick([2, 3, 4, 5]); return calc(`${v} V charging, τ = 1 s, simulated in ${n} equal steps of simple addition. Voltage after 1 s?`, euler(v, n, 1), "V", `${v} × (1 − (1 − 1 ÷ ${n})^${n}) = <b>${r3(euler(v, n, 1))} V</b>. The true answer is ${r3(v * (1 - Math.exp(-1)))} V.`); },
      () => { const a = M.pick([3, 5, 7]), b = M.pick([2, 4]); return plain(`Limit of sin(${a}x) ÷ (${b}x) as x → 0 (radians)?`, a / b, "", `For small x, sin(${a}x) ≈ ${a}x, so it heads for ${a} ÷ ${b} = <b>${a / b}</b>.`); },
      () => { const e = M.pick([0.08, 0.2, 0.4]), n = M.pick([2, 4, 8, 10]); return calc(`A simple simulator is ${e} V out. You make the step ${n} times smaller. Roughly what's the error now?`, e / n, "V", `The error shrinks with the step: ${e} ÷ ${n} = <b>${eng(e / n, "V")}</b>.`); },
      () => { const f = M.pick([2, 3, 4]), a = M.pick([1, 5, 8]); return plain(`${a} + ${a}÷${f} + ${a}÷${f * f} + … forever. Total?`, a * f / (f - 1), "", `First term ÷ (1 − ratio) = ${a} ÷ (1 − 1 ÷ ${f}) = <b>${r3(a * f / (f - 1))}</b>.`); }
    ] });

  // ---------- Unit 4 ----------
  G.add("ma1", 4, {
    icon: "📈", summary: "The slope of a curve at one point. It turns voltages into currents and finds the best value of anything.",
    formulas: [
      { f: "d/dt of tⁿ = n × tⁿ⁻¹", says: "Bring the power down, then take one off it.", ex: "t³ → 3t²" },
      { f: "sin ωt → ω cos ωt · e^(at) → a e^(at)", says: "The two that matter most in circuits.", ex: "e^(−t ÷ τ) → −(1 ÷ τ) e^(−t ÷ τ)" },
      { f: "(uv)′ = u′v + uv′ · chain: outside′ × inside′", says: "Products, and functions inside functions.", ex: "sin(t²) → 2t cos(t²)" },
      { f: "Slope = 0 at a peak or a dip", says: "How to find the best value.", ex: "Most power when RL = Rth" }],
    steps: [
      { t: "card", title: "Slope at a point", html: `<p>Average speed is distance ÷ time. To get the speed <b>right now</b>, measure over a shorter and shorter time. The limit is the <b>derivative</b>, written dv/dt: how fast v is changing, per second.</p><p>On a graph it's the slope of the line that just touches the curve at that point.</p>`,
        q: calc("A voltage goes from 2.00 V to 2.06 V in 3 ms. What's the slope, in volts per second?", 20, "", "0.06 ÷ 0.003 = <b>20 V/s</b>.") },
      { t: "worked", title: "Worked example: the slope of t² from scratch", lines: [
        ["Find how fast t² is changing at any time t.", ""], ["Change over a small time h: (t + h)² − t²", sum], ["= 2th + h²", sum], ["Divide by h: 2t + h", sum], ["Let h shrink to nothing: the slope is <b>2t</b>", sum], ["At t = 3 it's rising at 6 per second.", sum]] },
      { t: "card", title: "The rules", html: `<table class="mini"><tr><th>Function</th><th>Derivative</th></tr><tr><td>a constant</td><td>0</td></tr><tr><td>tⁿ</td><td>n tⁿ⁻¹</td></tr><tr><td>sin(ωt)</td><td>ω cos(ωt)</td></tr><tr><td>cos(ωt)</td><td>−ω sin(ωt)</td></tr><tr><td>e^(at)</td><td>a e^(at)</td></tr><tr><td>ln t</td><td>1 ÷ t</td></tr></table><p>Numbers in front just stay there, and sums are done term by term. Now you can see why e is special: e^t is its own slope.</p>`,
        q: plain("f = 4t³. What's the slope at t = 2?", 48, "", "12t² = 12 × 4 = <b>48</b>.", { tol: 0.001 }) },
      { t: "card", title: "Chain rule: a function inside a function", html: `<p>Differentiate the outside, leave the inside alone, then multiply by the derivative of the inside.</p><p>sin(100t): the outside gives cos(100t) and the inside gives 100, so <b>100 cos(100t)</b>. That's where the ω comes from in the table.</p>`,
        q: plain("f = (3t + 1)². What's the slope at t = 1?", 24, "", "2(3t + 1) × 3 = 2 × 4 × 3 = <b>24</b>.", { tol: 0.001 }) },
      { t: "card", title: "Product rule", html: `<p>Power is v × i, and both can be changing. The slope of a product is <b>u′v + uv′</b>: each one's change, multiplied by the other as it stands.</p>`,
        q: calc("At one moment v = 5 V rising at 2 V/s, and i = 0.1 A rising at 0.3 A/s. How fast is the power rising, in watts per second?", 1.7, "", "2 × 0.1 + 5 × 0.3 = 0.2 + 1.5 = <b>1.7 W/s</b>.") },
      { t: "card", title: "Capacitors do this for you", html: `<p><b>i = C × dv/dt</b>. A capacitor's current is the slope of its voltage. Give it a sine v = A sin(ωt) and the current is ωCA cos(ωt): the same frequency, bigger at higher frequency, and a quarter of a wave ahead.</p><p>That's where 1 ÷ (ωC) and the 90° come from.</p>`,
        q: calc("C = 1 µF and v = 5 sin(1000t) volts. What's the peak current?", 0.005, "A", "ωCA = 1,000 × 0.000001 × 5 = <b>5 mA</b>.") },
      { t: "build", title: "Build it: current from two readings", spec: { target: "i", unit: "A", vars: { C: { v: 100e-6, u: "F", show: "100 µF" }, V2: { v: 2.6, u: "V" }, V1: { v: 2.5, u: "V" }, dt: { v: 0.04, u: "s", show: "40 ms" } }, solution: "C × (V2 − V1) ÷ dt", placeholder: "C * (V2 - V1) / dt", why: "0.25 mA. Farads × volts ÷ seconds = amps ✓" } },
      { t: "card", title: "Finding the best value", html: `<p>At the top of a hill the ground is level. So to find a maximum or a minimum, find where the <b>slope is zero</b>.</p><p>The power in a load is P = V² × R ÷ (r + R)². Set dP/dR to zero, tidy up, and you get <b>R = r</b>. That's the maximum power rule from Circuits, proved.</p><p class="hint">Check whether you've found a peak or a dip: try a value on each side.</p>`,
        q: plain("P = 6I − 0.5I². At what current is the power greatest?", 6, "A", "Slope 6 − I = 0, so I = <b>6 A</b>.", { tol: 0.001 }) },
      { t: "card", title: "Fault finding: the noisy slope", html: `<p>You read a sensor every millisecond and divide each change by 1 ms. The voltage looks smooth, but the slope jumps about wildly.</p>`,
        q: choice("Why?", ["The formula is wrong", "Each reading can be 5 mV out, and dividing by 1 ms turns that into 5 V/s", "The sensor is broken"], 1, "Differentiating makes noise bigger. Use a longer time between the two readings, or average first.") },
      lab("deg-m6", "current from a slope", `<p>Charge a capacitor through a resistor and work out its current two ways: from the slope of its voltage, and from Ohm's law on the resistor.</p>`),
      { t: "measure", id: "i", ask: "When the capacitor was at about 2.5 V, what current did the slope give, in mA?", unit: "mA", min: 0.15, max: 0.35 },
      { t: "compare", label: "current at 2.5 V", pred: () => 0.25, meas: (v) => v.i, unit: "mA", explain: "Ohm's law says (5 − 2.5) ÷ 10 kΩ = 0.25 mA. If the slope gives 15% more or less, your capacitor's real value is that far from its label." },
      practice],
    gens: [
      () => { const a = M.int(2, 6), n = M.int(2, 4), t = M.int(1, 3), s = a * n * Math.pow(t, n - 1); return plain(`f = ${a}t^${n}. Slope at t = ${t}?`, s, "", `${a * n}t^${n - 1} = <b>${s}</b>.`, { tol: 0.001 }); },
      () => { const a = M.int(1, 5), b = M.int(2, 9), c = M.int(1, 9), t = M.int(1, 4); return plain(`f = ${a}t² + ${b}t + ${c}. Slope at t = ${t}?`, 2 * a * t + b, "", `${2 * a}t + ${b} = <b>${2 * a * t + b}</b>.`, { tol: 0.001 }); },
      () => { const c = M.pick([1e-6, 10e-6, 100e-6]), dv = M.pick([0.05, 0.1, 0.2, 0.5]), dt = M.pick([0.001, 0.01, 0.05]); return calc(`The voltage on ${eng(c, "F")} rises by ${eng(dv, "V")} in ${eng(dt, "s")}. Current?`, c * dv / dt, "A", `C × ΔV ÷ Δt = <b>${eng(c * dv / dt, "A")}</b>.`); },
      () => { const a = M.pick([1, 2, 5, 10]), f = M.pick([50, 100, 1000]); return plain(`v = ${a} sin(2π × ${f} t) volts. What's its steepest slope, in V/s?`, 2 * PI * f * a, "V/s", `ωA = 2π × ${f} × ${a} = <b>${r3(2 * PI * f * a)} V/s</b>.`); },
      () => { const v = M.pick([5, 9, 12]), t = M.pick([0.1, 0.5, 2]); return plain(`v = ${v} × (1 − e^(−t ÷ ${t})) volts. What's the slope at t = 0, in V/s?`, v / t, "V/s", `(${v} ÷ ${t}) × e⁰ = <b>${r3(v / t)} V/s</b>. At that rate it would arrive after one time constant.`); },
      () => { const l = M.pick([0.001, 0.01, 0.1]), di = M.pick([0.1, 0.5, 1]), dt = M.pick([1e-6, 1e-5, 1e-3]); return calc(`The current in ${eng(l, "H")} changes by ${eng(di, "A")} in ${eng(dt, "s")}. Voltage across it?`, l * di / dt, "V", `L × ΔI ÷ Δt = <b>${eng(l * di / dt, "V")}</b>.`); },
      () => { const a = M.int(2, 5), b = M.pick([0.5, 1, 2]), x = a / b; return plain(`y = ${2 * a}x − ${b}x². Which x gives the biggest y?`, x, "", `Slope ${2 * a} − ${2 * b}x = 0, so x = <b>${r3(x)}</b>.`); }
    ] });

  // ---------- Unit 5 ----------
  G.add("ma1", 5, {
    icon: "🪣", summary: "Adding up endless tiny slices. It gives charge from current, energy from power, and the average of any wave.",
    formulas: [
      { f: "∫ tⁿ dt = tⁿ⁺¹ ÷ (n + 1) + c", says: "The power rule, backwards.", ex: "∫ 6t² dt = 2t³ + c" },
      { f: "Q = ∫ i dt · E = ∫ p dt", says: "Charge is the area under current. Energy is the area under power.", ex: "50 mA for 2 h = 100 mAh = 360 C" },
      { f: "Average = (1 ÷ T) ∫ v dt · RMS = √(average of v²)", says: "RMS is the steady voltage that would heat as much.", ex: "Sine: 0.707 × peak" },
      { f: "Area ≈ Σ (y₁ + y₂) ÷ 2 × Δt", says: "The trapezium rule, for real readings.", ex: "2 mA then 3 mA over 10 s → 25 mC" }],
    steps: [
      { t: "card", title: "Area under a graph", html: `<p>50 mA for 10 seconds is 0.5 coulombs: a rectangle, height × width. When the current keeps changing, cut the time into thin slices, treat each as a rectangle and add them up. As the slices get thinner, the total heads for the <b>integral</b>, ∫ i dt.</p><p>The ∫ is a stretched S for “sum”, and dt is the width of one slice.</p>`,
        q: calc("A battery gives 200 mA for 30 s, then 50 mA for 60 s. Total charge, in coulombs?", 9, "C", "0.2 × 30 + 0.05 × 60 = 6 + 3 = <b>9 C</b>.") },
      { t: "card", title: "Integration undoes differentiation", html: `<p>Differentiate the charge that has passed and you get the current. Integrate the current and you get the charge back. So to integrate, ask: <b>what would I differentiate to get this?</b></p><p>2t comes from t². It also comes from t² + 5, because constants vanish. So we write <b>+ c</b>: a starting value that you have to be told.</p>`,
        q: choice("In a circuit, what's the “+ c” when you integrate a capacitor's current?", ["An error", "The charge it already had at the start", "The capacitance"], 1, "Current tells you how the charge changes. You still need to know where it started.") },
      { t: "worked", title: "Worked example: a current that ramps up", lines: [
        ["A motor's current climbs as i = 0.2t amps, for 5 seconds. How much charge flows?", ""], ["Q = ∫ 0.2t dt from 0 to 5", part], ["= [0.1t²] from 0 to 5", sum], ["= 0.1 × 25 − 0 = <b>2.5 C</b>", sum], ["Check with the triangle: ½ × 5 s × 1 A = 2.5 C ✓", sum]] },
      { t: "ask", q: calc("A current decays as i = 10 mA × e^(−t ÷ 2 s). How much charge flows in total, if you wait for ever?", 0.02, "C", "∫ e^(−t ÷ τ) dt from 0 to ∞ is τ. So 0.01 × 2 = <b>20 mC</b>. The same as the starting current held for one time constant.") },
      { t: "card", title: "Averages, and why RMS", html: `<p>The <b>average</b> of a wave is its area over one cycle ÷ the time of one cycle. For a sine that's 0, yet a sine still heats a resistor.</p><p>Heating goes with v², so square it, average that, and take the square root: <b>root mean square</b>. The average of sin² is ½, which gives peak ÷ √2.</p>`,
        q: calc("A sine has a peak of 10 V. RMS?", 10 / Math.SQRT2, "V", "10 ÷ √2 = <b>7.07 V</b>.") },
      { t: "build", title: "Build it: the RMS of a pulse", spec: { target: "Vrms", unit: "V", vars: { Vp: { v: 5, u: "V" }, D: { v: 0.25, u: "" } }, ops: [...ALL, "√", "²"], solution: "√(Vp² × D)", placeholder: "sqrt(Vp^2 * D)", why: "2.5 V. The square is Vp² for a fraction D of the time and 0 for the rest, so its average is Vp² × D." } },
      { t: "card", title: "Two more tools", html: `<p><b>Substitution</b> undoes the chain rule: if the inside's derivative is sitting next to it, call the inside u. ∫ 2t cos(t²) dt = sin(t²) + c.</p><p><b>By parts</b> undoes the product rule: ∫ u dv = uv − ∫ v du. ∫ t e^t dt = t e^t − e^t + c.</p><p>Always check by differentiating your answer.</p>`,
        q: plain("What's ∫ 2t × (t² + 1) dt from 0 to 1? (Let u = t² + 1, so u goes from 1 to 2.)", 1.5, "", "∫ u du from 1 to 2 = (4 − 1) ÷ 2 = <b>1.5</b>.") },
      { t: "card", title: "When there's no formula", html: `<p>Real readings don't come with a formula. The <b>trapezium rule</b> joins the dots with straight lines: for each pair, average the two readings and multiply by the time between them.</p>`,
        q: calc("Current readings 10 s apart: 2 mA, 4 mA, 3 mA. Charge, by trapeziums?", 0.065, "C", "(2 + 4) ÷ 2 × 10 = 30 mC, and (4 + 3) ÷ 2 × 10 = 35 mC. Total <b>65 mC</b>.") },
      { t: "card", title: "Fault finding: the drifting total", html: `<p>Your coulomb counter works, but reads 3 mAh after an hour with nothing connected.</p>`,
        q: choice("What's the cause?", ["The battery is leaking", "The current reading has a small constant error, and integrating adds it up for an hour", "The clock is wrong"], 1, "Integrating a constant error makes a ramp: 3 mA too high for an hour is 3 mAh. Take a reading with zero current first, and subtract it.") },
      lab("deg-m7", "count the charge", `<p>Let a charged capacitor run down through a resistor and add up the charge that comes out. You know how much should be in there, so you can check your counter before you trust it with a battery.</p>`),
      { t: "measure", id: "q", ask: "How much charge did your counter find, in millicoulombs (470 µF from 5 V)?", unit: "mC", min: 1.4, max: 3.2 },
      { t: "compare", label: "charge", pred: () => 2.35, meas: (v) => v.q, unit: "mC", explain: "Q = C × V = 470 µF × 5 V = 2.35 mC. Expect a little less, about 2.3 mC, because the capacitor only fills to 4.9 V. Electrolytic capacitors are often 20% from their label, so your count may be the truer figure." },
      practice],
    gens: [
      () => { const i = M.pick([10, 20, 50, 100, 250]) / 1000, t = M.pick([10, 30, 60, 120]); return calc(`${eng(i, "A")} for ${t} s. Charge, in coulombs?`, i * t, "C", `${i} × ${t} = <b>${eng(i * t, "C")}</b>.`); },
      () => { const a = M.int(1, 6), n = M.int(1, 3), t = M.int(1, 4), v = a * Math.pow(t, n + 1) / (n + 1); return plain(`∫ ${a}t${n > 1 ? "^" + n : ""} dt from 0 to ${t}?`, v, "", `${a} × ${t}^${n + 1} ÷ ${n + 1} = <b>${r3(v)}</b>.`); },
      () => { const p = M.pick([3, 5, 12, 17, 325]); return calc(`Sine with a ${p} V peak. RMS?`, p / Math.SQRT2, "V", `${p} ÷ √2 = <b>${r3(p / Math.SQRT2)} V</b>.`); },
      () => { const v = M.pick([5, 9, 12]), d = M.pick([10, 25, 40, 64]); return calc(`${v} V pulses at ${d}% duty. RMS?`, v * Math.sqrt(d / 100), "V", `${v} × √${d / 100} = <b>${r3(v * Math.sqrt(d / 100))} V</b>.`); },
      () => { const a = M.int(1, 9), b = M.int(1, 9), c = M.int(1, 9), t = M.pick([1, 5, 10]); return calc(`Current readings ${t} s apart: ${a} mA, ${b} mA, ${c} mA. Charge, by trapeziums?`, (a + 2 * b + c) / 2 * t / 1000, "C", `(${a} + ${b}) ÷ 2 × ${t} + (${b} + ${c}) ÷ 2 × ${t} = <b>${r3((a + 2 * b + c) / 2 * t)} mC</b>.`); },
      () => { const i = M.pick([1, 5, 20]) / 1000, t = M.pick([0.1, 2, 10]); return calc(`i = ${eng(i, "A")} × e^(−t ÷ ${t} s). Total charge?`, i * t, "C", `I₀ × τ = <b>${eng(i * t, "C")}</b>.`); },
      () => { const m = M.pick([500, 1200, 2000, 2500]); return calc(`A ${m} mAh battery holds how many coulombs?`, m * 3.6, "C", `${m} ÷ 1,000 × 3,600 = <b>${eng(m * 3.6, "C")}</b>.`); }
    ] });

  // ---------- Unit 6 ----------
  const fact = (n) => (n < 2 ? 1 : n * fact(n - 1));
  G.add("ma1", 6, {
    icon: "🧱", summary: "Build any smooth curve from powers of x. It's how a chip works out a sine, and why approximations work.",
    formulas: [
      { f: "f(x) = f(0) + f′(0)x + f″(0)x² ÷ 2! + f‴(0)x³ ÷ 3! + …", says: "Match the value, the slope, the bend and so on.", ex: "e^0.1 ≈ 1 + 0.1 + 0.005 = 1.105" },
      { f: "sin x = x − x³ ÷ 3! + x⁵ ÷ 5! − … · cos x = 1 − x² ÷ 2! + …", says: "In radians.", ex: "sin 1 ≈ 0.8417 with 3 terms" },
      { f: "(1 + x)ⁿ ≈ 1 + nx", says: "For small x. The engineer's favourite.", ex: "√1.02 ≈ 1.01" },
      { f: "a + ar + ar² + … = a ÷ (1 − r)", says: "Adds up only if r is between −1 and 1.", ex: "½ + ¼ + ⅛ + … = 1" }],
    steps: [
      { t: "card", title: "Adding forever", html: `<p>A <b>series</b> is a sum with no end. Some settle on a number (they <b>converge</b>) and some don't (they <b>diverge</b>).</p><p>1 + ½ + ¼ + ⅛ + … heads for 2. But 1 + ½ + ⅓ + ¼ + … grows for ever, even though its terms shrink to nothing. So shrinking terms aren't enough.</p>`,
        q: choice("Which one converges?", ["1 + 2 + 4 + 8 + …", "1 + 0.9 + 0.81 + 0.729 + …", "1 − 1 + 1 − 1 + …"], 1, "Each term is 0.9 times the last, so it settles: 1 ÷ (1 − 0.9) = 10.") },
      { t: "ask", q: plain("An echo comes back at 60% of its strength each time. The first sound has strength 1. What do they all add up to?", 2.5, "", "1 ÷ (1 − 0.6) = <b>2.5</b>.") },
      { t: "card", title: "Copy a curve with powers", html: `<p>You want a simple polynomial that behaves like sin x near 0. Match it bit by bit: the same value, then the same slope, then the same bend, and so on. Each match gives you one more term. The result is the <b>Maclaurin series</b>. Done around some other point, it's a <b>Taylor series</b>.</p><p>n! (“n factorial”) means n × (n − 1) × … × 1, so 5! = 120.</p>`,
        q: plain("What's 6! ÷ 4!?", 30, "", "6 × 5 = <b>30</b>. The rest cancels.", { tol: 0.001 }) },
      { t: "worked", title: "Worked example: the series for sin x", lines: [
        ["Match sin x at x = 0.", ""], ["Value: sin 0 = 0", sum], ["Slope: cos 0 = 1, so the first term is x", sum], ["Next: −sin 0 = 0, so there's no x² term", sum], ["Next: −cos 0 = −1, which gives −x³ ÷ 3!", sum], ["Then the pattern repeats: <b>sin x = x − x³ ÷ 6 + x⁵ ÷ 120 − …</b>", sum], ["Try x = 1: 1 − 0.16667 + 0.00833 = <b>0.84167</b>. The true value is 0.84147.", sum]] },
      { t: "build", title: "Build it: two terms of sin x", spec: { target: "s", unit: "", vars: { a: { v: 0.5, u: "" } }, numbers: ["6"], ops: [...ALL, "²"], solution: "a − a² × a ÷ 6", placeholder: "a - a^2 * a / 6", why: "0.4792, against a true 0.4794, for one subtraction and a few multiplications. The input a is in radians." } },
      { t: "card", title: "How many terms are enough?", html: `<p>When the signs alternate and the terms keep shrinking, the error is <b>smaller than the first term you left out</b>. So you can tell when to stop without knowing the true answer.</p>`,
        q: plain("You use x − x³ ÷ 6 for sin x at x = 0.3. What's the largest the error can be, in millionths? (The next term is x⁵ ÷ 120.)", Math.pow(0.3, 5) / 120 * 1e6, "millionths", "0.3⁵ ÷ 120 = 0.00243 ÷ 120 = <b>20.25 millionths</b>. Far better than a 10-bit converter needs.") },
      { t: "card", title: "The engineer's shortcut", html: `<p>For small x, keep only the first two terms: <b>(1 + x)ⁿ ≈ 1 + nx</b>. It works for any power.</p><ul><li>√1.02 = 1.02^½ ≈ 1.01</li><li>1 ÷ 1.05 = 1.05⁻¹ ≈ 0.95</li><li>Resistor 1% high → current about 1% low</li></ul>`,
        q: plain("A supply goes up by 3%. By about what percentage does the power in a resistor go up? (P depends on V².)", 6, "%", "(1 + 0.03)² ≈ 1 + 2 × 0.03, so <b>6%</b>. The exact figure is 6.09%.") },
      { t: "card", title: "Small signals are a Taylor series", html: `<p>In Circuits you replaced a diode's curve with its slope. That's a Taylor series around the operating point, cut off after the first term:</p><p>i(V + v) ≈ I + (di/dV) × v</p><p>The next term, with v², is the distortion. That's why small signals sound cleaner than large ones.</p>`,
        q: choice("You halve an amplifier's input. The wanted part halves. What does the v² distortion do?", ["It halves too", "It drops to a quarter", "It stays the same"], 1, "(½)² = ¼. So distortion falls faster than the signal.") },
      { t: "card", title: "Fault finding: the sine that explodes", html: `<p>Your chip works out sin x with three terms. It's perfect up to 1, slightly off at 2, and gives 1.87 at x = 4, where a sine is −0.76.</p>`,
        q: choice("What's the best fix?", ["Use 30 terms", "Fold the angle back into −90° to 90° first, because a sine repeats", "Use degrees"], 1, "The series is most accurate near 0. Real maths libraries fold the angle first and then need only a few terms.") },
      lab("deg-m8", "make a chip work out a sine", `<p>Write your own sine from a power series, compare it with the chip's own, and race them. The winner may surprise you.</p>`),
      { t: "measure", id: "s", ask: "With 3 terms, what did your series give for the sine of 90°?", unit: "", min: 0.9, max: 1.1 },
      { t: "compare", label: "sine of 90° with 3 terms", pred: () => PI / 2 - Math.pow(PI / 2, 3) / 6 + Math.pow(PI / 2, 5) / 120, meas: (v) => v.s, unit: "", explain: "1.0045: half a percent too high. The next term, −x⁷ ÷ 5040, takes off 0.0047 and brings it to 0.9998." },
      practice],
    gens: [
      () => { const a = M.int(1, 9), r = M.pick([0.2, 0.25, 0.5, 0.75, 0.8, 0.9]); return plain(`${a} + ${r3(a * r)} + ${r3(a * r * r)} + … (each term ${r} times the last). Total?`, a / (1 - r), "", `${a} ÷ (1 − ${r}) = <b>${r3(a / (1 - r))}</b>.`); },
      () => { const n = M.int(3, 7); return plain(`What's ${n}!?`, fact(n), "", `<b>${fact(n)}</b>.`, { tol: 0.0001 }); },
      () => { const x = M.pick([0.2, 0.4, 0.5, 0.8, 1]); return plain(`Use x − x³ ÷ 6 to find sin(${x}), in radians.`, x - x * x * x / 6, "", `${x} − ${r3(x * x * x)} ÷ 6 = <b>${r3(x - x * x * x / 6)}</b>.`, { tol: 0.004 }); },
      () => { const x = M.pick([0.2, 0.4, 0.5, 0.6, 1]); return plain(`Use 1 − x² ÷ 2 + x⁴ ÷ 24 to find cos(${x}), in radians.`, 1 - x * x / 2 + Math.pow(x, 4) / 24, "", `<b>${r3(1 - x * x / 2 + Math.pow(x, 4) / 24)}</b>.`, { tol: 0.004 }); },
      () => { const p = M.pick([1, 2, 3, 4]), n = M.pick([2, 3, 4]); return plain(`x goes up by ${p}%. By about what percentage does x^${n} go up? (Use the shortcut.)`, n * p, "%", `${n} × ${p} = <b>${n * p}%</b>.`, { tol: 0.08 }); },
      () => { const x = M.pick([0.1, 0.2, 0.3, 0.5]); return plain(`Use 1 + x + x² ÷ 2 to estimate e^${x}.`, 1 + x + x * x / 2, "", `<b>${r3(1 + x + x * x / 2)}</b>. (True value ${r3(Math.exp(x))}.)`, { tol: 0.004 }); }
    ] });

  // ---------- Unit 7 ----------
  const ring = { a: 5000, w0: 1 / Math.sqrt(1e-9) }; ring.wd = Math.sqrt(ring.w0 * ring.w0 - ring.a * ring.a);
  G.add("ma1", 7, {
    icon: "🔔", summary: "Equations about how things change. Two kinds explain every circuit that charges, decays or rings.",
    formulas: [
      { f: "τ dv/dt + v = V → v = V + (v₀ − V) e^(−t ÷ τ)", says: "First order: settles without overshooting.", ex: "RC, RL, a cooling heatsink" },
      { f: "α = R ÷ (2L) · ω₀ = 1 ÷ √(LC)", says: "Series RLC: damping, and natural frequency.", ex: "100 Ω, 10 mH, 100 nF → 5,000 and 31,600" },
      { f: "ζ = α ÷ ω₀", says: "Under 1 it rings, 1 is just right, over 1 it's sluggish.", ex: "0.158: rings" },
      { f: "ωd = √(ω₀² − α²) · overshoot = e^(−πα ÷ ωd)", says: "The ringing frequency, and the size of the first overshoot.", ex: "4.97 kHz, 60%" }],
    steps: [
      { t: "card", title: "An equation whose answer is a curve", html: `<p>x + 3 = 5 has a number for an answer. A <b>differential equation</b> has a whole curve for an answer. It says how something changes, and you find the curve that obeys it.</p><p>dv/dt = −v ÷ τ says: “fall at a rate in step with how much you have”. The curve that does that is e^(−t ÷ τ), because it's its own slope with −1 ÷ τ in front.</p>`,
        q: choice("How do you check that a curve solves a differential equation?", ["Look it up", "Differentiate it and put it back into the equation", "Plot it"], 1, "If both sides match at every moment, it's a solution. That works however you found it, even by guessing.") },
      { t: "worked", title: "Worked example: RC from scratch", lines: [
        ["A capacitor charges through R from a supply V.", ""], ["The resistor's current is the capacitor's current: (V − v) ÷ R = C dv/dt", sum], ["Separate: dv ÷ (V − v) = dt ÷ (RC)", sum], ["Integrate both sides: −ln(V − v) = t ÷ (RC) + c", sum], ["At t = 0, v = 0, so c = −ln V", sum], ["Tidy up: <b>v = V(1 − e^(−t ÷ RC))</b>", sum], ["You've now proved the formula you've been using since M9.", sum]] },
      { t: "card", title: "The same equation everywhere", html: `<p>Anything that heads for a target at a rate in step with the distance left obeys <b>τ dx/dt + x = target</b>. That covers capacitors, coils, a cooling heatsink, a motor spinning up, and a sensor warming to room temperature.</p>`,
        q: calc("A heatsink at 80 °C cools in a 20 °C room with τ = 5 minutes. Its temperature after 5 minutes, in °C?", 20 + 60 * Math.exp(-1), "", "20 + (80 − 20) × e⁻¹ = <b>42.1 °C</b>.") },
      { t: "card", title: "Second order: two places to keep energy", html: `<p>A capacitor and an inductor together can pass energy back and forth, so the circuit can <b>ring</b>. Its equation has a second derivative (the slope of the slope):</p><p><b>LC d²v/dt² + RC dv/dt + v = V</b></p><p>A mass on a spring has the same equation, with L as the mass, 1 ÷ C as the spring and R as the friction.</p>`,
        q: choice("Which part makes the ringing die away?", ["L", "C", "R"], 2, "Only the resistor turns energy into heat. With R = 0 it would ring for ever.") },
      { t: "card", title: "Three ways to settle", html: `<p>Try v = e^(st) in the equation and it turns into an ordinary quadratic for s. Everything depends on the <b>damping ratio ζ</b> (zeta) = α ÷ ω₀:</p><table class="mini"><tr><td>ζ &lt; 1</td><td>underdamped</td><td>overshoots and rings</td></tr><tr><td>ζ = 1</td><td>critically damped</td><td>the fastest without overshoot</td></tr><tr><td>ζ &gt; 1</td><td>overdamped</td><td>slow and smooth</td></tr></table>`,
        q: plain("L = 10 mH, C = 100 nF, R = 100 Ω. What's ζ? (α = R ÷ 2L, ω₀ = 1 ÷ √(LC).)", ring.a / ring.w0, "", "α = 5,000. ω₀ = 31,623. ζ = <b>0.158</b>, so it rings.") },
      { t: "build", title: "Build it: the resistor for critical damping", spec: { target: "R", unit: "Ω", vars: { L: { v: 0.01, u: "H", show: "10 mH" }, C: { v: 100e-9, u: "F", show: "100 nF" } }, numbers: ["2"], ops: [...ALL, "√"], solution: "2 × √(L ÷ C)", placeholder: "2 * sqrt(L / C)", why: "632 Ω. Set ζ = 1 and solve for R. Anything smaller will ring." } },
      { t: "ask", q: calc("In that circuit with R = 100 Ω, what frequency does it ring at? (f = √(ω₀² − α²) ÷ 2π)", ring.wd / (2 * PI), "Hz", "√(31,623² − 5,000²) = 31,225. ÷ 2π = <b>4.97 kHz</b>, slightly below the resonant 5.03 kHz.") },
      { t: "card", title: "How far does it overshoot?", html: `<p>The first peak goes past the target by a fraction <b>e^(−πα ÷ ωd)</b>. Here that's e^(−0.503) = 0.605, so a 5 V step peaks at 5 × 1.605 = <b>8.0 V</b>.</p><p>That matters: a 5 V chip on the end of a long wire can see a lot more than 5 V when something switches.</p>`,
        q: calc("A 3.3 V signal overshoots by 40%. What's its peak?", 4.62, "V", "3.3 × 1.4 = <b>4.62 V</b>. Too much for many 3.3 V chips.") },
      { t: "card", title: "Fault finding: ringing on a logic line", html: `<p>A clock line to a display rings after every edge, and the display sometimes counts an extra clock. The wire is 30 cm long.</p>`,
        q: choice("What's the simplest fix?", ["A bigger capacitor on the supply", "A small resistor in series at the sending end, to add damping", "A faster clock"], 1, "The wire is an inductor and the input is a capacitor. 33 to 100 Ω in series raises ζ, and the ringing dies away. A shorter wire helps too.") },
      lab("deg-m3", "one that settles, one that rings", `<p>Predict and measure an RC charging curve on an Arduino. Then predict the ringing of an RLC circuit and check it in LTspice.</p>`),
      { t: "measure", id: "v", ask: "RC curve: what was the voltage after one time constant (5 V supply)?", unit: "V", min: 2.4, max: 3.9 },
      { t: "compare", label: "voltage after one τ", pred: () => 5 * (1 - Math.exp(-1)), meas: (v) => v.v, unit: "V", explain: "If you're off by more than 5%, work out your capacitor's real value from the curve: find when it passes 3.16 V and divide that time by R." },
      practice],
    gens: [
      () => { const t0 = M.pick([60, 80, 95]), room = M.pick([18, 20, 22]), k = M.pick([0.5, 1, 2]); return calc(`Something at ${t0} °C cools in a ${room} °C room. Temperature after ${k} τ, in °C?`, room + (t0 - room) * Math.exp(-k), "", `${room} + ${t0 - room} × e^−${k} = <b>${r3(room + (t0 - room) * Math.exp(-k))} °C</b>.`); },
      () => { const l = M.pick([0.001, 0.01, 0.1]), r = M.pick([10, 47, 100, 220]); return plain(`Series RLC: L = ${eng(l, "H")}, R = ${r} Ω. What's α = R ÷ (2L), per second?`, r / (2 * l), "", `${r} ÷ ${2 * l} = <b>${r3(r / (2 * l))}</b>.`); },
      () => { const l = M.pick([0.001, 0.01, 0.1]), c = M.pick([10e-9, 100e-9, 1e-6]); return calc(`L = ${eng(l, "H")}, C = ${eng(c, "F")}. What series R gives critical damping?`, 2 * Math.sqrt(l / c), "Ω", `2 × √(L ÷ C) = <b>${eng(2 * Math.sqrt(l / c), "Ω")}</b>.`); },
      () => { const z = M.pick([0.1, 0.4, 0.7, 1, 1.5, 3]), i = z < 1 ? 0 : z === 1 ? 1 : 2; return choice(`ζ = ${z}. What does a step do?`, ["Overshoots and rings", "Settles as fast as it can without overshoot", "Settles slowly, without overshoot"], i, ["Under 1: underdamped.", "Exactly 1: critically damped.", "Over 1: overdamped."][i]); },
      () => { const z = M.pick([0.1, 0.2, 0.3, 0.5]), o = Math.exp(-PI * z / Math.sqrt(1 - z * z)) * 100; return plain(`ζ = ${z}. Overshoot, as a percentage? (e^(−πζ ÷ √(1 − ζ²)))`, o, "%", `<b>${r3(o)}%</b>.`); },
      () => { const a = M.pick([2, 3, 5]), v = M.pick([4, 6, 10]), t = M.pick([0.2, 0.5, 1]), y = v * Math.exp(-a * t); return plain(`dy/dt = −${a}y, and y = ${v} at t = 0. What's y at t = ${t}?`, y, "", `y = ${v} e^(−${a}t) = <b>${r3(y)}</b>.`); }
    ] });

  // ---------- Unit 8 ----------
  const dv = { V: 5, R1: 10000, R2: 4700 }; dv.out = dv.V * dv.R2 / (dv.R1 + dv.R2);
  G.add("ma1", 8, {
    icon: "🗺️", summary: "What happens when an answer depends on several things at once, and which one matters most.",
    formulas: [
      { f: "∂f/∂x: treat everything else as a constant", says: "A partial derivative: change one thing at a time.", ex: "P = V² ÷ R → ∂P/∂V = 2V ÷ R" },
      { f: "Δf ≈ (∂f/∂x) Δx + (∂f/∂y) Δy", says: "Total change from several small ones.", ex: "P = VI: ΔP ≈ I ΔV + V ΔI" },
      { f: "Worst case: add the sizes · Likely: √(a² + b² + c²)", says: "Two ways to combine tolerances.", ex: "5%, 0.7% and 3.4% → 9.1% or 6.1%" },
      { f: "∇f = (∂f/∂x, ∂f/∂y)", says: "The gradient points straight uphill.", ex: "f = x² + y² at (1, 2) → (2, 4)" }],
    steps: [
      { t: "card", title: "More than one input", html: `<p>A divider's output depends on V, R1 and R2 together. Picture two inputs as a map and the output as the height of the ground.</p><p>The <b>partial derivative</b> ∂f/∂x is the slope if you walk only in the x direction and keep y fixed. The curly ∂ just means “other things are held still”.</p>`,
        q: plain("f = x²y. What's ∂f/∂x at x = 3, y = 2?", 12, "", "Treat y as a number: 2xy = 2 × 3 × 2 = <b>12</b>.", { tol: 0.001 }) },
      { t: "ask", q: plain("Same f = x²y. What's ∂f/∂y at x = 3, y = 2?", 9, "", "Now x is the number: x² = <b>9</b>.", { tol: 0.001 }) },
      { t: "worked", title: "Worked example: power in a resistor", lines: [
        ["P = V² ÷ R, with V = 5 V and R = 100 Ω, so P = 0.25 W.", ""], ["∂P/∂V = 2V ÷ R = 0.1 watts per volt", sum], ["∂P/∂R = −V² ÷ R² = −0.0025 watts per ohm", sum], ["If V rises by 0.1 V: 0.1 × 0.1 = <b>+10 mW</b>", sum], ["If R rises by 5 Ω: −0.0025 × 5 = <b>−12.5 mW</b>", sum], ["Both together: about −2.5 mW. (Exactly: −2.3 mW.)", sum]] },
      { t: "card", title: "Total change", html: `<p>For small changes, add up each one's effect: <b>Δf ≈ (∂f/∂x)Δx + (∂f/∂y)Δy</b>. It's the first term of a Taylor series, in several directions at once.</p>`,
        q: calc("P = V × I, with V = 12 V and I = 2 A. V rises by 0.1 V and I rises by 0.05 A. About how much does the power rise?", 0.8, "W", "I × ΔV + V × ΔI = 0.2 + 0.6 = <b>0.8 W</b>.") },
      { t: "card", title: "Sensitivity: percent in, percent out", html: `<p>Tolerances come in percent, so ask: if a part is 1% high, by what percentage does the output move? That's its <b>sensitivity</b>.</p><p>When things multiply or divide, it's just the power. In P = V² ÷ R, V has sensitivity 2 and R has −1.</p><p>For a divider's output, the sensitivity to R2 is <b>R1 ÷ (R1 + R2)</b>. For R1 it's the same size with a minus sign. For V it's 1.</p>`,
        q: plain("R1 = 10 kΩ and R2 = 4.7 kΩ. If R2 is 5% high, by about what percentage does the output rise?", 5 * 10 / 14.7, "%", "10 ÷ 14.7 = 0.68. × 5% = <b>3.4%</b>.") },
      { t: "build", title: "Build it: the divider's sensitivity to R2", spec: { target: "S", unit: "", vars: { R1: { v: 10000, u: "Ω", show: "10 kΩ" }, R2: { v: 4700, u: "Ω", show: "4.7 kΩ" } }, solution: "R1 ÷ (R1 + R2)", placeholder: "R1 / (R1 + R2)", why: "0.68, with no unit. If R1 is tiny, the output is stuck near V and R2 hardly matters. This formula says the same." } },
      { t: "card", title: "Worst case or likely?", html: `<p>Say V is ±5%, R1 is ±1% and R2 is ±5%. Their effects on the output are 5%, 0.68% and 3.4%.</p><p><b>Worst case</b> adds them: 9.1%. Use it when failure is serious.<br><b>Likely</b> error squares them, adds, and takes the root: √(25 + 0.46 + 11.6) = 6.1%. All three being bad in the same direction at once is rare.</p><p>So a better R1 is a waste of money here. Spend it on the supply.</p>`,
        q: plain("Two independent errors of 3% and 4%. What's the likely total?", 5, "%", "√(9 + 16) = <b>5%</b>.") },
      { t: "card", title: "The gradient", html: `<p>Put the partial derivatives side by side and you get an arrow, the <b>gradient</b> ∇f. It points in the steepest uphill direction, and its length is how steep that is.</p><p>Go the other way, a small step at a time, and you walk down to a minimum. That's <b>gradient descent</b>, and it's how neural networks learn. You'll use it in Mathematics 1B.</p><p>At a peak or a dip, every partial derivative is zero.</p>`,
        q: plain("f = x² + 3y². How steep is it (the length of the gradient) at x = 2, y = 1?", Math.hypot(4, 6), "", "∇f = (2x, 6y) = (4, 6). Length √52 = <b>7.21</b>.") },
      { t: "card", title: "Fault finding: the expensive resistor", html: `<p>A battery monitor uses a divider and the chip's own 5 V as its reference. It's 4% wrong. You swap both resistors for 0.1% ones, and it's still 4% wrong.</p>`,
        q: choice("What should you look at?", ["The resistors again", "The 5 V reference: the reading depends on it directly, with sensitivity 1", "The code's rounding"], 1, "Find the biggest contribution first. USB's 5 V is easily 4% out. Measure it, or use a proper voltage reference.") },
      lab("deg-m9", "which tolerance matters?", `<p>Build 10,000 dividers in Python, each with slightly different parts. Then measure a handful of real resistors and see how they compare.</p>`),
      { t: "measure", id: "v", ask: "What was the average output of your 10,000 dividers?", unit: "V", min: 1.4, max: 1.8 },
      { t: "compare", label: "average output", pred: () => r3(dv.out), meas: (v) => v.v, unit: "V", explain: "5 × 4.7 ÷ 14.7 = 1.599 V. The average sits almost exactly on the design value, and the tolerances only spread the results around it." },
      practice],
    gens: [
      () => { const a = M.int(2, 5), x = M.int(1, 4), y = M.int(1, 4), w = M.pick([0, 1]); return plain(`f = ${a}x²y. ∂f/∂${w ? "y" : "x"} at x = ${x}, y = ${y}?`, w ? a * x * x : 2 * a * x * y, "", w ? `Treat x as a number: ${a}x² = <b>${a * x * x}</b>.` : `Treat y as a number: ${2 * a}xy = <b>${2 * a * x * y}</b>.`, { tol: 0.001 }); },
      () => { const v = M.pick([5, 9, 12, 24]), i = M.pick([0.5, 1, 2]), a = M.pick([0.1, 0.2, 0.5]), b = M.pick([0.01, 0.05, 0.1]); return calc(`P = VI with ${v} V and ${i} A. V rises by ${a} V and I by ${b} A. About how much does P rise?`, i * a + v * b, "W", `${i} × ${a} + ${v} × ${b} = <b>${r3(i * a + v * b)} W</b>.`); },
      () => { const a = M.e12(1000, 47000), b = M.e12(1000, 47000), t = M.pick([1, 2, 5]); return plain(`Divider: ${eng(a, "Ω")} on top, ${eng(b, "Ω")} below. The bottom one is ${t}% high. By about what percentage does the output rise?`, t * a / (a + b), "%", `${t} × ${a} ÷ ${a + b} = <b>${r3(t * a / (a + b))}%</b>.`, { tol: 0.03 }); },
      () => { const [a, b, c] = M.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [1, 1, Math.SQRT2], [2, 5, Math.sqrt(29)]]); return plain(`Independent errors of ${a}% and ${b}%. Likely total?`, c, "%", `√(${a * a} + ${b * b}) = <b>${r3(c)}%</b>.`); },
      () => { const a = M.pick([1, 2, 5]), b = M.pick([1, 5]); return plain(`P = V² ÷ R. V can be ${a}% out and R ${b}% out. Worst-case error in P, by adding sizes?`, 2 * a + b, "%", `2 × ${a} + ${b} = <b>${2 * a + b}%</b>.`, { tol: 0.001 }); },
      () => { const a = M.int(1, 3), b = M.int(1, 3), x = M.int(1, 3), y = M.int(1, 3), g = Math.hypot(2 * a * x, 2 * b * y); return plain(`f = ${a}x² + ${b}y². Length of the gradient at (${x}, ${y})?`, g, "", `(${2 * a * x}, ${2 * b * y}) → √(${4 * a * a * x * x} + ${4 * b * b * y * y}) = <b>${r3(g)}</b>.`); }
    ] });
})();
