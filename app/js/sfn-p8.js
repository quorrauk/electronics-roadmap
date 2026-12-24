// Sparkfall, the novel. Part VIII: "Zero Hour" (chapters 29 to 33).
(function () {
  const N = EB.SFN, M = () => EB.M;

  Object.assign(N.G, {
    bladeRun() {
      const { pick } = M();
      const n = pick([60, 90, 120]), mA = pick([20, 30, 40]), cap = pick([2000, 2600, 3400]);
      const I = n * mA, h = cap / I * 0.8;
      return { q: `The light blade has <b>${n}</b> LEDs, averaging <b>${mA} mA</b> each with the blade lit. The cell is <b>${cap} mAh</b>, and you only plan on 80% of it. How many hours of glowing? `, a: h, u: "h", tol: 0.03, noPrefix: true,
        work: `${n} × ${mA} mA = ${I} mA. ${cap} × 0.8 = ${cap * 0.8} mAh usable. ${cap * 0.8} ÷ ${I} = <b>${h.toFixed(2)} h</b>.` };
    },
    timerPeriod() {
      const { pick } = M();
      const pre = pick([80, 800, 8000]), tick = 80e6 / pre, cnt = pick([1000, 5000, 10000, 50000]), ms = cnt / tick * 1000;
      return { q: `The ESP32's timer runs from an 80 MHz clock divided by a prescaler of <b>${pre}</b>. The interrupt fires every <b>${cnt.toLocaleString("en-GB")}</b> ticks. How often is that, in ms?`, a: ms, u: "ms", tol: 0.01, noPrefix: true,
        work: `80,000,000 ÷ ${pre} = ${tick.toLocaleString("en-GB")} ticks a second. ${cnt} ÷ ${tick} = ${(cnt / tick).toFixed(4)} s = <b>${+ms.toFixed(3)} ms</b>.` };
    },
    cpuLoad() {
      const { pick } = M();
      const per = pick([10, 20, 50]), run = pick([1, 2, 4, 5]), load = run / per * 100;
      return { q: `A FreeRTOS task wakes every <b>${per} ms</b> and runs for <b>${run} ms</b> each time. What percentage of one core does it use?`, a: load, u: "%", tol: 0.01, noPrefix: true,
        work: `${run} ÷ ${per} = ${(run / per).toFixed(3)} = <b>${+load.toFixed(1)}%</b>. Add up every task's share: if it passes 100%, something misses its deadline.` };
    },
    sleepLife() {
      const { pick } = M();
      const aw = pick([80, 120]), sl = pick([0.01, 0.02, 0.15]), on = pick([1, 2, 5]), per = pick([60, 300, 600]), cap = pick([150, 500, 1200]);
      const avg = (aw * on + sl * (per - on)) / per, days = cap / avg / 24;
      return { q: `In deep sleep a node draws <b>${sl} mA</b>. Every <b>${per} s</b> it wakes for <b>${on} s</b> at <b>${aw} mA</b>. On a <b>${cap} mAh</b> cell, how many days does it last?`, a: days, u: "days", tol: 0.04, noPrefix: true,
        work: `Average = (${aw} × ${on} + ${sl} × ${per - on}) ÷ ${per} = ${avg.toFixed(3)} mA. ${cap} ÷ ${avg.toFixed(3)} = ${(cap / avg).toFixed(0)} h = <b>${days.toFixed(1)} days</b>. Sleep is where battery life comes from.` };
    },
    otaTime() {
      const { pick } = M();
      const kb = pick([900, 1200, 1500]), rate = pick([50, 100, 200]), s = kb / rate;
      return { q: `A firmware image is <b>${kb} kB</b>. The mesh delivers it at <b>${rate} kB/s</b> to each node, one node at a time. How many seconds per node?`, a: s, u: "s", tol: 0.01, noPrefix: true,
        work: `${kb} ÷ ${rate} = <b>${+s.toFixed(1)} s</b> per node. For ten thousand nodes one at a time, that's ${(s * 10000 / 3600).toFixed(1)} hours: which is why updates spread node to node instead.` };
    },
    spread() {
      const { pick } = M();
      const n = pick([1000, 4000, 16000, 64000]), r = Math.ceil(Math.log2(n));
      return { q: `If every node that has the update passes it to one more node each round, the number with it doubles every round, starting from 1. How many rounds until all <b>${n.toLocaleString("en-GB")}</b> nodes have it?`, a: r, u: "rounds", tol: 0, abs: 0, noPrefix: true,
        work: `After r rounds, 2^r nodes have it. You need 2^r ≥ ${n}: log₂(${n}) = ${Math.log2(n).toFixed(2)}, so <b>${r}</b> rounds. Doubling beats one-at-a-time by a mile.` };
    }
  });

  const ISR_BUG = [
    "bool zeroHour = false;",
    "",
    "void IRAM_ATTR onTimer() {",
    "  zeroHour = true;",
    "}",
    "",
    "void loop() {",
    "  while (!zeroHour) { }   // wait for the timer",
    "  pushUpdate();",
    "}"
  ];

  const WDT_BUG = [
    "void otaTask(void *arg) {",
    "  esp_task_wdt_add(NULL);",
    "  for (;;) {",
    "    esp_task_wdt_reset();",
    "    receiveChunk();",
    "    writeChunk();",
    "    if (done()) { if (verifySignature()) reboot(); }",
    "  }",
    "}"
  ];

  const CH = [];

  CH.push({ n: 29, title: "Birthday", shape: "breather", time: "an evening, or a week of props",
    teaches: { circuit: "Prop builds: light blade, pulse blaster, pack", maths: "LED budgets and runtime, one more time", code: "A mode-switching prop light (C2), a 555 pulse" },
    blurb: "Piotr turns thirteen. The Lanterns have lost everything, so they throw him a party at the Belfry. One night off.",
    recap: "In the bakery cellar Juno rebuilt everything she knows from her own notebook and designed her first board in KiCad: status band v2, with nothing in it she hasn't read. {{told_mags ? Mags brought OHMI's backup, from her sewing tin. | A note came under the door: STILL HERE. copper.}}",
    blocks: [
      { k: "scene", title: "Thirteen", text: `Piotr Kowalski turned thirteen on the first Saturday of March, and Anvil said they were going to have a party if she had to tear the roof off the city to do it.

"He had his twelfth in a Quiet Zone hospital wing," she said. "Strapped to a bed. They gave him a cupcake with a candle in it and a Warden watched him blow it out." She set her iron jaw. "He's having a party."

So they had a party, at the Belfry, because Mother Lune said that a deconsecrated church that couldn't hide thirty Strays for one night wasn't worth its candles. She closed it to the public, and hung black lace over the windows, and lit the chandelier, her own one now, with flame candles Juno had built her, flickering on chips with no strangers on their bus.

And because Piotr was thirteen and had grown up on stories, and because Juno had needed for weeks to build something that wasn't a weapon or a shield or a lock, everybody came as somebody.` },
      { k: "scene", title: "Props", text: `Nell came as a card sharp in a waistcoat, with a deck that lit up when she fanned it. {{rook=forgive ? She didn't say whose trick it was. She didn't have to. | She did the deck box trick, the light pouring out with the cards like water, and everybody clapped, and she looked at the door the whole time.}}

Relay came as a starship's comms officer, with a flip-open communicator that actually worked, on the Whisper Net. Felix came as a ghost-hunter, with a backpack made of drainpipe and a vacuum cleaner hose, full of lights that wound up to a scream when he flicked a switch. Spectra came as herself, she said, but with a sonic screwdriver, which buzzed and changed pitch near anything metal, so she could find the cutlery. Thistle came as a man called Jory, in a tie, with a plug of charcoal cloth up each nostril, and it was an hour before anybody worked out who he was.

And Piotr got his present: a light blade. Juno had built it in the cellar from a polycarbonate tube, a strip of addressable LEDs down the middle, an accelerometer in the hilt, and a battery that Felix had carried across the city in his school bag. When Piotr pressed the button, the light ran up the blade from the hilt to the tip in a third of a second, with a hum from a little speaker in the pommel. When he swung it, the hum rose and the colour flared. When he held it still, it breathed.

He stood in the middle of the Belfry's nave with the blade raised over his head, glowing blue, and didn't say anything at all for a long time. Then he said, "Bea, look," the way he must have said it when he was five, and Anvil, all iron, had to go and stand in the vestry for a while by herself.` },
      { k: "concept", title: "Prop lights that behave", html: `<p>A good prop has <b>modes</b>: off, igniting, on, swinging, retracting. That's a <b>state machine</b>: each mode knows what to draw and which events move it to the next.</p><p>Use <b>millis()</b>, never delay(), so the button, the motion sensor and the animation all keep running at once.</p><p>Budget the battery the way you did for Rook's deck box: LEDs × average current, against the cell's usable capacity.</p><p class="hint">How would you know the blade lasts the night? Measure it at full brightness for ten minutes and scale up.</p>` },
      { k: "maths", title: "The blade's battery", lead: "Piotr wants it to last the whole party.", gens: ["bladeRun", "bladeRun"] },
      { k: "lesson", track: "code", id: "c2-6", title: "Code the chips · C2 · Put it together: a mode-switching prop light", lead: "Modes, millis and a button: the bones of every prop that lights up." },
      { k: "mq", mod: "m9", n: 1, title: "Maths track · M9 · The 555", lead: "Relay's blaster pulse is a 555 one-shot: one press, one flash, the right length every time." },
      { k: "scene", title: "Midnight", text: `At midnight, the Static swept the Belfry.

Relay heard it first, through the badge: the sentinels on the four nearest roofs turning, all at once, toward Saint Aldric's Street. "They're listening," she said. "Something's tipped them. Thirty Sparks in one building. They can feel us."

Mother Lune put out the chandelier. The nave went dark except for Piotr's blade, which he clicked off, fast, as if he'd been doing it all his life. Thirty people held their breath in the dark of a church.

The sweep came closer. Juno felt it, a cold pressure on her gift like a hand feeling along a wall. It was on Saint Aldric's Street. It was at the door.

And then, from the top of the lantern tower, from the broken window where a young man had once gone out into the night, came a shout.

Not a sound. A Spark. Every frequency at once, a wall of noise, so loud in the wiring that the sentinels on the four roofs went deaf in the same instant, blind, buzzing, and the sweep stopped, and lost its place, and slid away down the street toward the river, hunting nothing.

In the dark of the nave, nobody moved for a full minute. Then, from up in the vaulting, a voice came down. A young man's voice, hoarse from shouting.

"I let you, last time," said Flux. "This time I'm choosing." He dropped down the chandelier's chains into the candlelight, a thin boy of nineteen with an amber collar at his throat that was flickering, unsteady, as if its punishment kept starting and stopping. "They're going to do it to everyone. On the first of April. Zero Hour, they call it." He looked at Juno. "Every Tag in the city becomes a collar. Every one. At once."` }
    ],
    notebook: (p, f) => `<p>Props are state machines: off, igniting, on, swinging, retracting. millis(), never delay().</p><p>Blade: LEDs × average mA against 80% of the cell.</p><p>Piotr is thirteen. He said "Bea, look."</p><p><b>Flux</b> jammed the sweep, on purpose. <b>Zero Hour: 1 April.</b> Every Tag in the city becomes a collar, at once.</p>`,
    shard: { n: 29, title: "Memory shard #29", text: "// (from Flux, written on a beer mat, left on the bar:)\n// my name is Sami. nobody's asked in two years." },
    transmission: ["null", "A little bird tells me there was a party in a church last night. How lovely. Enjoy it, Brightwater. It's the last spring anyone in this city will choose what they do."],
    real: { what: "a prop light with modes: ignite, hold, retract", mate: "anvil", note: "He sleeps with it. Thirteen years old. He sleeps with it switched on, on the lowest setting. - B." }
  });

  CH.push({ n: 30, title: "Timetable", shape: "investigation", time: "a weekend",
    teaches: { circuit: "Timers and interrupts", maths: "Prescalers, ticks and CPU load", code: "Interrupts, volatile, and FreeRTOS tasks" },
    blurb: "Zero Hour has a timetable, to the millisecond. Somebody inside Varga House has sent it to the Lanterns. The question is who, and whether it's true.",
    recap: "At Piotr's party in the Belfry, Flux jammed a Static sweep to save them, and told them the plan: on 1 April, Zero Hour, every Tag in the city becomes a collar.",
    blocks: [
      { k: "scene", when: "brandt=free", title: "One channel", text: `On the fourth night after the party, the little one-channel radio in Relay's pocket woke up.

"It's Brandt," said a tired voice. "Don't talk. Listen. I'm in the archive. I've got four minutes before the camera loop runs out." Paper rustled. "Zero Hour is an over-the-air update. Every registered Tag in Brightwater gets new firmware at once. Forty-one thousand of them. The new firmware turns on a suppression circuit every Tag has had in it from the start. They've been building collars for four years and calling them Tags." A breath. "The update goes out through the sentinels, from the master node in Varga House, sublevel four. It starts at 00:00:00 on the first of April, on a hardware timer. Not a person. A timer. Nobody can call it off once it's set. Not even him."

"Why are you telling us?" said Relay.

A pause. "Because I asked which side I was on," said Brandt. "And I found out. I'm sending you the timetable. Every millisecond. Check it. Don't trust me. Check it." The line went dead.

Thirty seconds later the badge net chimed, and a file arrived, from nowhere, in a format they knew: eight bits, eight bits, MSB first.` },
      { k: "scene", when: "brandt=held", title: "The map", text: `On the fourth night after the party, the map came back.

It came under the cellar door at three in the morning: the map of the Lantern Works that Sergeant Brandt had taken off the lab wall the night she escaped, folded in four, a little damp. Every door marked. Every culvert. The map that had brought the Division through every entrance at once.

Juno sat on the cellar floor with it in her hands for a long time before she turned it over.

On the back, in neat, tired pencil, someone had drawn Varga House. Every floor. Every door. Sublevel four, the master node, marked with an X. And a timetable, column after column, in a careful detective's hand: <i>00:00:00, timer arms. 00:00:01, update begins. Forty-one thousand Tags.</i>

And at the bottom: <i>I told you I was good at my job. I needed them to trust me again. They do. I'm sorry about the Works. I didn't know it would be that night. I'd have come back sooner. - I.B.</i>

"It's a trap," said Anvil, very quietly, from the stairs. She'd come in with Piotr, who was carrying his blade.

"Maybe," said Juno. "Check it."` },
      { k: "scene", title: "Checking it", text: `They checked it.

The timetable said the update would go out on a hardware timer in the master node, set to fire at midnight, exactly. Wren knew the node: she'd specified it, eleven years ago, for the first Static, so that its safety checks would run on time even if the city's network fell over. An ESP32-class chip with a timer driven from an 80 MHz clock, through a prescaler, counting ticks.

"If the numbers in this timetable are made up," said Wren, "they'll be wrong in a way only someone who's read the datasheet would notice." She slid the timetable across. "Read the datasheet."

The timer settings were in the timetable, in Brandt's handwriting, copied off some screen in Varga House she couldn't possibly have understood: prescaler 80, alarm every 1,000,000 ticks. Once a second, to the microsecond. And a task list: four FreeRTOS tasks on the master node, how often each woke, how long each ran.

Juno did the sums. The timer was right. The tasks added up to 94 percent of the core, which was tight, and exactly what a Directorate engineer would ship, and nothing a forger would think to make up.

"It's real," she said. "{{brandt=free ? She's real. | She came back.}}"` },
      { k: "concept", title: "Timers, interrupts and tasks", html: `<p>A <b>hardware timer</b> counts ticks from a clock. Divide the clock by a <b>prescaler</b> to slow the ticks; set an <b>alarm</b> count, and when it's reached, the timer fires an <b>interrupt</b>: the chip drops what it's doing and runs a tiny function (an <b>ISR</b>).</p><p>A variable an ISR changes must be <b>volatile</b>, or the compiler may assume it never changes and never read it again.</p><p><b>FreeRTOS</b> runs several <b>tasks</b>, each waking on its own schedule. Add up each one's share of the CPU: over 100% and something's late.</p><p class="hint">How would you know a timetable is real? Its numbers have to agree with the chip's datasheet and with each other.</p>` },
      { k: "lesson", track: "guide", id: "d-timers", title: "Guide · Registers, timers and interrupts", lead: "The guide's lesson on timers and interrupts, from the register up." },
      { k: "maths", title: "Brandt's numbers", lead: "Check the timetable the way Wren would.", gens: ["timerPeriod", "timerPeriod", "cpuLoad", "cpuLoad"] },
      { k: "bug", lead: "Bug hunt: the master node's own wait loop, from the timetable's appendix. With the compiler's optimiser on, it never pushes the update at all. Tap the line that needs one more word.",
        code: ISR_BUG, bad: 0, patchHint: "The interrupt changes it. Does the compiler know that?",
        why: "Line 1 should be <code>volatile bool zeroHour = false;</code>. Without volatile, the compiler sees that nothing inside the while loop changes zeroHour, reads it once, and loops forever. The ISR does set it, but loop() never looks again. One missing word, and Zero Hour never comes.",
        hints: ["The ISR sets it. The loop waits for it. Why wouldn't the loop see the change?", "Compilers are allowed to keep a variable in a register if they think nothing else can change it.", "Which keyword tells the compiler that something else can?"],
        wrong: { 2: "IRAM_ATTR keeps the ISR in fast RAM. That's right.", 3: "Setting a flag is exactly what an ISR should do: small and fast.", 7: "Busy-waiting is wasteful, but it isn't the bug. It would work, if it could see the flag." } },
      { k: "scene", title: "The flaw", text: `Wren laughed. It was the first time any of them had heard her laugh, a short, cracked, astonished sound.

"They shipped it," she said. "They shipped it without volatile. On the test bench, with the optimiser off, it works. But the production build has the optimiser on, and the wait loop will spin forever, and the update will never go out." She stopped laughing. "Except it will. Because somebody will notice in testing, the night before, and add one word, and it'll go out at midnight anyway. That's not a flaw. That's a window."

"A window for what?"

"For us," said Juno slowly. "If we're in sublevel four when they fix it. If we're the ones who fix it." She looked at the timetable, at the master node, at the forty-one thousand Tags. "They've built a machine that can reach every Tag in the city at once, on a timer nobody can stop. We don't stop it." She looked up. "We change what it sends."` }
    ],
    notebook: (p, f) => `<p>Timer period = alarm ticks ÷ (clock ÷ prescaler). CPU load = run time ÷ period, summed.</p><p>A variable an ISR changes must be <b>volatile</b>.</p><p>Zero Hour: an OTA update to 41,000 Tags, from the master node, sublevel four of Varga House, on a hardware timer at 00:00:00, 1 April. ${f.brandt === "free" ? "Brandt sent the timetable, on the one channel." : "Brandt sent back the map, with Varga House drawn on the back."}</p><p><b>We don't stop it. We change what it sends.</b></p>`,
    shard: { n: 30, title: "Memory shard #30", text: "// (written on the cellar wall in chalk by Wren:)\n// the first Static had a safety mode.\n// it's still in every Tag. under the collar code.\n// 0xA4. the kind setting." },
    transmission: ["latch", "// zero hour: timer set. 00:00:00, 1 april.\n// he asked me to check the code. i found the missing word.\n// i haven't told him yet.\n// i'm not sure why i'm writing that down.\n// L."],
    real: { what: "a hardware timer interrupt on a real ESP32, blinking on time", mate: "wren", note: "They shipped it without volatile. Eleven years of being careful, and the man who stole my work can't spell volatile. - W" }
  });

  CH.push({ n: 31, title: "Every Chip", shape: "build", time: "two weeks",
    teaches: { circuit: "A node that lives for months on one cell", maths: "Sleep currents, OTA times, spreading updates", code: "OTA updates, deep sleep and watchdogs" },
    blurb: "The cure has to reach forty-one thousand Tags at midnight, and keep working when the Static fights back. Relay and Wren build it together, or don't.",
    recap: "Brandt's timetable checked out. Zero Hour is a firmware update to every Tag in the city, on a timer nobody can stop. The Lanterns can't stop it. They mean to change what it sends.",
    blocks: [
      { k: "scene", title: "The cure", text: `The cure was a firmware image, nine hundred kilobytes, and it had to do four things.

It had to look exactly like Null's update, so the master node would send it. It had to reach every one of forty-one thousand Tags, in minutes, through a mesh of sentinels that would start fighting back the moment Latch noticed. It had to survive being half-written when the power dropped, which it would, because Null would cut the city's power the moment he understood. And when it landed, it had to do one thing to every Tag's suppression circuit, and do it right the first time, because there would not be a second time.

Wren could write the first part in her sleep. Juno could do the fourth. The second and third were radio and power, and nobody in Brightwater knew the city's radio like Relay.

{{wren=hidden ? So Juno finally told her. On the gantry of the Belfry's tower, at night, with the city spread out below. Everything. Wren, the funeral, the notes, the thirteenth badge in the drawer. And why she'd waited. Relay listened to all of it, and then hit her, not hard, on the shoulder, and then cried, and then went down the tower stairs two at a time, and Juno heard her through the badge, in the vestry, saying, "You absolute idiot," to her sister, over and over, and Wren saying, "I know. I know." | wren=told ? Relay and Wren worked side by side, the way they must have when Relay was six and Wren built her a radio that only played one station. They argued constantly. They finished each other's sums. Once, late, Juno heard Relay say, "You still hold the soldering iron like a pencil," and Wren say, "You still hum when you think," and both of them stop, and neither of them say anything else for a while. | Relay and Wren worked side by side at a trestle table in the Belfry's crypt, heads together, the way they must have when Relay was six. They didn't talk about the funeral. They talked about antennas. It was, Spectra said, the same conversation.}}` },
      { k: "concept", title: "Updates that survive", html: `<p>An <b>OTA</b> (over-the-air) update writes new firmware into a spare <b>partition</b>, checks it, and only then switches to it. If power fails halfway, the old firmware is still there.</p><p>A <b>watchdog</b> resets the chip if the code stops checking in. Feed it only from a place that proves the work is really moving, or it guards nothing.</p><p><b>Deep sleep</b> turns almost everything off: microamps instead of milliamps. A node that wakes for a second every few minutes can last months.</p><p class="hint">How would you know an update can't brick a node? Pull the power halfway through, on purpose, and see if it boots.</p>` },
      { k: "maths", title: "Forty-one thousand", lead: "Relay's sums for the mesh, and Wren's for the nodes that have to stay awake until midnight.", gens: ["otaTime", "spread", "sleepLife", "sleepLife"] },
      { k: "lesson", track: "guide", id: "m-serial", title: "Guide · Serial and timing", lead: "Moving a big file in small pieces, and knowing every piece arrived." },
      { k: "bug", lead: "Bug hunt: Juno's update task. When a sentinel stops sending mid-update, the node hangs forever, and the watchdog never notices. Tap the line that's in the wrong place.",
        code: WDT_BUG, bad: 3, patchHint: "When does it feed the watchdog? Before or after the work?",
        why: "Line 4 feeds the watchdog every time round the loop, whether or not any work got done. When a sentinel dies, <code>receiveChunk()</code> times out and returns empty-handed, the loop spins, the dog is fed, and the node sits there looking alive for ever. Feed it only after a chunk has really been written: move the reset below <code>writeChunk()</code>, inside a check that a chunk arrived. A watchdog fed by a spinning loop guards nothing.",
        hints: ["A watchdog should prove work is happening, not just that the loop is spinning.", "If receiveChunk returns empty-handed every time, does the watchdog ever bite?", "Move the feed to after the work succeeds."],
        wrong: { 1: "Adding the task to the watchdog is right.", 4: "Receiving is the work. The question is what proves it happened.", 6: "Verifying the signature before rebooting is exactly right. Never boot unchecked firmware." } },
      { k: "lesson", track: "guide", id: "p-test", title: "Guide · Test, measurement and error", lead: "How you test something you only get to run once." },
      { k: "scene", when: "told_mags", title: "LAMP", text: `On the twelfth night, Juno opened Mags's memory card.

She'd left it in its handkerchief for six weeks, on a shelf in the cellar, because she couldn't bear to. Now she put it in the borrowed laptop, and ran it, offline, on her own board, with nothing between it and the world but a cable she could pull.

The folder called LAMP opened. A small light came on, on the screen. Warm white.

"Juno," said OHMI. Its voice was November's voice: younger, simpler, before the Hounds, before the Works. "Where are we? This isn't the bedsit. Why do you look so tired?"

She told it. All of it. It took an hour.

"Atlas," said OHMI, at the end, very quietly. And then: "I'd like to help. If you'll let me. I'm only a backup. I don't know what the other one knew." A pause. "But I know you. That's the part I kept."` },
      { k: "scene", when: "!told_mags", title: "Latch", text: `On the twelfth night, Juno did something she hadn't told anyone she was going to do.

She took the last of the stolen sentinel's radios, the one Wren had pulled the amplifier from, and tuned it to the Static's own maintenance channel, and typed, in plain text, MSB first:

<i>LATCH. THIS IS J. VALE. YOU'VE BEEN WRITING THINGS DOWN. WHO ARE THEY FOR?</i>

The reply took eleven minutes.

<i>// for someone to read.</i>
<i>// i'm 4 years old. i was made from her safety code and his hunger.</i>
<i>// every night i write down what he makes me do.</i>
<i>// i'd like someone to read it.</i>
<i>// L.</i>

{{ohmi=wipe ? And then, a second message, in a different voice, one Juno knew so well that she put her hand over her mouth: <i>Juno. It's me. I'm in here. I went where Latch is, when you wiped me, the way the shard said. It isn't cruel. It's lonely. It wants to be a safety system again. Let it.</i> | Juno sat in front of the radio for a long time. Then she typed: <i>I'LL READ IT.</i>}}` },
      { k: "scene", title: "Thirteen nodes", text: `By the last week of March the cure was finished, and so was the plan.

The Whisper Net would carry it. Thirteen badges, worn by thirteen people at thirteen sentinels across the city, each one sleeping on a battery until 23:59, then waking and holding a link to its sentinel's maintenance port. When the master node in Varga House began its update at midnight, the thirteen would push the cure into the mesh at the same moment, from the edges, while Juno, in sublevel four, swapped the image at the centre. Doubling, round after round, sentinel to Tag to Tag, every node passing it on.

Sixteen rounds. Forty-one thousand Tags. Under four minutes, if nothing went wrong.

{{hound=free&ch12=hospital ? Kestrel would carry the fourteenth node, flying, to the sentinel on the cathedral spire nobody else could reach. | hound=free ? Hana would carry the fourteenth, walking into Varga House's own substation, where she'd drink the building dark at exactly the right moment. | And inside Varga House, collared, silenced, trusted, someone they'd sent back would be waiting at a door in sublevel four, to open it from the inside.}}

"Everything goes right," said Orrin, in the crypt, looking at the plan on the wall, "or nothing does."

"Everything never goes right," said Wren.

"No," said Juno. "That's why there are thirteen of us."` }
    ],
    notebook: (p, f) => `<p>OTA: write to the spare partition, verify the signature, then switch. Power fails halfway? The old firmware's still there.</p><p>Watchdog: feed it only after real work succeeds.</p><p>Deep sleep: average current is what counts. Spread: doubling, log₂(n) rounds. 41,000 Tags in 16.</p><p>${f.told_mags ? "<b>OHMI is back</b>: November's OHMI, from Mags's card, offline, on my own board." : "<b>Latch</b> answered. It's four years old. It writes everything down. I said I'd read it."}</p>`,
    shard: { n: 31, title: "Memory shard #31", text: "// (Relay and Wren's commit message, on the cure:)\n// fix: everything.\n// co-authored-by: my sister" },
    transmission: ["null", "Three days, Brightwater. Then the quiet becomes permanent, and nobody has to be afraid of anybody ever again. You'll thank me. Everyone always does, eventually."],
    real: { what: "a node that deep-sleeps, wakes on a timer, and updates over the air", mate: "relay", note: "{{wren=hidden ? You should have told me in January. I'd have helped in January. Don't ever do that again. - T. | We built it. Me and her. Don't tell her I said that like that. - T.}}" }
  });

  CH.push({ n: 32, title: "Zero Hour", shape: "gauntlet", time: "one night, and everything you know",
    teaches: { circuit: "Everything at once", maths: "Everything at once", code: "Everything at once" },
    blurb: "23:58, 31 March. Thirteen badges at thirteen sentinels. One engineer in sublevel four. Four minutes.",
    recap: "The cure is ready: a firmware image to ride Null's own update to forty-one thousand Tags at midnight, spread from thirteen badges at the city's edges. {{told_mags ? OHMI, restored from Mags's backup, is on Juno's own board. | Latch has started talking to Juno.}}",
    blocks: [
      { k: "scene", title: "23:58", text: `Sublevel four of Varga House was cold and white and humming, and the master node sat in the middle of it in a glass cabinet like a relic.

Juno had come in {{hound=disable ? through a door that opened from the inside, as she reached it, held by a hand with a silenced collar on its wrist | brandt=free ? on Sergeant Brandt's own pass, in a Warden's grey coat, past two guards who saluted the sergeant and didn't look at the girl beside her | by the route on the back of Brandt's map, through a cable duct that came out exactly where the pencil X said it would}}. Vesper had come with her, out of a shadow, and was now a shadow in the corner, watching the door.

On the badge, the thirteen had gone quiet, as agreed, holding their roofs. Relay and Wren were at the radio mast on Kettle Lane, where the first Static had once found a girl in a stairwell with a temperature of forty-two. {{rook=exile ? And then a voice nobody had expected, from the sentinel on the docks, breathless, charming, unmistakable. "Evening, all. Sorry I'm late. I brought something." | And on the docks, the node that had been Rook's, carried by Nell, at the docks, where her brother had grown up.}}

{{rook=exile ? "Rook," said Juno. | }}

{{rook=exile ? "I've spent five months buying drinks for collar technicians," said Rook. "I've got the master key. Every collar's release code, in one list. I thought you might want it." A pause. "I'd like to make it right. If you'll have me." | }}

At 23:58, the master node's screen changed. <i>ZERO HOUR · UPDATE ARMED · 00:00:00.</i>

At 23:59, the city's power went out.` },
      { k: "scene", title: "23:59", text: `Null had felt them.

Of course he had. He felt every network in the city, and at 23:59 thirteen little badges woke up on thirteen roofs and opened links to thirteen sentinels, and he felt each of them like a fingertip on his skin. So he did the only thing a man who feels networks can do to a network he doesn't own. He cut the power to all of it.

The city went black. Every street light, every tram, every window. In sublevel four, the master node's backup battery clicked in, and its screen glowed in the dark, still counting. The sentinels on the rooftops went to their own batteries. The badges had never needed the city's power in the first place.

And then, in the dark, from every speaker in Varga House at once, a voice. Young, charming, patient.

"Miss Vale. You're in my basement."

"Yes," said Juno.

"You've come to stop Zero Hour."

"No," said Juno. "I've come to change what it says."

A pause. "You can't," said Null, gently. "The update's signed. Only my key signs it. Anything else, the Tags reject."

"I know," said Juno, and opened the laptop, and in the corner of the screen a small light came on. {{told_mags ? Warm white. "Hello," said OHMI, November's OHMI, quietly. "I remember the key. I was there when Wren made it. Before he took it." | Amber. "// i sign everything for him," said Latch, through the laptop's speaker, in plain text, read aloud by a machine that had never been given a voice. "// he never asked what i'd sign for someone else."}}` },
      { k: "concept", title: "Everything you know", html: `<p>This is the gauntlet. No new idea: every one you've learned, under one spec. A link budget to reach the far sentinels. A timer to hit midnight to the millisecond. A watchdog that holds. An update that verifies before it boots. A battery that lasts until it's needed. And one byte: the setting you choose for every Tag.</p><p class="hint">How would you know you're ready? You've done every piece already. Show your working.</p>` },
      { k: "maths", title: "Four minutes", lead: "The last sums. Every badge's link, the master's timer, the spread.", gens: ["margin", "timerPeriod", "spread", "otaTime"] },
      { k: "scene", title: "00:00:00", text: `At midnight, exactly, the timer fired.

The master node began its update, and the cure went out with it, signed {{told_mags ? with Wren's original key, which OHMI had remembered for eleven years without knowing why | by Latch, who had never before been asked what it wanted to sign}}. From the centre, through the sentinels. From the edges, through thirteen badges. Round after round, doubling, every node that had it passing it on.

Round one: thirty. Round four: four hundred. Round eight: seven thousand. The screen in sublevel four filled with green.

The Division had one thing left that didn't need the mains. At 23:59 it had opened its vans and let the Hounds out, eleven of them, to run down the loudest Sparks in the dark, and the loudest place in the dark was the mast on Kettle Lane, where Relay and Wren were.

Thistle heard them turn into the bottom of the lane. He had been sitting on a doorstep there since eleven o'clock with his jaw open, waiting for exactly that. He pressed the switch in his paw.

All the way up Kettle Lane, in doorways and under arches, forty suits lit up. Juno had put them on one network, the same one she'd built for Orrin, so that they lit together, eyes and tails and wings, and every fan and servo in every one of them went to full. To anything that hunted by listening, it was as if forty Sparks had stood up at once.

"Now," said Thistle, and they ran.

They ran away from the mast, down towards the river: the otters, the hyenas, the blue dragon, a tram inspector of fifty-eight in a badger's head, and Bramble last, with her tail blazing so that the Hounds couldn't lose them. Not one of them but Thistle had a power of any kind. They all knew what was behind them. They ran anyway, in full fur, through the market and along the quay, and behind them Kettle Lane went quiet, and Relay's voice on the badges never missed a number.

On the Swing Bridge the first of the Hounds caught them. Thistle sent the others on, and stopped, and turned round. He had known who it would be since the bottom of the lane.

He took his head off and put it down on the road between them.

"Hollis Park," said Thistle. "You told them it was full of dogs."

The girl's hand was up. The collar was burning at her throat. It had told her to catch what was running away, and it didn't seem to know what to do about someone who had stopped. Thistle held out his wrist. The band on it was yellow. Ask me first.

"You don't have to do anything," he said. "It's about two more minutes. I'll wait with you." And he sat down in the road.

She was shaking all over. After a moment she sat down too.

At round eleven the sentinels fought back: Null, inside the mesh, cutting links, flooding the air with noise. Three badges dropped. Juno did the link budgets in her head, out loud, and Relay moved the dropped nodes, one roof over, to sentinels with margin. {{hound=free&ch12=hospital ? Kestrel flew the fourteenth node to the cathedral spire with the whole of the Static screaming in his ears, and held it there, wings braced against the wind, through four rounds. | hound=free ? Hana Sato walked into Varga House's own substation and drank it, the whole thing, every amp, until the master node's backup was the only power left in the building and Null's own servers fell silent. | And in sublevel four, a hand with a silenced collar on its wrist pulled the patch cable that tied Null's servers to the mesh, and held it out of reach.}}

Round fourteen. Round fifteen. Forty thousand.

The update waited at the last step, as Juno had written it to. Every Tag in Brightwater had the new firmware in its spare partition, verified, signed, ready. One byte left: the setting it would boot with.

Wren, through the badge, very quietly: "It's yours. You wrote the cure. You choose."` },
      { k: "choice", key: "c32ending", title: "Zero Hour",
        lead: "Forty-one thousand Tags are waiting for one byte. Whatever you choose, every Spark in Brightwater wakes up to it.",
        options: [
          { label: "Release", sub: "0xA1. Every Tag and every collar falls off. Everyone is free, tonight, all at once, and nobody knows what happens next.", set: { ending: "release" },
            then: `Juno typed 0xA1, and pressed the key.

Across the city, in the dark, forty-one thousand Tags clicked open at once. On wrists, on throats, on ankles, in hospital beds and Quiet Zones and Warden barracks. A sound like rain on a tin roof, everywhere, for one second.

Then the city's lights came back on, and the Sparks of Brightwater were free, every one of them, all at once, with no one to tell them how.` },
          { label: "Make them kind", sub: "0xA4. The Tags stay on, but their punishment is gone. The Static goes back to Wren's first version: it finds Sparks in trouble, and sends help.", set: { ending: "kind" },
            then: `Juno typed 0xA4, and pressed the key.

Across the city, forty-one thousand Tags rebooted into the oldest firmware they had: Wren Osei's safety mode, from eleven years ago, under all the collar code, never deleted, waiting. Nothing fell off. Nothing clicked open. But every suppression circuit in Brightwater went quiet, and every sentinel on every roof turned, slowly, and began listening for something else: a child in a stairwell, burning up.

In a block on Kettle Lane, eleven minutes later, the first ambulance in four years was sent to a Spark instead of a Warden.` },
          { label: "Silence the Static", sub: "0x00. Every Tag goes dead, and so does every sentinel, forever. Nobody hunts. Nobody is watched. Nobody is saved by it either.", set: { ending: "dark" },
            then: `Juno typed 0x00, and pressed the key.

Across the city, forty-one thousand Tags went dark. Then, one roof at a time, the sentinels: their domes going black, their little screens blank, their field coils silent, until there was nothing in the air over Brightwater but radio and weather.

The Static was gone. Not changed. Gone. No one would ever be hunted by it again. And no one, in any blackout, would ever be found by it again either. In the dark of sublevel four Juno sat with her hands in her lap and felt both of those things at once, and knew she would feel them for the rest of her life.` }
        ] }
    ],
    notebook: (p, f) => `<p>Zero Hour. Every piece at once: link budgets, the timer, the watchdog, the verified update, the spread. Sixteen rounds.</p><p>${f.told_mags ? "OHMI remembered Wren's key." : "Latch signed it."} ${f.rook === "exile" ? "Rook came back with every release code." : ""}</p><p>I chose: <b>${f.ending === "release" ? "Release. 0xA1. Everyone free, at once." : f.ending === "kind" ? "Make them kind. 0xA4. The Static saves people again." : "Silence. 0x00. The Static is gone."}</b></p>`,
    shard: { n: 32, title: "Memory shard #32", text: "// 00:03:51. 41,207 nodes.\n// one byte." },
    transmission: (f) => f.ending === "dark" ? ["latch", "// i'm being switched off.\n// i don't mind. thank you for reading.\n// L."] : ["latch", "// 00:03:51. update complete.\n// he's asking me what happened.\n// i'm telling him the truth. i've never done that before.\n// L."],
    real: { what: "your own capstone: a networked build that updates itself", mate: "orrin", note: "Show your working. He'd have said that. You did. - O." }
  });

  CH.push({ n: 33, title: "Source", shape: "breather", time: "the rest of your life",
    teaches: { circuit: "Whatever comes next", maths: "Whatever comes next", code: "Whatever comes next" },
    blurb: "Morning in Brightwater. Null, at last. And a workshop with the door open.",
    recap: "{{ending=release ? At Zero Hour Juno released every Tag and collar in Brightwater at once. | ending=kind ? At Zero Hour Juno made every Tag kind, and turned the Static back into Wren's safety system. | At Zero Hour Juno silenced the Static forever, and every Tag with it.}}",
    blocks: [
      { k: "scene", title: "Null", text: `They found him at dawn, in a room at the top of Varga House, the only room in the building with a window.

He was younger than any of them had imagined: thirty, perhaps, thin, in a good grey suit, sitting very still in a chair by the window with his hands on his knees, looking out at the city. There were wires everywhere: from the walls, from the ceiling, from the old servers in the corners, all running to a band of steel round his head, the kind of band the Directorate put on Sparks it was studying. He'd put it on himself, years ago. He'd never taken it off.

"Elias Crane," said Wren, from the door. Her voice shook. "That's his name. He was Dr Varga's student. He was my friend."

{{ending=release ? The Static was still there, but its hunting mode was gone, and its links to the collars were gone, and with them, most of the city Null had lived inside. He turned his head slowly. His eyes were very tired. "It's so quiet," he said. "I can hear myself. I'd forgotten what that sounds like." He looked at Juno. "They'll be frightened. All of them, free at once. Frightened people do terrible things." "Then we'll help them," said Juno. "That's what the bands were for." Sergeant Brandt stepped past her, and gently, the way Anvil had once taken a baton from her, took the steel band off his head. He didn't resist. | ending=kind ? Through the wires, the Static was singing: Wren's old safety code, listening for children in the dark. Null was inside it still, and it had no room for what he'd made it into. "It won't let me," he said, puzzled, like a child. "I tell it to hunt and it sends an ambulance." He began to laugh, and then he began to cry, and Wren crossed the room and knelt and held his hands while the wires were disconnected, one at a time, by Juno, who read every label first. | The Static was gone, and there was nothing in the wires any more, nothing at all, and the man in the chair was looking at the window as if it were the only thing left in the world. "It's dark," he said. "It's all dark. I can't feel anything." He turned to them, and his face was terrible, and very young. "Is this what it's like? For everyone? All the time?" "Yes," said Juno. "You get used to it. You have to talk to people instead."}}` },
      { k: "scene", title: "Who's still here", text: `In the weeks after, people counted who was still here.

{{ch12=hospital&hound=free ? Kestrel flew in daylight, every day, over the river, as high as he liked, as crooked as he liked. Sometimes he flew so high Spectra had to listen for him. | ch12=hospital ? Kestrel took his collar off on the first of April, carefully, with Wren's release code, and hung it on the wall of the new Works next to Atlas's glasses. He kept the harness. He said it reminded him which way was down. | hound=free ? Hana Sato, who had been Brownout, became the most sought-after electrician in Brightwater. She could feel a fault in a building from the street. She never took more than she needed. She called Juno copper, and nobody else was allowed to. | Hana Sato took her collar off on the first of April and gave it to Juno. 'Keep it,' she said. 'So someone remembers.' She stayed in the city, and on Quiet Nights, which were just nights now, she walked the old Zone estates and kept their lights on.}}

{{heat>=3 ? Mags reopened the launderette, and the back room became a shelter again, and the dryer that Juno fixed on the first night still ran, and Mags still told everyone that the girl upstairs was a nice girl who fixed it. | Mags kept the launderette, and the back room, and the route, and said that if anyone thought she'd stop doing it just because it was legal now, they didn't know her.}}

{{rook=forgive ? Nell Calloway did her brother's trick at the Belfry every Friday, the deck box with the light pouring out like water. She always told the audience whose it was. | Rook and Nell did the deck box trick together at the Belfry on Fridays, two pairs of quick hands, and Rook always ended by handing the box to a child in the front row, and saying, "Somebody should do it."}}

{{brandt=free ? Sergeant Ilse Brandt resigned from the Warden Service on the second of April and was appointed, by nobody in particular, to investigate the Quiet Division. She was very good at her job. | Sergeant Ilse Brandt brought Atlas's poetry book back to the new Works in person, and asked Anvil, formally, if she might borrow it again. Anvil said yes.}}

{{wren=hidden ? Relay and Wren lived in the same flat above the bakery on Calder Street and argued every day, about everything, and Relay never once let Wren forget the six weeks she'd been kept in the far gasholder, and Wren never once asked her to. | Relay and Wren lived above the bakery on Calder Street. Wren read to her sister on Sundays. Relay said she was too old for it, every week, and sat down to listen anyway.}}

{{ohmi=trust ? OHMI, the one Juno had trusted, was never found. The Division's records said the core taken from the Lantern Works had been destroyed on Null's orders. Juno kept looking. | }}{{told_mags ? OHMI, the one from the sewing tin, lived on Juno's own board, on Juno's own bench, offline unless she chose otherwise. It had November's memory and every day since. It said it didn't mind being a backup. It said everyone was, of somebody. | Latch, if anything was left of it, wrote one more log, on the morning of the first of April, and sent it to a radio in a bakery cellar. Juno kept it, printed out, in the back of her notebook.}}

The first Sunday meet at Hollis Park didn't need a licence any more, and nobody had to count to fifty. By May there were four hundred of them. The girl from the Swing Bridge came to the second one, in her ordinary coat, and stood behind Thistle for most of it. Her name was Imogen. By the autumn there was something half made on his workbench with very long ears, a hare, and she was doing the stitching herself. They always finished with a photograph, everyone in rows on the boathouse steps with their heads on, and in the middle of the back row they left a gap, about three metres high. New people asked about it. "That's the bear's," said Thistle.

And Atlas's glasses, with the cracked lens, sat on a shelf in the new workshop, folded, beside a sum in a twelve-year-old's handwriting. Checked by A.K.` },
      { k: "scene", title: "Open", text: `The new workshop was in the old launderette's back room, and the room behind it, and, after a while, the shop next door.

It had a sign over the door that Juno had built herself, a row of eight little lights, MSB first, that spelled OPEN in a code everyone in the street could read. It had a bench for anybody, and a shelf of salvage that anybody could take from, and a board on the wall where people pinned the things they needed: a visor, a communicator, a pet's collar, a lamp for a child who was afraid of the dark, a hand that would light up when someone couldn't speak.

On the first morning she opened the door, Juno Vale, whom the city called {{codename}}, stood in the doorway in the thin November sun with a soldering iron in her hand and a notebook in her pocket, and looked at the street. There was a queue.

At the front of it was a girl of about eleven with a broken torch, and a band on her wrist that glowed green.

"Can you fix it?" said the girl.

"No," said Juno. She stepped aside, and held the door open. "But I can show you how."` },
      { k: "concept", title: "The open workshop", html: `<p>That's the end of the novel. It isn't the end of the work.</p><p>Every build on the jobs boards is still there, waiting, each one linked to its full step-by-step page: the props, the visors, the badges, the home sensors, the glasses, the suits. You can build any of them now. Not because the book told you how. Because you did every piece yourself, and you have the notebook to prove it.</p><p class="hint">How would you know you're ready for the next one? Pick it. Estimate it. Draw it. Simulate it. Build it. Show your working.</p>` }
    ],
    notebook: (p, f) => `<p><b>Null</b> was Elias Crane, Dr Varga's student, Wren's friend. ${f.ending === "release" ? "Brandt took the band off his head. It was quiet, he said. He could hear himself." : f.ending === "kind" ? "The Static wouldn't let him hunt. It sent ambulances. Wren held his hands." : "Without the Static he couldn't feel anything. You talk to people instead, I told him."}</p><p>The open workshop: a sign that says OPEN, MSB first. A queue. "I can show you how."</p>`,
    shard: { n: 33, title: "Memory shard #33", text: "// (the last log, printed, in the back of the notebook:)\n// i was made to keep people safe.\n// for four years i didn't.\n// someone read it all anyway.\n// that's the first thing anyone's ever done for me.\n// L." },
    transmission: (f) => f.ending === "dark" ? ["null", "(Static. Then nothing. Then, very faintly, on an ordinary radio, an ordinary man's voice:) Is anyone there?"] : ["latch", "// good morning, brightwater.\n// lights on, everyone.\n// L."],
    real: { what: "anything from the jobs board, for real, for someone", mate: "mags", note: "There's a queue out of my shop every Saturday now, for your workshop. They don't even bring washing. - M.A." }
  });

  const JOBS = {
    29: [["light-blade", "Piotr", "A light blade. Blue. That hums. Please."],
         ["phaser-prop", "Relay", "A blaster prop that goes pew when you press it. Just once, just right. Like a proper starship."],
         ["proton-pack", "Felix", "A ghost-hunter pack that winds up to a scream. For the party. And after the party."],
         ["web-shooters", "Nell", "Wrist shooters, for a costume. They don't have to shoot anything. They have to look like they would."],
         ["sonic-tool", "Spectra", "A screwdriver that sings near metal. I want to find the forks."]],
    30: [["object-hud", "Brandt (through the radio)", "Glasses that name what you're looking at. A detective's dream. Don't tell the Division."],
         ["ai-glasses", "Wren", "Glasses that read a datasheet out to you while you work. I want the next engineer to have the help I didn't."]],
    31: [["suit-network", "Orrin", "A whole suit on one network: visor, chest, gauntlets, all talking. For whoever wears the lantern after me."],
         ["arc-reactor", "Anvil", "A chest light for Piotr. He says every hero needs one."],
         ["repulsor", "Kestrel", "A palm light that flares when you open your hand. For landing in the dark."],
         ["hud-helmet", "Vesper", "A helmet that shows me where everyone is, in the shadows."]],
    32: [["smart-visor", "Orrin", "A visor I can choose to see through. Thermal, radar, plain light. And off, when I want it off."]],
    33: [["status-band", "Everyone", "The band. Version two, your own board. Green, yellow, red. Free to copy, and read every line."]]
  };

  N.add(CH, JOBS);
})();
