// Degree, Year 3: Digital Systems Design (five units). Step format: see maths-data.js.
(function () {
  const { M, G, r3, eng, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table } = EB.DEGREE.kit;

  // ---------- Unit 1 ----------
  G.add("dsd", 1, {
    icon: "🧩", summary: "A chip full of small tables and wires that you join as you like. And a bus, so that software can talk to what you build.",
    formulas: [
      { f: "a LUT with n inputs stores 2ⁿ bits", says: "Any function of n signals.", ex: "4 inputs: 16 bits" },
      { f: "address = base + offset", says: "The base finds the block, the offset the register.", ex: "0x4000 + 0x08" },
      { f: "rate = width × clock ÷ clocks for each transfer", says: "What a bus can carry.", ex: "32 bits, 100 MHz, 2 clocks: 1.6 Gbit/s" }],
    steps: [
      card("A chip without a purpose", `<p>A processor runs your program step by step. An <b>FPGA</b> runs nothing: you decide which circuit it <b>is</b>. Everything in it happens at once.</p><p>Inside are thousands of small tables, flip-flops, some blocks of memory, some multipliers, and wires that can be switched.</p>`,
        choice("You need 40 servo signals, exact to 10 ns. What suits best?", ["A microcontroller", "An FPGA"], 1, "40 small counters side by side. None of them has to wait for another.")),
      card("Any logic from a table", `<p>A <b>LUT</b> (lookup table) with 4 inputs is a memory of 16 bits. The inputs choose which bit comes out. Fill it as you like, and you have AND, OR, or anything else.</p>`,
        whole("How many bits does a LUT with 6 inputs hold?", 64, "2<sup>6</sup> = <b>64</b>.")),
      card("Two addresses in one", `<p>Many blocks share one bus. The <b>upper</b> bits of the address say which block is meant (its <code>sel</code> goes high). The <b>lower</b> bits say which register inside.</p>`,
        choice("The LED block begins at 0x4000 0100. BRIGHT has the offset 04. What does the software write to?", ["0x4000 0104", "0x0000 0004"], 0, "Base plus offset.")),
      card("Not everyone is quick", `<p>Some blocks answer at once, others need time. So there's a wire called <b>ready</b>: until it's high, the asker holds everything still and waits.</p><p>If a block never says ready, the whole processor hangs. That's why good buses have a time limit.</p>`,
        plain("A read takes 1 clock, plus 3 waiting. At 50 MHz, how many ns is that?", 80, "", "4 × 20 ns = <b>80 ns</b>.")),
      worked("how much can it carry?", [
        ["A camera: 640 × 480 points of 16 bits, 30 pictures a second", mine], ["640 × 480 × 16 × 30 = 147 Mbit/s", sum], ["A bus of 32 bits at 50 MHz, 2 clocks for each transfer: 800 Mbit/s", sum], ["The camera takes 18% of it", sum], ["And the picture has to be read again for the display: another 18%", ""]]),
      card("What the report tells you", `<p>After building, the tool gives you a report: how many LUTs and flip-flops, and how fast. Your LED block from the lab takes about 100 tables and 50 flip-flops. A chip for £15 has over 8,000 tables.</p>`,
        choice("Your design uses 97% of the LUTs. What do you expect?", ["All is well, it fits", "The wires get long, so it gets slow and takes ages to build"], 1, "Above about 80% it gets hard.")),
      ask(plain("A bus of 32 bits, 100 MHz, 4 clocks for each transfer. How many Mbit/s?", 800, "", "32 × 100 ÷ 4 = <b>800</b>.")),
      card("Fault finding: it reads zeros", `<p>Your new block answers with 0 to every read, also to its name. Writing doesn't do anything either.</p>`,
        choice("What do you check first?", ["The base address and sel", "The brightness logic"], 0, "If even the name is wrong, nobody has reached the block at all. That's what the name is for.")),
      lab("deg-u1", "LEDs that look like memory", `<p>Write a block with four registers, and pass a test that plays the processor.</p>`),
      reading("l", "BRIGHT is 64. How many of 255 clocks is the LED lit?", "", 63.5, 64.5),
      compare("l", "lit clocks", 64, "", "And at 255 it's lit all the time, because the counter stops at 254."),
      practice],
    gens: [
      () => { const n = M.pick([3, 4, 5, 6]); return whole(`How many bits does a LUT with ${n} inputs hold?`, 2 ** n, `2<sup>${n}</sup> = <b>${2 ** n}</b>.`); },
      () => { const w = M.pick([8, 16, 32, 64]), f = M.pick([50, 100, 200]), c = M.pick([1, 2, 4]); return plain(`A bus of ${w} bits at ${f} MHz, ${c} clock${c > 1 ? "s" : ""} for each transfer. How many Mbit/s?`, w * f / c, "", `${w} × ${f} ÷ ${c} = <b>${w * f / c}</b>.`); },
      () => { const n = M.int(2, 15); return whole(`Registers of 32 bits, one after the other from offset 0. What's the offset of register number ${n} (counting from 0), as a decimal number?`, 4 * n, `4 bytes each: <b>${4 * n}</b>.`); },
      () => { const f = M.pick([25, 50, 100]), w = M.int(1, 6); return plain(`A read takes 1 clock and ${w} of waiting, at ${f} MHz. How many ns?`, (1 + w) * 1000 / f, "", `${1 + w} × ${1000 / f} ns = <b>${r3((1 + w) * 1000 / f)} ns</b>.`); },
      () => { const k = M.pick([256, 1024, 4096]); return whole(`A block takes up ${k} bytes of addresses. How many address bits choose inside it?`, Math.log2(k), `2<sup>${Math.log2(k)}</sup> = ${k}: <b>${Math.log2(k)}</b>.`); },
      () => oneOf([["What does an FPGA forget when you switch it off?", ["Nothing", "Its circuit, so it loads it again from a flash chip"], 1, "Most kinds do."], ["Software writes to a read-only register. What should happen?", ["Nothing", "The register changes"], 0, "And better still, the block reports an error."], ["Two blocks answer to the same address. What do you read?", ["Rubbish", "The sum"], 0, "Each address may belong to one block only."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("dsd", 2, {
    icon: "✖️", summary: "One adder and 16 clocks, or a whole field of adders and one clock. You choose what to pay with: space or time.",
    formulas: [
      { f: "n bits × n bits = 2n bits", says: "The product needs double the room.", ex: "16 × 16: 32" },
      { f: "shift and add: n clocks, 1 adder", says: "Small and slow.", ex: "" },
      { f: "array: 1 clock, about n adders", says: "Large and quick.", ex: "" },
      { f: "Booth: about n ÷ 2 additions", says: "Look at two bits at a time.", ex: "" }],
    steps: [
      card("School, in base two", `<p>In base ten you need the times tables. In base two, each digit is 0 or 1. So you add the number, or you don't. Shift by one, and go on.</p>`,
        whole("1011 × 101 in binary. What's that in decimal?", 55, "11 × 5 = <b>55</b>.")),
      card("Space or time", `<p>With <b>one adder</b> you need a clock for each bit. With <b>an adder for each bit</b>, all in a row, you need a single clock, but a long one: the signal has to run through all of them.</p>`,
        choice("You multiply once every millisecond. Which one do you take?", ["The array", "Shift and add"], 1, "It has 50,000 times as much time as it needs, and it's tiny.")),
      card("Adding without waiting", `<p>In an adder, the carry runs from right to left through all the bits. That's what takes time. A trick: for three numbers, work out sum bits and carry bits <b>separately</b>, without passing anything on. Now you have two numbers in place of three.</p><p>Only the very last addition has to wait for its carries. This is <b>carry-save</b>.</p>`,
        whole("Carry-save turns 3 numbers into 2. How many of these steps bring 6 numbers down to 2, if several may run at once?", 3, "6 → 4 → 3 → 2: <b>3</b> steps.")),
      card("Fewer additions", `<p>× 15 means four additions: 8 + 4 + 2 + 1. Or 16 − 1: only two. <b>Booth</b> does that for all runs of ones. It looks at two bits at a time and adds −2, −1, 0, 1 or 2 times the number.</p>`,
        whole("How many additions does Booth's method with two bits at a time need for 16 bits?", 8, "16 ÷ 2 = <b>8</b>.")),
      worked("negative numbers", [
        ["−3 in 4 bits: 1101", ""], ["Taken as a positive number, that's 13 = 16 − 3", sum], ["So the top bit is worth <b>−8</b>, not +8: −8 + 4 + 1 = −3", sum], ["In shift and add: <b>subtract</b> in the last step, and copy the sign when you shift", ""], ["13 × 11 with the last step subtracted: (−3) × (−5) = 15. It works", sum]]),
      card("Ready-made ones", `<p>FPGAs have finished multipliers, often for 18 × 18 bits, with an adder behind them. They're called DSP blocks. Write <code>a * b</code>, and the tool takes one.</p><p>But there are only a few of them. So you may still need your own.</p>`,
        choice("An FIR filter with 61 taps, 16,000 samples a second, and a clock of 27 MHz. How many multipliers do you need?", ["61", "1"], 1, "It has 1,687 clocks for each sample, and needs 61. One multiplier takes turns.")),
      ask(plain("A clock of 50 MHz, and 17 clocks for each product. How many million products a second?", 2.94, "", "50 ÷ 17 = <b>2.94</b>.")),
      card("Fault finding: right until it's large", `<p>Your multiplier gets 12 × 12 right, and 200 × 300. But 65,535 × 65,535 comes out too small.</p>`,
        choice("What's missing?", ["A bit for the carry", "A clock"], 0, "The sum of two 16-bit numbers needs 17. It shows only with large numbers, so test the corners.")),
      lab("deg-u2", "multiply with a single adder", `<p>Two lines of Verilog, and 506 pairs of numbers that try to prove you wrong.</p>`),
      reading("c", "How many clocks does each product take?", "", 15.5, 16.5),
      compare("c", "clocks for each product", 16, "", "One for each bit of b."),
      practice],
    gens: [
      () => { const a = M.int(5, 15), b = M.int(3, 15); return whole(`${a.toString(2)} × ${b.toString(2)} in binary. What's the product as a decimal number?`, a * b, `${a} × ${b} = <b>${a * b}</b>.`); },
      () => { const a = M.pick([8, 12, 16, 24]), b = M.pick([8, 12, 18]); return whole(`${a} bits times ${b} bits. How many bits does the product need?`, a + b, `${a} + ${b} = <b>${a + b}</b>.`); },
      () => { const b = M.int(3, 31); const n = b.toString(2).replace(/0/g, "").length; return whole(`You multiply by ${b} (${b.toString(2)}) with shift and add. In how many steps do you really add something?`, n, `One for each 1: <b>${n}</b>.`); },
      () => { const f = M.pick([27, 50, 100]), s = M.pick([8, 16, 48]), t = M.pick([31, 61, 127]); return whole(`A clock of ${f} MHz, ${s} thousand samples a second, ${t} products for each. How many clocks are there for each sample (round down)?`, Math.floor(f * 1000 / s), `${f * 1000} ÷ ${s} = <b>${Math.floor(f * 1000 / s)}</b>, and it needs ${t}. One multiplier is enough.`); },
      () => { const n = M.int(1, 7); const v = 8 - n; return whole(`What's −${n} in 4 bits, read as if it were positive?`, 16 - n, `16 − ${n} = <b>${16 - n}</b> (${(16 - n).toString(2)}).`); },
      () => oneOf([["Why is a long row of adders slow?", ["The signal has to run through all of them in one clock", "It uses more power"], 0, "Put flip-flops in between, and it gets fast again."], ["What does a / b cost in hardware?", ["About the same as a × b", "Much more, or many clocks"], 1, "Each digit depends on the one before. Avoid it, or divide by a power of two."], ["× 8 in hardware costs how much?", ["Nothing, only wires", "Three adders"], 0, "It's a shift by three places."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("dsd", 3, {
    icon: "🚚", summary: "Processors wait for memory most of the time. So let a small machine do the carrying.",
    formulas: [
      { f: "time = latency + words ÷ rate", says: "First the wait, then the flow.", ex: "" },
      { f: "mean access = hit time + miss share × miss time", says: "A small quick memory in front of a large slow one.", ex: "1 + 5% × 60 = 4 clocks" },
      { f: "FIFO depth ≥ burst × (1 − out ÷ in)", says: "What must wait in between.", ex: "" }],
    steps: [
      card("Three kinds", `<p><b>Flip-flops:</b> at once, but few. <b>Block memory</b> in the chip: one clock later, some hundred thousand bits. <b>DRAM</b> outside: huge, but 10 to 50 clocks until the first word arrives.</p><p>DRAM is made of tiny capacitors that leak. So it has to be read and written back all the time, even if nobody asks.</p>`,
        choice("Where do you keep a picture of 640 × 480 × 16 bits (4.9 million bits)?", ["In flip-flops", "In outside memory"], 1, "An FPGA for £15 has about half a million bits inside.")),
      card("Late, but steady", `<p>Block memory answers <b>one clock after</b> the question. That's no loss if you don't wait: ask for the next word while the first is on its way.</p><p>That's a <b>pipeline</b>. The wait is paid only once.</p>`,
        whole("A memory answers 3 clocks after each question, and you ask in each clock. How many clocks for 100 words?", 103, "100 questions, and 3 more until the last answer: <b>103</b>. If you waited each time, it'd be 400.")),
      card("Someone to carry", `<p>To copy a word, a processor reads an instruction, loads, stores, counts and jumps: 5 to 10 clocks. A <b>DMA</b> (direct memory access) block does it in one, and then says: “Done.”</p><p>The processor only tells it: from where, to where, how many.</p>`,
        choice("What does the processor do during that time?", ["It waits", "Something else, or it sleeps"], 1, "That's the real gain. In your band, it saves battery.")),
      card("Who may use the memory?", `<p>Now two want the same memory. An <b>arbiter</b> decides: always the display first (it can't wait), or taking turns. If one is always first, another may starve. You know that from the RTOS.</p>`,
        choice("The display must get its data in time, the processor would like to be quick. Who goes first?", ["The display", "The processor"], 0, "But only when its buffer runs low. That's fair and safe.")),
      worked("a display without gaps", [
        ["It needs 16 bits at 25 MHz: 50 MB/s, without a pause", mine], ["Memory: 32 bits at 100 MHz = 400 MB/s, but 20 clocks to start", sheet], ["Fetch 64 words at once: 20 + 64 = 84 clocks = 0.84 µs", sum], ["That's 256 bytes, enough for 5.12 µs", sum], ["So the memory is busy with it for 16% of the time", sum], ["Word by word it would be 21 clocks for 4 bytes: 19 MB/s. Not enough!", sum]]),
      card("A cache that lies", `<p>Processors keep copies of the memory close by, in a <b>cache</b>. If your DMA writes to the memory, the processor still sees the <b>old copy</b>. Or the DMA reads old data, since the new ones are only in the cache.</p>`,
        choice("After the DMA has written, the processor sees old data. What do you do?", ["Throw away the cached copy before reading", "Copy it twice"], 0, "The libraries call it “invalidate”. Before a DMA that reads: “clean” or “flush”.")),
      ask(plain("A cache answers in 1 clock, and 4% of the time you wait 50 clocks more. What's the mean, in clocks?", 3, "", "1 + 0.04 × 50 = <b>3</b>.")),
      card("Fault finding: always the last one", `<p>Your data mover copies 100 words, but word 100 never arrives. All others are right.</p>`,
        choice("Why?", ["It stops when the last question is out, before the last answer is in", "The memory is broken"], 0, "Asking and writing need a counter each. Off by one is the most common bug in this trade.")),
      lab("deg-u3", "move data while you sleep", `<p>Build a mover that reads and writes at the same time, and test it against a copy.</p>`),
      reading("c", "How many clocks do 100 words take?", "", 100, 102),
      compare("c", "clocks for 100 words", 101, "", "One word in each clock, and one clock to begin."),
      practice],
    gens: [
      () => { const n = M.pick([16, 64, 256, 1000]), l = M.pick([1, 3, 10, 20]); return whole(`A memory answers ${l} clock${l > 1 ? "s" : ""} after each question, and you ask in every clock. How many clocks for ${n} words?`, n + l, `${n} + ${l} = <b>${n + l}</b>.`); },
      () => { const h = M.pick([1, 2]), p = M.pick([2, 5, 10]), m = M.pick([20, 40, 100]); return plain(`A cache answers in ${h} clock${h > 1 ? "s" : ""}. In ${p}% of cases you wait ${m} clocks more. What's the mean, in clocks?`, h + p * m / 100, "", `${h} + ${p / 100} × ${m} = <b>${r3(h + p * m / 100)}</b>.`); },
      () => { const w = M.pick([320, 640, 800]), h = M.pick([240, 480]), b = M.pick([1, 8, 16]); return whole(`A picture of ${w} × ${h} points with ${b} bit${b > 1 ? "s" : ""} each. How many bytes?`, w * h * b / 8, `${w} × ${h} × ${b} ÷ 8 = <b>${w * h * b / 8}</b>.`); },
      () => { const n = M.pick([100, 500, 1000]), c = M.pick([5, 6, 8, 10]); return plain(`A processor needs ${c} clocks to copy a word, a DMA one. How many clocks does the DMA save for ${n} words?`, n * (c - 1), "", `${n} × ${c - 1} = <b>${n * (c - 1)}</b>.`); },
      () => { const b = M.pick([64, 128, 256]), i = M.pick([100, 50]), o = M.pick([10, 25]); return plain(`${b} words come in at ${i} million a second and go out at ${o} million. How many places must the queue have?`, b * (1 - o / i), "", `${b} × (1 − ${o} ÷ ${i}) = <b>${r3(b * (1 - o / i))}</b>.`); },
      () => oneOf([["What does the first D in SDRAM's inner cell leak?", ["Charge", "Data over Wi-Fi"], 0, "It's a tiny capacitor. It gets refreshed about every 64 ms."], ["Why fetch 64 words at once from DRAM?", ["The wait at the start is paid only once", "It uses fewer wires"], 0, "Then it flows."], ["When is a DMA not worth it?", ["For two words", "For a whole picture"], 0, "Telling it takes longer than doing it."]])
    ] });

  // ---------- Unit 4 ----------
  G.add("dsd", 4, {
    icon: "🎭", summary: "Signals arrive a little too late, a little too early, or just as you look. Each has its own cure.",
    formulas: [
      { f: "clock period ≥ clock-to-out + logic + setup", says: "Too long a way: slow down, or cut it in two.", ex: "1 + 6 + 1 = 8 ns: 125 MHz" },
      { f: "clock-to-out + shortest way ≥ hold", says: "Too short a way. A slower clock doesn't help here.", ex: "" },
      { f: "MTBF = e^(t ÷ τ) ÷ (T₀ × f₁ × f₂)", says: "Mean time between failures: one more clock of waiting helps enormously.", ex: "" }],
    steps: [
      card("A blink that shouldn't be", `<p>y = a AND b, or NOT a AND c. Let b and c be 1: then y should always be 1. But when a falls, the first half goes off <b>before</b> the inverter has switched on the second. For a nanosecond, y is 0.</p><p>That's a <b>hazard</b>, or glitch.</p>`,
        choice("When does a glitch do harm?", ["Always", "If it reaches a clock, a reset or an output. Between flip-flops it dies in time"], 1, "That's why everything runs on one clock: you look only when it's calm.")),
      card("Setup and hold", `<p>A flip-flop takes a photo at the clock edge. Its subject must keep still a little <b>before</b> (setup) and a little <b>after</b> (hold).</p>`,
        plain("Clock-to-out 0.8 ns, logic 7.4 ns, setup 0.8 ns. How fast may the clock be, in MHz?", 111, "", "1 ÷ 9 ns = <b>111 MHz</b>.")),
      card("If it moves in the photo", `<p>If the input changes just then, the flip-flop may hang <b>in between</b>, like a ball on a hilltop. It will roll down, to one side or the other. But nobody can say <b>when</b>.</p><p>That's <b>metastability</b>. You can't prevent it if a signal comes from outside.</p>`,
        choice("A button is connected to a circuit with a 27 MHz clock. Can this happen?", ["Yes, the finger doesn't know the clock", "No, the button is slow"], 0, "The edge falls at any moment.")),
      card("Wait one clock", `<p>So use <b>two</b> flip-flops in a row. The first may hang. But it has nearly a whole clock to settle before the second one looks.</p><p>The chance that it still hangs falls by e = 2.7 for each tiny time τ. With τ = 0.1 ns and 9 ns to wait: e<sup>90</sup>.</p>`,
        choice("Your clock gets twice as fast. What happens to the waiting time?", ["It halves, and the chance of failure rises enormously", "Nothing"], 0, "Very fast designs use three flip-flops.")),
      worked("once in how many years?", [
        ["Clock 100 MHz, the signal changes 1 million times a second", mine], ["T₀ = 0.1 ns, τ = 0.2 ns", sheet], ["Without waiting: 0.1 ns × 10⁸ × 10⁶ = 10,000 hangs a second", sum], ["1 ns of waiting: ÷ e⁵ = 148. Still 67 a second", sum], ["9 ns of waiting: ÷ e⁴⁵ = 3.5 × 10¹⁹", sum], ["One failure in 3.5 × 10¹⁵ s: about <b>110 million years</b>", sum]]),
      card("A number is not a bit", `<p>Two flip-flops for each wire of a counter: each bit is clean now. But bit 0 may arrive a clock earlier than bit 3, and you read a number that never was.</p><p>Three cures: <b>Gray code</b> for counters, a <b>“ready” signal</b> that says when the number stands still, or a <b>queue</b> with two clocks.</p>`,
        choice("A settings word of 16 bits changes now and then. How do you carry it across?", ["Hold it still, and send one bit that says “it's there now”", "16 times two flip-flops"], 0, "By the time that bit is through, the word has long been stable.")),
      ask(whole("What's 6 (110) in Gray code, as a decimal number?", 5, "110 xor 011 = 101 = <b>5</b>.")),
      card("Fault finding: once a week", `<p>A device hangs about once a week. The simulation is perfect. In the warm lab, it happens more often. A sensor's data line goes straight into three different flip-flops.</p>`,
        choice("What do you suspect?", ["The three see different values now and then", "The software"], 0, "Synchronise it <b>once</b>, and then share it. Simulations don't show this unless you build it in, as in the lab.")),
      lab("deg-u4", "between two clocks", `<p>Watch flip-flops hang, then get a number across without a single false reading.</p>`),
      reading("s", "In the finished design, how many flip-flops were caught in between?", "", 1400, 1500),
      compare("s", "caught in between", 1460, "", "And not one reading was wrong."),
      practice],
    gens: [
      () => { const c = M.pick([0.5, 0.8, 1]), l = M.int(3, 12), s = M.pick([0.5, 0.7, 1]); return plain(`Clock-to-out ${c} ns, logic ${l} ns, setup ${s} ns. How fast may the clock be, in MHz?`, 1000 / (c + l + s), "", `1,000 ÷ ${r3(c + l + s)} = <b>${r3(1000 / (c + l + s))} MHz</b>.`); },
      () => { const n = M.int(2, 15); return whole(`What's ${n} (${n.toString(2)}) in Gray code, as a decimal number?`, n ^ (n >> 1), `${n.toString(2)} xor ${(n >> 1).toString(2)} = ${(n ^ (n >> 1)).toString(2)} = <b>${n ^ (n >> 1)}</b>.`); },
      () => { const f = M.pick([50, 100, 200, 250]), t = M.pick([0.5, 1]); return plain(`A clock of ${f} MHz, and the second flip-flop needs ${t} ns of setup. How long may the first one hang, in ns?`, 1000 / f - t, "", `${1000 / f} − ${t} = <b>${r3(1000 / f - t)} ns</b>.`); },
      () => { const w = M.int(3, 8), tau = M.pick([0.2, 0.25, 0.5]); return plain(`τ = ${tau} ns. You wait ${w} ns longer. By which power of e does the chance of failure fall?`, w / tau, "", `${w} ÷ ${tau} = <b>${r3(w / tau)}</b>.`); },
      () => { const a = M.int(8, 20), n = M.int(2, 4), o = 2; return plain(`Logic of ${a} ns is cut into ${n} equal parts, with flip-flops in between that cost ${o} ns each round. How long must the clock be, in ns?`, a / n + o, "", `${a} ÷ ${n} + ${o} = <b>${r3(a / n + o)} ns</b> in place of ${a + o}.`); },
      () => oneOf([["The way is too short, and hold is violated. Does a slower clock help?", ["No", "Yes"], 0, "Both edges are the same edge. You need a longer way."], ["Where may logic drive a clock input?", ["Nowhere, if you can help it", "Anywhere"], 0, "A glitch there is a false clock. Use an enable."], ["How many bits change in each Gray step?", ["One", "Half of them"], 0, "So a reading in the middle can only be off by one step."]])
    ] });

  // ---------- Unit 5 ----------
  G.add("dsd", 5, {
    icon: "🏎️", summary: "Do more at once, or do it in smaller steps. And replace what's expensive by something clever.",
    formulas: [
      { f: "pipeline: clock set by the longest step", says: "Not by the whole way.", ex: "" },
      { f: "results a second = clock ÷ clocks between two results", says: "How many.", ex: "" },
      { f: "latency = steps × period", says: "How long.", ex: "17 × 10 ns = 170 ns" },
      { f: "power ≈ C × V² × f × activity", says: "Speed costs heat, and voltage counts twice.", ex: "" }],
    steps: [
      card("How long, or how many?", `<p>A car takes a day to build, but a factory delivers one each minute. Two different numbers: <b>latency</b> and <b>throughput</b>.</p><p>For a video you want throughput. For an airbag, latency.</p>`,
        choice("A guitar effect with 17 clocks of delay at 100 MHz. Does the player notice?", ["Yes", "No, it's 0.17 µs"], 1, "People notice from about 10 ms.")),
      card("Cut the way", `<p>If 12 ns of logic lie between two flip-flops, 80 MHz is the end. Put flip-flops in the middle: 6 ns, and nearly twice the clock.</p><p>But cut where it's <b>balanced</b>. 10 + 2 helps little.</p>`,
        plain("Steps of 4, 9 and 5 ns, plus 1 ns for each flip-flop. How fast is the clock, in MHz?", 100, "", "The longest counts: 9 + 1 = 10 ns, so <b>100 MHz</b>.")),
      card("Loops don't bend", `<p>If a result is needed for the <b>very next</b> input, as in an IIR filter, you can't put flip-flops in the loop: the answer would come too late.</p><p>Then you need other tricks: work on several channels in turn, or look two steps ahead.</p>`,
        choice("Which one is easy to pipeline?", ["An FIR filter", "An IIR filter"], 0, "It has no way back. One more reason to like it.")),
      card("CORDIC", `<p>Turn an arrow by angles whose tangent is ½, ¼, ⅛ … Then each turn needs only shifts and additions. Left or right, always towards the goal.</p><p>After 16 turns, you have sine and cosine with 16 bits. Turn it round, and it gives you the angle and the length.</p>`,
        plain("The steps are 45, 26.6, 14.0 and 7.1 degrees. You take left, left, right, left. Where are you, in degrees?", 64.7, "", "45 + 26.6 − 14.0 + 7.1 = <b>64.7°</b>.")),
      worked("three ways to a sine", [
        ["A table with 65,536 values of 16 bits: 1 million bits. Too much for a small chip", sum], ["A quarter of the wave is enough: 262,144 bits. Still a lot", sum], ["CORDIC, all steps at once: about 4,000 tables, a result each clock", meas], ["CORDIC with one step that's used 16 times: about a tenth of that, a result every 17 clocks", mine], ["For a sound at 48 kHz, 17 clocks are nothing. Take the small one", sum]]),
      card("Heat", `<p>Each time a wire goes up and down, it moves charge: C × V² of energy. So power rises with speed, and with the <b>square</b> of the voltage.</p><p>Two slow units at a lower voltage do the same work with less heat than one fast one.</p>`,
        plain("The voltage falls from 1.2 V to 0.9 V, all else stays. How much power is left, in %?", 56.3, "%", "(0.9 ÷ 1.2)² = <b>56%</b>.")),
      ask(plain("20 steps at 250 MHz, a new input every clock. How long does one result take, in ns?", 80, "", "20 × 4 ns = <b>80 ns</b>. But 250 million come out each second.")),
      card("Fault finding: shifted by one", `<p>Your picture filter runs at full speed now. But all edges are one point too far to the right, and only in the red channel.</p>`,
        choice("What happened?", ["Red has one more flip-flop in its way than the others", "The camera is faulty"], 0, "If you delay one branch, you must delay all of them equally.")),
      lab("deg-u5", "sine without a multiplier", `<p>Build a CORDIC with 16 steps, check it against 4,096 angles, and hear it hum if you like.</p>`),
      reading("e", "What's the worst error, of 32,760?", "", 1, 3),
      compare("e", "worst error", 2, "", "Better than 1 part in 16,000."),
      practice],
    gens: [
      () => { const s = [M.int(2, 9), M.int(2, 9), M.int(2, 9)]; const m = Math.max(...s) + 1; return plain(`Steps of ${s.join(", ")} ns, plus 1 ns for each flip-flop. How fast is the clock, in MHz?`, 1000 / m, "", `The longest: ${m} ns, so <b>${r3(1000 / m)} MHz</b>.`); },
      () => { const n = M.pick([5, 12, 17, 30]), f = M.pick([50, 100, 200]); return plain(`${n} steps at ${f} MHz. How long does one result take, in ns?`, n * 1000 / f, "", `${n} × ${1000 / f} = <b>${n * 1000 / f} ns</b>.`); },
      () => { const n = M.pick([100, 1000, 4096]), k = M.pick([5, 17, 20]); return whole(`${k} steps in a pipeline, a new input in every clock. How many clocks until ${n} results are out?`, n + k, `${n} + ${k} = <b>${n + k}</b>.`); },
      () => { const a = M.pick([1.2, 1.8, 3.3]), b = M.pick([0.9, 1.0, 1.1]); return plain(`The voltage falls from ${a} V to ${b} V. How much power is left, in %?`, 100 * (b / a) ** 2, "%", `(${b} ÷ ${a})² = <b>${r3(100 * (b / a) ** 2)}%</b>.`); },
      () => { const s = [M.pick([1, -1]), M.pick([1, -1]), M.pick([1, -1])]; const a = [45, 26.6, 14]; const v = 90 + s.reduce((t, x, i) => t + x * a[i], 0); return plain(`Start at 90°. Turn by ${s.map((x, i) => (x > 0 ? "+" : "−") + a[i]).join(", ")} degrees. Where are you?`, v, "", `<b>${r3(v)}°</b>.`, { tol: 0.01 }); },
      () => oneOf([["Which number matters for a live video on a drone?", ["Both, but latency decides if you can fly", "Only throughput"], 0, "You steer by what you see."], ["What does a pipeline cost?", ["Flip-flops, and a later first result", "Accuracy"], 0, "The sums stay the same."], ["CORDIC makes the arrow longer. What do you do about it?", ["Start with a shorter one", "Divide at the end"], 0, "0.607 of the length, once and for all."]])
    ] });
})();
