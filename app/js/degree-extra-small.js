// Degree extras, group 4: biosensors, photonics, quantum computing, microfluidics, nanofabrication and microscopy (themes from Southampton). Topics our own.
// Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table, hide } = EB.DEGREE.kit;

  // ===== Biosensors and Diagnostics =====
  G.add("bsd", 1, {
    icon: "🧪", summary: "A molecule picks out one thing from thousands. Then electronics turns that into a number.",
    formulas: [
      { f: "i = top × s ÷ (half + s)", says: "An enzyme with more and more to do: it rises, then levels off.", ex: "40 × 20 ÷ (20 + 20) = 20 µA" },
      { f: "smallest amount = 3 × wobble ÷ slope", says: "Below that, you can't tell it from plain water.", ex: "" }],
    steps: [
      card("Two halves", `<p>Each biosensor has a part that <b>recognizes</b> (an enzyme, an antibody, a strand of DNA) and a part that <b>reports</b> (electrodes, light, weight). Biology chooses, electronics counts.</p>`,
        choice("A sugar strip gives a current only with sugar, not with salt. Which half does that?", ["The enzyme", "The electrode"], 0, "The electrode alone would react to many things.")),
      card("Sugar into current", `<p>In a sugar strip, an enzyme takes electrons from the sugar and passes them to an electrode. More sugar, more electrons a second, more current: a few µA.</p>`,
        plain("5 µA through a feedback resistor of 200 kΩ. What does the amplifier put out, in V?", 1, "", "5 × 10⁻⁶ × 200,000 = <b>1 V</b>. That's the transimpedance amplifier from Year 4.")),
      card("Busy hands", `<p>An enzyme can only take so many a second. With little sugar, twice the sugar gives twice the current. With a lot, all are busy, and the curve levels off.</p>`,
        plain("top = 40 µA, half = 20 mmol/l. What current at 5 mmol/l, in µA?", 8, "", "40 × 5 ÷ 25 = <b>8</b>.")),
      card("Bend it straight", `<p>If you force a straight line through a curve, you're wrong at both ends. But <b>1 ÷ i</b> over <b>1 ÷ s</b> is a straight line. Fit that, then solve for s.</p>`,
        plain("i = 10 µA, top 40, half 20. What's s, in mmol/l?", 6.67, "", "s = half × i ÷ (top − i) = 200 ÷ 30 = <b>6.67</b>.", { tol: 0.005 })),
      card("The room joins in", `<p>Enzymes work faster when it's warm: about 3% for each degree. At 35 °C, all values would be 30% too high. So each meter has a thermometer in it.</p>`,
        plain("It reads 12 µA at 35 °C, with 3% for each degree above 25. What would it be at 25 °C, in µA?", 9.23, "", "12 ÷ 1.3 = <b>9.23</b>.", { tol: 0.005 })),
      card("Is it water?", `<p>Measure plain water many times. It wobbles. Only what lies more than <b>three wobbles</b> above it counts as found. That's the <b>limit of detection</b>.</p>`,
        plain("Water wobbles by 0.03 µA. The slope is 0.9 µA for each mmol/l. What's the limit, in mmol/l?", 0.1, "", "3 × 0.03 ÷ 0.9 = <b>0.1</b>.")),
      worked("from drop to number", [
        ["The curve is read from 4 to 6 s, after the spike: 6.9 µA", meas], ["At 32 °C: 6.9 ÷ 1.21 = 5.70 µA", sum], ["Fitted from known drops, for this moment: top 16.4 µA, half 20", meas], ["s = 20 × 5.70 ÷ (16.4 − 5.70) = 10.7 mmol/l", sum], ["Real meters must be within 15% almost always", sheet]]),
      ask(plain("top = 30 µA, half = 10 mmol/l. What current at 20 mmol/l, in µA?", 20, "", "30 × 20 ÷ 30 = <b>20</b>.")),
      card("Fault finding: right in the lab, wrong on the hill", `<p>Your make-believe meter is perfect on the desk. On a cold hill, all values are a third too low.</p>`,
        choice("What's missing?", ["The correction for warmth", "A better enzyme"], 0, "10 °C colder: 30% less current.")),
      lab("deg-bsd1", "a sugar meter, make-believe", `<p>The program plays strip and drop. You write the meter. No blood anywhere.</p>`),
      reading("s", "The mean error with curve and warmth taken out, in %?", "%", 0.5, 1),
      compare("s", "mean error", 0.7, "%", "Before, it was about 33. Two lines of code, no new hardware."),
      practice],
    gens: [
      () => { const t = M.pick([20, 30, 40]), h = M.pick([10, 15, 20]), s = M.pick([4, 5, 10, 20]); return plain(`top = ${t} µA, half = ${h} mmol/l. What current at ${s} mmol/l, in µA?`, t * s / (h + s), "", `${t} × ${s} ÷ ${h + s} = <b>${r3(t * s / (h + s))}</b>.`); },
      () => { const t = 40, h = M.pick([10, 20]), i = M.pick([4, 8, 10, 15]); return plain(`i = ${i} µA, top ${t}, half ${h}. What's s, in mmol/l?`, h * i / (t - i), "", `${h} × ${i} ÷ ${t - i} = <b>${r3(h * i / (t - i))}</b>.`); },
      () => { const w = M.pick([0.02, 0.05, 0.1]), k = M.pick([0.5, 1.5, 3]); return plain(`Water wobbles by ${w} µA, the slope is ${k} µA for each mmol/l. What's the limit of detection, in mmol/l?`, 3 * w / k, "", `3 × ${w} ÷ ${k} = <b>${r3(3 * w / k)}</b>.`); },
      () => { const i = M.pick([6, 9, 12]), d = M.pick([5, 10]), up = M.pick([1, -1]); const f = 1 + 0.03 * d * up; return plain(`${i} µA at ${25 + d * up} °C, with 3% for each degree. What would it be at 25 °C, in µA?`, i / f, "", `${i} ÷ ${r3(f)} = <b>${r3(i / f)}</b>.`); }
    ] });

  G.add("bsd", 2, {
    icon: "🔴", summary: "One line or two: tests that catch a molecule between two hands, and tests that count copies.",
    formulas: [
      { f: "bound = c ÷ (c + K)", says: "K is the amount at which half of all hands are full. Small K: a firm grip.", ex: "c = K → 50%" },
      { f: "copies = start × 2ⁿ", says: "PCR doubles DNA in each round.", ex: "10 × 2³⁰ = 10 billion" }],
    steps: [
      card("Antibodies", `<p>An <b>antibody</b> is a protein that holds on to one shape only, like a key to its lock. Animals and cell cultures make them for almost any shape you want.</p>`,
        choice("K is 1 nmol/l for one antibody and 100 for another. Which holds more firmly?", ["The one with 1", "The one with 100"], 0, "It's half full with a hundredth of the amount.")),
      card("A sandwich", `<p>A home test for a virus: gold dots with antibodies float along a paper strip. If the virus is there, it sticks to a gold dot. At the <b>test line</b>, a second antibody holds the virus. Gold piles up: a red line.</p>`,
        choice("Why does it need two different antibodies?", ["One carries the color, one holds it at the line", "In case one breaks"], 0, "Only the virus joins the two. No virus, no line.")),
      card("The other line", `<p>The <b>control line</b> catches the gold dots themselves, virus or not. If it's missing, the liquid never got there.</p>`,
        choice("Test line red, control line missing. What does the test say?", ["Nothing: it's invalid", "Positive"], 0, "A test must first prove that it works.")),
      card("Too much of a good thing", `<p>With a <b>huge</b> amount of virus, every gold dot is full, and so is every hand at the line, each with a virus of its own. No sandwich, a pale line. The <b>hook effect</b>. The cure: thin it down and test again.</p>`,
        choice("Which would show it?", ["Diluted ten times, the line gets darker", "It stays the same"], 0, "Otherwise, thinner always means paler.")),
      card("Copy, don't search", `<p><b>PCR</b> copies one piece of DNA by heating and cooling. Each round doubles it. After 30 rounds, ten pieces are ten billion.</p>`,
        whole("1 piece, 10 rounds. How many?", 1024, "2¹⁰ = <b>1,024</b>.")),
      card("The round when it glows", `<p>A dye glows with each copy. The earlier it shows, the more there was at the start. <b>3.3 rounds</b> earlier means ten times as much.</p>`,
        whole("Sample A glows after 20 rounds, B after 25. How many times as much was in A?", 32, "5 rounds: 2⁵ = <b>32</b>.")),
      worked("read a line with a phone", [
        ["Photo: the paper has 200 out of 255, the line 150", meas], ["Darkness of the line: 1 − 150 ÷ 200 = 25%", sum], ["The control line: 40%. Ratio 0.625: that takes out light and camera", sum], ["Compare it with lines from known amounts", mine], ["Report “weak, medium, strong”, not a number with three digits", ""]]),
      ask(plain("c = 3 nmol/l, K = 1 nmol/l. How many % of the hands are full?", 75, "", "3 ÷ 4 = <b>75%</b>.")),
      card("Fault finding: everything is positive", `<p>Today, all PCR samples glow, even plain water.</p>`,
        choice("What's the likely cause?", ["Copies from yesterday have got into today's tubes", "All water is ill"], 0, "Billions of copies fly around. Labs use separate rooms, and always test water along.")),
      practice],
    gens: [
      () => { const k = M.pick([1, 2, 5]), m = M.pick([1, 3, 4, 9]); return plain(`c = ${k * m}, K = ${k} nmol/l. How many % of the hands are full?`, 100 * m / (m + 1), "", `${k * m} ÷ ${k * m + k} = <b>${r3(100 * m / (m + 1))}%</b>.`); },
      () => { const a = M.pick([1, 5, 10]), n = M.pick([5, 8, 10]); return whole(`${a} pieces of DNA, ${n} rounds of doubling. How many?`, a * 2 ** n, `${a} × 2^${n} = <b>${a * 2 ** n}</b>.`); },
      () => { const a = M.pick([18, 20, 22]), d = M.pick([1, 2, 3, 4, 6]); return whole(`One sample glows after ${a} rounds, another after ${a + d}. How many times as much was in the first?`, 2 ** d, `2^${d} = <b>${2 ** d}</b>.`); },
      () => oneOf([["The control line is missing. What now?", ["Take a new test", "Call it negative"], 0, "It didn't work."], ["What does a small K mean?", ["A firm grip", "A slow test"], 0, "Half full with very little."], ["Why test plain water along with the samples?", ["To see if the test finds things that aren't there", "To clean the machine"], 0, "A blank is part of every measurement."]])
    ] });

  G.add("bsd", 3, {
    icon: "⚖️", summary: "A test says yes. How likely is it true? It depends on something that isn't on the box.",
    formulas: [
      { f: "sensitivity = found ÷ all who have it", says: "How many it catches.", ex: "" },
      { f: "true if positive = true yes ÷ all yes", says: "What you want to know. It depends on how common it is.", ex: "" }],
    steps: [
      card("Two ways to be wrong", `<p>A test can miss somebody (<b>false negative</b>), or raise a false alarm (<b>false positive</b>). <b>Sensitivity</b> is about the first, <b>specificity</b> about the second.</p>`,
        plain("Of 80 people who have it, the test finds 72. How high is its sensitivity, in %?", 90, "", "72 ÷ 80 = <b>90%</b>.")),
      card("Count people, not percent", `<p>1,000 people, 10 have it. The test finds 90% of them: 9. It gives a false alarm for 5% of the other 990: about 50. So of 59 who hear “yes”, only 9 have it.</p>`,
        plain("9 true and 50 false alarms. How many % of the “yes” are true?", 15.3, "", "9 ÷ 59 = <b>15.3%</b>. From a test that's “90% sure”.", { tol: 0.01 })),
      card("Test again", `<p>A second, <b>different</b> test for those 59: of the 9, it finds 8. Of the 50, it alarms 2 or 3. Now three in four are right.</p>`,
        choice("Why should the second test be a different one?", ["The same would make the same mistakes", "It's cheaper"], 0, "Two guards only help if they err for different reasons.")),
      card("Move the line", `<p>Where does “yes” begin? A low threshold catches all and alarms often. A high one is calm and misses some. You can't have both, only choose. What does a miss cost? What does an alarm?</p>`,
        choice("A smoke alarm. Which mistake is worse?", ["A miss", "A false alarm"], 0, "So it's touchy, and sometimes toast sets it off.")),
      card("From watch to medicine", `<p>A fitness watch may estimate. As soon as something claims to <b>find or treat</b> an illness, it's a medical device: with studies, checks and a mark (CE or UKCA). Your builds are for props and learning, and you say so.</p>`,
        choice("Your bracelet shows a pulse. What may you write on it?", ["“For fun, not for health”", "“Warns of heart attacks”"], 0, "The second one would be a claim that somebody might rely on.")),
      card("Whose data?", `<p>Pulse, sleep and place say a lot about somebody. Store as little as you can, on the device, and ask first. In Britain and the EU, health data has special protection by law.</p>`,
        choice("Your team badge could log everyone's pulse. A good plan?", ["Show it live, store nothing", "Log it, one never knows"], 0, "What isn't stored can't leak.")),
      worked("a fall alarm, in numbers", [
        ["1 real fall a month. The band finds 95%", mine], ["It judges 2,000 movements a month, and errs in 0.5% of them", meas], ["False alarms: 2,000 × 0.005 = 10 a month", sum], ["So of 11 alarms, one is real: 9%", sum], ["The cure: “Are you OK?” with 20 seconds to answer. 9 of 10 false ones go away", mine]]),
      ask(plain("2,000 people, 1% have it. The test finds all of them, and gives a false alarm for 2% of the rest. How many % of the “yes” are true?", 33.6, "", "20 true, 1,980 × 0.02 = 39.6 false. 20 ÷ 59.6 = <b>33.6%</b>.", { tol: 0.01 })),
      card("Fault finding: 99% right, and useless", `<p>Someone shows you a program that finds a rare illness, “99% right”. Only 1% of people have it.</p>`,
        choice("What's the simplest program that is 99% right?", ["It always says “no”", "A large neural net"], 0, "So ask how many of the ill it finds, never just “how often right”.")),
      practice],
    gens: [
      () => { const n = M.pick([50, 80, 200]), p = M.pick([70, 80, 90, 95]); return plain(`Of ${n} people who have it, the test finds ${r3(n * p / 100)}. How high is the sensitivity, in %?`, p, "", `${r3(n * p / 100)} ÷ ${n} = <b>${p}%</b>.`); },
      () => { const t = M.pick([5, 9, 20, 45]), f = M.pick([5, 11, 30, 80]); return plain(`${t} true alarms and ${f} false ones. How many % of the alarms are true?`, 100 * t / (t + f), "", `${t} ÷ ${t + f} = <b>${r3(100 * t / (t + f))}%</b>.`); },
      () => { const n = M.pick([1000, 5000]), p = M.pick([1, 2, 10]), f = M.pick([1, 2, 5]); const h = n * (100 - p) / 100; return plain(`${n} people, ${p}% have it. False alarms for ${f}% of the rest. How many false alarms?`, h * f / 100, "", `${h} × ${f / 100} = <b>${r3(h * f / 100)}</b>.`); },
      () => oneOf([["You lower the threshold. What happens?", ["Fewer misses, more false alarms", "Fewer of both"], 0, "It's a trade."], ["Something is very rare. What are most alarms?", ["False", "True"], 0, "There are so many healthy people to be wrong about."], ["When does a gadget become a medical device?", ["When it claims to find or treat an illness", "When it has a sensor"], 0, "The claim counts."]])
    ] });

  // ===== Photonics =====
  G.add("pho", 1, {
    icon: "🪞", summary: "Light is a wave. Let it meet itself, and thin clear layers become a mirror, or make a shine go away.",
    formulas: [
      { f: "R = ((n₁ − n₂) ÷ (n₁ + n₂))²", says: "Share of light sent back at a border.", ex: "air to glass: 4.3%" },
      { f: "quarter layer = λ ÷ (4 n)", says: "There and back makes half a wave.", ex: "550 ÷ (4 × 1.38) = 100 nm" }],
    steps: [
      card("Slower in glass", `<p>In glass, light is 1.52 times slower than in air: its <b>refractive index</b> n is 1.52. Its waves get shorter by the same factor. The color stays, since the beat stays.</p>`,
        plain("Green light of 550 nm enters glass with n = 1.52. How long is its wave in there, in nm?", 361.8, "", "550 ÷ 1.52 = <b>362 nm</b>.", { tol: 0.005 })),
      card("4% at each border", `<p>Wherever n jumps, some light turns back. Glass: 4.3% at each side. A camera lens with 10 pieces of glass has 20 such borders.</p>`,
        plain("20 borders, 4.3% lost at each. How many % get through?", 41.5, "", "0.957²⁰ = <b>41.5%</b>. That's why lenses are coated.", { tol: 0.01 })),
      card("Light minus light", `<p>Put a thin layer on the glass. Now light comes back from its top <b>and</b> its bottom. If the second one lags by half a wave, crest meets trough: they cancel. The light isn't lost. It goes <b>through</b> instead.</p>`,
        choice("How thick must the layer be, for half a wave of lag there and back?", ["A quarter of a wave", "Half a wave"], 0, "Down and up: two quarters.")),
      card("Purple glasses", `<p>It fits only one color exactly. For green, the shine is gone. Some red and blue stay: that's the purple gleam on lenses. Several layers cover more colors.</p>`,
        plain("A quarter layer with n = 1.38 for infrared at 940 nm. How many nm thick?", 170.3, "", "940 ÷ 5.52 = <b>170</b>.", { tol: 0.005 })),
      card("The other way round", `<p>Now stack layers of high and low n, each a quarter wave. All the small echoes come back <b>in step</b>. Eight pairs send back 99.9%: more than any metal. Lasers are built between two such mirrors.</p>`,
        choice("What does such a mirror do with a color far from its own?", ["Lets much of it through", "Reflects it just as well"], 0, "It's a mirror for one band only. Beetles and butterflies do the same.")),
      card("Tilt it", `<p>Seen from the side, the path through the layer changes so that the lag gets <b>smaller</b>, and shorter waves fit. So the color moves toward <b>blue</b>. That's how you tell colors made by layers from paint.</p>`,
        choice("A banknote shows green from above and blue from the side. Which is it?", ["Thin layers", "Paint"], 0, "Hard to copy with a printer. That's the point.")),
      worked("a coating by hand", [
        ["Air 1, layer 1.38, glass 1.52", sheet], ["Top: (0.38 ÷ 2.38)² = 2.55%. As a wave: 0.160", sum], ["Bottom: (0.14 ÷ 2.90)². As a wave: 0.048", sum], ["Half a wave late, so subtract: 0.160 − 0.048 = 0.111", sum], ["Squared: 1.2%. The exact sum gives 1.26. Bare glass: 4.26%", sum]]),
      ask(plain("From air into a plastic with n = 1.6. How many % come back?", 5.33, "", "(0.6 ÷ 2.6)² = <b>5.33%</b>.", { tol: 0.005 })),
      card("Fault finding: a gleam that won't go", `<p>Your clear box shines so much that nobody can read the display behind it. Coating it isn't possible at home.</p>`,
        choice("What helps without any coating?", ["Glue the display to the window with clear gel", "Thicker plastic"], 0, "The jump from plastic to air and back is gone, so two borders fewer. Phones do that.")),
      lab("deg-pho1", "a mirror made of glass", `<p>Work out what comes back from any stack of thin layers. Then build a mirror, and a filter for one color.</p>`),
      reading("s", "How many % does the lens coating send back at 550 nm?", "%", 1.2, 1.32),
      compare("s", "coated glass", 1.26, "%", "Bare glass: 4.26. A single layer takes away more than two thirds."),
      practice],
    gens: [
      () => { const n = M.pick([1.33, 1.5, 1.6, 2, 2.4]); const v = 100 * ((n - 1) / (n + 1)) ** 2; return plain(`From air into something with n = ${n}. How many % come back?`, v, "", `(${r3(n - 1)} ÷ ${r3(n + 1)})² = <b>${r3(v)}%</b>.`); },
      () => { const l = M.pick([450, 532, 650, 850]), n = M.pick([1.38, 1.46, 2]); return plain(`A quarter layer for ${l} nm, with n = ${n}. How many nm thick?`, l / 4 / n, "", `${l} ÷ (4 × ${n}) = <b>${r3(l / 4 / n)}</b>.`); },
      () => { const b = M.pick([4, 8, 12]), p = M.pick([1, 4]); return plain(`${b} borders, ${p}% lost at each. How many % get through?`, 100 * (1 - p / 100) ** b, "", `${1 - p / 100}^${b} = <b>${r3(100 * (1 - p / 100) ** b)}%</b>.`); },
      () => { const l = M.pick([500, 600, 650]), n = M.pick([1.33, 1.5, 2]); return plain(`Light of ${l} nm enters something with n = ${n}. How long is its wave there, in nm?`, l / n, "", `${l} ÷ ${n} = <b>${r3(l / n)}</b>.`); }
    ] });

  G.add("pho", 2, {
    icon: "🧵", summary: "Light on a thread of glass: why it stays inside, how far it gets, and how much it carries.",
    formulas: [
      { f: "sin(c) = n₂ ÷ n₁", says: "Beyond this angle, all light stays inside.", ex: "1 ÷ 1.5 → 41.8°" },
      { f: "budget in dB = sent − needed", says: "Shared out over fiber, plugs and a reserve.", ex: "" }],
    steps: [
      card("It can't get out", `<p>Coming from glass at a flat angle, light can't leave: it's mirrored <b>completely</b>, better than by any metal. This is <b>total internal reflection</b>. Dive, look up at a flat angle, and the water's surface is a mirror.</p>`,
        plain("n₁ = 2, outside air. From which angle on (to the upright) does all light stay inside, in degrees?", 30, "", "sin(c) = 0.5: <b>30°</b>.")),
      card("Core and coat", `<p>A <b>glass fiber</b> has a core with a slightly higher n than the glass around it. The coat keeps dirt and fingers away from the border where the light turns.</p>`,
        choice("Bend a fiber sharply. What happens?", ["The angle gets too steep, and light leaks out", "Nothing"], 0, "Keep to the smallest radius that the maker allows, often 15 to 30 mm.")),
      card("0.2 dB", `<p>The best glass loses <b>0.2 dB</b> for each km, at 1,550 nm. After 50 km, a tenth of the light is left. Window glass would be dark after a few metres.</p>`,
        plain("A fiber loses 0.2 dB/km. How many km until only 1% is left?", 100, "", "1% is −20 dB. 20 ÷ 0.2 = <b>100 km</b>.")),
      card("Many ways are bad", `<p>In a thick core, light can go straight or zigzag. The zigzag takes longer, so sharp pulses smear out. A core of 9 µm allows <b>one</b> way only: <b>single mode</b>, for long ways. Plastic fiber of 1 mm is for toys, cars and hi-fi.</p>`,
        choice("A cable under the sea. Which fiber?", ["Single mode", "1 mm plastic"], 0, "Both a small loss and no smear.")),
      card("Colors side by side", `<p>One fiber can carry 80 colors at once, each with its own data. They don't disturb each other. That's how one thread carries many millions of video calls.</p>`,
        whole("80 colors, 400 Gbit/s each. How many Tbit/s?", 32, "80 × 0.4 = <b>32</b>.")),
      card("Fiber as a sensor", `<p>Write a fine stripe pattern into the core, and it reflects one color only: a <b>Bragg grating</b>. Stretch it, and the color moves. Bridges and plane wings are full of them. No current, no sparks.</p>`,
        plain("The color moves by 1.2 pm for each millionth of stretch. It moved by 0.6 nm. How many millionths?", 500, "", "600 pm ÷ 1.2 = <b>500</b>.")),
      worked("will it reach?", [
        ["Sent: 0 dBm (1 mW). Needed: −24 dBm", sheet], ["Budget: 24 dB", sum], ["60 km × 0.22 = 13.2 dB. 4 plugs × 0.3 = 1.2. 10 splices × 0.1 = 1", sum], ["Together 15.4. Reserve: 8.6 dB", sum], ["Good practice asks for 3 to 6. It reaches", ""]]),
      ask(plain("Budget 20 dB, reserve 4, plugs 1. The fiber loses 0.3 dB/km. How many km?", 50, "", "15 ÷ 0.3 = <b>50</b>.")),
      card("Fault finding: no light, new plug", `<p>A fresh link loses 6 dB more than planned. The plugs look clean to the eye.</p>`,
        choice("The most common cause?", ["A speck of dust on the plug's end", "Wrong glass"], 0, "The core is 9 µm wide. Clean it, look with a fiber scope, and <b>never</b> look into it with your eye: infrared can't be seen, but it can burn.")),
      practice],
    gens: [
      () => { const a = M.pick([[1.5, 1, 41.8], [1.33, 1, 48.8], [2, 1, 30], [1.6, 1, 38.7]]); return plain(`n = ${a[0]} inside, air outside. From which angle on does all light stay inside, in degrees?`, Math.asin(1 / a[0]) * 180 / PI, "", `sin(c) = 1 ÷ ${a[0]}: <b>${r3(Math.asin(1 / a[0]) * 180 / PI)}°</b>.`); },
      () => { const l = M.pick([10, 25, 80]), k = M.pick([0.2, 0.25, 0.4]); return plain(`${l} km of fiber, ${k} dB/km. How many dB are lost?`, l * k, "", `${l} × ${k} = <b>${r3(l * k)}</b>.`); },
      () => { const b = M.pick([18, 24, 28]), r = M.pick([3, 6]), k = M.pick([0.2, 0.25, 0.3]); return plain(`Budget ${b} dB, reserve ${r}. The fiber loses ${k} dB/km. How many km?`, (b - r) / k, "", `${b - r} ÷ ${k} = <b>${r3((b - r) / k)}</b>.`); },
      () => { const n = M.pick([16, 40, 80]), g = M.pick([10, 100, 200]); return plain(`${n} colors, ${g} Gbit/s each. How many Gbit/s together?`, n * g, "", `<b>${n * g}</b>.`); }
    ] });

  G.add("pho", 3, {
    icon: "✨", summary: "One photon in, one electron out, and back again: diodes, lasers, and how strong is too strong.",
    formulas: [
      { f: "E in eV = 1,240 ÷ λ in nm", says: "Energy of one photon.", ex: "620 nm → 2 eV" },
      { f: "A per W = share × λ ÷ 1,240", says: "Current from a photodiode for each watt of light.", ex: "" }],
    steps: [
      card("Color is energy", `<p>Light comes in portions: <b>photons</b>. Blue ones carry more energy than red ones. That's also why a blue LED needs about 3 V and a red one 2.</p>`,
        plain("How many eV has a photon of 400 nm?", 3.1, "", "1,240 ÷ 400 = <b>3.1</b>.")),
      card("Too weak to knock one loose", `<p>Silicon needs 1.12 eV to set an electron free. Photons with less pass through as if it were glass.</p>`,
        plain("Up to which wave length can silicon see, in nm?", 1107, "", "1,240 ÷ 1.12 = <b>1,107</b>. For fibers at 1,550 nm, you need another material (InGaAs).", { tol: 0.005 })),
      card("Count them", `<p>If each photon sets one electron free, 1 W of light at 1,240 nm gives exactly 1 A. At 620 nm, the photons are twice as strong, so there are half as many: 0.5 A.</p>`,
        plain("80% of the photons at 620 nm count. How many A for each W?", 0.4, "", "0.8 × 620 ÷ 1,240 = <b>0.4</b>.")),
      card("Light that brings more light", `<p>A photon can make an excited atom give off a <b>twin</b>: same color, same step, same way. Put that between two mirrors, pump in enough energy, and it avalanches: a <b>laser</b>. Below a certain current, a laser diode is just a weak LED.</p>`,
        plain("A laser diode starts at 20 mA, then gives 0.8 mW for each mA. How many mW at 45 mA?", 20, "", "25 × 0.8 = <b>20</b>.")),
      card("Why 5 mW can blind", `<p>A lamp spreads its light. A laser goes in as a parallel beam, and your eye focuses it onto a dot of about 20 µm. There, 1 mW is stronger than the sun's picture.</p>`,
        choice("What do you buy for a prop that points at people?", ["LEDs, no laser", "A 5 mW laser"], 0, "Class 1 or none near faces. Many cheap pointers are stronger than their label says.")),
      card("Light on a chip", `<p>Silicon guides light at 1,550 nm like a tiny fiber, a third of a µm wide. With rings and forks, chips switch and mix light: in data centers, and in laser radar.</p>`,
        choice("Why use light between two chips?", ["Many bits over a distance, with little heat", "It looks modern"], 0, "Copper loses more the faster you go.")),
      worked("a light barrier over 10 metres", [
        ["LED: 940 nm, 20 mW, in a cone of ±10°", sheet], ["At 10 m that's a disk with a radius of 1.76 m, or 9.8 m²", sum], ["A photodiode of 7 mm² catches 20 mW × 7×10⁻⁶ ÷ 9.8 = 14 nW", sum], ["At 0.6 A/W: 8.6 nA. Room light brings µA", sum], ["So blink at 38 kHz and let only that beat through. A lens in front helps a hundredfold", mine]]),
      ask(plain("A photodiode gives 0.5 A for each W. It delivers 2 µA. How many µW fall on it?", 4, "", "2 ÷ 0.5 = <b>4</b>.")),
      card("Fault finding: the diode died", `<p>Your laser diode ran at 60 mA from a 5 V supply with a resistor. When you switched the bench supply off and on, it became a weak LED.</p>`,
        choice("What killed it?", ["A spike of a few µs", "Age"], 0, "Its end mirrors burn at once. A soft start and a constant-current driver protect it.")),
      practice],
    gens: [
      () => { const l = M.pick([310, 450, 620, 940, 1550]); return plain(`How many eV has a photon of ${l} nm?`, 1240 / l, "", `1,240 ÷ ${l} = <b>${r3(1240 / l)}</b>.`); },
      () => { const l = M.pick([620, 850, 930]), q = M.pick([60, 80, 90]); return plain(`${q}% of the photons at ${l} nm count. How many A for each W?`, q / 100 * l / 1240, "", `${q / 100} × ${l} ÷ 1,240 = <b>${r3(q / 100 * l / 1240)}</b>.`); },
      () => { const t = M.pick([15, 20, 30]), i = M.pick([10, 20, 30]), s = M.pick([0.5, 0.8, 1]); return plain(`A laser diode starts at ${t} mA, then gives ${s} mW for each mA. How many mW at ${t + i} mA?`, i * s, "", `${i} × ${s} = <b>${r3(i * s)}</b>.`); },
      () => oneOf([["Which photon carries more energy?", ["Blue", "Red"], 0, "Shorter wave, more energy."], ["Why can't silicon see 1,550 nm?", ["The photons are too weak to free an electron", "They're too many"], 0, "0.8 eV, and it needs 1.12."], ["What makes laser light dangerous to eyes?", ["It's focused onto a tiny dot", "Its color"], 0, "Even a mW or two can hurt."]])
    ] });

  // ===== Introduction to Quantum Computing =====
  G.add("qco", 1, {
    icon: "🎲", summary: "A qubit is two numbers. They may be negative, and that changes everything.",
    formulas: [
      { f: "chance = |number|²", says: "You never see the numbers themselves, only 0 or 1, with these odds.", ex: "0.6² = 36%" },
      { f: "|a|² + |b|² = 1", says: "Together always 100%.", ex: "0.36 + 0.64" }],
    steps: [
      card("Two numbers", `<p>A bit is 0 or 1. A <b>qubit</b> is described by two numbers: one for 0, one for 1. Their squares are the odds of what you'll see. In general, they're complex numbers, as in AC sums.</p>`,
        plain("The number for 1 is 0.6. How likely do you see a 1, in %?", 36, "", "0.6² = <b>36%</b>. And 0: 64%.")),
      card("Looking ends it", `<p>If you look, you get 0 or 1, and from then on it <b>is</b> that. You can't look twice at the same state. So you run the whole thing a thousand times and count.</p>`,
        choice("You looked and saw 1. You look again at once. What do you see?", ["1", "36% again"], 0, "The state is now simply 1.")),
      card("Half and half", `<p>The gate <b>H</b> turns 0 into “half and half”: both numbers are 0.707. Like tossing a coin. But then comes the difference.</p>`,
        plain("Both numbers are the same, and the chances must add up to 100%. How large is each number?", 0.707, "", "√0.5 = <b>0.707</b>.", { tol: 0.003 })),
      card("Undo a coin", `<p>H <b>again</b>, and it's surely 0. No coin does that. From 1, H makes 0.707 and <b>−0.707</b>. The two ways to “1” have opposite signs and cancel. That's <b>interference</b>, like light in thin layers.</p>`,
        choice("Where does a quantum computer get its strength?", ["Wrong answers cancel, right ones add up", "It tries everything and picks the best"], 0, "The second one is what newspapers write. But looking gives only one result, by chance.")),
      card("Signs you can't see", `<p>The gate <b>Z</b> turns the sign of the number for 1. The odds stay just the same: (−0.707)² is also 0.5. But after another H, it shows: now you surely see a 1.</p>`,
        choice("H, then Z, then H, starting from 0. What do you see?", ["Always 1", "Half and half"], 0, "The sign was there all along.")),
      card("What is it, really?", `<p>A qubit can be the energy of a tiny cooled circuit (LC, without resistance), one held atom, or the turn of a photon's wave. All are analog things that want to be left alone.</p>`,
        choice("Why is such a circuit cooled to 0.01 degrees above absolute zero?", ["Warmth would flip it", "To save power"], 0, "At 5 GHz, one portion of energy is tiny. Even 1 K is a storm.")),
      worked("H twice", [
        ["Start: (1, 0)", mine], ["H: (1 + 0, 1 − 0) × 0.707 = (0.707, 0.707)", sum], ["Odds: 50% and 50%", sum], ["H again: (0.707 + 0.707, 0.707 − 0.707) × 0.707 = (1, 0)", sum], ["Surely 0. The two ways to 1 have cancelled", ""]]),
      ask(plain("The numbers are 0.8 and −0.6. How likely do you see a 1, in %?", 36, "", "(−0.6)² = <b>36%</b>. The sign doesn't show.")),
      card("Fault finding: always half", `<p>Your circuit is H, H, and should give 0 every time. On the real machine, you see 0 in 97% of the runs.</p>`,
        choice("What's that?", ["Slips of the gates and of the reading", "A wrong theory"], 0, "Your simulator is perfect. Real qubits aren't.")),
      practice],
    gens: [
      () => { const a = M.pick([0.1, 0.3, 0.5, 0.6, 0.8, 0.9]); return plain(`The number for 1 is ${M.pick(["", "−"])}${a}. How likely do you see a 1, in %?`, 100 * a * a, "", `${a}² = <b>${r3(100 * a * a)}%</b>.`); },
      () => { const p = M.pick([4, 9, 25, 49, 64]); return plain(`You see a 1 in ${p}% of the runs. How large is its number (without the sign)?`, Math.sqrt(p / 100), "", `√${p / 100} = <b>${r3(Math.sqrt(p / 100))}</b>.`); },
      () => { const s = M.pick([["H, H", 0], ["H, Z, H", 1], ["X", 1], ["X, X", 0], ["H", 2], ["Z", 0], ["X, H", 2]]); return choice(`Start at 0, then ${s[0]}. What do you see?`, ["Always 0", "Always 1", "Half and half"], s[1], "Work with the two numbers: X swaps them, Z turns the second one's sign, H mixes them."); },
      () => { const n = M.pick([100, 400, 1000]), p = M.pick([10, 36, 50]); return plain(`${n} runs, and a 1 comes with ${p}%. How many 1s do you expect?`, n * p / 100, "", `<b>${r3(n * p / 100)}</b>, give or take ${r3(Math.sqrt(n * p / 100 * (1 - p / 100)))}.`); }
    ] });

  G.add("qco", 2, {
    icon: "🔍", summary: "Several qubits, linked, and one real trick: find the needle with far fewer looks.",
    formulas: [
      { f: "numbers = 2ⁿ", says: "To describe n qubits.", ex: "10 → 1,024" },
      { f: "rounds = π ÷ 4 × √N", says: "Grover's search among N. By hand: N ÷ 2 on average.", ex: "N = 64 → 6" }],
    steps: [
      card("Eight numbers", `<p>Two bits have 4 patterns, three have 8. Three qubits need <b>one number for each pattern</b>. With 50, that's more than a million billion. No memory on Earth holds that easily.</p>`,
        whole("How many numbers describe 6 qubits?", 64, "2⁶ = <b>64</b>.")),
      card("If this, then that", `<p>The gate <b>CNOT</b> flips the second qubit only if the first is 1. After an H on the first, you get 00 and 11, half each, and <b>never</b> 01 or 10.</p>`,
        choice("You look at the first and see 1. What's the second?", ["Surely 1", "Half and half"], 0, "They're <b>entangled</b>: neither has a state of its own.")),
      card("No telephone", `<p>Take the two far apart. Look at one, and you know the other. But you can't <b>choose</b> what you see, so you can't send a message that way. Not even a short one.</p>`,
        choice("What does your friend with the other qubit notice when you look at yours?", ["Nothing", "A jerk"], 0, "To them, it's 50/50 before and after. Only when you compare lists do you see the link.")),
      card("Mark, don't tell", `<p>A search: a function says “yes” for one of N patterns. On a quantum computer, it turns the <b>sign</b> of that number. You can't see that yet. Now <b>mirror all numbers at their mean</b>, and the marked one grows.</p>`,
        plain("Four numbers: 0.5, 0.5, 0.5, −0.5. What's their mean?", 0.25, "", "1 ÷ 4 = <b>0.25</b>. Mirrored: 0, 0, 0 and 1. Found with a single question.")),
      card("Then stop", `<p>Each round lets it grow, up to about √N rounds. After that it <b>shrinks again</b>. More work makes it worse: that's new for a computer.</p>`,
        plain("N = 1,024. How many rounds, by the formula?", 25.1, "", "0.785 × 32 = <b>25</b>. By hand: 512 on average.", { tol: 0.01 })),
      card("Only for some things", `<p>There are few such tricks. Shor's splits large numbers and so breaks old encryption. Chemistry could gain much. For spreadsheets, games and most of AI, there's no known gain.</p>`,
        choice("Will it replace your PC?", ["No, it would be a helper for special jobs", "Yes, soon"], 0, "Like a graphics card, only stranger and colder.")),
      worked("one round for 8 patterns", [
        ["All 0.354. The marked one: −0.354", sum], ["Mean: (7 × 0.354 − 0.354) ÷ 8 = 0.265", sum], ["Mirrored: 2 × 0.265 − 0.354 = 0.177 for the seven", sum], ["The marked one: 2 × 0.265 + 0.354 = 0.884", sum], ["Its chance: 78%. After two rounds: 94.5%", sum]]),
      ask(plain("N = 256. How many rounds, by the formula?", 12.6, "", "0.785 × 16 = <b>12.6</b>, so 12.", { tol: 0.01 })),
      card("Fault finding: more is less", `<p>Your search among 8 patterns finds the right one in 94% of the runs. To be safe, you let it run 4 rounds in place of 2. Now it's 1%.</p>`,
        choice("What happened?", ["It turned past the goal", "The program is broken"], 0, "It's a turn, not a climb. Stop in time.")),
      lab("deg-qco1", "a quantum computer in forty lines", `<p>Play three to eight qubits on your own computer, find a needle, and see what slips do.</p>`),
      reading("s", "8 patterns: how many % after 2 questions?", "%", 94, 95),
      compare("s", "chance after 2", 94.5, "%", "By hand, two looks would find it in 25% of the cases."),
      practice],
    gens: [
      () => { const n = M.pick([3, 4, 5, 7, 8, 10]); return whole(`How many numbers describe ${n} qubits?`, 2 ** n, `2^${n} = <b>${2 ** n}</b>.`); },
      () => { const n = M.pick([16, 64, 100, 400, 4096]); return plain(`Searching ${n} patterns. How many rounds, by the formula?`, PI / 4 * Math.sqrt(n), "", `0.785 × ${Math.sqrt(n)} = <b>${r3(PI / 4 * Math.sqrt(n))}</b>.`); },
      () => { const n = M.pick([20, 25, 30]); return plain(`Each number takes 16 bytes. How many GB for ${n} qubits? (1 GB = 10⁹ bytes)`, 2 ** n * 16 / 1e9, "", `2^${n} × 16 = <b>${r3(2 ** n * 16 / 1e9)} GB</b>.`); },
      () => oneOf([["After H and CNOT, you see 0 on the first. The second?", ["0", "1"], 0, "They always agree."], ["Can entangled qubits send a message faster than light?", ["No", "Yes"], 0, "You can't choose what you see."], ["Grover: what happens with twice as many rounds as needed?", ["It gets much worse", "It gets surer"], 0, "It turns past the goal."]])
    ] });

  G.add("qco", 3, {
    icon: "🥶", summary: "Why it's so hard to build: qubits forget, gates slip, and it takes hundreds to keep one good one.",
    formulas: [
      { f: "steps ≈ life ÷ gate time", says: "How long a program can be at most.", ex: "100 µs ÷ 50 ns = 2,000" },
      { f: "all right = (1 − e)ⁿ", says: "Chance that n gates all work.", ex: "0.999¹⁰⁰⁰ = 37%" }],
    steps: [
      card("They forget", `<p>A qubit in a cooled circuit keeps its state for some 100 µs, the best ones for a ms or so. Held atoms keep it for seconds, but their gates are a thousand times slower.</p>`,
        plain("Life 200 µs, a gate takes 40 ns. How many gates fit in?", 5000, "", "200,000 ÷ 40 = <b>5,000</b>.")),
      card("They slip", `<p>A good gate on two qubits fails once in about 500 to 1,000 times. Sounds fine. But useful programs need millions of gates.</p>`,
        plain("Each gate works with 99.9%. How likely do 500 in a row all work, in %?", 60.6, "", "0.999⁵⁰⁰ = <b>60.6%</b>.", { tol: 0.01 })),
      card("No backup copy", `<p>With bits you'd simply copy and vote. But an unknown quantum state <b>can't be copied</b>. That's a law of nature, the no-cloning theorem.</p>`,
        choice("Then how can one correct errors?", ["Spread one qubit over many, and measure only whether neighbours agree", "Not at all"], 0, "You ask “equal or not?”, never “which?”. So the state itself stays unseen.")),
      card("Many make one", `<p>A <b>logical</b> qubit made from hundreds of real ones gets better with size, as long as the real ones are good enough: a slip rate below about 1%. In 2024, this was shown to work for the first time in a convincing way.</p>`,
        whole("One logical qubit takes 1,000 real ones. A program needs 2,000 logical ones. How many million real ones?", 2, "2,000 × 1,000 = <b>2 million</b>. Today's machines have hundreds to a few thousand.")),
      card("Your locks", `<p>Shor's trick will one day break the public keys (RSA, elliptic curves) that protect today's web. Someone may record now and read later. So the world is switching to new methods, such as <b>ML-KEM</b>, a standard since 2024.</p>`,
        choice("And AES with 256 bits?", ["Stays safe: Grover only halves the bits", "Broken at once"], 0, "128 bits of effort are still far too many.")),
      card("Read the news", `<p>“1,000 qubits!” Ask three things: how often do gates slip? How many steps can it do? What useful thing did it do that a normal computer can't?</p>`,
        choice("Machine A: 1,000 qubits, 1% slips. Machine B: 100 qubits, 0.05%. Which can run the longer program?", ["B", "A"], 0, "1% means: something's wrong after about 100 gates.")),
      worked("how large a program?", [
        ["100 qubits, 20 layers of gates, 50 pairs in each: 1,000 gates", mine], ["Each slips with 0.2%", sheet], ["All right: 0.998¹⁰⁰⁰ = 13.5%", sum], ["So run it 10,000 times: 1,350 good runs, hidden among the others", sum], ["With 100 layers: 0.998⁵⁰⁰⁰ = 0.0045%. Hopeless without correction", sum]]),
      ask(plain("Each gate slips with 1%. How likely do 100 in a row all work, in %?", 36.6, "", "0.99¹⁰⁰ = <b>36.6%</b>.", { tol: 0.01 })),
      card("Fault finding: too good", `<p>A company shows a problem that its quantum computer solves in 5 minutes, and “a supercomputer in a billion years”.</p>`,
        choice("What do you ask first?", ["What's the problem good for, and did they try the best ordinary method?", "Where to invest?"], 0, "Several such records fell a year later, to clever ordinary programs.")),
      practice],
    gens: [
      () => { const t = M.pick([50, 100, 200, 300]), g = M.pick([20, 40, 50, 100]); return plain(`Life ${t} µs, a gate takes ${g} ns. How many gates fit in?`, t * 1000 / g, "", `${t * 1000} ÷ ${g} = <b>${r3(t * 1000 / g)}</b>.`); },
      () => { const e = M.pick([0.1, 0.2, 0.5, 1]), n = M.pick([50, 100, 300]); const v = 100 * (1 - e / 100) ** n; return plain(`Each gate slips with ${e}%. How likely do ${n} in a row all work, in %?`, v, "", `${r3(1 - e / 100)}^${n} = <b>${r3(v)}%</b>.`); },
      () => { const l = M.pick([10, 50, 100]), r = M.pick([100, 500, 1000]); return whole(`${l} logical qubits, ${r} real ones for each. How many real ones?`, l * r, `<b>${l * r}</b>.`); },
      () => oneOf([["Why can't you make a backup of a qubit?", ["An unknown state can't be copied", "It's too expensive"], 0, "No cloning."], ["Which encryption will need replacing?", ["RSA", "AES-256"], 0, "Shor breaks RSA. Grover only dents AES."], ["Which number tells the most about a machine?", ["How often its gates slip", "How many qubits it has"], 0, "Many bad ones don't help."]])
    ] });

  // ===== Microfluidics and Lab-on-a-Chip =====
  G.add("mfl", 1, {
    icon: "💧", summary: "In a channel as thin as a hair, water behaves like honey, and Ohm's law works.",
    formulas: [
      { f: "p = Q × R", says: "Pressure = flow × resistance. As V = I × R.", ex: "" },
      { f: "R ≈ 12 η L ÷ (w h³)", says: "For flat channels. Height counts to the third power.", ex: "" }],
    steps: [
      card("Everything gets sticky", `<p>The <b>Reynolds number</b> compares drive with stickiness. In a pipe above 2,000: swirls. In a hair-thin channel: less than 1. No swirls, no coasting. Stop pushing, and it stops at once.</p>`,
        plain("Re = 1,000 × speed × width ÷ 0.001. Speed 0.002 m/s, width 0.0001 m. How large?", 0.2, "", "1,000 × 0.002 × 0.0001 ÷ 0.001 = <b>0.2</b>.")),
      card("Ohm again", `<p>Pressure drives the flow, the channel resists. In a row, resistances add up. Side by side, they share. All you know from Year 1 works here, Kirchhoff too.</p>`,
        choice("What's the ground of such a network?", ["The open air at the outlet", "The pump"], 0, "Pressure is measured against it, like voltage.")),
      card("Height to the third", `<p>Half as high means about <b>8 times</b> the resistance. That makes channels touchy: a height that's 5% off changes the flow by 15%.</p>`,
        plain("A flat channel gets twice as high. How many times as much flows, at the same pressure?", 8, "", "2³ = <b>8</b>.")),
      card("Pressure for free", `<p>You don't need a pump. A bottle 10 cm above the chip pushes with ρ g h = 1,000 × 9.81 × 0.1 = 981 Pa. Quiet and steady.</p>`,
        plain("A bottle stands 30 cm above the chip. How many Pa?", 2943, "", "1,000 × 9.81 × 0.3 = <b>2,943</b>.", { tol: 0.005 })),
      card("The bubble", `<p>An air bubble blocks a channel like a cork: at its ends, the surface tension holds against you. It takes 2γ ÷ r: for 25 µm, almost 6,000 Pa. Your bottle has 1,000.</p>`,
        choice("How do you avoid bubbles?", ["Fill slowly, use water without gas, add a drop of soap", "Shake it"], 0, "Bubbles are what goes wrong most often. By far.")),
      card("And capacitors?", `<p>A soft tube or an air cushion stores liquid under pressure: a <b>capacitor</b>. With a narrow channel it makes an RC low-pass, which smooths out the beats of a pump.</p>`,
        choice("Your pump pulses. What do you put behind it?", ["An air cushion, then a narrow channel", "A wider tube"], 0, "Just as behind a rectifier.")),
      worked("one channel", [
        ["100 µm wide, 50 high, 28 mm long", mine], ["R = 12 × 0.001 × 0.028 ÷ (10⁻⁴ × 1.25 × 10⁻¹³ × 0.685) = 3.9 × 10¹³", sum], ["981 Pa ÷ R = 2.5 × 10⁻¹¹ m³/s = 25 nl a second", sum], ["Speed: 25 × 10⁻¹² ÷ (5 × 10⁻⁹ m²) = 5 mm/s", sum], ["A drop of 50 µl lasts for more than half an hour", sum]]),
      ask(plain("1,000 Pa, and a resistance of 2 × 10¹³. How many nl a second? (1 nl = 10⁻¹² m³)", 50, "", "1,000 ÷ 2×10¹³ = 5 × 10⁻¹¹ m³ = <b>50 nl</b>.")),
      card("Fault finding: one arm runs dry", `<p>Two equal channels start at one inlet. In one, water flows, in the other, nothing.</p>`,
        choice("Your first guess?", ["A bubble or a speck of dust", "Ohm was wrong"], 0, "With parallel arms, all the flow just takes the other one. Nothing pushes the bubble out.")),
      practice],
    gens: [
      () => { const h = M.pick([5, 10, 20, 50]); return plain(`A bottle stands ${h} cm above the chip. How many Pa?`, 98.1 * h, "", `1,000 × 9.81 × ${h / 100} = <b>${r3(98.1 * h)}</b>.`); },
      () => { const f = M.pick([2, 3, 0.5]); const v = f ** 3; return plain(`A flat channel gets ${f} times as high. How many times as much flows?`, v, "", `${f}³ = <b>${v}</b>.`); },
      () => { const p = M.pick([500, 1000, 2000]), r = M.pick([1, 2, 5]); return plain(`${p} Pa, and a resistance of ${r} × 10¹³. How many nl a second?`, p / r / 10, "", `${p} ÷ (${r} × 10¹³) = ${r3(p / r / 10)} × 10⁻¹² m³ = <b>${r3(p / r / 10)} nl</b>.`); },
      () => { const v = M.pick([1, 5, 10]), w = M.pick([50, 100, 200]); return plain(`Water at ${v} mm/s in a channel of ${w} µm. How large is the Reynolds number? (speed in m/s × width in m × 10⁶)`, v * w / 1000, "", `${v / 1000} × ${w / 1e6} × 10⁶ = <b>${r3(v * w / 1000)}</b>.`); }
    ] });

  G.add("mfl", 2, {
    icon: "🎨", summary: "Two streams run side by side and won't mix. That's a problem, and also a tool.",
    formulas: [
      { f: "t = x² ÷ (2 D)", says: "Time to spread over a distance x. Twice as far: four times as long.", ex: "" },
      { f: "x = √(2 D t)", says: "How far it spreads in a time t.", ex: "" }],
    steps: [
      card("Lanes", `<p>Lead blue and clear water into one channel, and they flow side by side, with a sharp border. Without swirls, only <b>diffusion</b> mixes them: the random dance of molecules.</p>`,
        choice("How do you mix your tea?", ["With swirls from a spoon", "By diffusion"], 0, "By diffusion alone, it would take weeks.")),
      card("Squared", `<p>A small dye has D ≈ 5 × 10⁻¹⁰ m²/s. For 100 µm it takes 10 s, for 10 µm a tenth of a second. That's why small is <b>quick</b>.</p>`,
        plain("100 µm take 10 s. How many seconds for 20 µm?", 0.4, "", "5 times shorter, 25 times quicker: <b>0.4</b>.")),
      card("Fold it", `<p>So make the stripes thin: split both streams into many and lay them side by side, or put slanted ridges on the floor that make the flow twist. The way that molecules must go shrinks with each fold.</p>`,
        plain("One width takes 10 s. You lay 10 thin stripes side by side. How many seconds now?", 0.1, "", "10 ÷ 10² = <b>0.1</b>.")),
      card("Dilute by length", `<p>Two channels meet: one with dye, one with water, both at the same pressure. The <b>shorter</b> one gives more. Lengths 1 : 3 give 75% dye. No pump, no valve, always the same.</p>`,
        plain("Dye channel 8 mm, water channel 32 mm. How many % dye?", 80, "", "Flow goes with 1 ÷ length: 32 ÷ (8 + 32) = <b>80%</b>.")),
      card("Sort by speed", `<p>Large things spread slowly, small ones quickly. In lanes side by side, small salts cross into the clear lane, cells stay. A filter <b>without a filter</b>.</p>`,
        choice("Salt has D = 1.5 × 10⁻⁹, a protein 6 × 10⁻¹¹. How many times quicker does the salt cross?", ["25", "5"], 0, "Time goes with 1 ÷ D.")),
      card("Paper does it too", `<p>Paper soaks up liquid by itself. Draw walls of wax, and you have a chip for a penny. How far it gets goes with the <b>root</b> of time: quick at first, then ever slower.</p>`,
        plain("The front has moved 2 cm after 1 minute. How many cm after 4?", 4, "", "√4 = 2: <b>4 cm</b>.")),
      worked("five strengths from two bottles", [
        ["Share s: dye channel 8 mm ÷ s, water channel 8 mm ÷ (1 − s)", mine], ["For 10%: 80 mm and 8.9 mm", sum], ["For 50%: 16 and 16", sum], ["Both side by side always amount to 8 mm: so each mixer gets the same flow", sum], ["To mix 100 µm takes 10 s. At 5 mm/s that's 50 mm of channel", sum]]),
      ask(plain("D = 5 × 10⁻¹⁰ m²/s. How many seconds to spread over 50 µm?", 2.5, "", "2.5 × 10⁻⁹ ÷ 10⁻⁹ = <b>2.5 s</b>.")),
      card("Fault finding: striped results", `<p>Your mixer works at slow flow. At four times the pressure, one side of the outlet is darker.</p>`,
        choice("Why?", ["It's through before it has mixed", "The dye is bad"], 0, "Four times quicker needs four times the length, or thinner stripes.")),
      lab("deg-mfl1", "mixing without stirring", `<p>Design a chip that makes five strengths. Then build a small one from paper and wax.</p>`),
      reading("s", "How long must the channel be for one mixer, in mm?", "mm", 48, 52),
      compare("s", "mixing length", 50, "mm", "Only 20 are there. With four thin stripes, 3 mm are enough."),
      practice],
    gens: [
      () => { const x = M.pick([10, 20, 50, 200]); return plain(`D = 5 × 10⁻¹⁰ m²/s. How many seconds to spread over ${x} µm?`, x * x / 1000, "", `(${x} × 10⁻⁶)² ÷ 10⁻⁹ = <b>${r3(x * x / 1000)} s</b>.`); },
      () => { const a = M.pick([5, 8, 10]), m = M.pick([1, 3, 4, 9]); return plain(`Dye channel ${a} mm, water channel ${a * m} mm. How many % dye?`, 100 * m / (m + 1), "", `${a * m} ÷ ${a * m + a} = <b>${r3(100 * m / (m + 1))}%</b>.`); },
      () => { const t = M.pick([10, 20, 40]), n = M.pick([2, 4, 5]); return plain(`One width takes ${t} s to mix. Now ${n} thin stripes lie side by side. How many seconds?`, t / n / n, "", `${t} ÷ ${n}² = <b>${r3(t / n / n)}</b>.`); },
      () => { const c = M.pick([1, 1.5, 2]), k = M.pick([4, 9, 16]); return plain(`On paper, the front has moved ${c} cm after 1 minute. How many cm after ${k}?`, c * Math.sqrt(k), "", `${c} × √${k} = <b>${r3(c * Math.sqrt(k))}</b>.`); }
    ] });

  G.add("mfl", 3, {
    icon: "🫧", summary: "Droplets as test tubes, valves of rubber, and how a chip is made and read.",
    formulas: [
      { f: "V = π ÷ 6 × d³", says: "A droplet's volume.", ex: "100 µm → 0.52 nl" },
      { f: "empty share = e^(−m)", says: "If droplets hold m things on average.", ex: "m = 0.1 → 90%" }],
    steps: [
      card("A thousand tubes a second", `<p>Let water flow into oil at a narrow spot, and it breaks into equal <b>droplets</b>, thousands a second. Each is a test tube of its own.</p>`,
        plain("A droplet of 100 µm. How many nl? (0.524 × d³, with d in mm, gives µl.)", 0.524, "", "0.524 × 0.001 µl = <b>0.52 nl</b>.", { tol: 0.01 })),
      card("One cell each", `<p>You can't place cells one by one. You make the liquid so thin that most droplets are empty. Then hardly any holds <b>two</b>. The odds are Poisson's, as with chip faults in Year 4.</p>`,
        plain("On average 0.2 cells for each droplet. How many % are empty?", 81.9, "", "e^−0.2 = <b>81.9%</b>.", { tol: 0.005 })),
      card("Count yes and no", `<p><b>Digital PCR</b>: split a sample over 20,000 droplets, copy, and count those that glow. No curve, no calibration: just a share, and Poisson.</p>`,
        plain("Half of the droplets stay dark. How many pieces were in each on average?", 0.693, "", "−ln(0.5) = <b>0.693</b>.", { tol: 0.005 })),
      card("Soft valves", `<p>Many research chips are made of clear silicone (PDMS). Lay a second channel across the first, blow air into it, and it squeezes the lower one shut. Three in a row, one after the other, make a <b>pump</b>.</p>`,
        choice("Which electronic part is such a valve?", ["A transistor", "A coil"], 0, "Pressure on one line switches the flow in another. Some have built logic with it.")),
      card("Push drops by voltage", `<p>On a water-shy surface over electrodes, a drop moves to where the voltage is. No channels at all: a <b>grid</b> on which drops walk, meet and split. It needs 50 to 300 V at tiny currents: not for home builds.</p>`,
        choice("What do you change to run another test on such a grid?", ["The program", "The chip"], 0, "Like an FPGA for drops.")),
      card("From drawing to chip", `<p>Classic: a mask, light, a hard mold, then pour silicone over it. Quick: laser-cut layers of tape and plastic, stacked. Quickest: wax on paper. The first try nearly always leaks.</p>`,
        choice("You want to try five designs this week. Which way?", ["Tape and a cutter", "A mold from the clean room"], 0, "Quick tries beat fine ones, at the start.")),
      worked("how many pieces were in there?", [
        ["20,000 droplets of 0.85 nl. 3,000 glow", meas], ["Dark: 17,000 ÷ 20,000 = 85%", sum], ["−ln(0.85) = 0.1625 pieces in each on average", sum], ["× 20,000 = 3,250. More than 3,000, as some held two", sum], ["In 17 µl: 191 for each µl", sum]]),
      ask(plain("On average 0.1 cells for each droplet. How many % are empty?", 90.5, "", "e^−0.1 = <b>90.5%</b>.", { tol: 0.003 })),
      card("Fault finding: droplets of all sizes", `<p>In the morning, all droplets were equal. In the afternoon, large and small ones come by turns.</p>`,
        choice("Where do you look first?", ["At the flow: pump beats, or a bubble in the line", "At the microscope"], 0, "Droplet size follows the flow. An air cushion or a steady pressure helps.")),
      practice],
    gens: [
      () => { const d = M.pick([50, 100, 200, 300]); return plain(`A droplet of ${d} µm. How many nl? (0.524 × d³ with d in mm gives µl)`, 0.5236 * (d / 1000) ** 3 * 1000, "", `0.524 × ${(d / 1000)}³ × 1,000 = <b>${r3(0.5236 * (d / 1000) ** 3 * 1000)}</b>.`); },
      () => { const m = M.pick([0.05, 0.1, 0.3, 0.5, 1]); return plain(`On average ${m} cells for each droplet. How many % are empty?`, 100 * Math.exp(-m), "", `e^−${m} = <b>${r3(100 * Math.exp(-m))}%</b>.`); },
      () => { const p = M.pick([90, 80, 60, 40]); return plain(`${p}% of the droplets stay dark. How many pieces were in each on average?`, -Math.log(p / 100), "", `−ln(${p / 100}) = <b>${r3(-Math.log(p / 100))}</b>.`); },
      () => oneOf([["Why thin the cells so much that most droplets are empty?", ["So hardly any holds two", "To save cells"], 0, "One in each, and you know whose result it is."], ["Which is the quickest chip to make at home?", ["Wax on paper", "Silicone from a mold"], 0, "Crayon and an iron."], ["What does a rubber valve correspond to?", ["A transistor", "A resistor"], 0, "One line switches another."]])
    ] });

  // ===== Nanofabrication and Microscopy =====
  G.add("nan", 1, {
    icon: "🏭", summary: "How to draw lines thinner than light, on something as clean as nothing else on Earth.",
    formulas: [
      { f: "smallest line = k × λ ÷ NA", says: "k from 0.25 (the limit) to about 0.4. NA says how wide the lens opens.", ex: "0.28 × 193 ÷ 1.35 = 40 nm" },
      { f: "yield = e^(−A × D)", says: "Good chips, for area A and D faults for each cm².", ex: "" }],
    steps: [
      card("Photo, bath, bite", `<p>Chips are made in rounds: spin on a layer that light changes (<b>resist</b>), shine a pattern onto it, wash away the exposed parts, then etch, or add a material, and strip off the rest. A modern chip takes it through this 50 to 100 times.</p>`,
        choice("What's the resist there for?", ["It covers what should stay", "It conducts"], 0, "A stencil that comes off afterwards.")),
      card("Thinner than its light", `<p>The machine shrinks the picture through a lens. How fine it gets depends on the wave length and on how wide the lens opens. With 193 nm, and <b>water</b> between lens and wafer: about 40 nm.</p>`,
        plain("k = 0.3, λ = 13.5 nm, NA = 0.33. How fine, in nm?", 12.3, "", "0.3 × 13.5 ÷ 0.33 = <b>12.3</b>. That's EUV light, made from drops of tin.", { tol: 0.01 })),
      card("“3 nm” is a name", `<p>Nothing in a “3 nm” chip is 3 nm wide. The closest lines are over 20 nm from middle to middle. It has been a brand name for twenty years.</p>`,
        choice("What tells you more?", ["Transistors for each mm²", "The name"], 0, "And even that depends on how you count.")),
      card("Build in layers", `<p>Thin layers grow from gas or from metal vapor. The finest way is <b>atomic layer deposition</b>: one gas, rinse, the other gas, rinse. Each round adds exactly the same: about 0.1 nm.</p>`,
        whole("0.1 nm for each round. How many rounds for 5 nm?", 50, "5 ÷ 0.1 = <b>50</b>.")),
      card("Bite straight down", `<p>Acid eats in all directions, also under the stencil. A <b>plasma</b> shoots ions straight down: steep walls. That's how trenches get 50 times as deep as wide.</p>`,
        choice("A line of 20 nm, 60 nm deep. Acid or plasma?", ["Plasma", "Acid"], 0, "Acid would eat 60 nm sideways too. Nothing would be left of the line.")),
      card("One speck, one chip", `<p>A speck of dust larger than the lines kills a chip. So the air in a <b>clean room</b> has a few specks in each m³, where your room has millions. People are the largest source: they wear suits to protect the chips.</p>`,
        plain("0.1 faults for each cm², a chip of 2 cm². How many % work?", 81.9, "", "e^−0.2 = <b>81.9%</b>.", { tol: 0.005 })),
      worked("large or small chips?", [
        ["A wafer of 300 mm has 707 cm². D = 0.1", sheet], ["Chips of 6 cm²: about 100 fit. Yield e^−0.6 = 55%: 55 good ones", sum], ["Chips of 1 cm²: about 640 fit. Yield 90.5%: 579 good ones", sum], ["Six small ones for a large one: 96 sets in place of 55", sum], ["That's why processors are now put together from chiplets", ""]]),
      ask(plain("k = 0.35, λ = 193 nm, NA = 0.93 (dry). How fine, in nm?", 72.6, "", "0.35 × 193 ÷ 0.93 = <b>72.6</b>.", { tol: 0.01 })),
      card("Fault finding: all faults in one spot", `<p>On 25 wafers in a row, the same chip at the same place fails.</p>`,
        choice("Dust?", ["No: something fixed, like a speck on the mask", "Yes"], 0, "Dust falls by chance. What repeats has a cause. The same goes for your bugs.")),
      practice],
    gens: [
      () => { const a = M.pick([[365, 0.6], [248, 0.8], [193, 0.93], [193, 1.35], [13.5, 0.33], [13.5, 0.55]]), k = M.pick([0.3, 0.35, 0.4]); return plain(`k = ${k}, λ = ${a[0]} nm, NA = ${a[1]}. How fine, in nm?`, k * a[0] / a[1], "", `${k} × ${a[0]} ÷ ${a[1]} = <b>${r3(k * a[0] / a[1])}</b>.`); },
      () => { const d = M.pick([0.05, 0.1, 0.2]), a = M.pick([0.5, 1, 3, 6]); return plain(`${d} faults for each cm², a chip of ${a} cm². How many % work?`, 100 * Math.exp(-d * a), "", `e^−${r3(d * a)} = <b>${r3(100 * Math.exp(-d * a))}%</b>.`); },
      () => { const g = M.pick([0.08, 0.1, 0.12]), n = M.pick([25, 50, 200]); return plain(`${g} nm for each round of atomic layers, ${n} rounds. How many nm?`, g * n, "", `<b>${r3(g * n)}</b>.`); },
      () => oneOf([["Which etch makes steep walls?", ["Plasma", "Acid"], 0, "Ions fly straight down."], ["Why water between lens and wafer?", ["Finer lines", "Cooling"], 0, "The lens can open wider than in air."], ["Which acid belongs in no home?", ["Hydrofluoric acid", "Vinegar"], 0, "It goes through the skin and can kill. Leave chip etching to clean rooms."]])
    ] });

  G.add("nan", 2, {
    icon: "🪡", summary: "Feel what you can't see: a needle, a loop, and steps as high as one atom.",
    formulas: [
      { f: "seen width ≈ true width + what the tip adds", says: "A picture of the ground and the tip together.", ex: "" },
      { f: "noise of n lines = noise ÷ √n", says: "Average, as always.", ex: "0.07 ÷ √16 = 0.017 nm" }],
    steps: [
      card("Light is too coarse", `<p>A light microscope can't tell apart two things closer than about half a wave: 200 to 250 nm. A virus has 100, an atom 0.3.</p>`,
        plain("λ = 500 nm, NA = 1.25. The limit is λ ÷ (2 × NA). How many nm?", 200, "", "500 ÷ 2.5 = <b>200</b>.")),
      card("A needle on a spring", `<p>An <b>atomic force microscope</b> (AFM) drags a tiny needle on a thin spring over the ground, line by line. A laser on the spring's back shows how far it bends. It feels, like a finger on Braille.</p>`,
        plain("The spring has 0.1 N/m and bends by 5 nm. How many nN?", 0.5, "", "0.1 × 5 = <b>0.5 nN</b>.")),
      card("The needle joins the picture", `<p>A needle isn't endlessly sharp. Its end is a ball of 2 to 20 nm. So bumps look <b>wider</b> than they are, and narrow trenches <b>shallower</b>. Heights of single bumps stay right.</p>`,
        choice("A ball of gold is 10 nm high and seems 23 nm wide. How large is it?", ["10 nm", "23 nm"], 0, "Trust the height. The width is mostly your needle.")),
      card("Your old friend, the loop", `<p>The picture isn't the bending: a <b>control loop</b> lifts and lowers the needle so that the bending stays the same, and notes its moves. Low gain: it lags at edges. High gain: it shakes.</p>`,
        choice("After each edge, there's a slope that isn't there in the other direction. What do you do?", ["More gain, or scan slower", "Less gain"], 0, "It's too slow. Compare both directions: they should agree.")),
      card("One layer of atoms", `<p>Graphite's layers are 0.34 nm apart. You can peel some off with sticky tape: that's how graphene was found, and won a Nobel prize in 2010. To measure one step, average many points on both sides.</p>`,
        plain("One line wobbles by 0.08 nm. How much do 16 lines wobble, in nm?", 0.02, "", "0.08 ÷ 4 = <b>0.02</b>.")),
      card("Feel by current", `<p>The older cousin, the <b>scanning tunneling microscope</b>, holds a needle a nm away and measures the current that leaps across. 0.1 nm closer: <b>ten times</b> as much. That's why it sees single atoms. It needs ground that conducts.</p>`,
        whole("0.1 nm gives a factor of 10. What factor do 0.2 nm give?", 100, "10 × 10 = <b>100</b>.")),
      worked("how long does a picture take?", [
        ["512 lines, there and back, 1 line a second: 512 s", sum], ["8.5 minutes. Meanwhile all drifts by warmth: some 1 nm a minute", meas], ["In a picture of 1 µm, that's a shear of nearly 1%", sum], ["In one of 50 nm, it's 17%", sum], ["So wait an hour after switching on, and don't stand beside it", mine]]),
      ask(plain("λ = 405 nm (violet), NA = 0.9. How fine is the limit, in nm?", 225, "", "405 ÷ 1.8 = <b>225</b>.")),
      card("Fault finding: all things look alike", `<p>In your picture, each speck has the same odd shape: a triangle with a hook.</p>`,
        choice("What are you looking at?", ["Your broken needle, again and again", "A crystal"], 0, "Each speck takes a picture of the needle. Change it.")),
      lab("deg-nan1", "feel a surface", `<p>Drag a make-believe needle over gold balls, trenches and steps of one atom's height.</p>`),
      reading("s", "The needle has a radius of 10 nm. How wide does the 10 nm ball seem, in nm?", "nm", 21, 25),
      compare("s", "seen width", 23, "nm", "Its height is still exactly 10. That's the number to use."),
      practice],
    gens: [
      () => { const l = M.pick([400, 500, 600]), n = M.pick([0.5, 0.8, 1.25]); return plain(`λ = ${l} nm, NA = ${n}. The limit is λ ÷ (2 × NA). How many nm?`, l / 2 / n, "", `${l} ÷ ${2 * n} = <b>${r3(l / 2 / n)}</b>.`); },
      () => { const k = M.pick([0.05, 0.1, 0.2, 2]), d = M.pick([2, 5, 10]); return plain(`The spring has ${k} N/m and bends by ${d} nm. How many nN?`, k * d, "", `${k} × ${d} = <b>${r3(k * d)}</b>.`); },
      () => { const s = M.pick([0.06, 0.1, 0.4]), n = M.pick([4, 16, 64, 100]); return plain(`One line wobbles by ${s} nm. How much do ${n} lines wobble, in nm?`, s / Math.sqrt(n), "", `${s} ÷ ${Math.sqrt(n)} = <b>${r3(s / Math.sqrt(n))}</b>.`); },
      () => oneOf([["Which number of a small bump can you trust?", ["Its height", "Its width"], 0, "The needle adds to the width."], ["The loop shakes on flat ground. What do you turn down?", ["The gain", "The light"], 0, "It corrects too hard."], ["Which one needs ground that conducts?", ["Tunneling microscope", "Force microscope"], 0, "It measures a current."]])
    ] });

  G.add("nan", 3, {
    icon: "🔬", summary: "Look with electrons, ask what it's made of, and don't fool yourself.",
    formulas: [
      { f: "λ in nm ≈ 1.23 ÷ √V", says: "Wave length of electrons that fell through V volts.", ex: "10,000 V → 0.0123 nm" },
      { f: "magnification = screen width ÷ real width", says: "It changes with your screen. The scale bar doesn't.", ex: "" }],
    steps: [
      card("Electrons are waves too", `<p>And very short ones: at 10,000 V, 0.012 nm. That isn't what limits an electron microscope. Its lenses are: they reach about 1 nm on surfaces.</p>`,
        plain("How long is the wave at 2,500 V, in nm?", 0.0246, "", "1.23 ÷ 50 = <b>0.0246</b>.", { tol: 0.005 })),
      card("Scan and count", `<p>In a <b>scanning electron microscope</b> (SEM), a fine beam runs over the ground, line by line. At each point, a detector counts the electrons that are knocked out. Edges let out more, so they shine.</p>`,
        choice("Is an SEM picture a photo?", ["No, a map of counts. Any color is painted in later", "Yes"], 0, "Electrons have no color.")),
      card("Hair on end", `<p>Plastic can't lead off the electrons: it charges up, glows and drifts. The cures: a few nm of gold on top, or a lower voltage, about 1,000 V.</p>`,
        choice("What does 10 nm of gold do to your picture of a 20 nm structure?", ["It hides much of it", "Nothing"], 0, "Each cure costs something.")),
      card("Look through it", `<p>A <b>transmission</b> microscope (TEM) shoots 200,000 V electrons <b>through</b> a slice thinner than 100 nm. It shows single columns of atoms. Making the slice takes longer than looking.</p>`,
        choice("You want to see the layers inside a transistor. Which one?", ["TEM", "SEM from above"], 0, "Cut out a slice with an ion beam, thin it, look through.")),
      card("What is it made of?", `<p>Struck atoms send out X-rays, with an energy that's <b>their own</b>, like a fingerprint: copper 8.05 keV, silicon 1.74. So you get a map of materials. It comes from a drop about 1 µm deep, not just from the top.</p>`,
        choice("A layer of 10 nm of gold on silicon. What does the detector mostly see?", ["Silicon", "Gold"], 0, "Most of the X-rays come from below.")),
      card("Don't fool yourself", `<p>Out of 200 pictures, one is shown. Is it typical, or just pretty? Say how many you took, how you chose, and measure <b>many</b> things, not the nicest one.</p>`,
        choice("“Typical picture”, says the caption. What do you want to know?", ["Out of how many, and who chose", "Which color map"], 0, "It's true of photos of your own builds as well.")),
      worked("measure from a picture", [
        ["The scale bar says 200 nm and is 80 pixels long: 2.5 nm a pixel", meas], ["A line is 17 pixels wide: 42.5 nm", sum], ["The edge is blurred over 3 pixels: ± 4 nm", meas], ["30 lines measured: mean 41.8, they differ by 2.1", meas], ["Mean ± 2.1 ÷ √30 = 41.8 ± 0.4 nm, plus the error of the scale", sum]]),
      ask(plain("The scale bar: 500 nm, 125 pixels. A wire is 9 pixels wide. How many nm?", 36, "", "4 nm a pixel × 9 = <b>36</b>.")),
      card("Fault finding: it shrinks while you look", `<p>A plastic line is 60 nm wide in the first picture, and 52 in the fifth.</p>`,
        choice("What's going on?", ["The beam itself changes the plastic", "The scale is off"], 0, "Use less current, a fresh place for each picture, and trust the first one most.")),
      practice],
    gens: [
      () => { const v = M.pick([1, 4, 10, 25, 100]); return plain(`How long is the electrons' wave at ${v},000 V, in pm (thousandths of a nm)?`, 1230 / Math.sqrt(v * 1000), "", `1,230 ÷ √${v * 1000} = <b>${r3(1230 / Math.sqrt(v * 1000))}</b>.`); },
      () => { const b = M.pick([100, 200, 500]), p = M.pick([50, 100, 125]), w = M.pick([7, 12, 30]); return plain(`The scale bar: ${b} nm, ${p} pixels. A line is ${w} pixels wide. How many nm?`, b / p * w, "", `${b / p} × ${w} = <b>${r3(b / p * w)}</b>.`); },
      () => { const s = M.pick([1, 2, 3]), n = M.pick([9, 25, 100]); return plain(`${n} lines measured, they differ by ${s} nm. How sure is the mean, in ± nm?`, s / Math.sqrt(n), "", `${s} ÷ ${Math.sqrt(n)} = <b>${r3(s / Math.sqrt(n))}</b>.`); },
      () => oneOf([["Why do edges shine in an SEM?", ["More electrons get out there", "They're hotter"], 0, "Two sides to leave by."], ["Plastic glows and drifts in the SEM. Why?", ["It charges up", "It melts"], 0, "Lower the voltage or add a thin metal layer."], ["What tells you which elements are there?", ["X-rays with their own energy", "The brightness alone"], 0, "Like fingerprints."]])
    ] });
})();
