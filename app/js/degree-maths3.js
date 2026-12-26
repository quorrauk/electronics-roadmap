// Degree, Year 2: Mathematics for Engineers (four units). Step format: see maths-data.js.
(function () {
  const { M, G, r3, sum, meas, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table } = EB.DEGREE.kit;

  // ---------- Unit 1 ----------
  G.add("mfe", 1, {
    icon: "🎲", summary: "Noise, faults and lost messages follow rules. Learn them, and chance becomes something you can calculate.",
    formulas: [
      { f: "P(A and B) = P(A) × P(B), if they don't affect each other", says: "Both happen. Multiply.", ex: "Two links that each work 90% of the time: 0.81" },
      { f: "P(at least one) = 1 − P(none)", says: "Work out the opposite, then take it from 1.", ex: "Three tries at 20% loss: 1 − 0.2³ = 0.992" },
      { f: "mean = Σ x × P(x) · variance = Σ (x − mean)² × P(x)", says: "The centre, and how widely it spreads.", ex: "A dice: 3.5 and 2.92" },
      { f: "P(A given B) = P(B given A) × P(A) ÷ P(B)", says: "Bayes' rule: turn a test result round.", ex: "A good test for a rare fault still gives mostly false alarms" }],
    steps: [
      card("Chance as a number", `<p>A probability runs from 0 (never) to 1 (always). You can find it by <b>counting</b> equally likely cases, or by <b>measuring</b> how often something happens in many tries.</p><p>All the possible outcomes together add up to 1. So “doesn't happen” is 1 minus “happens”. That simple step saves a lot of work.</p>`,
        plain("A radio message is lost 8% of the time. What's the chance that it arrives?", 0.92, "", "1 − 0.08 = <b>0.92</b>.")),
      card("And, or, at least one", `<p>If two things don't affect each other, the chance of <b>both</b> is the product. For <b>at least one</b>, find the chance of <b>none</b> and take it from 1.</p><p>“Don't affect each other” is a real condition. Two messages sent 1 ms apart are often lost <b>together</b>, by the same burst of noise.</p>`,
        plain("Each message is lost 20% of the time. You send it 3 times. What's the chance that at least one arrives?", 0.992, "", "All lost: 0.2³ = 0.008. 1 − 0.008 = <b>0.992</b>.", { tol: 0.001 })),
      worked("a test that's 99% right", [
        ["One board in 200 has a fault. The test finds 99% of bad boards, and wrongly fails 2% of good ones.", ""], ["Take 10,000 boards: 50 bad, 9,950 good", sum], ["Bad ones that fail the test: 0.99 × 50 = 49.5", sum], ["Good ones that fail it: 0.02 × 9,950 = 199", sum], ["A board fails the test. Is it bad? 49.5 ÷ (49.5 + 199) = <b>20%</b>", sum], ["Four out of five alarms are false, because faults are rare. That's Bayes' rule, and why alarms should be checked twice.", ""]]),
      ask(plain("Same test, but 1 board in 10 is bad. A board fails the test. What's the chance that it's really bad?", 0.846, "", "Of 1,000: 99 bad ones fail and 18 good ones fail. 99 ÷ 117 = <b>0.846</b>.")),
      card("Random variables", `<p>A <b>random variable</b> is a number that chance picks: a dice roll, a noise voltage, the count of lost messages. Two figures sum it up:</p><ul><li>the <b>mean</b>, its long-run average</li><li>the <b>standard deviation σ</b>, how far it usually strays. Its square is the <b>variance</b>.</li></ul><p>For noise with a mean of 0, σ is exactly the <b>RMS</b> voltage you know from Circuits.</p>`,
        plain("A noise voltage has a variance of 0.0004 V². What's σ, in mV?", 20, "mV", "√0.0004 = 0.02 V = <b>20 mV</b>.")),
      card("The bell curve", `<p>Add up many small independent wobbles and the total follows the same shape, whatever the parts looked like: the <b>normal distribution</b>. That's the central limit theorem, and it's why thermal noise and resistor values follow it.</p>${table([["Within 1σ", "68%"], ["Within 2σ", "95%"], ["Within 3σ", "99.7%"]])}`,
        plain("A sensor reads 500 with σ = 4. Out of 1,000 readings, roughly how many fall outside 492 to 508?", 46, "", "That's 2σ each way. About 4.6% fall outside: <b>46</b> (50 if you use the rounded 95%).", { tol: 0.1 })),
      card("Adding noises", `<p>When independent random things add, their <b>variances</b> add, and not their σ. So σ = √(σ₁² + σ₂²).</p><p>Average n readings, and the noise falls by <b>√n</b>. 100 readings give 10 times less noise.</p>`,
        plain("Two independent noises have σ of 3 mV and 4 mV. What's the σ of their sum, in mV?", 5, "mV", "√(9 + 16) = <b>5 mV</b>.")),
      card("Fault finding: averaging that doesn't help", `<p>You average 10,000 readings and expect 100 times less noise. You get 5 times less, and no more however long you wait.</p>`,
        choice("Why?", ["The formula is wrong", "The readings aren't independent: some of the error is a slow drift or hum they share", "The converter is broken"], 1, "√n only works on what's different each time. An error that every reading shares doesn't average away.")),
      lab("deg-n1", "is your noise random?", `<p>Take the lowest bit of a noisy reading, 4,000 times. Is it as good as a coin? You'll use three tests, and a trick to straighten a bent coin.</p>`),
      reading("e", "In the Python program, how many bits were left of the bent coin's 4,000 after evening it out?", "", 850, 1100),
      compare("e", "bits left", 960, "", "You look at 2,000 pairs and keep those that differ. Their chance is 2 × 0.6 × 0.4 = 0.48, so about 960. The program gives 973."),
      practice],
    gens: [
      () => { const p = M.int(1, 4) * 10, n = M.int(2, 4), a = 1 - Math.pow(p / 100, n); return plain(`Each message is lost ${p}% of the time. You send it ${n} times. What's the chance that at least one arrives?`, a, "", `1 − ${p / 100}^${n} = <b>${M.round(a, 4)}</b>.`, { tol: 0.002 }); },
      () => { const n = M.int(3, 8), p = M.pick([0.95, 0.98, 0.99]), a = Math.pow(p, n); return plain(`A robot has ${n} parts, and each one works with a chance of ${p}. All are needed. What's the chance that the robot works?`, a, "", `${p}^${n} = <b>${r3(a)}</b>.`, { tol: 0.005 }); },
      () => { const [a, b, c2] = M.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]); return plain(`Two independent noises have σ of ${a} mV and ${b} mV. What's the σ of their sum, in mV?`, c2, "mV", `√(${a * a} + ${b * b}) = <b>${c2} mV</b>.`); },
      () => { const s = M.int(4, 30), n = M.pick([4, 16, 25, 100]); return plain(`One reading has a noise of ${s} mV. You average ${n} independent ones. What's left, in mV?`, s / Math.sqrt(n), "mV", `${s} ÷ √${n} = <b>${r3(s / Math.sqrt(n))} mV</b>.`); },
      () => { const bad = M.pick([10, 20, 50]), f = M.pick([1, 2, 5]), t = bad * 0.9, w = (1000 - bad) * f / 100; return plain(`Of 1,000 boards, ${bad} are bad. A test finds 90% of the bad ones and wrongly fails ${f}% of the good ones. A board fails. What's the chance that it's really bad?`, t / (t + w), "", `${r3(t)} real alarms and ${r3(w)} false ones: ${r3(t)} ÷ ${r3(t + w)} = <b>${r3(t / (t + w))}</b>.`); }
    ] });

  // ---------- Unit 2 ----------
  G.add("mfe", 2, {
    icon: "📏", summary: "Every measurement is a little wrong. Say by how much, and mean it.",
    formulas: [
      { f: "s = √( Σ(x − mean)² ÷ (n − 1) )", says: "The spread of your readings.", ex: "Ten resistors: 6.6 Ω" },
      { f: "error of the mean = s ÷ √n", says: "How sure you are of the average.", ex: "6.6 ÷ √10 = 2.1 Ω" },
      { f: "95% range = mean ± t × error of the mean", says: "t is 2.26 for 10 readings and about 2 for 30 or more.", ex: "995 ± 4.7 Ω" },
      { f: "× and ÷: percentage errors add as √(a² + b²)", says: "The biggest one wins.", ex: "1% and 3%: 3.2%" }],
    steps: [
      card("Two kinds of wrong", `<p><b>Random</b> errors differ each time. Averaging shrinks them.</p><p><b>Systematic</b> errors are the same every time: a meter that reads 1% high, or a ruler that starts at 1 mm. No amount of averaging shows them. You find them by measuring something you <b>know</b>, or by using a different method.</p>`,
        choice("You measure a 5.000 V reference ten times and always read 5.06 V. What kind of error is that?", ["Random", "Systematic"], 1, "It's the same each time. Correct for it: multiply by 5.000 ÷ 5.06.")),
      card("Spread", `<p>The <b>sample standard deviation s</b> tells how far one reading usually is from the average. You divide by <b>n − 1</b>, because you've already used the same readings to find the mean, and that makes them look a little too close to it.</p>`,
        plain("Three readings: 9, 10, 11. What's s?", 1, "", "Mean 10. The squares are 1, 0, 1, which add up to 2. 2 ÷ (3 − 1) = 1, and √1 = <b>1</b>.")),
      worked("ten resistors", [
        ["992, 1004, 987, 996, 1001, 990, 998, 985, 1003, 994 Ω", meas], ["Mean: 9,950 ÷ 10 = <b>995 Ω</b>", sum], ["Spread s = <b>6.6 Ω</b>. One more resistor would probably be within 7 Ω of the mean.", sum], ["Error of the mean: 6.6 ÷ √10 = <b>2.1 Ω</b>", sum], ["t for 10 readings: 2.26. 2.26 × 2.1 = 4.7", sum], ["The batch average is <b>995 ± 5 Ω</b>, with 95% confidence. 1,000 is just outside that range.", ""]]),
      card("Spread or error?", `<p>People mix these up all the time.</p><ul><li><b>s</b> describes the <b>things</b>. Measuring more doesn't make it smaller.</li><li><b>s ÷ √n</b> describes your <b>knowledge</b> of the average. Measuring more does.</li></ul>`,
        choice("A filter needs one resistor from this batch. Which figure tells you how far out it may be?", ["The spread, s", "The error of the mean"], 0, "You're using one resistor and not the average of all.")),
      ask(plain("s = 12 mV from 36 readings. What's the error of the mean, in mV?", 2, "mV", "12 ÷ √36 = <b>2 mV</b>.")),
      card("Errors through a formula", `<p>P = V² ÷ R. V is ±1% and R is ±5%. How good is P?</p><ul><li>For × and ÷, combine the <b>percentages</b>: √(a² + b²).</li><li>A square counts double: V² has ±2%.</li><li>For + and −, combine the <b>absolute</b> errors in the same way.</li></ul><p>√(2² + 5²) = 5.4%. To do better, improve R. A better voltmeter would hardly change anything.</p>`,
        plain("I = V ÷ R, with V ±3% and R ±4%. What's the error of I, in %?", 5, "%", "√(9 + 16) = <b>5%</b>.")),
      card("Is the difference real?", `<p>Batch A: 995 ± 2.1 Ω. Batch B: 1,001 ± 2.0 Ω (errors of the mean). The difference is 6 Ω, with an error of √(2.1² + 2.0²) = 2.9 Ω. That's 2.1 errors away from zero.</p><p>Beyond about <b>2</b>, chance would do that less than one time in 20. It's evidence, but not proof. If you compare 20 things, one will look different by luck alone.</p>`,
        choice("You test 40 ideas, and two of them “work” at the 1-in-20 level. What do you think?", ["Two real effects", "That's just what luck alone would give"], 1, "40 ÷ 20 = 2. Test those two again with new readings.")),
      card("Fault finding: too many digits", `<p>A report says: “R = 995.0327 Ω ± 4.7 Ω”.</p>`,
        choice("What should it say?", ["995.0327 ± 4.7021 Ω", "995 ± 5 Ω", "1,000 Ω"], 1, "Give the error one figure, or two if it starts with 1. Then stop the value at the same place.")),
      lab("deg-n2", "honest error bars", `<p>Measure ten resistors, work out the range, and then check whether “95%” is really 95%.</p>`),
      reading("h", "In how many % of the 2,000 tries did the 95% range hold the true mean?", "%", 90, 99),
      compare("h", "ranges that held it", 95, "%", "94.7% from 2,000 tries. If you'd used 2 in place of 2.26 for t, it would have been about 92%."),
      practice],
    gens: [
      () => { const m = M.int(20, 90), d = M.int(1, 6); return plain(`Three readings: ${m - d}, ${m}, ${m + d}. What's the sample standard deviation?`, d, "", `The squares add up to ${2 * d * d}. Divide by 2, and take the root: <b>${d}</b>.`); },
      () => { const n = M.pick([4, 9, 16, 25, 100]), s = M.int(3, 40); return plain(`The spread is ${s} Ω from ${n} readings. What's the error of the mean, in Ω?`, s / Math.sqrt(n), "Ω", `${s} ÷ √${n} = <b>${r3(s / Math.sqrt(n))} Ω</b>.`); },
      () => { const a = M.int(1, 5), b = M.int(1, 8), e = Math.hypot(a, b); return plain(`A result is x ÷ y. x is ±${a}% and y is ±${b}%. What's the error of the result, in %?`, e, "%", `√(${a * a} + ${b * b}) = <b>${r3(e)}%</b>.`); },
      () => { const a = M.int(1, 4), b = M.int(1, 6), e = Math.hypot(2 * a, b); return plain(`P = I²R. I is ±${a}% and R is ±${b}%. What's the error of P, in %?`, e, "%", `The square counts double: √(${2 * a}² + ${b}²) = <b>${r3(e)}%</b>.`); },
      () => { const s = M.int(4, 12), k = M.int(2, 5); return whole(`Ten readings give an error of the mean of ${s} mV. How many readings in all do you need to bring it down ${k} times?`, 10 * k * k, `The error falls with √n, so you need ${k}² times as many: <b>${10 * k * k}</b>.`); },
      () => oneOf([["Your ruler starts at 2 mm and not at 0. What kind of error is it?", ["Random", "Systematic"], 1, "It's the same every time."], ["The last digit of a meter flickers. What kind of error is it?", ["Random", "Systematic"], 0, "Averaging helps."], ["Which one gets smaller when you take more readings?", ["The spread", "The error of the mean"], 1, "The spread belongs to the things you measure."], ["How should you write 3.14159 V with an error of 0.02 V?", ["3.14 ± 0.02 V", "3.14159 ± 0.02 V", "3 V"], 0, "Stop at the digit where the error starts."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("mfe", 3, {
    icon: "🎼", summary: "Linked circuits have a few natural patterns, each with a speed of its own. Everything else is a mixture of them.",
    formulas: [
      { f: "M v = λ v", says: "An eigenvector v keeps its direction. The eigenvalue λ says how much it's stretched.", ex: "[[2, 1], [1, 2]]: λ = 3 for (1, 1), λ = 1 for (1, −1)" },
      { f: "2 × 2: λ² − (a + d)λ + (ad − bc) = 0", says: "Sum of the diagonal, and the determinant.", ex: "λ² − 4λ + 3 = 0 → 3 and 1" },
      { f: "dx/dt = M x → each pattern goes as e^(λt)", says: "τ = −1 ÷ λ for each one. Positive λ grows and grows.", ex: "λ = −0.382 per s: τ = 2.62 s" }],
    steps: [
      card("Two circuits that talk to each other", `<p>One RC circuit has one time constant. Join two of them, and the voltage of each one depends on the other:</p><p>dA/dt = (−2A + B) ÷ RC<br>dB/dt = (A − B) ÷ RC</p><p>Neither one is a simple exponential any more. But are there special <b>combinations</b> of A and B that are?</p>`,
        choice("Why does A have −2, and B only −1?", ["A is bigger", "A is joined to two resistors, and B to one", "It's a mistake"], 1, "Current can leave A both ways: to the input pin and to B.")),
      card("Directions that don't turn", `<p>Write the two equations as a matrix M times the vector (A, B). Most vectors come out pointing somewhere else. A few keep their direction and are only stretched: the <b>eigenvectors</b>. The stretch is the <b>eigenvalue λ</b>.</p>`,
        plain("M = [[3, 0], [0, 5]]. By how much does it stretch (0, 1)?", 5, "", "M × (0, 1) = (0, 5). It's stretched <b>5</b> times.")),
      worked("find both λ of a 2 × 2 matrix", [
        ["M = [[−2, 1], [1, −1]], in units of 1 ÷ RC", ""], ["Sum of the diagonal: −3. Determinant: (−2)(−1) − 1 × 1 = 1", sum], ["λ² + 3λ + 1 = 0", sum], ["λ = (−3 ± √5) ÷ 2 = <b>−0.382</b> and <b>−2.618</b>", sum], ["Pattern for −0.382: (−2 + 0.382)A + B = 0, so B = <b>1.618 A</b>", sum], ["Pattern for −2.618: B = <b>−0.618 A</b>", sum], ["That's the golden ratio, in two resistors and two capacitors.", ""]]),
      ask(plain("M = [[4, 1], [2, 3]]. What's its larger eigenvalue?", 5, "", "λ² − 7λ + 10 = 0 gives 2 and <b>5</b>.")),
      card("Each pattern on its own clock", `<p>Start exactly in one pattern and it stays in that pattern, fading as e^(λt). Any other start is a <b>mixture</b>. The fast part dies soon, and only the slowest is left.</p><p>So after a while <b>every</b> start looks the same. That's why the slowest eigenvalue matters most.</p>`,
        calc("RC = 1 s and λ = −0.382 per second. What's this pattern's time constant?", 2.618, "s", "1 ÷ 0.382 = <b>2.62 s</b>.")),
      card("What λ tells you", table([["λ negative", "It fades. Stable."], ["λ positive", "It grows. Unstable."], ["λ complex: a ± jω", "It swings at ω while it fades or grows with a."], ["λ = 0", "It stays where it is."]]) + `<p>An LC circuit gives a pure imaginary pair, ±jω. That's its resonance. In Control Systems you'll choose where the eigenvalues go.</p>`,
        choice("A system has λ = −3 and λ = +0.1. What happens in the end?", ["It settles", "It runs away, slowly at first", "It swings"], 1, "One positive λ is enough. The −3 part is soon gone and the +0.1 part takes over.")),
      card("Bigger systems", `<p>For more than two, use a computer. The <b>power method</b> is the simplest: multiply any vector by M again and again, and rescale it. It turns towards the eigenvector with the biggest λ. Search engines first ranked pages in this way, with matrices of billions of rows.</p>`,
        choice("You multiply again and again. Why does the biggest λ win?", ["It comes first in the matrix", "Its part grows faster than all of the others", "Luck"], 1, "After n steps, each part has grown by its λⁿ.")),
      card("Fault finding: the wrong time constant", `<p>You want the time constant of two linked RCs. You wait 0.2 s after switching, measure for 0.2 s, and get 5 s for B. An hour later, measuring after 3 s, you get 2.6 s.</p>`,
        choice("Which one do you trust?", ["The first", "The second, because by then the fast pattern has died away", "Their average"], 1, "Early on you see a mixture. Wait for about 5 fast time constants first.")),
      lab("deg-n3", "two linked RC circuits", `<p>Find both speeds from the matrix, then see the slow one with your own eyes.</p>`),
      reading("t", "What slow time constant did you measure?", "s", 1.8, 3.6),
      compare("t", "slow time constant", 2.618, "s", "2.618 × RC, with RC = 1 s. Electrolytic capacitors are often 20% out, so anything from 2.1 to 3.1 is a good result."),
      practice],
    gens: [
      () => { const a = M.int(1, 5), b = M.int(1, 4), l1 = a + b, l2 = a - b; return plain(`M = [[${a}, ${b}], [${b}, ${a}]]. What's its larger eigenvalue?`, l1, "", `(1, 1) becomes ${l1} × (1, 1), and (1, −1) becomes ${l2} × (1, −1). The larger is <b>${l1}</b>.`); },
      () => { const l1 = M.int(3, 8), l2 = M.int(1, 2); return plain(`λ² − ${l1 + l2}λ + ${l1 * l2} = 0. What's the larger λ?`, l1, "", `It splits into (λ − ${l1})(λ − ${l2}), so <b>${l1}</b>.`); },
      () => { const a = M.int(1, 6), d = M.int(1, 6), b = M.int(1, 3), c2 = M.int(1, 3); return plain(`M = [[${a}, ${b}], [${c2}, ${d}]]. What do its two eigenvalues add up to?`, a + d, "", `Always the sum of the diagonal: <b>${a + d}</b>.`); },
      () => { const l = M.pick([0.2, 0.25, 0.4, 0.5, 2, 4]); return calc(`A pattern fades with λ = −${l} per second. What's its time constant?`, 1 / l, "s", `1 ÷ ${l} = <b>${r3(1 / l)} s</b>.`); },
      () => oneOf([["λ = −2 ± 5j. What does the system do?", ["Swings and fades", "Swings and grows", "Fades without swinging"], 0, "The real part is negative, and the imaginary part is the swing."], ["λ = +0.5 and λ = −20. Stable?", ["Yes", "No"], 1, "One positive value is enough."], ["λ = ±300j. Which circuit is it?", ["An RC circuit", "A perfect LC circuit"], 1, "It swings at 300 rad/s and never fades."], ["λ = −1 and λ = −50. Which one decides how long you wait?", ["−1", "−50"], 0, "The slowest pattern lasts the longest."]])
    ] });

  // ---------- Unit 4 ----------
  G.add("mfe", 4, {
    icon: "👣", summary: "Most equations have no neat answer. Take small steps, and know how wrong you are.",
    formulas: [
      { f: "Euler: x(t + h) ≈ x + h × slope", says: "Halve the step, halve the error.", ex: "Simple, but poor for circuits that ring" },
      { f: "Midpoint: use the slope half way through the step", says: "Halve the step, quarter the error.", ex: "Twice the work, far more accuracy" },
      { f: "Newton: v ← v − f(v) ÷ f′(v)", says: "Follow the tangent down to zero. The right digits double each time.", ex: "Diode: 0.6925 V in 4 tries" }],
    steps: [
      card("When there's no formula", `<p>A diode in series with a resistor already has no neat formula for its voltage. Real circuits have thousands of such parts. Simulators do two things again and again: take a small step in <b>time</b>, and <b>guess and improve</b> until the currents add up.</p><p>In this unit you'll write both.</p>`,
        choice("LTspice shows a smooth curve. What did it really calculate?", ["A formula", "Points, joined by lines", "A drawing"], 1, "When a trace looks angular, its steps were too big.")),
      card("Euler's step", `<p>You know where you are and how fast you're moving. So go that way for a short time h, then look again.</p><p>x(t + h) ≈ x + h × slope</p><p>It assumes that the slope stays the same for the whole step. It never quite does, so there's a small error each time.</p>`,
        plain("A capacitor is at 5 V and falls at 100 V/s. Where does Euler put it after 1 ms, in V?", 4.9, "V", "5 − 100 × 0.001 = <b>4.9 V</b>.", { tol: 0.002 })),
      worked("RC by hand, with a step that's too big", [
        ["RC = 1 ms, starts at 1 V, h = 0.5 ms. Slope = −v ÷ RC", ""], ["Step 1: 1 − 0.5 × 1 = 0.5 V", sum], ["Step 2: 0.5 − 0.5 × 0.5 = <b>0.25 V</b>, at t = 1 ms", sum], ["True: e⁻¹ = 0.368 V", sum], ["With h = 0.1 ms: 0.9¹⁰ = 0.349 V. Closer.", sum], ["With h = 3 ms: 1 − 3 = −2 V, then +4, then −8 … it <b>blows up</b>", sum], ["Steps must be short compared with the <b>fastest</b> time constant, even if you only care about the slow one.", ""]]),
      card("Half way is better", `<p>The <b>midpoint</b> method takes a trial half step, reads the slope <b>there</b>, and uses that one for the whole step. It costs two slopes per step, and its error falls with h² and not with h.</p><p>Go on in the same way and you get Runge–Kutta, with four slopes and an error that falls with h⁴.</p>`,
        plain("A method's error falls with h². You make h 10 times smaller. By what factor does the error shrink?", 100, "", "10² = <b>100</b>.")),
      ask(plain("Euler's error is 0.4 V with 1,000 steps. About how much is it with 4,000 steps, in V?", 0.1, "V", "It falls in proportion: 0.4 ÷ 4 = <b>0.1 V</b>. (The program gives 0.094.)", { tol: 0.08 })),
      card("Guess and improve", `<p>To find where f(v) = 0, <b>Newton's method</b> starts from a guess, draws the tangent there, and goes to where that line crosses zero. Near the answer, the number of right digits doubles with each try.</p><p>A poor start can throw it far away. Starting the diode at 0.5 V takes over 150 tries. Starting at 0.7 V takes 4.</p>`,
        plain("Solve v² = 10 from v = 3. One Newton step: v − (v² − 10) ÷ 2v. What do you get?", 3.1667, "", "3 − (9 − 10) ÷ 6 = <b>3.167</b>. True: 3.162.", { tol: 0.002 })),
      card("Never trust one run", `<p>How do you know that your step is small enough, when you don't know the true answer? <b>Halve it and run again.</b> If the result changes by less than you care about, you're done.</p><p>Also check something that must be true: does the energy add up? Do the currents into a node make zero?</p>`,
        choice("You halve the step and the peak changes from 9.1 V to 7.4 V. What now?", ["Use 7.4 V", "Halve it again, until it stops changing", "Use the average"], 1, "Neither one can be trusted yet.")),
      card("Fault finding: an oscillator from nowhere", `<p>You simulate a series LCR circuit with Euler. It should ring and fade. In your plot the ringing <b>grows</b>.</p>`,
        choice("What's the most likely cause?", ["The circuit is unstable", "Euler with too big a step adds energy at each step", "R is too big"], 1, "A passive circuit can't create energy, but a poor method can. Smaller steps, or a better method, put it right.")),
      lab("deg-n4", "write a small circuit simulator", `<p>Two methods for the same ringing circuit, side by side, and Newton's method for a diode.</p>`),
      reading("m", "With 1,000 steps, what's Euler's worst error?", "V", 0.2, 0.8),
      compare("m", "Euler's worst error", 0.405, "V", "0.4 V out of 5 V, where the midpoint method is out by 0.002 V. Twice the work, and over 150 times better."),
      practice],
    gens: [
      () => { const v = M.int(2, 9), s = M.int(1, 9) * 100, h = M.pick([1, 2]); return plain(`A voltage is at ${v} V and falls at ${s} V/s. Where does one Euler step of ${h} ms put it, in V?`, v - s * h / 1000, "V", `${v} − ${s} × ${h / 1000} = <b>${r3(v - s * h / 1000)} V</b>.`, { tol: 0.003 }); },
      () => { const k = M.int(2, 6), e = M.int(2, 9) * k * k; return plain(`A method's error falls with h². With a step h the error is ${e} mV. What is it with a step ${k} times smaller, in mV?`, e / k / k, "mV", `${e} ÷ ${k * k} = <b>${e / k / k} mV</b>.`); },
      () => { const a = M.int(5, 40), g = Math.round(Math.sqrt(a)) + (M.int(0, 1) ? 1 : 0), n = g - (g * g - a) / (2 * g); return plain(`Solve v² = ${a} with Newton, from v = ${g}. What does one step give?`, n, "", `${g} − (${g * g} − ${a}) ÷ ${2 * g} = <b>${M.round(n, 4)}</b>.`, { tol: 0.003 }); },
      () => { const n = M.int(2, 4), h = M.pick([0.1, 0.2, 0.25]), v = Math.pow(1 - h, n); return plain(`An RC circuit starts at 1 V. Each Euler step is ${h} of the time constant. What do you get after ${n} steps, in V?`, v, "V", `(1 − ${h})^${n} = <b>${r3(v)} V</b>.`, { tol: 0.005 }); },
      () => oneOf([["The fastest time constant is 1 µs and you use Euler with 5 µs steps. What happens?", ["A small error", "It blows up"], 1, "Above 2 time constants, each step overshoots by more than the last."], ["How do you check a result without knowing the true answer?", ["Run it again", "Run it with half the step", "Ask for more digits"], 1, "If it hardly changes, the step was small enough."], ["Newton's method jumps far away from the answer. What do you try first?", ["More tries", "A better first guess"], 1, "Near the answer it's very quick. Far from it, anything can happen."]])
    ] });
})();
