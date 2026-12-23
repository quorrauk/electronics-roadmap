// Degree, Year 1: Mathematics 1B (seven units). Step format: see maths-data.js.
(function () {
  const M = EB.M, G = EB.DEGREE, eng = (x, u) => M.eng(x, u), r3 = (x) => M.round(x, 3);
  const PI = Math.PI, deg = (r) => r * 180 / PI;
  const sum = "🧮 worked out", part = "🏷️ on the part", meas = "📏 measured";
  const calc = (q, a, unit, working, more) => Object.assign({ kind: "calc", q, a, unit, tol: 0.02, working }, more || {});
  const plain = (q, a, unit, working, more) => Object.assign({ kind: "plain", q, a, unit, tol: 0.02, working }, more || {});
  const choice = (q, options, answer, why) => ({ kind: "choice", q, options, answer, why });
  const lab = (id, title, html) => ({ t: "card", title: `Lab: ${title}`, html: `${html}<p><a class="btn" href="${G.buildHref(id)}">🛠️ Open the step-by-step build</a></p><p class="hint">Make your prediction before you build. Come back here with your reading.</p>` });
  const practice = { t: "practice", title: "Problem sheet" };
  const ALL = ["+", "−", "×", "÷", "(", ")"];

  // ---------- Unit 1 ----------
  G.add("ma2", 1, {
    icon: "🧇", summary: "Adding up over an area instead of along a line. It turns brightness into light, and current density into current.",
    formulas: [
      { f: "∬ f dA ≈ Σ f × Δx × Δy", says: "Cut the area into small squares and add up height × area.", ex: "12 squares of 0.01 m² at 400 lux → 48 lm" },
      { f: "∬ f dA = ∫ ( ∫ f dx ) dy", says: "Do the inside first, treating y as a constant.", ex: "xy over 0–2 and 0–3 → 9" },
      { f: "Around a circle: dA = r dr dθ", says: "Rings further out are longer, so they count for more.", ex: "Area = ∫ 2πr dr = πR²" }],
    steps: [
      { t: "card", title: "From a strip to a sheet", html: `<p>In 1A you found the area under a curve from thin strips. Now the height depends on two things, x and y, like the brightness across a table. Cut the table into small squares. Each one gives <b>height × its own area</b>. Add them all up and shrink the squares: that's a <b>double integral</b>, ∬ f dA.</p>`,
        q: calc("A 0.5 m × 0.4 m panel is lit evenly at 1,000 lux (lumens per square metre). How many lumens land on it?", 200, "lm", "1,000 × 0.2 m² = <b>200 lm</b>. With an even f, the integral is just a multiplication.") },
      { t: "card", title: "One variable at a time", html: `<p>To do one on paper, integrate along x first and pretend y is a number. That gives the total for one row. Then integrate the rows over y.</p><p>For an ordinary rectangle you can do it in either order.</p>`,
        q: choice("In ∬ x²y dx dy, what do you do with y in the first step?", ["Integrate it too", "Treat it as a constant", "Set it to 0"], 1, "It's the same idea as a partial derivative: one thing moves and the rest hold still.") },
      { t: "worked", title: "Worked example: ∬ xy over a rectangle", lines: [
        ["x runs from 0 to 2 and y runs from 0 to 3.", ""], ["Inside: ∫ xy dx = y × [x² ÷ 2] from 0 to 2 = 2y", sum], ["Outside: ∫ 2y dy = [y²] from 0 to 3 = <b>9</b>", sum], ["Check: the average of x is 1 and the average of y is 1.5, and the area is 6. 1 × 1.5 × 6 = 9 ✓", sum]] },
      { t: "ask", q: plain("∬ (x + y) dx dy, with x from 0 to 2 and y from 0 to 1?", 3, "", "Inside: [x² ÷ 2 + xy] from 0 to 2 = 2 + 2y. Outside: [2y + y²] from 0 to 1 = <b>3</b>.") },
      { t: "build", title: "Build it: the average over an area", spec: { target: "avg", unit: "", vars: { total: { v: 43.1, u: "", show: "43.1 lm" }, w: { v: 0.4, u: "", show: "0.4 m" }, d: { v: 0.3, u: "", show: "0.3 m" } }, solution: "total ÷ (w × d)", placeholder: "total / (w * d)", why: "359 lux. The average is the integral shared out over the area, just as it was the integral shared out over time." } },
      { t: "card", title: "Edges that slope", html: `<p>If the region is a triangle, the limits of the inside integral depend on y. Sketch the region, draw one thin row across it, and read off where that row starts and ends.</p><p>For the triangle under the line y = x, from x = 0 to 1, each upright strip runs from y = 0 to y = x.</p>`,
        q: plain("Integrate 1 over that triangle. What do you get?", 0.5, "", "Inside: ∫ 1 dy from 0 to x = x. Outside: ∫ x dx from 0 to 1 = <b>0.5</b>. Integrating 1 gives the area.") },
      { t: "card", title: "Round things", html: `<p>For wires, coils and lenses, use distance from the centre r, and angle θ. A small patch is r dθ long and dr wide, so <b>dA = r dr dθ</b>. The extra r is there because outer rings are longer.</p><p>So if f depends only on r, the total is ∫ f × 2πr dr.</p>`,
        q: calc("A round wire of radius 1 mm carries an even 5 A per mm². What's the total current?", 5 * PI, "A", "5 × π × 1² = <b>15.7 A</b>.") },
      { t: "card", title: "From readings", html: `<p>With real readings there's no formula to integrate. Take one reading in the middle of each square, add them, and multiply by the area of one square. The finer the grid, the better, and the middle is the best single spot in each square.</p>`,
        q: calc("A 3 × 4 grid of readings adds up to 4,310 lux, and each square is 0.1 m × 0.1 m. How many lumens?", 43.1, "lm", "4,310 × 0.01 = <b>43.1 lm</b>.") },
      { t: "card", title: "Fault finding: one reading in the middle", html: `<p>You measure 400 lux in the centre of a panel with an area of 0.12 m², and report 48 lm. The true figure is 42.8 lm.</p>`,
        q: choice("What went wrong?", ["The meter is 12% high", "The centre is the brightest point, so using it everywhere overcounts", "The area is wrong"], 1, "One reading treats the edges as if they were as bright as the middle. Two readings each way already bring it to 43.8 lm.") },
      lab("deg-m10", "the light on a panel", `<p>Work out how much light lands on a panel from a grid of readings, on a simulated lamp first and then on your own desk with a phone.</p>`),
      { t: "measure", id: "l", ask: "For the simulated lamp, how many lumens did the 4 × 3 grid give?", unit: "lm", min: 40, max: 50 },
      { t: "compare", label: "light on the panel", pred: () => 43.1, meas: (v) => v.l, unit: "lm", explain: "43.1 lm from only 12 readings, against 42.8 lm from 120,000. That's within 1%." },
      practice],
    gens: [
      () => { const a = M.int(1, 5), b = M.int(1, 5); return plain(`∬ xy dx dy with x from 0 to ${a} and y from 0 to ${b}?`, a * a * b * b / 4, "", `(${a}² ÷ 2) × (${b}² ÷ 2) = <b>${r3(a * a * b * b / 4)}</b>.`); },
      () => { const a = M.int(1, 4), b = M.int(1, 4), k = M.int(2, 6); return plain(`∬ ${k}x² dx dy with x from 0 to ${a} and y from 0 to ${b}?`, k * a * a * a / 3 * b, "", `${k} × ${a}³ ÷ 3 × ${b} = <b>${r3(k * a * a * a / 3 * b)}</b>.`); },
      () => { const l = M.pick([150, 320, 500, 800]), w = M.pick([0.2, 0.5, 1.2]), d = M.pick([0.3, 0.5, 0.8]); return calc(`${l} lux, evenly, on a ${w} m × ${d} m panel. Lumens?`, l * w * d, "lm", `${l} × ${r3(w * d)} = <b>${r3(l * w * d)} lm</b>.`); },
      () => { const r = [M.int(20, 40) * 10, M.int(20, 40) * 10, M.int(20, 40) * 10, M.int(20, 40) * 10], a = M.pick([0.01, 0.02, 0.04]), s = r.reduce((x, y) => x + y, 0); return calc(`Four squares of ${a} m² read ${r.join(", ")} lux. Lumens?`, s * a, "lm", `${s} × ${a} = <b>${r3(s * a)} lm</b>.`); },
      () => { const j = M.pick([2, 4, 6]), r = M.pick([0.5, 0.8, 1.5]); return calc(`A round wire of radius ${r} mm carries ${j} A per mm². Total current?`, j * PI * r * r, "A", `${j} × π × ${r}² = <b>${r3(j * PI * r * r)} A</b>.`); },
      () => { const k = M.int(2, 9), r = M.pick([1, 2, 3]); return plain(`f = ${k}r on a disc of radius ${r}. What's ∬ f dA? (Use 2πr dr.)`, 2 * PI * k * r ** 3 / 3, "", `∫ ${k}r × 2πr dr = 2π × ${k} × ${r}³ ÷ 3 = <b>${r3(2 * PI * k * r ** 3 / 3)}</b>.`); }
    ] });

  // ---------- Unit 2 ----------
  G.add("ma2", 2, {
    icon: "🎹", summary: "Any repeating wave is a stack of sines. It explains why instruments sound different and why square waves cause interference.",
    formulas: [
      { f: "f(t) = a₀ + Σ (aₙ cos nωt + bₙ sin nωt)", says: "A steady level, plus sines at 1×, 2×, 3× the frequency.", ex: "A 100 Hz wave has parts at 100, 200, 300 Hz…" },
      { f: "bₙ = (2 ÷ T) ∫ f(t) sin(nωt) dt over one cycle", says: "Multiply by the sine you're looking for, then average, then double.", ex: "Everything else cancels out" },
      { f: "Square wave, ±A: 4A ÷ (nπ), odd n only", says: "The third is a third as big, the fifth a fifth.", ex: "±2.5 V → 3.18, 1.06, 0.64 V" },
      { f: "Pulse, height V, duty D: 2V × sin(nπD) ÷ (nπ)", says: "The duty decides which harmonics vanish.", ex: "D = 25%: no 4th or 8th" }],
    steps: [
      { t: "card", title: "A recipe made of sines", html: `<p>A guitar and a flute can play the same note and sound nothing alike. Both waves repeat at the same rate, but each has its own mix of <b>harmonics</b>: extra sines at 2, 3, 4… times the main frequency.</p><p>Fourier's discovery was that <b>every</b> repeating wave can be made in this way. The list of how much of each sine to use is its <b>Fourier series</b>.</p>`,
        q: calc("A wave repeats 50 times a second. What's the frequency of its 7th harmonic?", 350, "Hz", "7 × 50 = <b>350 Hz</b>.") },
      { t: "card", title: "How to look for one sine", html: `<p>Multiply your wave by the sine you're looking for and average over one cycle. If your wave holds that sine, you're averaging sin², which is ½. If it holds some other harmonic, the positive and negative parts cancel exactly and you get 0.</p><p>So double the average, and you have the size of that one harmonic. Your phase meter in 1A did just this.</p>`,
        q: choice("What's the average of sin(2t) × sin(3t) over a full cycle?", ["½", "0", "1"], 1, "Different harmonics average to zero together. Mathematicians say they're orthogonal.") },
      { t: "worked", title: "Worked example: the square wave", lines: [
        ["A wave is +A for half a cycle, then −A for the other half.", ""], ["bₙ = (2 ÷ T) × ∫ f sin(nωt) dt", part], ["Both halves give the same amount, so take the first half and double it: bₙ = (4A ÷ T) × ∫ sin(nωt) dt from 0 to T ÷ 2", sum], ["= (4A ÷ T) × (1 − cos(nπ)) ÷ (nω)", sum], ["Even n: cos(nπ) = 1, so bₙ = 0", sum], ["Odd n: cos(nπ) = −1, so bₙ = <b>4A ÷ (nπ)</b>", sum]] },
      { t: "ask", q: calc("A 0 to 5 V square wave is 2.5 V ± 2.5 V. How big is its 3rd harmonic?", 4 * 2.5 / (3 * PI), "V", "4 × 2.5 ÷ (3π) = <b>1.06 V</b>. The steady 2.5 V is a₀ and doesn't change the harmonics.") },
      { t: "build", title: "Build it: any harmonic of a square wave", spec: { target: "size", unit: "V", vars: { A: { v: 2.5, u: "V" }, n: { v: 5, u: "" } }, numbers: ["4"], ops: [...ALL, "π"], solution: "4 × A ÷ (n × π)", placeholder: "4 * A / (n * pi)", why: "0.637 V. The bigger n is, the smaller the piece, but they fade slowly. That's the price of sharp edges." } },
      { t: "card", title: "Shortcuts from symmetry", html: `<ul><li><b>Odd</b> waves (turn it upside down and back to front, and it looks the same): only sines.</li><li><b>Even</b> waves (a mirror image about t = 0): only cosines.</li><li>If the second half is the first half upside down: only odd harmonics.</li></ul><p>Smooth waves have harmonics that fade fast. A triangle's fade as 1 ÷ n², so it sounds softer than a square wave.</p>`,
        q: plain("A triangle wave's harmonics fade as 1 ÷ n². What percentage of the first is the 5th?", 4, "%", "1 ÷ 25 = <b>4%</b>. In a square wave it's 20%.") },
      { t: "card", title: "Pulses and duty", html: `<p>For a pulse of height V that's on for a fraction D of the time, the harmonics are 2V × sin(nπD) ÷ (nπ), ignoring the sign. Whenever n × D is a whole number, the sine is 0 and that harmonic <b>disappears</b>.</p>`,
        q: plain("At 20% duty, which is the first harmonic to disappear?", 5, "", "5 × 0.2 = 1, a whole number. So the <b>5th</b> goes, and the 10th, 15th…", { tol: 0.001 }) },
      { t: "card", title: "Why it matters: filters and interference", html: `<p>A filter treats each harmonic separately. Send a square wave through a low-pass filter and the high harmonics shrink most, so the corners get rounder. You can work out the output one sine at a time and add them up.</p><p>It also explains radio interference. A 16 MHz clock isn't only at 16 MHz: its odd harmonics land at 48, 80, 112 MHz and beyond, right through FM radio.</p>`,
        q: calc("A 16 MHz square clock. What's the frequency of its 5th harmonic?", 80e6, "Hz", "5 × 16 = <b>80 MHz</b>.") },
      { t: "card", title: "Fault finding: the ears on the square wave", html: `<p>You add up 50 harmonics of a square wave. It looks nearly perfect, but there's a small spike beside each edge that's about 9% of the step. With 500 harmonics the spike is thinner but just as tall.</p>`,
        q: choice("What is it?", ["A mistake in the sum", "The Gibbs effect: a jump can't be built perfectly from smooth sines", "Rounding error"], 1, "The spike gets narrower without end, but never shorter. You'll see the same ripples beside sharp edges in audio and in JPEG pictures.") },
      lab("deg-m11", "find the hidden sines", `<p>One wire on an Arduino. It makes a square wave, then listens to it and measures nine harmonics one by one.</p>`),
      { t: "measure", id: "h", ask: "How big was the 3rd harmonic of your square wave?", unit: "V", min: 0.8, max: 1.3 },
      { t: "compare", label: "3rd harmonic", pred: () => 10 / (3 * PI), meas: (v) => v.h, unit: "V", explain: "With 64 readings a wave, the higher harmonics come out slightly high: 1.064 V here instead of 1.061 V." },
      practice],
    gens: [
      () => { const f = M.pick([50, 60, 440, 1000]), n = M.int(2, 9); return calc(`A wave repeats at ${eng(f, "Hz")}. Frequency of harmonic ${n}?`, f * n, "Hz", `${n} × ${f} = <b>${eng(f * n, "Hz")}</b>.`); },
      () => { const v = M.pick([1, 3.3, 5, 12]), n = M.pick([1, 3, 5, 7]); return calc(`A square wave from −${v} V to +${v} V. Size of harmonic ${n}?`, 4 * v / (n * PI), "V", `4 × ${v} ÷ (${n}π) = <b>${eng(4 * v / (n * PI), "V")}</b>.`); },
      () => { const v = M.pick([3.3, 5, 12]), n = M.pick([1, 3, 5]); return calc(`A square wave from 0 to ${v} V. Size of harmonic ${n}?`, 2 * v / (n * PI), "V", `It's ${v / 2} V ± ${v / 2} V, so 4 × ${v / 2} ÷ (${n}π) = <b>${eng(2 * v / (n * PI), "V")}</b>.`); },
      () => { const [d, n] = M.pick([[10, 10], [12.5, 8], [20, 5], [25, 4], [50, 2]]); return plain(`A pulse wave with ${d}% duty. Which is the first harmonic that's missing?`, n, "", `n × ${d / 100} must be a whole number: <b>${n}</b>.`, { tol: 0.001 }); },
      () => { const v = M.pick([3.3, 5, 12]), d = M.pick([20, 30, 40, 60]); return calc(`0 to ${v} V pulses at ${d}% duty. What's a₀, the steady part?`, v * d / 100, "V", `The average: ${v} × ${d / 100} = <b>${r3(v * d / 100)} V</b>.`); },
      () => { const n = M.pick([3, 5, 7, 9]), t = M.pick([0, 1]); return plain(`${t ? "Triangle" : "Square"} wave: harmonic ${n} is what percentage of the first?`, 100 / (t ? n * n : n), "%", `1 ÷ ${t ? n * n : n} = <b>${r3(100 / (t ? n * n : n))}%</b>.`); }
    ] });

  // ---------- Unit 3 ----------
  G.add("ma2", 3, {
    icon: "🔬", summary: "Fourier for signals that don't repeat. It turns a recording into a list of the frequencies inside it.",
    formulas: [
      { f: "F(f) = ∫ v(t) e^(−j2πft) dt", says: "How well the signal lines up with each frequency.", ex: "Size = how much, angle = where it starts" },
      { f: "Finest detail = 1 ÷ recording time", says: "To split two close notes, listen longer.", ex: "0.5 s → 2 Hz" },
      { f: "Highest frequency = sample rate ÷ 2", says: "Anything higher is mistaken for something lower.", ex: "44.1 kHz → 22 kHz" },
      { f: "Pulse of length T: first gap at 1 ÷ T", says: "Short in time means wide in frequency.", ex: "1 ms → 1 kHz" }],
    steps: [
      { t: "card", title: "When nothing repeats", html: `<p>A Fourier series needs a wave that repeats. A clap doesn't. So pretend it repeats once an hour: the harmonics are then a tiny fraction of a hertz apart. Let the hour grow for ever, and the separate harmonics merge into a smooth curve: the <b>Fourier transform</b>, or <b>spectrum</b>.</p>`,
        q: choice("What does a spectrum have along the bottom?", ["Time", "Frequency", "Voltage"], 1, "The signal is a graph against time. Its transform is a graph against frequency. They hold the same information.") },
      { t: "card", title: "What the formula does", html: `<p><b>F(f) = ∫ v(t) e^(−j2πft) dt</b>. By Euler, e^(−jθ) is a cosine and a sine together. So it does the same as before: multiply by the frequency you're looking for and add it all up. The across part and the j part give the size and the starting angle.</p><p>A computer does it with samples and a sum. The fast way is called the <b>FFT</b>.</p>`,
        q: plain("At one frequency the cosine sum gives 3 and the sine sum gives 4. What's the size?", 5, "", "√(3² + 4²) = <b>5</b>. You need both, because you don't know where in its wave the sine began.") },
      { t: "card", title: "Listen longer to see finer", html: `<p>In half a second, 262 Hz fits 131 waves and 264 Hz fits 132. They differ by just one wave, and that's about the smallest difference you can tell. So the detail is <b>1 ÷ recording time</b>: here, 2 Hz.</p>`,
        q: calc("Two notes are 5 Hz apart. How long must you record to tell them apart?", 0.2, "s", "1 ÷ 5 = <b>0.2 s</b>, at the very least.") },
      { t: "build", title: "Build it: how many samples do you need?", spec: { target: "N", unit: "", vars: { rate: { v: 4000, u: "Hz" }, df: { v: 2, u: "Hz" } }, solution: "rate ÷ df", placeholder: "rate / df", why: "2,000 samples. A higher sample rate alone doesn't give finer detail: it only gives you more samples to store." } },
      { t: "card", title: "The speed limit", html: `<p>To catch a wave you need more than two samples in each cycle. So the highest frequency you can see is <b>half the sample rate</b>, called the Nyquist frequency.</p><p>Go above it and the wave doesn't vanish: it shows up as a <b>false lower</b> one. That's <b>aliasing</b>, and it's why a wheel in a film can seem to turn backwards.</p>`,
        q: calc("You sample at 1,000 Hz and there's a 900 Hz tone. At what frequency does it show up?", 100, "Hz", "1,000 − 900 = <b>100 Hz</b>. The only cure is a filter in front of the converter.") },
      { t: "worked", title: "Worked example: the spectrum of one pulse", lines: [
        ["A pulse of height 1 lasts from −T ÷ 2 to T ÷ 2.", ""], ["By symmetry only the cosine part survives: F = ∫ cos(2πft) dt", sum], ["= [sin(2πft) ÷ (2πf)] from −T ÷ 2 to T ÷ 2", sum], ["= <b>sin(πfT) ÷ (πf)</b>", sum], ["It's 0 whenever fT is a whole number, so the first gap is at f = 1 ÷ T", sum], ["A 1 ms pulse: 1 kHz. A 1 µs pulse: 1 MHz. Short pulses spread wide.", sum]] },
      { t: "card", title: "Short and sharp, or long and pure", html: `<p>A signal can't be short in time <b>and</b> narrow in frequency. A long whistle is one thin line. A click is everything at once, which is why tapping something is a good way to find the notes it rings at.</p><p>It limits every radio too: sending more bits a second needs shorter pulses, and those take up more bandwidth.</p>`,
        q: choice("You send data twice as fast, with pulses half as long. What happens to the bandwidth?", ["It halves", "It doubles", "It stays the same"], 1, "Halve T and 1 ÷ T doubles.") },
      { t: "card", title: "A useful trade", html: `<p>Two rules make this more than a picture:</p><ul><li>A slope in time becomes a <b>multiplication by j2πf</b>.</li><li>A filter in time becomes a <b>multiplication by H(f)</b>.</li></ul><p>So hard sums about time turn into easy ones about frequency. Unit 4 takes this further.</p>`,
        q: plain("A signal's spectrum is 0.8 at 200 Hz, and a filter has H = 0.25 there. What's the output at 200 Hz?", 0.2, "", "0.8 × 0.25 = <b>0.2</b>.") },
      { t: "card", title: "Fault finding: the smeared line", html: `<p>You record exactly 10.5 cycles of a pure tone. Its spectrum should be one thin line, but there's a hump with skirts on both sides.</p>`,
        q: choice("Why?", ["The tone isn't pure", "The recording starts and stops partway through a wave, and those cut edges contain other frequencies", "The sample rate is too low"], 1, "It's called spectral leakage. Fade the recording in and out gently (a “window”) and the skirts shrink.") },
      lab("deg-m12", "name that chord", `<p>Write a Fourier transform in ten lines of Python and use it to find the notes hidden in a noisy sound. Then look at real sounds.</p>`),
      { t: "measure", id: "f", ask: "What was the frequency of the strongest peak?", unit: "Hz", min: 255, max: 270 },
      { t: "compare", label: "strongest note", pred: () => 261.63, meas: (v) => v.f, unit: "Hz", explain: "The note is middle C, 261.63 Hz. Your answer is 262 Hz because the program only looks every 2 Hz." },
      practice],
    gens: [
      () => { const t = M.pick([0.01, 0.05, 0.1, 0.25, 2, 5]); return calc(`You record for ${eng(t, "s")}. What's the finest frequency detail?`, 1 / t, "Hz", `1 ÷ ${t} = <b>${r3(1 / t)} Hz</b>.`); },
      () => { const r = M.pick([1000, 8000, 9600, 44100, 48000]); return calc(`Sampling at ${eng(r, "Hz")}. Highest frequency you can see?`, r / 2, "Hz", `Half: <b>${eng(r / 2, "Hz")}</b>.`); },
      () => { const r = M.pick([1000, 2000, 5000]), d = M.pick([50, 120, 300]); return calc(`Sampling at ${r} Hz with no filter in front. A ${r - d} Hz tone shows up at what frequency?`, d, "Hz", `${r} − ${r - d} = <b>${d} Hz</b>.`); },
      () => { const t = M.pick([1e-6, 10e-6, 1e-3, 5e-3]); return calc(`One pulse lasts ${eng(t, "s")}. Where's the first gap in its spectrum?`, 1 / t, "Hz", `1 ÷ T = <b>${eng(1 / t, "Hz")}</b>.`); },
      () => { const [a, b, c] = M.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [2, 2, Math.sqrt(8)]]); return plain(`At one frequency the cosine sum is ${a} and the sine sum is ${b}. Size?`, c, "", `√(${a * a} + ${b * b}) = <b>${r3(c)}</b>.`); },
      () => { const r = M.pick([1000, 4000, 8000]), d = M.pick([1, 2, 5, 10]); return plain(`Sampling at ${r} Hz, you want ${d} Hz detail. How many samples?`, r / d, "", `${r} ÷ ${d} = <b>${r / d}</b>.`, { tol: 0.001 }); }
    ] });

  // ---------- Unit 4 ----------
  const lv = (t) => 10 * (1 - 2 * Math.exp(-1000 * t) + Math.exp(-2000 * t));
  G.add("ma2", 4, {
    icon: "🪄", summary: "Swap calculus for algebra. Solve any circuit's start-up with fractions, then look the answer up in a table.",
    formulas: [
      { f: "F(s) = ∫ f(t) e^(−st) dt from 0 to ∞", says: "Turns a function of time into a function of s.", ex: "e^(−at) → 1 ÷ (s + a)" },
      { f: "f′(t) → s F(s) − f(0)", says: "A slope becomes a multiplication by s, and the starting value comes in by itself.", ex: "i = C dv/dt → I = C(sV − v₀)" },
      { f: "Z: R, sL, 1 ÷ (sC)", says: "Parts become impedances, with s in place of jω.", ex: "Works with zero starting charge and current" },
      { f: "f(∞) = value of s F(s) as s → 0", says: "Where it settles, without going back to time.", ex: "10 ÷ (s(s + 2)) → 5" }],
    steps: [
      { t: "card", title: "Go round the hard part", html: `<p>Before calculators, people multiplied big numbers with logs: look up the logs, <b>add</b>, look the answer back up. The hard job became an easy one in another world.</p><p>The <b>Laplace transform</b> does this for differential equations. Calculus in t becomes algebra in <b>s</b>. You do the algebra, then use a table to come back.</p>`,
        q: choice("What does a derivative turn into?", ["Another derivative", "Multiplying by s", "Dividing by s"], 1, "And an integral turns into dividing by s.") },
      { t: "card", title: "The table", html: `<table class="mini"><tr><th>Time, from t = 0</th><th>s</th></tr><tr><td>1 (a step)</td><td>1 ÷ s</td></tr><tr><td>t</td><td>1 ÷ s²</td></tr><tr><td>e^(−at)</td><td>1 ÷ (s + a)</td></tr><tr><td>sin ωt</td><td>ω ÷ (s² + ω²)</td></tr><tr><td>cos ωt</td><td>s ÷ (s² + ω²)</td></tr><tr><td>e^(−at) sin ωt</td><td>ω ÷ ((s + a)² + ω²)</td></tr></table><p>Numbers in front stay in front, and sums stay sums.</p>`,
        q: plain("F(s) = 6 ÷ (s + 3). What's f(t) at t = 0?", 6, "", "f(t) = 6e^(−3t), and e⁰ = 1, so <b>6</b>.", { tol: 0.001 }) },
      { t: "worked", title: "Worked example: where 1 ÷ (s + a) comes from", lines: [
        ["Transform e^(−at).", ""], ["F(s) = ∫ e^(−at) × e^(−st) dt from 0 to ∞", part], ["= ∫ e^(−(s + a)t) dt", sum], ["= [−e^(−(s + a)t) ÷ (s + a)] from 0 to ∞", sum], ["= 0 − (−1 ÷ (s + a)) = <b>1 ÷ (s + a)</b>", sum], ["Put a = 0 and you have the step: 1 ÷ s.", sum]] },
      { t: "card", title: "Circuits with s", html: `<p>With no charge or current to begin with, use <b>R</b>, <b>sL</b> and <b>1 ÷ (sC)</b> as impedances. Then use the rules you already know: dividers, series, parallel, nodes.</p><p>An RC circuit given a step V: the output is V ÷ s × 1 ÷ (1 + sRC). Put s = jω into that second part and you have your AC filter back.</p>`,
        q: plain("L = 10 mH. What's its impedance sL when s = 5,000, in ohms?", 50, "Ω", "5,000 × 0.01 = <b>50 Ω</b>.") },
      { t: "card", title: "Partial fractions", html: `<p>Your answer often has a product on the bottom, which isn't in the table. Split it into a sum of simple pieces:</p><p>6 ÷ (s(s + 2)) = A ÷ s + B ÷ (s + 2)</p><p><b>Cover-up rule:</b> to find A, cover the s and put s = 0 into the rest: 6 ÷ 2 = 3. To find B, cover (s + 2) and put s = −2: 6 ÷ (−2) = −3.</p><p>So f(t) = 3 − 3e^(−2t).</p>`,
        q: plain("Split 12 ÷ ((s + 1)(s + 4)) into A ÷ (s + 1) + B ÷ (s + 4). What's A?", 4, "", "Cover (s + 1) and put s = −1: 12 ÷ 3 = <b>4</b>. (B = −4.)", { tol: 0.001 }) },
      { t: "worked", title: "Worked example: an RLC circuit, start to finish", lines: [
        ["10 V is switched onto R = 300 Ω, L = 100 mH and C = 5 µF in series. Find the capacitor's voltage.", ""], ["Divider: V = (10 ÷ s) × (1 ÷ sC) ÷ (R + sL + 1 ÷ sC)", part], ["Tidy: V = 10 × 2,000,000 ÷ (s(s² + 3,000s + 2,000,000))", sum], ["Factorise: s² + 3,000s + 2,000,000 = (s + 1,000)(s + 2,000)", sum], ["Cover up: 10 ÷ s − 20 ÷ (s + 1,000) + 10 ÷ (s + 2,000)", sum], ["Table: <b>v = 10 − 20e^(−1,000t) + 10e^(−2,000t)</b>", sum], ["Check at t = 0: 10 − 20 + 10 = 0 ✓, and it settles at 10 V ✓", sum]] },
      { t: "ask", q: calc("Use that answer. What's the capacitor's voltage after 1 ms?", lv(0.001), "V", "10 − 20 × 0.3679 + 10 × 0.1353 = <b>4.00 V</b>.") },
      { t: "build", title: "Build it: the damping of a series RLC", spec: { target: "zeta", unit: "", vars: { R: { v: 300, u: "Ω" }, L: { v: 0.1, u: "H" }, C: { v: 5e-6, u: "F" } }, numbers: ["2"], ops: [...ALL, "√"], solution: "R ÷ 2 × √(C ÷ L)", placeholder: "R / 2 * sqrt(C / L)", why: "1.06, just over 1. That's why the bottom factorised into two real pieces, and why this one doesn't ring." } },
      { t: "card", title: "Poles tell you the story", html: `<p>The values of s that make the bottom zero are the <b>poles</b>. Here they're −1,000 and −2,000. Each pole gives one piece e^(pole × t):</p><ul><li>Negative: it dies away. Further left is faster.</li><li>A pair with j in them: it rings.</li><li><b>Positive: it grows without end.</b> The circuit is unstable.</li></ul><p>So you can read a circuit's character without going back to time at all.</p>`,
        q: choice("A circuit has poles at −50 and +3. What happens?", ["It settles quickly", "It settles slowly", "Something grows until the supply stops it"], 2, "One bad pole is enough. That's how oscillators start, and how badly built amplifiers misbehave.") },
      { t: "card", title: "Where does it settle?", html: `<p>The <b>final value theorem</b>: work out s × F(s) and let s go to 0. For F = 10 ÷ (s(s + 2)), that's 10 ÷ (s + 2) → <b>5</b>.</p>`,
        q: choice("You use it on F = 1 ÷ (s − 2) and get 0. But the real f(t) is e^(2t), which grows for ever. What went wrong?", ["The table", "The theorem only works if the thing does settle: check the poles first", "The algebra"], 1, "The pole is at +2. There's no final value, so the theorem's answer means nothing.") },
      lab("deg-m13", "paper against computer", `<p>Solve a start-up on paper with Laplace, then check three points of the curve in LTspice.</p>`),
      { t: "measure", id: "v", ask: "What did LTspice give for the capacitor's voltage at 1 ms?", unit: "V", min: 3.5, max: 4.5 },
      { t: "compare", label: "voltage at 1 ms", pred: () => lv(0.001), meas: (v) => v.v, unit: "V", explain: "Both should say 4.00 V. If yours is different, check that L is 100m and C is 5u in the netlist." },
      practice],
    gens: [
      () => { const k = M.int(2, 9), a = M.pick([1, 2, 5]), t = M.pick([0.2, 0.5, 1]), y = k * Math.exp(-a * t); return plain(`F(s) = ${k} ÷ (s + ${a}). What's f(t) at t = ${t}?`, y, "", `${k}e^(−${a}t) = <b>${r3(y)}</b>.`); },
      () => { const a = M.int(2, 6), k = a * M.int(2, 6); return plain(`Where does f(t) settle, if F(s) = ${k} ÷ (s(s + ${a}))?`, k / a, "", `s × F as s → 0: ${k} ÷ ${a} = <b>${k / a}</b>.`, { tol: 0.001 }); },
      () => { const a = M.int(1, 4), b = a + M.int(1, 5), k = (b - a) * M.int(2, 5); return plain(`${k} ÷ ((s + ${a})(s + ${b})) = A ÷ (s + ${a}) + B ÷ (s + ${b}). What's A?`, k / (b - a), "", `Cover (s + ${a}), put s = −${a}: ${k} ÷ ${b - a} = <b>${k / (b - a)}</b>.`, { tol: 0.001 }); },
      () => { const l = M.pick([0.001, 0.01, 0.1]), s = M.pick([1000, 5000, 20000]); return plain(`${eng(l, "H")} coil, s = ${s}. Impedance sL, in ohms?`, l * s, "Ω", `${s} × ${l} = <b>${r3(l * s)} Ω</b>.`); },
      () => { const c = M.pick([1e-6, 1e-7, 1e-8]), s = M.pick([1000, 5000, 20000]); return calc(`${eng(c, "F")} capacitor, s = ${s}. Impedance 1 ÷ (sC)?`, 1 / (c * s), "Ω", `1 ÷ (${s} × ${c}) = <b>${eng(1 / (c * s), "Ω")}</b>.`); },
      () => { const [p, i] = M.pick([["−10 and −200", 0], ["−5 + j300 and −5 − j300", 1], ["+2 and −40", 2], ["−1,000 and −3,000", 0], ["+1 + j50 and +1 − j50", 2]]); return choice(`Poles at ${p}. What does the circuit do?`, ["Settles without ringing", "Rings, then settles", "Grows"], i, ["Both poles are real and negative.", "A negative pair with j in them: ringing that dies away.", "A positive real part grows."][i]); }
    ] });

  // ---------- Unit 5 ----------
  G.add("ma2", 5, {
    icon: "⛰️", summary: "Find the best point of a function with several inputs. Fit a line to messy data, just as machine learning does.",
    formulas: [
      { f: "At a peak or dip: ∂f/∂x = 0 and ∂f/∂y = 0", says: "Flat in every direction.", ex: "x² + y² − 4x → (2, 0)" },
      { f: "D = fxx × fyy − fxy²", says: "D > 0: peak or dip. D < 0: saddle.", ex: "x² − y²: D = −4, saddle" },
      { f: "error = average of (a x + b − v)²", says: "How badly a line misses the data.", ex: "Misses of 1 and 3 → (1 + 9) ÷ 2 = 5" },
      { f: "new a = a − step × ∂(error)/∂a", says: "Gradient descent: walk downhill.", ex: "" + "a = 1, slope 4, step 0.1 → 0.6" }],
    steps: [
      { t: "card", title: "Flat in every direction", html: `<p>On a hilltop or at the bottom of a valley, the ground is level whichever way you face. So set <b>every</b> partial derivative to zero and solve them together.</p><p>f = x² + y² − 4x − 6y. ∂f/∂x = 2x − 4 = 0 gives x = 2. ∂f/∂y = 2y − 6 = 0 gives y = 3.</p>`,
        q: plain("f = x² + 2y² − 8x − 4y. What's x at the lowest point?", 4, "", "2x − 8 = 0, so x = <b>4</b>. (And y = 1.)", { tol: 0.001 }) },
      { t: "card", title: "Peak, dip or saddle?", html: `<p>A mountain pass is level too: up on both sides, down in front and behind. That's a <b>saddle</b>.</p><p>To tell them apart, use second derivatives: <b>D = f<sub>xx</sub> × f<sub>yy</sub> − f<sub>xy</sub>²</b>. If D is negative it's a saddle. If D is positive, it's a dip when f<sub>xx</sub> is positive and a peak when f<sub>xx</sub> is negative.</p>`,
        q: choice("f = x² − y² at (0, 0). f<sub>xx</sub> = 2, f<sub>yy</sub> = −2 and f<sub>xy</sub> = 0. What is it?", ["A dip", "A peak", "A saddle"], 2, "D = 2 × (−2) − 0 = −4. Along x it curves up, and along y it curves down.") },
      { t: "card", title: "The best line through messy points", html: `<p>You measure a sensor at nine known values. The points nearly make a line, but not quite. Which line is best?</p><p>For each point, take the miss: the line's value minus the real one. Square it, so that + and − misses don't cancel. The average of the squares is the <b>error</b>. The best line has the smallest error. That's <b>least squares</b>.</p>`,
        q: plain("A line misses three points by +1, −2 and +2. What's the mean square error?", 3, "", "(1 + 4 + 4) ÷ 3 = <b>3</b>.", { tol: 0.001 }) },
      { t: "worked", title: "Worked example: the slope of the error", lines: [
        ["One point: x = 0.5 and v = 2.5. Our line v = a x + b starts at a = 1, b = 1.", ""], ["Prediction: 1 × 0.5 + 1 = 1.5", sum], ["Miss: 1.5 − 2.5 = −1. Error: 1", sum], ["By the chain rule, ∂(error)/∂a = 2 × miss × x = 2 × (−1) × 0.5 = <b>−1</b>", sum], ["∂(error)/∂b = 2 × miss = <b>−2</b>", sum], ["Both are negative, so making a and b bigger brings the error down.", sum]] },
      { t: "build", title: "Build it: one step downhill", spec: { target: "anew", unit: "", vars: { a: { v: 1, u: "" }, step: { v: 0.1, u: "" }, slope: { v: -1, u: "" } }, solution: "a − step × slope", placeholder: "a - step * slope", why: "1.1. The minus sign sends you against the slope, which is downhill. Repeat this line a few hundred times and you've trained a model." } },
      { t: "card", title: "How big a step?", html: `<p>Tiny steps are safe but slow. Big steps can jump right over the valley and land higher up the other side, and then higher still.</p><p>On the error (a − 5)², the slope is 2(a − 5). A step of 0.1 closes 20% of the gap each time. A step of 0.5 lands on the answer at once. Over 1, it gets worse each time.</p>`,
        q: plain("Error (a − 5)², start at a = 0, step 0.1. Where are you after one step?", 1, "", "Slope 2 × (0 − 5) = −10. 0 − 0.1 × (−10) = <b>1</b>.", { tol: 0.001 }) },
      { t: "card", title: "Same scale, please", html: `<p>If one input runs from 0 to 1,023 and another is always 1, the valley becomes a long thin canyon, and walking downhill bounces from wall to wall. So <b>scale the inputs</b> to about 0 to 1 first. Everyone who trains neural networks does this.</p>`,
        q: plain("A 10-bit reading of 307 is scaled by dividing by 1,023. What do you get?", 307 / 1023, "", "307 ÷ 1,023 = <b>0.300</b>.") },
      { t: "card", title: "With a condition: Lagrange", html: `<p>Sometimes the inputs aren't free: “make the most power, but the resistors must add up to 100 Ω”. At the best point, the gradient of what you want lines up with the gradient of the condition: <b>∇f = λ∇g</b>.</p><p>Example: the biggest rectangle with x + y = 10. f = xy gives ∇f = (y, x), and ∇g = (1, 1). So y = x = 5: a square.</p>`,
        q: plain("Make xy as big as possible with x + y = 24. What's the biggest xy?", 144, "", "x = y = 12, so <b>144</b>.", { tol: 0.001 }) },
      { t: "card", title: "Fault finding: the perfect fit", html: `<p>You have 9 calibration points and fit a wiggly curve with 9 adjustable numbers. The error is exactly 0. On a tenth point it's wildly wrong.</p>`,
        q: choice("What happened?", ["Bad luck", "The curve learned the noise along with the pattern: overfitting", "The step was too big"], 1, "Use the simplest model that does the job, and always test it on points it hasn't seen.") },
      lab("deg-m14", "teach the Arduino what a volt is", `<p>Calibrate the Arduino's voltage readings against a multimeter. Fit the line with gradient descent and watch the error shrink.</p>`),
      { t: "measure", id: "a", ask: "What slope, a, did your fit settle at?", unit: "V", min: 4.4, max: 5.4 },
      { t: "compare", label: "slope", pred: () => 5, meas: (v) => v.a, unit: "V", explain: "The slope is your Uno's real supply voltage. USB is allowed to be anywhere from about 4.75 to 5.25 V, and now you know yours." },
      practice],
    gens: [
      () => { const a = M.int(1, 4), k = M.int(1, 6), b = 2 * a * k; return plain(`f = ${a}x² − ${b}x + y². What's x at the lowest point?`, k, "", `${2 * a}x − ${b} = 0, so x = <b>${k}</b>.`, { tol: 0.001 }); },
      () => { const v = [M.int(-4, 4), M.int(1, 4), M.int(-4, -1)], s = v.reduce((t, e) => t + e * e, 0); return plain(`A line misses three points by ${v.map((e) => (e < 0 ? "−" + -e : "+" + e)).join(", ")}. Mean square error?`, s / 3, "", `${s} ÷ 3 = <b>${r3(s / 3)}</b>.`); },
      () => { const c = M.int(3, 9), st = M.pick([0.1, 0.2, 0.25]); return plain(`Error (a − ${c})², starting at a = 0 with step ${st}. Where are you after one step?`, 2 * st * c, "", `Slope −${2 * c}. 0 + ${st} × ${2 * c} = <b>${r3(2 * st * c)}</b>.`); },
      () => { const a = M.pick([2, 4, -2, -4]), b = M.pick([2, 6, -2, -6]), c = M.pick([0, 1]), d = a * b - c * c, i = d < 0 ? 2 : a > 0 ? 0 : 1, m = (x) => String(x).replace("-", "−"); return choice(`At a flat point, f<sub>xx</sub> = ${m(a)}, f<sub>yy</sub> = ${m(b)} and f<sub>xy</sub> = ${c}. What is it?`, ["A dip", "A peak", "A saddle"], i, `D = ${m(d)}${d < 0 ? ", negative: a saddle." : ` and f<sub>xx</sub> is ${a > 0 ? "positive: a dip." : "negative: a peak."}`}`); },
      () => { const s = 2 * M.int(3, 15); return plain(`x + y = ${s}. What's the biggest xy can be?`, s * s / 4, "", `x = y = ${s / 2}, so <b>${s * s / 4}</b>.`, { tol: 0.001 }); },
      () => { const a = M.int(1, 4), x = M.pick([0.2, 0.5, 0.8]), b = M.int(0, 2), v = r3(a * x + b + M.pick([0.5, 1, 2])), miss = v - (a * x + b); return plain(`Line v = ${a}x + ${b}. The point is x = ${x}, v = ${v}. What's the squared miss?`, miss * miss, "", `Prediction ${r3(a * x + b)}, miss ${r3(miss)}, squared <b>${r3(miss * miss)}</b>.`); }
    ] });

  // ---------- Unit 6 ----------
  G.add("ma2", 6, {
    icon: "➡️", summary: "Arrows with a size and a direction in 3D. They tell you which way is up, how far something is tilted, and why motors turn.",
    formulas: [
      { f: "|a| = √(x² + y² + z²)", says: "Pythagoras in three directions.", ex: "(2, 3, 6) → 7" },
      { f: "a · b = x₁x₂ + y₁y₂ + z₁z₂ = |a||b| cos θ", says: "How much two arrows agree. A plain number.", ex: "0 means at right angles" },
      { f: "|a × b| = |a||b| sin θ", says: "The cross product: a new arrow at right angles to both.", ex: "x × y = z" },
      { f: "F = B × I × L (at right angles)", says: "The force on a wire in a magnetic field.", ex: "" + "0.5 T, 2 A, 0.1 m → 0.1 N" }],
    steps: [
      { t: "card", title: "Three numbers, one arrow", html: `<p>A <b>vector</b> (x, y, z) says how far to go along each of three directions at right angles. Add vectors part by part: walk one, then the other. Multiply by a number to stretch one.</p><p>Its size is Pythagoras twice over: √(x² + y² + z²).</p>`,
        q: plain("What's the size of (1, 2, 2)?", 3, "", "√(1 + 4 + 4) = <b>3</b>.", { tol: 0.001 }) },
      { t: "card", title: "Gravity is a vector you can measure", html: `<p>A motion sensor has three tiny weights on springs, one for each direction. Lying still and flat, it reads (0, 0, 1) g. Tip it, and the same 1 g is shared between the three. The size stays 1 while the direction turns.</p>`,
        how: "If the size isn't close to 1 g, the sensor is being shaken, and you can't trust it for tilt.",
        q: plain("A sensor at rest reads x = 0.6 g and y = 0. What's z?", 0.8, "g", "The size must be 1: √(1 − 0.36) = <b>0.8</b>.") },
      { t: "card", title: "The dot product: how much do they agree?", html: `<p>Multiply matching parts and add: <b>a · b = x₁x₂ + y₁y₂ + z₁z₂</b>. You get one number, equal to |a||b| cos θ.</p><ul><li>Same direction: as big as it can be</li><li>At right angles: 0</li><li>Opposite: negative</li></ul><p>Work done is a dot product: only the part of the force along the movement counts.</p>`,
        q: plain("(1, 2, 3) · (4, 0, 2) = ?", 10, "", "4 + 0 + 6 = <b>10</b>.", { tol: 0.001 }) },
      { t: "worked", title: "Worked example: tilt from two readings", lines: [
        ["At rest the sensor read s = (0, 0, 1). Now it reads g = (0.5, 0, 0.87).", meas], ["s · g = 0 + 0 + 0.87 = 0.87", sum], ["|s| = 1 and |g| = √(0.25 + 0.757) = 1.003", sum], ["cos θ = 0.87 ÷ 1.003 = 0.867", sum], ["θ = cos⁻¹(0.867) = <b>29.9°</b>", sum], ["It works whichever way the sensor is mounted. That's why we use vectors and not three separate angles.", sum]] },
      { t: "build", title: "Build it: cos θ from the dot product", spec: { target: "c", unit: "", vars: { dot: { v: 10, u: "" }, A: { v: 5, u: "" }, B: { v: 4, u: "" } }, solution: "dot ÷ (A × B)", placeholder: "dot / (A * B)", why: "0.5, so the angle is 60°. A and B are the two sizes. In code, keep the result between −1 and 1 first: rounding can push it to 1.0001, and acos then gives “not a number”." } },
      { t: "card", title: "The cross product: which way does it turn?", html: `<p><b>a × b</b> gives a new <b>vector</b> at right angles to both, with size |a||b| sin θ. Point your right hand's fingers along a, curl them towards b, and your thumb shows the direction. Swap the order and it flips.</p><p>(x, y, z) parts: (a<sub>y</sub>b<sub>z</sub> − a<sub>z</sub>b<sub>y</sub>, a<sub>z</sub>b<sub>x</sub> − a<sub>x</sub>b<sub>z</sub>, a<sub>x</sub>b<sub>y</sub> − a<sub>y</sub>b<sub>x</sub>).</p>`,
        q: plain("(2, 0, 0) × (0, 3, 0). What's the z part?", 6, "", "a<sub>x</sub>b<sub>y</sub> − a<sub>y</sub>b<sub>x</sub> = 2 × 3 − 0 = <b>6</b>.", { tol: 0.001 }) },
      { t: "card", title: "Why motors turn", html: `<p>A wire carrying current in a magnetic field feels a force <b>F = L I × B</b>: at right angles to both the wire and the field. If they're at right angles to each other, its size is simply B × I × L.</p><p>Wrap the wire round a rotor and one side is pushed up while the other is pushed down. It turns.</p>`,
        q: calc("5 cm of wire carries 3 A at right angles to a 0.4 T field. What's the force?", 0.06, "N", "0.4 × 3 × 0.05 = <b>60 mN</b>, about the weight of 6 g.") },
      { t: "card", title: "Lines and planes", html: `<p>A line is a point plus any amount of a direction: <b>r = p + t d</b>. A plane is every point at right angles to one arrow n, its <b>normal</b>: n · r = a constant.</p><p>Robot arms, 3D printers and smart glasses do this all day: where does this line of sight hit that surface?</p>`,
        q: plain("Start at (0, 0, 10) and go along (1, 0, −2). At what t do you reach the floor, z = 0?", 5, "", "10 − 2t = 0, so t = <b>5</b>. You land at (5, 0, 0).", { tol: 0.001 }) },
      { t: "card", title: "Fault finding: the jumpy angle", html: `<p>Your tilt meter is right when it's still, but reads 25° when you carry it level across the room.</p>`,
        q: choice("Why?", ["The code mixes up x and y", "The sensor feels your movement as well as gravity, and can't tell them apart", "The I²C wires are too long"], 1, "Speeding up sideways at half a g adds a sideways part, just as tilting would. Average it, ignore readings whose size isn't near 1 g, or add a gyroscope.") },
      lab("deg-m15", "tilt meter", `<p>Read gravity as a vector, and use a dot product to get the tilt from any starting position.</p>`),
      { t: "measure", id: "t", ask: "With x at 0.5 g and z at 0.87 g (y at 0), what tilt did it show?", unit: "°", min: 20, max: 40 },
      { t: "compare", label: "tilt", pred: () => deg(Math.atan2(0.5, 0.87)), meas: (v) => v.t, unit: "°", explain: "sin 30° = 0.5 and cos 30° = 0.866, so this is a 30° tilt." },
      practice],
    gens: [
      () => { const v = M.pick([[2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9], [1, 2, 2, 3], [6, 6, 7, 11]]); return plain(`Size of (${v[0]}, ${v[1]}, ${v[2]})?`, v[3], "", `√(${v[0] ** 2} + ${v[1] ** 2} + ${v[2] ** 2}) = <b>${v[3]}</b>.`); },
      () => { const a = [M.int(1, 5), M.int(1, 5), M.int(1, 5)], b = [M.int(1, 5), M.int(0, 5), M.int(0, 5)], d = a.reduce((t, x, i) => t + x * b[i], 0); return plain(`(${a.join(", ")}) · (${b.join(", ")}) = ?`, d, "", `${a.map((x, i) => x * b[i]).join(" + ")} = <b>${d}</b>.`, { tol: 0.001 }); },
      () => { const t = M.pick([10, 20, 30, 45, 60]); return plain(`A sensor at rest reads x = ${r3(Math.sin(t * PI / 180))} g and z = ${r3(Math.cos(t * PI / 180))} g. Tilt from level?`, t, "°", `tan⁻¹(x ÷ z) = <b>${t}°</b>.`); },
      () => { const a = M.int(2, 9), b = M.int(2, 9), t = M.pick([30, 60, 90]); return plain(`Two vectors of size ${a} and ${b} are ${t}° apart. Size of their cross product?`, a * b * Math.sin(t * PI / 180), "", `${a} × ${b} × sin ${t}° = <b>${r3(a * b * Math.sin(t * PI / 180))}</b>.`); },
      () => { const b = M.pick([0.1, 0.3, 0.5, 1]), i = M.pick([0.5, 2, 5]), l = M.pick([0.02, 0.05, 0.1]); return calc(`${l * 100} cm of wire carries ${i} A at right angles to ${b} T. Force?`, b * i * l, "N", `${b} × ${i} × ${l} = <b>${eng(b * i * l, "N")}</b>.`); },
      () => { const d = M.int(2, 9), a = M.int(2, 5), b = M.int(2, 5); return plain(`a · b = ${d / 10 * a * b} with |a| = ${a} and |b| = ${b}. The angle between them?`, deg(Math.acos(d / 10)), "°", `cos⁻¹(${d / 10}) = <b>${r3(deg(Math.acos(d / 10)))}°</b>.`); }
    ] });

  // ---------- Unit 7 ----------
  const det = (a, b, c, d) => a * d - b * c;
  G.add("ma2", 7, {
    icon: "🔢", summary: "Solve many equations as one. It's how SPICE works, how 3D graphics turn, and how systems find their natural behaviour.",
    formulas: [
      { f: "Row × column, then add", says: "Multiplying matrices.", ex: "(1 2) on (3, 4) → 3 + 8 = 11" },
      { f: "det = ad − bc", says: "For (a b / c d). Zero means no single answer.", ex: "(3 1 / 2 4) → 10" },
      { f: "G × V = I", says: "Every node equation of a circuit at once.", ex: "Diagonal: all conductance at that node" },
      { f: "A v = λ v · det(A − λI) = 0", says: "Eigenvalues: directions that only stretch.", ex: "(2 0 / 0 5) → 2 and 5" }],
    steps: [
      { t: "card", title: "A grid of numbers that does something", html: `<p>Three node equations with three unknowns are mostly brackets and names. Strip them away and keep the numbers in a grid: a <b>matrix</b>. Then the whole set is one line: <b>A x = b</b>.</p><p>To multiply a matrix by a vector, take each <b>row</b>, multiply it by the column part by part, and add.</p>`,
        q: plain("The rows are (2, 1) and (0, 3). Multiply by the column (4, 5). What's the top number?", 13, "", "2 × 4 + 1 × 5 = <b>13</b>. (The bottom one is 15.)", { tol: 0.001 }) },
      { t: "card", title: "Matrices are actions", html: `<p>A matrix takes an arrow and gives another: it can stretch, turn or flip it. (0 −1 / 1 0) turns everything by 90°, just as j does. Multiplying two matrices means “do one, then the other”.</p><p><b>The order matters</b>: put on socks, then shoes. AB is usually not BA.</p>`,
        q: choice("What does the matrix (1 0 / 0 1) do?", ["Doubles everything", "Nothing: it's the identity", "Turns by 90°"], 1, "It's the 1 of matrices, and it's written I.") },
      { t: "card", title: "The determinant", html: `<p>For (a b / c d), the <b>determinant</b> is ad − bc. It's how much the matrix scales areas. If it's <b>0</b>, everything is squashed onto a line, and you can't undo that. The equations then have no answer, or endlessly many.</p>`,
        q: plain("Determinant of (5 2 / 3 4)?", 14, "", "5 × 4 − 2 × 3 = <b>14</b>.", { tol: 0.001 }) },
      { t: "worked", title: "Worked example: Gaussian elimination", lines: [
        ["3x + y = 11 and x + 2y = 7.", ""], ["Get rid of x in the second row: subtract ⅓ of the first", sum], ["1 − 1 = 0, 2 − ⅓ = 1.667, 7 − 3.667 = 3.333", sum], ["So 1.667y = 3.333, and y = <b>2</b>", sum], ["Go back up: 3x + 2 = 11, so x = <b>3</b>", sum], ["That's the whole method. For 50 unknowns you do it 50 times over, and that's what a computer is for.", sum]] },
      { t: "ask", q: plain("4x + 2y = 14 and x + 3y = 11. What's y?", 3, "", "Subtract ¼ of the first row: 2.5y = 7.5, so y = <b>3</b>. (x = 2.)", { tol: 0.001 }) },
      { t: "card", title: "Circuits straight into a matrix", html: `<p>Write G × V = I for the unknown nodes, without any algebra:</p><ul><li><b>On the diagonal:</b> add up 1 ÷ R for every resistor touching that node.</li><li><b>Off the diagonal:</b> minus 1 ÷ R for a resistor between those two nodes.</li><li><b>On the right:</b> the current fed in by sources. For a battery E through R, that's E ÷ R.</li></ul>`,
        how: "Check: the matrix is a mirror image about its diagonal, and each diagonal number is at least as big as the rest of its row added up.",
        q: plain("A node has 1 kΩ to the battery, 1 kΩ to ground and 1 kΩ to the next node. What's its diagonal number, in millisiemens?", 3, "mS", "Three resistors of 1 mS each: <b>3 mS</b>.", { tol: 0.001 }) },
      { t: "build", title: "Build it: Cramer's rule for one unknown", spec: { target: "V1", unit: "", vars: { a: { v: 3, u: "" }, b: { v: 1, u: "" }, c: { v: 1, u: "" }, d: { v: 2, u: "" }, p: { v: 11, u: "" }, q: { v: 7, u: "" } }, solution: "(p × d − b × q) ÷ (a × d − b × c)", placeholder: "(p*d - b*q) / (a*d - b*c)", why: "3, the same as before. The equations are a x + b y = p and c x + d y = q. The bottom is the determinant, so you can see why 0 is trouble." } },
      { t: "card", title: "Eigenvalues: what a system does by itself", html: `<p>Most arrows change direction when a matrix acts on them. A few only get longer or shorter: <b>A v = λ v</b>. Those are <b>eigenvectors</b>, and the stretch λ is the <b>eigenvalue</b>.</p><p>To find λ, solve det(A − λI) = 0. For (4 1 / 2 3): (4 − λ)(3 − λ) − 2 = 0, so λ = 5 or 2.</p><p>For a circuit with two capacitors, the eigenvalues are its two natural decay rates: the same numbers as the poles in Unit 4.</p>`,
        q: plain("(4 1 / 2 3) has eigenvalues 5 and 2. What do they multiply to?", 10, "", "<b>10</b>, which is the determinant, 4 × 3 − 1 × 2. They also add up to 7, the sum of the diagonal. A quick way to check.", { tol: 0.001 }) },
      { t: "card", title: "Fault finding: “matrix is singular”", html: `<p>LTspice refuses to run your circuit and says the matrix is singular.</p>`,
        q: choice("What's the likeliest cause?", ["The circuit is too big", "A node that nothing connects to ground, so its voltage could be anything", "The resistors are too small"], 1, "Determinant zero means no single answer. Look for a part with a loose end, a missing ground, or a capacitor that blocks the only path.") },
      lab("deg-m16", "five unknowns at once", `<p>Fill in a 5 × 5 matrix by hand, let 40 lines of Python solve it, and check with LTspice and a real ladder of ten resistors.</p>`),
      { t: "measure", id: "v", ask: "What was the voltage at node b (9 V supply)?", unit: "V", min: 1.1, max: 1.6 },
      { t: "compare", label: "node b", pred: () => 1.3146, meas: (v) => v.v, unit: "V", explain: "1.31 V with exactly 9 V in. On real parts, scale it by your battery's true voltage ÷ 9." },
      practice],
    gens: [
      () => { const a = M.int(2, 9), b = M.int(1, 5), c = M.int(1, 5), d = M.int(6, 9); return plain(`Determinant of (${a} ${b} / ${c} ${d})?`, Math.abs(det(a, b, c, d)) || 1, "", `${a} × ${d} − ${b} × ${c} = <b>${det(a, b, c, d)}</b>.`, { tol: 0.001 }); },
      () => { const r = [M.int(1, 6), M.int(1, 6)], v = [M.int(1, 6), M.int(1, 6)]; return plain(`A row (${r.join(", ")}) times the column (${v.join(", ")})?`, r[0] * v[0] + r[1] * v[1], "", `${r[0] * v[0]} + ${r[1] * v[1]} = <b>${r[0] * v[0] + r[1] * v[1]}</b>.`, { tol: 0.001 }); },
      () => { const x = M.int(1, 6), y = M.int(1, 6), a = M.int(3, 6), b = M.int(1, 2), c = M.int(1, 2), d = M.int(3, 6), w = M.pick([0, 1]); return plain(`${a}x + ${b}y = ${a * x + b * y} and ${c}x + ${d}y = ${c * x + d * y}. What's ${w ? "y" : "x"}?`, w ? y : x, "", `x = ${x} and y = ${y}, so <b>${w ? y : x}</b>.`, { tol: 0.001 }); },
      () => { const g = [M.pick([1, 2, 4]), M.pick([1, 2, 5]), M.pick([1, 5, 10])], t = g.reduce((s, r) => s + 1 / r, 0); return plain(`A node touches resistors of ${g.join(" kΩ, ")} kΩ. Its diagonal number in G, in millisiemens?`, t, "mS", `${g.map((r) => r3(1 / r)).join(" + ")} = <b>${r3(t)} mS</b>.`); },
      () => { const p = M.int(1, 4), q = p + M.int(1, 5), a = q, b = M.pick([1, 2, 3]); return plain(`(${a} ${b} / 0 ${p}) has a zero in the corner, so its eigenvalues are on the diagonal. What's the bigger one?`, q, "", `det(A − λI) = (${a} − λ)(${p} − λ) = 0, so λ = ${p} or <b>${q}</b>.`, { tol: 0.001 }); },
      () => { const a = M.int(2, 6), b = M.int(1, 4), c = M.int(1, 4), d = M.int(2, 6); return plain(`What do the eigenvalues of (${a} ${b} / ${c} ${d}) add up to?`, a + d, "", `The sum of the diagonal: ${a} + ${d} = <b>${a + d}</b>.`, { tol: 0.001 }); }
    ] });
})();
