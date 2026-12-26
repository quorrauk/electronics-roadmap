// Degree, Year 3: Group Consultancy Project (five stages, a real client). Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table, hide } = EB.DEGREE.kit;

  // ---------- Stage 1 ----------
  G.add("gcp", 1, {
    icon: "🧑‍💼", summary: "This time there's no made-up email. Find a real person with a real problem, and agree on what you'll do about it.",
    formulas: [
      { f: "one client · one problem · one page", says: "If it doesn't fit on a page, it's too big.", ex: "" },
      { f: "scope × quality = time × money", says: "Fix two or three. The last one follows.", ex: "Fixed date: cut the scope" }],
    steps: [
      card("What's different", `<p>In Years 1 and 2, your clients were made up, and always answered. Now you work for <b>someone real</b>. They change their mind, forget your question, and don't know what's easy.</p><p>University students do this in groups of six. You can do it alone, or with a friend who does the case or the photos. The stages are the same.</p>`,
        choice("What's the hardest part of a project for a real client?", ["The electronics", "Finding out what they need"], 1, "Ask anyone who does it for a living.")),
      card("Who could it be?", `<p>Look for someone you can <b>meet</b>, with a problem that annoys them every week.</p>${hide("Show some ideas", "<ul><li>A cosplayer whose props break or are too heavy</li><li>A craft-fair seller who needs a lamp that runs all day</li><li>A small shop: is the fridge still cold at night?</li><li>A community garden: which bed is dry?</li><li>A theatre group that needs a prop to light up on cue</li><li>A relative who forgets if the back door is shut</li></ul>")}`,
        choice("Which of these is a good first client?", ["A company that wants 5,000 pieces by March", "A friend who sells at craft fairs and curses their lamps"], 1, "Small, close, and patient with you.")),
      card("Where you say no", `<p>Some jobs are not for a learner, however kind the client is:</p><ul><li>anything on <b>mains voltage</b></li><li>anything that a person's <b>health or life</b> depends on, such as alarms for illness</li><li>chargers for bare lithium cells</li><li>watching people who haven't agreed to it</li></ul><p>Say so in the first talk, and offer something else.</p>`,
        choice("A neighbour asks for a fall alarm for their mother, who lives alone. What do you do?", ["Build it carefully", "Say no kindly, and point to a tested product"], 1, "If it fails once, it's not a bug but an accident. You could build a door light for her instead.")),
      card("The first talk", `<p>Half an hour, at the place where the problem lives. <b>You talk for a quarter of the time.</b> Take notes, and photos if you may.</p>${hide("Show good questions", "<ul><li>Show me what you do today, step by step.</li><li>When did it last go wrong? What did that cost you?</li><li>What have you tried?</li><li>Who else touches it?</li><li>How would you notice that it's solved?</li><li>By when, and why then?</li><li>What must it not do?</li></ul>")}`,
        choice("The client says: “I need an app with Bluetooth.” What do you ask?", ["Which phone?", "What would you do with it?"], 1, "Behind each solution there's a need. Perhaps a switch would do.")),
      worked("from a talk to a brief", [
        ["Robin sells jewellery at fairs: “My lamps die at 3 pm.”", mine], ["Seen on site: 2 lamps, each with 3 AAA cells, white light, table without power", meas], ["Need: light on the table for <b>9 hours</b>, two days in a row", ""], ["Also: warm light, no cable to fall over, stands up in wind", ""], ["Won't: music, colours, an app", ""], ["Solved if: one whole fair weekend without changing a battery", ""]]),
      card("Put it in writing", `<p>One page, in the client's words: the problem, what they'll get, what they won't, by when, what it costs, who owns the design, and what happens if it doesn't work. Both of you say yes, by email.</p><p>That's not mistrust. It saves the friendship.</p>`,
        choice("Who should pay for the parts?", ["Whatever, as long as it's agreed beforehand", "You decide in the end"], 0, "And say what happens if the price goes up.")),
      ask(choice("The client wants more things, by the same day, for the same money. What gives?", ["Nothing", "The quality, unless you talk about it now"], 1, "So offer a choice: later, dearer, or leave something out.")),
      card("Your first deliverable", `<p>The brief, agreed by a real person. Don't go on without it.</p>`,
        choice("Three weeks without an answer. What now?", ["Look for another client", "Start building what you think they want"], 0, "It happens in real life too. Thank them, and move on.")),
      practice],
    gens: [
      () => oneOf([["“It should be modern.” What do you do with that?", ["Ask for an example they like", "Write it down as a requirement"], 0, "Modern can't be tested."], ["“We need it by Friday.” What's the best question?", ["What happens on Friday?", "Is Monday all right?"], 0, "Perhaps they need only a part of it by then."], ["The client's partner hates the idea. Is that your business?", ["Yes, find out why, early", "No"], 0, "They touch it too."]]),
      () => oneOf([["May you take this job: a dog feeder that runs on USB?", ["Yes, if a missed meal gets noticed", "No"], 0, "Agree on what happens when it fails. It's never for a week away."], ["May you take this job: a new cable for a mains lamp?", ["Yes", "No"], 1, "Mains is out."], ["May you take this job: a counter for visitors at a stall?", ["Yes, with a beam of light", "Yes, with a camera that keeps faces"], 0, "Collect only what you need."]]),
      () => { const a = M.int(20, 40), q = M.pick([0.2, 0.25, 0.3]); return plain(`A talk lasts ${a} minutes. You want to speak for no more than ${q * 100}% of it. How many minutes is that?`, a * q, "", `${a} × ${q} = <b>${r3(a * q)}</b>.`); },
      () => { const h = M.pick([6, 8, 9]), d = M.pick([1, 2]), i = M.pick([50, 80, 120]); return plain(`A lamp draws ${i} mA for ${h} hours on ${d === 1 ? "one day" : "each of two days"}. How many mAh must the battery give?`, h * d * i, "", `${h * d} × ${i} = <b>${h * d * i}</b>. Add a third for cold and age.`); }
    ] });

  // ---------- Stage 2 ----------
  G.add("gcp", 2, {
    icon: "📅", summary: "Numbers for what it must do, what it costs, and when it's done. The last one is always wrong, so be wrong wisely.",
    formulas: [
      { f: "critical path = the longest chain", says: "Only these tasks move the end.", ex: "" },
      { f: "mean ≈ (best + 4 × likely + worst) ÷ 6", says: "A fair guess for one task.", ex: "2, 4, 12: 5 days" },
      { f: "price = parts + hours × rate + reserve", says: "Your hours cost something, even if you give them away.", ex: "" }],
    steps: [
      card("Requirements, for real", `<p>As before: number, how much, how to test. New: the client <b>signs off</b> each one. And next to each stands <b>who</b> wanted it and <b>why</b>.</p>`,
        choice("Why write down who wanted it?", ["To blame someone later", "So you know whom to ask before you change it"], 1, "In six weeks, nobody remembers.")),
      card("The three of them", `<p>For each task, guess three times: at best, most likely, at worst. The worst case is usually much further away than the best one.</p><p>That's why plans made of “most likely” are always too short.</p>`,
        plain("At best 2 days, likely 4, at worst 12. What's the mean, by the rule with 1 : 4 : 1?", 5, "", "(2 + 16 + 12) ÷ 6 = <b>5</b>. A day more than you'd have said.")),
      card("The critical path", `<p>Some tasks can run side by side. The <b>longest chain</b> decides the end. A task beside it has <b>slack</b>.</p><p>So order the slow parts on the first day, and draw the case while you wait.</p>`,
        choice("You're late. The case has 18 days of slack. A friend offers to do it for you. What do you say?", ["Yes, please", "Thanks, but help me with the board"], 1, "Help only counts on the critical path.")),
      card("What does it cost?", `<p>Parts are the small half. Count your <b>hours</b>, also if you don't charge them: otherwise you'll never know if you could live from it.</p><p>Add a <b>reserve</b> of 20%, and say so openly.</p>`,
        plain("Parts £58, 30 hours at £15, and 20% reserve on the parts. What does it cost in all, in pounds?", 519.6, "", "58 × 1.2 + 450 = <b>£519.60</b>.")),
      worked("risks, before they happen", [
        ["For each risk: how likely (1 to 5) × how bad (1 to 5)", ""], ["The sensor isn't in stock: 3 × 4 = 12. So order two kinds today", mine], ["Client loses interest: 2 × 5 = 10. So show something every two weeks", mine], ["Board has a mistake: 4 × 3 = 12. So plan a second round from the start", mine], ["I'm ill for a week: 3 × 2 = 6. So promise the date for 9 of 10", mine]]),
      ask(plain("Task A takes 5 days, then B 8 days. Beside them, C takes 10 days. All must be done before D (2 days). How many days in all?", 15, "", "13 against 10, plus 2: <b>15</b>. C has 3 days of slack.")),
      card("Fault finding: always at 90%", `<p>For five weeks, your plan has said “firmware: 90% done”.</p>`,
        choice("What's wrong with that task?", ["It's too large, and nobody knows when it's done", "You're too slow"], 0, "Cut it into pieces of a day or two. Each is done or not done.")),
      lab("deg-z1", "a plan that tells the truth", `<p>Let 5,000 pretend projects find the date that you can promise. Then put in your own.</p>`),
      reading("d", "If everything goes as you think: how many days does the example take?", "", 30.5, 31.5),
      compare("d", "as planned", 31, "", "Half of the pretend projects needed 42 or more. None made it in 31."),
      card("Your second deliverable", `<p>Requirements with tests, a plan with a date, a price, and the five largest risks. Show it to the client and ask: <b>“Which of these would you drop first?”</b> The answer tells you more than all others.</p>`,
        choice("The client says: “None!” What do you do?", ["Accept it", "Ask them to put them in order"], 1, "An order is possible. And one day you'll need it.")),
      practice],
    gens: [
      () => { const a = M.int(1, 4), m = a + M.int(1, 5), b = m + M.int(4, 15); return plain(`At best ${a} days, likely ${m}, at worst ${b}. What's the mean, by the rule with 1 : 4 : 1?`, (a + 4 * m + b) / 6, "", `(${a} + ${4 * m} + ${b}) ÷ 6 = <b>${r3((a + 4 * m + b) / 6)}</b>.`); },
      () => { const a = M.int(3, 8), b = M.int(3, 8), c = M.int(4, 18), d = M.int(1, 4); return whole(`A (${a} days), then B (${b}). Beside them C (${c}). Then D (${d}), when all are done. How many days?`, Math.max(a + b, c) + d, `The longer of ${a + b} and ${c}, plus ${d}: <b>${Math.max(a + b, c) + d}</b>.`); },
      () => { const a = M.int(3, 6), b = M.int(5, 9), c = M.int(2, 7); return whole(`A (${a} days), then B (${b}). Beside them C (${c}). How many days of slack does C have?`, a + b - c, `${a + b} − ${c} = <b>${a + b - c}</b>.`); },
      () => { const p = M.pick([40, 55, 80]), h = M.pick([10, 20, 35]), r = M.pick([12, 15, 20]); return plain(`Parts £${p} with 20% reserve, ${h} hours at £${r}. What does it cost in all, in pounds?`, p * 1.2 + h * r, "", `${r3(p * 1.2)} + ${h * r} = <b>£${r3(p * 1.2 + h * r)}</b>.`); },
      () => { const a = M.int(1, 5), b = M.int(1, 5); return whole(`A risk: likelihood ${a}, damage ${b}, each of 5. What's its score?`, a * b, `<b>${a * b}</b>. ${a * b >= 12 ? "Do something about it now." : a * b >= 6 ? "Watch it." : "Write it down and go on."}`); }
    ] });

  // ---------- Stage 3 ----------
  G.add("gcp", 3, {
    icon: "🧭", summary: "Show rough things early. A cardboard model on Tuesday beats a perfect drawing in March.",
    formulas: [
      { f: "score = Σ weight × points", says: "For choosing between ideas, with the client's weights.", ex: "" },
      { f: "buy, unless building it is the point", says: "Your hours are the dearest part.", ex: "" }],
    steps: [
      card("Three ideas, not one", `<p>Sketch <b>three</b> ways, really different ones, on one page. Let the client weigh what matters: price, weight, battery life, looks. Then give points.</p>`,
        choice("Your favourite idea comes second. What do you do?", ["Change the weights until it wins", "Take the first, or find out what the table doesn't show"], 1, "If you feel like cheating, something's missing in the table. Name it.")),
      card("Cardboard first", `<p>Build it from cardboard, at full size, with a stone in it for the weight. Give it to the client for a day.</p>`,
        choice("Robin puts your cardboard lamp under the table to pack faster. What have you learned?", ["Robin doesn't like it", "It must fit into a crate, and survive that"], 1, "Nobody would have told you in words.")),
      card("Buy or build?", `<p>A finished power module for £4 against two evenings of your own. Unless you want to learn exactly that, buy it.</p><p>But check: does it still exist in a year? Is there a second source?</p>`,
        plain("Your own circuit saves £3 on each piece and takes 12 hours at £15. From how many pieces on does it pay?", 60, "", "180 ÷ 3 = <b>60</b>.")),
      card("Draw the borders", `<p>Cut the thing into blocks: power, brain, light, case. For each border, write down exactly what crosses it: volts, amps, plugs, messages, millimetres.</p><p>Then two people, or you on two weekends, can work without talking.</p>`,
        choice("Where do most mistakes happen in a group?", ["Inside the blocks", "At the borders"], 1, "One worked in millimetres, the other in inches. It cost NASA a Mars probe in 1999.")),
      worked("Robin's lamp", [
        ["9 hours on two days, 60 mA for each of 4 LEDs at 5 V: 4.3 Ah at 5 V", sum], ["22 Wh. With losses 26 Wh", sum], ["AA cells: 3 Wh each. Nine of them for each weekend. No!", sum], ["A power bank of 10 Ah: about 37 Wh. Fits, and has its own protection", sheet], ["But it switches off below 50 mA. The lamp draws 240 mA: fine", meas], ["Decision: a power bank that the client buys, and a lamp with a USB plug", mine]]),
      card("Ask the riskiest question first", `<p>What would kill the project if it doesn't work? Try <b>that</b> now, on a breadboard, as ugly as you like. Not the part that's fun.</p>`,
        choice("The lamp might be too weak in a bright hall. When do you test that?", ["When it's finished", "This week, with one LED and a torch, in the hall"], 1, "For the price of an hour.")),
      ask(plain("Weights 5, 3, 2. Idea A gets 4, 2 and 5 points. What's its score?", 36, "", "20 + 6 + 10 = <b>36</b>.")),
      card("Fault finding: it's grown", `<p>The client saw the breadboard and now would also like: a remote, three colours and a charging port for phones. “It's only small things.”</p>`,
        choice("What do you say?", ["“Sure!”", "“Good ideas. Each costs days. Shall we swap one for something, or keep them for version 2?”"], 1, "A list called “version 2” makes everybody happy.")),
      card("Your third deliverable", `<p>The chosen idea with its table, a drawing with blocks and borders, the answer to the riskiest question, and an email in which the client says yes.</p>`,
        choice("When do you order the board?", ["After that yes", "Before, to save time"], 0, "Unless it's on the critical path and costs £10. Then tell them, and risk it.")),
      practice],
    gens: [
      () => { const w = [M.int(3, 5), M.int(1, 4), M.int(1, 3)], p = [M.int(1, 5), M.int(1, 5), M.int(1, 5)]; const s = w.reduce((a, x, i) => a + x * p[i], 0); return whole(`Weights ${w.join(", ")}. Points ${p.join(", ")}. What's the score?`, s, `${w.map((x, i) => x * p[i]).join(" + ")} = <b>${s}</b>.`); },
      () => { const h = M.pick([8, 10, 20]), r = M.pick([15, 20]), s = M.pick([2, 4, 5]); return whole(`Building it yourself takes ${h} hours at £${r} and saves £${s} on each piece. From how many pieces on does it pay?`, h * r / s, `${h * r} ÷ ${s} = <b>${h * r / s}</b>.`); },
      () => { const i = M.pick([100, 200, 240]), h = M.pick([6, 9, 18]); return plain(`${i} mA at 5 V for ${h} hours. How many Wh is that?`, i * h * 5 / 1000, "", `${i / 1000} × 5 × ${h} = <b>${r3(i * h / 200)}</b>.`); },
      () => { const c = M.pick([5, 10, 20]); return plain(`A power bank says ${c},000 mAh. Inside is a cell of 3.7 V. How many Wh is that?`, c * 3.7, "", `${c} × 3.7 = <b>${r3(c * 3.7)}</b>. At 5 V you get perhaps 85% of it.`); },
      () => oneOf([["What's a border in a design?", ["Everything that passes between two blocks", "The edge of the board"], 0, "Volts, amps, plugs, messages, sizes."], ["What do you show the client first?", ["Something rough they can hold", "The circuit diagram"], 0, "They can judge that."]])
    ] });

  // ---------- Stage 4 ----------
  G.add("gcp", 4, {
    icon: "🛠️", summary: "Not a prototype that works for you, but one that works without you. Then the question: would a hundred of them work?",
    formulas: [
      { f: "Cpk = room to the nearer limit ÷ (3 × spread)", says: "Above 1.33 is good.", ex: "" },
      { f: "spread s = √(Σ (x − mean)² ÷ (n − 1))", says: "From a few samples.", ex: "" }],
    steps: [
      card("Pre-production", `<p>Your first prototype proved the idea. This one is made <b>as if there were many</b>: a real board, a real case, the parts from the list, and a sheet that tells someone else how to put it together.</p>`,
        choice("How do you find out if your assembly sheet is good?", ["Read it again", "Give it and a box of parts to a friend, and stay silent"], 1, "Each question they ask is a hole in the sheet.")),
      card("Two rounds", `<p>The first board has a mistake. Always. Plan for a second one, and be glad if you don't need it.</p><p>On the first one, add test points, spare pads and 0 Ω bridges, so that you can change your mind with a soldering iron.</p>`,
        choice("You find a swapped pair of pins on the first board. What do you do today?", ["Cross them with two thin wires and test everything else", "Order a new board at once"], 0, "There's a second mistake somewhere. Find it before you pay again.")),
      card("Passed isn't enough", `<p>Your limit is 40 µA. Five boards have 22, 31, 24, 36 and 27. All passed. But they <b>scatter</b> so widely that the next ones will fail.</p><p>So look at the room to the limit, measured in spreads.</p>`,
        plain("Mean 28, spread 5.6, limit 40. What's the Cpk?", 0.71, "", "12 ÷ (3 × 5.6) = <b>0.71</b>. Below 1 is bad.", { tol: 0.03 })),
      card("Mean or spread?", `<p>If all boards are off by the <b>same</b> amount, correct it once in the program. If they <b>scatter</b>, find the part that causes it: a cheap resistor, a hand-soldered joint, a sensor without calibration.</p>`,
        choice("All five show 2 bpm too much. What do you do?", ["Buy better sensors", "Subtract 2, and test again"], 1, "It's the same error each time, so it's yours.")),
      worked("a day in its life", [
        ["Robin's lamp gets packed, carried, dropped, rained on, and forgotten in a hot car", mine], ["Drop it from table height, six sides, onto a wooden floor: works?", meas], ["Spray it with water, then dry it: works?", meas], ["60 °C in the car: the power bank mustn't stay in there. Write that on the label", sheet], ["Plug in the cable 200 times: still tight?", meas]]),
      ask(plain("Limits 3.20 and 3.40, mean 3.32, spread 0.02. What's the Cpk?", 1.33, "", "0.08 ÷ 0.06 = <b>1.33</b>. Just good.")),
      card("Fault finding: only in the client's hands", `<p>It ran for a week at your place. At the client's it fails on the first evening.</p>`,
        choice("What's your first step?", ["Send a new one", "Go there, and watch how it's used"], 1, "Something is different: the charger, the cold, the way they hold it. You'd never guess it.")),
      lab("deg-z2", "five are fine. And a hundred?", `<p>Find the weak spot in five boards that all passed. Then do it with your own.</p>`),
      reading("c", "What's the Cpk of the sleep current?", "", 0.69, 0.73),
      compare("c", "Cpk of the sleep current", 0.71, "", "All five passed, and still 1.6 in 100 would fail."),
      card("Your fourth deliverable", `<p>A prototype that a stranger has put together, a table with test results for each requirement, and a list of what you'd change for the next ten.</p>`,
        choice("A requirement isn't met. What goes into the report?", ["The number, and what you suggest", "Nothing, perhaps nobody notices"], 0, "Clients forgive a missed number. They don't forgive a hidden one.")),
      practice],
    gens: [
      () => { const m = M.pick([10, 20, 50]), s = M.pick([1, 2, 4]), d = M.pick([3, 4.5, 6, 9]); return plain(`Mean ${m}, spread ${s}, the nearer limit is ${m + d}. What's the Cpk?`, d / (3 * s), "", `${d} ÷ ${3 * s} = <b>${r3(d / (3 * s))}</b>.`); },
      () => { const c = M.int(10, 30), d = M.int(1, 4); return plain(`Three boards: ${c - d}, ${c}, ${c + d}. What's the spread s (divide by n − 1)?`, d, "", `√((${d * d} + 0 + ${d * d}) ÷ 2) = <b>${d}</b>.`); },
      () => { const n = M.pick([20, 50, 200]), p = M.pick([1, 2, 5]); return plain(`${p}% of the boards fail. How many of ${n} do you expect?`, n * p / 100, "", `<b>${r3(n * p / 100)}</b>.`); },
      () => oneOf([["What does a 0 Ω resistor do on a first board?", ["Lets you open a connection later", "Saves power"], 0, "A bridge that you can take out."], ["Your friend puts the case on the wrong way round. What do you change?", ["The friend", "The case, so it fits only one way"], 1, "Don't write a warning where a peg will do."], ["Which board do you give the client?", ["The one that passed all tests, with its number and results", "The prettiest"], 0, "And keep one like it for yourself."]])
    ] });

  // ---------- Stage 5 ----------
  G.add("gcp", 5, {
    icon: "🎁", summary: "Hand it over so that they can live with it. Present it so that they understand it. And find out if it helped.",
    formulas: [
      { f: "problem → what we built → does it work → what now", says: "The order of each good talk.", ex: "" },
      { f: "a minute for each slide", says: "Ten minutes: ten pictures, few words.", ex: "" }],
    steps: [
      card("What do you hand over?", `<p>Not only the thing. Also:</p><ul><li>one page: how to use it, what the lights mean, what to do if it's dead</li><li>what must <b>not</b> be done with it</li><li>files: drawings, code, parts list, with a version number</li><li>your test results</li><li>until when you'll help, and how to reach you</li></ul>`,
        choice("In a year it breaks, and you're on holiday. What helps the client most?", ["Your phone number", "The files and the parts list"], 1, "Then anyone can repair it.")),
      card("Let them try", `<p>At the hand-over, <b>don't show</b> it. Give it to them with the page, and watch. Where they stop, your page is wrong.</p>`,
        choice("They press the button twice, and it's off again. What do you change?", ["Tell them how to do it right", "The button's behaviour, or the light that shows it"], 1, "If one does it, all will.")),
      card("Ten minutes", `<p>Start with the <b>problem</b>, not with the chip. A photo of Robin's dark table says more than a block diagram. Then the thing itself, in someone's hand. Then <b>one</b> number that proves it works.</p>`,
        choice("What do you say in the first minute?", ["Which processor it has", "Whose problem you solved, and what it was like before"], 1, "After that, people want to know how.")),
      card("Say what doesn't work", `<p>Name the weak points <b>yourself</b>, with numbers and with your next step. It makes all the rest believable.</p>`,
        choice("Somebody asks a question that you can't answer. What do you say?", ["“I don't know. I'd find out by …”", "Something that sounds good"], 0, "That's the best answer an engineer can give.")),
      worked("one page for a report", [
        ["Problem: Robin's lamps failed at 3 pm, on 4 of 5 fairs", meas], ["Result: a lamp that ran for 18.5 hours on one charge. Needed: 18", meas], ["Cost: £31 for parts. Agreed: £35", meas], ["Not met: it tips over in wind above about 30 km/h. Suggested: a clamp, £2", meas], ["Learned: a day in the hall with a cardboard model saved the whole case design", ""]]),
      card("Four weeks later", `<p>Ask again: “Do you use it? What annoys you?” That's the real mark for your project. A thing that lies in a drawer has failed, however clever it is.</p>`,
        choice("They use it, but only on Sundays, for something else. Is that a failure?", ["Yes", "No, but find out why"], 1, "That's how many good products began.")),
      ask(plain("Your talk has 10 minutes. The demonstration takes 2, questions 3. How many minutes are left for telling?", 5, "", "10 − 5 = <b>5</b>. So choose well.")),
      card("Fault finding: the demo fails", `<p>In front of everybody, the lamp stays dark.</p>`,
        choice("What saves you now?", ["A film of it working, recorded yesterday", "Looking for the fault on stage"], 0, "Always have one. And a charged spare.")),
      card("What did you learn?", `<p>Write half a page for yourself: what went better than planned, what worse, and <b>one</b> thing you'll do differently. Compare your plan with the real days.</p>${hide("Show questions that help", "<ul><li>When did you first notice the largest problem? Could it have been earlier?</li><li>Which hour was the best spent one?</li><li>What did you build that nobody uses?</li><li>Would you take this client again? Would they take you?</li></ul>")}`,
        choice("Where will you need this page next?", ["Never", "In Year 4: your portfolio and your large project begin with it"], 1, "Keep all your papers from this project.")),
      practice],
    gens: [
      () => { const t = M.pick([10, 15, 20]), d = M.pick([2, 3]), q = M.pick([3, 5]); return whole(`A talk of ${t} minutes, with ${d} for the demonstration and ${q} for questions. How many slides, at a minute each?`, t - d - q, `${t} − ${d} − ${q} = <b>${t - d - q}</b>.`); },
      () => { const g = M.int(20, 40), r = g + M.int(3, 25); return plain(`You planned ${g} days and needed ${r}. What's your factor?`, r / g, "", `${r} ÷ ${g} = <b>${r3(r / g)}</b>. Multiply your next guess by it.`); },
      () => oneOf([["What belongs on the first slide?", ["The problem, in a picture", "Your name and the contents"], 0, "Get them interested first."], ["Which sentence is better in a report?", ["“The battery lasts long.”", "“The battery lasted 18.5 h in 3 tests.”"], 1, "A number, and how often."], ["The client wants the source code. Do they get it?", ["Whatever you agreed on in stage 1", "Never"], 0, "That's why it was in the brief."], ["You found a mistake after the hand-over. What do you do?", ["Wait and see", "Tell them at once, with a fix"], 1, "Especially if it's about safety."]])
    ] });
})();
