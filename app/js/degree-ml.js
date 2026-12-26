// Degree, Year 3: Machine Learning (five units). Step format: see maths-data.js.
(function () {
  const { M, G, r3, eng, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table } = EB.DEGREE.kit;

  // ---------- Unit 1 ----------
  G.add("mlr", 1, {
    icon: "🏷️", summary: "Before any clever maths: what's the question, what's the data, and how will you know that you aren't fooling yourself?",
    formulas: [
      { f: "accuracy = right ÷ all", says: "Useless if one class is rare.", ex: "" },
      { f: "precision = true alarms ÷ all alarms", says: "How often is an alarm right?", ex: "8 of 10: 80%" },
      { f: "recall = true alarms ÷ all real events", says: "How many events did it catch?", ex: "8 of 16: 50%" }],
    steps: [
      card("Rules from examples", `<p>Normally <b>you</b> write the rule: “if the light is below 300, lamp on.” But what's the rule for “that was a wave of the hand”?</p><p>In machine learning you collect <b>examples with labels</b>, and the program finds a rule that fits them. It pays off when you know it when you see it, but can't write it down.</p>`,
        choice("Which job is one for machine learning?", ["Switch a fan on above 30 °C", "Tell a cough from a laugh", "Blink an LED"], 1, "For the other two you know the rule. Then write it: it's shorter, and you can prove it.")),
      card("What's the question?", `<p>Three kinds:</p><ul><li><b>Classification:</b> which of these? (wave, punch, twist)</li><li><b>Regression:</b> how much? (how many grams)</li><li><b>Clustering:</b> which ones belong together? Nobody has labelled them.</li></ul>`,
        choice("“How many minutes until the battery is empty?” What kind is that?", ["Classification", "Regression", "Clustering"], 1, "The answer is a number.")),
      card("Features", `<p>One second of motion is 150 numbers. With only 300 examples, no model can see through that. But you know that a wave goes <b>to and fro</b>. So you hand over the mean, the spread and the number of crossings.</p><p>Good features are often worth more than a better model.</p>`,
        whole("50 readings a second, 3 axes. You use 3 features for each axis. How many numbers are left from one second?", 9, "3 × 3 = <b>9</b> in place of 150.")),
      card("Never test on what it knows", `<p>Keep some examples back, and look at them only at the end. But that's not enough. If the same <b>person</b> is in both piles, the model may just recognise the person.</p><p>So split by whatever will be <b>new</b> later: new people, new days, new devices.</p>`,
        choice("You record gestures on Monday and Tuesday. In use, it'll be another day. How do you split?", ["Shuffle everything", "Learn from Monday, test on Tuesday"], 1, "Then the test resembles the real thing.")),
      worked("an alarm that's 99% right", [
        ["A fall detector watches 1,000 movements. 10 are real falls", mine], ["It never gives an alarm. Accuracy: 990 ÷ 1,000 = <b>99%</b>", sum], ["Recall: 0 of 10. It's worthless", sum], ["Another one gives 24 alarms, 8 of them right", meas], ["Precision 8 ÷ 24 = 33%, recall 8 ÷ 10 = 80%", sum], ["Which is better depends on the price: a false alarm costs a phone call, a missed fall may cost a life", ""]]),
      ask(plain("30 alarms, 24 of them right. There were 40 real events. What's the recall, in %?", 60, "%", "24 ÷ 40 = <b>60%</b>. The precision is 80%.")),
      card("Fault finding: too good to be true", `<p>Your detector for “the door is open” reaches 100% at once. In use, it fails. All “open” recordings were made in the morning, and all “closed” ones in the evening.</p>`,
        choice("What did it learn?", ["Doors", "Daylight"], 1, "Mix the conditions when you record. And be suspicious of 100%.")),
      lab("deg-k1", "collect gestures, and don't fool yourself", `<p>See 92% turn into 84% with an honest split. Then record and label gestures of your own.</p>`),
      reading("p", "With both parts written: how many % are right for new people?", "%", 83, 86),
      compare("p", "right for new people", 84, "%", "Shuffled, it was 92%. The difference is the flattery."),
      practice],
    gens: [
      () => { const t = M.int(4, 20), f = M.int(1, 12); return plain(`${t + f} alarms, ${t} of them right. What's the precision, in %?`, 100 * t / (t + f), "%", `${t} ÷ ${t + f} = <b>${r3(100 * t / (t + f))}%</b>.`); },
      () => { const t = M.int(4, 20), n = t + M.int(1, 15); return plain(`There were ${n} real events, and it caught ${t}. What's the recall, in %?`, 100 * t / n, "%", `${t} ÷ ${n} = <b>${r3(100 * t / n)}%</b>.`); },
      () => { const n = M.pick([500, 1000, 5000]), k = M.pick([5, 10, 20, 50]); return plain(`${n} recordings, and ${k} of them are the rare event. A program always says “nothing”. What's its accuracy, in %?`, 100 * (n - k) / n, "%", `${n - k} ÷ ${n} = <b>${r3(100 * (n - k) / n)}%</b>, and it's worthless.`); },
      () => { const r = M.pick([25, 50, 100]), s = M.pick([1, 2]), a = M.pick([3, 6]); return whole(`${r} readings a second, ${a} channels, ${s} s for each example. How many raw numbers?`, r * s * a, `${r} × ${a} × ${s} = <b>${r * s * a}</b>.`); },
      () => oneOf([["You'll sell it to strangers. How do you split the data?", ["By person", "At random"], 0, "Strangers are new people."], ["“Is this picture a cat or a dog?”", ["Classification", "Regression"], 0, "One of a list."], ["A smoke alarm. Which matters more?", ["Recall", "Precision"], 0, "Missing a fire is worse than burnt toast."], ["A spam filter. Which matters more?", ["Recall", "Precision"], 1, "A lost real letter is worse than one more advert."], ["You know the exact rule. What do you use?", ["The rule", "Machine learning"], 0, "It's shorter, faster and provable."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("mlr", 2, {
    icon: "🎢", summary: "A model with too many knobs learns the noise by heart. You'll learn to see it, tame it, and choose well without cheating.",
    formulas: [
      { f: "error = bias² + variance + noise", says: "Too stiff, too jumpy, and what nobody can remove.", ex: "" },
      { f: "ridge: error + λ × (sum of the weights²)", says: "Makes large weights expensive.", ex: "" },
      { f: "k-fold: each part is the test once", says: "Average the k results.", ex: "15 points, k = 5: 3 at a time" }],
    steps: [
      card("Two ways to be wrong", `<p>A straight line through a wave is <b>too stiff</b>: wrong everywhere, however much data you have. That's underfitting.</p><p>A curve with 15 knobs through 15 points is <b>too jumpy</b>: perfect on those points, wild in between. That's overfitting.</p>`,
        choice("Error when learning: 2%. Error on new data: 35%. What is it?", ["Underfitting", "Overfitting"], 1, "It knows the examples by heart.")),
      card("How to see it", `<p>Draw both errors against the number of knobs. The one for <b>learned</b> data only falls. The one for <b>new</b> data falls, turns, and rises again. The bottom of that valley is what you want.</p>`,
        choice("Both errors are high, and nearly equal. What helps?", ["More data", "A richer model or better features"], 1, "It's too stiff. More data won't make a line bend.")),
      card("A price on large weights", `<p>A jumpy curve needs huge weights that nearly cancel. So add a price: <b>λ × the sum of all squared weights</b>. Now the model bends only if it's worth it.</p><p>λ = 0 is wild. A huge λ is a flat line. The truth lies in between.</p>`,
        plain("The weights are 3, −4 and 2, and λ = 0.1. How large is the penalty?", 2.9, "", "0.1 × (9 + 16 + 4) = <b>2.9</b>.")),
      card("Choosing without cheating", `<p>Which λ? If you try ten and take the one with the best <b>test</b> result, the test has become part of the learning.</p><p>So cut the learning data into 5 parts. Learn on 4 and check on the fifth, five times over. Take the best mean. Touch the test data <b>once</b>, at the end.</p>`,
        whole("200 examples and 5 parts. How many does each round learn from?", 160, "4 of 5 parts: <b>160</b>.")),
      worked("reading a table", [
        ["Degree 1: 0.36 learned, 0.69 new", meas], ["Degree 3: 0.25 learned, <b>0.43</b> new", meas], ["Degree 12: 0.14 learned, 308 new, weights over 1,000", meas], ["Degree 12 with λ = 0.01: 0.25 learned, <b>0.39</b> new", meas], ["Degree 12 with 1,000 points in place of 15: 0.245 new", meas], ["The noise itself is 0.25. Nobody gets below that", mine]]),
      card("Is it worth more data?", `<p>If the errors for learned and new data lie <b>far apart</b>, more data help. If they're <b>close</b> and both high, they don't. Look before you spend a week collecting.</p>`,
        choice("Learned 24%, new 26%, and you need 10%. You could record twice as much. Worth it?", ["Yes", "No, change the model or the features"], 1, "It has already learned what it can from this kind of data.")),
      ask(plain("5 parts give errors of 0.30, 0.34, 0.28, 0.36 and 0.32. What does cross-validation report?", 0.32, "", "The mean: <b>0.32</b>.")),
      card("Fault finding: the winning streak", `<p>A friend tried 200 models on the same test data and proudly shows the best: 91%. On fresh data it has 78%.</p>`,
        choice("What happened?", ["Bad luck", "With 200 tries, one of them fits the test by chance"], 1, "The test data were used up. It happens in real research too.")),
      lab("deg-k2", "break a model on purpose", `<p>Turn up the knobs until it explodes, tame it with a penalty, and let it choose for itself.</p>`),
      reading("e", "Degree 12 with a penalty of 0.01: the error on new data?", "", 0.37, 0.41),
      compare("e", "degree 12, penalty 0.01", 0.389, "", "Without the penalty it was 308."),
      practice],
    gens: [
      () => { const w = [M.int(1, 6), -M.int(1, 6), M.int(1, 6)], l = M.pick([0.01, 0.1, 0.5]); const s = w.reduce((a, b) => a + b * b, 0); return plain(`The weights are ${w.join(", ")}, and λ = ${l}. How large is the ridge penalty?`, l * s, "", `${l} × ${s} = <b>${r3(l * s)}</b>.`); },
      () => { const n = M.pick([100, 200, 400, 1000]), k = M.pick([4, 5, 10]); return whole(`${n} examples, cut into ${k} parts for cross-validation. How many does each round learn from?`, n - n / k, `${n} − ${n / k} = <b>${n - n / k}</b>.`); },
      () => { const d = M.pick([3, 5, 9, 12]); return whole(`A polynomial of degree ${d}. How many knobs (weights) does it have?`, d + 1, `One for each power, and the constant: <b>${d + 1}</b>.`); },
      () => { const a = M.int(1, 5), over = M.pick([true, false]), b = over ? a + M.int(15, 30) : a + M.int(20, 30), tr = over ? a : b - M.int(1, 2); return { kind: "choice", q: `Error when learning: ${tr}%. Error on new data: ${b}%. What do you try first?`, options: ["More data, or a stronger penalty", "A richer model, or better features"], answer: over ? 0 : 1, why: over ? "Far apart: it overfits." : "Close together and both high: it underfits." }; },
      () => oneOf([["How often may you look at the test data?", ["Once, at the end", "After each change"], 0, "Otherwise they become learning data."], ["λ is far too large. What do you see?", ["Both errors are high", "Only the new one is high"], 0, "The model is too stiff."], ["What does noise in the data mean for the best model?", ["It can't get better than the noise", "It averages it away completely"], 0, "Each new point carries its own noise."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("mlr", 3, {
    icon: "🕸️", summary: "Many small cells that add up and bend. Send the error backwards through them, and they learn any shape.",
    formulas: [
      { f: "cell: a = tanh(w₁x₁ + w₂x₂ + b)", says: "A weighted sum, then bent.", ex: "" },
      { f: "w ← w − rate × ∂loss/∂w", says: "One step downhill.", ex: "" },
      { f: "weights of a layer = (inputs + 1) × cells", says: "The 1 is the bias.", ex: "2 → 8 → 1: 24 + 9 = 33" }],
    steps: [
      card("One cell", `<p>A cell takes its inputs, multiplies each by a weight, adds a bias, and bends the sum with a curve such as tanh. That's all.</p><p>One cell draws one soft, straight edge: on this side about +1, on that side about −1.</p>`,
        plain("Inputs 0.5 and −1, weights 2 and 1, bias 0.25. What's the sum before the bend?", 0.25, "", "1 − 1 + 0.25 = <b>0.25</b>.")),
      card("Why it has to bend", `<p>Put many cells side by side, and a second layer that adds them up. Without the bend, sums of sums would still be just a sum: one straight edge, however many cells. With it, eight soft edges can make a ring.</p>`,
        choice("100 layers without any bend. What can they learn?", ["Anything", "Only what a single layer can"], 1, "A × B × C is just another matrix.")),
      card("Downhill", `<p>The <b>loss</b> says how wrong the network is. Each weight changes it a little: that's its <b>slope</b>. Take a small step against all slopes at once. Then again.</p><p>If the step (the learning rate) is too large, it jumps over the valley. If it's too small, it never arrives.</p>`,
        plain("A weight is 0.80, its slope is 0.5, and the rate is 0.3. What's the new weight?", 0.65, "", "0.80 − 0.3 × 0.5 = <b>0.65</b>.")),
      card("Blame, passed backwards", `<p>The output was too high by d. Each weight in the last layer gets the blame d × its input. Each hidden cell gets d × the weight that leads to it × how steeply it bends there, and passes it on.</p><p>That's the chain rule from your maths course. Its name here is <b>backpropagation</b>.</p>`,
        plain("d = 0.4, and the cell has a = 0.5. What's the slope of the weight between them?", 0.2, "", "0.4 × 0.5 = <b>0.2</b>.")),
      worked("one step in a tiny network", [
        ["One cell: a = tanh(w x) with w = 0.5, x = 1: a = 0.462", sum], ["Output o = v a with v = 1: 0.462. It should be 1", sum], ["d = 0.462 − 1 = −0.538", sum], ["Slope of v: d × a = −0.249", sum], ["Slope of w: d × v × (1 − a²) × x = −0.538 × 0.787 = −0.423", sum], ["With a rate of 0.5: v = 1.124, w = 0.712. New output: <b>0.69</b>. Better", sum]]),
      card("Small enough for a chip", `<p>A network of 33 weights as 32-bit numbers takes 132 bytes. In 8 bits it takes 33, and the result hardly changes. Large ones shrink the same way. That's how a voice model fits into your badge.</p>`,
        calc("A network has 20,000 weights, stored in 8 bits. How many bytes?", 20000, "", "One byte each: <b>20,000</b>. With 32 bits it would be 80,000.")),
      ask(whole("10 inputs, 16 cells, 3 outputs, each layer with a bias. How many weights?", 227, "11 × 16 + 17 × 3 = 176 + 51 = <b>227</b>.")),
      card("Fault finding: it learns nothing", `<p>The loss stays at 0.69 for 100 rounds. For yes-or-no answers, 0.69 is what you get by always saying “50%”.</p>`,
        choice("What do you check first?", ["More layers", "The slopes, with tiny steps"], 1, "Most often there's a slip in your backward pass. The gradient check finds it in a second.")),
      lab("deg-k3", "a network from nothing", `<p>Write the seven lines that pass the blame back. Check them, and watch a ring appear.</p>`),
      reading("n", "After 150 rounds: how many % of the new points are right?", "%", 84, 88),
      compare("n", "right on new points", 86, "%", "87% on the learned ones. So it hasn't learned them by heart."),
      practice],
    gens: [
      () => { const i = M.pick([2, 3, 9, 10, 45]), h = M.pick([4, 8, 16, 32]), o = M.pick([1, 3, 4]); return whole(`${i} inputs, ${h} cells, ${o} output${o > 1 ? "s" : ""}, each layer with a bias. How many weights?`, (i + 1) * h + (h + 1) * o, `${i + 1} × ${h} + ${h + 1} × ${o} = <b>${(i + 1) * h + (h + 1) * o}</b>.`); },
      () => { const w = M.pick([1.2, 1.5, 2]), s = M.pick([0.5, -0.4, 1]), r = M.pick([0.1, 0.3, 0.5]); return plain(`A weight is ${w}, its slope is ${s}, and the learning rate is ${r}. What's the new weight?`, w - r * s, "", `${w} − ${r} × ${s < 0 ? `(${s})` : s} = <b>${r3(w - r * s)}</b>.`); },
      () => { const x = M.pick([1, 2, 3]), y = M.pick([1, 2]), a = M.pick([2, 3]), b = M.pick([0.5, 1]); return plain(`Inputs ${x} and ${y}, weights ${a} and ${b}, bias −1. What's the sum before the bend?`, x * a + y * b - 1, "", `${x * a} + ${y * b} − 1 = <b>${r3(x * a + y * b - 1)}</b>.`); },
      () => { const n = M.pick([5000, 20000, 60000]), b = M.pick([4, 8, 16, 32]); return whole(`${n} weights with ${b} bits each. How many bytes?`, n * b / 8, `${n} × ${b} ÷ 8 = <b>${n * b / 8}</b>.`); },
      () => { const a = M.pick([0.2, 0.5, 0.8, 0.9]); return plain(`A tanh cell gives ${a}. How steep is it there (1 − a²)?`, 1 - a * a, "", `1 − ${r3(a * a)} = <b>${r3(1 - a * a)}</b>. ${a > 0.7 ? "Flat: little blame gets through." : ""}`); },
      () => oneOf([["The loss jumps up and down wildly. What do you change?", ["A smaller learning rate", "More layers"], 0, "It jumps over the valley."], ["Why do deep networks with tanh learn slowly?", ["The slopes multiply and get tiny on the way back", "They have too few weights"], 0, "That's why modern ones use ReLU."], ["What do you need to store on the chip?", ["The weights", "The learning data"], 0, "The learning happened elsewhere."]])
    ] });

  // ---------- Unit 4 ----------
  G.add("mlr", 4, {
    icon: "📏", summary: "Many lines separate two groups. Take the one with the most room on both sides.",
    formulas: [
      { f: "score = w · x + b", says: "Its sign is the answer, and its size says how sure.", ex: "" },
      { f: "half the gap = 1 ÷ |w|", says: "Small weights make a wide gap.", ex: "|w| = 2.6: 0.38" },
      { f: "loss = max(0, 1 − y × score)", says: "Hinge: only points inside the gap or on the wrong side count.", ex: "y = 1, score 0.4: 0.6" }],
    steps: [
      card("Which line?", `<p>If two clouds of points lie apart, a thousand lines fit between them. One that nearly touches a cloud will fail with the next point.</p><p>So take the line with the <b>widest gap</b> to both sides. This is a support vector machine, SVM.</p>`,
        choice("Why is the widest gap a good choice?", ["It leaves the most room for new points that lie a little differently", "It's the fastest to work out"], 0, "Noise in new data hurts it the least.")),
      card("A score with a sign", `<p>The line is written as <b>w₁x₁ + w₂x₂ + b = 0</b>. Put a point in, and you get a score. Above 0: one side. Below: the other. At ±1 the gap ends.</p>`,
        plain("w = (−2, 1), b = −1. A point has x = (−3, 0.5). What's the score?", 5.5, "", "6 + 0.5 − 1 = <b>5.5</b>. Clearly on the plus side.")),
      card("Only the edge counts", `<p>Points far behind the line don't matter. Only those that <b>touch</b> the gap hold it up. They're the support vectors. Throw all the others away, and the line stays the same.</p>`,
        choice("You add 1,000 more points far behind the line. What happens to it?", ["It moves", "Nothing"], 1, "They have no loss, so they don't push.")),
      card("When they overlap", `<p>Real clouds mix a little. So allow mistakes, but at a price <b>C</b>. A large C fights for each point and makes the gap narrow. A small C takes it easy.</p>`,
        choice("One “clap” in your data was really a dropped pencil. Which C copes better?", ["A large one", "A small one"], 1, "It accepts that one point is wrong.")),
      worked("the hinge", [
        ["A clap (y = +1) with a score of 2.3: max(0, 1 − 2.3) = <b>0</b>. No push", sum], ["A clap with a score of 0.4: <b>0.6</b>. It lies inside the gap and pushes a little", sum], ["A clap with a score of −1: <b>2</b>. It lies on the wrong side and pushes hard", sum], ["Each push adds rate × y × x to w", ""], ["And w shrinks a little each time, which keeps the gap wide", ""]]),
      card("Bending without bending", `<p>No straight line can cut out a ring. But add x₁² + x₂² as a <b>third</b> feature: now the ring lies at one height, and a flat cut separates it.</p><p>An SVM can do this without ever working out the new features. It only needs a number for how alike two points are. That's the <b>kernel trick</b>.</p>`,
        choice("Points inside a circle against points outside. Which extra feature makes it easy?", ["x₁ × x₂", "x₁² + x₂²"], 1, "It's the squared distance from the middle.")),
      ask(plain("w = (3, 4). How wide is half the gap?", 0.2, "", "1 ÷ √(9 + 16) = <b>0.2</b>.")),
      card("Fault finding: one feature wins everything", `<p>You use “seconds” (0 to 1) and “loudness” (0 to 1,000) as features. The SVM looks only at the loudness.</p>`,
        choice("Why?", ["Its numbers are larger, so they cost less weight", "Loudness is more important"], 0, "Bring all features to the same size first: take away the mean and divide by the spread.")),
      lab("deg-k4", "clap on, whistle off", `<p>Write two features and the learning rule in Python, then carry three numbers over to an Uno.</p>`),
      reading("g", "With C = 1: how wide is half the gap?", "", 0.36, 0.41),
      compare("g", "half the gap", 0.384, "", "1 ÷ √(2.39² + 1.02²)."),
      practice],
    gens: [
      () => { const w = [M.int(1, 4), M.int(1, 4)], x = [M.int(2, 6), M.int(1, 5)], b = -M.int(0, 2); return plain(`w = (${w.join(", ")}), b = ${b}. What's the score of the point (${x.join(", ")})?`, w[0] * x[0] + w[1] * x[1] + b, "", `${w[0] * x[0]} + ${w[1] * x[1]} ${b ? `− ${-b}` : ""} = <b>${w[0] * x[0] + w[1] * x[1] + b}</b>.`); },
      () => { const s = M.pick([-1.5, -0.5, 0.2, 0.5, 0.8]); return plain(`A point of the plus class has a score of ${s}. How large is its hinge loss?`, 1 - s, "", `1 ${s < 0 ? "+" : "−"} ${Math.abs(s)} = <b>${r3(1 - s)}</b>.`); },
      () => { const [a, b, c] = M.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [1, 1, Math.SQRT2], [0, 2, 2]]); return plain(`w = (${a}, ${b}). How wide is half the gap?`, 1 / c, "", `1 ÷ ${r3(c)} = <b>${r3(1 / c)}</b>.`); },
      () => { const m = M.pick([200, 500, 512]), s = M.pick([50, 100]), k = M.pick([1, 2, 3]); return plain(`A feature has a mean of ${m} and a spread of ${s}. A reading of ${m + k * s} becomes how much after scaling?`, k, "", `(${m + k * s} − ${m}) ÷ ${s} = <b>${k}</b>.`); },
      () => oneOf([["What are support vectors?", ["The points that touch the gap or lie inside it", "All points of the plus class"], 0, "They alone hold the line up."], ["C is very large. What happens?", ["A narrow gap that fights for each point", "A wide gap"], 0, "Mistakes are expensive."], ["The score is 0.1. What should a careful device say?", ["Yes", "Not sure"], 1, "It lies well inside the gap."], ["What must you do with a new reading before you use the line?", ["Scale it with the numbers from learning", "Scale it with its own mean"], 0, "Otherwise it's a different world."]])
    ] });

  // ---------- Unit 5 ----------
  G.add("mlr", 5, {
    icon: "👋", summary: "Ask the nearest memories to vote. Squeeze 45 numbers into 3. And find groups that nobody has named.",
    formulas: [
      { f: "distance² = Σ (a − b)²", says: "How different two examples are.", ex: "" },
      { f: "kNN: the k nearest vote", says: "Odd k avoids a draw between two classes.", ex: "k = 3" },
      { f: "PCA: the directions with the largest spread", says: "The rest is mostly noise.", ex: "3 of 45 keep 63%" },
      { f: "k-means: assign, move the middle, repeat", says: "Until nothing changes.", ex: "" }],
    steps: [
      card("The laziest model", `<p><b>k nearest neighbours</b> learns nothing. It stores all examples. For a new one, it looks for the k most similar, and they vote.</p><p>Its charm: a new example counts <b>at once</b>. So a device can learn while you wear it.</p>`,
        choice("What's the price?", ["Each answer means comparing with all examples", "It needs a graphics card"], 0, "With 30 examples of 45 bytes, a small chip does that in microseconds.")),
      card("How many neighbours?", `<p>With k = 1, one bad example fools it. With k = all, the largest class always wins. Something like 3 or 5 is usual. Choose it by cross-validation.</p>`,
        choice("The 5 nearest are: circle, stab, circle, circle, shake. What's the answer?", ["circle", "stab"], 0, "3 of 5.")),
      card("Say “I don't know”", `<p>Neighbours always vote, even if they're miles away. So also check the <b>distance</b>. If the nearest is far off, or if the votes disagree, answer: “I don't know that one.”</p>`,
        choice("Your gesture glove controls a drone. Which mistake is worse?", ["It ignores a gesture", "It takes scratching your ear for “land”"], 1, "So make it strict.")),
      card("Squeeze it", `<p>45 numbers for one gesture, but they move together. PCA looks for the <b>direction</b> in which your examples spread the most, then the next at a right angle, and so on.</p><p>Keep the first few. You save memory, lose noise, and can draw the examples on paper.</p>`,
        plain("The spreads along the directions are 6, 3, 1, 0.5 and 0.5 (as variances). How much do the first two keep, in %?", 81.8, "%", "9 ÷ 11 = <b>82%</b>.")),
      worked("one round of k-means", [
        ["Points on a line: 1, 2, 3, 10, 11", mine], ["Two middles, guessed: 1 and 3", mine], ["Nearest to 1: {1, 2}. Nearest to 3: {3, 10, 11}. (2 is a draw)", sum], ["New middles: 1.5 and 8", sum], ["Now {1, 2, 3} and {10, 11}. New middles: <b>2 and 10.5</b>", sum], ["Nothing changes any more. Done", ""]]),
      ask(plain("A group holds 4, 5 and 9. Where does its middle move to?", 6, "", "18 ÷ 3 = <b>6</b>.")),
      card("Groups without names", `<p>k-means finds groups, but <b>you</b> must say how many, and it doesn't know what they mean. It also assumes round groups of similar size. In your lab it splits one gesture into two and mixes it with another.</p>`,
        choice("You log a week of motion from your wrist, without labels. What's k-means good for?", ["To see which kinds of movement occur, before you label any", "To count your steps"], 0, "It's a way to look at data. The naming is up to you.")),
      card("Fault finding: it got worse overnight", `<p>Your glove learned five gestures yesterday and worked. Today it's poor. You put the sensor on the other way round.</p>`,
        choice("What's the best cure?", ["Teach it again, five times each. That takes a minute", "Collect 10,000 recordings"], 0, "That's the beauty of neighbours. Or mark on the glove which way is up.")),
      lab("deg-k5", "it learns while you watch", `<p>Write the vote, the directions and the groups. Then teach a XIAO three gestures in a minute.</p>`),
      reading("d", "How many % of the differences do two directions keep?", "%", 47, 51),
      compare("d", "kept by two directions", 49, "%", "And yet 98% are right. The other half was mostly noise."),
      practice],
    gens: [
      () => { const a = [M.int(1, 9), M.int(1, 9)], d = M.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]); return plain(`How far is (${a.join(", ")}) from (${a[0] + d[0]}, ${a[1] + d[1]})?`, d[2], "", `√(${d[0]}² + ${d[1]}²) = <b>${d[2]}</b>.`); },
      () => { const v = [M.int(5, 9), M.int(2, 4), 1, 1]; const t = v.reduce((a, b) => a + b); return plain(`PCA finds variances of ${v.join(", ")}. How much does the first direction keep, in %?`, 100 * v[0] / t, "%", `${v[0]} ÷ ${t} = <b>${r3(100 * v[0] / t)}%</b>.`); },
      () => { const p = [M.int(1, 9), M.int(1, 9), M.int(1, 9), M.int(1, 9)]; const m = p.reduce((a, b) => a + b) / 4; return plain(`A k-means group holds ${p.join(", ")}. Where does its middle move to?`, m, "", `The mean: <b>${r3(m)}</b>.`); },
      () => { const n = M.pick([30, 100, 500]), d = M.pick([9, 45, 90]); return whole(`${n} examples with ${d} numbers of one byte. How many bytes does kNN store?`, n * d, `${n} × ${d} = <b>${n * d}</b>.`); },
      () => oneOf([["Which one can take in a new example at once?", ["Nearest neighbours", "A neural network"], 0, "A network has to be trained again."], ["k = 1, and one of your examples has the wrong label. What happens?", ["Everything near it goes wrong", "Nothing"], 0, "With k = 3, its neighbours outvote it."], ["What must you tell k-means beforehand?", ["The names of the groups", "The number of groups"], 1, "It finds the rest."], ["Why scale the features before kNN?", ["Otherwise the one with the largest numbers decides the distance", "To save memory"], 0, "It's the same trap as with the SVM."]])
    ] });
})();
