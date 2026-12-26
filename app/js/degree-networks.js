// Degree, Year 4: Sensor Systems and Networks (Imperial's topic list, own words). Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table, hide } = EB.DEGREE.kit;

  // ---------- Unit 1 ----------
  G.add("ssn", 1, {
    icon: "🗣️", summary: "One channel, forty sensors, tiny batteries. Who may speak when, and why listening is the dearest thing of all.",
    formulas: [
      { f: "gets through = G × e^(−2G)", says: "Just send (ALOHA). G: how much they'd like to send.", ex: "best: 0.18 at G = 0.5" },
      { f: "in slots: G × e^(−G)", says: "Twice as good.", ex: "best: 0.37 at G = 1" },
      { f: "life = battery ÷ mean current", says: "Count the listening.", ex: "" }],
    steps: [
      card("Everybody at once", `<p>All sensors share the same air. If two send at the same moment, <b>both</b> messages are lost. The rules for who may speak are called <b>MAC</b>, medium access control.</p>`,
        choice("Two people start to talk at the same time. What do you do?", ["Both stop, wait a moment, one begins", "Both go on, louder"], 0, "Radios do just that, with dice for the waiting time.")),
      card("Just send", `<p>The simplest rule: if you have something, send it. If there's no answer, do it again after a random time. It was invented in Hawaii in 1971 and is called <b>ALOHA</b>. At most 18% of the channel's time is useful.</p><p>But if everyone hardly ever speaks, it's perfect.</p>`,
        plain("G = 0.05. Which part gets through: G × e^(−2G)?", 0.0452, "", "0.05 × 0.905 = <b>0.045</b>. So 9 out of 10 messages arrive at the first try.")),
      card("Slots, or ears", `<p><b>Slots:</b> begin only when the clock ticks. A message then collides fully or not at all: twice as good. <b>Listen first:</b> if someone's speaking, wait. Better still, but there's a catch.</p>`,
        choice("A and C both hear B, but not each other. A is sending to B. C listens first. What does C hear?", ["A", "Nothing, so it sends, and both are lost at B"], 1, "That's the hidden node. Cure: B says “A may speak now”.")),
      card("Listening costs", `<p>A radio needs about as much power to <b>listen</b> as to send. And it could be spoken to at any time. So a receiver that's always on empties a small battery in half a day.</p>`,
        plain("A battery of 400 mAh, listening at 80 mA all the time. How many hours?", 5, "", "400 ÷ 80 = <b>5</b>.")),
      card("A meeting time", `<p>So agree on a time. The leader sends a <b>beacon</b> each second. All wake up just before it, listen for some ms, and go back to sleep. Clocks drift, so wake up a bit <b>early</b>.</p>`,
        plain("Two clocks with 20 ppm each. How far apart can they be after 100 s, in ms?", 4, "", "40 ppm × 100 s = <b>4 ms</b>.")),
      card("Whom to ask for what", `${table([["Net", "Reach", "Speed", "Battery"], ["Bluetooth LE", "10–50 m", "1 Mbit/s", "months"], ["Zigbee, Thread", "10–50 m, passes on", "250 kbit/s", "years"], ["Wi-Fi", "30 m", "over 50 Mbit/s", "days"], ["LoRaWAN", "2–10 km", "0.3–50 kbit/s", "years"], ["Mobile (LTE-M, NB-IoT)", "everywhere", "20 kbit/s–1 Mbit/s", "years"]])}`,
        choice("A water level in a field, 3 km away, once an hour. Which one?", ["LoRaWAN", "Wi-Fi"], 0, "Few bytes, far away, for years.")),
      worked("ten badges on 400 mAh for a week", [
        ["400 mAh ÷ 168 h = 2.38 mA on average", sum], ["Sends 5 ms each second at 120 mA: 0.6 mA", sum], ["Sleeps at 8 µA: next to nothing", sheet], ["Left for listening: 1.77 mA ÷ 80 mA = 22 ms in each second", sum], ["The beacon takes 5 ms, and 2 ms before and after: 9 ms. Fits", mine]]),
      ask(plain("Listens 10 ms in each second at 80 mA. How many mA is that on average?", 0.8, "", "80 × 0.01 = <b>0.8</b>.")),
      card("Fault finding: all at the full hour", `<p>200 sensors send “once an hour”. Half of the messages never arrive, though the channel is empty for 59 minutes.</p>`,
        choice("What's wrong?", ["All send at the same minute", "The channel is too small"], 0, "Give each a random shift. The same holds for a thousand lamps after a power cut.")),
      lab("deg-ssn1", "one at a time, please", `<p>Let forty sensors talk by three rules. Then design a timetable for ten badges.</p>`),
      reading("a", "“listen first”, and they want 1.0: which part gets through?", "", 0.63, 0.69),
      compare("a", "listen first", 0.66, "", "“Just send” would only get 0.15 through."),
      practice],
    gens: [
      () => { const g = M.pick([0.1, 0.2, 0.5, 1]); return plain(`“Just send” with G = ${g}. Which part gets through: G × e^(−2G)?`, g * Math.exp(-2 * g), "", `${g} × e^−${2 * g} = <b>${r3(g * Math.exp(-2 * g))}</b>.`); },
      () => { const g = M.pick([0.1, 0.2, 0.5, 1, 2]); return plain(`In slots with G = ${g}. Which part gets through: G × e^(−G)?`, g * Math.exp(-g), "", `${g} × e^−${g} = <b>${r3(g * Math.exp(-g))}</b>.`); },
      () => { const i = M.pick([20, 80, 100]), t = M.pick([5, 10, 20]), s = M.pick([1, 5, 10]); return plain(`${i} mA for ${t} ms, every ${s} s. How many µA is that on average?`, i * t / s, "", `${i} mA × ${t} ms ÷ ${s} s = <b>${r3(i * t / s)} µA</b>.`); },
      () => { const c = M.pick([200, 400, 1000, 2400]), i = M.pick([0.05, 0.1, 0.5, 2]); return plain(`A battery of ${c} mAh, ${i} mA on average. How many days?`, c / i / 24, "", `${c} ÷ ${i} ÷ 24 = <b>${r3(c / i / 24)}</b>.`); },
      () => { const p = M.pick([10, 20, 50]), t = M.pick([10, 60, 600]); return plain(`Two clocks with ${p} ppm each. How far apart can they be after ${t} s, in ms?`, 2 * p * t / 1000, "", `${2 * p} ppm × ${t} s = <b>${r3(2 * p * t / 1000)}</b>.`); },
      () => oneOf([["Why is the waiting time after a collision random?", ["Otherwise they collide again", "It's fairer to the slow ones"], 0, "Same rule, same time, same crash."], ["What empties a sensor's battery most?", ["Listening", "Sending once a minute"], 0, "It could be spoken to at any time."], ["The more they want to send, the less gets through. What do you call that?", ["Congestion collapse", "Fading"], 0, "So good protocols slow down when it gets full."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("ssn", 2, {
    icon: "📦", summary: "Most of what a sensor says is “still the same”. How to say less, and let the sensor think first.",
    formulas: [
      { f: "useful part = content ÷ (content + envelope)", says: "Small packets are mostly envelope.", ex: "6 of 48 bytes: 12.5%" },
      { f: "strange if |x − mean| > k × spread", says: "The sensor finds its own faults.", ex: "k = 4 to 6" }],
    steps: [
      card("Thick envelopes", `<p>Each packet carries addresses, a number, check bytes: 20 to 60 bytes of envelope. If you put in 2 bytes, you pay 20 times. So <b>collect</b> some readings, unless they're urgent.</p>`,
        plain("60 readings of 1 byte each and a 40-byte envelope, in one packet. How many bytes?", 100, "", "60 + 40 = <b>100</b>. One by one: 2,460.")),
      card("Pack it tightly", `<p>As text, <code>{"temperature": 21.37}</code> takes 22 bytes. As a number in hundredths: <b>2</b>. And as the step from the last one: <b>1</b>. Text is good for people and for finding faults. Use it until all works.</p>`,
        plain("Temperatures from −40 to 85 °C in steps of 0.01. How many different values is that?", 12501, "", "125 × 100 + 1 = <b>12,501</b>. 14 bits are enough.", { exact: true })),
      card("Only news", `<p>Send when something has changed by more than a limit from what you <b>last sent</b>. And now and then anyway, as a sign of life. Then “silence” means “all as before”, and “no sign of life” means trouble.</p>`,
        choice("The temperature rises by 0.05 with each reading. Your limit is 0.2, compared with the last reading. What happens?", ["It never sends", "It sends every fourth time"], 0, "Compare with the last <b>sent</b> value. That's a classic mistake.")),
      card("Think at the edge", `<p>A microphone gives 32,000 bytes a second. The answer “someone clapped” is one byte. Work it out <b>in the sensor</b>: less radio, less waiting, and no recording of your living room ever leaves the house.</p>`,
        choice("What's the strongest reason to do speech recognition in the device?", ["Nobody else can listen to it", "It's always more exact"], 0, "In the cloud it might be more exact. But what's never sent can't be stolen.")),
      card("Which way does it go?", `${table([["", "Who begins", "Good for"], ["HTTP", "asks each time", "web pages, now and then"], ["MQTT", "stays connected, broker passes on", "many sensors, many listeners"], ["CoAP", "like HTTP, but tiny, over UDP", "sleepy sensors"], ["raw UDP, ESP-NOW", "sends and hopes", "fast, may get lost"]])}`,
        choice("A reading every second, and a lost one doesn't matter. Which one?", ["UDP", "HTTP"], 0, "Until HTTP has said hello, the next one is due.")),
      card("What doesn't fit", `<p>The sensor keeps a slow mean and a slow spread. If something is far outside, it's either <b>news</b> or a <b>fault</b>. Don't let it change the mean. And if it stays like that for a minute, believe it.</p>`,
        plain("Mean 20.0, spread 0.1, limit 6 spreads. Above which value is it strange?", 20.6, "", "20 + 0.6 = <b>20.6</b>.", { tol: 0.002 })),
      worked("a day, four ways", [
        ["8,640 readings as JSON: 1.02 MB", sum], ["As 6 bytes each: 0.41 MB. The envelopes stay", sum], ["60 at once, only steps: 0.015 MB, but up to 10 minutes late", sum], ["Only news: 51 packets, 0.002 MB, at once, never wrong by more than 0.2 °C", sum]]),
      ask(plain("4 bytes of content in a packet with 36 bytes of envelope. How many percent are useful?", 10, "", "4 ÷ 40 = <b>10%</b>.")),
      card("Fault finding: silence", `<p>Your sensor sends only news. It's been quiet for a day.</p>`,
        choice("Is all well?", ["Yes, nothing has changed", "You can't know, unless there's a sign of life"], 1, "Never build something in which “dead” and “fine” look the same.")),
      lab("deg-ssn2", "say less", `<p>Squeeze a day into 51 messages, and let the sensor find its own loose wire.</p>`),
      reading("k", "How many packets are left if it sends only news?", "", 48, 54),
      compare("k", "only news", 51, "", "Out of 8,640. And never wrong by more than 0.2 °C."),
      practice],
    gens: [
      () => { const c = M.pick([2, 6, 20, 100]), e = M.pick([20, 42, 60]); return plain(`${c} bytes of content, ${e} bytes of envelope. How many percent are useful?`, 100 * c / (c + e), "", `${c} ÷ ${c + e} = <b>${r3(100 * c / (c + e))}%</b>.`); },
      () => { const s = M.pick([5, 10, 30, 60]), b = M.pick([20, 48, 100]); return plain(`${b} bytes every ${s} seconds. How many kB a day (1 kB = 1,000 bytes)?`, 86400 / s * b / 1000, "", `${86400 / s} × ${b} = <b>${r3(86400 / s * b / 1000)} kB</b>.`); },
      () => { const m = M.pick([20, 50, 100]), s = M.pick([0.5, 1, 2]), k = M.pick([4, 5, 6]); return plain(`Mean ${m}, spread ${s}, limit ${k} spreads. Above which value is it strange?`, m + k * s, "", `${m} + ${k} × ${s} = <b>${m + k * s}</b>.`, { tol: 0.002 }); },
      () => { const n = M.pick([10, 30, 60]), e = 42; return plain(`${n} readings of 2 bytes, envelope ${e} bytes. How many times fewer bytes if you send all at once?`, n * (2 + e) / (2 * n + e), "", `${n * (2 + e)} ÷ ${2 * n + e} = <b>${r3(n * (2 + e) / (2 * n + e))}</b>.`); },
      () => { const v = [20]; const up = [0.1, 0.15, 0.25, 0.3]; let sent = 20, c = 1; for (let i = 0; i < 6; i++) v.push(r3(v[v.length - 1] + M.pick(up))); for (const x of v) if (x - sent > 0.4 + 1e-9) { sent = x; c++; } return whole(`Readings: ${v.join(", ")}. The first is sent. After that only what's more than 0.4 above the last sent one. How many are sent in all?`, c, `Always compare with the last <b>sent</b> value: <b>${c}</b>.`); },
      () => oneOf([["Which goes over UDP and suits sleepy sensors?", ["CoAP", "HTTP"], 0, "It fits into a few bytes."], ["What's a sign of life for?", ["To tell “nothing new” from “dead”", "To keep the clock right"], 0, "Both would be silence otherwise."], ["A camera counts people. What does it send?", ["The number", "The pictures, to be safe"], 0, "Less data, and nobody's face."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("ssn", 3, {
    icon: "🧭", summary: "No GPS indoors. How strength, time and steps tell you where something is, and how well they do it.",
    formulas: [
      { f: "d = 10^((A − RSSI) ÷ (10 n))", says: "Distance from strength. A: at 1 m. n: 2 to 4.", ex: "" },
      { f: "d = c × t ÷ 2", says: "From the time there and back. 1 ns: 15 cm.", ex: "" },
      { f: "new = guess + k × (seen − guess)", says: "Joins steps and radio.", ex: "" }],
    steps: [
      card("Three circles", `<p>One beacon tells you <b>how far</b>, not where: you're on a circle. Two circles cross at two points. A third one decides. Since all of them are a bit wrong, take four or more, and find the place that fits <b>best</b>.</p>`,
        choice("GPS also has to find out your clock's error. How many satellites does it need for a place in space?", ["4", "3"], 0, "Four unknowns: three for the place, one for the time.")),
      card("Strength", `<p>The further, the weaker. In open space n is 2, in houses 3 or more. It's free, since each radio measures it. But a <b>body</b> in between costs 10 dB, and that looks like more than double the distance.</p>`,
        plain("A = −45 dBm at 1 m, n = 2. You hear −65. How far, in m?", 10, "", "10^(20 ÷ 20) = <b>10</b>.")),
      card("Time", `<p>Light runs 30 cm in a nanosecond. Send a message there and back, take away the time the other side needed, and halve it. <b>UWB</b> gets it right to 10 cm, Wi-Fi to 1 to 2 m. A body in between hardly matters.</p>`,
        plain("There and back takes 40 ns. How far, in m (0.3 m a ns)?", 6, "", "40 × 0.3 ÷ 2 = <b>6</b>.")),
      card("Steps", `<p>Your phone feels each step, and a gyro tells the direction. That's exact from one step to the next. But each small error <b>stays</b>, and they add up. After 100 m you may be 5 m off.</p>`,
        choice("What's the trouble with radio, on the other hand?", ["It jumps, but doesn't run away", "It runs away, too"], 0, "Each time it asks anew.")),
      card("The best of both", `<p>Go with the steps. After each one, move a <b>little</b> towards where the radio says you are. The jumps get smoothed out, and the drift is held back. It's the Kalman idea again.</p>`,
        plain("Steps say 12.0 m, radio says 14.0. You go 15% of the way. Where are you, in m?", 12.3, "", "12 + 0.15 × 2 = <b>12.3</b>.", { tol: 0.005 })),
      card("Whose place is it?", `<p>Where someone is tells you where they work, pray, sleep, and with whom. So: only with their yes, only as exactly as needed, and not stored. Often the <b>device</b> can find its own place, and tells nobody.</p>`,
        choice("A museum guide should start when you stand before a picture. How do you build it?", ["The phone hears beacons and decides by itself", "A server follows all visitors"], 0, "Same service, no list of who was where.")),
      worked("how far is my router?", [
        ["At 1 m: −44 dBm. At 4 m: −63", meas], ["n = 19 ÷ (10 × log₁₀ 4) = 3.1", sum], ["Now I hear −69", meas], ["d = 10^((−44 + 69) ÷ 31) = 10^0.81 = 6.4 m", sum], ["Really 8 m. I'd say “far”, and leave it at that", ""]]),
      ask(plain("A = −40, n = 3, you hear −70. How far, in m?", 10, "", "10^(30 ÷ 30) = <b>10</b>.")),
      card("Fault finding: through the wall", `<p>Your badge says that you're in the kitchen. You're in the living room, right beside the wall.</p>`,
        choice("What would help most?", ["Beacons that are read more often", "A second kind of hint, such as “did you go through the door?”"], 1, "A map helps a lot: people don't walk through walls.")),
      lab("deg-ssn3", "where am I?", `<p>Four beacons and a step counter, both of them liars. Together they find you.</p>`),
      reading("b", "Steps and radio together: how many metres off on average?", "", 0.55, 0.61),
      compare("b", "both together", 0.58, "", "Steps alone 0.75, radio alone 1.21."),
      practice],
    gens: [
      () => { const A = M.pick([40, 45, 50]), n = M.pick([2, 2.5, 3]), x = M.pick([5, 10, 15, 20, 25]); return plain(`A = −${A} dBm at 1 m, n = ${n}. You hear −${A + x}. How far, in m?`, 10 ** (x / 10 / n), "", `10^(${x} ÷ ${10 * n}) = <b>${r3(10 ** (x / 10 / n))}</b>.`, { tol: 0.03 }); },
      () => { const t = M.pick([10, 20, 40, 66, 100]); return plain(`There and back takes ${t} ns. How far, in m (0.3 m a ns)?`, t * 0.15, "", `${t} × 0.3 ÷ 2 = <b>${r3(t * 0.15)}</b>.`); },
      () => { const a = M.pick([15, 18, 20, 24]), r = M.pick([2, 4, 10]); return plain(`At 1 m, −45 dBm. At ${r} m, −${45 + a}. What's n?`, a / (10 * Math.log10(r)), "", `${a} ÷ (10 × log₁₀ ${r}) = <b>${r3(a / (10 * Math.log10(r)))}</b>.`); },
      () => { const s = M.int(5, 20), d = M.pick([1, 2, 4]), k = M.pick([0.1, 0.15, 0.2, 0.5]); return plain(`Steps say ${s} m, radio says ${s + d}. You go ${k * 100}% of the way. Where are you, in m?`, s + k * d, "", `${s} + ${k} × ${d} = <b>${r3(s + k * d)}</b>.`, { tol: 0.005 }); },
      () => { const n = M.pick([50, 100, 200]), e = M.pick([1, 2, 5]), l = 0.7; return plain(`Your direction is off by ${e}°, and you walk ${n} steps of ${l} m. How many metres to the side do you end up?`, n * l * Math.sin(e * PI / 180), "", `${r3(n * l)} × sin ${e}° = <b>${r3(n * l * Math.sin(e * PI / 180))}</b>.`); },
      () => oneOf([["Which one hardly minds a body in between?", ["Time of flight", "Signal strength"], 0, "The wave gets weaker, but not much later."], ["Which one drifts away with time?", ["Steps and gyro", "Beacons"], 0, "Each error stays."], ["You need “in the same room or not”. What's simplest?", ["Infrared or sound", "Signal strength"], 0, "They don't go through walls."]])
    ] });

  // ---------- Unit 4 ----------
  G.add("ssn", 4, {
    icon: "🤝", summary: "A net you can rely on, even if parts of it die. And one that knows less about you than it could.",
    formulas: [
      { f: "all work = p^n · at least one works = 1 − (1 − p)^n", says: "In a row, or side by side.", ex: "" },
      { f: "p = 2 × yes − ½", says: "The share behind shy answers (two coins).", ex: "40% yes: 30%" }],
    steps: [
      card("In a row, or side by side", `<p>A message passes through five nodes. Each works 99% of the time. All five: only 95%. But with two separate ways, it fails only if <b>both</b> do.</p>`,
        plain("Two separate ways, each works with 0.95. What's the chance that at least one does?", 0.9975, "", "1 − 0.05² = <b>0.9975</b>.", { tol: 0.001 })),
      card("Tree or mesh", `<p>In a <b>tree</b>, each node has one way to the top. If one dies, its whole branch is silent. In a <b>mesh</b>, nodes find a way round. The price: more listening, and rules so that nothing goes round in circles.</p>`,
        choice("Your net has 25 sensors, and one near the gateway dies. Which one suffers most?", ["The tree", "The mesh"], 0, "Near the root hang the most branches.")),
      card("At least once", `<p>“Did you get it?” — silence. Was the message lost, or the <b>answer</b>? You can't know. So send again, and give each message a <b>number</b>, so that the other side ignores doubles.</p>`,
        choice("“Turn the lamp the other way” arrives twice. What happens?", ["Nothing, it's back as it was", "It works"], 0, "Better say “lamp ON”. That may arrive ten times.")),
      card("Whom do you believe?", `<p>A dead sensor is easy. The bad ones are those that <b>lie</b>: 85.0 °C, forever. With three, take the middle one, and one may lie. With five, two may.</p>`,
        whole("Seven sensors, you take the middle one. How many may be wrong?", 3, "The other four are still the majority: <b>3</b>.")),
      card("What does it give away?", `<p>One power reading each minute shows when you get up, cook, shower, and that you're on holiday. No name needed, the <b>pattern</b> is enough. Three rules help: <b>collect less</b>, <b>keep it shorter</b>, <b>work it out at home</b>.</p>`,
        choice("The electricity company needs a bill. What does the meter send?", ["One sum a month", "Each minute, they may need it one day"], 0, "“One day” is not a purpose. The law sees it like that, too.")),
      card("A shy answer", `<p>Ask a crowd a secret question. Each tosses a coin: heads, tell the truth. Tails, toss again and say what the coin says. So nobody can tell what <b>your</b> yes means. But the <b>crowd's</b> share can be worked out.</p>`,
        plain("45% say yes. What's the real share, in percent?", 40, "", "2 × 45 − 50 = <b>40</b>.")),
      worked("how reliable is my net?", [
        ["Each node works 98% of the time", meas], ["The way goes through 4 nodes: 0.98⁴ = 0.92", sum], ["Two separate ways: 1 − 0.08² = 0.994", sum], ["Silent for 1.9 hours a day with one way, for 9 minutes with two", sum]]),
      ask(plain("Three nodes in a row, each works with 0.9. What's the chance that all do?", 0.729, "", "0.9³ = <b>0.729</b>.")),
      card("Fault finding: the thief of batteries", `<p>In your mesh, the two nodes beside the gateway are empty after a month. All others are nearly full.</p>`,
        choice("Why?", ["All messages go through them", "They have bad batteries"], 0, "Give those two a plug, or a second gateway at the other end.")),
      lab("deg-ssn4", "can you trust it?", `<p>Break nodes, catch liars, read a power meter like a detective. Then look round your own home.</p>`),
      reading("m", "In the mesh with 3 broken nodes: how many percent get through?", "", 96, 100),
      compare("m", "mesh with 3 broken", 98, "", "In the tree: 65."),
      practice],
    gens: [
      () => { const p = M.pick([0.9, 0.95, 0.98, 0.99]), n = M.int(2, 6); return plain(`${n} nodes in a row, each works with ${p}. What's the chance that all do?`, p ** n, "", `${p}<sup>${n}</sup> = <b>${r3(p ** n)}</b>.`, { tol: 0.005 }); },
      () => { const p = M.pick([0.5, 0.7, 0.8, 0.9]), n = M.int(2, 4); return plain(`${n} separate ways, each works with ${p}. What's the chance that at least one does?`, 1 - (1 - p) ** n, "", `1 − ${r3(1 - p)}<sup>${n}</sup> = <b>${M.round(1 - (1 - p) ** n, 4)}</b>.`, { tol: 0.005 }); },
      () => { const y = M.pick([30, 35, 40, 50, 60]); return plain(`With the two coins, ${y}% say yes. What's the real share, in percent?`, 2 * y - 50, "", `2 × ${y} − 50 = <b>${2 * y - 50}</b>.`); },
      () => { const n = M.pick([3, 5, 7, 9]); return whole(`${n} sensors, you take the middle one. How many may be wrong?`, (n - 1) / 2, `<b>${(n - 1) / 2}</b>, so that the right ones are still the majority.`); },
      () => { const v = [0, 1, 2, 3].map(() => M.int(195, 215)); v.splice(M.int(0, 4), 0, M.pick([850, 3, 999])); const s = [...v].sort((a, b) => a - b); return whole(`Five sensors say ${v.join(", ")}. Which value do you believe?`, s[2], `Sorted: ${s.join(", ")}. The middle one: <b>${s[2]}</b>.`); },
      () => { const p = M.pick([0.9, 0.99, 0.999]); return plain(`It works ${p * 100}% of the time. How many hours a year is it silent?`, (1 - p) * 8760, "", `${r3(1 - p)} × 8,760 = <b>${r3((1 - p) * 8760)}</b>.`); }
    ] });
})();
