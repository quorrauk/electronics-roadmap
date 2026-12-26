// Degree, Year 4: Computer Vision and Pattern Recognition (Imperial's topic list, own words). Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table, hide } = EB.DEGREE.kit;

  // ---------- Unit 1 ----------
  G.add("cvp", 1, {
    icon: "📷", summary: "A camera divides everything by its distance. Undo that, and a photo becomes a ruler.",
    formulas: [
      { f: "pixels = F × size ÷ distance", says: "The pinhole camera. F: focal length, in pixels.", ex: "3000 × 0.3 m ÷ 1 m = 900" },
      { f: "u = (h₁x + h₂y + h₃) ÷ (h₇x + h₈y + 1)", says: "From one flat thing to its picture: eight numbers.", ex: "" }],
    steps: [
      card("A box with a hole", `<p>Light from the top of a tree goes through a tiny hole and lands at the bottom of the box. From below it lands at the top. Twice as far away: <b>half</b> as large in the picture.</p><p>That's the whole camera. A lens only makes it brighter.</p>`,
        plain("F is 3,000 pixels. A door of 2 m stands 4 m away. How many pixels high is it?", 1500, "", "3,000 × 2 ÷ 4 = <b>1,500</b>.")),
      card("What a photo can't say", `<p>A small thing nearby and a large one far away look the same. The distance is <b>lost</b>. To get metres back, you need something of a known size in the picture, a second picture, or a clever guess.</p>`,
        choice("A photo shows a car 200 pixels wide. How far away is it?", ["It can't be said without its real width", "200 pixels are 20 m"], 0, "A toy car would look the same.")),
      card("Eight numbers", `<p>A flat table, seen at a slant: squares become crooked four-sided shapes. But there's a rule behind it, and it has only <b>eight</b> numbers. Each known point gives <b>two</b> equations.</p><p>It's called a <b>homography</b>.</p>`,
        whole("How many known points do you need at least?", 4, "8 ÷ 2 = <b>4</b>. The corners of a sheet of paper will do.")),
      card("Only the table", `<p>Those eight numbers hold for <b>one plane</b>. The rim of a mug lies 9 cm higher, so it's closer to the camera and looks too large. No warning appears.</p>`,
        plain("The camera hangs 400 mm above the table. By how many percent too large does something look at a height of 30 mm?", 8.1, "", "400 ÷ 370 = 1.081, so <b>8.1%</b>.", { tol: 0.03 })),
      card("Lenses bend", `<p>Wide lenses turn straight lines into curves, mostly near the edge. So photograph a chessboard twenty times, and a program finds F, the middle and the bending. That's <b>calibration</b>.</p>`,
        choice("You need to measure exactly. Where do you put the thing?", ["Into the middle of the picture", "Into a corner"], 0, "There the lens bends least.")),
      card("Where am I?", `<p>Turn it round: if you know where four points are in the <b>room</b>, their picture tells you where the <b>camera</b> is. That's how smart glasses keep a label on a wall while you walk.</p>`,
        choice("What's printed on markers for robots (AprilTags)?", ["A square with a pattern inside", "A photo of the robot"], 0, "Four corners for the place, and the pattern says which one it is.")),
      worked("a pen on a sheet of paper", [
        ["Corners of the A4 sheet: 297 × 210 mm", sheet], ["The same corners in the photo: eight numbers", meas], ["Eight equations, eight unknowns: the homography", sum], ["Ends of the pen: from pixels to (71, 45) and so on, in mm", sum], ["Length: 140.1 mm. By a ruler on the screen: 103.2", sum], ["A slip of 3 pixels: up to 0.6 mm", sum]]),
      ask(plain("A sheet of 297 mm is 900 pixels wide, at a distance of 1 m. What's F, in pixels?", 3030, "", "900 × 1000 ÷ 297 = <b>3,030</b>.", { tol: 0.01 })),
      card("Fault finding: folded like a bow tie", `<p>Your straightened picture looks like a bow tie, and lengths make no sense.</p>`,
        choice("What's wrong?", ["The corners are in a different order in both lists", "The light"], 0, "Always go round in the same direction, from the same corner.")),
      lab("deg-cvp1", "measure with a photo", `<p>One slanted photo and a sheet of A4. Out comes the length of your pen.</p>`),
      reading("p", "How long is the pen in the example, in mm?", "", 139.5, 140.7),
      compare("p", "length of the pen", 140.1, "", "A ruler on the screen would have said 103."),
      practice],
    gens: [
      () => { const F = M.pick([1000, 2000, 3000]), s = M.pick([0.3, 0.5, 1.7, 2]), d = M.pick([1, 2, 4, 5]); return plain(`F is ${F} pixels. A thing of ${s} m stands ${d} m away. How many pixels is it?`, F * s / d, "", `${F} × ${s} ÷ ${d} = <b>${r3(F * s / d)}</b>.`); },
      () => { const F = M.pick([1000, 2000, 3000]), s = M.pick([0.2, 0.5, 1.8]), px = M.pick([100, 300, 600]); return plain(`F is ${F} pixels. A thing that's ${s} m wide appears ${px} pixels wide. How far away is it, in m?`, F * s / px, "", `${F} × ${s} ÷ ${px} = <b>${r3(F * s / px)}</b>.`); },
      () => { const H = M.pick([400, 500, 1000]), h = M.pick([5, 10, 20, 50]); return plain(`The camera is ${H} mm above the table. By how many percent too large does something look at a height of ${h} mm?`, 100 * (H / (H - h) - 1), "", `${H} ÷ ${H - h} = ${r3(H / (H - h))}, so <b>${r3(100 * (H / (H - h) - 1))}%</b>.`, { tol: 0.03 }); },
      () => { const x = M.int(1, 5), y = M.int(1, 5), a = M.pick([10, 20]), b = M.pick([0.1, 0.2]); return plain(`u = ${a}x ÷ (${b}y + 1). What's u at x = ${x}, y = ${y}?`, a * x / (b * y + 1), "", `${a * x} ÷ ${r3(b * y + 1)} = <b>${r3(a * x / (b * y + 1))}</b>.`); },
      () => oneOf([["What is lost in a photo?", ["The distance", "The direction"], 0, "Each pixel is a direction, no more."], ["Which one can you measure with one sheet of paper in the picture?", ["A coin lying on it", "The height of a vase beside it"], 0, "Only what lies in the same plane."], ["Why photograph a chessboard?", ["To find out how the lens bends", "To set the colors"], 0, "Its lines should be straight."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("cvp", 2, {
    icon: "👀", summary: "Two pictures give back what one has lost: depth. And a vote finds the truth among many wrong points.",
    formulas: [
      { f: "Z = F × B ÷ d", says: "Depth from the shift d between two pictures. B: distance between the cameras.", ex: "" },
      { f: "chance of only good ones = g^n", says: "g: share of good points, n: how many you pick.", ex: "0.5³ = 1/8" }],
    steps: [
      card("Things jump", `<p>Two cameras side by side see the same thing at slightly different places. Near things shift a lot, far ones hardly. The shift is called <b>disparity</b>.</p>`,
        plain("F = 120 pixels, the cameras are 0.12 m apart, the shift is 12 pixels. How far is it, in m?", 1.2, "", "120 × 0.12 ÷ 12 = <b>1.2</b>.")),
      card("Who is who?", `<p>For each place on the left, find its partner on the right. Not pixel by pixel but with a small <b>patch</b>: slide it along the same row, and take the place where it differs least.</p>`,
        choice("Where does that fail?", ["At a white wall", "At a bookshelf"], 0, "All its patches look alike.")),
      card("Far is coarse", `<p>At a shift of 12, one pixel more or less means 8%. At a shift of 2, it means 50%. The error grows with the <b>square</b> of the distance.</p>`,
        choice("You want to see further. What helps?", ["Cameras closer together", "Cameras further apart"], 1, "Then everything shifts more. But near things may fall out of one picture.")),
      card("One bad apple", `<p>Lay a line through ten points, one of which is far off. Least squares bends towards it, since a <b>square</b> of a large error is huge.</p><p>With pictures, often half of the points are wrong. Then a mean of any kind is useless.</p>`,
        choice("Nine people say 3 m, one says 300. What's the mean?", ["About 33 m", "About 3 m"], 0, "The middle one of them would be 3.")),
      card("Let them vote", `<p><b>RANSAC</b>: pick the fewest points that make a guess, three for a plane. Count how many others agree. Do it hundreds of times. The guess with the most votes wins, and only its voters may refine it.</p>`,
        plain("Half of the points are good. What's the chance that three picked ones are all good?", 0.125, "", "0.5³ = <b>0.125</b>. So with 50 tries you're nearly sure to have one.")),
      card("Other ways to depth", `<ul><li>A projector throws dots, a camera sees them shift. White walls are no trouble, sunlight is.</li><li><b>Time of flight:</b> how long does light take there and back? 1 m: 6.7 ns.</li><li>A network that has seen a million photos <b>guesses</b> it from one. Good for pictures, not for safety.</li></ul>`,
        plain("Light goes 3 m there and 3 m back at 0.3 m a nanosecond. How many ns?", 20, "", "6 ÷ 0.3 = <b>20</b>.")),
      worked("how many tries?", [
        ["40% of the points lie on the floor", mine], ["Three picked ones all good: 0.4³ = 0.064", sum], ["One try fails with 0.936", sum], ["100 tries all fail: 0.936¹⁰⁰ = 0.0013", sum], ["So 100 tries are enough in 99.9% of cases", ""]]),
      ask(plain("F = 700 pixels, cameras 0.06 m apart, shift 14. How far, in m?", 3, "", "42 ÷ 14 = <b>3</b>.")),
      card("Fault finding: a wall in mid-air", `<p>Your robot stops in front of a wall that isn't there. It stands before a fence with many equal bars.</p>`,
        choice("What fools it?", ["A patch fits the next bar just as well", "The fence is too near"], 0, "Repeating patterns are as bad as white walls. If two places fit nearly alike, better say “don't know”.")),
      lab("deg-cvp2", "two eyes and a vote", `<p>Make a depth map from two pictures, then find the floor among points that say something else.</p>`),
      reading("f", "How far below the cameras is the floor by vote, in m?", "", 0.46, 0.51),
      compare("f", "the floor", 0.5, "", "The mean of all points would have said 0.36."),
      practice],
    gens: [
      () => { const F = M.pick([400, 700, 1200]), B = M.pick([0.05, 0.1, 0.12]), d = M.pick([5, 10, 20, 40]); return plain(`F = ${F} pixels, cameras ${B} m apart, shift ${d} pixels. How far, in m?`, F * B / d, "", `${r3(F * B)} ÷ ${d} = <b>${r3(F * B / d)}</b>.`); },
      () => { const F = M.pick([400, 700, 1200]), B = M.pick([0.05, 0.1]), z = M.pick([0.5, 1, 2, 5]); return plain(`F = ${F} pixels, cameras ${B} m apart. How many pixels does something shift at ${z} m?`, F * B / z, "", `${r3(F * B)} ÷ ${z} = <b>${r3(F * B / z)}</b>.`); },
      () => { const g = M.pick([0.3, 0.5, 0.7, 0.8]), n = M.pick([2, 3, 4]); return plain(`${g * 100}% of the points are good. What's the chance that ${n} picked ones are all good?`, g ** n, "", `${g}<sup>${n}</sup> = <b>${r3(g ** n)}</b>.`); },
      () => { const p = M.pick([0.05, 0.1, 0.125, 0.3]), k = M.pick([10, 20, 30]); return plain(`One try works with a chance of ${p}. What's the chance that at least one of ${k} works?`, 1 - (1 - p) ** k, "", `1 − ${r3(1 - p)}<sup>${k}</sup> = <b>${r3(1 - (1 - p) ** k)}</b>.`); },
      () => { const d = M.pick([1.5, 3, 4.5, 15]); return plain(`Light goes to a wall ${d} m away and back, at 0.3 m a nanosecond. How many ns?`, 2 * d / 0.3, "", `${2 * d} ÷ 0.3 = <b>${r3(2 * d / 0.3)}</b>.`); },
      () => { const c = [0, 1, 2, 3].map(() => M.int(20, 90)); while (c.filter((x) => x === Math.min(...c)).length > 1) c[M.int(0, 3)]++; return whole(`A patch differs from its partners by ${c.join(", ")} at a shift of 1, 2, 3 and 4. Which shift wins?`, c.indexOf(Math.min(...c)) + 1, `The smallest is ${Math.min(...c)}: a shift of <b>${c.indexOf(Math.min(...c)) + 1}</b>.`); }
    ] });

  // ---------- Unit 3 ----------
  G.add("cvp", 3, {
    icon: "🧐", summary: "Is it a face, a cat or a coat on a hook? How weak rules become a strong one, and for whom it fails.",
    formulas: [
      { f: "sum of a box = D − B − C + A", says: "Any size, four look-ups, in the integral image.", ex: "" },
      { f: "voice = ½ ln((1 − e) ÷ e)", says: "AdaBoost: how loudly a weak rule may speak.", ex: "e = 0.1: 1.1" },
      { f: "precision = right hits ÷ all hits", says: "And recall = right hits ÷ all that are there.", ex: "" }],
    steps: [
      card("Three questions", `<ul><li><b>What</b> is in the picture? Classification.</li><li><b>Where</b> is it? Detection: a box around each.</li><li><b>Which pixels</b> belong to it? Segmentation.</li></ul><p>Each is about ten times as much work as the one before.</p>`,
        choice("A robot must pick up a cup by its handle. Which one does it need?", ["Classification", "Segmentation"], 1, "“There's a cup” doesn't say where to grip.")),
      card("Numbers that help", `<p>Raw pixels change with each shadow. Better: <b>differences</b>. “Is it darker here than beside it?” stays true, in sun and in lamplight.</p><p>Such a number is called a <b>feature</b>. Today, networks find their own, and the first ones look just the same: small light-dark edges.</p>`,
        choice("The light gets twice as bright. What still holds?", ["The pixel is 87", "The eye is darker than the cheek"], 1, "Compare, don't measure.")),
      card("Any box, four look-ups", `<p>Make a table once, in which each place holds the sum of all pixels above and to its left. Then <b>any</b> rectangle costs only four numbers, whether it has 4 pixels or 40,000.</p>`,
        plain("Bottom right 95, top right 30, bottom left 40, top left 10. What's the sum of the box?", 35, "", "95 − 30 − 40 + 10 = <b>35</b>.")),
      card("Many weak ones", `<p><b>Boosting:</b> take the best simple question. Whatever it got wrong counts more now. Choose the next one. After twenty rounds, let them all vote, and the good ones louder.</p><p><b>Bagging</b> is the other way: many get different samples, and all vote equally. That's a random forest.</p>`,
        plain("A question is wrong in 10% of the cases. How loud is its voice: ½ ln(0.9 ÷ 0.1)?", 1.1, "", "½ × 2.197 = <b>1.10</b>.")),
      card("Fewer numbers", `<p>A face of 100 × 100 pixels is 10,000 numbers. But faces are all alike, so perhaps 50 are enough. <b>PCA</b> finds the directions in which they differ most. <b>LDA</b> finds those that best tell the <b>groups</b> apart.</p>`,
        choice("You want to tell cats from dogs with few numbers. Which one fits better?", ["PCA", "LDA"], 1, "The largest difference between photos may be the light, not the animal.")),
      card("Two ways to be wrong", `<p><b>Precision:</b> of all alarms, how many were true? <b>Recall:</b> of all faces, how many did it find? If you raise the limit, one goes up and the other down. Which one matters depends on what happens next.</p>`,
        plain("20 alarms, 16 of them right. There were 32 faces. What's the recall, in percent?", 50, "", "16 ÷ 32 = <b>50%</b>. The precision is 80%.")),
      card("Who is missing?", `<p>A detector knows only what it was shown. In 2018, tests found that programs which guessed gender from faces were wrong for up to 35% of darker-skinned women, but for less than 1% of lighter-skinned men.</p><p>So test with those who'll use it, and report each group by itself.</p>`,
        choice("Your detector is right for 95% of all people. What do you ask next?", ["Who are the other 5%?", "How do I get 96?"], 0, "If they're all alike in something, it isn't chance.")),
      worked("93% sounds good", [
        ["Right for 93.2% of single windows", meas], ["One small picture has 931 windows", sum], ["3 faces. The other 900 or so aren't", ""], ["If 7% of those raised an alarm: 63 ghosts", sum], ["Overlaps tidied up: still 4 ghosts beside 3 faces", meas], ["So a detector needs one false alarm in 100,000 windows, not in 20", ""]]),
      ask(plain("25 alarms, 20 of them right. What's the precision, in percent?", 80, "", "20 ÷ 25 = <b>80%</b>.")),
      card("Fault finding: perfect, until the weekend", `<p>In the lab it finds each screw. On Saturday, in sunshine, not a single one.</p>`,
        choice("Why?", ["All training pictures had the same lamp", "It needs a break"], 0, "It learned the lamp's shadow, not the screw. Vary what mustn't matter.")),
      lab("deg-cvp3", "many weak questions", `<p>Let a program choose the twenty best questions out of 1,173. Then see for whom a ready-made one fails.</p>`),
      reading("b", "How many percent are right with 20 questions?", "", 92, 94.5),
      compare("b", "with 20 questions", 93.2, "", "With one it was 81.3."),
      practice],
    gens: [
      () => { const a = M.int(5, 20), b = a + M.int(10, 40), c = a + M.int(10, 40), box = M.int(5, 60), d = box + b + c - a; return whole(`Integral image: bottom right ${d}, top right ${b}, bottom left ${c}, top left ${a}. What's the sum of the box?`, box, `${d} − ${b} − ${c} + ${a} = <b>${box}</b>.`); },
      () => { const e = M.pick([0.05, 0.1, 0.2, 0.3, 0.4]); return plain(`A question is wrong in ${e * 100}% of the cases. How loud is its voice: ½ ln((1 − e) ÷ e)?`, 0.5 * Math.log((1 - e) / e), "", `<b>${r3(0.5 * Math.log((1 - e) / e))}</b>.`); },
      () => { const n = M.pick([20, 25, 40, 50]), r = n - M.int(1, 10); return plain(`${n} alarms, ${r} of them right. What's the precision, in percent?`, 100 * r / n, "", `${r} ÷ ${n} = <b>${r3(100 * r / n)}%</b>.`); },
      () => { const n = M.pick([20, 40, 80]), r = n - M.int(2, 15); return plain(`There are ${n} faces, and ${r} were found. What's the recall, in percent?`, 100 * r / n, "", `${r} ÷ ${n} = <b>${r3(100 * r / n)}%</b>.`); },
      () => { const w = M.pick([10000, 50000, 100000]), f = M.pick([0.0001, 0.001, 0.01]); return plain(`A picture has ${w} windows, and ${f * 100}% of them raise a false alarm. How many is that?`, w * f, "", `${w} × ${f} = <b>${r3(w * f)}</b>.`); },
      () => oneOf([["What stays the same when it gets darker?", ["Which side is darker", "The brightness of a pixel"], 0, "So use differences."], ["For a cancer screening, what matters more?", ["Recall: miss nobody", "Precision"], 0, "A false alarm costs a second look. A miss costs much more."], ["What does boosting do with wrong answers?", ["They count more in the next round", "It throws them away"], 0, "It learns from its mistakes."]])
    ] });

  // ---------- Unit 4 ----------
  G.add("cvp", 4, {
    icon: "🎞️", summary: "One picture says what's there. Many say where it's going. How to follow something that keeps vanishing.",
    formulas: [
      { f: "K = doubt ÷ (doubt + noise)", says: "How far to move towards what you've just seen.", ex: "9 and 3: 0.75" },
      { f: "doubt after = (1 − K) × doubt", says: "Each look makes you surer.", ex: "" },
      { f: "best way = step cost + best way so far", says: "Viterbi: the most likely story behind the pictures.", ex: "" }],
    steps: [
      card("One picture isn't enough", `<p>A detector sees each picture for the first time. Now it finds something, now it doesn't, now it finds a ghost. A <b>tracker</b> remembers: something that was here a moment ago can't be over there now.</p>`,
        choice("A ball is found in pictures 1, 2, 4 and 5. What do you say about 3?", ["It was gone", "It was there, but not seen"], 1, "Things don't stop existing for 30 ms.")),
      card("Say it first, then look", `<p>Each round has two halves. <b>Predict:</b> it goes on as before, and I'm a bit less sure. <b>Correct:</b> I see something, move towards it, and am a bit surer.</p>`,
        plain("It was at 40 and moves 3 for each picture. Where do you look for it after 5 pictures?", 55, "", "40 + 15 = <b>55</b>.")),
      card("Whom do you trust?", `<p>If you doubt yourself a lot and the camera is good: go nearly all the way to it. If you're sure and the camera is noisy: hardly move. The <b>Kalman gain</b> does just that.</p>`,
        plain("My doubt is 9 (a variance), the camera's noise is 3. What's the gain?", 0.75, "", "9 ÷ 12 = <b>0.75</b>.")),
      card("Who is who?", `<p>Two balls cross. Now there are two points and two tracks. Give each track the nearest point, measured in its own <b>doubt</b>. And set a <b>gate</b>: whatever is too far away can't be it.</p>`,
        choice("Nothing lies within the gate. What do you do?", ["Take the nearest anyway", "Only predict, and become less sure"], 1, "The nearest one may be a ghost.")),
      card("Stories", `<p>You see wet umbrellas on Monday, none on Tuesday, wet ones on Wednesday. What was the weather? A <b>hidden Markov model</b> knows how weather changes, and how often umbrellas follow. Then it finds the most likely <b>story</b>.</p><p>The same finds out from shaky wrist data: standing, waving, standing.</p>`,
        choice("Your gesture detector says: wave wave SIT wave wave. What was it really?", ["Waving all the time", "A quick sit in between"], 0, "Nobody sits down for a tenth of a second.")),
      card("When to give up", `<p>Without a sighting, the doubt grows. When it's as large as the picture, you no longer have a track. Then say so, and start anew. Say how many pictures that takes <b>before</b> you build it.</p>`,
        choice("What's the worst a tracker can do?", ["To say “lost”", "To follow a ghost and be sure about it"], 1, "A camera that films the wall while you're falling.")),
      worked("one round", [
        ["I think: at 50, doubt 4. It moves 3", mine], ["Predict: 53. The doubt grows by 1, to 5", sum], ["I see: 57. Noise of the camera: 5", meas], ["Gain: 5 ÷ 10 = 0.5", sum], ["New: 53 + 0.5 × 4 = 55", sum], ["Doubt: 0.5 × 5 = 2.5. Surer than before", sum]]),
      ask(plain("I think 20, I see 26, the gain is 0.25. What do I think now?", 21.5, "", "20 + 0.25 × 6 = <b>21.5</b>.")),
      card("Fault finding: it swaps them", `<p>Two people walk past each other, and your labels change places.</p>`,
        choice("What helps?", ["Use speed as well as place, and their colors", "A lower limit"], 0, "At the crossing, both are at the same place. But they still walk in different directions.")),
      lab("deg-cvp4", "don't lose it", `<p>Follow two balls through ghosts, gaps and a box in the way. Then clean up an echo sensor with the same lines.</p>`),
      reading("l", "In how many of 100 films is a ball lost with the gate?", "", 3, 8),
      compare("l", "lost with the gate", 5, "", "Without it: 27."),
      practice],
    gens: [
      () => { const a = M.pick([1, 4, 9, 16]), r = M.pick([1, 4, 5]); return plain(`My doubt is ${a}, the camera's noise ${r} (variances). What's the gain?`, a / (a + r), "", `${a} ÷ ${a + r} = <b>${r3(a / (a + r))}</b>.`); },
      () => { const x = M.int(20, 60), d = M.int(2, 12), k = M.pick([0.25, 0.5, 0.75]); return plain(`I think ${x}, I see ${x + d}, the gain is ${k}. What do I think now?`, x + k * d, "", `${x} + ${k} × ${d} = <b>${r3(x + k * d)}</b>.`); },
      () => { const a = M.pick([2, 4, 8]), k = M.pick([0.25, 0.5, 0.8]); return plain(`My doubt was ${a}, and the gain ${k}. What's my doubt after looking?`, (1 - k) * a, "", `${r3(1 - k)} × ${a} = <b>${r3((1 - k) * a)}</b>.`); },
      () => { const x = M.int(10, 80), v = M.int(2, 6), n = M.int(2, 8); return whole(`It was at ${x} and moves ${v} for each picture. Where is it after ${n} pictures without a sighting?`, x + v * n, `${x} + ${v * n} = <b>${x + v * n}</b>.`); },
      () => { const s = M.pick([2, 3, 5]), n = M.pick([1, 3, 6, 8]); return choice(`My doubt is a spread of ${s} pixels, the gate is 4 spreads. A point lies ${s * n} pixels away. May I take it?`, ["Yes", "No"], n <= 4 ? 0 : 1, `${s * n} ÷ ${s} = ${n} spreads.`); },
      () => oneOf([["What does prediction do to your doubt?", ["It grows", "It shrinks"], 0, "Time passes, and anything may happen."], ["What does a sighting do to it?", ["It shrinks", "It grows"], 0, "Even a noisy one helps a little."], ["Which one knows about order in time?", ["A hidden Markov model", "PCA"], 0, "Which state follows which."]])
    ] });
})();
