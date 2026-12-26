// Degree extras, group 2: making (theme from MIT), haptics (Stanford), mobile robots and robot arms (Southampton). Topics our own.
// Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table, hide } = EB.DEGREE.kit;

  // ===== How to Make (Almost) Anything =====
  G.add("hma", 1, {
    icon: "✂️", summary: "Flat sheets that click into boxes. The beam eats a hair's width, and that hair decides whether it holds.",
    formulas: [
      { f: "draw the finger = wish + kerf", says: "The beam takes half its width from each side.", ex: "8.89 + 0.16" },
      { f: "fit = finger − gap", says: "Above 0: it presses. Below 0: it rattles.", ex: "0.05 to 0.1 mm for plywood" }],
    steps: [
      card("One skill a week", `<p>A famous course at MIT teaches a new way of making each week: cutting, printing, boards, moulds, code. Each week ends with a small thing that works. At the end, you join them all in one project.</p><p>You can do the same in a makerspace. Look for one near you: most have a laser cutter and an open evening.</p>`,
        choice("Why a small finished thing every week?", ["You meet all the mistakes while they're cheap", "It looks good online"], 0, "By week ten you've finished ten times. That's the skill.")),
      card("The kerf", `<p>A laser burns a line about 0.1 to 0.2 mm wide: the <b>kerf</b>. It follows your line with its middle. So a piece comes out one kerf <b>smaller</b>, and a hole one kerf <b>larger</b>.</p>`,
        plain("You draw a 20 mm square. The kerf is 0.16 mm. How wide is the piece, in mm?", 19.84, "", "20 − 0.16 = <b>19.84</b>. Half a kerf goes on each side.", { tol: 0.001 })),
      card("Measure it", `<p>Draw a strip of 100 mm with nine cuts across, so ten pieces. Push them together and measure. What's missing was burned.</p>`,
        plain("Ten pieces, side by side, measure 98.5 mm instead of 100. All ten lost a kerf. How wide is it, in mm?", 0.15, "", "1.5 ÷ 10 = <b>0.15 mm</b>. Much more exact than measuring one.")),
      card("Firm, not split", `<p>Wood gives a little, so a finger may be 0.05 to 0.1 mm larger than its gap. Acrylic doesn't give: there 0, and a drop of glue. Always cut <b>two small test pieces</b> first. It costs a minute.</p>`,
        choice("Your sheet of “3 mm” plywood measures 2.7 mm. What must change in the drawing?", ["The depth of the fingers", "The kerf"], 0, "Otherwise they stand out by 0.3 mm. Measure each sheet.")),
      card("Never in the laser", `<p><b>PVC</b> and vinyl give off hydrogen chloride, which is bad for your lungs and eats the machine. Polycarbonate chars. Unknown plastic? Leave it. And <b>never walk away</b> from a running laser: it can start a fire.</p>`,
        choice("Someone brings black imitation leather, without a label. Do you cut it?", ["No", "Yes, slowly"], 0, "It's often PVC. Ask the maker for the material, or use scissors.")),
      worked("an edge of 80 mm", [
        ["About three thicknesses for each finger: 80 ÷ 9 = 8.9", ""], ["Rounded to an odd number: 9 pieces of 8.89 mm", sum], ["Odd, so that both ends look alike, and front and back are the same part", mine], ["Draw a finger as 8.89 + 0.16 + 0.04 = 9.09 mm", sum], ["Cut: 8.93. The gap comes out as 8.85. Pressed by 0.08 mm", sum]]),
      ask(plain("A finger should come out 10.05 mm wide. The kerf is 0.15 mm. What do you draw, in mm?", 10.2, "", "10.05 + 0.15 = <b>10.2</b>.", { tol: 0.001 })),
      card("Fault finding: it falls apart", `<p>You drew fingers and gaps of exactly 10 mm. Now it rattles.</p>`,
        choice("How large is the play, with a kerf of 0.16?", ["0.32 mm", "0.16 mm"], 0, "The finger lost one kerf, and the gap won one.")),
      lab("deg-hma1", "a box that clicks", `<p>Write a program that draws a box for any size, sheet and laser.</p>`),
      reading("s", "How much larger is a finger than its gap, once it's cut, in mm?", "mm", 0.07, 0.09),
      compare("s", "squeeze", 0.08, "mm", "Without the correction it would be −0.32."),
      practice],
    gens: [
      () => { const w = M.pick([10, 20, 35, 50]), k = M.pick([0.1, 0.15, 0.2]), hole = M.pick([true, false]); return plain(`You draw a ${hole ? "hole" : "piece"} of ${w} mm. The kerf is ${k} mm. How wide does it come out, in mm?`, hole ? w + k : w - k, "", `${w} ${hole ? "+" : "−"} ${k} = <b>${r3(hole ? w + k : w - k)}</b>.`, { tol: 0.0008 }); },
      () => { const n = M.pick([10, 20]), k = M.pick([0.1, 0.12, 0.18, 0.2]); return plain(`${n} pieces side by side are ${r3(n * k)} mm too short. How wide is the kerf, in mm?`, k, "", `${r3(n * k)} ÷ ${n} = <b>${k}</b>.`); },
      () => { const w = M.pick([200, 300, 600]), h = M.pick([150, 300, 400]), v = M.pick([10, 15, 20]); return plain(`A frame of ${w} × ${h} mm, cut at ${v} mm a second. How many seconds?`, 2 * (w + h) / v, "", `${2 * (w + h)} ÷ ${v} = <b>${r3(2 * (w + h) / v)}</b>.`); },
      () => oneOf([["Why an odd number of fingers?", ["Both ends of the edge are alike", "It's stronger"], 0, "Then each part fits either way round."], ["Which fit for acrylic?", ["Just touching, plus glue", "Pressed by 0.2 mm"], 0, "It would crack, perhaps only tomorrow."], ["Smoke but no cut. What do you try?", ["Slower, or a second pass", "More air"], 0, "And check the focus."]])
    ] });

  G.add("hma", 2, {
    icon: "🧊", summary: "Print one, then cast twenty. Layers, supports and shrinkage, and how to make soft things from hard ones.",
    formulas: [
      { f: "layers = height ÷ layer height", says: "Time goes with the layers.", ex: "40 ÷ 0.2 = 200" },
      { f: "clearance 0.2 to 0.4 mm", says: "For printed parts that should move.", ex: "" }],
    steps: [
      card("Layer by layer", `<p>A printer lays down lines of 0.4 mm in layers of about 0.2. Along the lines it's strong. <b>Between</b> the layers it's weak: often only half as strong.</p>`,
        choice("A hook is printed. How should it lie on the bed?", ["On its side, so the lines follow the hook", "Standing upright"], 0, "Upright, it breaks along a layer.")),
      card("What hangs, falls", `<p>Up to about 45° each layer rests on the last one. Beyond that, it needs <b>support</b>: ugly, slow and waste. Turn the part, cut it in two, or give a hole a pointed roof.</p>`,
        choice("A ball without supports?", ["Print two halves and glue them", "Print it slowly"], 0, "Each half lies flat on its largest face.")),
      card("Parts that move", `<p>Print a 5 mm hole, and it's about 4.8: the plastic is squeezed to the inside. For a pin that turns, leave 0.2 to 0.4 mm. Print a small <b>test comb</b> with gaps of 0.1 to 0.5, once for each printer.</p>`,
        plain("A 5 mm pin should turn easily. Clearance 0.3 mm in all. How wide do you draw the hole, in mm?", 5.3, "", "<b>5.3</b>. Then test it.", { tol: 0.001 })),
      card("One mould, many parts", `<p>Printing 20 scales takes a day. Pour a <b>silicone mould</b> round one, and cast resin into it every hour. Slope the sides by 2 to 3°, so it comes out. And round each inner corner, where air gets caught.</p>`,
        choice("You want a soft paw pad. What's hard, and what's soft?", ["Hard printed mould, soft silicone part", "Soft mould, soft part"], 0, "One side of the pair must give way, or you won't get it out.")),
      card("Look after yourself", `<p>Resins and their hardeners can make you <b>allergic for life</b>. Nitrile gloves, glasses, open window, nothing on your skin. A large lump gets hot by itself: stir small amounts. On skin, use only silicone sold for skin, and only after it has set.</p>`,
        choice("Your cup of resin smokes. What do you do?", ["Outside with it, on stone, and keep away", "Close a lid on it"], 0, "Its heat can't get out, and that makes it faster. Smaller amounts next time.")),
      worked("twenty scales for a tail", [
        ["Printing: 45 minutes each. 20 pieces: 15 hours", sum], ["Mould: one good print, sanded (2 h), silicone overnight", ""], ["Two moulds of 5 pieces: 2 rounds of an hour", sum], ["Your own work: 3 h against 20 × 5 minutes", ""], ["With 20 it's about even. With 100, the mould wins easily", mine]]),
      ask(plain("A part is 36 mm high, layers of 0.12 mm. How many layers?", 300, "", "36 ÷ 0.12 = <b>300</b>. With 0.24: half the time.")),
      card("Fault finding: sticky for ever", `<p>Your silicone never sets where it touches the resin print.</p>`,
        choice("What's a likely reason?", ["Something in the resin stops the reaction", "It's too cold"], 0, "Platinum silicone is touchy: sulphur and uncured resin block it. Cure and coat the print, and test a drop first.")),
      practice],
    gens: [
      () => { const h = M.pick([12, 24, 36, 60]), l = M.pick([0.12, 0.2, 0.3]); return plain(`A part ${h} mm high, layers of ${l} mm. How many layers?`, h / l, "", `${h} ÷ ${l} = <b>${r3(h / l)}</b>.`); },
      () => { const a = M.pick([20, 50, 80]), b = M.pick([10, 30]), c = M.pick([5, 10]); return plain(`A block of ${a} × ${b} × ${c} mm, 20% filled on average. PLA: 1.24 g/cm³. How many grams?`, a * b * c / 1000 * 0.2 * 1.24, "", `${a * b * c / 1000} cm³ × 0.2 × 1.24 = <b>${r3(a * b * c / 1000 * 0.248)}</b>.`); },
      () => { const n = M.pick([10, 20, 50]), t = M.pick([20, 30, 45]), s = M.pick([3, 5]), m = M.pick([4, 5, 10]); return plain(`${n} pieces: ${t} minutes each to print, or a mould for ${m} that takes ${s} hours to make and an hour for each round. How many hours does the mould way take?`, s + Math.ceil(n / m), "", `${s} + ${Math.ceil(n / m)} = <b>${s + Math.ceil(n / m)}</b>. Printing: ${r3(n * t / 60)}.`); },
      () => oneOf([["Where does a print break first?", ["Between two layers", "Along a line"], 0, "So turn the part before you print it."], ["What helps a part out of its mould?", ["Slightly sloping sides", "Sharp corners"], 0, "Two or three degrees are enough."]])
    ] });

  G.add("hma", 3, {
    icon: "🤖", summary: "The best tool is the one that you've built. Steps, belts and G-code, and how ten crafts become one project.",
    formulas: [
      { f: "steps/mm = 200 × 16 ÷ (teeth × 2)", says: "Stepper, microsteps, belt.", ex: "20 teeth: 80" },
      { f: "s = v² ÷ (2a)", says: "The way it needs to get up to speed.", ex: "100 mm/s, 1000: 5 mm" }],
    steps: [
      card("All the same machine", `<p>Laser, printer, plotter, mill: two or three axes and a <b>head</b>. Learn to build one, and you know them all. The easiest is a pen plotter: nothing hot, nothing sharp.</p>`,
        choice("Which part tells you what the machine can do?", ["The head", "The number of motors"], 0, "Pen, knife, nozzle, laser: the axes don't care.")),
      card("Steps into millimetres", `<p>A stepper has 200 steps for each turn. The driver cuts each into 16. A pulley with 20 teeth pulls a belt with 2 mm between teeth: 40 mm for each turn.</p>`,
        plain("How many microsteps for each mm?", 80, "", "3,200 ÷ 40 = <b>80</b>. So 0.0125 mm for each, on paper.")),
      card("G-code", `<p>Machines speak a language from the 1950s. <code>G0 X10 Y20</code>: go there quickly. <code>G1 X30 F600</code>: go straight there at 600 mm a <b>minute</b>. Your program from the last lab could write that as easily as a drawing.</p>`,
        plain("F900 means 900 mm a minute. How many mm a second is that?", 15, "", "900 ÷ 60 = <b>15</b>.")),
      card("Starting takes time", `<p>If a motor should start at full speed, it <b>loses steps</b>, and from then on all is shifted. So speed up gently. The way for it is v² ÷ (2a).</p>`,
        plain("Up to 120 mm/s with 1,500 mm/s². How many mm does it need?", 4.8, "", "14,400 ÷ 3,000 = <b>4.8</b>. And as much to stop.")),
      card("Many boards, one thing", `<p>In a large project, several small boards talk over two or three wires: I²C, RS-485, CAN. Each does <b>one</b> thing and can be tested alone. If the light fails, the motor still runs.</p>`,
        choice("A dragon with eyes, jaw, wings and smoke. One board or four?", ["Four small ones and a simple language between them", "One large one with 60 wires"], 0, "Then you can repair a wing without opening the head.")),
      worked("ten weeks, one project: a talking raven", [
        ["Cutting: the ribs of the body", ""], ["Printing: beak and joints. Casting: soft feet", ""], ["Your own board: eyes, sound, servo for the beak", ""], ["Network: remote and raven over ESP-NOW", ""], ["Each week one part, and each part works by itself", mine], ["In week 11 you only join them. That's hard enough", mine]]),
      ask(plain("16 teeth, 2 mm belt, 200 steps, 16 microsteps. How many for each mm?", 100, "", "3,200 ÷ 32 = <b>100</b>.")),
      card("Fault finding: the square is a staircase", `<p>Your plotter draws a square. After each round, it's shifted by 1 mm to the right.</p>`,
        choice("What's likely?", ["The x axis loses steps", "The pen is too thick"], 0, "Lower the acceleration, or raise the driver's current a bit. And feel for something that rubs.")),
      practice],
    gens: [
      () => { const t = M.pick([16, 20, 36]), m = M.pick([8, 16, 32]); return plain(`${t} teeth, belt with 2 mm, 200 steps for each turn, ${m} microsteps. How many for each mm?`, 200 * m / (2 * t), "", `${200 * m} ÷ ${2 * t} = <b>${r3(100 * m / t)}</b>.`); },
      () => { const v = M.pick([50, 100, 150, 200]), a = M.pick([500, 1000, 3000]); return plain(`Up to ${v} mm/s with ${a} mm/s². How many mm does it need?`, v * v / 2 / a, "", `${v * v} ÷ ${2 * a} = <b>${r3(v * v / 2 / a)}</b>.`); },
      () => { const f = M.pick([300, 600, 1200, 3000]), l = M.pick([50, 100, 240]); return plain(`G1 with F${f} (mm a minute), over ${l} mm. How many seconds?`, l / f * 60, "", `${l} ÷ ${f / 60} = <b>${r3(l / f * 60)}</b>.`); },
      () => oneOf([["What do you build first in a large project?", ["The part that you've never done before", "The nice cover"], 0, "Risk first, as always."], ["What makes a stepper lose steps?", ["Speeding up too hard", "Going too slowly"], 0, "It just can't follow the field any more."]])
    ] });

  // ===== Introduction to Haptics =====
  G.add("hap", 1, {
    icon: "🖐️", summary: "Your skin feels a bump that's a hundred times thinner than a hair. What it notices, and how to talk to it.",
    formulas: [
      { f: "most sensitive near 250 Hz", says: "For vibration, on the fingertip.", ex: "" },
      { f: "just noticeable ≈ 10%", says: "Weber: you feel ratios, not newtons.", ex: "10 N: 1 N more" }],
    steps: [
      card("Four little sensors", `${table([["Feels", "Best at"], ["pressure and edges", "0 to 5 Hz"], ["slipping, flutter", "5 to 50 Hz"], ["stretch of the skin", "slow"], ["vibration, through tools", "50 to 500 Hz"]])}<p>And muscles and joints feel <b>force</b> and place. Touch through a controller must cheat all of them.</p>`,
        choice("A pen writes on rough paper. What tells you how rough it is?", ["Vibration through the pen", "Pressure"], 0, "Your fingers never touch the paper.")),
      card("Where you feel finely", `<p>Two needles 2 to 3 mm apart are <b>two</b> on your fingertip, but <b>one</b> on your back until they're about 40 mm apart. Try it with a bent paper clip.</p>`,
        choice("You build a belt that shows the way with 8 motors round the waist. Do people feel them apart?", ["Yes, they're about 10 cm apart", "No"], 0, "With 40 motors it would be a blur.")),
      card("Ratios", `<p>In a hand that holds 100 g, you notice 10 g more. With 1 kg, it takes 100 g. That's <b>Weber's law</b>: about 10% for force.</p>`,
        plain("A trigger pushes back with 4 N. How many N more before you notice, at 10%?", 0.4, "", "4 × 0.1 = <b>0.4 N</b>.")),
      card("Little motors", `<ul><li><b>Coin motor (ERM):</b> an off-centre weight. Cheap, slow to start (50 ms or more), and strength and frequency go together.</li><li><b>LRA:</b> a mass on a spring, moved by a coil. Quick and crisp, but only near one frequency, about 200 Hz.</li><li><b>Servo or motor:</b> real force.</li></ul>`,
        choice("You want a short crisp click. Which one?", ["LRA", "Coin motor"], 0, "Phones do it like this: the “button” doesn't move at all.")),
      card("A language for skin", `<p>People can tell apart only <b>three or four</b> strengths, but many <b>rhythms</b>. So: one long is “yes”, two short are “come here”, three quick are “stop”. And let them switch it off.</p>`,
        choice("Which message is safest in a loud, dark hall?", ["Three quick pulses, repeated until you press", "A slightly stronger pulse"], 0, "Rhythm survives thick clothes. Strength doesn't.")),
      worked("a band that taps you", [
        ["Coin motor: 80 mA, spins up in about 60 ms", sheet], ["So the shortest useful pulse: 80 to 100 ms", mine], ["“Come here”: 100 on, 100 off, 100 on = 0.3 s", ""], ["80 mA × 0.2 s = 16 mA·s, or 0.0044 mAh", sum], ["200 messages a day: 0.9 mAh. The radio costs more", sum]]),
      ask(plain("You hold 2 kg. How many g more do you notice, at 10%?", 200, "", "<b>200 g</b>.")),
      card("Fault finding: nobody feels it", `<p>On your desk the band hums strongly. Worn over a jacket: nothing.</p>`,
        choice("What helps most?", ["Press it to the skin, or to a stiff plate that does", "A higher frequency"], 0, "Soft cloth eats 200 Hz. A tight strap is worth more than a larger motor.")),
      practice],
    gens: [
      () => { const w = M.pick([50, 200, 500, 3000]), k = M.pick([8, 10, 12]); return plain(`You hold ${w} g. How many g more do you notice, at ${k}%?`, w * k / 100, "", `${w} × ${k / 100} = <b>${r3(w * k / 100)}</b>.`); },
      () => { const i = M.pick([60, 80, 100]), t = M.pick([0.1, 0.2, 0.5]), n = M.pick([100, 500]); return plain(`${n} pulses of ${t} s at ${i} mA. How many mAh?`, i * t * n / 3600, "", `${i} × ${r3(t * n)} s ÷ 3,600 = <b>${r3(i * t * n / 3600)}</b>.`); },
      () => { const r = M.pick([6000, 9000, 12000, 13800]); return plain(`A coin motor turns ${r} times a minute. How many Hz do you feel?`, r / 60, "", `${r} ÷ 60 = <b>${r3(r / 60)} Hz</b>.`); },
      () => oneOf([["Which place feels the finest?", ["Fingertip", "Back"], 0, "Lips are good, too."], ["What do you use for many different messages?", ["Rhythm", "Strength"], 0, "Three strengths at most."], ["A game controller rumbles all the time. What happens?", ["You stop noticing it", "You feel it better"], 0, "Skin gets used to things in seconds. Save it for what matters."]])
    ] });

  G.add("hap", 2, {
    icon: "🧱", summary: "A wall made of code. A motor pushes back when you touch it, a thousand times a second, or the wall shakes.",
    formulas: [
      { f: "F = k × depth", says: "A wall is a stiff spring that only pushes.", ex: "1000 N/m, 2 mm: 2 N" },
      { f: "calm if rubbing > k × T ÷ 2", says: "T: time between two looks.", ex: "0.6 N·s/m, 1 ms: 1200 N/m" }],
    steps: [
      card("The loop", `<p>Read where the hand is. Work out the force. Drive the motor. <b>Again</b>, 1,000 times a second. Outside the wall, the force is 0. Inside, it grows with depth. Your hand believes it.</p>`,
        plain("A wall of 800 N/m. You press with 2 N. How deep do you sink in, in mm?", 2.5, "", "2 ÷ 800 = <b>2.5 mm</b>. Real wood: less than a hundredth of that.")),
      card("Why it may shake", `<p>The computer looks, then holds its force <b>until the next look</b>. On your way out it still pushes as if you were deeper. So it gives back more than you put in. The extra energy makes the wall buzz.</p>`,
        choice("What makes it worse?", ["Stiffer wall, or looking less often", "Softer wall"], 0, "Extra energy grows with both.")),
      card("The limit", `<p>Real rubbing b eats energy. It's calm as long as b is larger than k × T ÷ 2. So the stiffest wall is <b>2b ÷ T</b>.</p>`,
        plain("b = 0.5 N·s/m, looks 2,000 times a second. What's the stiffest wall, in N/m?", 2000, "", "2 × 0.5 × 2,000 = <b>2,000</b>.")),
      card("Rubbing by code", `<p>Add a force against the <b>speed</b>, and walls can be stiffer. But you get speed from the difference of two readings, and that's full of steps. A little helps. Too much, and it shakes from that alone.</p>`,
        choice("Which sensor helps with this?", ["One with finer steps", "One with a longer range"], 0, "Half the step size, half the noise in the speed.")),
      card("Tricks", `<p>To feel hard, a wall needn't be stiff. Add a short <b>knock</b> of 100 to 300 Hz when you touch it, as a real table gives. With the same motor, it then feels like wood instead of foam.</p>`,
        choice("Why does a tap on wood differ from a tap on metal?", ["They ring at other frequencies", "Metal is colder"], 0, "So play the right ring, and people name the right stuff.")),
      worked("clicks in a smooth knob", [
        ["A hill every 30°: force = −A × sin(12 × angle)", mine], ["It pulls you into the nearest valley. Over the top, it flips: a click", ""], ["With a coin motor: no force, just a tick at each edge", ""], ["Edge without play: at 3.9 and 4.1 it clicks again and again", meas], ["So change only a sixth of a width past the edge: 56 clicks became 6", meas]]),
      ask(plain("k = 1,500 N/m, looks 1,000 times a second. How much rubbing does it need at least, in N·s/m?", 0.75, "", "1,500 × 0.001 ÷ 2 = <b>0.75</b>.")),
      card("Fault finding: it pulls you in", `<p>When you leave the wall, it holds on to you for a moment.</p>`,
        choice("What did you forget?", ["A wall only pushes: cut off negative forces", "A stronger motor"], 0, "The damper pulls while you move out. <code>max(0, …)</code>.")),
      lab("deg-hap1", "a wall that isn't there", `<p>Find out when it buzzes. Then give a smooth knob clicks that you can feel.</p>`),
      reading("k", "At 1,000 looks a second and without a damper: what's the stiffest wall you've tried out, in N/m?", "", 900, 1000),
      compare("k", "stiffest wall", 949, "N/m", "Theory: 1,200. The steps of the sensor cost the rest."),
      practice],
    gens: [
      () => { const k = M.pick([200, 500, 1000, 2500]), f = M.pick([1, 2, 5]); return plain(`A wall of ${k} N/m. You press with ${f} N. How deep do you sink in, in mm?`, 1000 * f / k, "", `${f} ÷ ${k} = <b>${r3(1000 * f / k)} mm</b>.`); },
      () => { const b = M.pick([0.2, 0.5, 1, 2]), hz = M.pick([300, 1000, 4000]); return plain(`Rubbing ${b} N·s/m, ${hz} looks a second. What's the stiffest calm wall, in N/m?`, 2 * b * hz, "", `2 × ${b} × ${hz} = <b>${r3(2 * b * hz)}</b>.`); },
      () => { const f = M.pick([2, 5, 8]), r = M.pick([2, 4, 6]); return plain(`${f} N at the end of a ${r} cm handle. What torque must the motor give, in N·m?`, f * r / 100, "", `${f} × ${r / 100} = <b>${r3(f * r / 100)}</b>.`); },
      () => { const n = M.pick([400, 1000, 4096]), r = M.pick([20, 40]); return plain(`An encoder with ${n} steps for each turn, on a handle of ${r} mm radius. How many mm is one step?`, 2 * PI * r / n, "", `${r3(2 * PI * r)} ÷ ${n} = <b>${r3(2 * PI * r / n)}</b>.`); },
      () => oneOf([["How often do haptic loops usually run?", ["About 1,000 times a second", "About 60 times a second"], 0, "Eyes are happy with 60. Fingers aren't."], ["What does the pretend wall do on your way out?", ["Gives back too much energy", "Nothing"], 0, "It still pushes for the depth of a moment ago."]])
    ] });

  G.add("hap", 3, {
    icon: "🎯", summary: "Feel something that's elsewhere, and test honestly whether people really feel it.",
    formulas: [
      { f: "chance = 1 ÷ choices", says: "What you'd get by guessing.", ex: "4 patterns: 25%" },
      { f: "delay < 10 to 50 ms", says: "Or touch and picture fall apart.", ex: "" }],
    steps: [
      card("Two robots, one hand", `<p>You move a handle here, an arm moves there. What it touches is sent back. That's <b>teleoperation</b>. Surgeons use such arms, often without any feeling, and they learn to <b>see</b> force from how the thread bends.</p>`,
        choice("The line has a delay of half a second. What does a stiff wall do now?", ["It shakes badly", "It's just late"], 0, "k × T ÷ 2 with T = 0.5 s. Send the plan instead (“go to this spot”), and let the far side do the touching.")),
      card("Fooling the hand", `<p>Your eyes win. If a drawn spring hardly gives while your hand moves by 2 cm, it <b>feels hard</b>, though it's soft. In VR, a warm lamp and a breeze do more than an expensive glove.</p>`,
        choice("Your prop's lever is too soft, and you can't change the spring. What helps?", ["A sound and a display that react as if it were heavy", "Nothing"], 0, "“Pseudo-haptics”: cheap, and it works.")),
      card("Do they really feel it?", `<p>Never ask “did you feel two pulses?”. People say yes. Play one of four patterns, <b>by chance</b>, and let them say which. Then compare with guessing.</p>`,
        plain("Four patterns, 40 tries. How many right ones would you expect from mere guessing?", 10, "", "40 ÷ 4 = <b>10</b>.")),
      card("Who's mixed up with whom?", `<p>Draw a table: played down the side, answered along the top. If “two short” is often called “three short”, change <b>that pair</b>. One number for all hides it.</p>`,
        choice("A pattern is right in 38 of 40, another in 21 of 40. What do you do?", ["Replace the second one", "Report 74% on average"], 0, "The average makes no one happy.")),
      card("Fair conditions", `<p>Headphones with noise, or they <b>hear</b> the motor. Other orders for each person. Breaks, since skin gets tired. And everyone may stop at any time, without a reason.</p>`,
        choice("Everyone does pattern A first, then B. B is better. Is B better?", ["You can't tell: they've practised", "Yes"], 0, "Let half of them begin with B.")),
      worked("is 17 of 40 more than luck?", [
        ["Four patterns: guessing gives 10 of 40", sum], ["Spread by luck: √(40 × 0.25 × 0.75) = 2.7", sum], ["17 is 7 above: 2.6 times the spread", sum], ["Rarely luck. But at 42% it's still a bad signal", mine], ["Goal for a warning: 38 of 40 or more", mine]]),
      ask(plain("Three patterns, 60 tries. What's the spread by luck: √(n × p × (1 − p))?", 3.65, "", "√(60 × 1/3 × 2/3) = <b>3.65</b>.")),
      card("Fault finding: 100% right", `<p>All your testers get everything right, even with the motor hardly moving.</p>`,
        choice("What do you check?", ["Whether they hear it, or see your face", "Nothing, it's perfect"], 0, "And whether the order is really random.")),
      practice],
    gens: [
      () => { const c = M.pick([2, 3, 4, 5, 8]), n = c * M.pick([10, 12, 20]); return whole(`${c} patterns, ${n} tries. How many right ones from mere guessing?`, n / c, `${n} ÷ ${c} = <b>${n / c}</b>.`); },
      () => { const c = M.pick([2, 4, 5]), n = M.pick([20, 50, 100]); const v = Math.sqrt(n / c * (1 - 1 / c)); return plain(`${c} patterns, ${n} tries. What's the spread by luck: √(n × p × (1 − p))?`, v, "", `<b>${r3(v)}</b>. Two of these above guessing is a good sign.`); },
      () => { const a = M.int(20, 39), n = 40; return plain(`${a} of ${n} right. How many percent?`, 100 * a / n, "", `<b>${r3(100 * a / n)}%</b>.`); },
      () => oneOf([["Why play noise in headphones?", ["So they can't hear the motor", "To make it harder"], 0, "Otherwise you test their ears."], ["What wins if eye and hand disagree?", ["Mostly the eye", "Mostly the hand"], 0, "That's why pictures can make things feel heavy."]])
    ] });

  // ===== Intelligent Mobile Robotics =====
  G.add("imr", 1, {
    icon: "🧭", summary: "The robot has a map, but no idea where it is. Let 1,500 guesses drive along, and the wrong ones die out.",
    formulas: [
      { f: "v = (left + right) ÷ 2, turn = (right − left) ÷ b", says: "Two wheels, distance b.", ex: "" },
      { f: "weight = how well a guess explains what I see", says: "Then draw new guesses by weight.", ex: "" }],
    steps: [
      card("Counting wheels", `<p>Two wheels, and you know how far each has turned: that gives the way and the turn. It's called <b>odometry</b>. But a wheel slips, and each small error in the angle grows with every metre.</p>`,
        plain("Left 0.50 m, right 0.54 m, wheels 0.20 m apart. By how many radians has it turned?", 0.2, "", "0.04 ÷ 0.2 = <b>0.2 rad</b>, or 11.5°.")),
      card("Wrong by 2°", `<p>If the angle is off by only 2°, you're off to the side by 3.5 cm after 1 m, and by 35 cm after 10.</p>`,
        plain("Off by 3°, and it drives 5 m. How far to the side is it, in cm?", 26.2, "", "500 × sin(3°) = <b>26 cm</b>. So it must look round.")),
      card("A cloud of guesses", `<p>Spread 1,500 guesses over the map: each a place and a direction. If the robot drives 50 cm, <b>all</b> guesses do, each with a little luck of its own. That's a <b>particle filter</b>.</p>`,
        choice("Why a little luck for each?", ["The robot doesn't know exactly how far it went, either", "It looks nicer"], 0, "The cloud should be as unsure as you are.")),
      card("Ask each guess", `<p>“If you were right, what would the sensors say?” Compare with what they <b>do</b> say. A good match gets a large weight. A guess inside a wall gets 0.</p>`,
        plain("A guess expects 2.0, the sensor says 2.6. Spread 0.6. What's e^(−(difference ÷ spread)² ÷ 2)?", 0.607, "", "e^−0.5 = <b>0.61</b>.")),
      card("Draw again", `<p>Draw 1,500 new guesses from the old ones, by weight: good ones several times, bad ones hardly ever. After ten looks, the cloud sits on one spot. That's <b>survival</b>.</p>`,
        plain("A guess has 0.2% of all the weight. Of 1,500 new ones, how many come from it, on average?", 3, "", "1,500 × 0.002 = <b>3</b>.")),
      card("Two rooms alike", `<p>In a hall with two equal corners, <b>two</b> clouds remain. That's right! It really can't know yet. It only gets clear in the corridor. A single number for “where am I” would lie.</p>`,
        choice("Two clouds, one in each corner. What does the mean say?", ["Somewhere between, where it surely isn't", "The right place"], 0, "Look at the spread before you believe a mean.")),
      worked("carried away", [
        ["Somebody lifts the robot and puts it into another room", ""], ["All guesses sit in the old room. None fits any more", ""], ["But they're all there is: found again in 0 of 10 drives", meas], ["Cure: 5% new guesses each time, anywhere", mine], ["Found again: 10 of 10. The price: a slightly less sharp cloud", meas]]),
      ask(plain("Left −0.10 m, right 0.10 m, wheels 0.20 m apart. By how many radians does it turn?", 1, "", "0.2 ÷ 0.2 = <b>1 rad</b>, on the spot.")),
      card("Fault finding: sure, and wrong", `<p>The cloud is tiny after two looks. And it's in the wrong room.</p>`,
        choice("What's wrong?", ["It trusts its sensor too much", "Too many guesses"], 0, "Allow for larger errors, and for surprises such as a person in the way.")),
      lab("deg-imr1", "lost in a flat", `<p>Let 1,500 guesses find out where the robot is. Then carry it away.</p>`),
      reading("f", "Carried away, with 5% fresh guesses: how many of 10 find themselves again?", "", 8, 10),
      compare("f", "found again", 10, "", "Without fresh guesses: 0."),
      practice],
    gens: [
      () => { const l = M.int(10, 60) / 100, d = M.pick([0.02, 0.05, 0.1]), b = M.pick([0.1, 0.2, 0.25]); return plain(`Left ${l} m, right ${r3(l + d)} m, wheels ${b} m apart. By how many radians has it turned?`, d / b, "", `${d} ÷ ${b} = <b>${r3(d / b)}</b>.`); },
      () => { const a = M.pick([1, 2, 3, 5]), s = M.pick([2, 5, 10]); return plain(`Off by ${a}°, and it drives ${s} m. How far to the side is it, in cm?`, s * 100 * Math.sin(a * PI / 180), "", `${s * 100} × sin(${a}°) = <b>${r3(s * 100 * Math.sin(a * PI / 180))}</b>.`); },
      () => { const e = M.pick([0.2, 0.5, 1]), s = M.pick([0.5, 1]); return plain(`A guess is off by ${e}, spread ${s}. What's its weight, e^(−(${e} ÷ ${s})² ÷ 2)?`, Math.exp(-e * e / s / s / 2), "", `<b>${r3(Math.exp(-e * e / s / s / 2))}</b>.`); },
      () => { const n = M.pick([500, 1000, 2000]), w = M.pick([0.1, 0.5, 2]); return plain(`${n} guesses. One has ${w}% of all the weight. How many copies does it get, on average?`, n * w / 100, "", `${n} × ${w / 100} = <b>${r3(n * w / 100)}</b>.`); },
      () => oneOf([["All guesses have the same weight. What did the sensor tell you?", ["Nothing new", "That you're lost"], 0, "They all explain it equally well."], ["What do you need more of in a larger flat?", ["Guesses", "Wheels"], 0, "At the start, they have to cover all of it."]])
    ] });

  G.add("imr", 2, {
    icon: "🗺️", summary: "Draw the map while driving, then find a way through it that a real robot with a real width can take.",
    formulas: [
      { f: "log odds: + for “wall”, − for “free”", says: "One number for each square, just add.", ex: "" },
      { f: "A*: cost so far + straight line to the goal", says: "Try the most promising square first.", ex: "" }],
    steps: [
      card("A map of maybes", `<p>Cut the floor into squares of 5 cm. For each, keep how sure you are that it's <b>blocked</b>. An echo from 1.2 m says: the squares on the way are free, the one at 1.2 m is probably blocked.</p>`,
        whole("A room of 4 × 5 m in squares of 5 cm. How many squares?", 8000, "80 × 100 = <b>8,000</b>. One byte each is plenty.")),
      card("Just add", `<p>Take the logarithm of the odds. Then “probably blocked” is +0.85, “probably free” is −0.4, and each new look is just <b>added</b>. Five looks that agree beat one that's wrong.</p>`,
        plain("Three times +0.85, twice −0.4. What's the sum?", 1.75, "", "2.55 − 0.8 = <b>1.75</b>. That's 85% blocked.")),
      card("Map and place at once", `<p>For a map, you must know where you are. To know where you are, you need a map. Solving both together is called <b>SLAM</b>. The trick is the <b>loop</b>: if you come back to a known corner, you know how wrong you were, and can bend the whole way right.</p>`,
        choice("Back at the start, your map says you're 40 cm beside it. What do you do with the 40 cm?", ["Spread them over the whole loop", "Jump at the end"], 0, "The error grew little by little, so take it back little by little.")),
      card("Find a way", `<p>Start with the first square. Always go on from the one with the smallest <b>cost so far + straight line to the goal</b>. That's <b>A*</b>. It finds the shortest way, and doesn't look into every corner.</p>`,
        plain("Cost so far 7.0. The goal is 3 to the right and 4 up. What's the total?", 12, "", "7 + 5 = <b>12</b>.")),
      card("Never too much", `<p>The guess for the rest must <b>never be too large</b>. If it is, A* may throw away the best way. The straight line is safe: nothing's shorter.</p>`,
        choice("You use a guess of 0 everywhere. What happens?", ["Still the shortest way, but it tries far more squares", "It fails"], 0, "Then it's Dijkstra's method: 196 squares in place of 109, in your lab.")),
      card("A robot isn't a dot", `<p>Blow up all walls by half the robot's width. Then you may plan as if it were a dot. And let squares <b>near</b> a wall cost more: it'll then drive down the middle, if there's room.</p>`,
        plain("A robot 24 cm wide, squares of 5 cm. By how many squares do you blow up the walls (rounded up)?", 3, "", "12 ÷ 5 = 2.4, so <b>3</b>. And no slanted steps round corners.")),
      worked("from the hall to the kitchen", [
        ["Map: 24 × 13 squares, one long way round", ""], ["Tries everything: 28.0 squares long, looked at 196", meas], ["A*: 28.0 too, looked at 109", meas], ["Cutting corners: 26.8, but it would scrape along five of them", meas], ["Shy of walls: 28.0, with 8 squares beside a wall instead of 10", meas]]),
      ask(plain("Cost so far 4.4. The goal is 6 right and 8 down. What's the total?", 14.4, "", "4.4 + 10 = <b>14.4</b>.")),
      card("Fault finding: the ghost wall", `<p>Your map has a wall in the middle of the hall. Someone stood there for a moment.</p>`,
        choice("How does it go away?", ["Drive by again: “free” is added until it's gone. And limit how sure it can get", "Start again"], 0, "If the sum may only go up to 4, ten looks are enough to change its mind.")),
      lab("deg-imr2", "from here to there", `<p>Write A*, keep it from cutting corners, and make it shy of walls.</p>`),
      reading("t", "How many squares does A* try?", "", 105, 113),
      compare("t", "tried", 109, "", "Without the guess: 196."),
      practice],
    gens: [
      () => { const c = M.int(2, 12), [a, b, h] = M.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]); return whole(`Cost so far ${c}. The goal is ${a} right and ${b} up. What's the total for A*, with a straight line?`, c + h, `${c} + ${h} = <b>${c + h}</b>.`); },
      () => { const w = M.pick([3, 4, 6]), l = M.pick([4, 5, 8]), s = M.pick([5, 10]); return whole(`A room of ${w} × ${l} m in squares of ${s} cm. How many squares?`, w * l * 10000 / s / s, `${w * 100 / s} × ${l * 100 / s} = <b>${w * l * 10000 / s / s}</b>.`); },
      () => { const a = M.int(2, 6), b = M.int(0, 3); return plain(`A square was “blocked” ${a} times (+0.85 each) and “free” ${b} times (−0.4 each). What's the sum?`, 0.85 * a - 0.4 * b, "", `<b>${r3(0.85 * a - 0.4 * b)}</b>.`); },
      () => { const s = M.pick([0.5, 1, 2, 3]); return plain(`The log odds are ${s}. How sure is “blocked”, in percent: 100 ÷ (1 + e^(−${s}))?`, 100 / (1 + Math.exp(-s)), "", `<b>${r3(100 / (1 + Math.exp(-s)))}%</b>.`); },
      () => oneOf([["What happens if the guess for the rest is too large?", ["It's faster, but may miss the shortest way", "It's more exact"], 0, "Sometimes that's a good trade."], ["What does closing a loop give you?", ["The size of your error so far", "A shorter way"], 0, "Then you can spread it out."]])
    ] });

  G.add("imr", 3, {
    icon: "🚶", summary: "People walk about, doors shut. How a robot decides from moment to moment, and stays polite and safe.",
    formulas: [
      { f: "stop = v × reaction + v² ÷ (2a)", says: "Then you know how fast it may go.", ex: "0.5 m/s: 0.23 m" },
      { f: "sense → decide → act, 10 times a second", says: "With the simplest layer always in charge of safety.", ex: "" }],
    steps: [
      card("Two clocks", `<p>Planning the way: once a second is enough. <b>Dodging</b>: 10 to 50 times a second. <b>Stopping</b> when something touches the bumper: at once, in hardware or an interrupt. Each layer can be overruled by the simpler one below it.</p>`,
        choice("The planner hangs. What must still work?", ["Stopping", "The map"], 0, "So the bumper cuts the motors by itself.")),
      card("How fast may it go?", `<p>It must be able to stop within the distance that it can <b>see</b>. Reaction and braking add up.</p>`,
        plain("0.6 m/s, reaction 0.2 s, braking with 1 m/s². How many m until it stops?", 0.3, "", "0.12 + 0.18 = <b>0.30 m</b>.")),
      card("Dodge by trying out", `<p>Ten times a second, take 50 pairs of speed and turn that it could reach now. <b>Simulate</b> each for two seconds. Throw out those that hit something. Of the rest, take the one that gets nearest to the goal and stays away from things. That's the <b>dynamic window</b>.</p>`,
        plain("50 pairs, 20 steps each, 10 times a second. How many steps a second?", 10000, "", "<b>10,000</b>. An ESP32 can do that.")),
      card("Behaviour as a tree", `<p>“If the battery is low, go home. Otherwise, if someone waves, go there. Otherwise, wander.” Write such rules as a <b>behaviour tree</b>: it's read from the left, 10 times a second, and the first that fits wins.</p>`,
        choice("Where does “stop if someone's in the way” belong?", ["At the far left", "At the end"], 0, "What matters most is asked first.")),
      card("Good manners", `<p>Stay 1.2 m away from people, and don't come up from behind. Slow down <b>before</b> it's needed, so they see that you've seen them. A lamp or a turn of the head shows where it wants to go.</p>`,
        choice("Robot and person meet in a corridor. Both dodge to the same side, twice. What helps?", ["The robot stops and waits", "It drives faster"], 0, "Being easy to foresee beats being clever.")),
      worked("a drinks robot for a party", [
        ["Sees 1.0 m ahead. Reaction 0.15 s, brakes with 0.8 m/s²", meas], ["At 0.5 m/s: 0.075 + 0.156 = 0.23 m. Plenty", sum], ["With full glasses: brake at 0.3 at most, so 0.49 m. Still fine", sum], ["Bumper all round, and a red button on top", mine], ["No stairs in reach: a sensor that looks down, at each wheel", mine]]),
      ask(plain("1.0 m/s, reaction 0.1 s, braking with 2 m/s². How many m until it stops?", 0.35, "", "0.1 + 0.25 = <b>0.35 m</b>.")),
      card("Fault finding: it freezes", `<p>In a full room, your robot stands still for minutes.</p>`,
        choice("What's happening?", ["Every way hits somebody, if everyone keeps walking", "The battery"], 0, "The “freezing robot”. People make room if it moves on slowly and says so.")),
      practice],
    gens: [
      () => { const v = M.pick([0.3, 0.5, 0.8, 1]), t = M.pick([0.1, 0.2, 0.3]), a = M.pick([0.5, 1, 2]); return plain(`${v} m/s, reaction ${t} s, braking with ${a} m/s². How many m until it stops?`, v * t + v * v / 2 / a, "", `${r3(v * t)} + ${r3(v * v / 2 / a)} = <b>${r3(v * t + v * v / 2 / a)}</b>.`); },
      () => { const n = M.pick([20, 50, 100]), s = M.pick([10, 20]), h = M.pick([5, 10, 20]); return whole(`${n} pairs, ${s} steps each, ${h} times a second. How many steps a second?`, n * s * h, `<b>${n * s * h}</b>.`); },
      () => { const d = M.pick([0.5, 1, 2]), a = M.pick([0.5, 1, 2]); return plain(`It sees ${d} m ahead and brakes with ${a} m/s². Without any reaction time: how fast may it go, in m/s?`, Math.sqrt(2 * d * a), "", `√(2 × ${d} × ${a}) = <b>${r3(Math.sqrt(2 * d * a))}</b>. In practice, about half.`); },
      () => oneOf([["Which layer has the last word?", ["The simplest one: stop", "The planner"], 0, "Always."], ["What's a good sign to people?", ["Slowing down early", "Stopping at the last moment"], 0, "They want to know that they've been seen."]])
    ] });

  // ===== Robot Kinematics and Dynamics =====
  G.add("rkd", 1, {
    icon: "📐", summary: "Each joint turns everything after it. Write that as a small table of numbers, and any arm becomes a multiplication.",
    formulas: [
      { f: "x' = x cos θ − y sin θ,  y' = x sin θ + y cos θ", says: "Turn a point by θ.", ex: "" },
      { f: "hand = T₁ × T₂ × T₃ × point", says: "From joint to joint, from the inside out.", ex: "" }],
    steps: [
      card("Everybody has their own north", `<p>Give each part of the arm its own axes: a <b>frame</b>. In the forearm's frame, the hand is always at (10 cm, 0), however the arm stands. All the difficulty is in going from one frame to the next.</p>`,
        choice("The elbow bends. What changes in the forearm's own frame?", ["Nothing", "The place of the hand"], 0, "That's the beauty of it.")),
      card("Turn", `<p>To turn a point by θ, use two lines of sine and cosine. You've met them as a 2 × 2 matrix in Year 1.</p>`,
        plain("Turn (10, 0) by 30°. What's the new x?", 8.66, "", "10 × cos 30° = <b>8.66</b>. And y = 5.")),
      card("Turn and shift in one", `<p>An arm turns <b>and</b> has a length. Add a row of 0 0 0 1, and both fit into one 4 × 4 table. Then the hand is just: table × table × table × point. Order matters!</p>`,
        choice("First turn by 90°, then go 1 m forward. Or first forward, then turn. The same place?", ["Yes", "No"], 1, "Try it in your room.")),
      card("Four numbers for each joint", `<p>Any joint can be described by four numbers: how far <b>along</b> and <b>round</b> two axes. These are the <b>Denavit-Hartenberg</b> parameters. The datasheet of an industrial arm is just such a table with six rows.</p>`,
        whole("Six joints, four numbers each, one of which moves. How many are fixed?", 18, "24 − 6 = <b>18</b>. They're the shape of the arm.")),
      card("The way back", `<p>From angles to hand: just multiply. From hand to <b>angles</b> is hard: there may be no answer, two (elbow up or down), or up to 16 for six joints. Good arms have three axes that meet in one point, the wrist. Then place and direction can be solved one by one.</p>`,
        choice("Why did the makers choose a wrist whose axes meet?", ["So the maths has a neat answer", "It's lighter"], 0, "Maths shaped the metal.")),
      worked("shoulder 30°, elbow 40° more", [
        ["Upper arm 12 cm: elbow at (12 cos 30°, 12 sin 30°) = (10.39, 6.00)", sum], ["Forearm points to 30 + 40 = 70°", sum], ["10 cm: adds (3.42, 9.40)", sum], ["Hand at (13.81, 15.40)", sum], ["Check: distance 20.7. Less than 22, so it can be", mine]]),
      ask(plain("Turn (0, 5) by −90° (clockwise). What's the new x?", 5, "", "x' = −5 × sin(−90°) = <b>5</b>.")),
      card("Fault finding: mirrored", `<p>On the screen, the arm bends up. For real, down.</p>`,
        choice("What's most likely?", ["This servo is mounted the other way round: one sign", "The whole maths is wrong"], 0, "Test each joint by itself, with +10°, before you run them all.")),
      practice],
    gens: [
      () => { const r = M.pick([5, 8, 10, 12]), a = M.pick([20, 30, 45, 60, 75]), y = M.pick([true, false]); const v = r * (y ? Math.sin : Math.cos)(a * PI / 180); return plain(`Turn (${r}, 0) by ${a}°. What's the new ${y ? "y" : "x"}?`, v, "", `${r} × ${y ? "sin" : "cos"} ${a}° = <b>${r3(v)}</b>.`); },
      () => { const l = M.pick([10, 12, 15]), m = M.pick([8, 10]), a = M.pick([10, 30, 45]), b = M.pick([20, 30, 40]); const v = l * Math.sin(a * PI / 180) + m * Math.sin((a + b) * PI / 180); return plain(`Arms of ${l} and ${m} cm. Shoulder ${a}°, elbow ${b}° more. How high is the hand, in cm?`, v, "", `${l} sin ${a}° + ${m} sin ${a + b}° = <b>${r3(v)}</b>.`); },
      () => { const l = M.pick([12, 15, 20]), m = M.pick([6, 8, 10]); return whole(`Arms of ${l} and ${m} cm. What's the shortest distance at which the hand can be from the shoulder, in cm?`, l - m, `Folded: ${l} − ${m} = <b>${l - m}</b>. Inside that circle it can't reach.`); },
      () => oneOf([["How many joints for any place <b>and</b> any direction?", ["6", "3", "4"], 0, "Three for the place, three for the direction."], ["A 7th joint, as in your arm: what's it for?", ["To reach round things", "More strength"], 0, "Hold your hand still on the table: your elbow can still move."]])
    ] });

  G.add("rkd", 2, {
    icon: "💪", summary: "Which motor does it need? Holding is one thing, starting and stopping quickly is quite another.",
    formulas: [
      { f: "holding: Σ m g × distance sideways", says: "For all that hangs beyond the joint.", ex: "" },
      { f: "moving: + J × acceleration", says: "J = Σ m × distance².", ex: "" },
      { f: "1 N·m = 10.2 kg·cm", says: "The unit in servo adverts.", ex: "" }],
    steps: [
      card("Holding still", `<p>Each mass pulls down. What counts is how far it is <b>sideways</b> from the joint. Stretched out is worst, straight up costs nothing.</p>`,
        plain("50 g at 22 cm from the shoulder, stretched out. What torque, in kg·cm?", 1.1, "", "0.05 kg × 22 cm = <b>1.1</b>. That's why this odd unit is handy.")),
      card("The arm itself", `<p>Its own weight counts too, and the elbow's <b>servo</b> hangs out there as well. Often they need more torque than the load. So heavy motors sit near the shoulder, and belts or rods drive the rest.</p>`,
        plain("A 55 g servo at 12 cm. What torque, in kg·cm?", 0.66, "", "0.055 × 12 = <b>0.66</b>.")),
      card("Hard to turn", `<p>To start turning, mass × distance <b>squared</b> counts: twice as far out, four times as hard. That's J. The torque for it is J × acceleration.</p>`,
        plain("50 g at 20 cm. What's J, in g·m²?", 2, "", "50 × 0.2² = <b>2 g·m²</b>.")),
      card("Half the time, four times the push", `<p>Do the same move in half the time, and speed doubles, but acceleration gets <b>four times</b> as large. In your lab: 80° in 1 s need 3.2 kg·cm, in 0.3 s 7.2, in 0.2 s 12.8.</p>`,
        plain("A move takes 1.2 kg·cm just for the acceleration. How much if it's done in half the time?", 4.8, "", "1.2 × 4 = <b>4.8</b>.")),
      card("Read the advert", `<p>“20 kg·cm” is the <b>stall</b> torque: at that load, it stands still and burns. At full speed it has none. In between, about a straight line. So use at most <b>half</b> of what's left at your speed.</p>`,
        plain("Stall 9.4 kg·cm, no-load speed 350°/s. How much is left at 120°/s?", 6.18, "", "9.4 × (1 − 120 ÷ 350) = <b>6.2</b>. Use half of it: 3.1.")),
      worked("lifting 80° in one second", [
        ["Holding, stretched out: 2.80 kg·cm", sum], ["Starting adds up. At worst 3.19", sum], ["Top speed: 1.5 × 80° ÷ 1 s = 120° a second", sum], ["MG996R: half of 6.2 = 3.1. Just too weak", sheet], ["DS3218: half of 12.9 = 6.4. Fine", sheet], ["Or a spring that carries the arm: then the small one will do", mine]]),
      ask(plain("Stall 19 kg·cm, no-load 375°/s. How much is left at 240°/s?", 6.84, "", "19 × (1 − 0.64) = <b>6.84</b>.")),
      card("Fault finding: it shakes when it stops", `<p>At the end of each quick move, your arm swings for a second.</p>`,
        choice("What helps first?", ["A soft start and stop, so the torque never jumps", "A stronger servo"], 0, "The curve 3s² − 2s³ starts and ends at rest. A stiffer arm helps, too.")),
      lab("deg-rkd1", "which motor does an arm need?", `<p>Work out holding, moving and what's left of three servos.</p>`),
      reading("t", "Lifting by 80° in 0.5 s: how much torque at worst, in kg·cm?", "", 4.3, 4.45),
      compare("t", "in 0.5 s", 4.38, "kg·cm", "Slowly, it's 2.8."),
      practice],
    gens: [
      () => { const m = M.pick([20, 50, 100, 200]), d = M.pick([5, 10, 15, 25]); return plain(`${m} g at ${d} cm, stretched out. What torque, in kg·cm?`, m * d / 1000, "", `${m / 1000} × ${d} = <b>${r3(m * d / 1000)}</b>.`); },
      () => { const s = M.pick([1.8, 9.4, 19]), v = M.pick([350, 375, 600]), w = M.pick([60, 120, 200]); return plain(`Stall ${s} kg·cm, no-load ${v}°/s. How much torque is left at ${w}°/s, in kg·cm?`, s * (1 - w / v), "", `${s} × (1 − ${w} ÷ ${v}) = <b>${r3(s * (1 - w / v))}</b>. Use half of it.`); },
      () => { const m = M.pick([20, 50, 100]), d = M.pick([10, 20, 30]); return plain(`${m} g at ${d} cm. What's J, in g·m²?`, m * d * d / 10000, "", `${m} × ${d / 100}² = <b>${r3(m * d * d / 10000)}</b>.`); },
      () => { const t = M.pick([0.5, 1.2, 2]), k = M.pick([2, 3]); return plain(`A move takes ${t} kg·cm for the acceleration. How much if it's done ${k} times faster?`, t * k * k, "", `${t} × ${k * k} = <b>${r3(t * k * k)}</b>.`); },
      () => { const n = M.pick([0.2, 0.5, 1, 2]); return plain(`How many kg·cm are ${n} N·m?`, n * 10.197, "", `${n} × 10.2 = <b>${r3(n * 10.197)}</b>.`); }
    ] });

  G.add("rkd", 3, {
    icon: "🎢", summary: "From joint speeds to hand speeds, why an arm goes wild near its limits, and how to make it move like something alive.",
    formulas: [
      { f: "hand speed = J(angles) × joint speeds", says: "J is called the Jacobian.", ex: "" },
      { f: "torque = Jᵀ × force at the hand", says: "The same table, the other way round.", ex: "" }],
    steps: [
      card("Small steps are simple", `<p>The way from angles to hand is full of sines. But for <b>tiny</b> steps it's a plain multiplication. The table for it is the <b>Jacobian</b>. It changes as the arm moves.</p>`,
        plain("Only the shoulder turns, at 0.5 rad/s. The hand is 20 cm away. How fast does it go, in cm/s?", 10, "", "0.5 × 20 = <b>10</b>.")),
      card("The wild spot", `<p>Stretch your arm out fully. Now move your hand <b>straight outwards</b>. Impossible! Near that pose, the joints would have to turn at endless speed. That's a <b>singularity</b>.</p>`,
        choice("Your arm draws a line close to its full reach, and jerks. Why?", ["The joints get far too fast there", "The pen is empty"], 0, "Stay below 90% of the reach, or slow down there.")),
      card("Feel a push", `<p>Turn the table over: <b>torque = Jᵀ × force</b>. If you know the current in each motor, you know the torques, and with them how hard somebody pushes against the hand. No sensor in the hand needed.</p>`,
        plain("5 N push sideways on the hand, 20 cm from the shoulder. What torque does the shoulder feel, in N·m?", 1, "", "5 × 0.2 = <b>1</b>.")),
      card("Carry its own weight", `<p>Work out the holding torque for each pose, and give the motors just that. The arm then <b>floats</b>: you can move it with a finger, and it stays where you leave it. That's <b>gravity compensation</b>. A spring at the right place does the same without power.</p>`,
        choice("Where have you seen that done with springs?", ["Desk lamps", "Door bells"], 0, "Two springs, and it stays wherever you put it. Patented in 1932.")),
      card("Like something alive", `<p>Nothing living starts all joints at once. Shoulder first, elbow a little <b>later</b>, hand last. Speed up quickly, slow down gently, and go a little <b>too far</b>. Animators have done it for a hundred years.</p>`,
        choice("A tail with four servos. How do you make it swing like a cat's?", ["The same wave for each, but later and later", "All together"], 0, "Each joint repeats what the one before did, 0.1 to 0.2 s later.")),
      worked("a hand at 20 cm/s", [
        ["Two arms of 12 and 10 cm, elbow at 90°", ""], ["Fast enough: about 1.7 to 2 rad/s, or 100 to 115° a second", sum], ["Elbow at 10°, nearly stretched. Outwards at 20 cm/s", ""], ["sin 10° = 0.17: about six times the speed is needed", sum], ["No servo can. So plan another way, or go slowly", mine]]),
      ask(plain("The elbow turns at 2 rad/s, the hand is 10 cm from it. How fast does the hand go, in cm/s?", 20, "", "2 × 10 = <b>20</b>.")),
      card("Fault finding: it sinks", `<p>Your floating arm slowly sinks when stretched out, but not when bent.</p>`,
        choice("What's wrong in the numbers?", ["The hand or load is heavier than you've told it", "The friction"], 0, "Far out, a small mass counts most. Weigh it, or let the arm find its weight by itself.")),
      practice],
    gens: [
      () => { const w = M.pick([0.5, 1, 2, 3]), d = M.pick([10, 15, 22, 30]); return plain(`One joint turns at ${w} rad/s, the hand is ${d} cm away. How fast does the hand go, in cm/s?`, w * d, "", `${w} × ${d} = <b>${r3(w * d)}</b>.`); },
      () => { const f = M.pick([2, 5, 10, 20]), d = M.pick([10, 20, 30]); return plain(`${f} N push on the hand at a right angle, ${d} cm from the joint. What torque, in N·m?`, f * d / 100, "", `${f} × ${d / 100} = <b>${r3(f * d / 100)}</b>.`); },
      () => { const a = M.pick([10, 20, 30, 45, 90]), l = M.pick([10, 12]), m = M.pick([8, 10]); return plain(`Arms of ${l} and ${m} cm, elbow at ${a}°. The Jacobian's determinant is ${l} × ${m} × sin ${a}°. How large?`, l * m * Math.sin(a * PI / 180), "", `<b>${r3(l * m * Math.sin(a * PI / 180))}</b>. ${a < 25 ? "Close to 0: beware." : "Well away from 0."}`); },
      () => { const n = M.pick([3, 4, 5]), d = M.pick([0.1, 0.15, 0.2]); return plain(`A tail with ${n} servos, each ${d} s later than the one before. How long after the first does the last one start, in s?`, (n - 1) * d, "", `${n - 1} × ${d} = <b>${r3((n - 1) * d)}</b>.`); },
      () => oneOf([["What's lost when the arm is fully stretched?", ["One direction of movement", "All its strength"], 0, "It can't go outwards. But it can carry well that way."], ["Which movement looks alive?", ["Joints one after the other", "Joints all at once"], 0, "Overlap, as animators call it."]])
    ] });
})();
