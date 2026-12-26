// Degree, Year 4: Human-Centered Robotics. Topics are our own proposal. Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table, hide } = EB.DEGREE.kit;
  const rad = PI / 180;

  // ---------- Unit 1 ----------
  G.add("rob", 1, {
    icon: "🦾", summary: "You think in places, motors think in angles. Learn to translate, and where an arm goes mad.",
    formulas: [
      { f: "x = A cos s + B cos(s + e)", says: "From angles to the place of the hand. y with sin.", ex: "" },
      { f: "cos e = (x² + y² − A² − B²) ÷ (2AB)", says: "From the place back to the elbow.", ex: "" },
      { f: "s = atan2(y, x) − atan2(B sin e, A + B cos e)", says: "And the shoulder.", ex: "" }],
    steps: [
      card("How many joints?", `<p>To put a hand <b>anywhere</b> in a room takes three joints. To turn it <b>any way</b> as well takes three more. That's why most robot arms have <b>six</b>.</p><p>Your own arm has seven. With the spare one, you can move your elbow while your hand stays where it is.</p>`,
        choice("Put your palm flat on the table. Can you still move your elbow?", ["Yes", "No"], 0, "That's your seventh joint. Robots use it to reach round a corner.")),
      card("From angles to a place", `<p>Go along the bones and add up. The first bone points to the angle <b>s</b>. The second points to <b>s + e</b>, since it sits on the first.</p>`,
        plain("Both bones are 80 mm. s = 0°, e = 90°. What's x, in mm?", 80, "", "80 × cos 0 + 80 × cos 90 = <b>80</b>. And y is 80, too.")),
      card("And back", `<p>Shoulder, elbow and hand make a triangle. All three sides are known, so the <b>law of cosines</b> gives the elbow. There are <b>two</b> answers: elbow to the left, or to the right.</p>`,
        choice("cos e comes out as 1.3. What does that mean?", ["The place is out of reach", "The elbow is at 1.3 degrees"], 0, "No angle has a cosine above 1. Check that before you move.")),
      card("Where arms go mad", `<p>Stretch your arm out fully. Now push your hand 1 cm further. It doesn't go, however you turn your joints.</p><p>Near that place, joints must turn extremely fast for a tiny movement. It's called a <b>singularity</b>. Keep away from it, or go slowly.</p>`,
        choice("An arm of 80 + 80 mm moves outwards. Where do its joints turn fastest?", ["At 60 mm", "At 158 mm"], 1, "8 degrees a second near by, 53 out there.")),
      card("In a straight line", `<p>If you give the motors only the last two angles, the hand gets there in a <b>curve</b>. For a straight line, cut the way into small pieces, and work out the angles for each.</p>`,
        plain("A line of 60 mm, a new place every 0.8 mm, every 20 ms. How many seconds does it take?", 1.5, "", "75 × 0.02 = <b>1.5</b>.")),
      card("Small errors, long arms", `<p>A cheap servo is right to about 1 degree. At the end of 160 mm that's nearly 3 mm, and two joints add up. So industrial arms measure their angles to a thousandth of a degree.</p>`,
        plain("An arm is 160 mm long, and the angle is wrong by 1°. How many mm off is the hand?", 2.79, "", "160 × 0.01745 = <b>2.79</b>.", { tol: 0.03 })),
      worked("place (100, 50) with 80 + 80 mm", [
        ["x² + y² = 12,500", sum], ["cos e = (12,500 − 12,800) ÷ 12,800 = −0.0234", sum], ["e = 91.3°", sum], ["atan2(50, 100) = 26.6°", sum], ["The bent forearm adds atan2(80 sin e, 80 + 80 cos e) = 45.7°", sum], ["s = 26.6 − 45.7 = −19.1°", sum]]),
      ask(plain("Both bones 80 mm, elbow bent by 60°. How far is the hand from the shoulder, in mm?", 138.6, "", "2 × 80 × cos 30° = <b>138.6</b>.", { tol: 0.01 })),
      card("Fault finding: a bent line", `<p>Your arm draws lines that sag by 3 mm in the middle, always to the same side.</p>`,
        choice("What do you check first?", ["The zero of both joints and the length of the bones", "The pen"], 0, "The same error each time comes from wrong numbers. Chance would shake both ways.")),
      lab("deg-rob1", "an arm that draws", `<p>Two servos, two strips of card and a pen. You say where, it works out the angles.</p>`),
      reading("j", "At 158 mm: how many degrees a second does the faster joint need?", "", 51, 56),
      compare("j", "near the end", 53.2, "", "Seven times as fast as near the body, for the same speed of the pen."),
      practice],
    gens: [
      () => { const A = M.pick([60, 80, 100]), e = M.pick([60, 90, 120]); const d = 2 * A * Math.cos(e / 2 * rad); return plain(`Two bones of ${A} mm, elbow bent by ${e}°. How far is the hand from the shoulder, in mm?`, d, "", `2 × ${A} × cos ${e / 2}° = <b>${r3(d)}</b>.`); },
      () => { const A = 100, B = M.pick([60, 80, 100]), s = M.pick([0, 20, 30]), e = M.pick([15, 30, 40]), x = A * Math.cos(s * rad) + B * Math.cos((s + e) * rad); return plain(`Bones ${A} and ${B} mm, s = ${s}°, e = ${e}°. What's x, in mm?`, x, "", `${A} cos ${s}° + ${B} cos ${s + e}° = <b>${r3(x)}</b>.`); },
      () => { const L = M.pick([100, 160, 300, 800]), d = M.pick([0.1, 0.5, 1, 2]); return plain(`An arm of ${L} mm, an angle wrong by ${d}°. How many mm off is the hand?`, L * d * rad, "", `${L} × ${d} × 0.01745 = <b>${r3(L * d * rad)}</b>.`, { tol: 0.03 }); },
      () => { const w = M.pick([40, 80, 120]), v = M.pick([20, 40, 80]); return plain(`A line of ${w} mm at ${v} mm a second. A new place every 20 ms. How many places?`, w / v * 50, "", `${w} ÷ ${v} × 50 = <b>${r3(w / v * 50)}</b>.`); },
      () => { const A = M.pick([60, 80, 100]), x = M.pick([40, 60, 80, 100]), y = M.pick([20, 50]), c = (x * x + y * y - 2 * A * A) / (2 * A * A), e = Math.acos(c) / rad; return plain(`Two bones of ${A} mm, the hand at (${x}, ${y}). What's the elbow angle e, in degrees?`, e, "", `cos e = ${r3(c)}, so e = <b>${r3(e)}</b>.`); },
      () => oneOf([["How many joints for any place and any direction?", ["6", "4"], 0, "Three for the place, three to turn."], ["An arm is fully stretched. What is that called?", ["A singularity", "A saturation"], 0, "It has lost one direction."], ["Why does a robot take small steps along a line?", ["Otherwise the hand goes in a curve", "To save power"], 0, "Straight for the motors isn't straight for the hand."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("rob", 2, {
    icon: "🤝", summary: "The person decides, the machine helps. How much, and what if it's wrong about what you want?",
    formulas: [
      { f: "new belief ∝ old belief × how well the hint fits", says: "Bayes' rule. Then divide so that all add up to 1.", ex: "" },
      { f: "motion = (1 − h) × person + h × robot", says: "Shared control. h: the help, 0 to 1.", ex: "" }],
    steps: [
      card("Who's driving?", `<p>Between “the person does it all” and “the robot does it all” there are many steps: it warns, it holds you in the lane, it steers and you watch, it steers alone.</p><p>The dangerous one is the last but one: you're bored, and suddenly you must act.</p>`,
        choice("A car drives alone for an hour, then asks for help within 2 seconds. What's the trouble?", ["The person isn't paying attention any more", "2 seconds is plenty"], 0, "People are bad at watching something that nearly always works.")),
      card("What do you want?", `<p>A robot can't look into your head. But it sees hints: where the stick points, where you look, which muscle tightens. Each hint makes one goal a bit more likely.</p>`,
        plain("Cup and phone, belief 0.5 each. A hint fits the cup 3 times better. What's the belief in the cup now?", 0.75, "", "1.5 against 0.5. Together 2, so <b>0.75</b>.")),
      card("Help as much as you're sure", `<p>If the robot is unsure, it keeps out. The surer it gets, the more it helps. But never fully: the person must be able to <b>win</b>.</p>`,
        plain("The rule: help = 1.6 × (belief − 0.5). How much help at a belief of 0.9?", 0.64, "", "1.6 × 0.4 = <b>0.64</b>.")),
      card("Sure, and wrong", `<p>The robot knows cup, phone and book. The person wants the salt. Every hint fits one of the three <b>a bit</b>, so the robot becomes sure of something wrong, and pulls.</p><p>So always keep a goal called <b>“something else”</b>.</p>`,
        choice("What's the worst about it?", ["It's slow", "The person fights against a robot that means well"], 1, "And feels weak because of it. That's the opposite of help.")),
      card("Tell them what you think", `<p>A robot that does something unexpected frightens people. Let it show its guess before it acts: a light at the cup, a short look, a sound. Then a “no” takes half a second.</p>`,
        choice("Your helper arm is about to move. What does it do first?", ["Nothing, or it wastes time", "It turns its head there, then moves"], 1, "That's how people do it: first the eyes, then the hand.")),
      card("With them, not for them", `<p>Whoever will use it belongs in the design from the <b>first</b> day. Things built <b>for</b> disabled people, without asking them, mostly end up in a cupboard.</p><p>Ask what they do today, what annoys them, and what they want to go on doing <b>themselves</b>.</p>`,
        choice("Someone says: “I want to do the last few centimetres by myself.” What do you build?", ["A robot that lets go there", "A better robot that does it all"], 0, "That's their hand, and their day.")),
      worked("two hints", [
        ["Cup 0.33, phone 0.33, book 0.33", mine], ["First hint: fits the cup e², the phone e¹, the book e⁰", sum], ["7.39, 2.72 and 1. In all 11.1. So 0.67, 0.24, 0.09", sum], ["Second hint, the same: 4.92, 0.67, 0.09. In all 5.68", sum], ["Cup: 0.87. Help: 1.6 × 0.37 = 0.59", sum]]),
      ask(plain("Beliefs 0.6 and 0.4. The hint fits the first one half as well as the second. What's the new belief in the first?", 0.4286, "", "0.3 against 0.4: 0.3 ÷ 0.7 = <b>0.43</b>.")),
      card("Fault finding: it never changes its mind", `<p>Halfway, the person turns from the cup to the phone. The robot goes on pulling to the cup for ten seconds.</p>`,
        choice("Why?", ["Its belief in the phone had fallen to almost 0", "The stick is broken"], 0, "0.0001 × 3 is still nearly nothing. Never let a belief fall below 0.01.")),
      lab("deg-rob2", "help, but don't take over", `<p>A trembling hand, a robot that guesses, and a case in which its help ruins everything. The cure is your design.</p>`),
      reading("w", "Something that it doesn't know, with your cure: how many percent get there?", "", 1, 100),
      compare("w", "a good cure", 95, "", "Without help 100%, with the first version of help 0%. How close did you get, and what did it cost the others?"),
      practice],
    gens: [
      () => { const k = M.pick([2, 3, 4, 9]); return plain(`Two goals, belief 0.5 each. A hint fits the first ${k} times better. What's its belief now?`, k / (k + 1), "", `${k} ÷ ${k + 1} = <b>${r3(k / (k + 1))}</b>.`); },
      () => { const a = M.pick([0.2, 0.3, 0.6]), k = M.pick([2, 3, 5]), v = a * k / (a * k + 1 - a); return plain(`Belief ${a} in A, the rest in B. A hint fits A ${k} times better. What's the belief in A now?`, v, "", `${r3(a * k)} ÷ (${r3(a * k)} + ${r3(1 - a)}) = <b>${r3(v)}</b>.`); },
      () => { const b = M.pick([0.6, 0.7, 0.8, 0.9, 1]); return plain(`Help = 1.6 × (belief − 0.5). The belief is ${b}. How much help?`, 1.6 * (b - 0.5), "", `1.6 × ${r3(b - 0.5)} = <b>${r3(1.6 * (b - 0.5))}</b>.`); },
      () => { const h = M.pick([0.2, 0.4, 0.6, 0.8]), p = M.pick([10, 20]), r = M.pick([40, 50, 60]); return plain(`The person steers to ${p}°, the robot to ${r}°. The help is ${h}. Where does it go, in degrees (mix the angles)?`, (1 - h) * p + h * r, "", `${r3(1 - h)} × ${p} + ${h} × ${r} = <b>${r3((1 - h) * p + h * r)}</b>.`); },
      () => { const p = M.pick([0.7, 0.8, 0.9]), n = M.int(2, 4); return plain(`A guess is right with a chance of ${p}. ${n} guesses in a row, all right: what's the chance?`, p ** n, "", `${p}<sup>${n}</sup> = <b>${r3(p ** n)}</b>. So give people an easy “no”.`); },
      () => oneOf([["When should the robot not help at all?", ["While it's unsure", "When it's surest"], 0, "Wrong help is worse than none."], ["Who should say how much help is right?", ["The person who uses it", "The engineer"], 0, "So give them a knob."], ["What does a goal “something else” do?", ["It keeps the robot from being sure of the wrong thing", "It makes it slower at everything"], 0, "It's the most useful entry on the list."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("rob", 3, {
    icon: "🫱", summary: "What makes a robot safe to touch: less mass, less speed, and a motor that knows how to give way.",
    formulas: [
      { f: "F ≈ v × √(k × m)", says: "The knock. k: how stiff the hand is, m: the moving mass.", ex: "0.5 m/s, 0.5 kg: 56 N" },
      { f: "F = K × (want − is) + D × (speed difference)", says: "Impedance control: a pretend spring with a damper.", ex: "" },
      { f: "ζ = D ÷ (2√(K × M))", says: "Damping. 1: as fast as possible without a swing.", ex: "" }],
    steps: [
      card("Fences, or feelings", `<p>Large factory robots stand behind fences: they don't feel you. A robot <b>among people</b> must be light, slow, and notice when it touches something.</p>`,
        choice("What makes a robot safe for people?", ["A sticker", "That its knock can't hurt, even if its program fails"], 1, "Never build safety on software alone.")),
      card("The knock", `<p>In the first milliseconds, no motor has reacted yet. Two things decide: how much mass moves, and how fast. Its energy goes into your hand like into a spring.</p>`,
        plain("A hand has 25,000 N/m. An arm of 1 kg hits it at 0.2 m/s. How many newtons?", 31.6, "", "0.2 × √25,000 = <b>31.6</b>.")),
      card("Speed or mass?", `<p>Twice the speed: twice the knock. Twice the mass: only 1.4 times. So first slow down. Then put the heavy motors at the <b>base</b>, and pull the fingers with cords.</p>`,
        choice("Which halves the knock?", ["Half the mass", "Half the speed"], 1, "Half the mass takes away only 30%.")),
      card("After the knock", `<p>Now the motor counts. A stiff controller sees “I'm not where I should be” and pushes with all it has: that's how hands get crushed. A <b>soft</b> one pushes like a spring.</p>`,
        plain("K = 200 N/m, and your hand holds it 0.1 m away from its goal. How hard does it push, in N?", 20, "", "200 × 0.1 = <b>20</b>.")),
      card("Impedance control", `<p>Choose how the robot should <b>feel</b>: a stiffness K, a damping D, a mass M. Then let the motor act as if those were real.</p><p>Stiff while it writes, soft while it hands you a cup.</p>`,
        choice("A robot shakes your hand. Which K?", ["Small", "Large"], 0, "You decide where the hands go.")),
      card("Springs you can touch", `<p>Even better: put a <b>real</b> spring between motor and arm. It softens the first knock too, when no program is fast enough. And if you measure how far it's bent, you know the force.</p>`,
        plain("A spring of 500 N/m is bent by 12 mm. What force is that, in N?", 6, "", "500 × 0.012 = <b>6</b>.")),
      worked("the same servo, three feelings", [
        ["Pretend mass M = 0.02, spring K = 0.3 (for each degree)", mine], ["For no swing: D = 2 × √(0.3 × 0.02) = 0.155", sum], ["I take 0.12: ζ = 0.77. A tiny overshoot", mine], ["12 N push: it goes to 12 ÷ 0.3 = 40°", sum], ["D = 0.02: ζ = 0.13. It swings like a toy", sum], ["D = 0.6: ζ = 3.9. As if in honey", sum]]),
      ask(plain("K = 0.3 N for each degree. You push with 6 N. How many degrees does it give way?", 20, "", "6 ÷ 0.3 = <b>20</b>.")),
      card("Fault finding: it trembles on contact", `<p>In the air, your soft arm is calm. When it touches a table, it chatters like a drill.</p>`,
        choice("What's the likely cause?", ["Together with the stiff table, your loop is too slow", "The table is dirty"], 0, "Touch is the hardest test. More damping, less stiffness, or a faster loop.")),
      lab("deg-rob3", "a gentle robot", `<p>See what a knock does, and what software can't do about it. Then let a servo give way to your finger.</p>`),
      reading("k", "Soft, 2 kg, 0.5 m/s: how many newtons does it knock with?", "", 94, 104),
      compare("k", "soft, but 2 kg", 99, "", "Stiff it was 3,382. But below 99 you only get with less mass or less speed."),
      practice],
    gens: [
      () => { const m = M.pick([0.25, 0.5, 1, 2, 4]), v = M.pick([0.1, 0.25, 0.5, 1]), f = v * Math.sqrt(25000 * m); return plain(`A hand of 25,000 N/m, an arm of ${m} kg at ${v} m/s. How many newtons is the knock?`, f, "", `${v} × √(25,000 × ${m}) = <b>${r3(f)}</b>.`); },
      () => { const k = M.pick([100, 200, 500]), d = M.pick([10, 20, 50]); return plain(`K = ${k} N/m, and it's held ${d} mm from its goal. How hard does it push, in N?`, k * d / 1000, "", `${k} × ${d / 1000} = <b>${r3(k * d / 1000)}</b>.`); },
      () => { const K = M.pick([100, 400, 900]), m = M.pick([1, 4]), D = 2 * Math.sqrt(K * m); return plain(`K = ${K} N/m, M = ${m} kg. Which D gives a damping of exactly 1, in N·s/m?`, D, "", `2 × √(${K} × ${m}) = <b>${r3(D)}</b>.`); },
      () => { const k = M.pick([2, 3, 4]); return whole(`The arm moves ${k} times as fast. By what factor does the knock grow?`, k, `Just as much: <b>${k}</b>.`); },
      () => { const k = M.pick([4, 9, 16]); return whole(`The moving mass is ${k} times as large. By what factor does the knock grow?`, Math.sqrt(k), `√${k} = <b>${Math.sqrt(k)}</b>.`); },
      () => oneOf([["Where do you put the heavy motors of an arm for people?", ["At the base", "In the hand"], 0, "Less mass moves."], ["What does a spring between motor and arm do?", ["It softens the knock and measures the force", "It makes it more exact"], 0, "It pays for that with some exactness."], ["Your program crashes while the arm moves. What must still protect the person?", ["Low mass, low speed, a weak motor", "The program's emergency stop"], 0, "It crashed, too."]])
    ] });

  // ---------- Unit 4 ----------
  G.add("rob", 4, {
    icon: "🎭", summary: "Nobody writes a program for tying shoes. You show it. How robots learn from clumsy examples.",
    formulas: [
      { f: "cost(i, j) = |a − b| + min(three neighbours)", says: "Dynamic time warping: lines up fast and slow ones.", ex: "" },
      { f: "stiffness ∝ 1 ÷ (1 + spread)", says: "Exact where all examples agree.", ex: "" }],
    steps: [
      card("Three ways to show", `<ul><li><b>By the hand:</b> you lead its arm.</li><li><b>From afar:</b> you steer it with a stick, a glove or a knob.</li><li><b>Watch me:</b> a camera sees you do it. The hardest, because your arm isn't its arm.</li></ul>`,
        choice("You want to teach an animatronic head to nod like you. What's simplest?", ["A camera and a neural network", "Turn a knob while you say yes"], 1, "Puppeteers have done it like that for decades.")),
      card("Five are better than one", `<p>One example contains your sneeze. Five show what they have <b>in common</b>. But you're never equally fast, so the same moment comes at a different time in each.</p>`,
        choice("You take the mean of five waves at different speeds. What do you get?", ["A perfect wave", "A tired one, with smaller swings"], 1, "One goes up while another already goes down.")),
      card("Line them up", `<p><b>Dynamic time warping</b> stretches time, here more and there less, until both fit best. It fills a table: each square is the cost of getting there, coming from the cheapest of three neighbours.</p>`,
        plain("The three neighbours cost 7, 4 and 5. Here the two differ by 2. What does this square cost?", 6, "", "2 + 4 = <b>6</b>.")),
      card("Where it matters", `<p>On the way to the cup, your five paths differ. While pouring, they're all the same. That's no accident: <b>there it mattered</b>.</p><p>So the robot is firm where you agreed, and soft where you didn't.</p>`,
        choice("All five examples differ a lot at the start. What should the robot do there?", ["Hold the mean exactly", "Be soft, any way will do"], 1, "Then it doesn't fight if someone bumps into it.")),
      card("New places", `<p>You showed it with the cup on the left. Now it's on the right. A plain recording pours onto the table. So store the movement <b>relative to the cup</b>, not to the room.</p>`,
        choice("What do you record?", ["Where the hand is, seen from the cup", "The angles of the motors"], 0, "Then it works wherever the cup stands.")),
      card("What it can't know", `<p>It only copies what you showed. It has never seen a wet cup or a missing one. When it comes to a place far from all examples, the best it can do is <b>stop and ask</b>.</p>`,
        choice("Your robot has only seen full cups. Now one is empty. What will it do?", ["Pour as always", "Notice it"], 0, "Unless you teach it when to be unsure.")),
      worked("two short recordings", [
        ["A: 0, 5, 5. B: 0, 0, 5", mine], ["Moment by moment: |0−0| + |5−0| + |5−5| = 5", sum], ["Lined up: the 0 of A fits both zeros of B, and the 5 of B fits both fives of A", ""], ["Cost: 0", sum], ["They're the same movement, only one waits longer at the start", ""]]),
      ask(plain("At one moment, five examples spread by 3 degrees. What's the stiffness by 1 ÷ (1 + spread)?", 0.25, "", "1 ÷ 4 = <b>0.25</b>.")),
      card("Fault finding: it jerks", `<p>You recorded 20 angles a second. Played at half speed, the servo ticks like a clock.</p>`,
        choice("What's missing?", ["A stronger servo", "Angles in between"], 1, "Draw a straight line between two kept ones, and send a new angle every 20 ms.")),
      lab("deg-rob4", "show it, don't code it", `<p>Five clumsy examples become one good movement. Then record your own on a servo.</p>`),
      reading("g", "Lined up: how far do the five lie apart, in degrees?", "", 1.5, 1.7),
      compare("g", "lined up", 1.6, "", "Only stretched to the same length, it was 14.9."),
      practice],
    gens: [
      () => { const a = M.int(2, 12), b = M.int(2, 12), c = M.int(2, 12), d = M.int(1, 6); return whole(`The neighbours cost ${a}, ${b} and ${c}. Here the two differ by ${d}. What does this square cost?`, d + Math.min(a, b, c), `${d} + ${Math.min(a, b, c)} = <b>${d + Math.min(a, b, c)}</b>.`); },
      () => { const s = M.pick([1, 3, 4, 9]); return plain(`The examples spread by ${s} degrees. What's the stiffness, 1 ÷ (1 + spread)?`, 1 / (1 + s), "", `1 ÷ ${1 + s} = <b>${r3(1 / (1 + s))}</b>.`); },
      () => { const a = M.int(10, 80), b = a + M.pick([4, 8, 12, 20]), f = M.pick([0.25, 0.5, 0.75]); return plain(`Two kept angles are ${a}° and ${b}°. What lies ${f} of the way between them?`, a + f * (b - a), "", `${a} + ${f} × ${b - a} = <b>${r3(a + f * (b - a))}</b>.`); },
      () => { const n = M.pick([60, 90, 120]), s = M.pick([0.5, 1.5, 2, 3]); return plain(`${n} readings, 20 a second, played at ${s} times the speed. How many seconds does it take?`, n / 20 / s, "", `${n / 20} ÷ ${s} = <b>${r3(n / 20 / s)}</b>.`); },
      () => oneOf([["What does time warping leave alone?", ["The angles themselves", "The time"], 0, "It only stretches time."], ["Which example do you leave out?", ["The one in which you dropped the cup", "The slowest one"], 0, "Slow is fine. Wrong isn't."], ["The robot is far from all it has seen. What's best?", ["Stop and ask", "Go on with the nearest example"], 0, "Guessing with a hot cup is a bad idea."]]),
      () => { const b = M.pick([1, 2]), hz = M.pick([20, 50]), t = M.pick([5, 10, 20]); return whole(`${b} byte${b > 1 ? "s" : ""} for each angle, ${hz} a second, for ${t} seconds. How many bytes?`, b * hz * t, `${b} × ${hz} × ${t} = <b>${b * hz * t}</b>. An Uno has 2,048 in all.`); }
    ] });
})();
