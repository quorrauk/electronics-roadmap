// Degree, Year 4: Digital VLSI System-on-Chip Design (Imperial's topic list, own words). Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table, hide } = EB.DEGREE.kit;

  // ---------- Unit 1 ----------
  G.add("soc", 1, {
    icon: "🎨", summary: "A chip is painted, layer upon layer. Learn to read the painting, and why the painter has rules.",
    formulas: [
      { f: "W ÷ L", says: "A wide, short transistor carries more current.", ex: "" },
      { f: "n in a row, p side by side: NAND", says: "The other way round: NOR.", ex: "" },
      { f: "R = sheet resistance × length ÷ width", says: "Count the squares of a wire.", ex: "0.1 Ω × 500 squares: 50 Ω" }],
    steps: [
      card("What's in there?", `<p>From below: the silicon, with stripes that are doped <b>n</b> or <b>p</b>. On it, thin lines of <b>polysilicon</b>, the gates. Above, many layers of <b>metal</b> for wires, with tiny holes (vias) that join them.</p><p>You draw only rectangles, one color for each layer. The factory does the rest with light.</p>`,
        choice("What does a chip designer send to the factory?", ["A program", "Rectangles, millions of them, in layers"], 1, "In a file called GDSII, or its successor.")),
      card("Where two colors cross", `<p>Wherever polysilicon crosses an n stripe, there's an <b>n transistor</b>. Over a p stripe it's a <b>p transistor</b>. No other step is needed.</p><p>The gate's width is its <b>length L</b>, the shortest thing on the chip. The stripe's width is <b>W</b>.</p>`,
        choice("You want a stronger transistor. What do you draw?", ["A wider stripe", "A wider gate line"], 0, "More W is like more lanes. A larger L makes the way longer.")),
      card("Two that take turns", `<p><b>CMOS</b>: for each input, one n and one p transistor. The n is on with a 1 and pulls <b>down</b>. The p is on with a 0 and pulls <b>up</b>. One of the two sides is always off, so almost no current flows while nothing changes.</p>`,
        choice("Two n transistors in a row to ground, two p side by side to the supply. When is the output 0?", ["When both inputs are 1", "When one input is 1"], 0, "That's a NAND.")),
      card("Why p is wider", `<p>In a p transistor, holes carry the current, and they're two to three times slower than electrons. To pull up as fast as the n pulls down, draw it <b>wider</b>.</p>`,
        plain("The n transistor has W = 0.4 µm. Holes are 2.5 times slower. How wide is the p, in µm?", 1, "", "0.4 × 2.5 = <b>1.0</b>.")),
      card("The factory's rules", `<p>Light blurs. So each layer has a <b>smallest width</b> and a <b>smallest gap</b>. A program checks each rectangle against its neighbours: the <b>DRC</b>, design rule check.</p>`,
        choice("Two wires are a bit too close. What may happen?", ["They touch, in one chip of a thousand", "Nothing ever"], 0, "The worst kind of fault: only sometimes.")),
      card("Clean, but wrong", `<p>A drawing without broken rules can still be nonsense, if a hole is missing. So a second program finds the transistors in the drawing and compares them with your circuit: the <b>LVS</b>, layout versus schematic.</p>`,
        choice("The DRC shows 0 errors. Are you done?", ["Yes", "No, now comes the LVS"], 1, "One asks “can it be made?”, the other “is it what I meant?”.")),
      worked("how long is a thin wire?", [
        ["Metal 1: 0.1 Ω for each square", sheet], ["A wire of 200 µm, 0.2 µm wide: 1,000 squares, so 100 Ω", sum], ["Its capacitance: 0.2 fF for each µm, 40 fF in all", sheet], ["Half of R × C: 2 ps", sum], ["Ten times as long: R and C both 10 times. 200 ps!", sum], ["So long wires get helpers (buffers) on the way", ""]]),
      ask(plain("A wire is 300 µm long and 0.5 µm wide, with 0.08 Ω a square. How many ohms?", 48, "", "600 × 0.08 = <b>48</b>.")),
      card("Fault finding: gone in the test", `<p>Your chip dies when it's switched on: a large current flows from the supply to ground and won't stop, until you unplug it.</p>`,
        choice("What's its name?", ["Latch-up: n and p stripes form a hidden switch that stays on", "Electromigration"], 0, "The cure: contacts to the silicon underneath, close to each transistor.")),
      lab("deg-soc1", "paint a transistor", `<p>Check a drawing against the rules, find its transistors, and draw your own inverter in the browser.</p>`),
      reading("n", "How many rules does the wider wire break?", "", 2.5, 3.5),
      compare("n", "broken rules", 3, "", "One rectangle, moved by 4 units, and three neighbours are too close."),
      practice],
    gens: [
      () => { const l = M.pick([100, 200, 500]), w = M.pick([0.2, 0.5, 1]), r = M.pick([0.05, 0.08, 0.1]); return plain(`A wire: ${l} µm long, ${w} µm wide, ${r} Ω a square. How many ohms?`, l / w * r, "", `${r3(l / w)} squares × ${r} = <b>${r3(l / w * r)}</b>.`); },
      () => { const w = M.pick([0.4, 0.5, 0.8, 1]), k = M.pick([2, 2.5, 3]); return plain(`W of the n transistor: ${w} µm. Holes are ${k} times slower. How wide is the p, in µm?`, w * k, "", `${w} × ${k} = <b>${r3(w * k)}</b>.`); },
      () => { const n = M.int(2, 6), nand = M.pick([true, false]); return whole(`A ${nand ? "NAND" : "NOR"} with ${n} inputs in CMOS. How many transistors?`, 2 * n, `One n and one p for each input: <b>${2 * n}</b>.`); },
      () => { const k = M.pick([2, 3, 5, 10]); return whole(`A wire gets ${k} times as long. By what factor does its own delay (R × C) grow?`, k * k, `R and C both grow: ${k}² = <b>${k * k}</b>.`); },
      () => { const w = M.int(3, 6), g = M.int(3, 5), n = M.int(4, 9); return whole(`${n} wires, each ${w} units wide, with gaps of ${g}. How much room do they take side by side?`, n * w + (n - 1) * g, `${n * w} + ${n - 1} × ${g} = <b>${n * w + (n - 1) * g}</b>.`); },
      () => oneOf([["Two n transistors side by side, two p in a row. Which gate?", ["NOR", "NAND"], 0, "One 1 is enough to pull it down."], ["What finds a missing hole?", ["LVS", "DRC"], 0, "A missing hole breaks no distance."], ["What crosses to make a transistor?", ["Polysilicon and a doped stripe", "Two metals"], 0, "Metals pass above each other on different floors."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("soc", 2, {
    icon: "⏱️", summary: "How fast can a chip go? The answer comes from a program that never runs it.",
    formulas: [
      { f: "clock ≥ clock-to-out + logic + setup", says: "The slowest path sets the speed.", ex: "" },
      { f: "clock-to-out + shortest logic ≥ hold", says: "And the fastest mustn't be too fast.", ex: "" },
      { f: "P = α × C × V² × f", says: "Power goes with the square of the voltage.", ex: "" }],
    steps: [
      card("From flip-flop to flip-flop", `<p>At each clock edge, all flip-flops look at their input at once. Until the next edge, the new values must have run through <b>all gates</b> in between. The <b>slowest</b> path decides the speed for the whole chip.</p>`,
        plain("Clock-to-out 0.15 ns, logic 1.72 ns, setup 0.08 ns. What's the fastest clock, in MHz?", 513, "", "1,000 ÷ 1.95 = <b>513</b>.", { tol: 0.01 })),
      card("Slack", `<p><b>Slack</b> is the time to spare. Plus: fine. Minus: too late. A program lists all paths by slack, and you look only at the worst ones.</p>`,
        plain("The clock is 2.0 ns, setup 0.08, and the signal arrives after 1.87. What's the slack, in ns?", 0.05, "", "2.0 − 0.08 − 1.87 = <b>0.05</b>.")),
      card("Too fast is worse", `<p>After the edge, the input must stay still for a moment: <b>hold</b>. If a neighbour's new value arrives too soon, the flip-flop catches the wrong one.</p><p>A slower clock doesn't help, as both hang on the <b>same</b> edge. You must add delay on the path.</p>`,
        choice("Your finished chip has a hold error. What do you do?", ["Lower the clock", "It can't be saved"], 1, "With a setup error, you'd sell it as a slower one.")),
      card("Loads", `<p>Each gate drives small capacitors: the inputs behind it, and the wire. More load, more delay. A <b>larger</b> gate drives better, but is itself a larger load for the one before.</p>`,
        plain("A gate takes 0.10 ns, plus 0.05 for each input that it drives. It drives 4. How many ns?", 0.3, "", "0.10 + 4 × 0.05 = <b>0.30</b>.")),
      card("The clock is a wire, too", `<p>It goes to thousands of flip-flops, and should reach all at the same moment. The difference is called <b>skew</b>. So a <b>tree</b> is planted: from the trunk to all leaves the way is equally long.</p>`,
        choice("The clock reaches the receiving flip-flop 0.1 ns later. What does that change?", ["More time for setup, less for hold", "Nothing"], 0, "It takes from one and gives to the other.")),
      card("Where the power goes", `<p>Each switch fills a capacitor and empties it again: <b>C × V²</b> each time. Half the voltage means a <b>quarter</b> of the power, but also slower gates.</p><p>So a sleeping block gets its clock taken away, and later its supply.</p>`,
        plain("From 1.2 V down to 0.9 V. By what factor does the switching power shrink?", 0.5625, "", "(0.9 ÷ 1.2)² = <b>0.56</b>.")),
      worked("faster without a gate more", [
        ["Four sums arrive after 0.54, 0.74, 1.10 and 1.46 ns", sum], ["Asked in pairs: (0, 1), (2, 3), then both together. The last sum goes through two ORs and an inverter: 1.87 ns", sum], ["Asked in a row, the last one at the end: it goes through one OR: 1.71 ns", sum], ["From 513 to 559 MHz, with the same area", sum], ["Whoever comes last goes through the fewest gates", ""]]),
      ask(plain("Clock-to-out 0.2, logic 2.7, setup 0.1 ns. What's the fastest clock, in MHz?", 333, "", "1,000 ÷ 3.0 = <b>333</b>.", { tol: 0.01 })),
      card("Fault finding: only in summer", `<p>Your chip runs at 500 MHz on your desk. In a hot car, it makes mistakes.</p>`,
        choice("Why?", ["Hot transistors are slower, and the slack was small", "The solder melts"], 0, "That's why each path is checked in the corners: hot and slow, cold and fast, high and low voltage.")),
      lab("deg-soc2", "how fast can it go?", `<p>Write a timing analyzer, find the slowest path, and make it faster with one idea.</p>`),
      reading("f", "What's the fastest clock before your changes, in MHz?", "", 508, 518),
      compare("f", "fastest clock", 513, "", "Afterwards 559, with the same number of gates."),
      practice],
    gens: [
      () => { const c = M.pick([0.1, 0.15, 0.2]), l = M.pick([1.2, 1.7, 2.4, 3.6]), s = M.pick([0.05, 0.1]), f = 1000 / (c + l + s); return plain(`Clock-to-out ${c}, logic ${l}, setup ${s} ns. What's the fastest clock, in MHz?`, f, "", `1,000 ÷ ${r3(c + l + s)} = <b>${r3(f)}</b>.`); },
      () => { const T = M.pick([2, 2.5, 5]), s = 0.1, k = M.pick([0.1, 0.3, 0.6]), a = r3(T - s - k); return plain(`The clock is ${T} ns, setup ${s}, and the signal arrives after ${a} ns. What's the slack, in ns?`, k, "", `${T} − ${s} − ${a} = <b>${k}</b>.`); },
      () => { const o = M.pick([0.04, 0.1, 0.14]), n = M.int(1, 8); return plain(`A gate: ${o} ns by itself, 0.05 for each input it drives. It drives ${n}. How many ns?`, o + 0.05 * n, "", `<b>${r3(o + 0.05 * n)}</b>.`); },
      () => { const a = M.pick([1.8, 1.2, 1]), b = M.pick([0.9, 0.8, 0.6]); return plain(`From ${a} V down to ${b} V. By what factor does the switching power shrink?`, (b / a) ** 2, "", `(${b} ÷ ${a})² = <b>${r3((b / a) ** 2)}</b>.`); },
      () => { const c = M.pick([10, 50, 100]), f = M.pick([100, 500, 1000]), a = M.pick([0.1, 0.2]), v = 1; return plain(`${c} pF switch at ${f} MHz with 1 V, but only ${a * 100}% of them in each clock. How many mW?`, a * c * f / 1000, "", `${a} × ${c} pF × 1² × ${f} MHz = <b>${r3(a * c * f / 1000 * v)} mW</b>.`); },
      () => oneOf([["What cures a hold error in the design?", ["Two inverters in the path", "A slower clock"], 0, "More delay, on that path only."], ["Why a tree for the clock?", ["So that it reaches all at the same time", "It saves metal"], 0, "Equally long ways."], ["A path with a slack of +0.4 ns: what may you do?", ["Use smaller, slower gates there and save power", "Nothing"], 0, "Slack is money that you can spend."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("soc", 3, {
    icon: "🧩", summary: "From a list of gates to a map with a million houses and all their roads. No person could draw it, so how does a program?",
    formulas: [
      { f: "wire ≈ half of the way around the box", says: "A quick guess for a net, long before it's drawn.", ex: "" },
      { f: "chance = e^(−Δ ÷ T)", says: "How often a worse swap is allowed. T cools down.", ex: "" },
      { f: "use = area of the cells ÷ area of the floor", says: "60 to 80%. The rest is for wires.", ex: "" }],
    steps: [
      card("Building blocks", `<p>Nobody paints each gate anew. The factory gives you a <b>cell library</b>: some hundred finished gates, all <b>equally high</b>, so that they line up in rows and share their supply rails.</p>`,
        choice("Why are all cells equally high?", ["So that they fit side by side in rows", "It looks tidy"], 0, "Like bricks. Only the widths differ.")),
      card("First the floor plan", `<p>Before the cells, you place the <b>large</b> blocks: memories at the edge, pins where the board needs them, a grid for the supply over everything. An hour of thinking here saves a week later.</p>`,
        plain("Cells: 0.42 mm² in all. The floor should be 70% full. How large is it, in mm²?", 0.6, "", "0.42 ÷ 0.7 = <b>0.6</b>.")),
      card("Too full, too empty", `<p>At 95% there's no room for wires. At 40% you pay for empty silicon, and everything's far apart. Most designs end up at 60 to 80%.</p>`,
        choice("Your router gives up. What's the first thing you try?", ["A slightly larger floor", "Another chip"], 0, "Some more white space often solves it.")),
      card("How long will it be?", `<p>While cells are still moving, nobody draws wires. A quick guess: put a <b>box</b> around all pins of a net, and take half of its way around.</p>`,
        plain("Pins at (2, 1), (6, 3) and (4, 8). How long is half of the way around?", 11, "", "4 + 7 = <b>11</b>.")),
      card("Hot metal", `<p>Swap two cells. Is it shorter? Keep it. Is it longer? Keep it <b>sometimes</b>: often while it's “hot”, hardly ever when it's “cold”. So you get out of dead ends.</p><p>That's <b>simulated annealing</b>. Big chips use other methods first, but this one still tidies up at the end.</p>`,
        plain("A swap makes it 2 longer, and T is 2. What's the chance that it's kept?", 0.368, "", "e⁻¹ = <b>0.37</b>.")),
      card("Roads on two floors", `<p>On one layer, wires run only left and right, on the next only up and down. So they can cross. To change direction, they take a hole.</p><p>To find a way, let a <b>wave</b> run out from the start. When it reaches the goal, go back along its rings.</p>`,
        choice("Why not all directions on all layers?", ["The first few wires would then block all others", "Metal can't bend"], 0, "Order costs a few holes, and makes room for everyone.")),
      worked("what does a wire do to its neighbour?", [
        ["Two wires run side by side for 500 µm", mine], ["Between them 0.1 fF for each µm: 50 fF. To ground another 50 fF", sheet], ["The neighbour jumps from 0 to 1 V", ""], ["A quiet wire that nobody holds jumps by 1 × 50 ÷ 100 = 0.5 V", sum], ["So: hold it with a strong gate, leave more room, or put a ground wire between them", ""]]),
      ask(plain("A swap makes it 3 longer, and T is 1. What's the chance that it's kept?", 0.0498, "", "e⁻³ = <b>0.05</b>.")),
      card("Fault finding: slow after routing", `<p>Before the wires were drawn, your chip reached 500 MHz. Now it's 380.</p>`,
        choice("What happened?", ["The real wires are longer than the guess", "The clock is broken"], 0, "So the real R and C are extracted from the drawing, and the timing is checked again. Several times round.")),
      lab("deg-soc3", "sort it out, then wire it", `<p>Place 25 cells by “cooling”, then find a way for 19 nets on two layers.</p>`),
      reading("w", "How many units of wire are left after cooling (seed 1)?", "", 36.5, 37.5),
      compare("w", "after cooling", 37, "", "In the order of the alphabet it was 78."),
      practice],
    gens: [
      () => { const p = [0, 1, 2].map(() => [M.int(0, 9), M.int(0, 9)]), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys); if (!(w + h)) { p[0][0] = xs[0] + 1; } const a = w + h || 1; return whole(`Pins at ${p.map((q) => `(${q.join(", ")})`).join(", ")}. How long is half of the way around the box?`, a, `Width + height = <b>${a}</b>.`); },
      () => { const d = M.pick([1, 2, 4]), T = M.pick([1, 2, 4]); return plain(`A swap makes it ${d} longer, T is ${T}. What's the chance that it's kept?`, Math.exp(-d / T), "", `e^(−${d / T}) = <b>${r3(Math.exp(-d / T))}</b>.`); },
      () => { const a = M.pick([0.2, 0.35, 0.6, 1.2]), u = M.pick([0.6, 0.7, 0.8]); return plain(`Cells: ${a} mm². The floor should be ${u * 100}% full. How large is it, in mm²?`, a / u, "", `${a} ÷ ${u} = <b>${r3(a / u)}</b>.`); },
      () => { const c = M.pick([10, 20, 50]), g = M.pick([30, 50, 80]); return plain(`${c} fF to a neighbour that jumps by 1 V, and ${g} fF to ground. By how many volts does a quiet, loose wire jump?`, c / (c + g), "", `${c} ÷ ${c + g} = <b>${r3(c / (c + g))}</b>.`); },
      () => { const l = M.pick([500, 1000, 2000]), n = M.pick([2, 4, 5]); return whole(`A long wire's own delay goes with its length squared. You cut it into ${n} equal pieces with helpers between them. By what factor does the wire's delay shrink (without the helpers' own)?`, n, `${n} pieces with 1/${n * n} each: <b>${n}</b> times less, for ${l} µm or any other length.`); },
      () => oneOf([["What gets placed first?", ["Memories and pins", "The smallest gates"], 0, "The large ones leave no choice later."], ["What does a hole (via) cost?", ["Some resistance and room", "Nothing"], 0, "So routers avoid needless ones."], ["What does a ground wire between two others do?", ["It shields them from each other", "It carries more current"], 0, "The jump goes into ground."]])
    ] });

  // ---------- Unit 4 ----------
  G.add("soc", 4, {
    icon: "🏭", summary: "Before: is it right? After: is this one broken? And how your own design gets into real silicon.",
    formulas: [
      { f: "coverage = faults found ÷ all faults", says: "How good your test is.", ex: "39 of 40: 97.5%" },
      { f: "yield = e^(−area × defects)", says: "Large chips fail more often.", ex: "1 cm², 0.5 per cm²: 61%" },
      { f: "clocks = patterns × (chain + 1)", says: "What a scan test takes.", ex: "" }],
    steps: [
      card("There's no version 1.01", `<p>A program with a mistake gets an update. A chip with a mistake gets thrown away, after months, for a lot of money. So more people <b>check</b> chips than design them.</p>`,
        choice("When does a mistake cost the least?", ["In your simulation", "In the finished chip"], 0, "Each step later costs about ten times as much.")),
      card("Checked, or lucky?", `<p>Random tests find what you didn't think of. But did they visit every corner? <b>Coverage</b> keeps a list: each line, each state, each jump between states. An empty box means: never tried.</p><p>For small blocks, a <b>formal</b> tool can even prove a rule for all inputs at once.</p>`,
        choice("All tests pass, and the coverage is 60%. What does it mean?", ["The chip is good", "40% has never been looked at"], 1, "A test can't fail in a place it never went to.")),
      card("Every wafer has dust", `<p>Even with a perfect design, some chips come out broken. The larger the chip, the more likely a grain of dust hits it. The share of good ones is the <b>yield</b>.</p>`,
        plain("Chips of 2 cm², with 0.2 defects for each cm². How many percent are good?", 67, "", "e^(−0.4) = <b>67%</b>.", { tol: 0.02 })),
      card("Side doors", `<p>You can't reach a wire inside the chip. So all flip-flops get a second input, and in test mode they form <b>one long chain</b>. Now you can shift in any state, let one clock pass, and shift the result out.</p><p>That's a <b>scan chain</b>. It costs a few percent of the area.</p>`,
        plain("A chain of 500 flip-flops, and 100 patterns. How many clocks, at 501 for each pattern?", 50100, "", "100 × 501 = <b>50,100</b>. At 50 MHz that's a millisecond.")),
      card("Stuck at 0, stuck at 1", `<p>Pretend that each wire is stuck, once at 0 and once at 1. A pattern <b>finds</b> it if the result differs. A program looks for the fewest patterns that find nearly all.</p>`,
        choice("One fault can't be found by any pattern. What does that say?", ["The gate there does nothing useful", "The test is broken"], 0, "If nobody can notice that it's broken, nobody needs it.")),
      card("It tests itself", `<p>A shift register with feedback (LFSR) makes patterns that look random. A second one squeezes all answers into one number. If it's right, all is well.</p><p>So a memory or a car's chip checks itself at each start.</p>`,
        plain("An LFSR with 8 bits goes through all states but zero. How many is that?", 255, "", "2⁸ − 1 = <b>255</b>.", { exact: true })),
      worked("how good must the test be?", [
        ["10,000 chips, yield 95%: 500 are bad", mine], ["The test finds 39 of 40 faults: 97.5%", meas], ["Bad ones that slip through: about 12", sum], ["That's 1.3 in 1,000 sold ones", sum], ["A car maker wants less than 1 in a million. So one needs over 99.9%, and several kinds of tests", ""]]),
      card("Tapeout", `<p>The last weeks: DRC clean, LVS clean, timing clean in all corners, a list that two people sign. Then the file goes out. Months later, a small box arrives.</p><p>You can do that, too: at <b>Tiny Tapeout</b>, hundreds of people share one chip.</p>`,
        choice("The day before tapeout, you find a way to make it 2% faster. What do you do?", ["Leave it, and write it down for the next one", "Put it in quickly"], 0, "The most expensive mistakes were made on the last evening.")),
      ask(plain("200 faults, and your patterns find 188. What's the coverage, in percent?", 94, "", "188 ÷ 200 = <b>94%</b>.")),
      card("Fault finding: all fail", `<p>The first chips are back. All fail the test, in exactly the same way.</p>`,
        choice("What do you suspect?", ["Dust", "The design, or the test itself"], 1, "Dust hits each chip in another place. What's the same everywhere is yours.")),
      lab("deg-soc4", "is this chip broken?", `<p>Give a chip a side door, break each of its wires once, and see what your test notices. Then look at how to get a real one.</p>`),
      reading("c", "How many of the 40 faults do 8 patterns find?", "", 38.5, 39.5),
      compare("c", "found with 8 patterns", 39, "", "The last one sits at a gate that does nothing at all."),
      practice],
    gens: [
      () => { const a = M.pick([0.25, 0.5, 1, 2, 4]), d = M.pick([0.1, 0.2, 0.5]), y = 100 * Math.exp(-a * d); return plain(`A chip of ${a} cm², with ${d} defects for each cm². How many percent are good?`, y, "", `e^(−${r3(a * d)}) = <b>${r3(y)}%</b>.`); },
      () => { const n = M.pick([100, 200, 400]), f = n - M.int(2, 20); return plain(`${n} faults, ${f} found. What's the coverage, in percent?`, 100 * f / n, "", `${f} ÷ ${n} = <b>${r3(100 * f / n)}%</b>.`); },
      () => { const c = M.pick([100, 500, 1000, 2000]), p = M.pick([50, 200, 400]); return whole(`A scan chain of ${c}, and ${p} patterns, ${c} + 1 clocks each. How many clocks?`, p * (c + 1), `${p} × ${c + 1} = <b>${p * (c + 1)}</b>.`); },
      () => { const n = M.int(3, 12); return whole(`An LFSR with ${n} bits goes through all states but zero. How many?`, 2 ** n - 1, `2<sup>${n}</sup> − 1 = <b>${2 ** n - 1}</b>.`); },
      () => { const N = M.pick([1000, 10000]), y = M.pick([80, 90, 95]), c = M.pick([90, 95, 98]); const v = N * (100 - y) / 100 * (100 - c) / 100; return plain(`${N} chips, ${y}% are good. Your test finds ${c}% of the bad ones. How many bad ones slip through?`, v, "", `${r3(N * (100 - y) / 100)} × ${r3((100 - c) / 100)} = <b>${r3(v)}</b>.`); },
      () => oneOf([["Why is a large chip more than twice as dear as one of half the size?", ["Fewer fit on a wafer, and more of them are bad", "It needs more pins"], 0, "So makers split them into chiplets."], ["What can a formal tool do that a simulation can't?", ["Prove it for all inputs", "Run faster than the chip"], 0, "For small blocks, at least."], ["All chips fail at the same bit. What do you suspect?", ["The design", "Dust"], 0, "Dust doesn't repeat itself."]])
    ] });
})();
