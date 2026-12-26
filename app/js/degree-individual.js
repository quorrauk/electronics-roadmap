// Degree, Year 4: Individual Project (six stages, your own topic). Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table, hide } = EB.DEGREE.kit;

  // ---------- Stage 1 ----------
  G.add("ind", 1, {
    icon: "💡", summary: "The largest project of the whole route, and nobody hands you the brief. Find an idea that carries you through four months.",
    formulas: [
      { f: "I want · I can test it · I half know it", says: "A good topic has all three.", ex: "" },
      { f: "one page: problem, for whom, what, what not, risk", says: "Your proposal.", ex: "" }],
    steps: [
      card("What makes it different", `<p>In the client project, you built what somebody else needed. Here you ask a <b>question of your own</b>, and answer it with something that works. Imperial gives it 30 credits out of the year's 70 or so: nearly half the year.</p>`,
        choice("What counts most at the end?", ["That it looks finished", "That you can show how you decided, and what's proved"], 1, "A project that half works, with honest numbers, beats a pretty one without.")),
      card("Collect annoyances", `<p>Don't look for ideas, look for <b>problems</b>. Carry a list for a week. Each time something annoys you or a friend, write it down.</p>${hide("Show some starting points from this course", "<ul><li>Smart glasses: which one piece of information is worth having in front of your eye?</li><li>Status band: does it still work with 30 of them in one hall?</li><li>Animatronics: a head that looks at whoever speaks</li><li>Home: which sensor could run for five years on one cell?</li><li>Armour: cooling that you can't hear</li></ul>")}`,
        choice("Which one is a problem?", ["“Something with AI and LEDs”", "“In a loud hall I don't hear when somebody calls me”"], 1, "The first is a solution that's looking for one.")),
      card("Turn it into a question", `<p>A good project has a question with an answer that you <b>don't know yet</b>: “Can a band on the wrist tell a call from the noise in a hall, 9 times out of 10?”</p>`,
        choice("Which is a question for a project?", ["“How do I build a smart watch?”", "“How long can a watch with this screen run if it only wakes when you look at it?”"], 1, "It has a number for an answer.")),
      card("Large enough, small enough", `<p>You need something that's <b>new for you</b>, and a base that you know. Rule of thumb: <b>one</b> large unknown. With three, you'll never know which one is to blame.</p>`,
        choice("New chip, new language, new radio, all at once. What do you do?", ["Keep one, take what you know for the others", "Go for it"], 0, "The one that your question is about.")),
      card("What you leave alone", `<p>No mains, no bare lithium cells, nothing medical that somebody relies on, no home-made transmitters outside ready-made modules, and nobody watched without knowing it. Do the five questions from the ethics unit now, not at the end.</p>`,
        choice("Your idea needs readings from other people. What do you need first?", ["Their informed yes, in writing, and a way out", "A better sensor"], 0, "At a university, an ethics board has to agree before you start.")),
      worked("from an annoyance to a proposal", [
        ["Annoys me: in a loud hall, I don't hear when friends call", mine], ["Question: can a band recognise my name, 9 times out of 10, at 85 dB?", mine], ["Known: XIAO, microphone, small networks from Year 3", ""], ["New: learning in such noise. That's the one large risk", ""], ["Not: an app, a case for sale, several languages", mine], ["If it fails: friends tap a button instead. Still useful", mine]]),
      ask(choice("Your proposal needs four pages. What does that mean?", ["You haven't decided yet", "It's a thorough one"], 0, "One page. What doesn't fit is a decision that you still have to make.")),
      card("Fault finding: week five", `<p>You've changed your topic three times. Each new idea seemed better.</p>`,
        choice("What helps?", ["Look for the perfect one", "A date: on Sunday I choose, and then it stays"], 1, "Every topic looks dull when it gets hard. The next one would, too.")),
      lab("deg-x4", "your capstone", `<p>This page goes with you through all six stages. For now, do Part A up to the requirements.</p>`),
      practice],
    gens: [
      () => { const w = M.pick([10, 12, 16, 20]), h = M.pick([4, 6, 8]); return whole(`${w} weeks with ${h} hours each. How many hours do you have?`, w * h, `${w} × ${h} = <b>${w * h}</b>. A university counts about 25 hours for each credit, so 750 for this project. Cut your topic to fit yours.`); },
      () => { const s = M.pick([4, 5]), v = [M.int(1, s), M.int(1, s), M.int(1, s), M.int(1, s)]; return whole(`An idea gets ${v.join(", ")} points for wish, test, knowledge and money. How many in all?`, v[0] + v[1] + v[2] + v[3], `<b>${v[0] + v[1] + v[2] + v[3]}</b>${Math.min(...v) === 1 ? ". But a 1 somewhere is a warning, whatever the sum." : "."}`); },
      () => oneOf([["Which one can be tested?", ["“It finds a hidden badge within 2 minutes, 8 times out of 10”", "“It's a fun way to find badges”"], 0, "Both may be true, but only one can fail."], ["How many large unknowns should you have?", ["One", "None", "Four"], 0, "None is boring, four is hopeless."], ["Someone has already built your idea. And now?", ["Read how, and do one thing better", "Give up"], 0, "Nearly all projects stand on others'."]]),
      () => oneOf([["What's in the proposal, beside what you'll build?", ["What you won't", "All your sources"], 0, "It's the sentence that saves you in week 12."], ["Who should read it?", ["Someone who doesn't know electronics", "Nobody yet"], 0, "If they get it, you've understood it."]])
    ] });

  // ---------- Stage 2 ----------
  G.add("ind", 2, {
    icon: "📚", summary: "What's been tried, what's known, and where's the gap? Two weeks of reading save two months of building.",
    formulas: [
      { f: "summary → pictures → end → all of it", says: "Read a paper in this order. Stop when it's no use.", ex: "" },
      { f: "claim · number · source", says: "One line for each thing that you may use.", ex: "" }],
    steps: [
      card("Why read first?", `<p>Somebody has already burned the parts that you're about to order. Reading shows you <b>what works</b>, which numbers are normal, and <b>where nobody has looked</b>.</p>`,
        choice("You find a paper that answers your question completely. Is that bad?", ["Yes, start again", "No. Repeat it with simple means, or ask the next question"], 1, "Your own answer to “does that hold for a £10 board?” is new as well.")),
      card("Where to look", `<ul><li><b>Google Scholar</b> and <b>arXiv</b>: papers, often with a free PDF</li><li><b>Application notes</b> from chip makers: practical, free, and with circuits</li><li><b>Patents</b> on Google Patents: good drawings</li><li><b>GitHub, Hackaday</b>: what makers have really built</li></ul>`,
        choice("You need a proven circuit for a microphone input. Where do you look first?", ["In an application note", "In a patent"], 0, "They want you to buy the chip, so they want it to work.")),
      card("A paper in ten minutes", `<p>Read the summary. Look at the pictures and tables. Read the end. Only now decide whether you read the middle. Out of 20, perhaps 4 are worth it.</p>`,
        plain("30 papers: 10 minutes for each, and 2 hours more for each of the best 5. How many hours in all?", 15, "", "300 minutes are 5 h, and 10 h more: <b>15</b>. Reading all of them fully: 65.")),
      card("Can you trust it?", `<p>Ask: how many people or pieces were tested? <b>Where?</b> In a quiet lab? Who paid? Has anyone repeated it? And is the number compared with something simple?</p>`,
        choice("“97% right”, tested on the 20 people whom it had learned from. What do you expect in your hall?", ["Much less", "97%"], 0, "You met this in machine learning: never test with what you learned from.")),
      card("Collect in a table", `${table([["Source", "What they did", "Number", "Use for me"], ["A, 2023", "names in quiet rooms", "95%", "their network"], ["B, 2024", "single words, 80 dB", "81%", "how to add noise"], ["App note", "two microphones", "+6 dB", "try it"]])}<p>Gaps show up by themselves: nobody has done names <b>and</b> 85 dB.</p>`,
        choice("What's your gap in this table?", ["Names in loud noise", "Two microphones"], 0, "One sentence, and it's the reason for your project.")),
      worked("a source, used rightly", [
        ["Read: “2 microphones improve speech by 6 dB”", sheet], ["Where: noise from one side. In a hall, it comes from everywhere", ""], ["So expect less: about 3 dB", mine], ["Own words in the report, with a number for the source", ""], ["In the list: author, year, title, where, link, date on which you looked", ""], ["Check it yourself in stage 4", mine]]),
      ask(choice("You copy a paragraph and change some words. No source. What's that called?", ["Summing up", "Plagiarism"], 1, "Close the paper, write it in your own words, and name it. The same goes for text from an AI: check it, and say that you used it.")),
      card("Fault finding: a source that isn't there", `<p>An AI gave you three fine papers. You can't find one of them anywhere.</p>`,
        choice("What's happened?", ["It's probably invented", "It's behind a paywall"], 0, "Never cite what you haven't opened yourself.")),
      card("Stop on time", `<p>When three new sources in a row tell you nothing new, stop. Write <b>two pages</b>: what's known, what's missing, and what you'll take from whom.</p>`,
        choice("After three weeks you're still reading, “to be sure”. What is it?", ["Thorough", "Fear of beginning"], 1, "It happens to everyone. Build something small tomorrow.")),
      practice],
    gens: [
      () => { const n = M.pick([20, 30, 40]), k = M.pick([4, 5, 6]), h = M.pick([1.5, 2, 3]); return plain(`${n} papers at 10 minutes each, and ${h} hours more for each of the best ${k}. How many hours in all?`, n / 6 + k * h, "", `${r3(n / 6)} + ${k * h} = <b>${r3(n / 6 + k * h)}</b>.`); },
      () => { const n = M.pick([20, 50, 100, 400]), p = M.pick([0.8, 0.9]); const e = 200 * Math.sqrt(p * (1 - p) / n); return plain(`A paper says ${p * 100}% right, out of ${n} tries. How large is the doubt, 2 × √(p(1−p) ÷ n), in percent?`, e, "", `2 × √(${p} × ${r3(1 - p)} ÷ ${n}) = <b>± ${r3(e)}%</b>. ${e > 8 ? "That's not much to build on." : "Fair enough."}`); },
      () => { const a = M.pick([3, 6, 10, 12]); return plain(`A paper promises ${a} dB more signal power. What factor is that?`, Math.pow(10, a / 10), "", `10^(${a} ÷ 10) = <b>${r3(Math.pow(10, a / 10))}</b>.`); },
      () => oneOf([["What do you read second, after the summary?", ["The pictures and tables", "The list of sources"], 0, "They hold the results."], ["Which source is strongest?", ["Measured on 200 people, repeated by others", "A film with a million views"], 0, "Views aren't proof."], ["Where do you find the largest hidden mistakes?", ["In what they compared it with", "In the title"], 0, "“Twice as good” as what?"]])
    ] });

  // ---------- Stage 3 ----------
  G.add("ind", 3, {
    icon: "📐", summary: "Six to ten sentences that can be proved wrong, and a plan with a date for the largest risk.",
    formulas: [
      { f: "what · how much · under which conditions · how tested", says: "Each requirement has all four.", ex: "" },
      { f: "must / should / could", says: "At most six in “must”.", ex: "" },
      { f: "largest risk first", says: "Not the easiest part first.", ex: "" }],
    steps: [
      card("From question to numbers", `<p>“Recognises my name in noise” becomes: “At 85 dB of hall noise, it buzzes in at least 9 of 10 calls from 2 m, and at most twice an hour without one.”</p>`,
        choice("Why the second half of that sentence?", ["Otherwise a band that buzzes all the time would pass", "It sounds better"], 0, "Each “finds it” needs a “but not when it isn't there”.")),
      card("Where from?", `<p>Each number has a <b>reason</b>: measured, read, asked, or decided. If you don't know one, write “guess, check by 3 March”. That's honest, and it gives you a task.</p>`,
        choice("“Weighs at most 40 g.” Where could that come from?", ["Weigh watches that people like to wear", "It's a round number"], 0, "One evening with kitchen scales.")),
      card("Must, should, could", `<p><b>Must:</b> without it, your question isn't answered. <b>Should:</b> you'll be sorry. <b>Could:</b> if there's time, and there won't be. Most first lists have 15 musts. Cut them to six.</p>`,
        choice("“Comes in three colours.” Where does it go?", ["Must", "Could"], 1, "It doesn't answer the question.")),
      card("How will you prove it?", `<p>Decide on the <b>test now</b>, before you're in love with your result. How many tries? With what? What if it's close? Nine out of ten can be luck.</p>`,
        plain("Your band really gets 70% right. How likely are 10 out of 10 anyway, in percent? 0.7 to the power of 10.", 2.825, "", "0.7¹⁰ = <b>2.8%</b>. For 9 or more it's 15%! So test 50 times, not 10.")),
      card("The riskiest part first", `<p>List the risks as in the client project. Then plan <b>backwards</b>: which small test in the first two weeks could show that it can't work? Do that before you draw a board.</p>`,
        choice("Your riskiest part is recognition in noise. What's the first test?", ["A recording from a hall, and a network on your PC", "The strap"], 0, "No hardware, two evenings, and you know whether to go on.")),
      worked("a plan for 16 weeks", [
        ["Weeks 1 to 2: recordings and a network on the PC. <b>Stop or go</b>", ""], ["Weeks 3 to 6: on the XIAO, on a breadboard", ""], ["Weeks 7 to 10: board, case, second try", ""], ["Weeks 11 to 13: tests, all of them", ""], ["Weeks 14 to 15: report and film", ""], ["Week 16: nothing planned. That's on purpose", mine]]),
      ask(plain("16 weeks at 8 hours. A quarter is for tests and writing. How many hours are left for building?", 96, "", "128 × 0.75 = <b>96</b>.")),
      card("Fault finding: “user-friendly”", `<p>Your list says: “R4: It must be user-friendly.”</p>`,
        choice("How do you save it?", ["Strike it out", "“4 of 5 strangers pair it within a minute, without help”"], 1, "Whatever matters can be counted somehow.")),
      card("Your deliverable", `<p>One page of requirements with tests, one page of plan with a stop-or-go date. Put them into the program from the capstone lab: “0 of 8 proved”.</p>`,
        choice("In week 9 you find that R2 can't be met. What do you do?", ["Change the number quietly", "Leave it, write down why, and what you did instead"], 1, "A changed goal with a reason is good engineering. A quiet one isn't.")),
      practice],
    gens: [
      () => { const p = M.pick([0.5, 0.7, 0.8, 0.9]), n = M.pick([5, 10]); return plain(`It really works ${p * 100}% of the time. How likely are ${n} successes in ${n} tries, in percent?`, 100 * Math.pow(p, n), "", `${p}^${n} = <b>${r3(100 * Math.pow(p, n))}%</b>.`); },
      () => { const w = M.pick([10, 12, 16, 20]), h = M.pick([5, 8, 10]), q = M.pick([0.25, 0.3]); return plain(`${w} weeks at ${h} hours, ${q * 100}% for tests and writing. How many hours are left for building?`, w * h * (1 - q), "", `${w * h} × ${1 - q} = <b>${r3(w * h * (1 - q))}</b>.`); },
      () => { const c = M.pick([100, 150, 250, 400]), h = M.pick([8, 10, 24]); return plain(`A must: ${h} hours on a ${c} mAh cell, of which you may use 80%. What's the most it may draw on average, in mA?`, c * 0.8 / h, "", `${c} × 0.8 ÷ ${h} = <b>${r3(c * 0.8 / h)}</b>. So R1 has given you a requirement for each block.`); },
      () => oneOf([["Which one is a requirement?", ["“Uses an ESP32”", "“Answers within 0.5 s, in 19 of 20 tries”"], 1, "The first is a solution. Perhaps a good one, but it isn't a goal."], ["When do you choose the tests?", ["With the requirements", "When it's built"], 0, "Afterwards, you'd choose the ones that it passes."], ["What does “stop or go” in week 2 give you?", ["The chance to change the topic cheaply", "Pressure"], 0, "In week 12 it would hurt."]])
    ] });

  // ---------- Stage 4 ----------
  G.add("ind", 4, {
    icon: "🧩", summary: "Blocks, borders and reasons. For each choice, write down what you didn't take, and why.",
    formulas: [
      { f: "budget: time, power, bytes, grams, pounds", says: "Share out each limit among the blocks. Keep 20 to 30%.", ex: "" },
      { f: "decision = options + reason + date", says: "Five lines in your diary.", ex: "" }],
    steps: [
      card("Blocks and borders", `<p>Draw five to eight boxes. On each line between them, write <b>what</b> goes across: volts, milliamps, which message, how often. Most faults live on these lines.</p>`,
        choice("Sensor and processor each work alone, but not together. Where do you look?", ["At the border: levels, timing, ground", "In the processor's program"], 0, "And that's why you wrote it down.")),
      card("Budgets", `<p>A limit for the whole becomes a limit for each block. Half a second from call to buzz: record 200 ms, work it out 150, motor starts 50. That leaves 100.</p>`,
        plain("500 ms in all. 200 for recording, 150 for working it out, 50 for the motor. How many percent are in reserve?", 20, "", "100 of 500: <b>20%</b>. Less than that, and the first surprise breaks it.")),
      card("Choose with reasons", `<p>For each important part, take <b>two or three</b> that could do it. Compare them by what your requirements ask for, not by what the advert praises. Then decide, and write down the date.</p>`,
        choice("Two processors would do. One is 30% faster, the other one you know well. Your budget has 40% to spare. Which one?", ["The one that you know", "The faster one"], 0, "You don't need the speed, but you do need the weeks.")),
      card("Try before you draw", `<p>Each block gets an ugly prototype: Wokwi, LTspice, breadboard, cardboard. It answers <b>one</b> question. Then throw it away.</p>`,
        choice("What's a cardboard case with a stone in it good for?", ["Finding out whether 60 g on a wrist is annoying", "Nothing"], 0, "One day, and you've tested a requirement.")),
      card("Plan for faults", `<p>Now, while it costs nothing: test points on each supply, a serial port that you can reach, an LED that says “I'm alive”, a jumper to cut each block off, and a way to get new firmware in when it's closed.</p>`,
        choice("You have room for just one test point. Where?", ["On the 3.3 V supply", "On an LED"], 0, "If that's wrong, everything is.")),
      worked("power for one day", [
        ["Must: 14 h on 250 mAh. 80% of it usable: 200 mAh", mine], ["So at most 200 ÷ 14 = 14.3 mA on average", sum], ["Microphone and listening: 1.5 mA, always", sheet], ["Network: 45 mA, but only when it's loud, 15% of the time: 6.75 mA", sum], ["Motor: 80 mA, 10 s an hour: 0.22 mA. Radio: 1.5 mA", sum], ["In all 10.0 mA. 30% in reserve. Good", sum]]),
      ask(plain("A block draws 45 mA for 20% of the time, and 1 mA for the rest. How many mA on average?", 9.8, "", "9 + 0.8 = <b>9.8</b>.")),
      card("Fault finding: it grows", `<p>In week 7 your drawing has 14 blocks. In week 3 it had 6.</p>`,
        choice("What's happened?", ["You understand it better", "“Could” has crept into “must”"], 1, "Go through all 14: which requirement does each one serve? No answer, no block.")),
      card("A review", `<p>Show it to someone before you order. Not “do you like it?”, but “<b>where will it fail?</b>” In the app's design reviews you can do that too: hints only, unless you ask for the answer.</p>`,
        choice("They find a serious mistake. How do you feel, and what is it?", ["Annoyed, and it's a gift", "Annoyed, and they're wrong"], 0, "On paper it costs an hour. On a board, two weeks.")),
      practice],
    gens: [
      () => { const on = M.pick([20, 45, 80, 120]), d = M.pick([5, 10, 20]), off = M.pick([0.5, 1, 2]); const a = on * d / 100 + off * (1 - d / 100); return plain(`${on} mA for ${d}% of the time, ${off} mA for the rest. How many mA on average?`, a, "", `${r3(on * d / 100)} + ${r3(off * (1 - d / 100))} = <b>${r3(a)}</b>.`); },
      () => { const t = M.pick([200, 500, 1000]), a = t * M.pick([0.3, 0.4]), b = t * M.pick([0.2, 0.35]); return plain(`${t} ms in all. Two blocks take ${r3(a)} and ${r3(b)}. How many percent are left in reserve?`, 100 * (t - a - b) / t, "", `${r3(t - a - b)} ÷ ${t} = <b>${r3(100 * (t - a - b) / t)}%</b>.`); },
      () => { const w = M.int(3, 5), v = 6 - w, a = M.int(2, 5), b = M.int(1, 5); return whole(`Weight ${w} for running time and ${v} for price. A part gets ${a} and ${b} points. What's its score?`, w * a + v * b, `${w * a} + ${v * b} = <b>${w * a + v * b}</b>.`); },
      () => { const r = M.pick([96, 128, 192]), k = M.pick([100, 160]), t = M.pick([20, 60]); return plain(`Your chip has ${r + 100} kB of memory. The sound buffer needs ${t} kB, the network ${k - 60} kB. How many kB are left?`, r + 100 - t - (k - 60), "", `${r + 100} − ${t} − ${k - 60} = <b>${r + 100 - t - k + 60}</b>.`); },
      () => oneOf([["Where do most faults live?", ["At the borders between blocks", "Inside the best tested one"], 0, "So write the borders down first."], ["What does each block need to deserve its place?", ["A requirement that it serves", "A nice datasheet"], 0, "Otherwise it goes."], ["What do you write down with each decision?", ["What you didn't take, and why", "Only the winner"], 0, "In week 12, you'll ask yourself just that."]])
    ] });

  // ---------- Stage 5 ----------
  G.add("ind", 5, {
    icon: "🔨", summary: "One block at a time, always with something that works by evening. Then prove it, and mean it.",
    formulas: [
      { f: "change one thing → test → write it down", says: "Slower today, faster this month.", ex: "" },
      { f: "passed if room ≥ doubt", says: "Worst reading, with the error of your instrument.", ex: "79.9 ± 1 g of at most 80: can't say" }],
    steps: [
      card("The thin thread first", `<p>Build something that goes <b>all the way through</b>, as early as you can: a noise, any noise, makes the motor buzz. Ugly, but whole. Then make one block after the other better, and it's never quite broken.</p>`,
        choice("Which plan is safer?", ["Finish each block, join them in week 12", "Join simple ones in week 4, then improve them"], 1, "The borders are the risk, so meet them early.")),
      card("The diary", `<p>Date, what I tried, what I expected, what I saw, what next. Five lines, each time. With photos of the wiring and with the version of the program.</p>`,
        choice("It worked on Tuesday. What saves you now?", ["A saved version with a note", "A good memory"], 0, "<code>git commit</code> each evening. You learned it in the coding track.")),
      card("Hunting a fault", `<p>Cut the system in half: is the fault before or after this point? With each cut, half of the suspects go. Write down your guess <b>before</b> you measure.</p>`,
        whole("16 suspects in a row. How many cuts in half do you need to find the one?", 4, "16, 8, 4, 2, 1: <b>4</b>. Trying them in turn: about 8.")),
      card("When you're stuck", `<ol><li>Explain it aloud, to a person or a rubber duck.</li><li>Go back to the last thing that worked.</li><li>Build the smallest version that still shows the fault.</li><li>Ask, with that version and what you've tried.</li></ol>`,
        choice("Two evenings on one fault, and no new ideas. What now?", ["A third evening of the same", "The smallest version that shows it, then ask"], 1, "Half of the time you'll find it while you're making it small.")),
      card("Test to break it", `<p>Now change sides. Cold, low battery, wrong order, a stranger, a full hall. Test it <b>as planned in stage 3</b>, and write down every try, also the bad ones.</p>`,
        choice("3 of 50 tries went wrong, “because of the wind”. Do you leave them out?", ["Yes, they're unfair", "No. Report 47 of 50, and the wind"], 1, "Your users have wind, too.")),
      worked("how sure is 46 out of 50?", [
        ["46 ÷ 50 = 92%", meas], ["Doubt: 2 × √(0.92 × 0.08 ÷ 50) = 7.7%", sum], ["So between about 84 and 100%. Wanted: at least 90", ""], ["Honest verdict: can't say yet", mine], ["With 184 of 200, also 92%: ± 3.8%. Still can't say!", sum], ["With 1,000: ± 1.7%. Passed. Or make it better, that's cheaper", sum]]),
      ask(choice("At least 30 m are wanted. Your worst is 31, and your tape is good to ± 2 m. What do you write?", ["Passed", "Can't say", "Failed"], 1, "It might be 29. Measure better, or walk further.")),
      card("Fault finding: works for you", `<p>With you it gets 48 of 50. With your friend, 22.</p>`,
        choice("What have you built?", ["Something that has learned you", "Something broken"], 0, "Report both numbers. Then teach it with ten voices, not with one.")),
      card("Your deliverable", `<p>Something that works on its own, and the printout with a verdict for each requirement. Including “failed” and “can't say”.</p>`,
        choice("5 of 8 passed, 2 failed, 1 can't say. Can that be a good project?", ["Yes, if you can say why", "No"], 0, "That's what the last stage is for.")),
      practice],
    gens: [
      () => { const k = M.int(3, 7); return whole(`${2 ** k} suspects in a row. How many cuts in half until one is left?`, k, `2^${k} = ${2 ** k}, so <b>${k}</b>.`); },
      () => { const n = M.pick([50, 100, 200]), p = M.pick([0.8, 0.9, 0.96]); const e = 200 * Math.sqrt(p * (1 - p) / n); return plain(`${Math.round(p * n)} of ${n} tries were right. How large is the doubt, 2 × √(p(1−p) ÷ n), in percent?`, e, "", `2 × √(${p} × ${r3(1 - p)} ÷ ${n}) = <b>± ${r3(e)}%</b>.`); },
      () => { const lim = M.pick([50, 80, 100]), d = M.pick([-4, -1, 1, 4]), u = 2; return choice(`At most ${lim} g are allowed. The worst weighs ${lim - d} g, ± ${u} g. What's the verdict?`, ["Passed", "Can't say", "Failed"], d >= u ? 0 : d < -u ? 2 : 1, d >= u ? `Room of ${d} g, more than the doubt.` : d < -u ? "Over the limit, even with the doubt." : "The doubt is larger than the room. Use a better scale."); },
      () => { const n = M.pick([20, 25, 50]), f = M.int(1, 6); return plain(`${f} of ${n} tries failed. How many percent were right?`, 100 * (n - f) / n, "", `${n - f} ÷ ${n} = <b>${r3(100 * (n - f) / n)}%</b>.`); },
      () => oneOf([["What do you write down before you measure?", ["What you expect", "Nothing"], 0, "Only then can a reading surprise you."], ["Two things changed, and now it works. What do you know?", ["Too little: which one was it?", "It's repaired"], 0, "Take one back, and see."], ["Which reading decides a requirement?", ["The worst one", "The mean"], 0, "Whoever gets the bad one doesn't care about the mean."]])
    ] });

  // ---------- Stage 6 ----------
  G.add("ind", 6, {
    icon: "🎓", summary: "Tell it so that others can check it, build on it, and remember it. Then you're done. Really.",
    formulas: [
      { f: "question → method → result → doubt → what next", says: "The order of the report.", ex: "" },
      { f: "each picture says one thing", says: "And its title says which.", ex: "" }],
    steps: [
      card("Write the pictures first", `<p>Make the five or six pictures and tables that tell the story. Then write round them. A reader who sees <b>only</b> the pictures and their titles should get the point.</p>`,
        choice("Which title is better?", ["“Figure 3: Results”", "“Figure 3: Above 80 dB, it misses every fourth call”"], 1, "Say what there is to see.")),
      card("The order", `${table([["Part", "Pages", "Answers"], ["Summary", "½", "everything, in short"], ["Question and background", "2", "why, and what's known"], ["Design", "3", "how, and why like that"], ["Tests", "3", "does it work? how sure?"], ["What it means", "1½", "limits, what next"], ["Sources, files", "", "check it yourself"]])}<p>Write the summary <b>last</b>, though it comes first.</p>`,
        choice("Someone reads only the summary. Should the result be in it?", ["Yes, with the number", "No, keep them curious"], 0, "It's a report, not a thriller.")),
      card("Say what failed", `<p>A chapter on limits makes the rest believable: what doesn't work, how you know, what you think is the reason, and how you'd find out.</p>`,
        choice("Your 22 of 50 with other voices. Where does it go?", ["Into the tests, and into the summary", "Into a footnote"], 0, "It's the most important thing for anyone who wants to go on from here.")),
      card("The others' share", `<p>Name every library, picture, drawing and idea that you took, and where an AI helped. Choose a <b>licence</b> for your files, or nobody may use them: MIT for code, CERN-OHL for hardware, CC BY for text, for example.</p>`,
        choice("You put your files online without any licence. What may others do?", ["Whatever they like", "Strictly speaking, nearly nothing"], 1, "All rights stay with you unless you say otherwise.")),
      card("Show it", `<p>Ten minutes: problem, thing, proof, what I learned. And a film of two minutes that works <b>without sound</b>. Practise it aloud, three times, once in front of somebody.</p>`,
        plain("You speak about 130 words a minute. How many words are 8 minutes?", 1040, "", "130 × 8 = <b>1,040</b>. About two pages. Most first drafts have four.")),
      worked("a summary in six lines", [
        ["In loud halls, people miss it when they're called", ""], ["Question: can a £14 band recognise a name at 85 dB, 9 times of 10?", ""], ["Built: a band with a small network that runs on the wrist, without a phone", ""], ["Found: 46 of 50 for its owner, 22 of 50 for a stranger", meas], ["It runs 17 hours (wanted: 14), and buzzes wrongly 3 times an hour (wanted: 2)", meas], ["So: it works for one person. Next: ten voices to learn from", ""]]),
      ask(choice("“Why didn't you just use a phone?” What's behind that question?", ["They want to know how you decided", "They don't like it"], 0, "Open your diary at the page with the decision. That's what it's for.")),
      card("Fault finding: too long", `<p>Your report has 38 pages. Ten were planned.</p>`,
        choice("What goes first?", ["Whatever doesn't help to answer the question", "The doubts and limits"], 0, "All the detours are in the diary already. Put the rest in an appendix.")),
      card("Look back", `<p>Lay your first build from this course beside this one. Which questions can you answer today that you couldn't even have asked then?</p><p>Then write your last page: what you'd do differently, and <b>what's next</b>. Version 2? Something to sell? Help somebody else with their first LED?</p>`,
        choice("What did these four years mostly give you?", ["Facts about parts", "A way to find out what you don't know yet"], 1, "The parts will change. That won't. Well done.")),
      practice],
    gens: [
      () => { const w = M.pick([110, 130, 150]), m = M.pick([2, 5, 8, 10]); return whole(`You speak ${w} words a minute. How many words are ${m} minutes?`, w * m, `${w} × ${m} = <b>${w * m}</b>.`); },
      () => { const s = M.pick([60, 90, 120]), c = M.pick([4, 5, 6]); return whole(`A film of ${s} seconds, with a new picture every ${c} seconds. How many pictures?`, s / c, `${s} ÷ ${c} = <b>${s / c}</b>.`, { tol: 0.02 }); },
      () => { const a = M.int(12, 40), b = a + M.pick([2, 4, 8]); return plain(`At first ${a} of 50 were right, then ${b}. How many percentage points better is that?`, (b - a) * 2, "", `${b * 2} − ${a * 2} = <b>${(b - a) * 2}</b>. ${b - a < 8 ? "With 50 tries, that can still be luck." : "That's a real step, though 50 tries leave some doubt."}`); },
      () => oneOf([["What do you write last?", ["The summary", "The pictures"], 0, "Only then do you know what to sum up."], ["An axis of your graph starts at 80%, not at 0. Is that fair?", ["Yes, if you say so clearly", "Always"], 0, "Otherwise small steps look like cliffs."], ["Your demo needs the internet. What do you bring?", ["A film, and a version that runs without it", "Hope"], 0, "The Wi-Fi at a fair is always full."]]),
      () => oneOf([["Someone wants to build it as well. What do they need most?", ["Files, parts list and what went wrong", "Your slides"], 0, "The last one saves them the most time."], ["“It would be interesting to …” What's missing there?", ["How, and what you'd expect", "Nothing"], 0, "Make it a next step that someone can take."], ["What's a result without its doubt?", ["Half a result", "Clearer"], 0, "You've come full circle: that was unit 2 of your statistics."]])
    ] });
})();
