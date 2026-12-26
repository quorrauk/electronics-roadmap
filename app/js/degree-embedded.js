// Degree, Year 3: Embedded Systems (five units). Step format: see maths-data.js.
(function () {
  const { M, G, r3, eng, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table } = EB.DEGREE.kit;
  const bin = (n, w) => n.toString(2).padStart(w, "0");

  // ---------- Unit 1 ----------
  G.add("ems", 1, {
    icon: "🔍", summary: "Look at the two wires of a bus, and read the conversation bit by bit.",
    formulas: [
      { f: "START: SDA falls while SCL is high", says: "STOP: SDA rises while SCL is high.", ex: "" },
      { f: "first byte = address × 2 + R/W", says: "The last bit says read (1) or write (0).", ex: "0x68, write: 0xD0" },
      { f: "rise time ≈ 0.85 × R × C", says: "Pull-up times the capacitance of the wires.", ex: "4.7 kΩ × 100 pF: 0.4 µs" }],
    steps: [
      card("Registers, not magic", `<p>A library call such as <code>digitalWrite</code> ends in one thing: a number written to a special address. That address isn't memory but a <b>register</b>, wired to the pins.</p><p>The datasheet says which bit does what. If you know that, no chip is closed to you.</p>`,
        choice("Why set a bit with <code>PORTB |= 1 << 5</code> and not with <code>PORTB = 32</code>?", ["It's shorter", "It leaves the other seven pins alone"], 1, "The other line switches them all off.")),
      card("Two wires, many chips", `<p>On I²C, both wires are <b>pulled up</b> by resistors. A chip can only pull a wire <b>down</b> or let go. So two chips never fight, and anyone can say “0”.</p>`,
        choice("One chip lets go of the wire, another pulls it down. What's on the wire?", ["High", "Low"], 1, "Low always wins. That's how the answer “I'm here” works.")),
      card("Start, eight bits, answer", `<p>Data may change only while the clock is <b>low</b>, and is read while it's <b>high</b>. Break that rule on purpose, and you have the two signals that aren't data: START and STOP.</p><p>After each 8 bits comes a ninth clock. If the receiver is there, it pulls the wire low: ACK.</p>`,
        choice("After the address, the wire stays high on the ninth clock. What does it mean?", ["Nobody has that address", "All is well"], 0, "High means that nobody pulled.")),
      card("The address", `<p>An address has 7 bits. They're sent first, then one bit for read or write. So a chip at 0x68 shows up as 0xD0 or 0xD1 on the wires. Some datasheets print that number, and you wonder why nothing answers.</p>`,
        whole("A datasheet gives “0x90 for writing”. Which 7-bit address is that, as a decimal number?", 72, "0x90 is 144, and half of it is <b>72</b>, or 0x48.")),
      worked("nine clocks by hand", [
        ["Bits on the wire: 1 0 0 1 0 0 0, 1, 0", meas], ["The first seven: 1001000 = <b>0x48</b>", sum], ["The eighth: 1, so it's a read", ""], ["The ninth: 0, somebody answered", ""], ["Next bytes: 0x19 and 0x80", meas], ["A temperature chip: 0x1980 = 6528 steps of 1/256 °C: <b>25.5 °C</b>", sheet]]),
      card("Why the edges are round", `<p>A chip pulls down fast. But going up, only the resistor pulls, and it has to fill the wire's capacitance. With long wires the edge gets round, and the bit is read too early.</p>`,
        choice("Your bus fails with a 1 m cable. What do you try first?", ["Smaller pull-ups, or a slower clock", "Larger pull-ups"], 0, "Smaller ones fill faster. Not below about 1 kΩ at 3.3 V: the chips must still be able to pull down.")),
      ask(whole("At 100 kHz, how many µs do 9 clocks take?", 90, "One clock takes 10 µs: <b>90 µs</b> for each byte.")),
      card("Fault finding: works alone, fails together", `<p>A display works. A sensor works. With both on the bus, the readings are nonsense. The scanner shows only <b>one</b> address.</p>`,
        choice("What's wrong?", ["Both have the same address", "The cable is too short"], 0, "Both answer at once. Many boards have a jumper or a pin for a second address.")),
      lab("deg-e4", "read a bus with your own eyes", `<p>Write the decoder. Then catch the lines of a real program, and find out who's talking to whom.</p>`),
      reading("t", "What temperature is hidden in the capture?", "°C", 25.4, 25.6),
      compare("t", "the temperature", 25.5, "", "0x19 is 25, and 0x80 is a half."),
      practice],
    gens: [
      () => { const a = M.int(0x10, 0x77), r = M.pick([0, 1]); return whole(`The first eight bits after START are ${bin(a * 2 + r, 8).replace(/(.{7})/, "$1 ")}. Which address is it, as a decimal number?`, a, `The first seven bits: <b>${a}</b> (0x${a.toString(16).toUpperCase()}). The last one says ${r ? "read" : "write"}.`); },
      () => { const f = M.pick([100, 400]), n = M.int(2, 8); return plain(`A message has ${n} bytes, at ${f} kHz. How many µs do its ${n * 9} clocks take?`, n * 9 * 1000 / f, "", `${n * 9} × ${1000 / f} µs = <b>${r3(n * 9 * 1000 / f)} µs</b>.`); },
      () => { const r = M.pick([1, 2.2, 4.7, 10]), c = M.pick([50, 100, 200, 400]); return plain(`Pull-ups of ${r} kΩ on a bus with ${c} pF. How many ns does the edge take to rise?`, 0.847 * r * c, "", `0.85 × ${r} × ${c} = <b>${r3(0.847 * r * c)} ns</b>. (The standard allows 1,000 ns at 100 kHz.)`, { tol: 0.03 }); },
      () => { const b = M.int(1, 7); return whole(`Which decimal number has only bit ${b} set?`, 2 ** b, `2<sup>${b}</sup> = <b>${2 ** b}</b>.`); },
      () => { const h = M.int(10, 40), l = M.pick([64, 128, 192]); return plain(`A temperature chip sends the bytes ${h} and ${l}. The second counts in 1/256 °C. What's the temperature?`, h + l / 256, "°C", `${h} + ${l} ÷ 256 = <b>${r3(h + l / 256)} °C</b>.`); },
      () => oneOf([["When may SDA change during data?", ["While SCL is low", "While SCL is high"], 0, "A change while it's high means START or STOP."], ["Which bus needs a select wire for each chip?", ["I²C", "SPI"], 1, "I²C uses addresses instead."], ["Which is faster?", ["SPI", "I²C"], 0, "It drives its wires both ways, with no resistors to wait for."], ["What does UART lack?", ["A clock wire", "A data wire"], 0, "Both sides must agree on the speed."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("ems", 2, {
    icon: "📮", summary: "A small device sends short messages to a post office, and whoever is interested gets them. Even over poor Wi-Fi.",
    formulas: [
      { f: "publish(topic, message)", says: "The sender doesn't know who listens.", ex: "house/hall/temp" },
      { f: "+ matches one level, # matches the rest", says: "Wildcards for listeners.", ex: "house/+/temp" },
      { f: "length: 7 bits a byte, top bit = “more”", says: "Short messages stay short.", ex: "321 = C1 02" }],
    steps: [
      card("Don't call, post", `<p>Web pages work by asking: “Anything new?” For a battery sensor, that's wasteful. With <b>MQTT</b>, each device posts to a <b>broker</b>, and the broker passes it on to everyone who subscribed.</p><p>Add a second display tomorrow, and the sensor never notices.</p>`,
        choice("10 screens want the same temperature. How often does the sensor send it?", ["10 times", "Once"], 1, "The broker does the copying.")),
      card("Topics", `<p>A topic is a path: <code>house/hall/temp</code>. A listener can ask for <code>house/+/temp</code> (every room) or <code>house/#</code> (all of it).</p><p>Go from general to particular, and use no spaces.</p>`,
        choice("Does <code>house/+/temp</code> match <code>house/attic/box/temp</code>?", ["Yes", "No"], 1, "A + stands for exactly one level.")),
      card("Every byte counts", `<p>A web request drags along hundreds of bytes of text. An MQTT message with a topic of 15 letters and a value of 3 needs 22 bytes. Fewer bytes means less time with the radio on, and longer battery life.</p>`,
        whole("Header 2 bytes, topic length 2 bytes, topic 12 letters, message 4 letters. How many bytes in all?", 20, "2 + 2 + 12 + 4 = <b>20</b>.")),
      card("A length of any size", `<p>One byte can count to 255. But lengths may be long. So each byte carries <b>7 bits</b>, lowest first, and its top bit says “there's more”.</p><p>321 = 2 × 128 + 65. So: 65 with the top bit set (0xC1), then 2.</p>`,
        whole("The bytes are 0x80 and 0x01. Which length is that?", 128, "0 + 1 × 128 = <b>128</b>.")),
      worked("how sure is sure enough?", [
        ["Quality 0: send once, and hope. Fine for a temperature every minute", ""], ["Quality 1: repeat until the broker confirms. It may arrive twice", ""], ["Quality 2: exactly once, with four messages. Slow", ""], ["“Light on” twice does no harm: quality 1 is fine", ""], ["“Toggle the light” twice is wrong. So send the <b>state</b> you want, not a change", ""]]),
      card("The last will", `<p>What if a battery dies? The device can't say goodbye any more. So when it connects, it leaves a <b>last will</b> with the broker: “If you don't hear from me, post ‘offline’ to my status topic.”</p>`,
        choice("Who sends the “offline”?", ["The device", "The broker"], 1, "The device is gone, after all.")),
      card("Locks", `<p>Never use an open test broker for your real home. Everyone can read it, and anyone can post to it. At home: a broker of your own, a password for each device, and <b>TLS</b> if it leaves the house.</p>`,
        choice("Your door sensor posts to a public test broker. What's the problem?", ["Strangers can see when nobody is home", "It's too slow"], 0, "And they can post “closed” themselves.")),
      ask(whole("Which two bytes stand for a length of 200? Give the first as a decimal number.", 200, "200 = 1 × 128 + 72. The first is 72 + 128 = <b>200</b>, and the second is 1. (Funny, but correct.)")),
      card("Fault finding: they throw each other out", `<p>Two boards run the same sketch. Each connects, and at once loses the connection, over and over.</p>`,
        choice("What have you forgotten?", ["Each device needs its own client name", "A better antenna"], 0, "The broker lets in the newcomer and drops the old one with the same name.")),
      lab("deg-l1", "a sensor that posts", `<p>Build each message byte by byte in Python. Then let a XIAO do it, and pull its plug.</p>`),
      reading("b", "How many bytes does your message have?", "", 21.5, 22.5),
      compare("b", "one message", 22, "", "The same reading as a web request took 123."),
      practice],
    gens: [
      () => { const n = M.pick([128, 129, 200, 300, 321, 400, 500, 1000]); return whole(`An MQTT length is ${n}. What's the <b>second</b> byte, as a decimal number?`, Math.floor(n / 128), `${n} ÷ 128 = ${Math.floor(n / 128)}, rest ${n % 128}. So <b>${Math.floor(n / 128)}</b>.`); },
      () => { const a = M.int(0, 127), b = M.int(1, 7); return whole(`The length bytes are ${a + 128} and ${b}. Which length is that?`, a + 128 * b, `(${a + 128} − 128) + ${b} × 128 = <b>${a + 128 * b}</b>.`); },
      () => { const t = M.int(8, 30), m = M.int(2, 12); return whole(`Topic of ${t} letters, message of ${m} letters, quality 0. How many bytes, with 2 bytes of header and 2 for the topic's length?`, t + m + 4, `2 + 2 + ${t} + ${m} = <b>${t + m + 4}</b>.`); },
      () => { const n = M.pick([20, 40, 100]), s = M.pick([10, 30, 60]); return whole(`A device posts ${n} bytes every ${s} s. How many bytes in a day?`, n * 86400 / s, `${86400 / s} times ${n} = <b>${n * 86400 / s}</b>.`); },
      () => oneOf([["Which pattern gets every room's humidity?", ["house/+/hum", "house/#/hum"], 0, "# may only stand at the end."], ["A message was marked as retained. What does a new listener get?", ["The last value at once", "Nothing until the next one"], 0, "Handy for a display that has just been switched on."], ["Quality 1. What must your program cope with?", ["The same message twice", "Messages from strangers"], 0, "It's “at least once”."], ["Which message is safer to repeat?", ["“on”", "“toggle”"], 0, "Twice on is still on."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("ems", 3, {
    icon: "⚡", summary: "The chip drops everything, does one small thing, and goes back as if nothing had happened.",
    formulas: [
      { f: "volatile", says: "This variable may change behind the compiler's back.", ex: "" },
      { f: "copy shared data with interrupts off", says: "Otherwise you may read half of it.", ex: "" },
      { f: "load = time in the ISR × how often", says: "Keep it far below 1.", ex: "5 µs × 10,000/s: 5%" }],
    steps: [
      card("Look, or be told", `<p>Your loop checks a button each time round. If something else takes 200 ms, a short press is lost.</p><p>With an <b>interrupt</b>, the pin itself taps the processor on the shoulder. It stops, runs your short function (the <b>ISR</b>), and carries on.</p>`,
        choice("A press lasts 80 ms, and the loop is busy for 300 ms at a time. What does looking do?", ["It misses many presses", "It counts them all"], 0, "It's looking the other way most of the time.")),
      card("In and out", `<p>While an ISR runs, others wait. So: note it down, set a flag, get out. No <code>delay</code>, no <code>Serial.print</code>, no sums with decimals.</p>`,
        choice("Which belongs in an ISR?", ["<code>count++</code>", "Drawing on a display"], 0, "The drawing can wait for the loop.")),
      card("Behind the compiler's back", `<p>The compiler sees a loop that never changes <code>flag</code>, so it reads it only once and keeps the copy. Your ISR changes it, and nobody notices.</p><p><code>volatile</code> says: read it afresh each time.</p>`,
        choice("<code>while (!flag);</code> hangs for ever, though the ISR sets the flag. What's missing?", ["<code>volatile</code>", "<code>delay</code>"], 0, "The compiler was too clever.")),
      card("Half a number", `<p>An Uno handles 8 bits at a time. To read a 16-bit counter it needs two steps. If the interrupt comes <b>in between</b> while 255 turns into 256, you get the old upper half and the new lower one: 0. Or 511.</p><p>So: interrupts off, copy, interrupts on. Only a few steps long.</p>`,
        choice("<code>volatile</code> is there. Does it also protect from this?", ["Yes", "No"], 1, "It makes sure that you read. It doesn't make it one step.")),
      worked("a press that counts once", [
        ["One press on the scope: 7 edges within 2 ms", meas], ["Each edge calls the ISR", ""], ["The ISR looks at the clock: less than 30 ms since the last edge? Then go", ""], ["Two real presses are at least 100 ms apart", mine], ["So 30 ms catches the bouncing and never a real press", sum]]),
      card("Who goes first?", `<p>If two interrupts wait, the more <b>important</b> one goes first. On larger chips it may even interrupt the other. Give the short and urgent ones the higher level, not the ones you like best.</p>`,
        choice("Sound every 125 µs, a button now and then. Which gets the higher priority?", ["The button", "The sound"], 1, "Nobody notices a button that comes 1 ms late. A gap in the sound, everybody does.")),
      ask(plain("An ISR takes 8 µs and is called 20,000 times a second. How much of the processor does it use, in %?", 16, "%", "8 µs × 20,000 = 0.16 s in each second: <b>16%</b>.")),
      card("Fault finding: it resets by itself", `<p>Since you added a print to the ISR, the ESP32 restarts now and then with “Interrupt wdt timeout”.</p>`,
        choice("What's going on?", ["The ISR takes too long, and a watchdog pulls the brake", "The power supply is weak"], 0, "Move the print into the loop.")),
      lab("deg-e2", "no press gets lost", `<p>Let two counters race: one that looks, one that gets told. Then give the slow loop more and more work.</p>`),
      reading("m", "Press 10 times quickly. How many did the interrupt counter count?", "", 9.5, 10.5),
      compare("m", "presses counted", 10, "", "More than 10? Then it's still bouncing."),
      practice],
    gens: [
      () => { const t = M.pick([2, 5, 8, 10]), f = M.pick([1000, 5000, 10000, 20000]); return plain(`An ISR takes ${t} µs and is called ${f} times a second. How much of the processor does it use, in %?`, t * f / 1e4, "%", `${t} µs × ${f} = <b>${r3(t * f / 1e4)}%</b>.`); },
      () => { const f = M.pick([8, 16, 80, 240]), n = M.pick([40, 80, 400]); return plain(`${n} steps at ${f} MHz. How many µs is that?`, n / f, "", `${n} ÷ ${f} = <b>${r3(n / f)} µs</b>.`); },
      () => { const p = M.pick([20, 40, 60]), b = M.pick([100, 200, 400]); return plain(`A press lasts ${p} ms. The loop looks once every ${b} ms. How likely does it see the press, in %?`, 100 * p / b, "%", `${p} ÷ ${b} = <b>${r3(100 * p / b)}%</b>.`); },
      () => { const h = M.int(2, 6); return whole(`A 16-bit counter goes from ${h * 256 - 1} to ${h * 256}. You read the upper byte before and the lower byte after the step. What do you get?`, (h - 1) * 256, `Upper ${h - 1}, lower 0: <b>${(h - 1) * 256}</b>.`); },
      () => oneOf([["Where do you print?", ["In the loop", "In the ISR"], 0, "The ISR only sets a flag."], ["What does <code>volatile</code> do?", ["Makes it faster", "Forces a fresh read each time"], 1, "The compiler may not keep a copy."], ["On an ESP32, reading a 32-bit number is one step. Two numbers that belong together?", ["Still need protection", "Are safe too"], 0, "The interrupt can come between them."], ["Why keep interrupts off only briefly?", ["Others have to wait, and may get lost", "It costs power"], 0, "A few steps are fine."]])
    ] });

  // ---------- Unit 4 ----------
  G.add("ems", 4, {
    icon: "🧵", summary: "Write each job as if it had the chip to itself. A small operating system shares it out.",
    formulas: [
      { f: "the most important task that's ready runs", says: "Priority decides, always.", ex: "" },
      { f: "a queue holds (in − out) × time", says: "It smooths bursts, but not a constant excess.", ex: "10/s in, 4/s out: +6/s" },
      { f: "a mutex: one at a time", says: "Take it, use it, give it back at once.", ex: "" }],
    steps: [
      card("Three loops at once", `<p>Read a sensor each 50 ms, draw a picture that takes 100 ms, and answer a button at once. In one loop that's a mess.</p><p>With an <b>RTOS</b>, you write three <b>tasks</b>, each with its own endless loop. The system switches between them so quickly that they seem to run together.</p>`,
        choice("What does a task do while it waits for its next turn?", ["It spins in a loop", "It sleeps, and the others get the time"], 1, "That's why you write <code>vTaskDelay</code> and not a busy wait.")),
      card("Who runs?", `<p>There's one simple rule: of all tasks that are <b>ready</b>, the one with the highest priority runs. If a more important one wakes up, it takes over at once, in the middle of a line.</p>`,
        choice("A high-priority task never sleeps. What happens to the others?", ["They get a little time", "They never run"], 1, "They starve. So every task must wait for something.")),
      card("A queue between them", `<p>One task measures, another writes it to a slow display. If they shared a variable, one could read what the other is half-way through writing.</p><p>So pass messages through a <b>queue</b>: put in at one end, take out at the other. And a task that waits for a message sleeps until one comes.</p>`,
        plain("10 messages a second go in, 4 come out. The queue has 9 places. After how many seconds is it full?", 1.5, "", "It gains 6 a second: 9 ÷ 6 = <b>1.5 s</b>.")),
      card("One at a time", `<p>Two tasks print to the same screen, and the letters mix. A <b>mutex</b> is a key: only whoever holds it may print. Hold it briefly, and always give it back.</p>`,
        choice("Task A holds key 1 and wants key 2. Task B holds key 2 and wants key 1. What happens?", ["They wait for ever", "The faster one wins"], 0, "A deadlock. If everyone takes the keys in the same order, it can't happen.")),
      worked("the trouble on Mars", [
        ["1997: the Pathfinder lander keeps restarting itself on Mars", ""], ["A <b>low</b> task held a key", ""], ["The <b>high</b> one needed that key, and waited", ""], ["A <b>middle</b> one had nothing to do with it, but kept the low one from running", ""], ["So the middle one held up the high one. That's priority inversion", sum], ["The cure: whoever holds a key that a high task wants gets its priority for that time. One setting, sent by radio", ""]]),
      card("How much stack?", `<p>Each task needs its own <b>stack</b> for its variables. Too little, and it writes over its neighbour. Too much, and memory runs out. FreeRTOS can tell you how much was never used.</p>`,
        choice("You gave a task 4,096 bytes, and 3,200 were never used. What do you do?", ["Give it about 1,500", "Give it exactly 896"], 0, "Leave room for the rare case.")),
      ask(whole("A task takes 3 ms and runs every 10 ms, another takes 8 ms every 40 ms. How busy is the chip, in %?", 50, "30% + 20% = <b>50%</b>.")),
      card("Fault finding: smooth, then stuck", `<p>Your queue has 8 places, and the reader is a little slower than the writer. For a while it all runs. Then readings go missing.</p>`,
        choice("Does a queue of 100 places cure it?", ["Yes", "No, it only takes longer to fill"], 1, "A queue helps with bursts. If more comes in than goes out all the time, send less or read faster.")),
      lab("deg-e3", "three tasks and a queue", `<p>Let a fast task feed a slow one. Watch the queue fill, and see which readings get lost.</p>`),
      reading("q", "After about how many seconds is the queue of 8 full?", "s", 1, 1.7),
      compare("q", "time to a full queue", 1.3, "s", "It gains about 6 a second."),
      practice],
    gens: [
      () => { const i = M.pick([10, 20, 25]), o = M.pick([4, 5, 8]), n = M.pick([8, 10, 16, 32]); return plain(`${i} messages a second go in, ${o} come out. The queue has ${n} places. After how many seconds is it full?`, n / (i - o), "s", `${n} ÷ ${i - o} = <b>${r3(n / (i - o))} s</b>.`); },
      () => { const a = M.pick([1, 2, 3]), b = M.pick([4, 5, 8]); return plain(`Task A: ${a} ms every 10 ms. Task B: ${b} ms every 20 ms. How busy is the chip, in %?`, 100 * (a / 10 + b / 20), "%", `${10 * a}% + ${5 * b}% = <b>${10 * a + 5 * b}%</b>.`); },
      () => { const n = M.int(3, 6), s = M.pick([2048, 4096]); return whole(`${n} tasks with ${s} bytes of stack each. How many bytes in all?`, n * s, `<b>${n * s}</b>. An Uno has 2,048 in all, an ESP32 over 300,000.`); },
      () => { const b = M.pick([12, 20, 30]), i = M.pick([10, 15]), o = M.pick([4, 5]); const t = b / i; return plain(`A burst of ${b} messages comes at ${i} a second. ${o} a second are read. How many places must the queue have at least?`, Math.ceil(b - o * t - 1e-9), "", `The burst lasts ${r3(t)} s, and ${r3(o * t)} are read meanwhile: ${r3(b - o * t)}, so <b>${Math.ceil(b - o * t - 1e-9)}</b>.`); },
      () => oneOf([["Two tasks share a display. What do you use?", ["A mutex", "A higher priority"], 0, "One at a time."], ["Which task should have the lowest priority?", ["Writing a log", "Reading the emergency stop"], 0, "The log can wait."], ["How does a task wait properly?", ["<code>vTaskDelay</code> or a queue", "<code>while (millis() < t);</code>"], 0, "The second one burns time and starves the others."], ["What passes data safely from an ISR to a task?", ["A queue, with the <code>FromISR</code> call", "A global array"], 0, "And it wakes the task too."]])
    ] });

  // ---------- Unit 5 ----------
  G.add("ems", 5, {
    icon: "🎹", summary: "“It never stuttered when I tried it” is no proof. A sum on paper is.",
    formulas: [
      { f: "load U = Σ Cᵢ ÷ Tᵢ", says: "Work time over period, for each task.", ex: "" },
      { f: "safe if U ≤ n(2^(1/n) − 1)", says: "A quick test. It fails some sets that are fine.", ex: "3 tasks: 78%" },
      { f: "R = C + Σ ⌈R ÷ Tⱼ⌉ × Cⱼ", says: "Over all more important tasks. Repeat until R stands still.", ex: "" }],
    steps: [
      card("Late is wrong", `<p>A sound chip wants a fresh block of samples every 5.8 ms. If it comes after 6 ms, there's a click. The numbers were right, but <b>late</b>.</p><p>That's real time: not fast, but <b>always on time</b>.</p>`,
        choice("Which one is a hard deadline?", ["An airbag within 20 ms", "A web page within a second"], 0, "Late is as bad as never.")),
      card("Two numbers for a task", `<p>For each task, write down its <b>worst</b> work time C and its period T. Its share of the chip is C ÷ T. Add up all shares: the load U.</p><p>Above 100%, nothing helps. Below that, it depends.</p>`,
        plain("C = 2 ms, T = 8 ms, and C = 5 ms, T = 20 ms. How large is U, in %?", 50, "%", "25% + 25% = <b>50%</b>.")),
      card("Who's most important?", `<p>Not the one you care about most, but the one with the <b>shortest period</b>. This rule is called <b>rate monotonic</b>, and no other fixed order can do better.</p>`,
        choice("Sound every 6 ms, screen every 50 ms, knobs every 20 ms. Which order?", ["Screen, knobs, sound", "Sound, knobs, screen"], 1, "Shortest period first.")),
      card("A quick test", `<p>With shortest-first, n tasks are <b>always</b> fine if U is at most n × (2<sup>1/n</sup> − 1). For 2 tasks that's 83%, for 3 it's 78%, and for many it's 69%.</p><p>Above it, they may still be fine. Then you need the exact test.</p>`,
        choice("3 tasks with U = 85%. What does the quick test say?", ["It fails", "It can't tell"], 1, "The limit is a promise below, not a ban above.")),
      worked("the exact test", [
        ["A: 2 ms every 6. B: 4 ms every 20. How late can B finish, at worst?", mine], ["Start: R = 4", ""], ["In 4 ms, A comes ⌈4 ÷ 6⌉ = 1 time: R = 4 + 2 = 6", sum], ["In 6 ms, ⌈6 ÷ 6⌉ = 1 time: R = 6. It stands still", sum], ["So B is done after <b>6 ms</b> at worst. Its limit is 20", sum]]),
      card("Waiting for a key", `<p>If a lesser task holds a mutex that you need, you wait for it, however important you are. Add that time, the <b>blocking</b>, to your R.</p>`,
        plain("Sound: C = 1.9 ms. The screen task may hold the shared key for up to 3 ms. How late can the sound finish, at worst, in ms?", 4.9, "", "1.9 + 3 = <b>4.9 ms</b>. It still fits into 5.8.")),
      ask(plain("A: 1 ms every 4. B: 2 ms every 10, less important. What's B's worst time, in ms?", 3, "", "R = 2, then 2 + 1 = 3, then ⌈3 ÷ 4⌉ = 1: <b>3 ms</b>.")),
      card("Two buffers", `<p>How does the sound go on while you work out the next block? With <b>two buffers</b>: the hardware (DMA) plays one, while you fill the other. Then they swap.</p><p>Larger blocks give you more time, but the key you press sounds later.</p>`,
        plain("256 samples at 44,100 a second. How many ms does one block last?", 5.8, "", "256 ÷ 44.1 = <b>5.8 ms</b>.")),
      card("Fault finding: it clicks now and then", `<p>The synthesiser runs clean for a minute, then clicks. It happens only while you turn a knob and the screen redraws.</p>`,
        choice("Where do you look?", ["The work times on average", "The worst case, with everything at once"], 1, "The average is fine. Deadlines are missed in the worst moment.")),
      lab("deg-l2", "a synthesiser with proof", `<p>Work out the worst case of five tasks, then build them on a XIAO and measure how close they come.</p>`),
      reading("u", "How busy is the chip with all tasks, in %?", "%", 69, 73),
      compare("u", "load of all tasks", 71, "%", "Below the limit, so shortest-first is safe."),
      practice],
    gens: [
      () => { const t = [M.pick([5, 10]), M.pick([20, 25]), M.pick([50, 100])], c = [M.int(1, 2), M.int(3, 6), M.int(8, 15)]; const u = c.reduce((a, x, i) => a + x / t[i], 0); return plain(`Tasks of ${c[0]}/${t[0]}, ${c[1]}/${t[1]} and ${c[2]}/${t[2]} ms (work/period). How large is the load, in %?`, 100 * u, "%", `${c.map((x, i) => r3(100 * x / t[i]) + "%").join(" + ")} = <b>${r3(100 * u)}%</b>.`); },
      () => { const n = M.pick([2, 3, 4, 5]); const v = 100 * n * (2 ** (1 / n) - 1); return plain(`What's the quick limit for ${n} tasks, in %?`, v, "%", `${n} × (2<sup>1/${n}</sup> − 1) = <b>${r3(v)}%</b>.`); },
      () => { const ta = M.int(4, 8), ca = M.int(1, 2), cb = M.int(2, 7), tb = 40; let R = cb, L = [cb]; for (let k = 0; k < 50; k++) { const q = cb + Math.ceil(R / ta) * ca; if (q === R) break; R = q; L.push(R); } return whole(`A: ${ca} ms every ${ta}. B: ${cb} ms every ${tb}, less important. What's B's worst time, in ms?`, R, `R goes ${L.join(" → ")}: <b>${R} ms</b>.`); },
      () => { const n = M.pick([64, 128, 256, 512]), f = M.pick([22050, 44100, 48000]); return plain(`Blocks of ${n} samples at ${f} a second. How many ms do you have for each?`, 1000 * n / f, "", `${n} ÷ ${f / 1000} = <b>${r3(1000 * n / f)} ms</b>.`); },
      () => { const c = M.pick([1.5, 1.9, 2.4]), b = M.pick([0.5, 1, 3]); return plain(`The most important task works ${c} ms. A lesser one may hold its key for ${b} ms. How late can it finish at worst, in ms?`, c + b, "", `${c} + ${b} = <b>${r3(c + b)} ms</b>.`); },
      () => oneOf([["Which task gets the highest priority?", ["The one with the shortest period", "The one with the most work"], 0, "Rate monotonic."], ["The load is 105%. Which order of tasks saves you?", ["None", "Shortest first"], 0, "There isn't enough time in the day."], ["How do you shorten the wait for a shared key?", ["Hold it only while copying", "Raise the priority of everybody"], 0, "Copy quickly, then work on the copy."], ["Which work time belongs in the sum?", ["The average", "The worst"], 1, "A promise must hold on the worst day."]])
    ] });
})();
