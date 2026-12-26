// Degree, Year 3: Digital Signal Processing (five units). Step format: see maths-data.js.
(function () {
  const { M, G, r3, eng, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table } = EB.DEGREE.kit;
  const db = (x) => 20 * Math.log10(x);

  // ---------- Unit 1 ----------
  G.add("dsp", 1, {
    icon: "🗺️", summary: "Write z⁻¹ for “one sample ago”, and a filter turns into a few points on a map that you can read with your finger.",
    formulas: [
      { f: "z⁻¹ = one sample later", says: "x[n − 3] becomes z⁻³ X.", ex: "" },
      { f: "H(z) = b(z) ÷ a(z)", says: "The output divided by the input. The zeros of b stop tones, the zeros of a are the poles.", ex: "" },
      { f: "angle = 360° × f ÷ fs", says: "Where a tone sits on the unit circle.", ex: "50 Hz at 1,000: 18°" },
      { f: "stable: every pole has |p| < 1", says: "Otherwise each echo is louder than the last.", ex: "0.99 rings, 1.01 explodes" }],
    steps: [
      card("A letter for “one sample ago”", `<p>A filter is a line of code: <b>y[n] = 0.9 y[n − 1] + x[n]</b>. Write z⁻¹ in front of anything that's one sample old: Y = 0.9 z⁻¹ Y + X.</p><p>Now it's just algebra: Y ÷ X = <b>1 ÷ (1 − 0.9 z⁻¹)</b>. That's the filter's system function, H(z).</p>`,
        choice("y[n] = x[n] + x[n − 2]. What's H(z)?", ["1 + z⁻²", "1 ÷ (1 + z⁻²)", "2 z⁻²"], 0, "Only the input is delayed, so there's nothing in the denominator.")),
      card("Tones live on a circle", `<p>A tone turns by the same angle from sample to sample. So it's a point on a circle with radius 1. At 0 Hz it stands still, on the right. Half the sampling rate turns by 180°, on the left.</p>`,
        plain("The sampling rate is 8,000. At how many degrees does 1,000 Hz sit?", 45, "°", "360 × 1,000 ÷ 8,000 = <b>45°</b>.")),
      card("Zeros stop, poles boost", `<p>Factor the top and the bottom of H(z). Where the top is 0, there's a <b>zero</b>: a tone at that point can't get through. Where the bottom is 0, there's a <b>pole</b>: tones near it get large.</p><p>Gain = distances to all zeros, multiplied, ÷ distances to all poles.</p>`,
        plain("A single pole sits at 0.9. How large is the gain at 0 Hz, at the point 1?", 10, "", "The distance is 0.1, so the gain is 1 ÷ 0.1 = <b>10</b>.")),
      card("Inside or outside?", `<p>A pole at p makes the filter answer with p, p², p³ … Below 1, that fades. Above 1, it grows without end, even if the input has long stopped.</p><p>A filter without poles (except at 0) is <b>always</b> stable. That's a good reason to like FIR filters.</p>`,
        choice("A pole pair has a radius of 0.999. What does the filter do after a knock?", ["It explodes", "It rings for a long time"], 1, "0.999 to the power of 1,000 is still 0.37.")),
      worked("a trap for mains hum", [
        ["1,000 samples a second. 50 Hz sits at 360 × 50 ÷ 1,000 = 18°", sum], ["Put a zero right there, on the circle, and its twin at −18°", mine], ["Alone, they'd also weaken everything nearby", ""], ["So put a pole at 0.95, right behind each zero", mine], ["Far away, both distances are equal and cancel: gain 1", sum], ["y[n] = x[n] − 1.902 x[n−1] + x[n−2] + 1.807 y[n−1] − 0.902 y[n−2]", meas]]),
      ask(plain("A zero pair at ±60° and 6,000 samples a second. Which tone do they stop, in Hz?", 1000, "Hz", "6,000 × 60 ÷ 360 = <b>1,000 Hz</b>.")),
      card("Fault finding: overflow at night", `<p>Your leaky average uses a = 1 by mistake. In the morning it reads 4 billion.</p>`,
        choice("Where's its pole?", ["At 0", "Exactly on the circle, at 1: it adds up everything and forgets nothing"], 1, "The smallest offset at the input adds up over hours.")),
      lab("deg-i1", "read a filter from a map", `<p>Draw five filters as maps, work out their response from distances, and find the one that blows up.</p>`),
      reading("t", "With both parts written: how much of 25 Hz gets through the hum trap?", "", 0.93, 0.96),
      compare("t", "hum trap at 25 Hz", 0.945, "", "The trap is narrow. Move the poles closer to the circle, and it gets narrower still."),
      practice],
    gens: [
      () => { const s = M.pick([1000, 8000, 48000]), d = M.pick([18, 30, 45, 60, 90, 120]); return plain(`At ${s.toLocaleString("en-GB")} samples a second, a zero sits at ${d}°. Which tone does it stop, in Hz?`, s * d / 360, "Hz", `${s} × ${d} ÷ 360 = <b>${r3(s * d / 360)} Hz</b>.`); },
      () => { const p = M.pick([0.5, 0.8, 0.9, 0.95, 0.99]); return plain(`y[n] = ${p} y[n − 1] + x[n]. How large is its gain at 0 Hz?`, 1 / (1 - p), "", `1 ÷ (1 − ${p}) = <b>${r3(1 / (1 - p))}</b>.`); },
      () => { const p = M.pick([0.5, 0.8, 0.9, 0.95]); return plain(`y[n] = ${p} y[n − 1] + x[n]. How large is its gain at half the sampling rate, at the point −1?`, 1 / (1 + p), "", `1 ÷ (1 + ${p}) = <b>${r3(1 / (1 + p))}</b>.`); },
      () => { const p = M.pick([0.9, 0.95, 0.99]), n = M.pick([10, 20, 50]); return plain(`A pole at ${p}. Which part of a knock is left after ${n} samples, in %?`, 100 * p ** n, "%", `${p}<sup>${n}</sup> = <b>${r3(100 * p ** n)}%</b>.`); },
      () => oneOf([["Where does a filter have its poles if it only uses past <b>inputs</b>?", ["All at 0", "On the circle"], 0, "So it's always stable."], ["A pole pair at radius 1.02. Is the filter stable?", ["Yes", "No"], 1, "Outside the circle, each echo is louder."], ["Where on the circle is half the sampling rate?", ["On the right, at 1", "On the left, at −1"], 1, "The tone flips its sign with each sample."], ["What does a zero at the point 1 do?", ["It blocks steady values", "It blocks the highest tone"], 0, "0 Hz sits at 1."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("dsp", 2, {
    icon: "🎧", summary: "A list of numbers that slides along the signal. If it reads the same from both ends, every tone arrives equally late.",
    formulas: [
      { f: "y[n] = h₀x[n] + h₁x[n−1] + …", says: "FIR: only inputs, no feedback.", ex: "" },
      { f: "ideal low-pass: h(t) = sin(2π fc t) ÷ (π t)", says: "fc as a part of the sampling rate. Cut it off with a window.", ex: "h(0) = 2 fc" },
      { f: "delay = (taps − 1) ÷ 2", says: "In samples, the same for all tones, if it's symmetric.", ex: "61 taps: 30" },
      { f: "taps ≈ 3.3 × fs ÷ slope", says: "For a Hamming window. The slope is the width from “pass” to “stop”.", ex: "8,000 ÷ 440 × 3.3 = 60" }],
    steps: [
      card("A filter that only looks back at the input", `<p>An FIR filter multiplies the last few samples by fixed numbers, its <b>taps</b>, and adds them up. You wrote that as convolution last year.</p><p>It has no feedback. So it can't blow up, and after a knock it's silent once the knock has slid through.</p>`,
        calc("61 taps, at 8,000 samples a second. How many multiplications a second?", 488000, "", "61 × 8,000 = <b>488,000</b>.")),
      card("Why the delay matters", `<p>A wave is made of several tones. If the filter holds back some of them longer, their peaks no longer line up, and the <b>shape</b> changes. An ECG could then look ill, and a data bit could smear into the next.</p><p>If the taps are the <b>same from both ends</b>, every tone is late by the same time.</p>`,
        plain("A symmetric filter has 201 taps, at 48,000 samples a second. How late is the output, in ms?", 2.083, "ms", "100 ÷ 48,000 = <b>2.08 ms</b>.")),
      card("Where the numbers come from", `<p>Ask for the ideal low-pass: everything below f<sub>c</sub> passes, and nothing above. Turn that box back into time, and you get <b>sin(2π f<sub>c</sub> t) ÷ (π t)</b>: a wave that never ends.</p><p>You can't have endless taps. So you cut it off.</p>`,
        plain("f<sub>c</sub> is 1,000 Hz, at 8,000 samples a second. How large is the middle tap?", 0.25, "", "2 × 1,000 ÷ 8,000 = <b>0.25</b>.")),
      card("Fade it out", `<p>A hard cut leaks: only 30 dB of silence where you wanted none. A <b>window</b> fades both ends to nearly zero. With a Hamming window you get about 53 dB or better. The price is a slope that's about twice as wide.</p>`,
        choice("You need the steepest slope with a given number of taps. Noise doesn't matter. Which window?", ["None, just cut it off", "Hamming"], 0, "And if noise matters more than the slope, take the window.")),
      worked("how many taps?", [
        ["8,000 samples a second. Pass up to 800 Hz, stop from 1,200 Hz", mine], ["Slope: 400 Hz", sum], ["Taps ≈ 3.3 × 8,000 ÷ 400 = <b>66</b>. Take 67, an odd number", sum], ["Delay: 33 samples, or 4.1 ms", sum], ["Half the slope would need twice the taps", ""], ["At 48,000 samples a second, the same filter would need 400 taps. So lower the rate first (unit 5)", sum]]),
      ask(plain("You want a slope of 200 Hz at 16,000 samples a second. How many taps, about?", 264, "", "3.3 × 16,000 ÷ 200 = <b>264</b>.", { tol: 0.03 })),
      card("Fault finding: the singer is late", `<p>You clean a singer's voice with 4,001 taps at 48,000 samples a second, and play it back live. The singer can't stand it.</p>`,
        choice("Why?", ["The filter distorts", "They hear themselves 42 ms late"], 1, "2,000 ÷ 48,000. Above about 10 ms it's disturbing. Live, you need fewer taps or another kind of filter.")),
      lab("deg-i2", "a filter that keeps the shape", `<p>Design one from the formula, add the window, and prove that a wave keeps its shape to within 0.001.</p>`),
      reading("w", "With the Hamming window and 61 taps: the loudest thing above 1,500 Hz, in dB (without the minus)?", "dB", 54, 57),
      compare("w", "stop band", 55.2, "dB", "Without the window it was 30.4 dB."),
      practice],
    gens: [
      () => { const n = M.pick([21, 41, 61, 101, 201]), s = M.pick([8000, 16000, 44100, 48000]); return plain(`A symmetric filter with ${n} taps at ${s.toLocaleString("en-GB")} samples a second. How late is its output, in ms?`, (n - 1) / 2 / s * 1e3, "ms", `${(n - 1) / 2} ÷ ${s} = <b>${r3((n - 1) / 2 / s * 1e3)} ms</b>.`); },
      () => { const s = M.pick([8000, 16000, 48000]), w = M.pick([100, 200, 400, 1000]); return plain(`${s.toLocaleString("en-GB")} samples a second, a slope of ${w} Hz, a Hamming window. About how many taps?`, 3.3 * s / w, "", `3.3 × ${s} ÷ ${w} = <b>${r3(3.3 * s / w)}</b>.`, { tol: 0.03 }); },
      () => { const a = M.pick([[0.25, 0.5, 0.25], [0.5, 0, 0.5], [0.2, 0.6, 0.2]]), x = [M.int(1, 9), M.int(1, 9), M.int(1, 9)]; const v = a[0] * x[2] + a[1] * x[1] + a[2] * x[0]; return plain(`Taps: ${a.join(", ")}. The last three samples were ${x.join(", ")}. What's the output now?`, v, "", `${a[0]} × ${x[2]} + ${a[1]} × ${x[1]} + ${a[2]} × ${x[0]} = <b>${r3(v)}</b>.`); },
      () => { const f = M.pick([500, 1000, 2000]), s = M.pick([8000, 16000, 48000]); return plain(`An ideal low-pass at ${f} Hz, with ${s.toLocaleString("en-GB")} samples a second. How large is its middle tap?`, 2 * f / s, "", `2 × ${f} ÷ ${s} = <b>${r3(2 * f / s)}</b>.`); },
      () => oneOf([["When does an FIR filter have the same delay for every tone?", ["When its taps read the same from both ends", "When it has many taps"], 0, "That's called linear phase."], ["What does a window cost?", ["A wider slope", "More multiplications"], 0, "The number of taps stays the same."], ["What must the taps of a low-pass add up to, for a gain of 1 at 0 Hz?", ["0", "1"], 1, "A steady input meets every tap once."], ["Can an FIR filter become unstable?", ["Yes, if its taps are large", "Never"], 1, "It has no feedback."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("dsp", 3, {
    icon: "🎚️", summary: "With feedback, five numbers do the work of hundreds. But they must be exact, or the filter howls.",
    formulas: [
      { f: "y = b₀x + s₁,  s₁ = b₁x − a₁y + s₂,  s₂ = b₂x − a₂y", says: "A biquad: two poles, two zeros, two memories.", ex: "" },
      { f: "ωd = 2 atan(ωa T ÷ 2)", says: "The bilinear rule squeezes high frequencies together. Correct for it beforehand.", ex: "" },
      { f: "dB add up in a chain", says: "The gains multiply.", ex: "+12 dB − 3 dB = +9 dB" }],
    steps: [
      card("Feedback saves work", `<p>An IIR filter uses its own old <b>outputs</b>. So each sample goes on echoing, and a few numbers reach as far as hundreds of taps.</p><p>The price: tones are delayed by different amounts, and it can become unstable.</p>`,
        choice("A hum trap for a small chip, 5 multiplications a sample at most. Which kind?", ["FIR", "IIR"], 1, "An FIR trap that narrow would need hundreds of taps.")),
      card("Borrow from the analogue world", `<p>For a hundred years, people have collected good analogue filters: Butterworth, Chebyshev and so on. Replace each <b>s</b> by <b>(2 ÷ T) × (z − 1) ÷ (z + 1)</b>, and you have a digital one.</p><p>That's the <b>bilinear</b> rule. It keeps a stable filter stable.</p>`,
        choice("What does the bilinear rule do near half the sampling rate?", ["It squeezes the frequencies together", "Nothing"], 0, "All of the analogue world, up to infinity, has to fit below fs ÷ 2.")),
      card("Always in pairs", `<p>Large filters are built from <b>biquads</b> in a chain, each with two poles and two zeros. A single block with ten poles would be far too sensitive: a tiny rounding moves all ten.</p>`,
        plain("A filter of the 8th order. How many biquads?", 4, "", "8 ÷ 2 = <b>4</b>.")),
      card("A bass knob", `<p>A <b>shelf</b> lifts everything below a frequency and leaves the rest alone. In the middle, at the frequency that you chose, it has done half of its work <b>in dB</b>.</p>`,
        plain("The bass is set to +12 dB. By which factor does a deep tone grow?", 3.98, "", "10<sup>12/20</sup> = <b>4</b>. So turn the whole signal down first, or its tops will be cut off.")),
      worked("one step by hand", [
        ["b = 0.5, 0.5, 0 and a₁ = −0.8, a₂ = 0. All memories are 0", mine], ["x = 1: y = 0.5 × 1 + 0 = <b>0.5</b>", sum], ["s₁ = 0.5 × 1 + 0.8 × 0.5 = 0.9", sum], ["Then x = 0: y = 0 + 0.9 = <b>0.9</b>", sum], ["s₁ = 0 + 0.8 × 0.9 = 0.72, and so on", sum], ["From here each output is 0.8 times the last. That's the pole", ""]]),
      ask(plain("Go on: what's the output for the next x = 0?", 0.72, "", "y = s₁ = <b>0.72</b>.")),
      card("Rounding moves the poles", `<p>Low corner frequencies need poles very close to 1. For a 40 Hz shelf at 44,100 samples a second they sit at 0.997. With 14 bits behind the point, rounding pushes one exactly <b>onto</b> the circle.</p>`,
        choice("Which one helps?", ["Fewer samples a second for the bass", "More samples a second"], 0, "At a tenth of the rate, the same filter's poles sit at 0.97, far from the edge. Or use more bits, or floats.")),
      card("Fault finding: it whispers in silence", `<p>Your fixed-point filter gets zeros, but a tiny tone keeps going at its output, for ever.</p>`,
        choice("What is it?", ["A limit cycle: rounding feeds the loop again and again", "Radio noise"], 0, "The rounded value never quite gets to zero. More bits, or cutting off towards zero, stop it.")),
      lab("deg-i3", "bass and treble", `<p>Write the three lines of a biquad, measure your tone knobs with real tones, and then ruin them by rounding.</p>`),
      reading("b", "With +12 dB at 200 Hz: how many dB at 250 Hz?", "dB", 3.5, 4.1),
      compare("b", "bass shelf at 250 Hz", 3.8, "dB", "At 200 Hz it would be +6."),
      practice],
    gens: [
      () => { const d = M.pick([3, 6, 9, 12, 20]); return plain(`An equaliser band is set to +${d} dB. By which factor does the wave grow?`, 10 ** (d / 20), "", `10<sup>${d}/20</sup> = <b>${r3(10 ** (d / 20))}</b>.`); },
      () => { const a = M.pick([3, 6, 9, 12]), b = M.pick([-2, 1, 2, 4]); return plain(`Two filters in a chain have ${a} dB and ${b} dB at 100 Hz. How many dB together?`, a + b, "dB", `${a} ${b < 0 ? "−" : "+"} ${Math.abs(b)} = <b>${a + b} dB</b>.`); },
      () => { const p = M.pick([0.5, 0.8, 0.9]), b = M.pick([1, 2, 4]); return plain(`y[n] = ${b} x[n] + ${p} y[n − 1]. The input is 1 and then only 0. What's the third output?`, b * p * p, "", `${b}, ${r3(b * p)}, <b>${r3(b * p * p)}</b>.`); },
      () => { const n = M.pick([4, 6, 8, 10, 12]); return whole(`A filter of the order ${n}. How many biquads in a chain?`, n / 2, `Two poles each: <b>${n / 2}</b>.`); },
      () => { const b = M.pick([8, 10, 12, 14]); return plain(`A coefficient has ${b} bits behind the point. How large is one step, in thousandths?`, 1000 / 2 ** b, "", `1 ÷ 2<sup>${b}</sup> = <b>${r3(1000 / 2 ** b)}</b> thousandths.`); },
      () => oneOf([["What's the great advantage of an IIR filter?", ["A steep filter with little work", "The same delay for all tones"], 0, "The delay is the FIR's strength."], ["An ECG must keep its shape. Which filter?", ["FIR, symmetric", "IIR, steep"], 0, "Or an IIR run forwards and backwards over a recording."], ["Why a chain of biquads, and not one large block?", ["Rounding then only moves two poles at a time", "It needs fewer multiplications"], 0, "The work is about the same."]])
    ] });

  // ---------- Unit 4 ----------
  G.add("dsp", 4, {
    icon: "🎸", summary: "Split the work in half, again and again, and a DFT gets 64 times faster. Then use the phase to hear between the bars.",
    formulas: [
      { f: "bar spacing = fs ÷ N", says: "Only a longer look separates closer tones.", ex: "2,000 ÷ 256 = 7.8 Hz" },
      { f: "DFT: N²  →  FFT: ½ N log₂ N", says: "Multiplications.", ex: "256: 65,536 → 1,024" },
      { f: "f = k fs ÷ N + Δφ fs ÷ (2π × hop)", says: "Two looks, and what the phase has turned too much.", ex: "" },
      { f: "cents = 1200 × log₂(f ÷ f₀)", says: "100 cents are one semitone.", ex: "111 Hz against 110: +15.7" }],
    steps: [
      card("Too slow", `<p>The DFT compares your signal with N tones, over N samples: <b>N²</b> multiplications. For 1,024 samples, that's a million. An Uno would need several seconds.</p>`,
        whole("A DFT with 512 points: how many multiplications?", 262144, "512² = <b>262,144</b>.")),
      card("Half and half", `<p>Take the even samples and the odd ones, and work out a half-size DFT for each. Each of them costs a quarter, so together <b>half</b>. One turn of the odd half joins them.</p><p>And then you split the halves again, until single samples are left.</p>`,
        whole("An FFT with 512 points: ½ × 512 × 9 multiplications. How many?", 2304, "<b>2,304</b>. That's 114 times fewer.")),
      card("The bars are too far apart", `<p>The FFT gives a bar for each multiple of f<sub>s</sub> ÷ N. For 1 Hz between the bars, you'd have to listen for a whole second. Nobody waits a second for a tuner.</p>`,
        plain("44,100 samples a second and 4,096 points. How far apart are the bars, in Hz?", 10.77, "Hz", "44,100 ÷ 4,096 = <b>10.8 Hz</b>.")),
      card("Look twice", `<p>Do the FFT, wait 64 samples, and do it again. A tone exactly on bar k has turned by a known angle in between. If it has turned <b>a bit more</b>, its frequency is a bit higher.</p><p>That's how you find a tone to a hundredth of a bar. It's called a phase vocoder.</p>`,
        plain("fs = 2,000, hop = 64. The phase has turned 0.5 rad too much. By how many Hz is the tone above the bar?", 2.49, "Hz", "0.5 × 2,000 ÷ (2π × 64) = <b>2.5 Hz</b>.")),
      worked("is the A string in tune?", [
        ["Bars every 7.81 Hz. The loudest is number 14: 109.4 Hz", meas], ["In 64 samples, bar 14 turns by 14 × 64 ÷ 256 = 3.5 rounds", sum], ["The measured phase has turned 0.325 rad further than that", meas], ["0.325 × 2,000 ÷ (2π × 64) = 1.6 Hz", sum], ["109.4 + 1.6 = <b>111.0 Hz</b>", sum], ["1200 × log₂(111 ÷ 110) = <b>+16 cents</b>. Loosen the string", sum]]),
      ask(plain("You measure 442 Hz in place of 440. How many cents is that?", 7.85, "", "1200 × log₂(442 ÷ 440) = <b>7.9 cents</b>.")),
      card("Leaks and windows", `<p>A tone between two bars leaks into all the others, because the piece you cut out doesn't end where it began. A <b>Hann window</b> fades both ends to 0. The peak gets twice as wide, but the leak is gone.</p>`,
        choice("You look for a quiet tone right beside a loud one. What do you need?", ["A longer piece", "A window with less leak", "Both"], 2, "The length separates them, and the window keeps the loud one from covering the quiet one.")),
      card("Fault finding: an octave too high", `<p>Your tuner calls the low E string “E3” in place of E2.</p>`,
        choice("Why?", ["The overtone is louder than the note itself", "The sampling rate is wrong"], 0, "Small microphones hardly hear 82 Hz. Look whether there's also a peak at half the frequency.")),
      lab("deg-i4", "a tuner for six strings", `<p>Write the FFT in six lines, add the phase, and run it as a real tuner on an Uno.</p>`),
      reading("c", "With both parts written: by how many cents is A2 off, “by the bin” (without the minus)?", "", 9, 11),
      compare("c", "error by the bin", 10, "", "With the phase it's +7.0, which is right to a tenth of a cent."),
      practice],
    gens: [
      () => { const s = M.pick([2000, 8000, 16000, 48000]), n = M.pick([256, 512, 1024, 4096]); return plain(`${s.toLocaleString("en-GB")} samples a second and ${n} points. How far apart are the bars, in Hz?`, s / n, "Hz", `${s} ÷ ${n} = <b>${r3(s / n)} Hz</b>.`); },
      () => { const k = M.pick([4, 5, 6, 7, 8, 9, 10]), n = 2 ** k; return whole(`An FFT with ${n} points: ½ N log₂ N multiplications. How many?`, n * k / 2, `½ × ${n} × ${k} = <b>${n * k / 2}</b>.`); },
      () => { const f = M.pick([110, 220, 440]), d = M.pick([1, 2, 3, 5]); const c = 1200 * Math.log2((f + d) / f); return plain(`A string should have ${f} Hz and has ${f + d}. How many cents too high is that?`, c, "", `1200 × log₂(${f + d} ÷ ${f}) = <b>${r3(c)}</b>.`, { tol: 0.03 }); },
      () => { const s = M.pick([2000, 8000]), h = M.pick([64, 128]), p = M.pick([0.2, 0.4, 0.8, 1.2]); const v = p * s / (2 * PI * h); return plain(`fs = ${s}, hop = ${h}. The phase has turned ${p} rad too much. How far above the bar is the tone, in Hz?`, v, "Hz", `${p} × ${s} ÷ (2π × ${h}) = <b>${r3(v)} Hz</b>.`); },
      () => oneOf([["Two tones are 3 Hz apart. How long must you listen to see two peaks?", ["At least about 1/3 s", "1/30 s is enough"], 0, "Bar spacing is 1 ÷ time."], ["What does zero-padding do?", ["It draws the same curve with more points", "It separates tones that are close together"], 0, "Only more real samples separate them."], ["Why does the FFT want N = 256, 512, 1,024 …?", ["So that it can halve again and again", "Because of the memory chips"], 0, "8 halvings make 256 into 1."]])
    ] });

  // ---------- Unit 5 ----------
  G.add("dsp", 5, {
    icon: "⏬", summary: "Fewer samples where you don't need them, more where you do. Always filter first, and never work out what you throw away.",
    formulas: [
      { f: "down by M: filter below fs ÷ (2M), then keep one in M", says: "Otherwise higher tones fold down.", ex: "16,000 ÷ 4: filter at 2,000" },
      { f: "up by L: L − 1 zeros, then filter, times L", says: "The filter draws the line through the points.", ex: "" },
      { f: "polyphase: work ÷ M", says: "Work out only the samples you keep.", ex: "48 → 12 a sample" }],
    steps: [
      card("Why change the rate?", `<p>A quarter of the rate means a quarter of the memory, and a quarter of the work for all that follows. The echo of a guitar has few high tones anyway, so nobody misses them.</p>`,
        plain("A sample is one byte. How many bytes does a quarter-second echo need, at 15,625 samples a second and a quarter of that?", 977, "", "15,625 ÷ 4 × 0.25 = <b>977</b>. It fits into an Uno.")),
      card("Just dropping is wrong", `<p>Keep one sample in four, and the rate is 4,000. Everything above 2,000 Hz <b>folds</b> down. A cymbal at 5,000 Hz becomes a tone of 1,000 Hz that was never played.</p><p>So: low-pass <b>first</b>, then drop.</p>`,
        plain("From 16,000 down to 4,000 samples a second, without a filter. Where does a tone of 3,400 Hz end up, in Hz?", 600, "Hz", "4,000 − 3,400 = <b>600 Hz</b>.")),
      card("Don't work for the bin", `<p>If you keep only one output in four, why work out the other three? An FIR filter has no feedback, so you can simply skip them. That's a <b>polyphase</b> filter, and it's four times cheaper.</p>`,
        plain("A filter with 48 taps, keeping one in 6. How many multiplications for each sample that comes in?", 8, "", "48 ÷ 6 = <b>8</b>.")),
      card("Back up", `<p>Put zeros between the samples: three for each real one. That gives the right rate, but also copies of the sound at high frequencies. The same low-pass takes them away, and you multiply by 4, since three quarters of the samples were empty.</p>`,
        choice("Why not just repeat each sample four times?", ["That's a rough filter: it leaves a harsh copy of the sound at high frequencies", "It costs more memory"], 0, "It's what you hear with the sound 2 in the lab.")),
      worked("from CD to DVD", [
        ["44,100 to 48,000 samples a second", mine], ["48,000 ÷ 44,100 = 160 ÷ 147", sum], ["So up by 160, filter, and down by 147", ""], ["In between, that would be 7 million samples a second", sum], ["With polyphase you work out only those that you keep: about 32 multiplications for each output", sum], ["Your phone does that each time it plays a 44,100 file", ""]]),
      ask(plain("You go from 8,000 to 12,000 samples a second. Up by 3, and down by how much?", 2, "", "12 ÷ 8 = 3 ÷ <b>2</b>.")),
      card("Fast converters do it too", `<p>A sigma-delta ADC looks 6 million times a second with <b>one bit</b>, and then filters and drops down to 48,000 samples with 24 bits. So a simple RC in front is enough, and the steep filter is digital.</p>`,
        plain("6.144 MHz down to 48 kHz. By which factor?", 128, "", "6,144 ÷ 48 = <b>128</b>. That's called the oversampling ratio.")),
      card("Fault finding: a tone in the log", `<p>You log vibration at 1,000 samples a second and keep one in ten to save space. The log shows a slow 2 Hz wobble. The motor runs at 98 Hz.</p>`,
        choice("Is the wobble real?", ["Yes, the table sways", "No: 98 Hz folds to 2 Hz at 100 samples a second"], 1, "100 − 98 = 2. Average ten samples before you keep one.")),
      lab("deg-i5", "an echo in two kilobytes", `<p>Go down and up again in Python, then play a plucked string with an echo on an Uno, with and without the filters.</p>`),
      reading("s", "On the page: how many µs of the 64 does one sample take at most?", "", 50, 56),
      compare("s", "busiest sample, in µs", 53, "", "83% of the time is used. For more taps, you'd need a faster chip."),
      practice],
    gens: [
      () => { const s = M.pick([8000, 16000, 48000]), m = M.pick([2, 4, 8]); return plain(`You go from ${s.toLocaleString("en-GB")} samples a second to a ${{ 2: "half", 4: "quarter", 8: "eighth" }[m]}. Above which frequency must you filter first, in Hz?`, s / m / 2, "Hz", `${s / m} ÷ 2 = <b>${s / m / 2} Hz</b>.`); },
      () => { const n = M.pick([4000, 8000]), f = n / 2 + M.pick([200, 500, 900, 1400]); return plain(`The new rate is ${n} samples a second, and nobody filtered. Where does a tone of ${f} Hz end up, in Hz?`, n - f, "Hz", `${n} − ${f} = <b>${n - f} Hz</b>.`); },
      () => { const t = M.pick([24, 48, 96, 120]), m = M.pick([2, 3, 4, 8]); return plain(`${t} taps, and you keep one sample in ${m}. How many multiplications for each input sample, if you skip the rest?`, t / m, "", `${t} ÷ ${m} = <b>${r3(t / m)}</b>.`); },
      () => { const [a, b, l, m] = M.pick([[8000, 12000, 3, 2], [32000, 48000, 3, 2], [48000, 32000, 2, 3], [16000, 24000, 3, 2], [10000, 8000, 4, 5], [44100, 48000, 160, 147]]); return whole(`From ${a} to ${b} samples a second. Up by ${l}, and down by how much?`, m, `${b} ÷ ${a} = ${l} ÷ <b>${m}</b>.`); },
      () => oneOf([["What comes first when you lower the rate?", ["The filter", "The dropping"], 0, "Afterwards you can't tell the folded tones from the real ones."], ["And when you raise it?", ["The zeros, then the filter", "The filter, then the zeros"], 0, "The filter must remove the copies that the zeros make."], ["Why do audio ADCs sample at some MHz inside?", ["The analogue filter in front can be simple", "To hear ultrasound"], 0, "The steep filter is digital, and exact."]])
    ] });
})();
