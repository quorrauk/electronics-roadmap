// Degree, Year 2: Electronics Design Project 2 (five stages, a self-balancing robot). Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, practice, table, hide } = EB.DEGREE.kit;

  // ---------- Stage 1 ----------
  G.add("dp2", 1, {
    icon: "🤝", summary: "A new client, a robot on two wheels, and more people with a say in it than you'd think.",
    formulas: [
      { f: "Client · user · bystander · maintainer", says: "All of them have needs. Only one pays.", ex: "The cat is a bystander" },
      { f: "In scope · out of scope", says: "Write both down. The second list saves you.", ex: "Out: outdoors, stairs, carrying drinks" }],
    steps: [
      card("What's new this year", `<p>You go through the same five stages: <b>brief, specification, design, build and test, report</b>. Three things are harder:</p><ul><li>The robot is <b>unstable</b>. It has to be right 200 times a second.</li><li>It has a <b>radio</b>, so strangers can reach it. You'll do a security review.</li><li>You get less help. Example answers are closed, and yours comes first.</li></ul><p>Start a new notebook, with dates and reasons.</p>`,
        choice("Your notebook from last year: what did you miss in it most?", ["More photos and more reasons", "Better paper"], 0, "Most people say this. So take a photo at each step.")),
      card("The email", `<p><i>“Hello! I teach physics at a secondary school. I'd love a robot that balances on two wheels, for open days and for lessons on forces. The pupils should be able to see what it's doing, live, on their phones. It should be safe if it runs into someone, and I'd like to steer it a bit. Last year someone's gadget got “hacked” by Year 9, so please think of that. We have about £50. Amira”</i></p><p>Underline what you could measure. Circle what's vague. Put a star at everything that could go wrong.</p>`,
        choice("“The pupils should see what it's doing.” What must you ask?", ["Which colour the page should be", "How many phones at once, and what they need to see to learn from it"], 1, "Three phones or thirty: that changes the design.")),
      card("Ask her", `<p>Write <b>ten</b> questions before you look.</p>${hide("Show Amira's answers", table([["How many phones?", "Two at the front, on the projector. Not the whole class."], ["What should they see?", "The lean, as a curve. And how hard it works."], ["How long must it stand?", "A minute in one go. All of an open day with new batteries at noon."], ["What about knocks?", "They WILL push it. It should survive a gentle push."], ["Which floor?", "Hard floor in the lab. Not carpet."], ["Who steers?", "I do. Not Year 9."], ["Who may stop it?", "Anybody!"], ["When it falls?", "It must not go crazy on the floor. Motors off."], ["School Wi-Fi?", "No chance. IT won't allow it."], ["Who repairs it?", "Me, with a screwdriver. I can't solder."]]))}`,
        choice("“I can't solder.” Which decision does that change?", ["None", "Motors, sensor and batteries get plugs, and you write one page on repairs"], 1, "She's also the maintainer. Few people think of asking.")),
      card("Who else has a say?", `<p>List everyone the robot touches: the client, the users, people nearby, whoever repairs it, whoever pays, the law.</p>${hide("Show an example", table([["Amira", "client, driver, repairs it"], ["Pupils", "watch, push it, try to break in"], ["Caretaker", "doesn't want scratches on the floor"], ["School IT", "no foreign devices in their network"], ["Someone with a hearing aid or epilepsy", "no piercing beeps, no flashing lights"]]))}`,
        choice("A pupil finds your PIN and drives the robot off the table. Who has a problem?", ["Only the pupil", "Amira, the school and you"], 1, "So who may do what is part of the brief, and not a detail for later.")),
      worked("from a wish to a need", [
        ["Amira: “It should have a stop button.”", ""], ["Why? “If it runs towards someone.”", ""], ["Need: <b>anyone can stop it within a second, wherever it is</b>", mine], ["A button on the robot is hard to press while it runs", ""], ["Ideas: a big button on the page, no PIN needed. Lifting it up stops it. It stops by itself when it leans too far", mine], ["You end up with three ways in place of one, because you asked “why”", ""]]),
      ask(choice("“It must use Bluetooth.” Need or solution?", ["Need", "Solution"], 1, "Ask why. Perhaps because the school's Wi-Fi is closed. Then the robot's own network would do as well.")),
      card("Your first deliverable: the brief", `<p>One page: who it's for, the needs sorted into must, should, could and won't, who may do what, what's out of scope, and what you've assumed. Then send it back: “Is this what you meant?”</p>${hide("Show an example", "<p>A two-wheeled robot that stands by itself on a hard floor, to teach forces in a school lab. <b>Must:</b> stand for a minute, survive a gentle push, switch its motors off when it falls, let anyone stop it, let only the teacher drive it, show its lean live on two phones without the school's network, cost £50 or less. <b>Should:</b> be repaired without soldering, run half a day on one set of batteries. <b>Could:</b> stand up by itself. <b>Won't:</b> go outdoors, onto carpet, or carry anything. <b>Assumed:</b> someone is always there while it's on.</p>")}`,
        choice("Which list prevents the most quarrels later?", ["Could", "Won't"], 1, "“But I thought it could also …” ends right there.")),
      practice],
    gens: [
      () => oneOf([["“The page must be written in HTML.” Need or solution?", ["Need", "Solution"], 1, "The need: see it on any phone, with nothing to install."], ["“It must not hurt anyone who gets in its way.” Need or solution?", ["Need", "Solution"], 0, "Now put numbers on it: weight, speed, edges."], ["“Only the teacher may drive it.” Need or solution?", ["Need", "Solution"], 0, "A PIN, a key or a cable are solutions."], ["“It needs a gyro.” Need or solution?", ["Need", "Solution"], 1, "The need: it knows which way is up."]]),
      () => oneOf([["Who's a bystander?", ["The one who pays", "The caretaker who walks past"], 1, "No use, no money, but still a say."], ["The client doesn't answer your questions for a week. What do you do?", ["Guess in silence", "Write down your assumptions, send them, and go on with what doesn't depend on them"], 1, "“Unless I hear otherwise by Friday, I'll assume …”"], ["Two needs contradict each other. Who decides?", ["You", "The client, after you've shown both prices"], 1, "And it goes into the notebook."]]),
      () => { const b = M.int(45, 60), a = M.int(12, 18), c = M.int(6, 9), d = M.int(3, 6); return whole(`The budget is £${b}. Motors £${a}, board £${c}, sensor and driver £${d}. How many pounds are left?`, b - a - c - d, `${b} − ${a} − ${c} − ${d} = <b>${b - a - c - d}</b>.`); },
      () => { const h = M.int(3, 7), p = M.pick([5, 10, 15]), m = M.pick([1, 2]); return whole(`An open day lasts ${h} hours. Every ${p} minutes, the robot shows for ${m} minute${m > 1 ? "s" : ""}. How many minutes does it run in all?`, h * 60 / p * m, `${h * 60 / p} shows × ${m} = <b>${h * 60 / p * m}</b>.`); }
    ] });

  // ---------- Stage 2 ----------
  G.add("dp2", 2, {
    icon: "📋", summary: "Turn each need into a number. And ask the physics first if it's possible at all.",
    formulas: [
      { f: "time to fall ≈ √(L ÷ g)", says: "The natural time of a standing stick, L being about its height.", ex: "10 cm: 0.1 s" },
      { f: "loop period ≤ a tenth of that", says: "Or it reacts to old news.", ex: "10 ms or less. We take 5" },
      { f: "wheel speed = lean you can catch × √(g × L)", says: "Fast wheels save you from a larger lean.", ex: "0.35 rad × 1 m/s: 35 cm/s" },
      { f: "energy = ½ m v²", says: "What hits a shin.", ex: "0.8 kg at 0.8 m/s: 0.26 J" }],
    steps: [
      card("How fast does it fall?", `<p>A broom is easier to balance than a pencil. A short thing falls <b>faster</b>. Its natural time is about √(L ÷ g). For your robot, with L = 10 cm, that's a tenth of a second. In that time, a small lean grows to 2.7 times its size.</p>`,
        plain("L = 10 cm. Work out √(0.1 ÷ 9.81), in ms.", 101, "", "<b>101 ms</b>. A pencil has 100 ms as well, and your hand needs 200. That's why you can't balance a pencil.")),
      card("Numbers that follow from it", `<ul><li>Loop: a tenth of 100 ms or less. <b>5 ms</b>, so 200 times a second.</li><li>All delays together (sensor filter, sums, motor): well below 100 ms.</li><li>Sensor noise: well below the lean that you correct, so about <b>0.2°</b>.</li></ul>`,
        choice("The motors need 60 ms to reach their speed. Is that all right?", ["Yes, easily", "It's possible, but tight. It takes a good share of the 100 ms"], 1, "Your simulation will show it: with 30 ms, the robot takes stronger knocks.")),
      worked("which wheel speed do you need?", [
        ["A gentle push leaves it falling at 100° a second", mine], ["In natural units: 100 ÷ 57.3 × 0.1 s = 0.17 rad, as if it leant 10°", sum], ["The wheels must get under it: 0.17 × √(9.81 × 0.1) = <b>17 cm/s</b>, at once", sum], ["But motors need time, and you want something in reserve: × 4 = 70 cm/s", mine], ["With 65 mm wheels: 70 ÷ 20.4 = 3.4 turns a second = <b>206 rpm</b>", sum], ["So look for motors of 200 to 350 rpm", ""]]),
      ask(plain("Wheels of 65 mm go 20.4 cm for each turn. How fast is a 300 rpm motor, in cm/s?", 102, "", "5 turns a second × 20.4 = <b>102</b>.")),
      card("Requirements with tests", `<p>Number each one: <b>what, how much, under which conditions, how you test it</b>. Write yours, then compare.</p>${hide("Show an example", table([["R1", "Stands for 60 s on a hard floor, 9 of 10 times", "Stopwatch, 10 runs"], ["R2", "Stays within 20 cm of its place", "Tape on the floor"], ["R3", "Survives 20 g swung from 30 cm away", "A pendulum, 10 knocks"], ["R4", "Motors off within 0.5 s after a fall", "Slow-motion film"], ["R5", "Anyone can stop it within 1 s from the page", "A stranger, 5 tries"], ["R6", "Driving needs a PIN. 5 wrong ones: 30 s pause", "Try it"], ["R7", "The page shows the lean at least 4 times a second on 2 phones, and the loop never takes over 5 ms", "The page's own number"], ["R8", "No more than 1 kg and 1 m/s, no sharp edge", "Scales, film, finger"], ["R9", "£50 or less", "Receipts"], ["R10", "Battery change and motor change without soldering in 10 min", "Give a friend the page"]]))}`,
        choice("“Survives a gentle push.” Why is R3 with a swinging weight better?", ["It's more scientific", "Everyone gives the same push, so you can compare before and after a change"], 1, "A test that you can't repeat isn't a test.")),
      card("Safety is a requirement too", `<p>Ask of each part: how can it hurt someone, and what stops that <b>even if the program is wrong</b>?</p>${hide("Show an example", table([["Runs into a shin", "1 kg and 1 m/s at most: 0.5 J, like a dropped book"], ["Fingers in the spokes", "Closed wheels"], ["Runs away on the floor", "Motors off above 40°"], ["Sensor cable falls off", "No data: motors off"], ["Battery short circuit", "AA cells in a closed holder with a switch"]]))}`,
        plain("The robot weighs 0.8 kg and runs into a table leg at 0.8 m/s. How much energy is that, in J?", 0.256, "", "½ × 0.8 × 0.64 = <b>0.26 J</b>.")),
      card("Your second deliverable", `<p>The numbered list with tests, a budget for money, weight, power <b>and time</b> (who may take how many of the 100 ms?), and the five biggest risks.</p>`,
        choice("What's the biggest risk in this project?", ["The page doesn't look nice", "It never balances, because of play, delay or a wrong sign"], 1, "So simulate it first, and then try it without the page.")),
      practice],
    gens: [
      () => { const l = M.pick([5, 10, 15, 20, 50, 100]); return plain(`How long is the natural falling time √(L ÷ g) for L = ${l} cm, in ms?`, 1000 * Math.sqrt(l / 100 / 9.81), "", `√(${l / 100} ÷ 9.81) = <b>${r3(1000 * Math.sqrt(l / 981))}</b>.`); },
      () => { const n = M.pick([100, 200, 250, 300, 500]), d = M.pick([42, 65, 80]); return plain(`Wheels of ${d} mm on a ${n} rpm motor. How fast is it, in cm/s?`, n / 60 * PI * d / 10, "", `${r3(n / 60)} turns × ${r3(PI * d / 10)} cm = <b>${r3(n / 60 * PI * d / 10)}</b>.`); },
      () => { const m = M.pick([0.5, 0.8, 1, 1.5, 2]), v = M.pick([0.5, 0.8, 1, 1.5]); return plain(`${m} kg at ${v} m/s. How much energy is in the collision, in J?`, 0.5 * m * v * v, "", `½ × ${m} × ${r3(v * v)} = <b>${r3(0.5 * m * v * v)}</b>.`); },
      () => { const a = M.int(3, 10), b = M.int(20, 60), c = M.pick([5, 10]); return whole(`The sensor filter takes ${a} ms, the motor ${b} ms and the loop ${c} ms. How many of the 100 ms are left?`, 100 - a - b - c, `100 − ${a} − ${b} − ${c} = <b>${100 - a - b - c}</b>.`); },
      () => oneOf([["“The robot is stable.” Can you test that?", ["Yes", "Not as it stands"], 1, "“Stands for 60 s, 9 of 10 times.” That you can."], ["You make the robot taller. Does it fall faster or slower?", ["Faster", "Slower"], 1, "Like a broom against a pencil. But it needs faster wheels to catch the same lean."], ["Which protection still works when the program hangs?", ["A PIN", "A switch in the battery's wire"], 1, "Always have one that needs no program."]])
    ] });

  // ---------- Stage 3 ----------
  G.add("dp2", 3, {
    icon: "📐", summary: "Four gains, four measurements, two tasks. And an attacker's view of your block diagram.",
    formulas: [
      { f: "power = a·lean + b·falling + c·place + d·speed", says: "Each one cures an illness that the others leave.", ex: "Without c, it wanders off" },
      { f: "lean = 0.995 × gyro path + 0.005 × gravity", says: "Quick and drifting, plus slow and true.", ex: "Time constant: 5 ms × 199 = 1 s" },
      { f: "attack surface = every arrow that comes from outside", says: "Draw them red.", ex: "Wi-Fi, USB, buttons, the sensor itself" }],
    steps: [
      card("One idea isn't enough", `<p>Sketch <b>three</b> ways to keep it up. Compare them in a table with weights, as last year.</p>${hide("Show some ideas", "<ul><li>Gyro and encoders, four gains, on a microcontroller</li><li>Two distance sensors that look at the floor in front and behind</li><li>A heavy flywheel inside that turns against the fall</li><li>Stepper motors: they know their place without encoders</li></ul>")}`,
        choice("Stepper motors need no encoders. What speaks against them?", ["They can't turn backwards", "They're heavy, always take full current, and lose steps when you push too hard"], 1, "Many good balancing robots use them all the same. A trade-off, not a mistake.")),
      card("Where does each quantity come from?", `<table class="mini"><tr><td>lean</td><td>gyro path + gravity</td></tr><tr><td>falling</td><td>gyro</td></tr><tr><td>place</td><td>encoders</td></tr><tr><td>speed</td><td>change of place, smoothed</td></tr></table><p>The accelerometer alone would be wrong whenever the wheels push: it feels that push as if “down” had moved.</p>`,
        plain("The gyro drifts by 0.02° a second. After how many seconds is it 3° wrong, without help from gravity?", 150, "", "3 ÷ 0.02 = <b>150 s</b>. So R1 would pass, and the open day would fail.")),
      worked("mixing two sensors", [
        ["200 times a second: 99.5% old lean plus gyro, 0.5% gravity", mine], ["Gravity's pull has a time constant of 5 ms × 0.995 ÷ 0.005 = <b>1 s</b>", sum], ["A jolt of 0.1 s with 20° of error only moves the lean by about 2°", sum], ["A gyro drift of 0.02°/s settles at 0.02 × 1 s = 0.02° of error", sum], ["Faster pull: more jolts get in. Slower: more drift. 1 s is a good middle", ""]]),
      ask(plain("You mix 98% and 2%, 100 times a second. What's the time constant, in s?", 0.49, "", "10 ms × 0.98 ÷ 0.02 = <b>0.49 s</b>.")),
      card("Balance first, page second", `<p>If the web page runs in the same loop, a slow phone could hold up the balance for 30 ms. So use <b>two tasks</b>: one with high priority every 5 ms, and one for the page with what's left.</p><p>They share numbers. While one of them writes, the other mustn't read: that needs a <b>lock</b>, held as briefly as possible.</p>`,
        choice("The page wants to change the goal. How does it do that?", ["It switches the motors itself", "It writes the new goal under the lock, and the balance task picks it up"], 1, "Only one task ever touches the motors. That avoids a whole family of bugs.")),
      card("Draw it as an attacker sees it", `<p>Take your block diagram and mark each arrow that comes from <b>outside</b> in red. For each one ask: what if it's a lie? What if it comes a thousand times? What if it never comes?</p>${hide("Show an example", table([["Wi-Fi request", "wrong person, wild numbers, a flood", "own network with password, PIN, limits, low priority"], ["Sensor", "cable loose, silent", "no data: motors off"], ["USB", "someone loads another program", "the case is closed; accepted"], ["Encoder", "cable off: place stands still", "it wanders; the 40° rule still catches it"]]))}`,
        choice("Where do you check that “go 100,000 cm” is refused?", ["In the page's buttons", "In the robot"], 1, "An attacker doesn't use your page. Never trust what comes in.")),
      lab("deg-y1", "balance it on paper first", `<p>A simulated robot, a hundred knocks and four gains that you add one at a time. At the end you know which motors to buy.</p>`),
      reading("s", "With your own four gains: how many of 25 stood after a knock of 150 degrees/s?", "", 1, 25),
      card("Your third deliverable", `<p>Ideas and decision table, block diagram with red arrows, circuit, side view with the centre of weight, parts list, your gains and how you found them, the two tasks. Ask for a review: <i>“Here's my design. What do you think? Please only ask me questions.”</i></p>`,
        choice("Where should the heavy battery pack sit?", ["As low as possible, as in a car", "High up: then it falls more slowly"], 1, "It feels wrong, but the longer L gives the motors more time. Too high, and it needs more speed than they have.")),
      practice],
    gens: [
      () => { const p = M.pick([90, 95, 98, 99]), f = M.pick([50, 100, 200]); return plain(`You mix ${p}% gyro and ${100 - p}% gravity, ${f} times a second. What's the time constant, in s?`, p / (100 - p) / f, "", `${r3(1000 / f)} ms × ${p} ÷ ${100 - p} = <b>${r3(p / (100 - p) / f)}</b>.`); },
      () => { const d = M.pick([0.01, 0.02, 0.05, 0.1]), a = M.int(1, 5); return plain(`A gyro drifts by ${d}° a second. After how many seconds is it ${a}° wrong?`, a / d, "", `${a} ÷ ${d} = <b>${r3(a / d)}</b>.`); },
      () => { const a = M.pick([0.1, 0.12, 0.15]), l = M.int(1, 5), b = M.pick([0.005, 0.01]), f = M.int(1, 4) * 10; return plain(`power = ${a} × lean + ${b} × falling. It leans by ${l}° and falls at ${f}° a second. What's the power, in %?`, 100 * (a * l + b * f), "%", `${a} × ${l} + ${b} × ${f} = ${r3(a * l + b * f)} = <b>${r3(100 * (a * l + b * f))}%</b>.`); },
      () => oneOf([["It stands, but slowly rolls away and never returns. Which gain is missing?", ["Lean", "Falling", "Place"], 2, "Nothing tells it where it belongs."], ["It swings to and fro, more and more. Which gain is too small?", ["Falling", "Place"], 0, "It's the brake for the swing."], ["Which mistake makes it fall at once, faster than with no motors at all?", ["A gain that's 10% off", "A wrong sign"], 1, "The wheels run away from under it."]]),
      () => oneOf([["A request says “goal = abc”. What should the robot do?", ["Take 0", "Refuse it"], 1, "And say why, so that honest users can fix it."], ["The Wi-Fi drops out while it stands. What should it do?", ["Go on standing", "Fall over"], 0, "Balance never depends on the radio."], ["Two tasks change the same number at the same time. What can happen?", ["Nothing", "One change gets lost, or somebody reads half a number"], 1, "So there's a lock."]])
    ] });

  // ---------- Stage 4 ----------
  G.add("dp2", 4, {
    icon: "🔧", summary: "Check four signs before you let go of it. Then change sides, and attack your own robot.",
    formulas: [
      { f: "Order: sensor → motors → signs → gains → page → attack", says: "One new thing at a time.", ex: "Most failures are a wrong sign" },
      { f: "risk = how likely × how bad", says: "Deal with the largest first.", ex: "4 × 5 = 20" },
      { f: "time to guess = possibilities ÷ tries a second", says: "On average half of that.", ex: "9,000 at 20/s: 7.5 min" }],
    steps: [
      card("Test plan first", `<p>For each requirement: what you do, with what, when it passes, and a space for the result. Add a column “<b>before the page / with the page</b>”: the balance must be just as good with two phones connected.</p>`,
        choice("With the page on, it falls twice in ten runs. Without it, never. What do you suspect?", ["Bad luck", "The page delays the loop, or its radio disturbs the supply"], 1, "Look at the longest loop time, and at the 3.3 V while it sends.")),
      card("Four signs", `<p>Hold it in the air, with very small gains, and check:</p><ol><li>Tip it forward: does the <b>lean</b> go up?</li><li>Tip it quickly: does the <b>gyro</b> agree?</li><li>While it's tipped forward: do <b>both wheels</b> run forward?</li><li>Roll it forward: does the <b>place</b> go up?</li></ol><p>One wrong sign and no gain in the world will save it.</p>`,
        whole("Each of the four signs may be right or wrong. How many combinations are there?", 16, "2⁴ = <b>16</b>, and only one works. (Or a second, if all are the other way round.) So don't guess: check.")),
      lab("deg-y2", "build the balancing robot", `<p>Run its real program with a pretend body in Wokwi. Then build the body, check the four signs, measure two numbers, and let go.</p>`),
      reading("t", "What's your robot's longest stand so far, in seconds? (No robot yet? Then count your run in Wokwi.)", "", 1, 100000),
      card("Change sides", `<p>Now you're a clever pupil in Year 9. You have a phone, a laptop and half an hour. What do you try? Write a list. Then do it to your <b>own</b> robot.</p><p class="hint">Only ever on your own devices, or with written permission. Anything else is a crime.</p>`,
        choice("What's the most likely way in?", ["Breaking the encryption", "A password that nobody changed, or a PIN on a sticky note"], 1, "It's the first thing that any attacker tries.")),
      worked("how good is a four-digit PIN?", [
        ["9,000 possible PINs, 20 tries a second", sum], ["All of them: 9,000 ÷ 20 = 450 s = <b>7.5 minutes</b>", sum], ["With a pause of 30 s after each 5 tries: 9,000 ÷ 5 × 30 s = <b>15 hours</b>", sum], ["And it gets a new PIN each time it's switched on", mine], ["Good enough for a toy that weighs 800 g. Not for a front door", ""]]),
      ask(plain("A six-digit PIN, all million possible, and 5 tries every 30 s. How many days for all of them?", 69.4, "", "200,000 × 30 s = 6,000,000 s = <b>69 days</b>.")),
      lab("deg-y3", "a live page, and who may use it", `<p>You need only the bare board for this one. Open the page on your phone, then send it nonsense, guess its PIN, and flood it.</p>`),
      card("Write the review", `<p>One table: threat, how likely (1–5), how bad (1–5), what you did, <b>what's left</b>. The last column is the most important one, because it's what you tell the client.</p>${hide("Show an example line", "<p>Someone guesses the PIN · likely 3 · bad 2 · pause after 5 wrong ones, new PIN at each start, ±50 cm at most · <b>left:</b> anyone can lock the teacher out for 30 s by typing wrong PINs. STOP still works.</p>")}`,
        choice("A threat is unlikely and harmless, and defending against it costs £10. What do you write?", ["Nothing", "“Accepted”, and the reason"], 1, "Then everyone can see that you thought of it, and decided.")),
      practice],
    gens: [
      () => { const n = M.pick([1000, 9000, 10000, 100000]), t = M.pick([5, 10, 20, 50]); return plain(`${n.toLocaleString("en-GB")} possible PINs and ${t} tries a second. How many minutes for all of them?`, n / t / 60, "", `${n / t} s = <b>${r3(n / t / 60)}</b>.`); },
      () => { const n = M.pick([1000, 10000, 1000000]), k = M.pick([3, 5, 10]), s = M.pick([30, 60]); return plain(`${n.toLocaleString("en-GB")} possible PINs, and ${k} tries every ${s} s. How many hours for all?`, n / k * s / 3600, "", `${r3(n / k)} rounds × ${s} s = <b>${r3(n / k * s / 3600)}</b>.`); },
      () => { const a = M.int(1, 5), b = M.int(1, 5); return whole(`A threat is ${a} out of 5 likely and ${b} out of 5 bad. What's its score?`, a * b, `<b>${a * b}</b>.`); },
      () => { const d = M.pick([50, 100, 200]), s = d + M.int(-9, 25) * d / 50, k = 34; return plain(`You roll the robot ${d} cm, and it says ${s} cm with STEPS_PER_CM = ${k}. What should the constant be?`, k * s / d, "", `${k} × ${s} ÷ ${d} = <b>${r3(k * s / d)}</b>.`); },
      () => oneOf([["It shakes quickly and hums. What do you try first?", ["More gain", "Fix the sensor firmly, and lower the gain for falling"], 1, "Vibration gets into the gyro."], ["Who may press STOP?", ["Only with the PIN", "Anybody"], 1, "Here safety comes before security."], ["You find a hole in a friend's robot. What do you do?", ["Show it off in class", "Tell them, and give them time to fix it"], 1, "It's called responsible disclosure."], ["Where's your secret password if you publish the code?", ["In the code, for all to see", "In a separate file that isn't published"], 1, "Bots search public code for such lines within minutes."]])
    ] });

  // ---------- Stage 5 ----------
  G.add("dp2", 5, {
    icon: "🎤", summary: "Show how well it stands, how you know, and what you'd not promise.",
    formulas: [
      { f: "mean ± standard deviation, and n", says: "Three things, or it isn't a result.", ex: "74 ± 12 s, n = 10" },
      { f: "s = √( Σ(x − mean)² ÷ (n − 1) )", says: "How much single runs scatter.", ex: "You know it from Maths" },
      { f: "error of the mean = s ÷ √n", says: "How well you know the average.", ex: "12 ÷ √10 = 3.8 s" }],
    steps: [
      card("The test day", `<p>All tests in your plan, in one go, without changing anything. Someone else pushes, times and tries to break in. Write down <b>each</b> result, and film it.</p>`,
        choice("Your friend can't drive the robot because the page says “Wrong PIN”, though it's right. What do you write?", ["Nothing, they typed it wrong", "Exactly what happened, and then you find out why"], 1, "Perhaps five wrong ones came before. Then R6 works, and the message is bad.")),
      worked("ten runs, honestly reported", [
        ["Seconds: 60, 60, 60, 41, 60, 60, 60, 60, 60, 60 (stopped at 60)", meas], ["Passed: 9 of 10. R1 asks for 9: <b>met</b>, just", sum], ["The mean would be 58 s, but it's misleading, since you stopped at 60", ""], ["Better: “9 of 10 runs reached 60 s. One fell at 41 s when it crossed a cable.”", ""], ["Now the reader knows how it fails, too", ""]]),
      card("Compare with your simulation", `<p>Put the simulated curve of a knock and the measured one into <b>one</b> graph. Where do they part? Usually: play in the gears, friction, a battery that sags.</p><p>This graph is worth more than ten photos. It shows that you understand what you built.</p>`,
        choice("The real robot swings once more than the simulated one. What does your report say?", ["Nothing, or the reader will think it's bad", "It says so, with the most likely reason and how you'd test it"], 1, "That's exactly what engineers want to read.")),
      ask(plain("Four knocks move it by 6, 8, 7 and 11 cm. What's the mean, in cm?", 8, "", "32 ÷ 4 = <b>8</b>.")),
      card("Report for two readers", `<p><b>Amira</b> reads one page: what it does, how well, how to switch it on, change batteries and stop it, and what it's not safe for.</p><p><b>An engineer</b> reads ten: brief, specification, design with reasons, security review, tests, what's left to do.</p><p>Write the one page last, and put it on top.</p>`,
        choice("Where does “It has no https, so whoever knows the password can read along” belong?", ["Nowhere", "In both, in words that fit each reader"], 1, "For Amira: “Don't give the Wi-Fi password to the pupils.”")),
      card("Show it", `<ol><li>Let it stand, and say nothing for five seconds.</li><li>Push it.</li><li>Show the lean on a phone. Let someone try to drive it without the PIN.</li><li>Your best decision, and your worst mistake.</li><li>What you'd do next.</li></ol><p>Have fresh batteries, and a video in case it sulks.</p>`,
        choice("It falls in front of everyone. What's the best thing to say?", ["“It never did that before.”", "“It switched its motors off, as it should. Let's see why it fell.”"], 1, "You've just shown R4.")),
      card("Look back at two years", `<p>Put last year's report beside this one. What do you do differently now? What did you still underestimate?</p>${table([["Brief and specification", "15"], ["Design: simulation, reasons, two tasks", "25"], ["Build and test plan, honest results", "25"], ["Security review", "15"], ["Report and demonstration", "20"]])}<p>Mark yourself, with a sentence for each. Then ask a friend to do the same.</p>`,
        choice("What's the project in Year 3?", ["A bigger robot", "Work for a real client, with a budget and a team"], 1, "The Group Consultancy Project. Start looking for someone with a problem.")),
      practice],
    gens: [
      () => { const a = Array.from({ length: 4 }, () => M.int(4, 15)), s = a.reduce((x, y) => x + y, 0); return plain(`Four knocks move it by ${a.join(", ")} cm. What's the mean?`, s / 4, "", `${s} ÷ 4 = <b>${r3(s / 4)}</b>.`); },
      () => { const m = M.int(20, 60), d = M.int(2, 9); const x = [m - d, m, m + d]; return plain(`Three runs: ${x.join(", ")} s. What's the standard deviation (with n − 1)?`, d, "", `The mean is ${m}. √((${d * d} + 0 + ${d * d}) ÷ 2) = <b>${d}</b>.`); },
      () => { const s = M.pick([3, 6, 9, 12]), n = M.pick([4, 9, 16, 25]); return plain(`s = ${s} s from ${n} runs. What's the error of the mean?`, s / Math.sqrt(n), "", `${s} ÷ √${n} = <b>${r3(s / Math.sqrt(n))}</b>.`); },
      () => { const n = M.pick([10, 20]), k = M.int(Math.round(n * .7), n); return choice(`R1 asks for 90%. It stood in ${k} of ${n} runs. Is it met?`, ["Yes", "No"], k / n >= 0.9 ? 0 : 1, `${k} ÷ ${n} = ${r3(100 * k / n)}%.`); },
      () => oneOf([["Which sentence belongs in the summary?", ["“We learnt a lot.”", "“It stood for 60 s in 9 of 10 runs, and came back within 12 cm after a push.”"], 1, "Numbers against the promise."], ["A requirement isn't met. What do you do in the report?", ["Reword it", "Say by how much, and what it would take"], 1, "Clients forgive misses, not surprises."], ["Who should press the buttons in the test?", ["You, since you know how", "Someone who's never seen it"], 1, "You avoid the traps without noticing."]])
    ] });
})();
