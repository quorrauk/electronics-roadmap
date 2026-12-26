// Degree, Year 4: Radio Frequency Subsystems. Topics are our own proposal. Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table, hide } = EB.DEGREE.kit;
  const dB = (x) => 10 * Math.log10(x), lin = (d) => 10 ** (d / 10);

  // ---------- Unit 1 ----------
  G.add("rfs", 1, {
    icon: "📶", summary: "At 868 MHz, a wire isn't just a wire. Waves run along it, turn round at each bump, and come back.",
    formulas: [
      { f: "Γ = (Z − Z₀) ÷ (Z + Z₀)", says: "Which part of the voltage comes back.", ex: "100 Ω on 50: 1/3" },
      { f: "S11 = 20 log₁₀|Γ|", says: "The same in dB. Below −10 is fine.", ex: "" },
      { f: "Q = √(50 ÷ R − 1)", says: "For matching a small R up to 50 Ω with two parts.", ex: "R = 18: 1.33" }],
    steps: [
      card("When a wire becomes a line", `<p>On a board, a wave at 868 MHz is about 19 cm long. If your wire is longer than a tenth of that, its two ends no longer have the same voltage at the same time. Then it's a <b>line</b>, and has a <b>Z₀</b>, mostly 50 Ω.</p>`,
        plain("At 2,450 MHz, a wave on a board is about 66 mm long. From which length on is a wire a line (a tenth)? In mm.", 6.6, "", "66 ÷ 10 = <b>6.6</b>.")),
      card("The echo", `<p>If the line ends in exactly Z₀, the wave disappears into it. If it ends in anything else, a part turns round. Open or shorted: <b>all</b> of it.</p>`,
        plain("Z₀ = 50 Ω, and it ends in 100 Ω. What's Γ?", 0.333, "", "50 ÷ 150 = <b>0.33</b>.")),
      card("Power is the square", `<p>Γ counts voltage. The power that comes back is <b>Γ²</b>. So Γ = 0.33 sounds bad, but it's only 11% of the power.</p>`,
        plain("Γ is 0.5. How many percent of the power come back?", 25, "", "0.5² = <b>25%</b>.")),
      card("In dB", `<p>S11 = −10 dB: 10% come back. −20 dB: 1%. Antenna makers usually say “matched” where it's below −10. Going from −20 to −30 gains you less than 1% of power: don't bother.</p>`,
        choice("Your antenna has −14 dB. What do you do?", ["Leave it", "Work on it for another day"], 0, "Only 4% come back. That's 0.2 dB.")),
      card("Two parts are enough", `<p>A coil or capacitor <b>in series</b> moves only the reactance. One <b>to ground</b> moves both. With one of each, you can turn <b>any</b> antenna into 50 Ω, at one frequency.</p>`,
        plain("R = 10 Ω must become 50. What's Q = √(50 ÷ 10 − 1)?", 2, "", "√4 = <b>2</b>.")),
      card("The Smith chart", `<p>A round map: the middle is 50 Ω, the edge is “all comes back”. Along a cable you go <b>round</b> the middle. With parts, you go on circles <b>towards</b> it.</p><p>It was drawn in the 1930s to save calculating, and each analyzer still shows it.</p>`,
        choice("Your point lies far from the middle. You add 5 cm of cable. What happens?", ["It turns, but doesn't come closer", "It goes to the middle"], 0, "A cable has no cure for an echo.")),
      worked("an antenna on your wrist", [
        ["It has 18 − 35j Ω at 868 MHz", meas], ["|Γ|² = 0.38: 38% come back", sum], ["Q = √(50 ÷ 18 − 1) = 1.33", sum], ["In series: 1.33 × 18 + 35 = 59 Ω, that's a coil of 10.8 nH", sum], ["To ground: 50 ÷ 1.33 = 37.5 Ω, a capacitor of 4.9 pF", sum], ["With 10 nH and 4.7 pF from the drawer: 1.7%", sum]]),
      ask(plain("50 Ω line, ends in 25 Ω. How many percent of the power come back?", 11.1, "", "(25 ÷ 75)² = <b>11.1%</b>.", { tol: 0.03 })),
      card("Fault finding: matched to a warm coil", `<p>S11 is −25 dB, wonderful. But the range is miserable.</p>`,
        choice("How can that be?", ["The power goes into the parts, not into the air", "S11 is wrong"], 0, "A 50 Ω resistor is perfectly matched, too, and radiates nothing. S11 only says what doesn't come back.")),
      lab("deg-rfs1", "wake up a deaf antenna", `<p>Find the two parts, then see what's left with real ones.</p>`),
      reading("s", "How many percent come back with 10 nH and 4.7 pF at 868 MHz?", "", 1.5, 1.9),
      compare("s", "with parts from the drawer", 1.7, "", "Before, it was 38."),
      practice],
    gens: [
      () => { const Z = M.pick([10, 25, 75, 100, 150, 200]), g = Math.abs((Z - 50) / (Z + 50)); return plain(`A 50 Ω line ends in ${Z} Ω. How large is Γ (its size)?`, g, "", `${Math.abs(Z - 50)} ÷ ${Z + 50} = <b>${r3(g)}</b>.`); },
      () => { const g = M.pick([0.1, 0.2, 0.3, 0.5, 0.7]); return plain(`|Γ| is ${g}. How many percent of the power come back?`, 100 * g * g, "", `${g}² = <b>${r3(100 * g * g)}%</b>.`); },
      () => { const s = M.pick([3, 6, 10, 15, 20]); return plain(`S11 is −${s} dB. How many percent of the power come back?`, 100 * 10 ** (-s / 10), "", `10^(−${s / 10}) = <b>${r3(100 * 10 ** (-s / 10))}%</b>.`, { tol: 0.03 }); },
      () => { const R = M.pick([5, 10, 12.5, 18, 25]); return plain(`${R} Ω must become 50. What's Q = √(50 ÷ R − 1)?`, Math.sqrt(50 / R - 1), "", `√${r3(50 / R - 1)} = <b>${r3(Math.sqrt(50 / R - 1))}</b>.`); },
      () => { const f = M.pick([433, 868, 2450]), L = M.pick([2.2, 4.7, 10]), X = 2 * PI * f * 1e6 * L * 1e-9; return plain(`How many ohms does a coil of ${L} nH have at ${f} MHz?`, X, "", `2π × ${f}×10⁶ × ${L}×10⁻⁹ = <b>${r3(X)}</b>.`); },
      () => oneOf([["A line ends open. How much comes back?", ["All", "Half"], 0, "There's nowhere to go."], ["Where do you put the matching parts?", ["Right at the antenna", "At the chip, 10 cm away"], 0, "Otherwise the echo runs up and down the line and loses more each time."], ["What's in the middle of a Smith chart?", ["50 Ω: nothing comes back", "0 Ω"], 0, "That's where you want to be."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("rfs", 2, {
    icon: "👂", summary: "A receiver hears its own hiss. And if a neighbour shouts, it hears ghosts. How to order four parts between the two.",
    formulas: [
      { f: "floor = −174 + 10 log₁₀(B) + NF", says: "In dBm. B: bandwidth in Hz, NF: noise figure in dB.", ex: "125 kHz, 3 dB: −120" },
      { f: "F = F₁ + (F₂ − 1) ÷ G₁ + …", says: "Friis: the first stage counts most.", ex: "" },
      { f: "ghost = 3 × P − 2 × IIP3", says: "All in dBm.", ex: "−40 and −20: −80" }],
    steps: [
      card("Warmth hisses", `<p>Everything above absolute zero makes noise: at room temperature <b>−174 dBm</b> in each Hz. The wider you listen, the more you collect. So a slow message in a narrow channel gets much further than a fast one.</p>`,
        plain("A channel of 1 MHz. How many dB more noise than in 1 Hz?", 60, "", "10 × log₁₀(1,000,000) = <b>60</b>. So −114 dBm.")),
      card("Noise figure", `<p>Each stage adds its own hiss. The <b>noise figure</b> says by how many dB the signal-to-noise ratio gets worse. A good first amplifier has 0.8 dB. A mixer 7. And a passive filter: just as much as it loses.</p>`,
        choice("A cable in front of the receiver loses 3 dB. What does it do to the noise figure?", ["Adds 3 dB", "Nothing"], 0, "So the amplifier belongs at the antenna, not at the end of the cable.")),
      card("The first one decides", `<p>Once the signal is amplified 63 times, the hiss of the next stage hardly matters. That's <b>Friis</b>: each stage's noise is divided by all the gain in front of it.</p>`,
        plain("Stage 1 has a gain of 100 (20 dB). Stage 2 has F = 5. How much does it add to F?", 0.04, "", "(5 − 1) ÷ 100 = <b>0.04</b>.")),
      card("Neighbours make ghosts", `<p>No amplifier is quite straight. Two strong neighbours at f₁ and f₂ then produce new tones at <b>2f₁ − f₂</b> and <b>2f₂ − f₁</b>. Those lie right beside them, perhaps in your own channel. No filter can take them out again.</p>`,
        plain("Neighbours at 868.2 and 868.4 MHz. Where's the upper ghost, in MHz?", 868.6, "", "2 × 868.4 − 868.2 = <b>868.6</b>.", { tol: 0.00005 })),
      card("Three times as fast", `<p>If the neighbours get 1 dB louder, the ghost gets <b>3 dB</b> louder. <b>IIP3</b> is the (imaginary) level at which both would be equal. High is good.</p>`,
        plain("Neighbours at −40 dBm, IIP3 is −10. How strong is the ghost: 3P − 2 × IIP3? Give the number without its minus sign.", 100, "", "−120 + 20 = <b>−100 dBm</b>.")),
      card("You can't have both", `<p>More gain in front: quieter, but the stages behind it get overloaded sooner. So choose for the <b>place</b>. A lonely hill: quiet. A fair with 200 badges: strong. Good radios switch their first amplifier off if it gets loud.</p>`,
        choice("At a fair, all badges lose messages though they're close together. What do you try?", ["More gain", "Less gain"], 1, "It isn't too quiet, it's too loud.")),
      worked("how weak may it be?", [
        ["LoRa channel: 125 kHz, so 51 dB", sheet], ["Warmth: −174 + 51 = −123 dBm", sum], ["Noise figure of filter, amplifier, mixer: 3.3 dB. Floor: −119.7", sum], ["A simple radio needs 6 dB above that: −113.7", sheet], ["LoRa can go 7 to 20 dB below the noise: down to about −137", sheet]]),
      ask(plain("B = 100 kHz, noise figure 4 dB. Where's the floor? Give dBm without the minus sign.", 120, "", "−174 + 50 + 4 = <b>−120</b>.")),
      card("Fault finding: deaf with the big antenna", `<p>With a better antenna on the roof, your receiver gets <b>worse</b>.</p>`,
        choice("Why?", ["Now a strong station overloads it", "The antenna is broken"], 0, "Test: put 10 dB of loss in front. If weak signals get better, you've been overloaded.")),
      lab("deg-rfs2", "how quiet, how loud?", `<p>Four parts in four orders. Find out who hisses and who makes ghosts.</p>`),
      reading("n", "Filter, LNA, mixer, amplifier: what's the noise figure, in dB?", "", 3.2, 3.4),
      compare("n", "noise figure", 3.3, "", "Without the LNA it's 12.4."),
      practice],
    gens: [
      () => { const b = M.pick([10, 100, 125, 1000, 20000]), nf = M.pick([2, 3, 5, 8]), v = 174 - 10 * Math.log10(b * 1000) - nf; return plain(`B = ${b} kHz, noise figure ${nf} dB. Where's the floor? Give dBm without the minus sign.`, v, "", `−174 + ${r3(10 * Math.log10(b * 1000))} + ${nf} = <b>−${r3(v)}</b>.`, { tol: 0.005 }); },
      () => { const g = M.pick([10, 20, 100]), F2 = M.pick([3, 5, 10]), F1 = M.pick([1.2, 1.5, 2]); return plain(`F₁ = ${F1}, G₁ = ${g} times, F₂ = ${F2}. What's F of both?`, F1 + (F2 - 1) / g, "", `${F1} + ${F2 - 1} ÷ ${g} = <b>${r3(F1 + (F2 - 1) / g)}</b>.`); },
      () => { const a = M.pick([433, 868]), d = M.pick([0.1, 0.2, 0.3]), e = M.int(1, 4) / 10; return plain(`Neighbours at ${r3(a + e)} and ${r3(a + e + d)} MHz. Where's the upper ghost, in MHz?`, a + e + 2 * d, "", `2 × ${(a + e + d).toFixed(1)} − ${(a + e).toFixed(1)} = <b>${(a + e + 2 * d).toFixed(1)}</b>.`, { tol: 0.00005 }); },
      () => { const p = M.pick([60, 50, 40, 30]), i = M.pick([20, 10, 5]); return plain(`Neighbours at −${p} dBm, IIP3 is −${i} dBm. How strong is the ghost? Give dBm without the minus sign.`, 3 * p - 2 * i, "", `−${3 * p} + ${2 * i} = <b>−${3 * p - 2 * i}</b>.`); },
      () => { const d = M.pick([1, 3, 6, 10, 13, 20]); return plain(`How many times is ${d} dB, as power?`, lin(d), "", `10^${d / 10} = <b>${r3(lin(d))}</b>.`, { tol: 0.03 }); },
      () => oneOf([["Where does the quiet amplifier go?", ["As close to the antenna as possible", "At the end of the cable"], 0, "Whatever is lost before it is lost for good."], ["The neighbours get 5 dB weaker. And the ghost?", ["15 dB", "5 dB"], 0, "Three times as fast."], ["What does a narrower channel bring?", ["Less noise", "A stronger signal"], 0, "And a slower message."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("rfs", 3, {
    icon: "🔒", summary: "Mix it down, and hold the tone. How a radio jumps to exactly 868.3 MHz with nothing but a slow crystal.",
    formulas: [
      { f: "mixer: f₁ + f₂ and f₁ − f₂", says: "Multiplying two tones gives both.", ex: "" },
      { f: "image = LO − IF, if you want LO + IF", says: "The other ear of a mixer.", ex: "" },
      { f: "f = N × reference", says: "A PLL. With a fraction: N jumps between two numbers.", ex: "868.3 × 1 MHz" }],
    steps: [
      card("Down to where it's easy", `<p>At 868 MHz it's hard to filter sharply. So multiply the signal with a tone of your own, the <b>local oscillator</b>. Out come the sum and the <b>difference</b>. At 10 MHz, or at 0, everything's easier.</p>`,
        plain("You want 868.3 MHz to come out at 10.7. The oscillator lies below. Where, in MHz?", 857.6, "", "868.3 − 10.7 = <b>857.6</b>.", { tol: 0.00005 })),
      card("The other ear", `<p>857.6 − 10.7 = 846.9 MHz also gives a difference of 10.7. Whoever sends there is heard as well: that's the <b>image</b>. Keep it out with a filter <b>before</b> the mixer, or use two mixers a quarter of a wave apart (I and Q).</p>`,
        choice("After the mixer, can you still get rid of the image?", ["Yes, with a filter", "No, both now lie on the same spot"], 1, "What's mixed together stays mixed. Except with I and Q.")),
      card("A circuit that swings", `<p>An oscillator is an amplifier that hears itself. The loop gain must be 1, and the wave must come back <b>in step</b>. A coil and a capacitor choose the frequency. If you make the capacitor adjustable by a voltage, it's a <b>VCO</b>.</p>`,
        choice("What makes it start, if nothing's there at first?", ["Noise", "A push from the battery only"], 0, "A tiny bit of the right frequency is in there, and grows.")),
      card("Listen, compare, correct", `<p>A VCO is fast but drifts. A crystal is exact but slow. A <b>phase-locked loop</b> divides the fast one by N, compares it with the crystal, and pulls it into step. So it's <b>as exact as the crystal</b>, at N times its frequency.</p>`,
        plain("The crystal has 40 MHz, N is 61. What comes out, in MHz?", 2440, "", "40 × 61 = <b>2,440</b>. That's inside the Wi-Fi band.")),
      card("Quick or clean", `<p>A wide loop locks fast, but lets the crystal's noise through. A narrow one is slow, but lets the VCO wander. The best is where both noises are equal.</p>`,
        choice("A radio jumps to another channel 1,600 times a second. What does it need?", ["A wide loop", "A narrow loop"], 0, "It has less than 0.6 ms for each jump, and that includes talking.")),
      card("Between the numbers", `<p>N is a whole number. For 868.3 MHz from 1 MHz, count to 868 seven times out of ten, and to 869 three times. The mean is right. So that no hum arises from the pattern, a small circuit mixes it up (sigma-delta).</p>`,
        plain("N is 100 for 3 out of 4 times, and 101 otherwise. The reference is 24 MHz. What comes out, in MHz?", 2406, "", "100.25 × 24 = <b>2,406</b>.", { tol: 0.0005 })),
      worked("clapping along", [
        ["The leader: a flash every 800 ms. My first guess: 1000 ms", mine], ["Flash seen when I'm at 0.8 of my beat: I'm 0.2 behind", meas], ["Phase: go forward by half of that at once", sum], ["Period: 10% of 0.2: 2% shorter, so 980 ms", sum], ["After about ten flashes: 803 ms, and always in step", meas], ["The leader hides: I go on alone, for minutes", ""]]),
      ask(plain("LO = 2,402 MHz, IF = 2 MHz, and I want 2,404. Where's the image, in MHz?", 2400, "", "2,402 − 2 = <b>2,400</b>.", { tol: 0.00005 })),
      card("Fault finding: two tones too many", `<p>On the analyzer, 1 MHz to the left and right of your clean tone stand two small ones.</p>`,
        choice("Where do they come from?", ["From the comparison with the crystal, 1 million times a second", "From a neighbour"], 0, "They're called spurs. A narrower loop filter pushes them down.")),
      lab("deg-rfs3", "lock on", `<p>Simulate the loop in a radio chip. Then let an Uno pick up a blinking beat, and keep it in the dark.</p>`),
      reading("t", "How many µs does the loop with 10 kHz need?", "", 68, 74),
      compare("t", "until it's locked", 71, "", "With 100 kHz it takes 6, but the tone is ten times rougher."),
      practice],
    gens: [
      () => { const f = M.pick([433.9, 868.3, 915.2]), i = M.pick([2, 10.7]); return plain(`You want ${f} MHz at an IF of ${i} MHz, with the oscillator below. Where's the image, in MHz?`, f - 2 * i, "", `${f} − 2 × ${i} = <b>${(f - 2 * i).toFixed(1)}</b>.`, { tol: 0.0001 }); },
      () => { const r = M.pick([10, 16, 26, 40]), n = M.int(20, 95); return whole(`Reference ${r} MHz, N = ${n}. What comes out, in MHz?`, r * n, `<b>${r * n}</b>.`); },
      () => { const n = M.int(60, 120), k = M.pick([0.25, 0.5, 0.2, 0.75]); return plain(`N is ${n + 1} for ${k * 100}% of the time and ${n} otherwise. What's the mean?`, n + k, "", `<b>${n + k}</b>.`, { tol: 0.0005 }); },
      () => { const e = M.pick([0.1, 0.2, 0.3]), k = M.pick([0.3, 0.5]); return plain(`A lamp is ${e} of a beat ahead. It corrects ${k * 100}% at once. How far ahead is it then?`, e * (1 - k), "", `${e} × ${r3(1 - k)} = <b>${r3(e * (1 - k))}</b>.`); },
      () => { const L = M.pick([2.2, 4.7, 10]), C = M.pick([2.2, 3.3, 4.7]), f = 1 / (2 * PI * Math.sqrt(L * 1e-9 * C * 1e-12)) / 1e6; return plain(`A coil of ${L} nH with ${C} pF: at how many MHz do they swing?`, f, "", `1 ÷ (2π√(LC)) = <b>${r3(f)}</b>.`, { tol: 0.03 }); },
      () => oneOf([["What does a PLL compare?", ["Phases", "Voltages of two batteries"], 0, "Who's ahead?"], ["What does a mixer do?", ["It multiplies two signals", "It adds them up"], 0, "Adding gives no new frequencies."], ["The crystal is wrong by 10 ppm. By how much is the output wrong?", ["10 ppm", "10 ppm × N"], 0, "As a share it's the same. In Hz it's N times as much."]])
    ] });

  // ---------- Unit 4 ----------
  G.add("rfs", 4, {
    icon: "🗼", summary: "From the chip into the air, within the law. Filters, amplifiers, antennas, and whether it'll get there.",
    formulas: [
      { f: "loss = 20 log₁₀(4π d f ÷ c)", says: "Free space, in dB.", ex: "868 MHz, 100 m: 71 dB" },
      { f: "arrives = power + gains − losses", says: "All in dB.", ex: "" },
      { f: "λ/4 ≈ 71 ÷ f", says: "Length of a simple wire antenna, in m, f in MHz.", ex: "868: 82 mm" }],
    steps: [
      card("First the law", `<p>The air belongs to everybody, so there are rules: <b>where</b> you may send, <b>how strong</b>, and for <b>how long</b>. In the UK, small devices at 868.0 to 868.6 MHz may send with 25 mW, and for 1% of the time.</p><p>So use a <b>tested module</b> with its own antenna, as it was sold. Build filters and amplifiers in simulation.</p>`,
        plain("1% of the time: how many seconds in an hour?", 36, "", "3,600 ÷ 100 = <b>36</b>.")),
      card("Strong and wasteful", `<p>A power amplifier has a choice. <b>Class A:</b> clean, but it burns at least half of the power. <b>Class C or E:</b> up to 80% useful, but it cuts the wave. That's fine if your message is in the <b>frequency</b>, but not if it's in the <b>height</b> of the wave.</p>`,
        choice("LoRa and FM have a constant height. Which amplifier may they use?", ["A wasteful clean one", "A cutting, efficient one"], 1, "So their batteries last longer.")),
      card("Keep the harmonics in", `<p>A cut wave contains 2f, 3f, 4f. A <b>low-pass filter</b> holds them back: coils in the way, capacitors to ground, in turns. Each part more makes the slope steeper by 6 dB for each doubling, and costs a bit of signal.</p>`,
        choice("Your second harmonic is 4 dB too strong. What do you do?", ["Take two parts more", "Send with more power"], 0, "From 3 to 5 parts: here 20 dB less.")),
      card("It only gets thinner", `<p>In free space, nothing is lost. The power spreads over an ever larger sphere. Twice the distance: a quarter, or <b>−6 dB</b>. Walls, trees and people come on top, and near the ground it's often −12 dB.</p>`,
        plain("At 100 m, −50 dBm arrive in open space. How strong is it at 400 m? Give dBm without the minus sign.", 62, "", "Two doublings: 12 dB. <b>−62</b>.", { tol: 0.01 })),
      card("Antennas look somewhere", `<p>An upright wire sends all round, but not upwards. Gain doesn't mean more power, but <b>more in one direction</b>. And both antennas should stand the same way: crossed, you lose 20 dB.</p>`,
        choice("Two badges talk badly when one is lying on its side. Why?", ["The antennas are crossed", "The battery is upside down"], 0, "Wearables turn all the time. So plan some reserve.")),
      card("Reserve", `<p>Works out exactly? Then it fails half of the time: people walk by, echoes cancel. Keep <b>10 to 20 dB</b> in reserve. If you have less, use a slower message, before you think of more power.</p>`,
        plain("−92 dBm arrive, and the radio needs −105. How many dB of reserve?", 13, "", "105 − 92 = <b>13</b>.")),
      worked("from hill to hill, 2 km", [
        ["Sends: 14 dBm (25 mW)", sheet], ["Two antennas with 2 dBi: +4", sheet], ["Free space at 868 MHz: 20 log(4π × 2000 × 868×10⁶ ÷ 3×10⁸) = 97 dB", sum], ["Arrives: 14 + 4 − 97 = −79 dBm", sum], ["LoRa needs −123. Reserve: 44 dB", sum], ["Through a village, 30 dB more are lost. Still 14 dB of reserve", ""]]),
      ask(plain("Sends 10 dBm, antennas +2 in all, loss 95 dB. What arrives? Give dBm without the minus sign.", 83, "", "10 + 2 − 95 = <b>−83</b>.")),
      card("Fault finding: 5 metres, that's all", `<p>Your wearable reaches 5 m on your body, but 80 m on the table.</p>`,
        choice("What's the main reason?", ["Your body swallows it and detunes the antenna", "Table wood helps"], 0, "Put the antenna 5 to 10 mm away from the skin, on the outside, and match it there.")),
      lab("deg-rfs4", "out into the air", `<p>Design a harmonic filter, plan a link, and find out where your board's antenna is deaf.</p>`),
      reading("v", "What arrives from hill to hill? Type it without the minus sign.", "", 78, 80),
      compare("v", "2 km, in −dBm", 79, "", "The simple radio needs −100: a reserve of 21 dB."),
      practice],
    gens: [
      () => { const f = M.pick([433, 868, 2450]), d = M.pick([10, 100, 500, 2000]), v = 20 * Math.log10(4 * PI * d * f * 1e6 / 299792458); return plain(`How many dB are lost over ${d} m of free space at ${f} MHz?`, v, "", `20 log₁₀(4π × ${d} × ${f}×10⁶ ÷ 3×10⁸) = <b>${r3(v)}</b>.`); },
      () => { const p = M.pick([0, 10, 14, 20]), g = M.pick([0, 2, 4]), l = M.pick([80, 95, 110]); return plain(`Sends ${p} dBm, antennas +${g} dB in all, loss ${l} dB. What arrives? Give dBm without the minus sign.`, l - p - g, "", `${p} + ${g} − ${l} = <b>−${l - p - g}</b>.`); },
      () => { const f = M.pick([169, 433, 868, 915, 2450]), v = 0.95 * 299792.458 / f / 4; return plain(`How long is a quarter-wave wire for ${f} MHz, in mm (71,200 ÷ f)?`, v, "", `71,200 ÷ ${f} = <b>${r3(v)}</b>.`, { tol: 0.02 }); },
      () => { const n = M.int(1, 4), a = M.pick([40, 50, 60]); return plain(`−${a} dBm arrive in open space. You go ${2 ** n} times as far. What arrives now? Give dBm without the minus sign.`, a + 20 * Math.log10(2 ** n), "", `${n} doubling${n > 1 ? "s" : ""} of 6 dB: <b>−${r3(a + 20 * Math.log10(2 ** n))}</b>.`, { tol: 0.01 }); },
      () => { const w = M.pick([2, 10, 25, 100, 500]); return plain(`${w} mW: how many dBm?`, dB(w), "", `10 log₁₀(${w}) = <b>${r3(dB(w))}</b>.`, { tol: 0.03 }); },
      () => oneOf([["Twice the power: how much further in free space?", ["1.4 times", "Twice"], 0, "√2. And your battery is empty twice as soon."], ["What does an antenna gain of 6 dBi mean?", ["More in one direction, less in the others", "It makes power"], 0, "It's like the mirror in a torch."], ["Who may sell a transmitter?", ["Someone who has had it tested and marked", "Anyone"], 0, "UKCA or CE, with papers behind it."]])
    ] });
})();
