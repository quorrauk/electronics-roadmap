// Degree extras, group 1: speech, digital filters, analogue signal processing, full-custom chips. Themes from Imperial's list, topics our own.
// Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table, hide } = EB.DEGREE.kit;

  // ===== Speech Processing =====
  G.add("spe", 1, {
    icon: "🗣️", summary: "A buzz and a tube: that's all a voice is. Make one from numbers, and it says “ah”.",
    formulas: [
      { f: "voice = buzz × mouth", says: "The cords make the pitch, the mouth makes the vowel.", ex: "" },
      { f: "tube: f = 340 ÷ (4 × length)", says: "First echo of a tube that's open at one end.", ex: "17 cm: 500 Hz" },
      { f: "pitch = rate ÷ shift", says: "The shift at which the sound fits to itself.", ex: "8000 ÷ 80 = 100 Hz" }],
    steps: [
      card("Two parts", `<p>Your vocal cords open and shut about 100 to 250 times a second. That's only a <b>buzz</b>. Throat and mouth are a tube with echoes at a few frequencies. They turn the buzz into “ah” or “ee”.</p><p>Say “ah”, then “ee”, on the same note.</p>`,
        choice("What did you change?", ["The cords", "The shape of the mouth"], 1, "Same buzz, another tube.")),
      card("The tube", `<p>A tube that's closed at one end (the cords) and open at the other echoes first when a quarter of a wave fits in. A grown-up's is about 17 cm long.</p>`,
        plain("Sound goes 340 m/s. Which frequency has a quarter wave of 17 cm, in Hz?", 500, "", "340 ÷ (4 × 0.17) = <b>500 Hz</b>. The next ones: 1,500 and 2,500.")),
      card("Formants", `<p>Tongue and lips bend the tube, and the echoes move. The strongest three are called <b>formants</b>. The first two are enough to name most vowels.</p>${table([["Vowel", "First", "Second"], ["ah (father)", "730 Hz", "1,090 Hz"], ["ee (see)", "270 Hz", "2,290 Hz"], ["oo (boot)", "300 Hz", "870 Hz"]])}`,
        choice("“ee” and “oo” have nearly the same first formant. What tells them apart?", ["The pitch", "The second formant"], 1, "2,290 against 870 Hz.")),
      card("Smaller heads", `<p>A child's tube is shorter, so all echoes are higher, by a third or so. And still we hear the same “ee”. The ear compares the echoes with <b>each other</b>, not with a table.</p>`,
        plain("A child's tube is 12 cm long. Where's the first echo, in Hz?", 708.3, "", "340 ÷ 0.48 = <b>708 Hz</b>.")),
      card("One echo in code", `<p>An echo is a <b>pole pair</b>: y = x + a·y₁ + b·y₂, with a = 2r·cos(2πf ÷ rate) and b = −r². The closer r is to 1, the longer it rings. You know it from your IIR filters.</p>`,
        choice("What happens with r = 1.01?", ["It gets louder without end", "It's a very clear vowel"], 0, "Outside the circle: unstable.")),
      card("Finding the pitch", `<p>Shift the sound against itself, multiply, add up. When the shift is exactly one turn of the cords, it fits again, and the sum is large. That's the <b>autocorrelation</b>.</p>`,
        plain("8,000 samples a second. It fits best at a shift of 50. What's the pitch, in Hz?", 160, "", "8000 ÷ 50 = <b>160 Hz</b>.")),
      card("Voice or hiss?", `<p>“sss” and “fff” have no pitch: there, air just hisses past the teeth. If nothing fits better than about 30%, call it <b>unvoiced</b>.</p>`,
        choice("Which of these is voiced?", ["“z” in zoo", "“s” in sue"], 0, "Same mouth. Put a finger on your throat: it hums at the z.")),
      worked("one echo of an “ah”", [
        ["f = 730 Hz, 80 Hz wide, at 8,000 samples a second", ""], ["r = e^(−π × 80 ÷ 8000) = 0.969", sum], ["angle = 2π × 730 ÷ 8000 = 0.573", sum], ["a = 2 × 0.969 × cos(0.573) = 1.628", sum], ["b = −0.969² = −0.939", sum]]),
      ask(plain("A voice of 220 Hz, 8,000 samples a second. After how many samples does it repeat?", 36.36, "", "8000 ÷ 220 = <b>36.4</b>. Since only whole shifts are tried, the answer will be a little off.")),
      card("Fault finding: an octave off", `<p>Your pitch finder now and then says 110 Hz instead of 220.</p>`,
        choice("What's happening?", ["Two turns fit as well as one", "The microphone is broken"], 0, "Take the <b>smallest</b> shift that fits nearly as well as the best.")),
      lab("deg-spe1", "a voice from nothing", `<p>Make four vowels from a buzz and three echoes, then find the pitch of a voice.</p>`),
      reading("p", "Which pitch does your program find for the child (really 260 Hz)?", "Hz", 255, 262),
      compare("p", "child's pitch", 258, "Hz", "Shifts are whole samples: 8000 ÷ 31 = 258. Between 30 and 31 it can't look."),
      practice],
    gens: [
      () => { const l = M.pick([10, 12, 14, 17, 18]); return plain(`A tube of ${l} cm, closed at one end. Sound: 340 m/s. Where's its first echo, in Hz?`, 34000 / 4 / l, "", `340 ÷ (4 × ${l / 100}) = <b>${r3(8500 / l)} Hz</b>.`); },
      () => { const s = M.pick([25, 32, 40, 64, 80, 100]), r = M.pick([8000, 16000]); return plain(`${r} samples a second. The sound fits to itself at a shift of ${s}. What's the pitch, in Hz?`, r / s, "", `${r} ÷ ${s} = <b>${r3(r / s)}</b>.`); },
      () => { const w = M.pick([50, 80, 100, 200]); return plain(`An echo ${w} Hz wide, at 8,000 samples a second. What's r = e^(−π × width ÷ rate)?`, Math.exp(-PI * w / 8000), "", `e^−${r3(PI * w / 8000)} = <b>${r3(Math.exp(-PI * w / 8000))}</b>.`, { tol: 0.003 }); },
      () => oneOf([["What makes “ah” into “ee”?", ["Other echoes in the mouth", "Another pitch"], 0, "Sing both on one note."], ["A telephone cuts below 300 Hz. Why do you still hear a man's pitch of 110 Hz?", ["The ear works it out from the spacing of the overtones", "It leaks through"], 0, "330, 440, 550 … differ by 110."], ["You breathe helium and your voice sounds high. What's changed?", ["The echoes", "The cords' speed"], 0, "Sound is faster in helium, so all formants go up. The pitch hardly changes."]])
    ] });

  G.add("spe", 2, {
    icon: "👂", summary: "How a word becomes a small picture, and how to compare two pictures that were spoken at different speeds.",
    formulas: [
      { f: "mel = 2595 × log₁₀(1 + f ÷ 700)", says: "Equal steps for the ear.", ex: "1000 Hz: 1000 mel" },
      { f: "D[i][j] = min(left, below, both) + distance", says: "Dynamic time warping: time may stretch.", ex: "" }],
    steps: [
      card("Slices of 20 ms", `<p>In 20 ms, a mouth hardly moves. So cut speech into <b>slices</b> of 20 to 30 ms and describe each one by itself. A word of half a second is 25 slices.</p>`,
        whole("At 16,000 samples a second, how many samples are 20 ms?", 320, "16,000 × 0.02 = <b>320</b>.")),
      card("Hear like an ear", `<p>You hear the step from 200 to 300 Hz clearly, from 5,000 to 5,100 not at all. The <b>mel scale</b> puts steps where the ear has them: fine at the bottom, coarse at the top.</p>`,
        plain("How many mel are 2,000 Hz?", 1521, "", "2595 × log₁₀(3.857) = <b>1,521</b>. Twice the Hz, but only half as much again.")),
      card("Few numbers", `<p>For each slice, take the loudness in 14 to 40 mel bands, as <b>logarithms</b>. Take away their mean, and it no longer matters how loud you speak. One more transform (a cosine one) gives the famous <b>MFCCs</b>, 13 numbers for a slice.</p>`,
        choice("Why logarithms?", ["The ear hears ratios, and volume becomes something you can subtract", "Numbers get larger"], 0, "Twice as loud is then +6 dB everywhere.")),
      card("Nobody speaks evenly", `<p>“Laaamp on” and “lamp ooon” are the same word. Slice 5 against slice 5 fails. So let time <b>stretch</b>: look for the cheapest path through a table of all slices against all slices. That's <b>dynamic time warping</b>.</p>`,
        choice("In the table, which steps are allowed?", ["Right, up, or both at once", "Any, also backwards"], 0, "Time never runs back.")),
      card("One cell", `<p>Each cell: the cheapest of its three neighbours that came before, plus how far these two slices are apart. Fill it row by row. The last cell is the answer.</p>`,
        plain("Neighbours: 7 (left), 5 (below), 6 (both). These two slices are 2 apart. What goes into the cell?", 7, "", "min(7, 5, 6) + 2 = <b>7</b>.")),
      card("“I don't know that word”", `<p>The nearest word is always <b>some</b> word, even for a cough. So set a limit: if even the best is too far away, say so.</p>`,
        choice("A coffin that opens at the word “rise”. Which mistake is worse on stage?", ["It opens at a cough", "You have to say it twice"], 0, "Then make the limit strict.")),
      worked("two short words", [
        ["A = 1, 5, 5. B = 1, 1, 5. One number for each slice", ""], ["Rigid: |1−1| + |5−1| + |5−5| = 4", sum], ["Stretched: 1 with 1 and 1, then 5 and 5 with 5", mine], ["Distance: 0", sum], ["It's the same word, spoken in another rhythm", ""]]),
      ask(whole("A word of 25 slices against one of 30. How many cells does the table have?", 750, "25 × 30 = <b>750</b>. For 10 words that's nothing, even for a small chip.")),
      card("Fault finding: great at home", `<p>It gets 49 of 50 words at your desk. In the hall, 20.</p>`,
        choice("What do you do first?", ["Record examples in the hall, too", "Buy a faster chip"], 0, "Teach with the noise that you'll meet.")),
      lab("deg-spe2", "which word was that?", `<p>Build a recogniser for five words that doesn't mind speed, pitch or noise.</p>`),
      reading("w", "How many of 50 does it get right in the noisy hall, stretched?", "", 46, 50),
      compare("w", "noisy hall", 49, "", "Rigid comparison gets 41. All words are made up, so real speech will be harder."),
      practice],
    gens: [
      () => { const f = M.pick([200, 500, 700, 3000, 4000]); return plain(`How many mel are ${f} Hz? 2595 × log₁₀(1 + f ÷ 700)`, 2595 * Math.log10(1 + f / 700), "", `2595 × log₁₀(${r3(1 + f / 700)}) = <b>${r3(2595 * Math.log10(1 + f / 700))}</b>.`); },
      () => { const a = M.int(3, 12), b = M.int(3, 12), c = M.int(3, 12), d = M.int(1, 5); return whole(`Neighbours ${a}, ${b} and ${c}. The two slices are ${d} apart. What goes into the cell?`, Math.min(a, b, c) + d, `${Math.min(a, b, c)} + ${d} = <b>${Math.min(a, b, c) + d}</b>.`); },
      () => { const s = M.pick([8000, 16000]), t = M.pick([20, 25, 30]); return whole(`${s} samples a second, slices of ${t} ms. How many samples in each?`, s * t / 1000, `<b>${s * t / 1000}</b>.`); },
      () => { const n = M.pick([20, 25, 40]), w = M.pick([5, 10, 20]); return whole(`${w} known words of ${n} slices each, against a new one of ${n}. How many cells in all?`, w * n * n, `${w} × ${n} × ${n} = <b>${w * n * n}</b>.`); },
      () => oneOf([["What does taking away the mean loudness do?", ["Shouting and whispering look alike", "It removes the pitch"], 0, "Only the shape is left."], ["Which mel bands are the widest, in Hz?", ["The high ones", "The low ones"], 0, "That's where the ear is coarse."]])
    ] });

  G.add("spe", 3, {
    icon: "🎙️", summary: "From guesses for each moment to a whole sentence, and from 64,000 bits a second to 2,400.",
    formulas: [
      { f: "best path = max(before × step) × fits", says: "Viterbi: the likeliest story behind the sounds.", ex: "" },
      { f: "bits a second = numbers × bits × slices", says: "Send the mouth, not the wave.", ex: "" }],
    steps: [
      card("Three guesses in a row", `<p>For each slice, a network says: 60% “s”, 40% “f”. By itself, that's shaky. But a sound lasts several slices, and after “s” comes “t” more often than “k”. Put both together and look for the <b>likeliest story</b>.</p>`,
        choice("“I scream” or “ice cream”? What decides?", ["The other words around it", "The sound alone"], 0, "At the beach, it's ice cream.")),
      card("Hidden states", `<p>The spoken sounds are <b>hidden</b>. You see only the slices. Each hidden state has two kinds of numbers: how likely you go <b>on</b> to the next, and how well it <b>fits</b> to what you hear. That's a hidden Markov model.</p>`,
        plain("Before: 0.5. Step: 0.6. Fits: 0.7. What's this path's score?", 0.21, "", "0.5 × 0.6 × 0.7 = <b>0.21</b>.")),
      card("Viterbi", `<p>For each state in each slice, keep only the <b>best</b> way that leads there. All others can never win any more. So the work grows with the length, not with the number of stories.</p><p>It's the same idea as stretching time in the last unit.</p>`,
        whole("10 states and 100 slices. How many steps does it look at, at 10 × 10 for each slice?", 10000, "<b>10,000</b>. Trying each story: 10 to the power of 100.")),
      card("Too small for a computer", `<p>Multiply 100 small numbers, and you get 0: too small for a float. So add up <b>logarithms</b> instead.</p>`,
        plain("Each slice multiplies by 0.01. After how many slices is it below 10⁻³⁸, the smallest ordinary 32-bit float?", 19, "", "38 ÷ 2 = <b>19</b>. That's 0.4 seconds of speech.")),
      card("And today?", `<p>Large networks do it in one piece, from sound to text. They've learned from thousands of hours. But for five commands on a coin cell, the small old ways are still right: they run <b>offline</b>, and nobody listens in.</p>`,
        choice("A prop with four voice commands, no internet. What do you take?", ["A small keyword network or word templates, on the chip", "A cloud service"], 0, "Halls have bad Wi-Fi, and your voice stays yours.")),
      card("Sending a voice", `<p>A telephone line took 8,000 samples × 8 bits: 64,000 bits a second. But you know how a voice is <b>made</b>. Send the pitch, the loudness and about 10 numbers for the mouth, 50 times a second. The other side speaks for you. It's called <b>linear prediction</b>.</p>`,
        plain("12 numbers of 4 bits each, 50 times a second. How many bits a second?", 2400, "", "12 × 4 × 50 = <b>2,400</b>. 27 times less. It sounds like a robot, and that has its charm.")),
      worked("two states, two slices", [
        ["Start: s 0.5, f 0.5. It stays with 0.8 and changes with 0.2", ""], ["Slice 1 fits: s 0.6, f 0.4. Scores 0.30 and 0.20", sum], ["Slice 2 fits: s 0.4, f 0.6", ""], ["Into s: max(0.30 × 0.8, 0.20 × 0.2) × 0.4 = 0.096", sum], ["Into f: max(0.30 × 0.2, 0.20 × 0.8) × 0.6 = 0.096", sum], ["A tie! Slice 3 will decide", mine]]),
      ask(plain("Ways into a state: 0.30 × 0.7 or 0.25 × 0.9. It fits with 0.5. What's its score?", 0.1125, "", "0.225 × 0.5 = <b>0.1125</b>. The weaker start had the better step.")),
      card("Fault finding: it hears its own name", `<p>Your lamp says “lamp on” through its speaker. Then it switches off, on, off …</p>`,
        choice("What's a good cure?", ["Stop listening while it speaks", "A louder speaker"], 0, "Better devices subtract what they're saying: that's the learning filter of the next module.")),
      practice],
    gens: [
      () => { const a = M.pick([0.2, 0.3, 0.4]), b = M.pick([0.1, 0.25, 0.35]), p = M.pick([0.6, 0.8, 0.9]), q = r3(1 - p), f = M.pick([0.3, 0.5, 0.7]); const v = Math.max(a * p, b * q) * f; return plain(`Ways into a state: ${a} × ${p} or ${b} × ${q}. It fits with ${f}. What's its score?`, v, "", `${r3(Math.max(a * p, b * q))} × ${f} = <b>${r3(v)}</b>.`); },
      () => { const n = M.pick([8, 10, 16]), b = M.pick([4, 5, 6]), s = M.pick([33, 50]); return plain(`${n} numbers of ${b} bits, ${s} times a second. How many bits a second?`, n * b * s, "", `${n} × ${b} × ${s} = <b>${n * b * s}</b>.`); },
      () => { const n = M.pick([5, 10, 40]), t = M.pick([50, 100, 200]); return whole(`Viterbi with ${n} states and ${t} slices. How many steps does it look at, at ${n} × ${n} for each slice?`, n * n * t, `<b>${n * n * t}</b>.`); },
      () => { const w = M.pick([20, 40, 100]), e = M.int(1, 9); return plain(`${e} of ${w} words came out wrong. What's the word error rate, in percent?`, 100 * e / w, "", `<b>${r3(100 * e / w)}%</b>. Under 5% feels good to a person.`); },
      () => oneOf([["Why keep only the best way into each state?", ["A worse one can never overtake it from there", "To save paper"], 0, "From here on, both would go through the same steps."], ["What helps to tell “two” from “too”?", ["The words around them", "A better microphone"], 0, "They sound the same."]])
    ] });

  // ===== Digital Signal Processing and Digital Filters =====
  G.add("ddf", 1, {
    icon: "🪟", summary: "A filter to order: how sharp, how quiet, how flat. Then work out how many taps that costs.",
    formulas: [
      { f: "taps ≈ dB ÷ (22 × Δf ÷ rate)", says: "Rule of thumb. Δf: from “passes” to “stops”.", ex: "60 dB, 5%: 55" },
      { f: "delay = (taps − 1) ÷ 2", says: "In samples, for a symmetric filter.", ex: "" }],
    steps: [
      card("A gap and two edges", `<p>A specification says: flat up to <b>here</b> (within 0.1 dB), silent from <b>there</b> on (60 dB down). In between lies the <b>transition</b>. No filter jumps. The narrower the gap, the more it costs.</p>`,
        choice("Which one costs the most taps?", ["Passes to 1.0, stops from 1.1 kHz", "Passes to 1, stops from 3 kHz"], 0, "The narrow gap.")),
      card("Cut out of the ideal", `<p>The ideal low-pass is endless: sin(x)/x. Cut it off after 50 taps, and ripples stay, 21 dB down, <b>however many</b> taps you take. Fade it out gently instead, with a <b>window</b>.</p>${table([["Window", "Quiet by", "Gap"], ["none", "21 dB", "narrow"], ["Hann", "44 dB", "3.4 × as wide"], ["Blackman", "74 dB", "6 × as wide"]])}`,
        choice("You need 60 dB. Which one?", ["Hann", "Blackman"], 1, "Or a Kaiser window: it has a knob for just that.")),
      card("How many taps?", `<p>A rule that you can do in your head: dB ÷ 22, divided by the gap as a part of the sampling rate.</p>`,
        plain("60 dB, gap 400 Hz, 8,000 samples a second. About how many taps?", 54.5, "", "60 ÷ (22 × 0.05) = <b>55</b>.")),
      card("Spread the error", `<p>With a window, the error is largest at the edges. The <b>Parks-McClellan</b> method spreads it evenly over the whole band, so each ripple is equally high. The same promise for some 20 to 30% fewer taps.</p>`,
        choice("Does it matter for a badge that filters 100 values a second?", ["Hardly", "Very much"], 0, "At 20 million samples a second, it does.")),
      card("Late, but evenly", `<p>A <b>symmetric</b> filter delays all frequencies by the same time: half its length. The shape of a heartbeat stays right. An IIR filter needs far fewer sums, but bends the shape.</p>`,
        plain("101 taps at 1,000 samples a second. By how many ms is the output late?", 50, "", "(101 − 1) ÷ 2 = 50 samples = <b>50 ms</b>. For a musician, that's far too much.")),
      worked("a filter for footsteps", [
        ["Accelerometer, 100 readings a second. Steps: up to 3 Hz. Rattling: from 8 Hz", meas], ["Gap: 5 Hz ÷ 100 = 0.05", sum], ["40 dB is plenty: 40 ÷ (22 × 0.05) = 36 taps", sum], ["Delay: 18 samples = 0.18 s. Fine for counting", sum], ["For a glove that reacts at once: IIR of order 2, about 0.05 s", mine]]),
      ask(plain("80 dB, gap 1 kHz, 48,000 samples a second. About how many taps?", 174.5, "", "80 ÷ (22 × 0.02083) = <b>175</b>. First halve the rate, and you need half.")),
      card("Fault finding: it isn't quiet", `<p>You wanted 60 dB and used 300 taps without a window. It gets 21 dB. You take 600. Still 21.</p>`,
        choice("What's missing?", ["A window", "More taps"], 0, "More taps only squeeze the ripples closer to the edge. They don't get lower.")),
      practice],
    gens: [
      () => { const a = M.pick([40, 50, 60, 80]), d = M.pick([0.01, 0.02, 0.05, 0.1]); return plain(`${a} dB, and the gap is ${d * 100}% of the sampling rate. About how many taps, by dB ÷ (22 × gap)?`, a / 22 / d, "", `${a} ÷ ${r3(22 * d)} = <b>${r3(a / 22 / d)}</b>.`); },
      () => { const n = M.pick([21, 51, 101, 201]), r = M.pick([100, 1000, 8000]); return plain(`${n} taps, symmetric, ${r} samples a second. By how many ms is it late?`, (n - 1) / 2 / r * 1000, "", `${(n - 1) / 2} ÷ ${r} = <b>${r3((n - 1) / 2 / r * 1000)} ms</b>.`); },
      () => { const n = M.pick([50, 100, 200]), r = M.pick([8, 16, 48]); return plain(`${n} taps at ${r},000 samples a second. How many million multiplications a second?`, n * r / 1000, "", `${n} × ${r},000 = <b>${r3(n * r / 1000)} million</b>. If it's symmetric, half will do.`); },
      () => oneOf([["Which filter keeps the shape of a pulse?", ["A symmetric FIR", "A sharp IIR"], 0, "The same delay for everything."], ["Same specification: which one needs fewer sums?", ["IIR", "FIR"], 0, "Often ten times fewer."], ["What sets how quiet the stop band is?", ["The window", "The number of taps"], 0, "The taps set the width of the gap."]])
    ] });

  G.add("ddf", 2, {
    icon: "🧠", summary: "A filter that nobody designed. It listens, makes a guess, sees its mistake, and gets better.",
    formulas: [
      { f: "w ← w + step × error × input", says: "LMS: two lines of code that learn.", ex: "" },
      { f: "step < 2 ÷ (taps × power)", says: "Any larger, and it runs away.", ex: "8 taps, 0.56: 0.45" }],
    steps: [
      card("Why learn?", `<p>A notch at 50 Hz removes hum, as long as it <b>is</b> 50 Hz. A motor speeds up, a cable moves, an ear-bud sits differently each day. Then a fixed filter is wrong. So let it <b>adjust itself</b>.</p>`,
        choice("Which one needs a learning filter?", ["Noise-cancelling headphones", "A tone control"], 0, "Each ear is different, and so is each train.")),
      card("Two ears", `<p>One microphone hears <b>voice + noise</b>. A second one, farther away, hears <b>only noise</b>. The filter turns the second into a copy of the noise in the first. Subtract, and the voice is left.</p>`,
        choice("What if some of the voice gets into the second one?", ["It removes part of the voice, too", "Nothing"], 0, "So place it well. No code repairs that.")),
      card("Learn from what's left", `<p>What remains after subtracting is the <b>error</b>. If error and input rise together, that weight was too small. So push it up a little: <code>w += step × error × input</code>. For each weight, at each sample.</p>`,
        plain("w = 0.4, step 0.1, error 0.5, input 2. What's the new w?", 0.5, "", "0.4 + 0.1 × 0.5 × 2 = <b>0.5</b>.")),
      card("Haste and rest", `<p>A small step learns slowly and then sits still. A large one learns quickly, and <b>trembles</b> all the time, since it also follows the wanted signal. Too large, and it runs away.</p>`,
        plain("8 taps, mean power of the input 0.56. What's the limit for the step?", 0.446, "", "2 ÷ (8 × 0.56) = <b>0.45</b>. In practice take a tenth of it.")),
      card("Divide by the power", `<p>If the noise gets louder, a fixed step may suddenly be too large. <b>Normalised</b> LMS divides the step by the present power. Nearly everyone uses that one.</p>`,
        choice("A train enters a tunnel. What happens to plain LMS?", ["It may run away", "It learns nothing"], 0, "Ten times the power, ten times the push.")),
      card("Where it lives", `<ul><li><b>Phones:</b> remove the echo of their own speaker</li><li><b>Headphones:</b> play the noise upside down</li><li><b>Modems:</b> undo what the cable did</li><li><b>Pulse bands:</b> an accelerometer hears your steps, and takes them out of the pulse</li></ul>`,
        choice("In the pulse band, what's the “noise only” input?", ["The accelerometer", "The light sensor"], 0, "A learning filter turns “shaking” into “what shaking does to the light”.")),
      worked("two steps of learning", [
        ["Real path: 0.8. w = 0, step 0.5", ""], ["Input 1: noise 0.8, guess 0, error 0.8. w = 0 + 0.5 × 0.8 = 0.4", sum], ["Input 1: guess 0.4, error 0.4. w = 0.6", sum], ["Then 0.7, 0.75 … each time half of what's missing", sum], ["With step 2.5: 2.0, −1.0, 3.5 … it runs away", sum]]),
      ask(plain("w = 0.6, step 0.05, error −0.4, input 3. What's the new w?", 0.54, "", "0.6 − 0.06 = <b>0.54</b>.")),
      card("Fault finding: the beat gets smaller", `<p>The hum is gone. But the heartbeat is flatter than before, too.</p>`,
        choice("What's a likely cause?", ["The step is too large, and it learns the beat as well", "Too few beats"], 0, "Or the second wire hears the heart. Check that first.")),
      lab("deg-ddf1", "a filter that teaches itself", `<p>Remove a hum that a notch can't catch. Then let an Uno do it live, with a loose wire as aerial.</p>`),
      reading("e", "Hum of a motor at 53 Hz: what's still wrong after 1 to 3 s, in % of a beat?", "", 2.9, 3.4),
      compare("e", "learning filter", 3.1, "", "The fixed notch leaves 19.6%."),
      practice],
    gens: [
      () => { const w = M.pick([0.2, 0.5, 0.8]), s = M.pick([0.01, 0.05, 0.1]), e = M.pick([-0.5, 0.4, 1]), x = M.pick([1, 2, 3]); return plain(`w = ${w}, step ${s}, error ${e}, input ${x}. What's the new w?`, w + s * e * x, "", `${w} + ${r3(s * e * x)} = <b>${r3(w + s * e * x)}</b>.`); },
      () => { const n = M.pick([4, 8, 16, 32]), p = M.pick([0.1, 0.5, 2]); return plain(`${n} taps, mean power ${p}. What's the limit for the step?`, 2 / n / p, "", `2 ÷ ${n * p} = <b>${r3(2 / n / p)}</b>.`); },
      () => { const a = M.pick([20, 50, 100]), b = M.pick([1, 2, 5]); return plain(`The hum falls from ${a} to ${b} mV. How many dB is that?`, 20 * Math.log10(a / b), "", `20 × log₁₀(${a / b}) = <b>${r3(20 * Math.log10(a / b))} dB</b>.`); },
      () => { const n = M.pick([8, 32, 128]), r = M.pick([8, 16]); return plain(`LMS needs about 2 multiplications for each tap and sample. ${n} taps, ${r},000 samples a second: how many million a second?`, 2 * n * r / 1000, "", `2 × ${n} × ${r},000 = <b>${r3(2 * n * r / 1000)} million</b>.`); },
      () => oneOf([["The error is zero. How do the weights change?", ["Not at all", "They go on growing"], 0, "Nothing left to learn."], ["Noise-cancelling works better for a train's rumble than for speech. Why?", ["Low, steady sounds can be foreseen", "Trains are quieter"], 0, "At 100 Hz, a delay of 0.1 ms hardly matters. At 5 kHz it's half a turn."]])
    ] });

  G.add("ddf", 3, {
    icon: "🔢", summary: "On paper it's perfect. In 16 bits it whistles. What rounding does to a filter, and how to tame it.",
    formulas: [
      { f: "noise floor ≈ −6 dB × bits", says: "Each bit halves the rounding error.", ex: "16 bits: −96 dB" },
      { f: "Q15: store round(x × 32768)", says: "A fraction in a 16-bit integer.", ex: "0.5: 16384" }],
    steps: [
      card("No decimals", `<p>Many small chips have no unit for decimals, and even where there is one, integers may be faster. So say: 32,768 means 1.0. That's <b>Q15</b>: 15 bits after the point.</p>`,
        whole("What's 0.25 in Q15?", 8192, "0.25 × 32,768 = <b>8,192</b>.")),
      card("Multiply, then shift", `<p>Q15 × Q15 gives Q30. Shift right by 15, and it's Q15 again. Do the sum in <b>32 bits or more</b>, and round only <b>once</b>, at the end.</p>`,
        whole("16384 × 8192, shifted right by 15. What's left?", 4096, "0.5 × 0.25 = 0.125, and 0.125 × 32,768 = <b>4,096</b>.")),
      card("Full", `<p>32,767 + 1 is −32,768 in 16 bits. In sound, that's a loud crack. So leave room: scale the input down, or <b>saturate</b>, which means to stop at the end.</p>`,
        choice("Which one is better in a speaker?", ["Saturate: flat tops", "Wrap round"], 0, "A small distortion instead of a bang.")),
      card("Poles are touchy", `<p>A low filter at a high rate has its poles close to 1: 0.997, say. Rounded to 8 bits, that becomes 0.996 or 1.0. The filter moves, or never stops ringing.</p>`,
        plain("A pole at 0.99 is rounded to steps of 1/128. What does it become?", 0.9922, "", "0.99 × 128 = 126.7, so 127 ÷ 128 = <b>0.9922</b>. Its time constant grows from 99.5 to 127.5 samples.", { tol: 0.0005 })),
      card("In twos", `<p>One filter of order 8 has eight numbers that all depend on each other. Four of <b>order 2 in a row</b> do the same, and each pair of poles has its own two numbers. So everybody builds <b>biquads</b>.</p>`,
        choice("Your order-10 low-pass is unstable in 32-bit floats. What do you try first?", ["Five biquads", "64 bits"], 0, "Same answer on paper, a thousand times calmer in the chip.")),
      card("Never quite silent", `<p>An IIR filter with rounding can go on by itself: 3, −3, 3, −3 … for ever, though the input is 0. That's a <b>limit cycle</b>. A FIR filter can't do that: it forgets.</p>`,
        choice("A quiet whistle, but only when nothing plays. What helps?", ["More bits inside, or rounding towards 0", "A louder amplifier"], 0, "You often use 32 bits inside for 16-bit sound.")),
      worked("a one-pole filter in Q15", [
        ["y = y + 0.05 × (x − y). 0.05 is 1,638 in Q15", sum], ["x = 1,000, y = 990. Step: 10 × 1,638 ÷ 32,768 = 0.5", sum], ["Cut off, that's 0. It stops at 990 and never gets to 1,000!", ""], ["Cure: keep y with 16 more bits", mine], ["Then it stops less than a thousandth away", sum]]),
      ask(plain("About how many dB lie between the loudest sound and the rounding noise with 12 bits, at 6 dB each?", 72, "", "12 × 6 = <b>72</b>.")),
      card("Fault finding: works on the PC", `<p>Your filter is fine in Python. On the Uno, the output jumps between large positive and negative values.</p>`,
        choice("What do you check first?", ["int has 16 bits there: an overflow", "The clock"], 0, "<code>int</code> × <code>int</code> on an Uno stays 16 bits. Write <code>(long)a * b</code>.")),
      practice],
    gens: [
      () => { const x = M.pick([0.1, 0.3, 0.6, 0.75, 0.9]); return whole(`What's ${x} in Q15 (rounded)?`, Math.round(x * 32768), `${x} × 32,768 = <b>${Math.round(x * 32768)}</b>.`); },
      () => { const a = M.pick([4096, 8192, 16384, 24576]), b = M.pick([8192, 16384, 24576]); return whole(`${a} × ${b}, shifted right by 15. What's left?`, a * b / 32768, `${a / 32768} × ${b / 32768} = ${a * b / 32768 / 32768}, so <b>${a * b / 32768}</b>.`); },
      () => { const b = M.pick([8, 10, 14, 16, 24]); return plain(`${b} bits at 6.02 dB each. How many dB?`, 6.02 * b, "", `<b>${r3(6.02 * b)}</b>.`); },
      () => { const p = M.pick([0.9, 0.95, 0.99, 0.995]); return plain(`A pole at ${p}. What's its time constant, −1 ÷ ln(pole), in samples?`, -1 / Math.log(p), "", `<b>${r3(-1 / Math.log(p))}</b>, so about 1 ÷ ${r3(1 - p)}.`); },
      () => oneOf([["Where do you round?", ["Once, after the whole sum", "After each multiplication"], 0, "100 roundings are ten times as noisy as one."], ["Which filter can never whistle by itself?", ["FIR", "IIR"], 0, "It has no feedback."]])
    ] });

  // ===== Analogue Signal Processing =====
  G.add("asp", 1, {
    icon: "🏔️", summary: "Flat, steep or clean: pick two. The three famous filter shapes and what each one costs.",
    formulas: [
      { f: "slope = 6 dB × order, for each doubling", says: "Far from the corner, all shapes are alike.", ex: "order 4: 24 dB" },
      { f: "f₀ = 1 ÷ (2π R C)", says: "The corner of each stage.", ex: "10 kΩ, 15.9 nF: 1 kHz" }],
    steps: [
      card("Same order, other character", `<p>An order-4 filter has four parts that store energy, however you build it. But how you <b>place its poles</b> decides its character:</p><ul><li><b>Butterworth:</b> as flat as can be</li><li><b>Chebyshev:</b> steep, but with ripples</li><li><b>Bessel:</b> keeps the shape of a pulse</li></ul>`,
        choice("You filter a heartbeat, and a doctor will look at its shape. Which one?", ["Chebyshev", "Bessel"], 1, "The others add ringing that isn't in the heart.")),
      card("How steep?", `<p>All with their corner at 1 kHz, order 4. At <b>2 kHz</b>:</p>${table([["", "At 2 kHz", "A step overshoots by"], ["Butterworth", "−24 dB", "11%"], ["Chebyshev, 1 dB", "−33 dB", "22%"], ["Bessel", "−13 dB", "1%"]])}`,
        choice("Which one trades most shape for steepness?", ["Chebyshev", "Butterworth"], 0, "9 dB more than Butterworth, and twice the ringing.")),
      card("How many stages?", `<p>Butterworth of order n is down by about 6 dB × n for each doubling above the corner. So 60 dB at four times the corner needs 60 ÷ 12 = order 5.</p>`,
        whole("72 dB at eight times the corner (three doublings). Which order, at 6 dB for each order and doubling?", 4, "72 ÷ 18 = <b>4</b>.")),
      card("In twos, again", `<p>Order 4 is two stages of order 2. They have the same corner but different <b>Q</b>: 0.54 and 1.31 for Butterworth. The gentle one first, so the peak of the other can't overload it.</p>`,
        choice("You build order 4 from two equal stages with Q = 0.71. What do you get?", ["Butterworth", "Something that's 6 dB down at the corner, not 3"], 1, "Twice 3 dB. A classic mistake.")),
      card("Before the converter", `<p>The most common job: keep everything above half the sampling rate out. If you sample <b>faster</b>, the gap gets wider and the filter simpler. That's why modern converters run at millions of samples and need one resistor and one capacitor.</p>`,
        choice("Sound up to 20 kHz. Sampled at 44.1 kHz, or at 3 MHz: which needs the easier filter?", ["3 MHz", "44.1 kHz"], 0, "From 20 to 1,480 kHz there's plenty of room.")),
      worked("a filter for a pulse band", [
        ["Pulse: up to 10 Hz. Lamps flicker at 100 Hz, and 40 dB less of it is wanted", meas], ["100 ÷ 10: 3.3 doublings. Order 2 gives 40 dB", sum], ["Shape matters: so Bessel, and its corner at 15 Hz", mine], ["15 → 100 Hz: 2.7 doublings, about 30 dB", sum], ["The other 10 dB: sample in step with the lamp, 100 times a second", mine]]),
      ask(plain("R = 22 kΩ, C = 10 nF. What's f₀ in Hz?", 723.4, "", "1 ÷ (2π × 22,000 × 10⁻⁸) = <b>723 Hz</b>.")),
      card("Fault finding: it isn't silent", `<p>Your Sallen-Key low-pass has a corner at 1 kHz. At 1 MHz it lets more through than at 100 kHz!</p>`,
        choice("Why?", ["The op-amp is too slow there, and the signal goes round it through the capacitor", "The resistors are inductive"], 0, "A simple RC in front or behind helps.")),
      practice],
    gens: [
      () => { const r = M.pick([1, 4.7, 10, 22, 47]), c = M.pick([1, 4.7, 10, 100]); return plain(`R = ${r} kΩ, C = ${c} nF. What's f₀ in Hz?`, 1e6 / (2 * PI * r * c), "", `1 ÷ (2π R C) = <b>${r3(1e6 / (2 * PI * r * c))} Hz</b>.`); },
      () => { const n = M.int(2, 6), d = M.int(1, 4); return whole(`Order ${n}, ${2 ** d} times the corner. By how many dB is it down, at 6 dB for each order and doubling?`, 6 * n * d, `6 × ${n} × ${d} = <b>${6 * n * d}</b>.`); },
      () => { const n = M.pick([2, 3, 4, 5]), k = M.pick([1.5, 2, 3]); const v = 10 * Math.log10(1 + Math.pow(k, 2 * n)); return plain(`Butterworth of order ${n}, at ${k} times the corner. How many dB down: 10 × log₁₀(1 + ${k}^${2 * n})?`, v, "", `<b>${r3(v)}</b>.`); },
      () => oneOf([["Which shape for a steep edge in a radio?", ["Chebyshev", "Bessel"], 0, "Ripples of 1 dB don't hurt there."], ["Which one for a square wave that should stay square?", ["Bessel", "Chebyshev"], 0, "All parts of it are delayed alike."], ["Which one if you've no idea?", ["Butterworth", "Chebyshev"], 0, "No surprises. It's the usual start."]])
    ] });

  G.add("asp", 2, {
    icon: "🎛️", summary: "Three op-amps, three filters at once, and two knobs that don't get in each other's way. The heart of every old synthesiser.",
    formulas: [
      { f: "f₀ = 1 ÷ (2π R C)", says: "Set by the two integrators.", ex: "10 kΩ, 1.5 nF: 10.6 kHz" },
      { f: "op-amp needs GBW ≫ 2 × Q × f₀ × 10", says: "Or the peak grows by itself.", ex: "Q 5, 10.6 kHz: 1 MHz isn't enough" }],
    steps: [
      card("Solve it with integrators", `<p>A swinging spring obeys an equation: its acceleration depends on speed and place. Build <b>that</b>: one op-amp adds up, two integrate. Their outputs are the <b>high-pass</b>, the <b>band-pass</b> and the <b>low-pass</b>. It's called the state-variable filter.</p>`,
        choice("You integrate the band-pass once more. What do you get?", ["The low-pass", "The high-pass"], 0, "Acceleration, speed, place: high, band, low.")),
      card("Two knobs", `<p>In a Sallen-Key filter, each part changes everything. Here, two equal resistors set the <b>frequency</b>, and one divider sets the <b>Q</b>. That's what a musician needs: turn one, and the other stays.</p>`,
        plain("R = 10 kΩ, C = 1.5 nF. What's f₀ in kHz?", 10.61, "", "1 ÷ (2π × 15 µs) = <b>10.6 kHz</b>. With 5 kΩ: 21.2.")),
      card("Steer it with a current", `<p>A knob is slow. An <b>OTA</b> is an amplifier whose strength g<sub>m</sub> follows a current. Put it in place of the resistor, and a voltage moves the corner: “wah”. On chips the same is called a <b>g<sub>m</sub>-C filter</b>: f₀ = g<sub>m</sub> ÷ (2πC).</p>`,
        plain("g_m = 100 µS, C = 1 nF. What's f₀ in kHz?", 15.92, "", "10⁻⁴ ÷ (2π × 10⁻⁹) = <b>15.9 kHz</b>.")),
      card("The op-amp joins in", `<p>Each integrator is a little late, since its op-amp isn't endlessly fast. Late feedback makes the peak <b>higher</b> than you've set. With Q = 20 at 10.6 kHz and an op-amp of 1 MHz, the simulated peak is 45 dB instead of 26: it's just about to whistle.</p>`,
        choice("What helps?", ["An op-amp of 10 MHz or more", "Smaller resistors in the divider"], 0, "Q = 5 with 10 MHz: 14.2 dB instead of 14.0.")),
      card("How touchy?", `<p><b>Sensitivity:</b> if a part is off by 1%, by how much is the result off? For f₀ = 1/(2πRC) it's −1 for each: 1% more C, 1% less f₀. For Q in some circuits it's Q itself: 1% becomes 20%!</p>`,
        plain("C is 5% too large. By how many percent is f₀ too low, roughly?", 4.76, "", "1 ÷ 1.05 = 0.952: <b>4.8%</b>. About 5.")),
      worked("a wah for a guitar", [
        ["Corner from 400 Hz to 2 kHz, Q about 5", mine], ["C = 10 nF: R from 40 kΩ down to 8 kΩ", sum], ["Two equal variable resistors: a stereo pot of 47 kΩ, with 6.8 kΩ in series", ""], ["Op-amp: 2 × 5 × 2 kHz × 10 = 200 kHz. A TL072 (3 MHz) is fine", sheet], ["Output: the band-pass. That's the “wah”", ""]]),
      ask(plain("R = 8 kΩ, C = 10 nF. What's f₀ in Hz?", 1989, "", "1 ÷ (2π × 80 µs) = <b>1,989 Hz</b>.")),
      card("Fault finding: it sings", `<p>Your filter gives a clean tone, though nothing is connected.</p>`,
        choice("What's happened?", ["Q is so high that it oscillates", "It picks up a radio"], 0, "Turn Q down. Or call it a sine generator: that's how some are built.")),
      lab("deg-asp1", "three filters in one", `<p>Turn two knobs in LTspice, spoil it with a slow op-amp, then compare the three famous shapes.</p>`),
      reading("q", "Q = 5, op-amp of 1 MHz: how high is the band-pass peak now, in dB?", "", 16.3, 16.9),
      compare("q", "peak with a slow op-amp", 16.6, "", "Set: 14.0 dB. A factor of 1.35 too high."),
      practice],
    gens: [
      () => { const g = M.pick([20, 50, 100, 500]), c = M.pick([0.1, 1, 10]); return plain(`g_m = ${g} µS, C = ${c} nF. What's f₀ in kHz?`, g / (2 * PI * c), "", `g_m ÷ (2πC) = <b>${r3(g / (2 * PI * c))} kHz</b>.`); },
      () => { const f = M.pick([200, 500, 1000, 3000]), c = M.pick([4.7, 10, 22]); return plain(`You want f₀ = ${f} Hz with ${c} nF. Which R, in kΩ?`, 1e6 / (2 * PI * f * c), "", `1 ÷ (2π f C) = <b>${r3(1e6 / (2 * PI * f * c))} kΩ</b>.`); },
      () => { const q = M.pick([2, 5, 10, 20]); return plain(`Q = ${q}. How high is the peak of the band-pass, in dB, if its gain at the peak is Q?`, 20 * Math.log10(q), "", `20 × log₁₀(${q}) = <b>${r3(20 * Math.log10(q))}</b>.`); },
      () => { const f = M.pick([1, 5, 20]), q = M.pick([2, 5, 10]); return plain(`f₀ = ${f} kHz, Q = ${q}. How fast should the op-amp be at least, by 2 × Q × f₀ × 10, in MHz?`, 20 * q * f / 1000, "", `<b>${r3(20 * q * f / 1000)} MHz</b>.`); },
      () => oneOf([["High-pass, band-pass and low-pass all added up give …", ["everything back, or a new shape: that's how equalisers work", "nothing"], 0, "In the right parts, you can make any filter of order 2."], ["Which output do you take to remove hum, by adding low- and high-pass?", ["A notch", "A band-pass"], 0, "At f₀ both are equal and opposite."]])
    ] });

  G.add("asp", 3, {
    icon: "✖️", summary: "Multiply, take logarithms, find the peak: what circuits can work out before any chip has woken up.",
    formulas: [
      { f: "V = 60 mV × log₁₀(I ÷ I₀)", says: "A transistor takes logarithms by itself.", ex: "10 × the current: + 60 mV" },
      { f: "gain follows 1 ÷ loudness", says: "Automatic gain control.", ex: "" }],
    steps: [
      card("Why without code?", `<p>A comparator that waits needs about a microamp. A processor that listens needs a thousand times more. So let a circuit <b>watch</b>, and wake the chip only when something happens.</p>`,
        plain("1 µA all day, or 3 mA all day. How many times longer does the battery last?", 3000, "", "3 mA ÷ 1 µA = <b>3,000</b>.")),
      card("A transistor knows logarithms", `<p>Ten times the current needs <b>60 mV</b> more at the base. That holds over seven powers of ten! So a transistor in the feedback of an op-amp turns a huge range into a handy voltage.</p>`,
        plain("A light sensor gives 10 nA in moonlight and 100 µA in the sun. By how many mV does the log amplifier's voltage differ?", 240, "", "Four powers of ten: 4 × 60 = <b>240 mV</b>. No range switch needed.")),
      card("Multiply", `<p>log a + log b = log (a × b). Add two of these voltages, take the power again, and you've multiplied. A <b>Gilbert cell</b> does it with six transistors. You've met it as a mixer: every radio has one.</p>`,
        choice("You multiply a voice by a sine of 100 Hz. What do you hear?", ["A Dalek", "A louder voice"], 0, "Ring modulation: each tone becomes two, 100 Hz above and below. The BBC did it like this, at about 30 Hz.")),
      card("Find the peak", `<p>A diode and a capacitor hold the highest value. With a resistor beside it, it follows the <b>envelope</b>: the loudness, not the wave. Choose R × C between one turn of the sound and one word.</p>`,
        plain("R = 100 kΩ, C = 1 µF. What's the time constant, in ms?", 100, "", "10⁵ × 10⁻⁶ = 0.1 s = <b>100 ms</b>. Fine for speech.")),
      card("A better diode", `<p>A diode eats 0.6 V. With an op-amp round it, it eats 0.6 V ÷ gain. That's a <b>precision rectifier</b>: it handles millivolts.</p>`,
        choice("A microphone gives 20 mV. What does a bare diode make of it?", ["Nothing", "19 mV"], 0, "It never gets to conduct.")),
      card("Always equally loud", `<p>Measure the envelope, compare it with a wish, and turn the gain up or down. Turn it down <b>quickly</b>, up <b>slowly</b>, or it will pump with each word. That's <b>AGC</b>: many microphone modules have it, such as those with a MAX9814.</p>`,
        choice("You want to measure how loud a room is, with an AGC module. What's the problem?", ["It makes everything equally loud", "It's too slow"], 0, "Great for speech, useless for loudness. Take one with a fixed gain.")),
      worked("wake at a clap", [
        ["Microphone and amplifier: 20 µA, always on", sheet], ["Envelope: 10 kΩ and 1 µF, so 10 ms", sum], ["Comparator with 1.2 V: 1 µA. Its output wakes the XIAO", sheet], ["Asleep: 14 + 21 = 35 µA. On 400 mAh: 1.3 years on paper", sum], ["With a listening processor, 25 mA: 16 hours", sum]]),
      ask(plain("The voltage of a log amplifier rises by 90 mV. By what factor did the current grow?", 31.6, "", "10^(90 ÷ 60) = <b>31.6</b>.")),
      card("Fault finding: it drifts with the sun", `<p>Your log amplifier shows more in the morning than at noon, for the same light.</p>`,
        choice("Why?", ["60 mV and I₀ change with temperature", "The sun is brighter"], 0, "Use a second, equal transistor beside it, and subtract. In a chip, both have the same warmth.")),
      practice],
    gens: [
      () => { const k = M.int(1, 5); return whole(`The current grows by a factor of ${(10 ** k).toLocaleString("en")}. By how many mV does the log amplifier rise, at 60 mV for each power of ten?`, 60 * k, `${k} × 60 = <b>${60 * k}</b>.`); },
      () => { const v = M.pick([18, 30, 60, 120, 150]); return plain(`A log amplifier rises by ${v} mV, at 60 mV for each power of ten. By what factor did the current grow?`, Math.pow(10, v / 60), "", `10^(${v} ÷ 60) = <b>${r3(Math.pow(10, v / 60))}</b>.`); },
      () => { const r = M.pick([10, 47, 100, 470]), c = M.pick([0.1, 1, 10]); return plain(`An envelope follower with ${r} kΩ and ${c} µF. What's its time constant, in ms?`, r * c, "", `<b>${r3(r * c)} ms</b>.`); },
      () => { const c = M.pick([100, 400, 1000]), i = M.pick([10, 35, 50]); return plain(`${c} mAh at ${i} µA. How many days, on paper?`, c * 1000 / i / 24, "", `${c * 1000} ÷ ${i} ÷ 24 = <b>${r3(c * 1000 / i / 24)}</b>. The cell loses some by itself, too.`); },
      () => oneOf([["AGC: how fast should the gain go up again after a bang?", ["Slowly, about a second", "At once"], 0, "Otherwise the noise swells up in every pause."], ["Which sum does a mixer do?", ["Multiply", "Add"], 0, "An audio “mixer” adds. A radio “mixer” multiplies. Sorry."]])
    ] });

  // ===== Full-Custom Integrated Circuit Design =====
  G.add("fci", 1, {
    icon: "✍️", summary: "No library, no finished gates. Draw each transistor yourself, and find out why some gates are bad at some jobs.",
    formulas: [
      { f: "PMOS ≈ 2 × as wide", says: "Holes are slower than electrons.", ex: "" },
      { f: "in a row: each n times as wide", says: "Two in a row pull like one of half the width.", ex: "NAND2: 2 and 2" },
      { f: "effort = its input ÷ an inverter's", says: "For the same strength.", ex: "NAND2: 4/3" }],
    steps: [
      card("When is it worth it?", `<p>In the SoC module, a program placed finished gates. For most of a chip that's right. But a <b>memory cell</b> is copied a million times, a converter needs quiet, and a clock driver needs speed. Those are drawn <b>by hand</b>.</p>`,
        choice("You save 5% of the area of one memory cell. The memory fills half of the chip. How much smaller is the chip?", ["2.5%", "5%"], 0, "On ten million chips, that's a lot of money.")),
      card("Up and down", `<p>Each CMOS gate has two halves. NMOS below pull to ground, PMOS above pull to plus. Where the lower ones stand <b>in a row</b>, the upper ones stand <b>side by side</b>. That way, exactly one half is on.</p>`,
        choice("A NAND: both inputs must be 1 to pull down. How do the two NMOS stand?", ["In a row", "Side by side"], 0, "And its two PMOS side by side.")),
      card("Any formula, one gate", `<p>Out = NOT(A·B + C): below, A and B in a row, C beside them. Above, the mirror image: A and B side by side, C in a row with them. One gate with six transistors, in place of three gates.</p>`,
        whole("How many transistors does NOT(A·B + C·D) need, at two for each input?", 8, "4 inputs × 2 = <b>8</b>.")),
      card("Without lifting the pen", `<p>If neighbours share the area between them, you save space. Draw both halves as roads between towns. Is there <b>one tour</b> that uses each road once, in the same order above and below? Then one strip is enough. It's Euler's bridges, on silicon.</p>`,
        choice("What does a gap in the strip cost?", ["Space and extra capacitance", "Nothing"], 0, "And each fF makes it slower.")),
      card("Fair widths", `<p>An inverter with NMOS 1 and PMOS 2 pulls equally hard both ways. For a NAND2 of the same strength, the NMOS in a row need <b>2 each</b>. The PMOS stay at 2. So each input sees 4 instead of 3.</p>`,
        plain("What's the logical effort of the NAND2: 4 ÷ 3?", 1.333, "", "<b>1.33</b>. That's the price of the logic.")),
      card("NOR is worse", `<p>In a NOR2, the slow PMOS stand in a row: 4 each. With the NMOS of 1, each input sees 5.</p>`,
        plain("What's the logical effort of a NOR2?", 1.667, "", "5 ÷ 3 = <b>1.67</b>. So good chips are full of NANDs.")),
      worked("an input of a NAND3", [
        ["Three NMOS in a row: 3 each", sum], ["PMOS side by side: 2 each", sum], ["Each input sees 3 + 2 = 5", sum], ["Effort 5 ÷ 3 = 1.67, just as bad as a NOR2", sum], ["Four inputs or more? Better two small gates and one behind", mine]]),
      ask(plain("NOR3: three PMOS in a row, 6 each. NMOS 1 each. What's the effort?", 2.333, "", "7 ÷ 3 = <b>2.33</b>.")),
      card("Fault finding: DRC is clean, but", `<p>Your drawing breaks no rule. The chip comes back, and the gate does nothing.</p>`,
        choice("Which check did you skip?", ["LVS: is the drawing the same circuit as the plan?", "The colors"], 0, "DRC asks “can it be made?”, LVS asks “is it the right thing?”.")),
      practice],
    gens: [
      () => { const n = M.int(2, 5); return plain(`A NAND with ${n} inputs: NMOS ${n} each, PMOS 2 each. What's its effort, compared with 3?`, (n + 2) / 3, "", `(${n} + 2) ÷ 3 = <b>${r3((n + 2) / 3)}</b>.`); },
      () => { const n = M.int(2, 5); return plain(`A NOR with ${n} inputs: PMOS ${2 * n} each, NMOS 1 each. What's its effort, compared with 3?`, (2 * n + 1) / 3, "", `(${2 * n} + 1) ÷ 3 = <b>${r3((2 * n + 1) / 3)}</b>.`); },
      () => { const n = M.int(2, 6); return whole(`One CMOS gate with ${n} inputs, each used once. How many transistors?`, 2 * n, `2 × ${n} = <b>${2 * n}</b>.`); },
      () => { const n = M.int(2, 4), w = M.pick([0.5, 1, 2]); return plain(`${n} NMOS in a row should pull like one of ${w} µm. How wide must each be, in µm?`, n * w, "", `${n} × ${w} = <b>${n * w}</b>.`); },
      () => oneOf([["In NOT((A + B)·C), how do A and B stand in the lower half?", ["Side by side", "In a row"], 0, "“Or” is side by side below."], ["Why are PMOS drawn wider?", ["Holes move more slowly", "They get hotter"], 0, "In newest processes the difference is smaller."]])
    ] });

  G.add("fci", 2, {
    icon: "🏎️", summary: "A tiny gate has to drive a huge load. How large should the ones between be? Four numbers, and the answer fits on an envelope.",
    formulas: [
      { f: "delay = effort × fan-out + own load", says: "For each stage, in units of an inverter.", ex: "" },
      { f: "best: the same effort in each stage", says: "F = G × B × H, shared: F^(1/N).", ex: "" },
      { f: "stages ≈ log₄ F", says: "An effort of about 4 for each is good.", ex: "" }],
    steps: [
      card("The problem", `<p>The smallest inverter can drive four like itself nicely. A pad to the world is 5,000 times as heavy. Straight on, that takes 5,001 units of time. With a few growing ones between, about <b>31</b>.</p>`,
        choice("How should they grow?", ["Each by the same factor", "All in the last step"], 0, "Then no one has to wait for another.")),
      card("One stage", `<p>The delay of a gate is <b>g × h + p</b>: its effort g, times the fan-out h (load ÷ own input), plus its own load p. An inverter has g = 1, p = 1.</p>`,
        plain("A NAND2 (g = 4/3, p = 2) drives three times its own input. What's the delay, in units?", 6, "", "4/3 × 3 + 2 = <b>6</b>.")),
      card("The whole path", `<p>Multiply all the efforts (<b>G</b>), the side branches (<b>B</b>), and load ÷ first input (<b>H</b>). That's the path's effort F. The fastest path shares it out <b>evenly</b>.</p>`,
        plain("G = 2, B = 1, H = 32, three stages. What's the best effort for each stage?", 4, "", "64^(1/3) = <b>4</b>.")),
      card("Side branches", `<p>If a stage drives not only the next one but also a twin of it, only half of its work goes your way. So B = 2 there.</p>`,
        plain("The next gate has 10 units. Beside it hang others with 30. What's the branching (all ÷ yours)?", 4, "", "40 ÷ 10 = <b>4</b>. A good reason to give the critical path its own copy.")),
      card("Walk back", `<p>You know the load and the best effort f. So start at the <b>end</b>: input of the last gate = g × load ÷ f. That's the load for the one before. And so on, to the start.</p>`,
        plain("Last gate: an inverter, load 200, f = 4.59. How large is its input?", 43.57, "", "1 × 200 ÷ 4.59 = <b>43.6</b>.")),
      card("How many stages?", `<p>Too few, and each struggles. Too many, and their own loads add up. An effort of about <b>4</b> for each is best, and anything from 2.5 to 6 is nearly as good.</p>`,
        plain("F = 4,096. About how many stages, at 4 each?", 6, "", "4⁶ = 4,096: <b>6</b>.")),
      worked("the path in your lab", [
        ["NAND2, inverter, NOR2, inverter: G = 4/3 × 1 × 5/3 × 1 = 2.22", sum], ["A twin beside stage 3: B = 2. Load 200 ÷ 2: H = 100", sum], ["F = 444, so f = 444^(1/4) = 4.59", sum], ["Delay: 4 × 4.59 + 6 = 24.4 units", sum], ["All equally small: 111. So 4.5 times faster, without a computer", sum]]),
      ask(plain("F = 81, two stages. What's the best effort for each?", 9, "", "√81 = <b>9</b>. That's much. With three: 4.3.")),
      card("Fault finding: larger and slower", `<p>You made the third gate four times as large. It got faster, and the path got slower.</p>`,
        choice("Why?", ["The second one now has to drive four times as much", "It gets too warm"], 0, "One alone can't be “too weak”. Look at its neighbours.")),
      lab("deg-fci1", "how large should each gate be?", `<p>Find the best sizes on an envelope, and let 20,000 lucky tries check you.</p>`),
      reading("d", "How long does the path take with your rule, in units?", "", 24, 24.8),
      compare("d", "your rule", 24.4, "", "20,000 random tries found nothing better."),
      practice],
    gens: [
      () => { const [n, g, p] = M.pick([["An inverter", 1, 1], ["A NAND2", 4 / 3, 2], ["A NOR2", 5 / 3, 2], ["A NAND3", 5 / 3, 3]]), h = M.int(2, 9); return plain(`${n} (effort ${r3(g)}, own load ${p}) with a fan-out of ${h}. What's its delay, in units?`, g * h + p, "", `${r3(g)} × ${h} + ${p} = <b>${r3(g * h + p)}</b>.`); },
      () => { const f = M.pick([64, 100, 256, 500, 1000]), n = M.int(2, 5); return plain(`F = ${f}, ${n} stages. What's the best effort for each?`, Math.pow(f, 1 / n), "", `${f}^(1/${n}) = <b>${r3(Math.pow(f, 1 / n))}</b>.`); },
      () => { const f = M.pick([64, 256, 1000]), n = M.int(2, 5); return plain(`${n} inverters in a row, load ${f} times the first input. What's the shortest delay, N × F^(1/N) + N?`, n * Math.pow(f, 1 / n) + n, "", `${n} × ${r3(Math.pow(f, 1 / n))} + ${n} = <b>${r3(n * Math.pow(f, 1 / n) + n)}</b>.`); },
      () => { const l = M.pick([60, 100, 200]), f = M.pick([3, 4, 5]), [n, g] = M.pick([["inverter", 1], ["NAND2", 4 / 3], ["NOR2", 5 / 3]]); return plain(`The last gate is a ${n}, load ${l}, best effort ${f}. How large is its input?`, g * l / f, "", `${r3(g)} × ${l} ÷ ${f} = <b>${r3(g * l / f)}</b>.`); },
      () => oneOf([["Which effort for each stage is a good one?", ["About 4", "About 20"], 0, "From 2.5 to 6 there's little to lose."], ["The path is too slow, and all stages have an effort of 12. What do you try?", ["Two more stages", "Larger last gate only"], 0, "Then each has less to do."]])
    ] });

  G.add("fci", 3, {
    icon: "🧠", summary: "Six transistors remember one bit. It must keep it while you read, and lose it when you write. A fight on half a square micrometre.",
    formulas: [
      { f: "keep > door > pull-up", says: "Strengths: lower NMOS, access NMOS, PMOS.", ex: "2 : 1 : 0.5" },
      { f: "mismatch = A ÷ √(W × L)", says: "Four times the area, half the difference.", ex: "" }],
    steps: [
      card("Two inverters in a ring", `<p>Each holds the other: if one says 0, the other says 1, and so on for ever. That's your latch from Year 1. Add two <b>doors</b> to the bit lines, and you have an <b>SRAM</b> cell: six transistors.</p>`,
        whole("A memory of 32 kB, six transistors for each bit. How many thousand are that (1 kB = 1,024 bytes)?", 1573, "32 × 1,024 × 8 × 6 = 1,572,864: about <b>1,573</b> thousand.", { tol: 0.002 })),
      card("Reading is dangerous", `<p>Both bit lines are charged to 1.8 V first. The door opens, and the side with the 0 pulls its line down. But the line <b>pushes back</b>: the 0 rises to 0.25 V. If it rises too far, the other inverter tips, and the bit is gone.</p>`,
        choice("How do you keep the 0 low?", ["Lower NMOS stronger than the door", "Door stronger than the lower NMOS"], 0, "In your lab 2 µm against 1.")),
      card("Writing is a fight", `<p>To write, pull one bit line to 0. The door must win against the <b>PMOS</b> that holds the 1. So the PMOS must be the weakest of all.</p>`,
        choice("Order by strength, for a cell that reads and writes well:", ["Lower NMOS, door, PMOS", "PMOS, door, lower NMOS"], 0, "That's why a cell looks so lopsided.")),
      card("Don't wait to the end", `<p>A bit line hangs on 256 cells. It's heavy, and one tiny cell pulls it down slowly. So don't wait. A <b>sense amplifier</b> sees a difference of 100 mV between the two lines, and tips over at the right moment.</p>`,
        plain("200 fF, 100 µA. How long until the line has moved by 0.1 V, in ps?", 200, "", "C × V ÷ I = 200 fF × 0.1 ÷ 100 µA = <b>200 ps</b>. All the way down: 18 times as long.")),
      card("No two are alike", `<p>Two transistors, drawn alike, differ by some millivolts: here one atom more, there one less. The larger they are, the more it evens out: difference = A ÷ √(W × L).</p>`,
        plain("A = 5 mV·µm, W = 1 µm, L = 0.25 µm. How large is the usual difference, in mV?", 10, "", "5 ÷ √0.25 = <b>10 mV</b>. And of a million cells, some are off by five times that.")),
      card("Draw them as twins", `<p>Where two must be equal, cut each into halves and lay them <b>A B B A</b>. Then if one side of the chip is warmer or its layer thicker, both get the same share. Add dummies at the ends, so all have the same neighbours. That's <b>common centroid</b>.</p>`,
        choice("Which one evens out a slope from left to right?", ["A A B B", "A B B A"], 1, "Mean place of A: (1 + 4) ÷ 2. Of B: (2 + 3) ÷ 2. Equal.")),
      worked("a million bits", [
        ["Chance that one cell is bad: 1 in 10 million", ""], ["1 Mbit has 1,048,576 cells: 0.105 bad ones on average", sum], ["So e^−0.105 = 90% of the chips are perfect", sum], ["Add two spare rows, and nearly all can be saved", mine], ["Fuses remember which rows are swapped", ""]]),
      ask(plain("150 fF, 50 µA. How long until the bit line has moved by 0.1 V, in ps?", 300, "", "150 × 0.1 ÷ 50 × 1,000 = <b>300 ps</b>.")),
      card("Fault finding: only when it's cold", `<p>Some cells can't be written at −10 °C and low voltage.</p>`,
        choice("What are they like?", ["Their PMOS is strong and their door is weak", "Their lower NMOS is strong"], 0, "By chance, and in the cold all thresholds rise. Hence “corners”: slow, fast, hot, cold.")),
      lab("deg-fci2", "six transistors, one bit", `<p>Read a bit without spoiling it, then write one against its will.</p>`),
      reading("b", "How far does the 0 rise while you read, with a lower NMOS of 2 µm, in V?", "", 0.24, 0.26),
      compare("b", "bump while reading", 0.25, "V", "With 0.5 µm it's 0.52 V: too close to tipping."),
      practice],
    gens: [
      () => { const c = M.pick([100, 200, 300]), i = M.pick([25, 50, 100]), v = M.pick([0.1, 0.2]); return plain(`${c} fF, ${i} µA. How long until the bit line has moved by ${v} V, in ps?`, c * v / i * 1000, "", `C × V ÷ I = <b>${r3(c * v / i * 1000)} ps</b>.`); },
      () => { const a = M.pick([3, 5, 8]), w = M.pick([0.5, 1, 4]), l = M.pick([0.18, 0.5, 1]); return plain(`A = ${a} mV·µm, W = ${w} µm, L = ${l} µm. How large is the usual difference between twins, in mV?`, a / Math.sqrt(w * l), "", `${a} ÷ √${r3(w * l)} = <b>${r3(a / Math.sqrt(w * l))}</b>.`); },
      () => { const k = M.pick([1, 4, 16, 64]); return plain(`A memory of ${k} kB, six transistors for each bit. How many thousand (1 kB = 1,024 bytes)?`, k * 1.024 * 48, "", `${k} × 1,024 × 8 × 6 = <b>${r3(k * 49.152)}</b> thousand.`); },
      () => { const n = M.pick([0.1, 0.5, 1, 2]); return plain(`On average, ${n} bad cells on each chip. How many percent of the chips have none: 100 × e^(−n)?`, 100 * Math.exp(-n), "", `<b>${r3(100 * Math.exp(-n))}%</b>.`); },
      () => oneOf([["You want half the mismatch. How much more area?", ["4 times", "2 times"], 0, "It goes with the root."], ["When is the bit in danger?", ["While it's read", "While nobody touches it"], 0, "The doors are open then."], ["Which transistor must be the weakest?", ["The PMOS", "The door"], 0, "Otherwise you can't write."]])
    ] });
})();
