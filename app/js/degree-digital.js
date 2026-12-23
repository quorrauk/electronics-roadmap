// Degree, Year 1: Digital Electronics and Computer Architecture (eight units). Step format: see maths-data.js.
(function () {
  const M = EB.M, G = EB.DEGREE, eng = (x, u) => M.eng(x, u), r3 = (x) => M.round(x, 3);
  const sum = "🧮 worked out", part = "🏷️ on the part", pick = "🎯 your choice";
  const calc = (q, a, unit, working, more) => Object.assign({ kind: "calc", q, a, unit, tol: 0.02, working }, more || {});
  const plain = (q, a, unit, working, more) => Object.assign({ kind: "plain", q, a, unit, tol: 0.02, working }, more || {});
  const whole = (q, a, working) => ({ kind: "plain", q, a, unit: "", exact: true, working });
  const choice = (q, options, answer, why) => ({ kind: "choice", q, options, answer, why });
  const recap = (ids) => `<p class="hint">Rusty? Go back to ${ids.map(([id, t]) => `<a href="${G.mathsHref(id)}">${t}</a>`).join(" or ")} first.</p>`;
  const lab = (id, title, html) => ({ t: "card", title: `Lab: ${title}`, html: `${html}<p><a class="btn" href="${G.buildHref(id)}">🛠️ Open the step-by-step build</a></p><p class="hint">Make your prediction before you build. Come back here with your reading.</p>` });
  const practice = { t: "practice", title: "Problem sheet" };
  const bin = (n, w) => (n >>> 0).toString(2).padStart(w, "0"), neg = (n) => String(n).replace("-", "−");

  // ---------- Unit 1 ----------
  G.add("dig", 1, {
    icon: "➖", summary: "How a chip that only knows 0 and 1 stores negative numbers, fractions and text, and what happens when they don't fit.",
    formulas: [
      { f: "n bits, unsigned: 0 to 2ⁿ − 1 · signed: −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1", says: "The same bits, read in two ways.", ex: "8 bits: 0 to 255, or −128 to 127" },
      { f: "−x = flip every bit, then add 1", says: "Two's complement.", ex: "5 = 0000 0101 → −5 = 1111 1011" },
      { f: "Fixed point: value = integer ÷ 2^f", says: "f bits after the point.", ex: "0001 1000 with f = 4 → 24 ÷ 16 = 1.5" }],
    steps: [
      { t: "card", title: "Bits mean what you say they mean", html: `<p>1000 0010 is just eight wires, some high and some low. Read as an unsigned number it's 130. Read as a signed one it's −126. Read as part of a picture it's a shade of grey. The bits don't know. <b>You</b> choose, and every part of the design has to agree.</p>${recap([["l1", "Binary and hex"]])}`,
        q: whole("How many different values can 10 bits hold?", 1024, "2¹⁰ = <b>1,024</b>: 0 to 1,023, as in the Uno's converter.") },
      { t: "card", title: "Two's complement", html: `<p>For signed numbers, make the <b>top bit negative</b>. In 8 bits the places are worth −128, 64, 32, 16, 8, 4, 2 and 1.</p><p>1111 1011 = −128 + 64 + 32 + 16 + 8 + 2 + 1 = <b>−5</b>. If the top bit is 1, the number is negative.</p>`,
        q: choice("What's 1000 0000 as a signed 8-bit number?", ["−128", "−0", "128"], 0, "Only the −128 place is set. There's no “minus zero” in this system, and that's a big part of why everyone uses it.") },
      { t: "worked", title: "Worked example: make −5", lines: [
        ["Write 5 in 8 bits: 0000 0101", ""], ["Flip every bit: 1111 1010", sum], ["Add 1: <b>1111 1011</b>", sum], ["Check: add 5 to it. 0000 0101 + 1111 1011 = 1 0000 0000", sum], ["The 9th bit falls off the end and leaves 0. And 5 + (−5) = 0 ✓", sum], ["So one adder can add <b>and</b> subtract, with no special cases.", sum]] },
      { t: "bits", title: "Your turn: −20", ask: "Set the bits to make <b>−20</b> in 8-bit two's complement. Write 20, flip, add 1.", target: 0xEC, why: "20 = 0001 0100. Flipped: 1110 1011. Plus 1: 1110 1100 = 0xEC." },
      { t: "card", title: "Overflow and wrapping", html: `<p>Add 1 to 127 (0111 1111) and you get 1000 0000, which is −128. The number line is really a <b>circle</b>.</p><p>With signed numbers, <b>overflow</b> happened if two numbers with the same sign gave an answer with the other sign. Adding a positive to a negative can never overflow.</p>`,
        q: whole("An unsigned 8-bit counter is at 250 and counts up 10 more. What does it read?", 4, "260 − 256 = <b>4</b>.") },
      { t: "card", title: "Making a number wider", html: `<p>To copy a signed 8-bit number into 16 bits, fill the new places with copies of the <b>sign bit</b>: 1111 1011 becomes 1111 1111 1111 1011, still −5. That's <b>sign extension</b>. Fill with zeros by mistake and −5 turns into 251.</p>`,
        q: choice("A sensor sends −2 as 1111 1110. Your code shows 254. What went wrong?", ["The sensor is broken", "The byte was read as unsigned", "The bits arrived backwards"], 1, "Same bits, wrong reading. Put it in an int8_t.") },
      { t: "card", title: "Fractions: fixed and floating point", html: `<p><b>Fixed point:</b> agree that the last few bits are after the point. With 4 of them, each step is 1 ÷ 16. It's fast, and exact in steps.</p><p><b>Floating point</b> (float) stores a sign, a power of 2 and 23 bits of digits, like scientific notation. It covers a huge range, with about 7 significant digits. It can't store 0.1 exactly, any more than decimals can store ⅓.</p><p class="hint">Never test two floats with ==. Test whether they're close.</p>`,
        q: plain("0011 0100 is fixed point with 4 bits after the point. What's its value?", 3.25, "", "0011 0100 = 52. 52 ÷ 16 = <b>3.25</b>.", { tol: 0.001 }) },
      { t: "card", title: "Fault finding: the 32-second bug", html: `<p>A sketch keeps the time in an <code>int</code> from millis(). It works for 32 seconds and then every time is negative.</p>`,
        q: choice("Why 32 seconds?", ["The Uno's clock drifts", "An Uno's int is 16 bits, so the biggest value is 32,767 ms", "millis() restarts"], 1, "One more millisecond and it wraps to −32,768. Use unsigned long, which lasts 49.7 days.") },
      lab("deg-d5", "signed numbers on LEDs", `<p>Type any number and see its two's complement pattern on eight LEDs. Then type one that doesn't fit.</p>`),
      { t: "measure", id: "u", ask: "You typed −5. What unsigned number did the same bits make?", unit: "", min: 200, max: 255 },
      { t: "compare", label: "−5 read as unsigned", pred: () => 251, meas: (v) => v.u, unit: "", explain: "256 − 5 = 251. A negative number −x always looks like 2ⁿ − x." },
      practice],
    gens: [
      () => { const n = M.int(1, 120); return whole(`−${n} in 8-bit two's complement. What unsigned number do the same bits make?`, 256 - n, `256 − ${n} = <b>${256 - n}</b>, which is ${bin(256 - n, 8)}.`); },
      () => { const n = M.int(129, 254); return whole(`${bin(n, 8)} is a signed 8-bit number, so it's negative. How far below zero is it?`, 256 - n, `Flip and add 1: ${bin(256 - n, 8)} = ${256 - n}. So it's −<b>${256 - n}</b>.`); },
      () => { const a = M.int(200, 250), b = M.int(60, 100); return whole(`Unsigned 8-bit: ${a} + ${b}. What's stored?`, (a + b) % 256, `${a + b} − 256 = <b>${(a + b) % 256}</b>.`); },
      () => { const f = M.pick([2, 3, 4]), n = M.int(5, 60); return plain(`${bin(n, 8)} is fixed point with ${f} bits after the point. Value?`, n / 2 ** f, "", `${n} ÷ ${2 ** f} = <b>${n / 2 ** f}</b>.`, { tol: 0.001 }); },
      () => { const b = M.pick([6, 8, 10, 12]); return whole(`What's the biggest signed number that fits in ${b} bits?`, 2 ** (b - 1) - 1, `2^${b - 1} − 1 = <b>${2 ** (b - 1) - 1}</b>.`); },
      () => { const a = M.pick([[100, 50], [-100, -50], [60, 40], [-90, 30], [127, 1], [-128, 127]]), s = a[0] + a[1], o = s > 127 || s < -128; return choice(`Signed 8-bit: ${neg(a[0])} + ${neg(a[1])}. Does it overflow?`, ["Yes", "No"], o ? 0 : 1, `The true answer is ${neg(s)}, and the range is −128 to 127.`); }
    ] });

  // ---------- Unit 2 ----------
  G.add("dig", 2, {
    icon: "🚪", summary: "Turn a rule in words into the smallest circuit that does it, and check every case.",
    formulas: [
      { f: "A + AB = A · A + A′B = A + B", says: "The two simplifications you'll use most.", ex: "C·N′ + C·N·S = C·(N′ + S)" },
      { f: "(AB)′ = A′ + B′ · (A + B)′ = A′B′", says: "De Morgan: break the bar, change the sign.", ex: "OR from NANDs" },
      { f: "Karnaugh map: group 1s in blocks of 1, 2, 4, 8", says: "Every doubling of a block removes one input.", ex: "A block of 4 in a 4-input map leaves 2 inputs" }],
    steps: [
      { t: "card", title: "From words to a table", html: `<p>“The door opens if the inside button is pressed. By day, any card opens it. At night, only a staff card does.”</p><p>Name the inputs: <b>B</b> button, <b>C</b> card, <b>N</b> night, <b>S</b> staff card. Four inputs make 16 rows. Write the output for <b>every</b> row, even the silly ones. That's where bugs hide.</p>${recap([["l2", "Gates and truth tables"], ["l3", "Boolean algebra"]])}`,
        q: whole("How many rows does a truth table with 5 inputs have?", 32, "2⁵ = <b>32</b>.") },
      { t: "card", title: "Sum of products", html: `<p>Every table can be turned into a circuit by the same recipe. For each row with a 1, AND together all the inputs, with a NOT (′) on the ones that are 0. Then OR all those together.</p><p>It always works. It's hardly ever the smallest.</p>`,
        q: choice("A row has A = 1, B = 0 and C = 1, with output 1. What's its product term?", ["A·B·C", "A·B′·C", "A′·B·C′"], 1, "NOT goes on the input that's 0.") },
      { t: "worked", title: "Worked example: shrink the door lock", lines: [
        ["In words: L = B + C·N′ + C·N·S", ""], ["Take out C: L = B + C·(N′ + N·S)", sum], ["N′ + N·S = N′ + S, because if N′ is 0 then N is 1 already", sum], ["<b>L = B + C·(N′ + S)</b>", sum], ["In words again: “button, or a card when it isn't night or the card is staff”. It reads well, and that's a good sign.", sum], ["Two ORs, an AND and a NOT, in place of two ANDs of different sizes, a big OR and a NOT.", sum]] },
      { t: "truth", title: "Check the hard part", ins: ["C", "N", "S"], label: "C · (N′ + S)", f: (c, n, s) => c & ((1 - n) | s), html: `<p>Fill it in: 1 when there's a card <b>and</b> it's either day or a staff card.</p>`, why: "Only one of the four card rows gives 0: an ordinary card at night." },
      { t: "card", title: "Karnaugh maps", html: `<p>A <b>Karnaugh map</b> is the truth table folded into a square, with neighbours that differ in just one input. The columns run 00, 01, <b>11, 10</b>. The edges wrap round too.</p><p>Draw the biggest blocks of 1s you can, of size 1, 2, 4 or 8. In a block, any input that changes doesn't matter and drops out. Blocks may overlap.</p>`,
        q: whole("In a 4-input map, you find a block of eight 1s. How many inputs are left in its term?", 1, "8 = 2³, so three inputs drop out, and 4 − 3 = <b>1</b>.") },
      { t: "card", title: "Don't cares", html: `<p>Some rows can never happen. A decimal digit in 4 bits is never 10 to 15. Mark those rows <b>X</b> and count each one as 1 or 0, whichever makes your blocks bigger.</p>`,
        how: "Be sure it really can't happen. A faulty sensor may do what a working one never does.",
        q: choice("You marked “both limit switches pressed” as don't-care. A wire breaks and both read as pressed. What does the motor do?", ["It stops, for safety", "Whatever your blocks happened to give", "Nothing"], 1, "For anything that can hurt someone, choose a safe output for “impossible” rows.") },
      { t: "card", title: "All from one kind of gate", html: `<p>NAND can make every other gate, and chips come with four gates of one kind. So by De Morgan: <b>AB + CD = ((AB)′ · (CD)′)′</b>. That's NAND, NAND, then NAND.</p><p>Replace every AND and OR in a sum of products with a NAND, and nothing changes. Single inputs that go straight into the OR need a NOT.</p><p>Our lock needs B′. A button that connects to ground when pressed gives B′ for free, so the whole lock fits in <b>one</b> 74HC00.</p>`,
        q: whole("S′ = NAND(S, S). x = NAND(N, S′). y = NAND(C, x). L = NAND(B′, y). How many NAND gates is that?", 4, "<b>4</b>: exactly one 74HC00 chip.") },
      { t: "card", title: "Fault finding: the flicker", html: `<p>L = A·S + B·S′ picks between two inputs. A and B are both 1, so L should stay at 1 when S changes. A scope shows a 10 ns dip.</p>`,
        q: choice("Why?", ["A bad chip", "S′ comes a moment later than S, so for an instant both terms are 0", "Noise from the supply"], 1, "It's called a static hazard. Adding the overlapping term A·B covers the gap. In clocked designs you just wait for things to settle, as Unit 5 shows.") },
      lab("deg-d1", "door lock on one chip", `<p>Wire the lock with four NAND gates. An Arduino then tries all 16 cases and tells you which rows are wrong.</p>`),
      { t: "measure", id: "n", ask: "In how many of the 16 rows does the lock open?", unit: "", min: 8, max: 14 },
      { t: "compare", label: "rows that open", pred: () => 11, meas: (v) => v.n, unit: "", explain: "All 8 rows with the button pressed, plus 3 of the 8 without it: 11." },
      practice],
    gens: [
      () => { const n = M.int(2, 7); return whole(`How many rows does a truth table with ${n} inputs have?`, 2 ** n, `2^${n} = <b>${2 ** n}</b>.`); },
      () => { const [q, o, a, w] = M.pick([["A + A·B", ["A", "B", "A·B"], 0, "If A is 1 it's 1 already. If A is 0 then A·B is 0 too."], ["A + A′·B", ["A", "A + B", "A·B"], 1, "If A is 0 the output follows B."], ["A·B + A·B′", ["A", "B", "1"], 0, "A·(B + B′) = A·1 = A."], ["(A′ + B′)′", ["A·B", "A + B", "A′·B′"], 0, "De Morgan: break the bar, change the sign."], ["A·(A + B)", ["B", "A·B", "A"], 2, "A·A + A·B = A + A·B = A."], ["A·A′ + B", ["B", "1", "A + B"], 0, "A·A′ is always 0."]]); return choice(`Simplify ${q}.`, o, a, w); },
      () => { const n = M.pick([3, 4]), k = M.int(1, n - 1); return whole(`In a ${n}-input Karnaugh map, a block of ${2 ** k} leaves how many inputs in its term?`, n - k, `${2 ** k} = 2^${k}, so ${k} drop out: ${n} − ${k} = <b>${n - k}</b>.`); },
      () => { const [n, f, w] = M.pick([["A·B + C", (a, b, c) => (a & b) | c, "C gives 4 rows, and A·B adds one more."], ["A + B + C", (a, b, c) => a | b | c, "Only 000 gives 0."], ["A·(B + C)", (a, b, c) => a & (b | c), "A must be 1, and 3 of the 4 other rows work."], ["A ⊕ B ⊕ C", (a, b, c) => a ^ b ^ c, "An odd number of 1s: half the rows."], ["(A·B·C)′", (a, b, c) => 1 - (a & b & c), "Only 111 gives 0."]]); let t = 0; for (let i = 0; i < 8; i++) t += f(i >> 2 & 1, i >> 1 & 1, i & 1); return whole(`${n}. In how many of its 8 rows is the output 1?`, t, `${w} So <b>${t}</b>.`); },
      () => { const [g, n, w] = M.pick([["NOT", 1, "Join both inputs."], ["AND", 2, "NAND, then NOT."], ["OR", 3, "NOT each input, then NAND."], ["XOR", 4, "A well-known arrangement of four."]]); return whole(`How many 2-input NAND gates does it take to make ${g}?`, n, `${w} <b>${n}</b>.`); }
    ] });

  // ---------- Unit 3 ----------
  G.add("dig", 3, {
    icon: "🔬", summary: "Inside a gate: two kinds of switch, real voltages, real delays and real power.",
    formulas: [
      { f: "Noise margin high = V(OH) − V(IH) · low = V(IL) − V(OL)", says: "How much noise the link can take.", ex: "4.9 − 3.5 = 1.4 V" },
      { f: "P = C × V² × f", says: "The power it takes to keep switching.", ex: "20 pF, 5 V, 1 MHz → 0.5 mW" },
      { f: "Fan-out = output current ÷ input current", says: "How many inputs one output can drive.", ex: "CMOS inputs take almost none, so speed is the limit" },
      { f: "Total delay = sum of gate delays along the path", says: "The slowest path decides.", ex: "4 gates × 9 ns = 36 ns" }],
    steps: [
      { t: "card", title: "Two switches that never agree", html: `<p>A CMOS inverter is a <b>P-MOSFET</b> up to the supply and an <b>N-MOSFET</b> down to ground, with their gates joined. A high input turns the N on and the P off, so the output is pulled low. A low input does the opposite.</p><p>In either state one of them is off, so no current flows through. That's why a chip with billions of them doesn't melt.</p>`,
        q: choice("When does an inverter draw current from the supply?", ["All the time", "Only while its output is changing", "Only when the output is high"], 1, "For an instant both are partly on, and the next stage's capacitance has to be filled or emptied.") },
      { t: "card", title: "A NAND from four", html: `<p>For NAND, put two N switches <b>in series</b> to ground: both must be on to pull the output low. Put two P switches <b>in parallel</b> to the supply: either one can pull it high.</p><p>Series below, parallel above. For NOR it's the other way round. An AND gate is a NAND followed by an inverter, so it needs 6 transistors where a NAND needs 4.</p>`,
        q: whole("How many transistors are there in a 3-input CMOS NAND?", 6, "Three in series and three in parallel: <b>6</b>.") },
      { t: "card", title: "What counts as a 1?", html: `<p>For a 74HC chip on 5 V, an input <b>above 3.5 V</b> (V<sub>IH</sub>) is surely a 1 and one <b>below 1.5 V</b> (V<sub>IL</sub>) is surely a 0. In between, there's no promise at all.</p><p>Its outputs are much better than that: about 4.9 V and 0.1 V. The gap between the two is the <b>noise margin</b>.</p>`,
        q: calc("The output low is 0.1 V and V<sub>IL</sub> is 1.5 V. What's the low noise margin?", 1.4, "V", "1.5 − 0.1 = <b>1.4 V</b>. That much noise can be added and it's still a 0.") },
      { t: "worked", title: "Worked example: can a 3.3 V chip drive a 5 V one?", lines: [
        ["An ESP32's output high is about 3.2 V. The 74HC chip runs on 5 V.", part], ["V<sub>IH</sub> = 0.7 × 5 = 3.5 V", part], ["Margin: 3.2 − 3.5 = <b>−0.3 V</b>. No promise that it works.", sum], ["A 74HC<b>T</b> chip has V<sub>IH</sub> = 2.0 V", part], ["Margin: 3.2 − 2.0 = <b>+1.2 V</b>. Good.", sum], ["That's why the parts list for a strip of 5 V LEDs says 74AHCT125 and not 74HC125.", sum]] },
      { t: "card", title: "Speed: gates take time", html: `<p>Every gate drives the capacitance of the next one through its own resistance, so its output arrives late. That's the <b>propagation delay</b>, about 9 ns for 74HC at 5 V and picoseconds inside a modern processor. A longer wire or more inputs means more capacitance and more delay.</p>`,
        q: calc("A signal goes through 5 gates, each 9 ns. How long does it take?", 45e-9, "s", "5 × 9 = <b>45 ns</b>.") },
      { t: "build", title: "Build it: the power of switching", spec: { target: "P", unit: "W", vars: { C: { v: 20e-12, u: "F", show: "20 pF" }, V: { v: 5, u: "V" }, f: { v: 1e6, u: "Hz", show: "1 MHz" } }, ops: ["+", "−", "×", "÷", "(", ")", "²"], solution: "C × V² × f", placeholder: "C * V^2 * f", why: "0.5 mW for one output. V is squared, so running at 3.3 V in place of 5 V cuts it to 44%. That's why processors keep going down in voltage." } },
      { t: "card", title: "Inputs must never float", html: `<p>A CMOS input is a tiny capacitor with nothing connected to it. Leave it open and it drifts to any voltage, picks up hum, and may sit halfway with both transistors partly on, which heats the chip.</p><p>Tie every unused input to ground or to the supply. Leave unused <b>outputs</b> open.</p>`,
        q: choice("A circuit works when you hold your hand near it and stops when you walk away. What do you look for?", ["A flat battery", "An input with nothing connected", "A chip in backwards"], 1, "Your body carries mains hum, and a floating input picks it up.") },
      { t: "card", title: "Slow edges and Schmitt triggers", html: `<p>Creep through the halfway point slowly, and tiny noise makes the output flip many times. A <b>Schmitt trigger</b> input (74HC14) has two switching levels: a higher one going up, and a lower one coming down. Noise smaller than the gap can't flip it back.</p>`,
        q: calc("A Schmitt input switches at 2.9 V going up and 1.9 V going down. How much noise can it ignore?", 1, "V", "The gap (hysteresis) is 2.9 − 1.9 = <b>1.0 V</b>.") },
      lab("deg-d6", "find the switching point", `<p>Sweep an inverter's input from 0 to 5 V and plot its output. See the cliff in the middle, and measure your own noise margins.</p>`),
      { t: "measure", id: "v", ask: "At what input voltage did your inverter's output cross halfway?", unit: "V", min: 1.8, max: 3.2 },
      { t: "compare", label: "switching point", pred: () => 2.5, meas: (v) => v.v, unit: "V", explain: "Near half the supply for a 74HC chip. The exact point varies from chip to chip, so datasheets only promise 1.5 V and 3.5 V. Never design for the middle." },
      practice],
    gens: [
      () => { const n = M.int(3, 9), d = M.pick([5, 7, 9, 15]); return calc(`A path of ${n} gates, ${d} ns each. Total delay?`, n * d * 1e-9, "s", `${n} × ${d} = <b>${n * d} ns</b>.`); },
      () => { const c = M.pick([10, 20, 50]), v = M.pick([1.8, 3.3, 5]), f = M.pick([1, 8, 16]); return calc(`${c} pF switched between 0 and ${v} V, ${f} million times a second. Power?`, c * 1e-12 * v * v * f * 1e6, "W", `C × V² × f = <b>${eng(c * 1e-12 * v * v * f * 1e6, "W")}</b>.`); },
      () => { const v = M.pick([3, 3.3, 4.5, 5, 6]); return calc(`A 74HC chip runs on ${v} V. Its V<sub>IH</sub> is 0.7 × the supply. What is that?`, 0.7 * v, "V", `0.7 × ${v} = <b>${r3(0.7 * v)} V</b>.`); },
      () => { const oh = M.pick([3.2, 4.4, 4.9]), ih = M.pick([2, 2.4, 3]); return calc(`Output high ${oh} V, V<sub>IH</sub> ${ih} V. High noise margin?`, oh - ih, "V", `${oh} − ${ih} = <b>${r3(oh - ih)} V</b>.`); },
      () => { const [g, n] = M.pick([["2-input NAND", 4], ["2-input NOR", 4], ["2-input AND", 6], ["inverter", 2], ["4-input NAND", 8], ["3-input NOR", 6]]); return whole(`How many transistors are there in a CMOS ${g}?`, n, `Two for each input${g === "2-input AND" ? ", plus an inverter" : ""}: <b>${n}</b>.`); },
      () => { const v = M.pick([3.3, 2.5, 1.8]); return plain(`You move a design from 5 V to ${v} V. What percentage of the switching power is left?`, v * v / 25 * 100, "%", `(${v} ÷ 5)² = <b>${r3(v * v / 25 * 100)}%</b>.`); }
    ] });

  // ---------- Unit 4 ----------
  G.add("dig", 4, {
    icon: "🧮", summary: "The standard blocks: pick one of many, add and subtract, and remember.",
    formulas: [
      { f: "Multiplexer with 2ⁿ inputs needs n select lines", says: "A switch controlled by a number.", ex: "8 inputs → 3 lines" },
      { f: "sum = A ⊕ B ⊕ Cin · Cout = AB + Cin(A ⊕ B)", says: "One column of an addition.", ex: "1 + 1 + 1 = 11₂" },
      { f: "A − B = A + B′ + 1", says: "Flip B with XOR gates and set carry in to 1.", ex: "One wire turns an adder into a subtractor" },
      { f: "Memory: 2^(address bits) × data bits", says: "Rows × columns.", ex: "10 address, 8 data → 8,192 bits" }],
    steps: [
      { t: "card", title: "Multiplexers and decoders", html: `<p>A <b>multiplexer</b> picks one of many inputs, chosen by a number on its select lines. A <b>decoder</b> does the reverse: a number in, and just one of many outputs turns on.</p><p>They're everywhere in a processor: “which register do you want?” is a multiplexer.</p>`,
        q: whole("How many select lines does a 16-to-1 multiplexer need?", 4, "2⁴ = 16, so <b>4</b>.") },
      { t: "card", title: "A multiplexer can be any gate", html: `<p>Connect a truth table's output column to the inputs of a multiplexer, and its input names to the select lines. It now <b>is</b> that truth table. Change the column and you have a different gate.</p><p>FPGA chips are thousands of these little tables, called LUTs, with wires you can program.</p>`,
        q: whole("How many bits does it take to fill in a 4-input lookup table?", 16, "One for each row: 2⁴ = <b>16</b>.") },
      { t: "truth", title: "One column of a sum", ins: ["A", "B", "Cin"], label: "Carry out", f: (a, b, c) => (a & b) | (c & (a ^ b)), html: `<p>A <b>full adder</b> adds three bits: A, B and the carry from the column to the right. Fill in the carry out.</p>`, why: "It's 1 when at least two of the inputs are 1. The sum bit is A ⊕ B ⊕ Cin: 1 when an odd number of them are." },
      { t: "worked", title: "Worked example: one wire to subtract", lines: [
        ["Work out 5 − 3 in 4 bits, using only an adder.", ""], ["−3 = flip 0011, then add 1 = 1100 + 1", sum], ["XOR with 1 flips a bit, and XOR with 0 leaves it alone", sum], ["So one SUB wire goes to an XOR gate on every B bit, and to the carry in", pick], ["0101 + 1100 + 1 = 1 0010", sum], ["Drop the 5th bit: 0010 = <b>2</b> ✓", sum]] },
      { t: "card", title: "The overflow light", html: `<p>In signed arithmetic, two inputs of the same sign can't give an answer of the other sign. If they do, it didn't fit. With b as the B bit <b>after</b> the XOR gate:</p><p><b>V = (A₃ ⊕ S₃) · (b₃ ⊕ S₃)</b></p><p>The carry out tells you about <b>unsigned</b> overflow. V tells you about <b>signed</b>. They're different questions.</p>`,
        q: choice("4-bit signed: 5 + 4 = 0101 + 0100 = 1001. What do carry out and V show?", ["Carry 0, V = 1", "Carry 1, V = 0", "Both 0"], 0, "9 fits in unsigned 4 bits, so there's no carry. But signed 4 bits only go up to 7, and 1001 reads as −7.") },
      { t: "card", title: "Speed: the carry is slow", html: `<p>In a <b>ripple-carry</b> adder, the top bit has to wait for the carry to walk through every column below it. 32 bits at 2 gate delays each is 64 delays.</p><p><b>Carry look-ahead</b> works out the carries directly from the inputs, using more gates to save time. Trading size for speed like this is most of digital design.</p>`,
        q: calc("Each column delays the carry by 18 ns. How long does a 16-bit ripple adder take?", 288e-9, "s", "16 × 18 = <b>288 ns</b>.") },
      { t: "card", title: "Latches and flip-flops", html: `<p>Two gates that feed each other can hold a bit: a <b>latch</b>. It follows its input for as long as it's enabled.</p><p>A <b>flip-flop</b> is two latches back to back. It copies its input only at the <b>edge</b> of the clock and ignores it at all other times. That makes big designs possible: everything changes together, then settles.</p>`,
        q: choice("You feed a counter's output back to its own input through some gates. Why use flip-flops and not latches?", ["They're cheaper", "A latch that's open would race round the loop many times", "They use less power"], 1, "The edge lets each value through exactly once per tick.") },
      { t: "card", title: "Memory", html: `<p>Put flip-flops in rows, use a decoder to pick a row, and you have a <b>register file</b>. For lots of memory, flip-flops are too big:</p><ul><li><b>SRAM</b>: 6 transistors a bit. Fast.</li><li><b>DRAM</b>: 1 transistor and a tiny capacitor. It leaks, so it has to be refreshed many times a second.</li><li><b>Flash</b>: charge trapped for years, even without power. Slow to write.</li></ul>`,
        q: whole("A memory chip has 11 address lines and 8 data lines. How many bytes does it hold?", 2048, "2¹¹ = <b>2,048</b>, the same as an Uno's RAM.") },
      lab("deg-d2", "adder, subtractor and overflow light", `<p>Design a 4-bit adder and subtractor with an overflow light. Then let an Arduino try all 512 possible sums on it.</p>`),
      { t: "measure", id: "o", ask: "Of the 512 sums, how many should overflow?", unit: "", min: 60, max: 260 },
      { t: "compare", label: "sums that overflow", pred: () => 128, meas: (v) => v.o, unit: "", explain: "128, exactly a quarter: 64 of the additions and 64 of the subtractions." },
      practice],
    gens: [
      () => { const n = M.int(2, 6); return whole(`How many select lines does a ${2 ** n}-to-1 multiplexer need?`, n, `2^${n} = ${2 ** n}, so <b>${n}</b>.`); },
      () => { const a = M.int(1, 7), b = M.pick([1, 2, 3, 4, 5, 6, 7].filter((n) => n !== a)); return whole(`4 bits: A = ${bin(a, 4)}, B = ${bin(b, 4)}, SUB = 1. What do the four sum bits read, as an unsigned number?`, (a - b + 16) % 16, `${a} − ${b} = ${neg(a - b)}${a < b ? `, which is stored as 16 − ${b - a}` : ""} = <b>${(a - b + 16) % 16}</b> (${bin((a - b + 16) % 16, 4)}).`); },
      () => { const a = M.int(8, 14), d = M.pick([1, 4, 8, 16]); return whole(`A memory has ${a} address lines and ${d} data line${d > 1 ? "s" : ""}. How many bits does it hold?`, 2 ** a * d, `2^${a} × ${d} = <b>${2 ** a * d}</b>.`); },
      () => { const w = M.pick([4, 8, 16, 32]), t = M.pick([2, 10, 18]); return calc(`A ${w}-bit ripple-carry adder, ${t} ns a column. Longest delay?`, w * t * 1e-9, "s", `${w} × ${t} = <b>${eng(w * t * 1e-9, "s")}</b>.`); },
      () => { const a = M.pick([[7, 1], [5, 2], [-8, -1], [-4, -4], [6, 3], [-5, 7], [3, 4], [-6, -3]]), s = a[0] + a[1], o = s > 7 || s < -8; return choice(`4-bit signed: ${neg(a[0])} + ${neg(a[1])}. Does the overflow light come on?`, ["Yes", "No"], o ? 0 : 1, `The true answer is ${neg(s)}, and 4 signed bits hold −8 to 7.`); },
      () => { const a = M.int(0, 1), b = M.int(0, 1), c = M.int(0, 1), s = a + b + c; return choice(`Full adder: A = ${a}, B = ${b}, carry in = ${c}. What comes out?`, ["Sum 0, carry 0", "Sum 1, carry 0", "Sum 0, carry 1", "Sum 1, carry 1"], s, `${a} + ${b} + ${c} = ${s}, which is ${bin(s, 2)} in binary: carry, then sum.`); }
    ] });

  // ---------- Unit 5 ----------
  G.add("dig", 5, {
    icon: "🚦", summary: "How fast can a design run, and how do you make hardware that follows a sequence?",
    formulas: [
      { f: "T ≥ t(clk→Q) + t(logic) + t(setup)", says: "One clock tick must fit all three.", ex: "15 + 40 + 15 = 70 ns → 14 MHz" },
      { f: "Hold: t(clk→Q) + t(shortest logic) ≥ t(hold)", says: "New data mustn't arrive too soon.", ex: "A slower clock doesn't fix this one" },
      { f: "n flip-flops hold up to 2ⁿ states", says: "One-hot uses one flip-flop per state.", ex: "5 states → 3 (or 5 one-hot)" }],
    steps: [
      { t: "card", title: "Setup and hold", html: `<p>A flip-flop is like a camera. If something moves while the shutter is open, the photo is a blur. The input must be still for a moment <b>before</b> the clock edge (<b>setup</b>) and a moment <b>after</b> it (<b>hold</b>).</p>`,
        q: choice("The input changes at the same instant as the clock edge. What happens?", ["It always reads 0", "The output might go either way, or hover for a while first", "The flip-flop is damaged"], 1, "The hovering is called metastability. It nearly always ends quickly, but not at any time you can promise.") },
      { t: "worked", title: "Worked example: the fastest clock", lines: [
        ["Two registers with logic between them. Flip-flop: clock to output 15 ns, setup 15 ns.", part], ["The longest path in the logic is 4 gates of 10 ns: 40 ns", part], ["After an edge: 15 ns until the output changes, 40 ns through the logic, and 15 ns still before the next edge", sum], ["15 + 40 + 15 = <b>70 ns</b>", sum], ["1 ÷ 70 ns = <b>14.3 MHz</b>", sum], ["This longest one is the <b>critical path</b>. To go faster, shorten it. Nothing else helps.", sum]] },
      { t: "build", title: "Build it: the fastest clock", spec: { target: "f", unit: "Hz", vars: { tq: { v: 15e-9, u: "s", show: "15 ns" }, tl: { v: 25e-9, u: "s", show: "25 ns" }, ts: { v: 10e-9, u: "s", show: "10 ns" } }, numbers: ["1"], solution: "1 ÷ (tq + tl + ts)", placeholder: "1 / (tq + tl + ts)", why: "20 MHz. Put a register in the middle of the logic and each half gets shorter, so the clock can go faster. That's a pipeline, and Unit 7 comes back to it." } },
      { t: "card", title: "Signals from outside", html: `<p>A button or another board knows nothing about your clock, so sooner or later it will change right on an edge. Pass it through <b>two flip-flops in a row</b>. If the first one hovers, it has a whole tick to make up its mind before the second one looks.</p>`,
        how: "Synchronise each outside signal once, in one place, then share the result. Two copies might disagree for a tick.",
        q: choice("What does the two-flip-flop synchroniser cost you?", ["Up to about two ticks of delay", "Half the clock speed", "Nothing"], 0, "That's a good bargain against a random crash once a week.") },
      { t: "card", title: "State machines", html: `<p>A <b>finite state machine</b> is a register that holds “where am I?”, plus logic that works out “where next?” from the state and the inputs.</p><ul><li><b>Moore</b>: outputs depend only on the state. Clean and steady.</li><li><b>Mealy</b>: outputs depend on the inputs as well. A tick quicker, but they can glitch.</li></ul>${recap([["l6", "Counters and state machines"]])}`,
        q: whole("How many flip-flops do you need for 12 states?", 4, "2³ = 8 isn't enough. 2⁴ = 16 is: <b>4</b>.") },
      { t: "card", title: "The recipe", html: `<ol><li>Draw the states as bubbles, with an arrow for every change and a label on every arrow.</li><li>Give each state a number.</li><li>Write a table: state and inputs → next state and outputs.</li><li>Turn each bit of the next state into logic, as in Unit 2.</li><li>Decide what happens in the numbers you didn't use.</li></ol>`,
        q: whole("You use 3 flip-flops for 5 states. How many unused states are there?", 3, "8 − 5 = <b>3</b>. Send them all back to a safe state. A glitch could land you in one.") },
      { t: "card", title: "A crossing, in five rows", html: `<table class="mini"><tr><th>State</th><th>Cars</th><th>Walk</th><th>Time</th><th>Next</th></tr><tr><td>cars go</td><td>green</td><td>red</td><td>5 s and button</td><td>cars stopping</td></tr><tr><td>cars stopping</td><td>amber</td><td>red</td><td>3 s</td><td>walk</td></tr><tr><td>walk</td><td>red</td><td>green</td><td>5 s</td><td>walk ending</td></tr><tr><td>walk ending</td><td>red</td><td>red</td><td>2 s</td><td>cars ready</td></tr><tr><td>cars ready</td><td>red + amber</td><td>red</td><td>2 s</td><td>cars go</td></tr></table><p>Once you have this table the design is finished. Gates, a memory chip or an Arduino can all carry it out.</p>`,
        q: plain("Someone presses the button just after the cars got a green light. How long until the walk light?", 8, "s", "5 s of green, then 3 s of amber: <b>8 s</b>.", { tol: 0.001 }) },
      { t: "card", title: "Fault finding: it only fails when it's warm", html: `<p>A design runs well at 20 MHz on the bench. In a closed box it makes mistakes after ten minutes. At 15 MHz it's fine, warm or cold.</p>`,
        q: choice("What's happening?", ["A hold problem", "Gates slow down as they warm up, and the critical path no longer fits in a tick", "A loose wire"], 1, "It's a setup problem, because a slower clock cures it. Work out timing from the datasheet's worst case, never from the typical column.") },
      lab("deg-d3", "pedestrian crossing", `<p>Draw the states, fill in the table, and run it on lights with a button. Then build the same machine from flip-flops and gates.</p>`),
      { t: "measure", id: "w", ask: "Press the button just after “cars go”. How many seconds until “walk”?", unit: "s", min: 7, max: 9.5 },
      { t: "compare", label: "wait for the walk light", pred: () => 8, meas: (v) => v.w, unit: "s", explain: "5 s of green and 3 s of amber. If the button had been pressed later in the green, the wait would be shorter, but never less than 3 s." },
      practice],
    gens: [
      () => { const q = M.pick([5, 10, 15]), l = M.pick([20, 35, 60, 100]), s = M.pick([5, 10, 15]), t = q + l + s; return calc(`Clock to output ${q} ns, logic ${l} ns, setup ${s} ns. Fastest clock?`, 1e9 / t, "Hz", `${q} + ${l} + ${s} = ${t} ns. 1 ÷ ${t} ns = <b>${eng(1e9 / t, "Hz")}</b>.`); },
      () => { const n = M.pick([3, 5, 6, 9, 12, 17, 20, 33]), b = Math.ceil(Math.log2(n)); return whole(`Flip-flops needed for ${n} states?`, b, `2^${b - 1} = ${2 ** (b - 1)} isn't enough and 2^${b} = ${2 ** b} is: <b>${b}</b>.`); },
      () => { const n = M.pick([5, 6, 9, 10, 13]), b = Math.ceil(Math.log2(n)); return whole(`${n} states in ${b} flip-flops. How many unused states?`, 2 ** b - n, `${2 ** b} − ${n} = <b>${2 ** b - n}</b>.`); },
      () => { const f = M.pick([1, 8, 16, 20, 50, 100]); return calc(`A ${f} MHz clock. How long is one tick?`, 1e-6 / f, "s", `1 ÷ ${f} MHz = <b>${eng(1e-6 / f, "s")}</b>.`); },
      () => { const f = M.pick([10, 20, 25]), q = M.pick([5, 8, 10]), s = M.pick([5, 7]), t = 1000 / f; return calc(`A ${f} MHz clock, clock to output ${q} ns, setup ${s} ns. How long may the logic take?`, (t - q - s) * 1e-9, "s", `${t} − ${q} − ${s} = <b>${t - q - s} ns</b>.`); },
      () => { const [q, a] = M.pick([["A design fails at 50 MHz but works at 40 MHz", 0], ["A design fails at every clock speed, even 1 Hz, because data arrives too soon after the edge", 1]]); return choice(`${q}. Which rule is broken?`, ["Setup", "Hold"], a, a ? "The clock's speed doesn't come into the hold rule. Add delay to the short path." : "A longer tick gives the logic more time, so it's setup."); }
    ] });

  // ---------- Unit 6 ----------
  G.add("dig", 6, {
    icon: "🧩", summary: "Build something real from counters, registers and a controller: a reaction timer.",
    formulas: [
      { f: "Divided clock = clock ÷ N", says: "A counter that starts again every N ticks.", ex: "16 MHz ÷ 256 = 62.5 kHz" },
      { f: "time = count ÷ clock · longest = 2ⁿ ÷ clock", says: "Measuring with a counter.", ex: "16 bits at 62.5 kHz → 1.05 s" },
      { f: "Finest step = 1 ÷ clock", says: "You can't see anything shorter than a tick.", ex: "62.5 kHz → 16 µs" }],
    steps: [
      { t: "card", title: "Split it in two", html: `<p>Big digital designs have two halves:</p><ul><li>The <b>datapath</b>: registers, counters and adders that hold and move numbers.</li><li>The <b>controller</b>: a state machine that tells the datapath what to do, and when.</li></ul><p>For a reaction timer, the datapath is a counter. The controller has states like wait, count and show.</p>`,
        q: choice("“Reset the counter when the light comes on.” Whose job is it to decide that?", ["The datapath", "The controller", "The display"], 1, "The counter only knows how to reset and count. The controller knows when.") },
      { t: "card", title: "Dividing the clock", html: `<p>16 MHz is far too fast to count in milliseconds. A counter that starts again every N ticks gives one pulse each time round: that's a <b>prescaler</b>.</p><p>Don't use the slow pulse as a new clock. Keep <b>one</b> clock everywhere, and use the pulse as an <b>enable</b>: “count only on ticks when enable is 1”. Then everything still changes together.</p>`,
        q: whole("A 16 MHz clock. What must you divide by to get exactly 1,000 pulses a second?", 16000, "16,000,000 ÷ 1,000 = <b>16,000</b>.") },
      { t: "worked", title: "Worked example: choose the prescaler", lines: [
        ["A 16-bit counter on a 16 MHz clock must time up to 1 second.", ""], ["No prescaler: 65,536 ÷ 16 MHz = 4.1 ms. Far too short.", sum], ["÷ 64: 262 ms. Still too short.", sum], ["÷ 256: 65,536 ÷ 62,500 = <b>1.05 s</b> ✓", sum], ["The step is 1 ÷ 62,500 = <b>16 µs</b>, plenty for a thumb.", sum], ["Going further, ÷ 1,024 gives 4.2 s but steps of 64 µs. Pick the smallest prescaler that lasts long enough.", pick]] },
      { t: "ask", q: calc("The counter reads 15,000 at 62.5 kHz. What was the reaction time?", 0.24, "s", "15,000 ÷ 62,500 = <b>0.24 s</b>.") },
      { t: "build", title: "Build it: from count to milliseconds", spec: { target: "ms", unit: "", vars: { count: { v: 15000, u: "" }, div: { v: 256, u: "" }, clk: { v: 16000, u: "", show: "16,000 ticks a ms" } }, solution: "count × div ÷ clk", placeholder: "count * div / clk", why: "240 ms. In code, count × div would overflow a 16-bit number, so use a wider one or do it in float." } },
      { t: "card", title: "Showing a number to a person", html: `<p>Chips count in binary and people read decimal. <b>BCD</b> (binary-coded decimal) keeps each decimal digit in its own 4 bits. Chain counters that go from 0 to 9 and carry to the next one, and you have decimal digits with no division at all. A decoder then lights the right segments.</p>`,
        q: whole("How many bits does BCD need to show 0 to 999?", 12, "Three digits × 4 bits = <b>12</b>. Plain binary would need 10.") },
      { t: "card", title: "Capture: stop the clock in hardware", html: `<p>In software, “see the button, then read the counter” takes a few microseconds, and longer if something interrupts. A <b>capture register</b> copies the counter at the very tick the pin changes. The program can read it later, at its leisure.</p><p>Most microcontrollers have this. Radar, ultrasonic sensors and engine controllers depend on it.</p>`,
        q: choice("Your loop also updates a display, which takes 5 ms. Which timer is still accurate?", ["The one that polls the button in the loop", "The one with a capture register", "Neither"], 1, "The hardware noted the time on its own. The loop can come late.") },
      { t: "card", title: "Test the pieces first", html: `<p>Test each block by itself before you join them. Feed the counter a slow clock you can follow by eye. Drive the controller's inputs by hand and watch its state. Then join two blocks and test again.</p><p>When the whole thing fails, find a point in the middle and ask whether it's right <b>there</b>. Each question halves the search.</p>`,
        q: whole("A chain has 16 blocks and one is faulty. Halving each time, how many checks do you need at most?", 4, "16 → 8 → 4 → 2 → 1: <b>4</b> checks.") },
      { t: "card", title: "Fault finding: too good to be true", html: `<p>Your timer sometimes shows a reaction of 0.02 ms.</p>`,
        q: choice("What's the likeliest cause?", ["A very fast player", "A press from before the light came on was still waiting in the capture flag", "The prescaler is wrong"], 1, "Clear the flag at the moment you start. And check for anyone holding the button down early.") },
      lab("deg-d7", "reaction timer", `<p>Build the timer from blocks in a logic simulator. Then find those same blocks inside an Arduino's chip and measure yourself to 16 µs.</p>`),
      { t: "measure", id: "r", ask: "What was the average of your five reaction times?", unit: "ms", min: 100, max: 600 },
      { t: "compare", label: "reaction time", pred: () => 250, meas: (v) => v.r, unit: "ms", explain: "Most people are between 200 and 300 ms for a light. In a simulator, add the delay of your screen and mouse, often 50 to 100 ms." },
      practice],
    gens: [
      () => { const c = M.pick([1000, 5000, 12500, 20000, 31250]), p = M.pick([64, 256]); return calc(`A counter on 16 MHz ÷ ${p} reads ${c}. How long is that?`, c * p / 16e6, "s", `${c} × ${p} ÷ 16,000,000 = <b>${eng(c * p / 16e6, "s")}</b>.`); },
      () => { const b = M.pick([8, 16]), p = M.pick([8, 64, 256, 1024]); return calc(`A ${b}-bit counter on 16 MHz ÷ ${p}. How long until it wraps round?`, 2 ** b * p / 16e6, "s", `${2 ** b} × ${p} ÷ 16,000,000 = <b>${eng(2 ** b * p / 16e6, "s")}</b>.`); },
      () => { const f = M.pick([1, 8, 12, 16]), o = M.pick([100, 1000, 10000]); return whole(`A ${f} MHz clock. Divide by what to get ${o} pulses a second?`, f * 1e6 / o, `${f * 1e6} ÷ ${o} = <b>${f * 1e6 / o}</b>.`); },
      () => { const d = M.int(2, 6); return whole(`How many bits does BCD need for ${d} decimal digits?`, 4 * d, `${d} × 4 = <b>${4 * d}</b>.`); },
      () => { const n = M.pick([8, 32, 64, 128]); return whole(`One faulty block in a chain of ${n}. Halving each time, how many checks at most?`, Math.log2(n), `2^${Math.log2(n)} = ${n}, so <b>${Math.log2(n)}</b>.`); },
      () => { const f = M.pick([1, 2, 16]), p = M.pick([1, 8, 64]); return calc(`${f} MHz clock with a ÷ ${p} prescaler. What's the finest step you can measure?`, p / (f * 1e6), "s", `${p} ÷ ${f} MHz = <b>${eng(p / (f * 1e6), "s")}</b>.`); }
    ] });

  // ---------- Unit 7 ----------
  G.add("dig", 7, {
    icon: "🖥️", summary: "Design a processor from blocks you already have: one instruction per tick, with a control table you write yourself.",
    formulas: [
      { f: "Instruction = opcode + operand", says: "What to do, and what to do it to.", ex: "20E = ADD, address 0E" },
      { f: "Time = instructions × clocks per instruction ÷ clock", says: "The three ways to make a program faster.", ex: "42 × 1 ÷ 1 MHz = 42 µs" },
      { f: "Pipeline of k stages: n instructions take n + k − 1 ticks", says: "Like an assembly line.", ex: "100 in 5 stages → 104 ticks" }],
    steps: [
      { t: "card", title: "The deal between hardware and software", html: `<p>An <b>instruction set</b> is a contract. The software promises to use only these instructions. The hardware promises to carry them out. Behind that wall, either side can be rebuilt completely: a chip from this year runs programs from twenty years ago.</p>${recap([["l8", "A tiny 4-bit CPU"]])}`,
        q: choice("Two processors share an instruction set, but one has twice as many transistors. What's the same?", ["Their speed", "The programs they can run", "Their power"], 1, "The instruction set says what happens, not how or how fast.") },
      { t: "card", title: "Our machine", html: `<p>One 8-bit register, <b>A</b>. A program memory and a separate data memory. Each instruction is 12 bits, or three hex digits: one for the <b>opcode</b> and two for the <b>operand</b>.</p><table class="mini"><tr><th>Op</th><th>Name</th><th>Does</th></tr><tr><td>1</td><td>LDA a</td><td>A = memory[a]</td></tr><tr><td>2</td><td>ADD a</td><td>A = A + memory[a]</td></tr><tr><td>3</td><td>SUB a</td><td>A = A − memory[a]</td></tr><tr><td>4</td><td>STA a</td><td>memory[a] = A</td></tr><tr><td>5</td><td>LDI n</td><td>A = n</td></tr><tr><td>6</td><td>JMP a</td><td>go to a</td></tr><tr><td>8</td><td>JZ a</td><td>go to a if A is 0</td></tr><tr><td>E</td><td>OUT</td><td>show A</td></tr><tr><td>F</td><td>HLT</td><td>stop</td></tr></table>`,
        q: choice("What does the word 503 do?", ["A = memory[3]", "A = 3", "Jump to 3"], 1, "5 is LDI, “load immediate”: the operand is the number itself.") },
      { t: "card", title: "The datapath", html: `<p>Follow one tick:</p><ol><li>The <b>program counter</b> (PC) holds an address. The program memory gives the word stored there.</li><li>The operand goes to the data memory as an address, and to a multiplexer as a number.</li><li>The <b>ALU</b> works out A + memory or A − memory, all the time, whether it's wanted or not.</li><li>A multiplexer picks what A might become: memory, ALU or operand.</li><li>At the clock edge, A, the PC and the memory change together, but only where an <b>enable</b> is 1.</li></ol>`,
        q: choice("During STA the ALU still works out a sum. Why isn't that a problem?", ["It is, and it must be switched off", "A's enable is 0, so nobody stores the answer", "The sum is always 0"], 1, "In hardware everything runs at once. You choose which results to keep.") },
      { t: "worked", title: "Worked example: the control word for SUB", lines: [
        ["Signals, from bit 0: load A · pick ALU · pick operand · subtract · write memory · load OUT · jump · jump if zero · halt", ""], ["SUB needs A to load: bit 0 = 1", pick], ["From the ALU: bit 1 = 1", pick], ["Subtracting: bit 3 = 1", pick], ["Everything else 0: 0 0000 1011 = <b>00B</b>", sum], ["Put that at address 3 of the control memory, because SUB is opcode 3. Do it for every opcode and the controller is finished.", sum]] },
      { t: "bits", title: "Your turn: LDI", ask: "Which control bits does <b>LDI</b> need? Bit 0 loads A. Bit 1 picks the ALU. Bit 2 picks the operand.", target: 0x05, why: "Load A (bit 0) from the operand (bit 2): 0000 0101 = 005." },
      { t: "ask", q: whole("Adding 3 four times: 8 set-up instructions, then a loop of 8. The last time round it leaves after 7 of them, and 3 more finish. How many ticks, at one instruction each?", 42, "8 + 3 × 8 + 7 + 3 = <b>42</b>.") },
      { t: "card", title: "Why not one tick for everything?", html: `<p>The clock must fit the <b>slowest</b> instruction: fetch, read memory, add, store. Quick ones like LDI waste most of their tick.</p><p>A <b>pipeline</b> cuts the work into stages with registers between them, like an assembly line. Each instruction still takes as long, but a new one starts every short tick.</p><p>The snag: if an instruction needs a result that's still on the line, or a jump changes the plan, the pipeline has to wait. Those are <b>hazards</b>.</p>`,
        q: whole("A 5-stage pipeline runs 50 instructions with no hazards. How many ticks?", 54, "The first takes 5 and the other 49 follow, one per tick: <b>54</b>.") },
      { t: "card", title: "Memory is slow, so keep copies", html: `<p>A modern processor could do hundreds of instructions in the time it takes to read main memory. So it keeps a small, fast copy of what it used recently: a <b>cache</b>. It works because programs keep going back to the same places.</p>`,
        q: calc("A cache answers in 1 ns 95% of the time. The rest take 100 ns. What's the average?", 5.95e-9, "s", "0.95 × 1 + 0.05 × 100 = <b>5.95 ns</b>. A few misses dominate the total.") },
      { t: "card", title: "Fault finding: off by one tick", html: `<p>Your CPU runs LDI and ADD perfectly, but STA always stores the value A had <b>one instruction ago</b>.</p>`,
        q: choice("What's wrong?", ["The adder", "The memory's write is timed on the other clock edge, before A has settled", "The program"], 1, "Use the same edge everywhere. One register on the wrong edge is the commonest mistake in a first CPU.") },
      lab("deg-d8", "your own processor", `<p>Build this machine in Logisim Evolution, block by block. A Python model shows what every wire should be doing on every tick.</p>`),
      { t: "measure", id: "t", ask: "How many clock ticks did 3 × 4 take, up to and including HLT?", unit: "", min: 35, max: 50 },
      { t: "compare", label: "clock ticks", pred: () => 42, meas: (v) => v.t, unit: "", explain: "42 ticks to multiply 3 by 4. A processor with a multiply instruction does it in one. Hardware or software: that's the designer's choice." },
      practice],
    gens: [
      () => { const [n, o] = M.pick([["LDA", 1], ["ADD", 2], ["SUB", 3], ["STA", 4], ["LDI", 5]]), a = M.int(1, 9); return whole(`In our machine, what's ${n} ${a} as three hex digits? (Type just the digits.)`, o * 100 + a, `Opcode ${o}, operand 0${a}: <b>${o}0${a}</b>.`); },
      () => { const k = M.pick([3, 4, 5, 8]), n = M.pick([10, 50, 100, 1000]); return whole(`A ${k}-stage pipeline runs ${n} instructions with no hazards. Ticks?`, n + k - 1, `${n} + ${k} − 1 = <b>${n + k - 1}</b>.`); },
      () => { const n = M.pick([200, 1000, 5000]), c = M.pick([1, 2, 4]), f = M.pick([1, 16, 100]); return calc(`${n} instructions, ${c} tick${c > 1 ? "s" : ""} each, at ${f} MHz. How long?`, n * c / (f * 1e6), "s", `${n} × ${c} ÷ ${f} MHz = <b>${eng(n * c / (f * 1e6), "s")}</b>.`); },
      () => { const h = M.pick([80, 90, 95, 99]), m = M.pick([50, 100, 200]), a = h / 100 + (100 - h) / 100 * m; return calc(`A cache answers in 1 ns ${h}% of the time. A miss takes ${m} ns. Average?`, a * 1e-9, "s", `${h / 100} × 1 + ${r3(1 - h / 100)} × ${m} = <b>${r3(a)} ns</b>.`); },
      () => { const b = M.int(8, 16); return whole(`A program counter has ${b} bits. How many instructions can it reach?`, 2 ** b, `2^${b} = <b>${2 ** b}</b>.`); },
      () => { const [q, a, w] = M.pick([["LDA", 0, "It takes a value from memory into A."], ["STA", 1, "It writes A to memory. A doesn't change."], ["JMP", 2, "Only the program counter changes."], ["ADD", 0, "The ALU's answer goes into A."]]); return choice(`On the clock edge of ${q}, which one changes (apart from the PC moving on)?`, ["Register A", "The data memory", "Neither"], a, w); }
    ] });

  // ---------- Unit 8 ----------
  G.add("dig", 8, {
    icon: "⚙️", summary: "Talk to a real processor in its own language: registers, pins as addresses, and instructions you can count.",
    formulas: [
      { f: "Time = cycles ÷ clock", says: "Count the cycles and you know the time exactly.", ex: "3 cycles at 16 MHz = 187.5 ns" },
      { f: "Set: x |= (1 << n) · clear: x &= ~(1 << n) · test: x & (1 << n)", says: "Change one bit and leave the others alone.", ex: "1 << 5 = 0010 0000" },
      { f: "sbi · cbi · sbic · sbis", says: "Set, clear, skip if clear, skip if set: one bit, one instruction.", ex: "sbic PIND, 2" }],
    steps: [
      { t: "card", title: "A pin is an address", html: `<p>In an Uno's chip, the pins live in memory. Port D is pins 0 to 7, and three addresses control it:</p><ul><li><b>DDRD</b>: which pins are outputs</li><li><b>PORTD</b>: what the outputs should be (or pull-ups, for inputs)</li><li><b>PIND</b>: what the pins really are, right now</li></ul><p>Write a number there and voltages change on real metal. That's <b>memory-mapped I/O</b>, and it's how nearly all processors reach the outside world.</p>`,
        q: choice("You want to know if a button on pin 2 is pressed. Which one do you read?", ["DDRD", "PORTD", "PIND"], 2, "PIND shows the pins themselves. PORTD only shows what you last wrote.") },
      { t: "bits", title: "Make a mask", ask: "Pin 13 is bit 5 of port B. Set the bits to make the mask <b>1 &lt;&lt; 5</b>.", target: 0x20, why: "0010 0000 = 32. PORTB |= 32 turns the LED on and leaves the other seven pins alone." },
      { t: "ask", q: whole("PORTB is 0000 1101. After PORTB |= (1 << 5), what is it in decimal?", 45, "0010 1101 = 32 + 8 + 4 + 1 = <b>45</b>.") },
      { t: "card", title: "Assembly: one line, one instruction", html: `<p>C is turned into machine instructions before the chip sees it. <b>Assembly</b> is those instructions with names. An Uno has 32 registers of 8 bits, r0 to r31, and most instructions take 1 clock cycle, which is 62.5 ns.</p><table class="mini"><tr><td>sbi PORTB, 5</td><td>set one bit (2 cycles)</td></tr><tr><td>sbic PIND, 2</td><td>skip the next line if the bit is clear (1 cycle, or 2 if it skips)</td></tr><tr><td>rjmp loop</td><td>jump (2 cycles)</td></tr></table>`,
        q: calc("How long is one clock cycle at 16 MHz?", 62.5e-9, "s", "1 ÷ 16 MHz = <b>62.5 ns</b>.") },
      { t: "worked", title: "Worked example: waiting for a button", lines: [
        ["<code>1: sbic PIND, 2</code>", ""], ["<code>&nbsp;&nbsp;&nbsp;rjmp 1b</code>", ""], ["<code>&nbsp;&nbsp;&nbsp;sbi PORTB, 5</code>", ""], ["The button pulls pin 2 low. Not pressed: the bit is 1, so nothing is skipped (1 cycle) and it jumps back (2 cycles)", part], ["One time round the loop is 3 cycles = <b>187.5 ns</b>", sum], ["Pressed: the bit is clear, so it skips the jump and lights the LED", sum], ["It checks the button more than 5 million times a second.", sum]] },
      { t: "card", title: "Polling or interrupts?", html: `<p>That loop is <b>polling</b>: asking over and over. It answers at once, but the processor can do nothing else and never sleeps.</p><p>With an <b>interrupt</b>, the hardware watches the pin. When it changes, the chip finishes its current instruction, puts the return address on the <b>stack</b>, runs your short routine, and comes back as if nothing had happened.</p>`,
        q: choice("A battery sensor waits for a button that's pressed twice a day. Which one?", ["Polling", "An interrupt, with the chip asleep in between"], 1, "Asleep, the chip uses microamps in place of milliamps. The button wakes it.") },
      { t: "card", title: "Why is digitalRead slow?", html: `<p>digitalRead(2) has to look up which port and bit pin 2 is, check whether that pin is running PWM, and then read it. On an Uno that's around 40 cycles. Read directly, it's about 5.</p><p>It usually doesn't matter: 40 cycles is 2.5 µs. <b>Measure first</b>, then speed up only the part that needs it.</p>`,
        q: calc("A loop calls digitalRead 1,000 times at 40 cycles each, on a 16 MHz chip. How long does that take?", 2.5e-3, "s", "40,000 ÷ 16,000,000 = <b>2.5 ms</b>.") },
      { t: "card", title: "The stack", html: `<p>When a function is called, the return address goes on the <b>stack</b>, a pile at the top of memory that grows downwards. Local variables go there too. Variables that live for ever grow from the bottom up. An Uno has just 2,048 bytes for both.</p><p>If they meet, one overwrites the other, and the program does impossible things.</p>`,
        q: choice("A sketch works until you add one more big array, then restarts at random. What's the likeliest cause?", ["A bad USB cable", "The stack has run into your variables", "The array has a typing mistake"], 1, "Make the array smaller, use bytes in place of ints, or keep constant data in flash with PROGMEM.") },
      { t: "card", title: "Fault finding: the variable that never changes", html: `<p>An interrupt sets <code>pressed = true</code>. The main loop says <code>while (!pressed) { }</code> and never ends, though the interrupt does run.</p>`,
        q: choice("What's missing?", ["A delay in the loop", "The word volatile", "A second button"], 1, "The compiler sees that nothing in the loop changes it, so it reads it once and keeps that copy in a register. volatile says “read it again every time”.") },
      lab("deg-d9", "poll a button in assembly", `<p>Write a button loop in three instructions. Then use the chip's own timer to count how many cycles digitalRead takes, against yours.</p>`),
      { t: "measure", id: "c", ask: "How many cycles did the assembly read take?", unit: "", min: 3, max: 9 },
      { t: "compare", label: "cycles", pred: () => 5, meas: (v) => v.c, unit: "", explain: "clr, sbis and inc make 3, and storing the answer takes 2 more. digitalRead takes around 40, or more with an older compiler." },
      practice],
    gens: [
      () => { const n = M.pick([1, 3, 5, 40, 160, 1600]), f = M.pick([8, 16, 240]); return calc(`${n} cycle${n > 1 ? "s" : ""} at ${f} MHz. How long?`, n / (f * 1e6), "s", `${n} ÷ ${f} MHz = <b>${eng(n / (f * 1e6), "s")}</b>.`); },
      () => { const n = M.int(0, 7); return whole(`What's 1 << ${n} in decimal?`, 1 << n, `Bit ${n} is worth <b>${1 << n}</b>.`); },
      () => { const x = M.int(1, 120), n = M.int(4, 7); return whole(`x is ${bin(x, 8)}. After x |= (1 << ${n}), what is it in decimal?`, x | (1 << n), `${bin(x | (1 << n), 8)} = <b>${x | (1 << n)}</b>.${x & (1 << n) ? " The bit was already set." : ""}`); },
      () => { const n = M.int(0, 3), x = M.int(4, 15) * 16 + 15; return whole(`x is ${bin(x, 8)}. After x &= ~(1 << ${n}), what is it in decimal?`, x & ~(1 << n), `${bin(x & ~(1 << n), 8)} = <b>${x & ~(1 << n)}</b>.`); },
      () => { const c = M.pick([3, 4, 8, 20]), f = M.pick([8, 16]); return calc(`A polling loop takes ${c} cycles at ${f} MHz. How many times a second does it check?`, f * 1e6 / c, "Hz", `${f} MHz ÷ ${c} = <b>${eng(f * 1e6 / c, "Hz")}</b>.`); },
      () => { const [q, a, w] = M.pick([["what a pin really is right now", 2, "PIN reads the pin."], ["whether a pin is an input or an output", 0, "DDR is the data direction register."], ["what an output pin should be", 1, "PORT holds what you want on the pins."]]); return choice(`Which register is about ${q}?`, ["DDRx", "PORTx", "PINx"], a, w); }
    ] });
})();
