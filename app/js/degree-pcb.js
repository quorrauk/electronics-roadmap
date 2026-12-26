// Degree, Year 3: PCB Design and Manufacture (four units). Step format: see maths-data.js.
(function () {
  const { M, G, r3, eng, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table } = EB.DEGREE.kit;

  // ---------- Unit 1 ----------
  G.add("pcb", 1, {
    icon: "🥪", summary: "Every current comes back. Give it a whole sheet of copper right below, and most trouble never starts.",
    formulas: [
      { f: "share within ±x = (2 ÷ π) × atan(x ÷ h)", says: "How close the return current stays. h: height above the ground.", ex: "" },
      { f: "U = L × ΔI ÷ Δt", says: "What each nH of loop costs you.", ex: "20 nH, 20 mA in 2 ns: 0.2 V" },
      { f: "R of a track = 0.5 mΩ × length ÷ width", says: "For the usual 35 µm of copper.", ex: "50 mm × 0.5 mm: 50 mΩ" }],
    steps: [
      card("The other half", `<p>You draw a track from A to B. But the current also has to get <b>back</b> from B to A. Track and way back form a loop, and a loop is an antenna and a coil.</p><p>So a good board isn't about tracks. It's about the way back.</p>`,
        choice("Fast current may choose its way in a whole sheet of copper. Which one does it take?", ["The shortest straight line", "Right under the track"], 1, "That makes the smallest loop. Slow current takes the straight line, since only resistance counts for it.")),
      card("Four layers", `<p>The usual order: <b>signals, ground, supply, signals</b>. The ground is only 0.2 mm below the top layer. On a two-layer board it's 1.5 mm away, and full of holes made by other tracks.</p><p>It costs a few pounds more, and saves days of searching.</p>`,
        choice("Your board has an ESP32 with its antenna, USB and a sensor. Two layers or four?", ["Four", "Two, to save £3"], 0, "Your first evening of searching for noise costs more.")),
      card("Never cut it", `<p>A long slot in the ground, or a track that runs through it, forces the way back to go <b>around</b>. The loop gets big, and it couples into its neighbours.</p>`,
        plain("The detour adds 25 nH. A line switches 20 mA in 2 ns. How many mV of trouble is that?", 250, "", "25 × 0.020 ÷ 2 = 0.25 V = <b>250 mV</b>.")),
      card("Changing layers", `<p>If a track goes through a via to the other side, its way back must change too. So put a <b>ground via</b> right beside each signal via.</p>`,
        choice("A fast line changes layers, and the nearest ground via is 20 mm away. What happens?", ["Nothing", "Its way back makes a detour of 20 mm"], 1, "You've built a slot without noticing.")),
      worked("how wide for the supply?", [
        ["The board draws 0.5 A, over 60 mm of track", mine], ["35 µm of copper: 0.5 mΩ for each square", sheet], ["0.2 mm wide: 300 squares = 150 mΩ, so 75 mV are lost", sum], ["0.5 mm wide: 120 squares = 60 mΩ, 30 mV", sum], ["The same way back in a whole layer: under 1 mΩ", sum], ["Take 0.5 mm. The 30 mV don't hurt before a regulator", mine]]),
      card("Capacitors, close by", `<p>When a chip switches, it needs current within a nanosecond. The regulator is too far away. A capacitor of 100 nF <b>right at the pin</b> gives it at once.</p><p>10 mm of track are about 5 to 8 nH, and spoil it.</p>`,
        choice("What matters most for that capacitor?", ["Its exact value", "How short its loop is"], 1, "100 nF or 220 nF is nearly the same. 2 mm or 10 mm isn't.")),
      ask(plain("A track 40 mm long and 0.25 mm wide, 35 µm of copper. How many mΩ?", 80, "", "160 squares × 0.5 = <b>80 mΩ</b>.")),
      card("Fault finding: it resets when the radio starts", `<p>On the bench supply all is well. On the board, the ESP32 restarts each time the Wi-Fi goes on. The supply track is 0.15 mm wide and 80 mm long, and the large capacitor sits at the socket.</p>`,
        choice("What do you change?", ["A wider track, and the large capacitor next to the chip", "A bigger battery"], 0, "0.4 A × 267 mΩ is 0.1 V, and on top comes the inductance.")),
      lab("deg-b1", "a room sensor on four layers", `<p>Work out what a ground layer buys you. Then draw a small Wi-Fi board in KiCad.</p>`),
      reading("f", "On four layers, how much of the return current stays within 1 mm, in %?", "%", 85, 89),
      compare("f", "within 1 mm, four layers", 87, "%", "On two layers it was 37%."),
      practice],
    gens: [
      () => { const l = M.pick([20, 40, 50, 100]), w = M.pick([0.2, 0.25, 0.5, 1]); return plain(`A track ${l} mm long and ${w} mm wide, 0.5 mΩ for each square. How many mΩ?`, 0.5 * l / w, "", `${r3(l / w)} squares × 0.5 = <b>${r3(0.5 * l / w)} mΩ</b>.`); },
      () => { const L = M.pick([5, 10, 20, 40]), i = M.pick([10, 20, 50]), t = M.pick([1, 2, 5]); return plain(`${L} nH of loop, ${i} mA in ${t} ns. How many mV?`, L * i / t, "", `${L} × ${i} ÷ ${t} = <b>${r3(L * i / t)} mV</b>.`); },
      () => { const h = M.pick([0.1, 0.2, 0.5, 1.5]), x = M.pick([0.2, 0.5, 1]); return plain(`A track ${h} mm above the ground. How much of its return current stays within ${x} mm on each side, in %?`, 200 / PI * Math.atan(x / h), "%", `2 ÷ π × atan(${r3(x / h)}) = <b>${r3(200 / PI * Math.atan(x / h))}%</b>.`); },
      () => { const i = M.pick([0.3, 0.5, 1, 2]), r = M.pick([20, 50, 80, 150]); return plain(`${i} A through a track of ${r} mΩ. How many mV are lost?`, i * r, "", `${i} × ${r} = <b>${r3(i * r)} mV</b>.`); },
      () => oneOf([["Which layer lies right below the parts?", ["Ground", "The supply"], 0, "The signals on top get a close way back."], ["Should you split the ground into “analogue” and “digital”?", ["Better not. Place the parts in separate areas instead", "Always"], 0, "A split makes a slot, and some track always crosses it."], ["A fast line changes layers. What goes beside it?", ["A ground via", "A test point"], 0, "So that its way back can follow."], ["What's above and below the antenna of a radio module?", ["No copper at all", "As much ground as possible"], 0, "Copper there detunes it."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("pcb", 2, {
    icon: "🪞", summary: "At fast edges, a track is a pipe. Where it changes its width, a part of the wave turns round.",
    formulas: [
      { f: "critical length ≈ rise time ÷ 6 × 150 mm/ns", says: "Shorter: a wire. Longer: a line.", ex: "1 ns: 25 mm" },
      { f: "reflection = (Z₂ − Z₁) ÷ (Z₂ + Z₁)", says: "What comes back.", ex: "" },
      { f: "Z of a pair = 2 × Z of one, in opposite mode", says: "USB: 90 Ω.", ex: "" },
      { f: "150 mm take 1 ns", says: "On a usual board.", ex: "1 mm: 6.7 ps" }],
    steps: [
      card("When does it matter?", `<p>Not the clock counts, but the <b>edge</b>. A signal needs time to run along the track. If the edge is over before the echo is back, nobody notices.</p><p>Rule of thumb: from a sixth of the edge on, treat it as a line.</p>`,
        plain("Edges of 0.8 ns, 150 mm in each ns. From which length on does it matter, in mm?", 20, "", "0.8 ÷ 6 × 150 = <b>20 mm</b>.")),
      card("What sets the ohms?", `<p>Wider track, or closer to the ground: more capacitance, <b>lower</b> impedance. Narrower or higher up: higher impedance.</p><p>The length doesn't matter at all.</p>`,
        choice("Your calculator says 105 Ω, and you need 90. What do you do?", ["Make the tracks wider", "Make them shorter"], 0, "Or bring them closer together.")),
      card("Two that belong together", `<p>USB sends each bit on <b>two</b> tracks, one up, one down. The receiver looks only at the <b>difference</b>. Noise that hits both cancels out, and their fields outside cancel too.</p>`,
        choice("Why must both be equally long?", ["So that up and down arrive at the same moment", "It looks tidy"], 0, "A difference in time turns into a jump that both make together, and that radiates.")),
      card("How equal is equal?", `<p>1 mm of difference is 6.7 ps. One bit lasts 83 ns at USB full speed, and 2 ns at high speed. So don't draw snakes for 0.1 mm.</p>`,
        plain("One track of a pair is 3 mm longer, 150 mm take 1 ns. How many ps later does it arrive?", 20, "", "3 ÷ 150 = 0.02 ns = <b>20 ps</b>. Fine for USB.")),
      worked("a line with a mismatch", [
        ["A 50 Ω source, a track of 50 Ω, a connector of 35 Ω, then 50 Ω again", mine], ["Reflection at the connector: (35 − 50) ÷ 85 = <b>−18%</b>", sum], ["On the far side: +18%", sum], ["The connector is only 3 mm long: 20 ps", sum], ["The two echoes come 40 ps apart. For an edge of 500 ps they nearly cancel", sum], ["So a short bad spot does little harm. A long one does", ""]]),
      card("Calm it down", `<p>A fast chip on a long track rings. The simplest cure: a resistor of 22 to 47 Ω <b>right at the sender</b>. Together with the chip's own resistance it matches the line, and the echo dies there.</p>`,
        plain("A chip has 20 Ω inside, the track 50 Ω. Which series resistor fits, in ohms?", 30, "", "50 − 20 = <b>30</b>. Take 33.")),
      ask(plain("A 90 Ω pair meets a cable of 100 Ω. How much comes back, in %?", 5.26, "%", "10 ÷ 190 = <b>5.3%</b>.")),
      card("Fault finding: works with one cable only", `<p>Your USB-C board gets power from an old charger with an A plug, but none from a new laptop with a C-to-C cable.</p>`,
        choice("What did you forget?", ["The two resistors of 5.1 kΩ on CC1 and CC2", "The ESD chip"], 0, "Without them, a C port believes that nobody is there, and stays off.")),
      lab("deg-b2", "a USB-C socket that works first time", `<p>Write the core of a field solver, find the width for 90 Ω, and draw it.</p>`),
      reading("z", "What impedance does the pair have with tracks of 0.32 mm?", "Ω", 87, 93),
      compare("z", "0.32 mm wide, gap 0.16 mm", 90, "Ω", "The maker's tool gives a slightly narrower track, since it counts the solder mask."),
      practice],
    gens: [
      () => { const t = M.pick([0.3, 0.5, 1, 2, 4]); return plain(`Edges of ${t} ns, 150 mm in each ns. From which length on do you treat a track as a line, in mm?`, 25 * t, "", `${t} ÷ 6 × 150 = <b>${r3(25 * t)} mm</b>.`); },
      () => { const a = M.pick([50, 75, 90, 100]), k = M.pick([1.1, 1.2, 1.5, 2]); return plain(`A line of ${a} Ω meets one of ${r3(a * k)} Ω. How much comes back, in %?`, 100 * (k - 1) / (k + 1), "%", `${r3(a * k - a)} ÷ ${r3(a * k + a)} = <b>${r3(100 * (k - 1) / (k + 1))}%</b>.`); },
      () => { const d = M.pick([1, 2, 5, 7.5, 15]); return plain(`Two tracks differ by ${d} mm, 150 mm take 1 ns. By how many ps do the signals differ?`, d / 0.15, "", `${d} ÷ 150 ns = <b>${r3(d / 0.15)} ps</b>.`); },
      () => { const r = M.pick([10, 17, 20, 25]), z = M.pick([50, 55, 60]); return plain(`A chip has ${r} Ω inside, the track ${z} Ω. Which series resistor matches them, in ohms?`, z - r, "", `${z} − ${r} = <b>${z - r}</b>.`); },
      () => { const b = M.pick([12, 480, 1000, 5000]); return plain(`${b} Mbit/s. How long does one bit last, in ns?`, 1000 / b, "", `1,000 ÷ ${b} = <b>${r3(1000 / b)} ns</b>.`); },
      () => oneOf([["Where does the ESD chip go?", ["Right behind the socket", "Right before the processor"], 0, "The spark must be caught before it's on the board."], ["A pair has to change layers. What do both need?", ["The same number of vias, and ground vias beside them", "Different lengths"], 0, "Keep them alike."], ["Which lines on your board are fast?", ["USB and the clock of a display", "The button and the LED"], 0, "Fast edges, not importance."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("pcb", 3, {
    icon: "📡", summary: "Your board mustn't disturb others, and mustn't be disturbed. Most of it is decided while you place the parts.",
    formulas: [
      { f: "loop field ∝ f² × area × I", says: "Small loops radiate little.", ex: "Half the area: half the field" },
      { f: "f(resonance) = 1 ÷ (2π√(L × C))", says: "Above it, a capacitor acts as a coil.", ex: "100 nF, 1 nH: 16 MHz" },
      { f: "a wire radiates best at λ ÷ 4", says: "A cable is the best antenna you have.", ex: "75 MHz: 1 m" }],
    steps: [
      card("Three words", `<p><b>EMC</b> means that devices get along. Each one <b>gives off</b> a little noise (emission), and must <b>bear</b> what others give off (immunity).</p><p>For each problem ask: who's the source, what's the path, who's the victim? Break one of the three.</p>`,
        choice("Your LED driver disturbs a radio through the supply cable. A filter at the cable breaks what?", ["The source", "The path"], 1, "Often the easiest of the three.")),
      card("Loops and cables", `<p>Two antennas on every board: the <b>loop</b> of current and its way back, and any <b>cable</b> that leaves the board. The cable is worse: it's long.</p><p>A cable radiates if its ground isn't quiet. 5 µA of common noise in 1 m can already be too much.</p>`,
        choice("Your board fails its emission test. You pull out the USB cable, and all is quiet. Where's the problem?", ["In the noise that gets onto the cable", "In the processor"], 0, "Keep fast parts away from the socket, and filter there.")),
      card("Capacitors aren't perfect", `<p>Each has some nH of leads. Together with C it resonates: below, it's a capacitor, above, a <b>coil</b>.</p>`,
        plain("100 nF with 1 nH. Where's the resonance, in MHz?", 15.9, "", "1 ÷ (2π√(10⁻⁷ × 10⁻⁹)) = <b>15.9 MHz</b>.")),
      card("Slow down", `<p>The faster the edge, the higher the frequencies in it. So make each edge only as fast as it has to be: a resistor in the line, or a lower “drive strength” in the chip's settings.</p>`,
        choice("An SPI display runs at 10 MHz with edges of 1 ns. You add 47 Ω. What gets better?", ["Emission and ringing, at no cost", "The speed"], 0, "The display still has 50 ns for each half clock.")),
      worked("how much is allowed?", [
        ["For homes, at 3 m, 30 to 230 MHz: 40 dBµV/m", sheet], ["40 dB is a factor of 100: <b>100 µV/m</b>", sum], ["A loop of 1 cm² with 1 mA at 100 MHz, at 3 m: about 4.4 µV/m", sum], ["10 mA and 10 cm²: 100 times as much, 440 µV/m. Failed", sum], ["The same with a ground sheet below: the area falls to a tenth", ""]]),
      card("Reviews", `<p>Professionals review each board before it's made, with a <b>list</b>, on another <b>day</b>, and with another <b>person</b>. Not because they're bad, but because everyone gets blind to their own work.</p>`,
        choice("What does a list do that experience doesn't?", ["It doesn't forget on a bad day", "It's faster"], 0, "Pilots with 20,000 hours use one too.")),
      ask(plain("A loop has 4 cm². You halve its area and its current. What's left of the field, in %?", 25, "%", "½ × ½ = <b>25%</b>.")),
      card("Fault finding: the touch key goes mad", `<p>A touch key works on the bench. In its case, next to a phone charger, it triggers all the time. If you touch the case, it stops.</p>`,
        choice("Which path does the noise take?", ["Through the charger's supply into the whole board, against your hand", "Light"], 0, "The board jumps up and down as a whole. A better charger, a filter, or a sum over several readings helps.")),
      lab("deg-b3", "twenty questions before you order", `<p>Let a program check your board file. Then go through 20 points with a red pen.</p>`),
      reading("d", "How far is the sample board's sensor from its capacitor, in mm?", "", 9.2, 9.6),
      compare("d", "distance to the capacitor", 9.4, "", "3 mm or less is what you want."),
      practice],
    gens: [
      () => { const c = M.pick([10, 100, 1000]), l = M.pick([0.5, 1, 2]); return plain(`${c} nF with ${l} nH. Where's the resonance, in MHz?`, 1e3 / (2 * PI * Math.sqrt(c * l)), "", `1 ÷ (2π√(LC)) = <b>${r3(1e3 / (2 * PI * Math.sqrt(c * l)))} MHz</b>.`); },
      () => { const f = M.pick([30, 75, 100, 300, 2400]); return plain(`At ${f} MHz, how long is a quarter of a wave in air, in cm?`, 7500 / f, "", `300 ÷ ${f} ÷ 4 = <b>${r3(7500 / f)} cm</b>.`); },
      () => { const d = M.pick([20, 26, 40, 46, 60]); return plain(`${d} dBµV/m. How many µV/m is that?`, 10 ** (d / 20), "", `10<sup>${d}/20</sup> = <b>${r3(10 ** (d / 20))}</b>.`, { tol: 0.03 }); },
      () => { const a = M.pick([2, 3, 4, 5, 10]), k = M.pick([2, 4]); return plain(`You make a loop ${a} times smaller and halve the current${k === 4 ? " twice" : ""}. How many times weaker is its field?`, a * k, "", `${a} × ${k} = <b>${a * k}</b>.`); },
      () => oneOf([["What does a spread-spectrum clock do?", ["It spreads the noise, so that no single peak stands out", "It radiates less in all"], 0, "It passes the test, but the energy is the same."], ["Where does a ferrite bead go?", ["At the place where a cable leaves the board", "At the crystal"], 0, "It turns fast noise into heat."], ["An off-the-shelf radio module with a certificate. What does it save you?", ["The radio tests of the module itself, not the tests of your product", "All tests"], 0, "The whole device must still comply."], ["The review finds nothing. What do you do?", ["Ask someone else", "Order at once"], 0, "There's always something."]])
    ] });

  // ---------- Unit 4 ----------
  G.add("pcb", 4, {
    icon: "🏭", summary: "A design is finished when someone else can build it, test it, and tell you what's wrong with number 17.",
    formulas: [
      { f: "yield = good boards ÷ all", says: "Per step, and multiplied over all steps.", ex: "0.98³ = 94%" },
      { f: "P(all good) = pⁿ", says: "n parts or joints, each good with p.", ex: "300 joints at 99.99%: 97%" },
      { f: "cost each = (fixed ÷ number) + cost of one", says: "Why the first five are so dear.", ex: "" }],
    steps: [
      card("Ask the factory first", `<p>Each maker has a list of limits: narrowest track, smallest hole, how close to the edge. Within it, all is cheap. Beyond it, prices jump.</p><p>Put those numbers into KiCad's rules <b>before</b> you route.</p>`,
        choice("Your design works with tracks of 0.15 mm. The maker could do 0.09 for extra money. What do you choose?", ["0.15 mm", "0.09 mm, it's more modern"], 0, "Always take the easiest one that works.")),
      card("Parts that exist", `<p>The parts list (<b>BOM</b>) names each part with its exact order number. Prefer what the assembler always has on the machine (“basic parts”): others cost a fee each.</p><p>For each important part, note a <b>second choice</b> with the same footprint.</p>`,
        choice("Your sensor isn't available for 30 weeks. What would have helped?", ["A second choice in the design from the start", "Ordering faster"], 0, "In 2021 that saved whole companies.")),
      card("Panels", `<p>Machines like large boards. So small ones are made in a <b>panel</b>, side by side, and broken apart in the end. Three round marks (<b>fiducials</b>) tell the machine where it is.</p>`,
        whole("Boards of 50 × 30 mm. How many fit onto a panel of 200 × 150 mm, without gaps?", 20, "4 × 5 = <b>20</b>.")),
      card("Test on the way", `<p>Find mistakes <b>early</b>. A wrong part found on the machine costs pennies, on the finished board a pound, in the customer's hands fifty.</p><p>So give each board test points: ground, each supply, a sign of life.</p>`,
        choice("Which test comes first?", ["Does the Wi-Fi work?", "Is there a short circuit?"], 1, "Look before you switch on.")),
      worked("what does one cost?", [
        ["Fixed: stencil and set-up £25, 4 special parts at £3 = £37", mine], ["For each: board £0.80, parts £6.20, assembly £1.50 = £8.50", mine], ["5 pieces: 37 ÷ 5 + 8.50 = <b>£15.90</b>", sum], ["100 pieces: 0.37 + 8.50 = <b>£8.87</b>", sum], ["If 5% need a repair of £6: + £0.30", sum]]),
      card("300 joints", `<p>If each joint is good with 99.9%, then 300 of them are <b>all</b> good with only 74%. So factories count bad joints per <b>million</b>.</p>`,
        plain("Each joint is good with 99.99%. A board has 500 of them. How many % of the boards are perfect?", 95.1, "%", "0.9999<sup>500</sup> = <b>95.1%</b>.")),
      ask(plain("Three steps with yields of 98, 95 and 99%. What's the overall yield, in %?", 92.2, "%", "0.98 × 0.95 × 0.99 = <b>92.2%</b>.")),
      card("Fault finding: the same part each time", `<p>12 of 100 boards fail, all with “too little current”. On all of them, the same tiny resistor stands up on one end, like a gravestone.</p>`,
        choice("What's the reason?", ["One of its pads joins a large copper area and heats up later", "Bad resistors"], 0, "The solder melts on one side first and pulls. Join pads to large areas by thin bridges (thermal relief).")),
      lab("deg-b4", "a jig that says PASS", `<p>Write the test program, then build a holder with springy pins, and prove that it can say FAIL.</p>`),
      reading("n", "Of the six pretend boards, how many pass?", "", 1.5, 2.5),
      compare("n", "boards that pass", 2, "", "The other four each get their own reason."),
      practice],
    gens: [
      () => { const f = M.pick([20, 30, 45]), v = M.pick([4, 6.5, 9]), n = M.pick([5, 10, 50, 100]); return plain(`£${f} fixed, £${v} for each board, ${n} boards. What does one cost, in pounds?`, f / n + v, "", `${f} ÷ ${n} + ${v} = <b>£${r3(f / n + v)}</b>.`); },
      () => { const y = [M.int(94, 99), M.int(95, 99), M.int(90, 99)]; const t = y.reduce((a, b) => a * b / 100, 100); return plain(`Three steps with yields of ${y.join(", ")}%. What's the overall yield, in %?`, t, "%", `<b>${r3(t)}%</b>.`); },
      () => { const n = M.pick([100, 200, 400]), b = M.pick([10, 50, 100, 200]); const v = 100 * (1 - b / 1e6) ** n; return plain(`${b} bad joints in a million, ${n} joints on a board. How many % of the boards have no bad joint?`, v, "%", `(1 − ${b} ÷ 1,000,000)<sup>${n}</sup> = <b>${r3(v)}%</b>.`); },
      () => { const w = M.pick([25, 40, 50]), h = M.pick([25, 30, 50]), W = 200, H = 150; return whole(`Boards of ${w} × ${h} mm on a panel of ${W} × ${H} mm, all the same way round, no gaps. How many?`, Math.floor(W / w) * Math.floor(H / h), `${Math.floor(W / w)} × ${Math.floor(H / h)} = <b>${Math.floor(W / w) * Math.floor(H / h)}</b>.`); },
      () => { const n = M.pick([100, 200, 500]), p = M.pick([2, 5, 8]), c = M.pick([5, 25, 40]); return plain(`${n} boards, ${p}% come back, and each return costs £${c}. How many pounds in all?`, n * p / 100 * c, "", `${n * p / 100} × ${c} = <b>£${n * p / 100 * c}</b>.`); },
      () => oneOf([["What does the pick-and-place file say?", ["Where each part goes, and how it's turned", "Its price"], 0, "Check the first board: rotations are often wrong."], ["Your jig has never said FAIL. What do you do?", ["Give it a bad board on purpose", "Be happy"], 0, "Otherwise you don't know if it can."], ["Where do test points go?", ["All on one side", "Wherever there's room"], 0, "Then one holder reaches them all."]])
    ] });
})();
