// Degree, Year 4: Ethics, Sustainability and Professional Portfolio (Imperial's theme, own words and cases). Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table, hide } = EB.DEGREE.kit;

  // ---------- Unit 1 ----------
  G.add("prf", 1, {
    icon: "⚖️", summary: "You can build it. Should you? A way to decide, before someone else pays for your answer.",
    formulas: [
      { f: "who gains · who pays · who wasn't asked", says: "Three lists, before you build.", ex: "" },
      { f: "would I tell them how it works?", says: "If you'd rather not, don't build it.", ex: "" }],
    steps: [
      card("Not a matter of taste", `<p>Ethics isn't about being nice. Your code decides things while you're asleep: who gets in, who gets warned, who's being watched. Somebody lives with that decision.</p><p>So look for the people who <b>can't</b> say no: guests, children, neighbours, the next owner.</p>`,
        choice("Your doorbell camera also films the path of your neighbour. Who wasn't asked?", ["The neighbour", "Nobody, it's your door"], 0, "Turn it, or mask that part of the picture. Then tell them.")),
      card("What engineers promise", `<p>The Engineering Council and the Royal Academy of Engineering put it into a few principles. In short:</p><ul><li><b>Honesty:</b> say what you know and what you don't</li><li><b>Society:</b> safety and health come first</li><li><b>Rigour:</b> check it, and don't do what you haven't learned</li><li><b>Leadership and communication:</b> speak up, and listen</li><li><b>The future:</b> of technology, people and the planet</li></ul>`,
        choice("You're asked to sign off a battery pack. You've never designed one. What do the principles say?", ["Learn as you go", "Say so, and find someone who has"], 1, "That's rigour and honesty in one sentence.")),
      card("Two that went wrong", `<p><b>Therac-25</b>, 1985 to 1987: a radiation machine gave six people far too much, and some died. The software had a fault that only quick typists found. The hardware locks of older models had been left out, since “the software does that”. First reports were not believed.</p><p><b>Volkswagen</b>, 2015: cars knew when they were being tested, and were clean only then. About 11 million cars.</p>`,
        choice("What's the difference between the two?", ["One was careless, the other on purpose", "One was software, the other hardware"], 0, "Both were made by ordinary engineers. Both times, somebody inside could have spoken up.")),
      card("Test it in five questions", `<ol><li>Who gains? Who pays, or carries the risk?</li><li>What's the <b>worst</b> way to use it? By whom?</li><li>What does it know about people, and for how long?</li><li>What happens if it's wrong, once in a hundred times?</li><li>Would I explain it openly to everyone it affects?</li></ol>`,
        choice("A tiny tracker for keys can also be slipped into a bag. What do you build in?", ["Nothing. That's up to the user", "It beeps when it's away from its owner, and phones can find it"], 1, "The makers of such trackers had to add this after people had been stalked. Do it first.")),
      worked("a scanner at the door of a club", [
        ["Wish: “It knows our members by their faces, and is right 99 times in 100”", mine], ["400 people a night: about 4 mistakes, each night", sum], ["Who pays: those who are turned away. Tests often find more mistakes for women and darker skin", ""], ["What it keeps: faces. If they're stolen, nobody can change theirs", ""], ["Same aim, less harm: a badge to tap. Lost? Get a new one", mine], ["Decision: badges. And write down why", mine]]),
      card("How to say no", `<p>First ask: perhaps nobody has thought of it. Then offer something else that solves the need. Put your worry <b>in writing</b>, with facts. If that doesn't help and people are in danger, go further up, or outside. In the UK, the law protects workers who report certain dangers.</p>`,
        choice("“Leave the warning out of the manual, it scares buyers.” What's your first step?", ["Send it to the press", "Write back: what may happen, how likely, and a better wording"], 1, "Most things are settled on this step. But keep the letter.")),
      ask(choice("A friend wants you to hide a tracker in a present for their partner, “only because I worry”. What do you do?", ["Build it, they're a friend", "No. And say why"], 1, "Tracking somebody in secret is harmful, and can be a crime. If they both want it, both can share their place openly.")),
      card("Fault finding: “nobody complained”", `<p>Your gesture glove works well for all ten testers. In the shop, one in five sends it back.</p>`,
        choice("What's the most likely mistake?", ["The ten were friends of yours, with hands like yours", "The customers read no manuals"], 0, "Ask yourself each time: who's missing at this table?")),
      card("Your page for the portfolio", `<p>Take one of your own builds, perhaps the one with a camera, a microphone or a radio. Answer the five questions on one page. End with <b>one thing you'll change</b>.</p>${hide("Show an example of a last line", "<p>“My badge records how close people were. From now on it forgets after an hour, and there's a switch that really cuts the power.”</p>")}`,
        choice("What makes such a page believable?", ["It says that all is fine", "Something changed because of it"], 1, "Otherwise it's only words.")),
      practice],
    gens: [
      () => { const n = M.pick([200, 400, 1000, 5000]), p = M.pick([0.5, 1, 2]); return plain(`${n} people a day, and it's wrong for ${p}% of them. How many people is that a day?`, n * p / 100, "", `${n} × ${p / 100} = <b>${r3(n * p / 100)}</b>. Each of them has a name.`); },
      () => { const bad = M.pick([1, 2, 5]), n = 1000 * M.pick([1, 5, 10]), f = M.pick([1, 2]); const fa = (n - bad) * f / 100; return plain(`${n} people, of whom ${bad} are thieves. The camera finds every thief, but also accuses ${f}% of the others. How many honest people are accused?`, fa, "", `${n - bad} × ${f / 100} = <b>${r3(fa)}</b>, for ${bad} real one${bad > 1 ? "s" : ""}.`); },
      () => oneOf([["What should a voice assistant do by default?", ["Keep all recordings, to improve", "Keep none, unless you agree"], 1, "Most people never change a default. So the default is your decision."], ["Who's most easily forgotten in a test?", ["People who aren't like the makers", "People who like gadgets"], 0, "Left-handed, colour-blind, old, very tall."], ["A supplier swaps a part for a cheaper one without telling. Your tests still pass. What now?", ["Tell the client, and test again", "Lucky you"], 0, "They bought what's in the parts list."]]),
      () => oneOf([["You find a security hole in a product. What's the fair way?", ["Tell the maker first, and give them time", "Post it at once"], 0, "It's called coordinated disclosure. Often 90 days."], ["“It's legal.” Does that settle it?", ["Yes", "No, that's only the lowest bar"], 1, "Law comes after technology, often by years."], ["Your mistake, and nobody has noticed. It may get hot. What do you do?", ["Tell the owners today", "Fix it in the next version"], 0, "It's hard once. The other way it's hard for ever."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("prf", 2, {
    icon: "🌍", summary: "A gadget costs the planet something when it's made, while it runs, and at the end. Work it out, then change what counts.",
    formulas: [
      { f: "per year = making ÷ years + using", says: "Lasting longer beats most other ideas.", ex: "8.3 ÷ 3 + 2.2 = 5.0 kg" },
      { f: "kWh = W × h ÷ 1000", says: "1 W all year: 8.8 kWh.", ex: "" },
      { f: "wait = making the new one ÷ what it saves a year", says: "When does replacing pay off?", ex: "" }],
    steps: [
      card("From the mine to the bin", `<p>A thing has a life: raw materials, making, transport, <b>use</b>, and the end. For a kettle, use is nearly everything. For a phone or a badge, <b>making</b> is most of it.</p>`,
        choice("A badge with a battery is charged once a week. Where's most of its footprint?", ["In charging it", "In making it"], 1, "A few watt-hours a year, against some kilograms for chips and board.")),
      card("Small, but always", `<p>What's always on adds up: a year has 8,760 hours. A supply that only waits, a Wi-Fi that only listens.</p>`,
        plain("Something takes 0.6 W all year. How many kWh is that?", 5.256, "", "0.6 × 8,760 ÷ 1,000 = <b>5.26 kWh</b>. The lamp in your lab needs about as much for its light.")),
      card("Watts into CO₂", `<p>How much CO₂ belongs to a kWh depends on the grid and the hour: wind at night, gas on a still winter evening. For Britain, a rough 0.15 kg does. Look up the present number when it matters.</p>`,
        plain("15 kWh at 0.15 kg each. How many kg of CO₂?", 2.25, "", "15 × 0.15 = <b>2.25 kg</b>. About the same as 15 km in a small petrol car.")),
      card("Share it out", `<p>Making a thing is paid <b>once</b>. The longer it serves, the smaller each year's share. That's why a screw instead of glue may save more than a better chip.</p>`,
        plain("Making it: 9 kg. It lasts 6 years. How many kg is that for each year?", 1.5, "", "9 ÷ 6 = <b>1.5 kg</b>. If it lasts only 2 years: 4.5.")),
      card("Made to be mended", `<ul><li><b>Screws</b> and clips, no glue</li><li>The <b>battery</b> on a plug, since it dies first</li><li>Parts that anyone can order, with their number</li><li>Test points and a drawing inside the lid</li><li>Works <b>without your server</b></li></ul>`,
        choice("Which part of a wireless gadget usually dies first?", ["The battery", "The processor"], 0, "After 500 or so full charges it has lost about a fifth. If it can be changed, the rest lives on.")),
      worked("a lamp with Wi-Fi", [
        ["Lit: 6 W × 3 h. Dark: 0.6 W × 21 h. In a year 11.2 kWh", sum], ["Through the supply (75%): 14.9 kWh, 2.2 kg", sum], ["Making it: 8.3 kg, over 3 years 2.8 kg a year", sum], ["In all 5.0 kg a year. With better LEDs: 4.7", sum], ["If it sleeps when it's dark: 4.2. If it lasts 9 years: 3.2", sum], ["So: a battery holder and a mended switch beat new LEDs", mine]]),
      ask(plain("Making the new one costs 8 kg. It saves 2 kg a year. After how many years has it paid off?", 4, "", "8 ÷ 2 = <b>4</b>. Until then, the old one is better.")),
      card("At the end", `<p>Never into the bin: boards hold copper, gold and tin, and lithium cells start fires in bin lorries. In the UK, shops and council sites take old devices back. Tape over the contacts of lithium cells.</p>`,
        choice("A swollen lithium cell. What do you do?", ["Pierce it, to let the gas out", "Don't press or charge it. Keep it away from things that burn, and take it to a collection point"], 1, "Ask the site first whether they take damaged cells.")),
      card("Fault finding: too good to be true", `<p>Your sum says that your battery badge causes only 0.02 kg of CO₂ a year.</p>`,
        choice("What have you forgotten?", ["Making it", "The LED"], 0, "Always ask what's inside the border of a sum. The same goes for adverts.")),
      lab("deg-prf2", "what does it really cost?", `<p>Work out a lamp's year, find what helps most, then do the same with one of your own builds.</p>`),
      reading("e", "How many kWh a year does the lamp use, from the socket?", "", 14.5, 15.3),
      compare("e", "lamp, a year", 14.9, "", "41% of that while it's dark."),
      practice],
    gens: [
      () => { const w = M.pick([0.2, 0.5, 1, 2, 5]), h = M.pick([3, 8, 24]); return plain(`${w} W for ${h} hours a day. How many kWh in a year of 365 days?`, w * h * 0.365, "", `${w} × ${h} × 365 ÷ 1,000 = <b>${r3(w * h * 0.365)}</b>.`); },
      () => { const m = M.pick([6, 9, 12, 40]), y = M.pick([2, 3, 5, 8]), u = M.pick([0.5, 1, 2]); return plain(`Making it: ${m} kg of CO₂. Using it: ${u} kg a year. It lasts ${y} years. How many kg for each year, in all?`, m / y + u, "", `${m} ÷ ${y} + ${u} = <b>${r3(m / y + u)}</b>.`); },
      () => { const m = M.pick([6, 10, 50, 80]), s = M.pick([1, 2, 5]); return plain(`A new one costs ${m} kg to make and saves ${s} kg a year. After how many years has it paid off?`, m / s, "", `${m} ÷ ${s} = <b>${r3(m / s)}</b>.`); },
      () => { const e = M.pick([5, 12, 20, 50]), p = M.pick([26, 30, 33]); return plain(`${e} kWh at ${p} pence each. How many pounds?`, e * p / 100, "", `${e} × ${p} ÷ 100 = <b>£${r3(e * p / 100)}</b>.`); },
      () => { const o = M.pick([1, 3, 6]), n = M.pick([0.7, 0.8, 0.9]); return plain(`A gadget takes ${o} W behind a supply that passes on ${n * 100}%. How many watts from the socket?`, o / n, "", `${o} ÷ ${n} = <b>${r3(o / n)}</b>.`); },
      () => oneOf([["What helps a battery badge most?", ["It lasts twice as long", "It uses half the power"], 0, "Nearly all of its footprint is in the making."], ["What helps a heater most?", ["It runs less", "It lasts twice as long"], 0, "There, use is nearly everything."], ["Which gadget is easiest to keep for ten years?", ["One that also works without its maker's server", "One with the newest chip"], 0, "Many good devices died on the day a server was switched off."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("prf", 3, {
    icon: "🛡️", summary: "What could go wrong with it, which UK rules apply, and which papers belong in the folder.",
    formulas: [
      { f: "risk = likelihood × harm", says: "Each from 1 to 5. Look at every harm of 5 by itself.", ex: "2 × 5 = 10" },
      { f: "leave it out > shield it > warn", says: "In this order.", ex: "" }],
    steps: [
      card("Five steps", `<p>So says the Health and Safety Executive: <b>find</b> the dangers, <b>who</b> might be harmed and how, <b>rate</b> and lower them, <b>write</b> it down, <b>look again</b> when something changes.</p>`,
        choice("You swap the battery for one twice as large. Do you need to look again?", ["Yes", "No, it's the same type"], 0, "Twice the energy, more heat when it's shorted, other charging.")),
      card("A number for a fear", `<p>Likelihood 1 to 5, times harm 1 to 5. It gives you an order, not a truth. A harm of 5 (death, lost eye) needs a look <b>whatever</b> the product says.</p>`,
        whole("Likelihood 3, harm 4. What's the risk?", 12, "3 × 4 = <b>12</b>. Do something about it now.")),
      card("First, leave it out", `<p>(1) Remove the danger: 5 V instead of 230. (2) Shield it: case, fuse, a limit in hardware. (3) Warn. A label is the weakest, since it needs somebody to read it.</p>`,
        choice("A prop's motor can pinch fingers. Which is best?", ["A weaker motor that can't", "A red sticker", "A cover with a gap"], 0, "What it can't do, it won't do.")),
      card("Which rules?", `${table([["It has", "Rules in Great Britain (Dec 2026)"], ["a radio", "Radio Equipment Regulations 2017"], ["electronics, no radio", "Electromagnetic Compatibility Regulations 2016"], ["50 V AC or 75 V DC and more", "Electrical Equipment (Safety) Regulations 2016"], ["a network, for consumers", "product security rules (PSTI)"], ["electric parts at all", "RoHS and WEEE"], ["none of that", "General Product Safety Regulations 2005"]])}`,
        choice("A Wi-Fi badge on 3.7 V, to be sold at fairs. Does the 50 V rule matter for its safety?", ["No, but the radio rules ask for safety at any voltage", "No, so safety isn't covered"], 0, "With a radio in it, there's no lower limit.")),
      card("Marks", `<p><b>UKCA</b> or <b>CE</b>: for most electronics, Great Britain accepts either. Northern Ireland and the EU need CE. For many products you may declare it <b>yourself</b>, but you must have the tests and papers to back it.</p><p>These rules have moved often. Look at GOV.UK on the day you need them.</p>`,
        choice("Your badge has a finished ESP32 module with a CE mark. Is the badge covered?", ["Yes", "No. That helps with the radio, but you answer for the whole"], 1, "New antenna, new case, new battery: a new product.")),
      card("Safe from strangers, too", `<p>Since April 2024, consumer products that connect to a network must not have a <b>common default password</b>, must say how to <b>report a fault</b>, and must say <b>how long</b> they'll get security updates.</p>`,
        choice("Each of your lamps has the password “admin”. Is that allowed on sale?", ["Yes, if the manual says to change it", "No"], 1, "Give each its own on the label, or let the user choose one at the start.")),
      worked("a glowing collar", [
        ["Bare lithium cell at the neck: 2 × 5 = 10", mine], ["Leave it out: a finished power bank at the belt. 1 × 3 = 3", mine], ["Collar catches on something: 3 × 5 = 15", mine], ["Shield: a magnet clasp that opens at a light pull. 3 × 1 = 3", mine], ["Flashes 10 times a second: 2 × 5 = 10. Leave it out: never faster than 3", mine], ["What's left goes on the label: “Not for children under 14”", mine]]),
      ask(choice("Which of these lowers a risk most surely?", ["“Read the manual first”", "A plug that only fits the right way round"], 1, "Make mistakes impossible, and you needn't forbid them.")),
      card("The folder", `<p>The <b>technical file</b>: what it is, drawings, parts, program version, risks, tests, instructions, label, declaration. If something happens, that's what you're asked for. Generally you must keep it for ten years.</p>`,
        choice("You change the firmware after a sale. Where does that go?", ["Into the folder, with version and date", "Nowhere, the hardware is the same"], 0, "Otherwise no one can say which one had the fault.")),
      card("Fault finding: “tested”", `<p>A supply from an online shop has a CE mark, no name on it, and hums.</p>`,
        choice("What does the mark tell you?", ["That a lab has tested it", "Only that someone printed it on"], 1, "Look for maker, address and declaration. Without them, don't plug it in.")),
      lab("deg-x3", "safe, and allowed", `<p>Rate the risks of one of your own builds, find its rules, and fill its folder.</p>`),
      practice],
    gens: [
      () => { const a = M.int(1, 5), b = M.int(1, 5); return whole(`Likelihood ${a}, harm ${b}. What's the risk?`, a * b, `<b>${a * b}</b>. ${b === 5 ? "And a harm of 5 needs a look in any case." : a * b > 8 ? "Lower it before anyone uses it." : "Write it down, and keep an eye on it."}`); },
      () => { const v = M.pick([3.7, 5, 7.4, 12]), r = M.pick([0.05, 0.1, 0.2]); return plain(`A ${v} V battery with ${r} Ω inside is shorted. How many watts of heat, in all?`, v * v / r, "", `${v}² ÷ ${r} = <b>${r3(v * v / r)} W</b>. Hence the fuse, close to the battery.`); },
      () => oneOf([["What comes first?", ["Take the danger away", "Put on gloves", "Write a warning"], 0, "Gloves come last but one."], ["Someone gets a rash under your bracelet. What's a common cause?", ["Nickel", "Gold", "Too little current"], 0, "Use surgical steel, silicone or cloth on the skin."], ["Lights that flash 3 to 30 times a second can …", ["trigger seizures in some people", "break the LEDs"], 0, "Stay at 3 or below, and warn before a show."]]),
      () => oneOf([["You make a lamp for yourself. Does it need a UKCA mark?", ["No, it isn't put on the market", "Yes"], 0, "But it can still burn your house down."], ["Which mark for the EU?", ["CE", "UKCA"], 0, "The UKCA mark isn't known there."], ["Who's responsible for a kit that you import and sell under your name?", ["The factory", "You"], 1, "With your name on it, you're the maker."], ["For how long must a smart lamp get security updates in the UK?", ["At least 5 years", "As long as you've said, but you must say it"], 1, "The rule asks for a published period, not for a certain length."]])
    ] });

  // ---------- Unit 4 ----------
  G.add("prf", 4, {
    icon: "📒", summary: "No one gives you a certificate for this route. So show what you can do: six projects, each on one page, with proof.",
    formulas: [
      { f: "problem → what I did → proof → what I learned", says: "Each page of the portfolio.", ex: "" },
      { f: "claim + number + where to check it", says: "Then nobody needs to take your word.", ex: "" }],
    steps: [
      card("Who's reading?", `<p>Someone with 40 more to read, and two minutes. They want to know: can you <b>finish</b> something, can you <b>explain</b> it, and do you know <b>what went wrong</b>?</p>`,
        choice("What do you put first?", ["Your best project, with a photo", "All that you've ever built, in order"], 0, "They may not get to the second.")),
      card("Six, not sixty", `<p>Choose six that show <b>different</b> things: one circuit, one program, one board, one with people, one that failed, and your large project.</p>`,
        choice("Why show one that failed?", ["To fill the page", "It shows how you think when it gets hard"], 1, "Everybody has some. Few can explain theirs.")),
      card("One page each", `<ol><li>A photo of it <b>in use</b></li><li>The problem, in one sentence</li><li>What <b>you</b> did, and what came from others</li><li>The hardest moment</li><li>One number that proves it</li><li>A link to files</li></ol>`,
        choice("You used a library and half of a tutorial. Do you say so?", ["Yes, with links", "Better not"], 0, "It's fair, and it's normal. What's left is clearly yours.")),
      card("“I” and a number", `<p>“Worked on a lamp project” says nothing. “I cut its sleep current from 9 mA to 60 µA, by switching off the sensor's supply” says it all.</p>`,
        plain("From 9 mA to 60 µA. By what factor is that?", 150, "", "9,000 ÷ 60 = <b>150</b>. That's the number for the page.")),
      card("What professionals are asked", `<p>In the UK, engineers can register as EngTech, IEng or CEng. The standard for it, UK-SPEC, asks for proof in five areas. In short: <b>A</b> knowledge, <b>B</b> designing and solving problems, <b>C</b> responsibility, <b>D</b> communication, <b>E</b> professional commitment: safety, ethics, planet and learning.</p><p>Registration needs work experience and an interview. But these five are a good check on any portfolio.</p>`,
        choice("Six projects, all of them only show circuits and code. Which areas are thin?", ["C, D and E", "A and B"], 0, "Your client project from Year 3 and this module fill them.")),
      worked("a page about a badge", [
        ["Problem: friends lose each other in noisy halls", mine], ["Mine: board, firmware, tests. From others: the radio library", ""], ["Hardest: 1 in 5 messages lost. A log showed that all badges sent at once", meas], ["Changed: each has its own time slot. Lost: 1 in 200", meas], ["Proof: 40 times fewer. The log and the script are in the folder", sum], ["Next time: test with ten badges in week 2, not in week 9", mine]]),
      ask(choice("Which sentence belongs in it?", ["“Passionate maker with a love of innovation.”", "“Runs 9 days on one charge, measured on three pieces.”"], 1, "Anyone can write the first one.")),
      card("Put it where people find it", `<p>One page online, one PDF. Files on GitHub, with a README: what it is, a photo, how to build it, licence. Then look through it for things that <b>don't</b> belong there: passwords, keys, your address in a photo.</p>`,
        choice("Your Wi-Fi password is in an old version on GitHub. You delete it in the newest one. All well?", ["Yes", "No, the history still has it. Change the password"], 1, "What was once public stays so.")),
      card("Fault finding: no answer", `<p>You sent it to twelve people, and heard nothing.</p>`,
        choice("What's the best next step?", ["Ask somebody to read it for two minutes, then tell you what you can do", "Send it to a hundred more"], 0, "If they can't say it, the page doesn't.")),
      card("Your task", `<p>Build it: six pages, a start page, and a table with the areas A to E down the side and your projects along the top. Put a cross only where there's proof. An empty row tells you what your <b>next project</b> should be.</p>`,
        choice("When's a portfolio finished?", ["Never, but it's always ready to send", "After Year 4"], 0, "One evening after each project keeps it that way.")),
      practice],
    gens: [
      () => { const a = M.pick([5, 8, 20]), b = M.pick([10, 40, 50, 100]); return plain(`You cut a sleep current from ${a} mA to ${b} µA. By what factor?`, a * 1000 / b, "", `${a * 1000} ÷ ${b} = <b>${r3(a * 1000 / b)}</b>.`); },
      () => { const n = M.pick([200, 500, 1000]), x = M.int(10, 60), y = M.int(1, 5); return plain(`Before: ${x} of ${n} messages lost. After: ${y} of ${n}. By what factor is that better?`, x / y, "", `${x} ÷ ${y} = <b>${r3(x / y)}</b>.`); },
      () => { const a = M.pick([40, 60, 80]), b = a * M.pick([0.5, 0.75, 0.9]); return plain(`A part cost £${a} before and £${b} now. How many percent less is that?`, 100 * (a - b) / a, "", `${a - b} ÷ ${a} = <b>${r3(100 * (a - b) / a)}%</b>.`); },
      () => oneOf([["Which is proof?", ["A log file with date and script", "“It worked well”"], 0, "Others can check it."], ["Which photo do you choose?", ["The thing in somebody's hand", "The board alone, from above"], 0, "People first, then the board."], ["What does “we” hide?", ["What you did yourself", "Nothing"], 0, "Say both: what the team did, and your part."], ["A company asks you not to show your work for them. What do you write?", ["Nothing secret: which kind of problem, and what you learned", "All of it, it's your portfolio"], 0, "They'd see how you treat their secrets, too."]])
    ] });
})();
