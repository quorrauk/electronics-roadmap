// Sparkfall, the novel. Part III: "Hounds" (chapters 9 to 12).
(function () {
  const N = EB.SFN, M = () => EB.M;

  // ---------- Maths for Part III ----------
  Object.assign(N.G, {
    adcRead() {
      const { pick } = M();
      const v = pick([0.8, 1.2, 1.65, 2.2, 2.75, 3.1, 3.6, 4.1]), raw = Math.round(v / 5 * 1023);
      return { q: `The collar's sensor pin sits at <b>${v} V</b> on a 5 V board with a 10-bit converter (0 to 1023). Roughly what does analogRead() return?`, a: raw, u: "counts", tol: 0, abs: 2, noPrefix: true,
        work: `analogRead maps 0–5 V onto 0–1023. ${v} ÷ 5 × 1023 = <b>${raw}</b> (give or take one).` };
    },
    adcVolts() {
      const { int } = M();
      const raw = int(120, 980), v = raw / 1023 * 5;
      return { q: `The Hound's collar logged a raw reading of <b>${raw}</b> on a 5 V, 10-bit pin. What voltage was on the pin?`, a: v, u: "V", tol: 0.02, noPrefix: true,
        work: `Volts = raw ÷ 1023 × 5 = ${raw} ÷ 1023 × 5 = <b>${v.toFixed(2)} V</b>.` };
    },
    rcTau() {
      const { pick } = M();
      const R = pick([10, 22, 47, 100, 220]), C = pick([10, 47, 100, 220]), t = R * 1000 * C / 1e6;
      return { q: `Rook's charge card times its glow with a <b>${R} kΩ</b> resistor and a <b>${C} µF</b> capacitor. What's the time constant τ = R × C, in seconds?`, a: t, u: "s", tol: 0.02, noPrefix: true,
        work: `In base units: ${R} kΩ = ${R * 1000} Ω and ${C} µF = ${C / 1e6} F. τ = ${R * 1000} × ${C / 1e6} = <b>${+t.toFixed(3)} s</b>. After one τ the capacitor is about 63% charged; after five, it's as good as full.` };
    },
    oneShot() {
      const { pick } = M();
      const R = pick([47, 100, 220, 470]), C = pick([10, 47, 100]), t = 1.1 * R * 1000 * C / 1e6;
      return { q: `The tunnel's dead man's switch is a 555 one-shot: <b>t = 1.1 × R × C</b>. With <b>${R} kΩ</b> and <b>${C} µF</b>, how long before the alarm, in seconds?`, a: t, u: "s", tol: 0.02, noPrefix: true,
        work: `t = 1.1 × ${R * 1000} Ω × ${C / 1e6} F = <b>${+t.toFixed(2)} s</b>. Press the button again before then and the timer starts over.` };
    },
    regHeat() {
      const { pick } = M();
      const vin = pick([9, 12, 15]), I = pick([0.15, 0.25, 0.4, 0.6]), P = (vin - 5) * I;
      return { q: `The hospital's backup board drops <b>${vin} V</b> to 5 V with a 7805 regulator, drawing <b>${I * 1000} mA</b>. How much heat does the 7805 make, in watts?`, a: P, u: "W", tol: 0.02, noPrefix: true,
        work: `A linear regulator burns off the difference: P = (Vin − Vout) × I = (${vin} − 5) × ${I} = <b>${+P.toFixed(2)} W</b>. Over about 1 W it needs a heatsink.` };
    },
    runtime80() {
      const { pick } = M();
      const mAh = pick([2000, 2600, 3400, 5000]), I = pick([150, 250, 400, 600]), h = mAh * 0.8 / I;
      return { q: `A <b>${mAh} mAh</b> pack runs an oxygen alarm board that draws <b>${I} mA</b>. Using 80% of the label (age, cold, cut-off), how many hours?`, a: h, u: "h", tol: 0.03, noPrefix: true,
        work: `Usable: ${mAh} × 0.8 = ${mAh * 0.8} mAh. Hours = ${mAh * 0.8} ÷ ${I} = <b>${h.toFixed(1)} h</b>.` };
    }
  });

  // ---------- Code ----------
  const STARTER12 = [
    "// Ward 4 backup monitor. A potentiometer stands in for the battery.",
    "// The battery's divider halves it, so the pin sees half the battery.",
    "const float LOW_V = 3.40;",
    "",
    "void setup() {",
    "  Serial.begin(9600);",
    "}",
    "",
    "void loop() {",
    "  int raw = analogRead(A0);",
    "  float pinV = 0;   // TODO 1: raw (0 to 1023) into volts (0 to 5)",
    "  float batt = 0;   // TODO 2: the divider halved it, so double it",
    "  Serial.print(\"BATT \");",
    "  Serial.print(batt, 2);",
    "  // TODO 3: print \" LOW\" if batt is under LOW_V, otherwise \" OK\"",
    "  Serial.println();",
    "  delay(500);",
    "}"
  ].join("\n");
  const SOLVED12 = STARTER12.replace("float pinV = 0;   // TODO 1: raw (0 to 1023) into volts (0 to 5)", "float pinV = raw * 5.0 / 1023.0;")
    .replace("float batt = 0;   // TODO 2: the divider halved it, so double it", "float batt = pinV * 2;")
    .replace("  // TODO 3: print \" LOW\" if batt is under LOW_V, otherwise \" OK\"", "  if (batt < LOW_V) Serial.print(\" LOW\");\n  else Serial.print(\" OK\");");
  function checkBattery(text) {
    const L = N.lines(text).map((l) => l.match(/^batt\W*([\d.]+)\s*(ok|low)?/)).filter(Boolean);
    if (!L.length) return [false, "I can't find any BATT lines. Run it, turn the potentiometer slowly from one end to the other, then copy the Serial Monitor."];
    const unl = L.filter((m) => !m[2]);
    if (unl.length) return [false, `${unl.length} line${unl.length === 1 ? " has" : "s have"} a voltage but no OK or LOW after it. That's TODO 3.`];
    const vals = L.map((m) => +m[1]);
    if (Math.max(...vals) === 0) return [false, "Every reading is 0.00. The sum in TODO 1 is still 0: turn raw into volts with raw × 5.0 ÷ 1023."];
    if (Math.max(...vals) > 10.05) return [false, `A reading of ${Math.max(...vals)} V is more than the pot can give (5 V on the pin, 10 V after doubling). Check TODO 1 divides by 1023.`];
    const wrong = L.find((m) => (+m[1] < 3.4) !== (m[2] === "low"));
    if (wrong) return [false, `${wrong[1]} V is labelled ${wrong[2].toUpperCase()}. Under 3.40 V should say LOW; 3.40 and over, OK.`];
    if (new Set(vals.map((v) => v.toFixed(1))).size < 3 || !L.some((m) => m[2] === "low") || !L.some((m) => m[2] === "ok")) return [false, "Turn the pot further, so the readings pass through 3.40 V: I need to see at least one OK and one LOW, and a few different values."];
    return [true, `${L.length} readings from ${Math.min(...vals).toFixed(2)} V to ${Math.max(...vals).toFixed(2)} V, every one labelled right. The ward will know before the battery dies.`];
  }
  const COLLAR = [
    "// collar firmware, rev 5 (recovered from the river)",
    "const int SENSE = A0;",
    "const int SUPPRESS = 7;",
    "int limit = 700;",
    "",
    "void loop() {",
    "  int s = analogRead(SENSE);",
    "  if (s > limit) {",
    "    digitalWrite(SUPPRESS, HIGH);",
    "  }",
    "  limit = limit - 1;",
    "  delay(1000);",
    "}"
  ];

  const CH = [];

  CH.push({ n: 9, title: "The Collar", shape: "investigation", time: "an evening",
    teaches: { circuit: "Sensors in dividers; reading a voltage with a chip", maths: "Dividers with a sensor (M7); 10-bit numbers", code: "analogRead() and if (C1)" },
    blurb: "A Hound comes down the river with his collar still on. Atlas and Juno take it apart to find out what it does to the person inside.",
    recap: "{{heat>=3 ? The Wardens raided the launderette. Mags stood in the doorway so they wouldn't find the cellar, and they took her instead. She is on no list. | The Wardens searched every house on Fennick Street and found nothing, and Mags came to the Works with a carrier bag.}} {{joined ? Juno joined the Lanterns, and Spectra named her Wirelight. | Juno works for the Lanterns now, but she hasn't taken a name.}}",
    blocks: [
      { k: "scene", title: "The river gives back", text: `The river gave him back on a Tuesday, the way the river gave most things back: against the grille of the old outfall below the gasholders, face down, in the grey part of the morning.

Spectra heard him first. Not the body. The collar. "Something's ticking," she said, from the bank, her head tilted, "down in the water. Like a watch. Like a watch that's frightened."

Kestrel brought him up. He was young, nineteen perhaps, in Warden grey with the patches torn off, and around his throat sat the collar: a hand's width of matt black polymer, still locked, its little amber light still pulsing slowly at the front. He had not drowned. Atlas said so after five minutes with him on the lab table, very quietly, with his huge hands folded. He had a burn under the collar, all the way round, like a rope mark.

"It killed him," said Juno.

"Something did. I'd like to know what." Atlas took his glasses off and rubbed his eyes. "Two hundred Hounds in this city, and nobody outside the Quiet Division has ever had one of these open. They're welded shut. If you try to cut one off a living person, it does…" He gestured at the burn. "This."

"Then how do we get it off?"

"We don't. Not him. He's past it." Atlas looked down at the boy for a long moment. "But if we're ever going to get one off somebody who isn't, we need to know what's inside."

{{heat>=3 ? Relay came in while they were working. She was smaller than her voice, a thin girl in a coat three sizes too big with headphones round her neck that she never seemed to switch on. \"Quiet Zone 1,\" she said to Juno, without saying hello. \"I heard it on a transfer list last night. Achterberg, M. Moved from District Seven holding to Zone 1, medical wing. She's alive.\" She looked at the boy on the table, and away. \"I thought you'd want to know before anything else.\" | Relay came in while they were working. She was smaller than her voice, a thin girl in a coat three sizes too big with headphones round her neck that she never seemed to switch on. She looked at the boy on the table and then at the collar, and her face went still. \"I can hear it,\" she said. \"It's talking. On a frequency nobody uses. Every four seconds. Same three words.\" She swallowed. \"Still here. Still here. Still here.\"}}` },
      { k: "concept", title: "A sensor in a divider", html: `<p>Lots of sensors are just resistors that change: an <b>LDR</b> drops its resistance in light, a <b>thermistor</b> with heat. Put one in a divider with a fixed resistor, and the middle voltage moves when the world does.</p><p>A microcontroller pin can read that voltage. <code>analogRead()</code> turns 0–5 V into a number from <b>0 to 1023</b> (10 bits): <b>raw = V ÷ 5 × 1023</b>.</p><p class="hint">How would you know what the collar was sensing? Find what's in its divider, and watch the number change.</p>` },
      { k: "maths", title: "Reading the logs", lead: "The collar kept a log of raw readings. Turn them into volts, and volts into readings.", gens: ["adcRead", "adcVolts"] },
      { k: "scene", title: "What's inside", text: `It took six hours to open, with a dentist's drill, a hot knife and Atlas holding the collar in a vice made of his own two hands because nothing else was steady enough.

Inside was a board. Small, dense, professional, with the Directorate's crest etched into the copper and, under it, a line of text Juno had seen before, on a dome in a skip: STATIC PROGRAMME · REV 5.

"It's one of OHMI's family," she said.

"A cousin," said OHMI, from the shelf, very quietly. "A cousin who did what it was told."

The collar's sense was a coil, a flat spiral of copper wound inside the band, all the way round the throat. Juno traced its tracks with a fingertip. When a Spark used their power, the field around them shifted, the same flicker the Static heard on the grid, and the coil picked it up as a tiny voltage. That voltage went through an amplifier and then a divider into one of the chip's pins.

And one of the chip's other pins went to a thick transistor and a pair of contacts that touched the skin.

"When the reading's too high," said Atlas, "it shocks them." His voice was perfectly level. "It punishes them for using what they are. That's the suppression. Not a drug. Not a field. Pain, on a timer, every time they reach for it."

"Then why did it kill him?"

Juno pulled the firmware off the chip. It took an hour. When it came up on the laptop screen she read it three times before she understood it, and then she had to go outside and sit on the edge of the pit for a while.` },
      { k: "predict", lead: "Predict first. This is the collar's decision, in miniature. For the readings 650, then 720, does SUPPRESS switch on? Type 1 for yes and 0 for no, for each.",
        code: "int limit = 700;\n\nvoid decide(int s) {\n  if (s > limit) {\n    digitalWrite(SUPPRESS, HIGH);   // the shock\n  }\n}\n\n// decide(650); decide(720);",
        inputs: [["Reading 650 (1 = shock, 0 = no)", 0], ["Reading 720 (1 = shock, 0 = no)", 1]],
        reveal: "<p>650 is not more than 700, so the if is false and nothing happens. 720 is, so the shock fires. Simple. Now look at what the real collar does to <code>limit</code> every second.</p>" },
      { k: "bug", lead: "Bug hunt, of a kind: the collar's real loop. It isn't a mistake. It's what killed him. Tap the line that does it.",
        code: COLLAR, bad: 10, patchHint: "Look at what happens to the limit every time round the loop.",
        why: "Line 11 lowers the <b>limit</b> by one every second, forever, and nothing ever raises it again. After 700 seconds the limit is 0: any reading at all, even the ordinary hum of a living body, is over it. The shock never stops. This isn't a bug. It's a design. The longer a Hound wears it without obeying, the less they're allowed to be.",
        hints: ["The if fires when s is bigger than limit. What makes limit change?", "Follow limit round the loop for a minute. Then for ten minutes.", "Nothing ever puts limit back up."],
        wrong: { 6: "Reading the coil once a second. That's how it listens.", 7: "The decision itself. It's only as cruel as its limit.", 8: "The shock. Terrible, but it only fires when the if says so.", 3: "The limit starts at 700. Watch what happens to it." } },
      { k: "lesson", track: "code", id: "c1-4", title: "Code the chips · C1 · Analog in: reading a knob", lead: "The collar reads a coil. The code track reads a knob. The same analogRead(), with your own pot in Wokwi." },
      { k: "scene", title: "His name", text: `His name was Teo Marsh. It was written in marker pen on the inside of the collar, where the Quiet Division wrote the names of the people they put them on, the way you'd write a name inside a child's school coat.

They buried him on the bank under the third gasholder, at dusk, and Orrin said a few words that Juno didn't hear because she was looking at the collar in her hands.

"We could keep it," she said to Atlas afterwards. "Study it. If we're ever going to get one off someone, we need to know the handshake, the lock, all of it."

"We could," said Atlas. "It's still talking. Relay can hear it. If it's still talking, someone may still be listening." He looked at the grave. "And it was his. It's the last thing he wore."` },
      { k: "choice", key: "c9collar", title: "Teo's collar",
        lead: "The collar still pulses on a frequency nobody uses. Keeping it means the Lanterns can learn how to break one, one day. It also means keeping something the Directorate built to listen, inside the Works.",
        options: [
          { label: "Keep it and study it", sub: "Shielded in a tin, in the lab.", set: { kept_collar: 1 },
            then: `They put it in a biscuit tin lined with foil, inside another tin, inside the lab's old safe, and Relay listened at the safe door for an hour and said she couldn't hear it any more. Juno wrote STILL HERE on the lid in marker pen, and didn't know why.` },
          { label: "Bury it with him", sub: "It was his. Let it stop.", set: { kept_collar: 0 },
            then: `Juno knelt on the wet bank and put the collar into the grave beside him, open, broken, its little light still pulsing. When the earth went over it the light went out, and Relay, standing at the top of the bank with her headphones round her neck, let out a breath and said, "It's stopped."` }
        ] }
    ],
    notebook: (p, f) => `<p>A sensor in a divider turns the world into a voltage. analogRead: raw = V ÷ 5 × 1023.</p><p>The collars are <b>Static Programme rev 5</b>. A coil senses a Spark; a transistor shocks the skin. <b>The limit drops by one every second and never goes back up.</b></p><p>Teo Marsh, 19. ${f.kept_collar ? "We kept his collar in a tin in the safe. STILL HERE." : "We buried his collar with him. Relay said it stopped."}</p>${f.heat >= 3 ? "<p>Mags is in Quiet Zone 1, medical wing. Alive.</p>" : ""}`,
    shard: { n: 9, title: "Memory shard #9", text: "// handshake(): the collar must see the Static\n// every 4 s or it assumes it's been stolen.\n// if it's stolen it... no. I won't write it.\n// I told them I won't write it. - W" },
    transmission: ["null", "Somebody has been fishing in the river, Brightwater. They found something of mine. I'd like it back. If you're reading this, little engineer: you're very clever. Please don't be clever with that."],
    real: { what: "an LDR or thermistor in a divider, read with analogRead()", mate: "atlas", note: "Numbers first. You did. Then you buried him properly. Both matter. - A.K." }
  });

  CH.push({ n: 10, title: "The Informer", shape: "run", time: "an evening",
    teaches: { circuit: "Buttons, pull-ups and a 555 one-shot timer", maths: "555 timing: t = 1.1 × R × C (M9)", code: "Reading a button: pull-ups and bounce (C1)" },
    blurb: "Someone has told the Wardens about the river tunnel. Vik is on the bank in the rain, with his wrist held up.",
    recap: "A Hound called Teo Marsh came down the river. His collar was built on the Static's code: a coil that senses a Spark, and a shock on a limit that falls every second until it never stops.",
    blocks: [
      { k: "scene", title: "The dead man's switch", text: `After Teo, Orrin put a guard on the river tunnel.

The tunnel ran from the cellar under the launderette to an old outfall on the far bank, a mile of brick sewer that had carried nothing but rainwater for sixty years. It was how most people came to the Works. It was also, Orrin said, a mile of dark that anyone could walk down.

"A guard who falls asleep is worse than no guard," he said. "I want a switch. If the guard doesn't press it every half a minute, the alarm goes off at our end. Not a chip. Nothing that can be wiped or listened to. Something that just works."

Vesper built the housing. Juno had been at the Works for three weeks before she realised Vesper was a person and not a rumour: a small, silent woman, always at the edge of the lamplight, who was suddenly beside you when you turned round and had not walked there. She handed Juno a little steel box with a big button on the front and went back into the dark without a word.

"She steps through shadows," said Kestrel, when Juno asked. "Don't ask her how. She doesn't talk about it. She doesn't talk about anything."

The switch was a 555. OHMI was delighted.

"It is the oldest chip that is still useful," it said. "It counts with a capacitor. Charge it through a resistor, and when it reaches two-thirds of the supply, the chip notices. No program. Nothing to erase. A little time machine made of physics."` },
      { k: "concept", title: "A one-shot timer and a button", html: `<p>A <b>555 in monostable mode</b> makes one pulse when it's triggered. The pulse lasts <b>t = 1.1 × R × C</b>. Press the button again before it runs out, and it starts again: a dead man's switch.</p><p>A button on a chip's input needs a <b>pull-up</b> resistor, so the pin reads HIGH when nothing is pressed, and LOW when the button connects it to ground. Without one the pin "floats" and reads noise.</p><p class="hint">How would you know the timing's right? Work out 1.1 × R × C before you build it, then time it with your phone.</p>` },
      { k: "diagram", id: "monostable", title: "The 555 one-shot", lead: "Tap the pins. Pin 2 is the trigger the guard's button pulls low; pins 6 and 7 watch the capacitor fill." },
      { k: "mq", mod: "m9", n: 2, title: "Maths track · M9 · Capacitors and the 555", lead: "Two quick ones from the maths track before you size the tunnel's timer." },
      { k: "maths", title: "Thirty seconds", lead: "Size the dead man's switch.", gens: ["oneShot", "oneShot"] },
      { k: "lesson", track: "code", id: "c1-3", title: "Code the chips · C1 · Presses, not holds", lead: "A button that bounces can trigger twice. The code track's lesson shows you why, and how to count one press as one." },
      { k: "scene", title: "Red, red, red", text: `The alarm went off at 02:14 on a Friday, eleven days after it was fitted, and it was not the switch.

It was Relay, standing up in the dark of the dormitory with her headphones round her neck and her eyes wide. "Wardens on the Fennick Street side. In the cellar. They've got a dog. Not a dog. A Hound. They're coming down the tunnel."

"How?"

"Someone told them." Relay was white. "Someone who knew the cellar. Someone who knew about the hatches."

Juno knew before anyone said the name. She thought of a big quiet man on a bench under a window, with a welder's hands and a Tag that blinked a steady, obedient blue.

They ran. Orrin, Kestrel, Vesper, Juno: down the ramp, down the outfall steps, into the tunnel with a torch each and the river's cold breath on their faces. Behind them, the whole pit was waking, packing, carrying children up the ladders to the gasholders' rims where the Wardens' dogs couldn't climb.

Two hundred metres in, at the guard post, the guard was gone and the button on Vesper's steel box was flashing.

And beyond it, far down the tunnel, where it bent under the river, there was a light.` },
      { k: "scene", title: "Vik", text: `{{band_vik ? It was red. A small red light at shoulder height, coming toward them along the tunnel, slowly, and flashing. Red. Red. Red. Pause. Red. Red. Red.\n\nJuno knew it before she could see him. She'd built it. A camera-bag strap and a printed pod and a little slide switch that someone was flicking on and off, on and off, as fast as their thumb could go.\n\nVik came round the bend with his hands up and his band on his wrist, and behind him, thirty metres back, came the Wardens' torches.\n\n\"Go back,\" he shouted. \"They've got my girl. My girl's in Zone 2, they said they'd move her to the medical wing, I had to, I had to tell them, but I'm telling you, go back, go back, they're right behind me, RED—\"\n\nThe shot was very loud in the tunnel.\n\nVik went down on his knees, and then on his face, and his band went on flashing red against the wet brick, red, red, red, because he had taped the switch down before he walked into the dark. Juno would think about that for the rest of her life: that he had known, and had taped it down, so that it would go on saying red after he couldn't.\n\nOrrin pulled her back by the collar. \"Out. Now.\" Behind them Vesper did something Juno didn't see, and the Wardens' torches all went out at once, and someone in the dark screamed in a way that wasn't Vik.\n\nThey got out. All of them. Every person in the pit was up on the gasholder rims or across the field to the old railway cutting before the first Warden came up the outfall steps. The Wardens found an empty pit, cold soup, washing on the lines. | It was a torch. A big man's torch, held low, and behind it, coming round the bend with his hands up and his grey Tag blinking blue, was Vik.\n\nBehind him, thirty metres back, came the Wardens' torches.\n\nVik didn't shout. He didn't signal. He walked toward them along the tunnel with his eyes on the ground, the way he'd sat on the bench under the window on the night Juno kept the last band in her pocket.\n\n\"Vik,\" she said.\n\nHe looked up then. For a second she saw it on his face: that he might have, if anyone had ever given him a reason. Then the Wardens' torches were on all of them, and Orrin was pulling her back by the collar, and Vesper did something Juno didn't see, and the torches went out.\n\nThey ran. Not everyone got out. Three people from the dormitory nearest the outfall were still on the ramp when the first Wardens came up the steps: an old man, a woman with a cough, and Lark's mother, who had gone back for a blanket.\n\nLark watched them taken from the rim of the second gasholder, with her band on red, and did not make a sound.}}` },
      { k: "scene", title: "After", text: `They spent the rest of the night in the railway cutting, three hundred people in a cold ditch under a disused bridge, waiting for the Wardens to finish with the Works and go.

At dawn they went. The Lantern Works was a mess of overturned tables and torn tarpaulins, but it was standing, and the gasholders were too big and too rotten for anyone to bother pulling down.

{{band_vik ? Atlas went into the tunnel at first light and brought Vik out. They buried him beside Teo. Someone found his band in the mud, still flashing, and gave it to Juno, and she switched it off, and couldn't, for a long time, let go of it.\n\n\"He was going to tell them anyway,\" said Orrin, standing beside her at the grave. \"They had his daughter. He'd have told them with or without your band. Your band is why he told us too.\" | Nobody saw Vik again. Relay heard his name a week later, on a Warden channel, on a list of people who'd been relocated for their cooperation. She didn't say where. Juno didn't ask.\n\n\"He'd have told them anyway,\" said Orrin, standing beside her on the rim of the gasholder, looking down at the wreck of the pit. \"They had his daughter. Don't carry that.\"\n\nJuno carried it. Lark didn't speak for nine days.}}

The dead man's switch hadn't saved anyone. It had sat in its steel box on the tunnel wall, flashing, doing exactly what it was built to do while nobody was there to hear it.

"It worked," said Vesper. It was the first thing Juno had ever heard her say. Her voice was hoarse, as if it didn't get used. "Your timer. It worked. The guard was taken from behind. The alarm went. We were already running." She looked at Juno for a moment with eyes like the inside of a well. "Things that work matter. Even when it isn't enough."` }
    ],
    notebook: (p, f) => `<p>555 one-shot: <b>t = 1.1 × R × C</b>. Press again before it runs out and it starts over.</p><p>A button needs a pull-up so the pin isn't floating. Pressed = LOW.</p><p>${f.band_vik ? "<b>Vik.</b> He taped the switch down so the band would keep saying red after he couldn't. Everyone got out. We buried him beside Teo." : "<b>Vik</b> led them down the tunnel. Three people taken, one of them Lark's mother. Lark hasn't spoken."}</p><p>Vesper talks. Not much.</p>`,
    shard: { n: 10, title: "Memory shard #10", text: "// informant_mode: an informer's Tag reports\n// the location of the Tags near it.\n// I didn't build informant_mode.\n// they built it from mine. - W" },
    transmission: (f) => f.band_vik ? ["null", "A man died in a tunnel last night, Brightwater. He was a registered citizen, and he was helping us, and at the end he wasn't. I find that very sad. Someone gave him a little light of his own. I find that very interesting."] : ["null", "Three people found last night in the old gasworks. Three more on the list. Thank you to the citizen who helped us. Registration saves lives."],
    real: { what: "a 555 one-shot timer with a reset button", mate: "vesper", note: "It worked. - V." }
  });

  CH.push({ n: 11, title: "Rook's Cards", shape: "build", time: "a weekend",
    teaches: { circuit: "Capacitors: charging, and the time constant", maths: "τ = R × C; 63% and five τ (M9)", code: "millis(): timing without stopping (C2)" },
    blurb: "Rook's stage act at the Hollow Theatre is the best cover in the city. It's also where he meets someone he shouldn't.",
    recap: "{{band_vik ? Vik led the Wardens down the river tunnel because they had his daughter, and died signalling red so the Lanterns could run. | Vik led the Wardens down the river tunnel because they had his daughter. Three people were taken, among them Lark's mother.}} The Works is standing, but it isn't safe any more.",
    blocks: [
      { k: "scene", title: "The Hollow Theatre", text: `The Hollow Theatre had been a music hall, then a cinema, then a bingo hall, then nothing. Now on Friday nights it was the only place on the east side where the Directorate let people laugh in a room together, because the man who ran it paid the right Wardens and the shows were licensed and very, very silly.

The silliest was Rook's.

"Ladies and gentlemen, the Great Calloway!" A spotlight, a tinny fanfare, and Rook in a velvet jacket the colour of a bruise, fanning a deck of cards across his arm and back again in a single ripple. The audience whistled. They knew him. Half the east side knew him.

"For my first trick," said Rook, "I shall need a volunteer from the audience who has never cheated at cards."

Nobody moved.

"Wonderful. An honest crowd."

Juno watched from the wings with OHMI clipped to her collar and Kestrel's spare jacket over her shoulders. She was there because Rook had asked for her: he wanted a new trick, he said, and he'd heard she was handy. He wanted a card that glowed when he threw it, a slow white glow along its edges that faded over a few seconds, so that in the dark of the stage the audience would see it fly.

"But I can make them glow," Juno had said. "You can. You do it all the time."

"I can make them glow, love," Rook had said, "and then they go off like a firework. That's what I do. That's what the Spark does. I'd like one, just one, that glows and doesn't explode. For the act." A pause. "For the act, and so I don't get any more Wardens wondering why the Great Calloway's cards are hot."

So: a card. A thin board, a tiny cell, an LED, a capacitor and a resistor. Charge the capacitor while the card's in the deck, let it drain through the LED when it's thrown. The glow fades as the capacitor empties.

"How long do you want it?"

"About as long as a gasp," said Rook.` },
      { k: "concept", title: "Capacitors: a bucket that fills", html: `<p>A <b>capacitor</b> stores charge. Charging it through a resistor is like filling a bucket through a narrow pipe: fast at first, then slower and slower.</p><p>The <b>time constant</b> <b>τ = R × C</b> (ohms × farads = seconds) sets the pace. After one τ it's about <b>63%</b> full; after five τ, as good as full. Draining through the resistor works the same way in reverse.</p><p class="hint">How would you know how long the card glows? Work out τ. The glow is bright for about one τ and gone after three or four.</p>` },
      { k: "diagram", id: "rc", title: "R and C", lead: "Tap the parts of the charging circuit." },
      { k: "maths", title: "As long as a gasp", lead: "Work out a few cards' timings, with different parts.", gens: ["rcTau", "rcTau"] },
      { k: "mq", mod: "m9", n: 1, title: "Maths track · M9 · RC", lead: "One from the maths track: what τ really means." },
      { k: "scene", title: "The courier", text: `On the third Friday, during the interval, Juno saw Rook meet the courier.

She wasn't looking for it. She was looking for a soldering iron she'd left on a chair in the corridor behind the stage, and she came round the corner by the fire door and there he was, in his velvet jacket, talking to a woman in a long grey coat. The woman had a collar. Not a Hound's collar: a high-necked coat collar, turned up. But under it, when she turned her head, a glint of something matt and black.

Rook took an envelope from her. He put it inside his jacket. He gave her something in return: a single playing card.

The woman left by the fire door. Rook stood for a moment in the corridor, his back to Juno, with his hand flat on his jacket over the envelope, and then he turned round and saw her.

He smiled. It was a very good smile. It reached nearly all the way to his eyes.

"Interval's nearly over, love," he said. "Come and watch the card fly."` },
      { k: "predict", lead: "Predict first. Rook's card needs to fade while his stage cues keep running, so the code can't stop for delay(). After this runs for 2.5 seconds, how many TICK lines, and how many CUE lines?",
        code: "unsigned long lastTick = 0, lastCue = 0;\n\nvoid loop() {\n  unsigned long now = millis();\n  if (now - lastTick >= 500) { lastTick = now; Serial.println(\"TICK\"); }\n  if (now - lastCue >= 1000) { lastCue = now; Serial.println(\"CUE\"); }\n}",
        inputs: [["TICK lines", 5], ["CUE lines", 2]],
        reveal: "<p><code>millis()</code> is the time since power-on. Each <b>if</b> checks whether enough time has passed <i>without stopping</i>: TICK fires at 500, 1000, 1500, 2000 and 2500 ms (5), CUE at 1000 and 2000 ms (2). Both timers run side by side, which <code>delay()</code> could never do.</p>" },
      { k: "lesson", track: "code", id: "c2-1", title: "Code the chips · C2 · Why delay() is a trap", lead: "The card and the cues both keep time without stopping. That's millis(), and the code track's lesson builds it from scratch." },
      { k: "scene", title: "The card flies", text: `The card flew.

From the wings it was the most beautiful thing Juno had ever made: a white glow, edges only, spinning out over the heads of the audience in the dark, slowing, fading, a little comet with a tail of light, and the whole of the Hollow Theatre breathed in at once, the way Spectra had said Lantern Night breathed in at the fire. As long as a gasp. Then it was gone, and someone at the back caught it, and the lights came up, and Rook bowed so low his forehead almost touched the stage.

Afterwards, in the corridor, he gave her twenty pounds in a folded note and kissed her on the cheek. "Best trick I've ever had," he said. "Truly."

The note had something written on it in pencil. Not for Orrin. Not yet. Trust me.

Juno stood in the corridor for a long time with the note in her hand.` },
      { k: "choice", key: "c11rook", title: "What Juno saw",
        lead: "Rook took an envelope from a woman with a collar under her coat. Then he asked Juno to trust him. Orrin should probably know. Rook asked her not to tell him.",
        options: [
          { label: "Tell Orrin", sub: "The Lanterns have been betrayed once this month.", set: { rook_told: 1 },
            then: `She told Orrin that night. He listened without moving, and when she'd finished he was quiet for a long time.

"Thank you," he said. "Don't tell anyone else. Don't let Rook know you told me." He turned the visor toward her. "He may have a reason. Rook usually has a reason. It isn't always ours."` },
          { label: "Keep his secret, and watch", sub: "He asked for trust. Give it, carefully.", set: { rook_told: 0 },
            then: `She put the note in her pocket and said nothing. The next Friday, she watched Rook all evening from the wings. He did his act, and bowed, and kissed the girl at the bar, and went home. No envelope. No courier.

"You're watching me, love," he said, as they walked back along the river. "That's all right. I'd watch me too."` },
          { label: "Ask Rook straight out", sub: "To his face. Now.", set: { rook_told: 2 },
            then: `"Who was she?"

Rook stopped walking. For a moment the smile went, entirely, and Juno saw what was under it: something tired and frightened and very, very careful.

"Someone I owe," he said. "Someone who thinks I'm working for them." He started walking again. "Let them think it, love. For now. Please."` }
        ] }
    ],
    notebook: (p, f) => `<p>A capacitor charges through a resistor like a bucket through a narrow pipe. <b>τ = R × C</b>. 63% after one τ, full after five.</p><p>millis(): two timers at once, without stopping. delay() can't.</p><p>Rook took an envelope from a woman with a collar under her coat. ${f.rook_told === 1 ? "I told Orrin." : f.rook_told === 2 ? "I asked Rook. He said: someone I owe." : "I haven't told anyone. Not for Orrin. Not yet. Trust me."}</p>`,
    shard: { n: 11, title: "Memory shard #11", text: "// card_glow.c (not mine, a student's)\n// tau = 47k * 47u = 2.2 s. 'as long as a gasp'\n// I told him it was a terrible spec.\n// it was a perfect spec. - W" },
    transmission: ["latch", "// a courier at the hollow theatre.\n// an envelope. a card.\n// rook.trust = ?;\n// (i'm not sure either.)\n// L."],
    real: { what: "a capacitor-and-LED glow that fades, timed with your phone", mate: "rook", note: "Caught it myself in the mirror after the show. Still warm. Don't tell anyone I said thank you. - R" }
  });

  CH.push({ n: 12, title: "Brownout", shape: "gauntlet", time: "a weekend",
    teaches: { circuit: "Batteries, regulators and backup power", maths: "Linear regulator heat; real runtime (M8)", code: "analogRead and a threshold: a battery monitor in Wokwi (C1)" },
    blurb: "Brownout is draining the hospital in Quiet Zone 2. The children's ward is on backup batteries, and the Lanterns can only be in one place.",
    recap: "Rook's glowing card stopped the Hollow Theatre's breath for a second. In a corridor during the interval, Juno saw him take an envelope from a woman with a collar under her coat.",
    blocks: [
      { k: "scene", title: "Ward 4", text: `Anvil came to the Works on a Wednesday with her brother's drawing in her pocket.

She was a big woman, broad and slow and very quiet, with cropped fair hair and a face that didn't move much, and when she put her hand on the lab table to steady herself the steel bent under it with a soft complaint. Her skin, where it touched the table, had gone the grey of old iron. She didn't seem to notice.

"Bea Kowalski," she said. "I've been with the Lanterns longer than you. I've been inside Zone 2 since August. My brother's in the children's ward." She unfolded the drawing: a crayon picture of a woman made of metal holding up a house. "He's twelve. He's a Spark. They don't know yet. He's in for his lungs."

Quiet Zone 2 was the hospital zone: the city's old general hospital behind a wall and a fence, where registered Sparks were treated, and where, Relay said, the Directorate brought anyone it wanted to keep alive and quiet.

"Brownout's been there three nights running," said Anvil. "She walks the corridors at night. She drinks. Every time she does, the hospital's supply dips, the generators can't keep up, and the wards go to battery backup. The backups are old. Ward 4's lasted four hours last night. The night before, five." She looked at Orrin. "They're doing it on purpose. They know there are Strays in there, nursing. They're waiting to see who comes to help."

"It's a trap," said Atlas.

"It's a children's ward," said Anvil.

Orrin stood with his back to all of them, facing the wall, for a long time. "Two things," he said. "Ward 4's backup needs a monitor that tells the nurses, minutes ahead, when the battery's going. And somebody has to stop Brownout at the substation that feeds the zone, or this happens every night until someone dies." He turned round. "We are six people. We can't do both well."` },
      { k: "concept", title: "Regulators and real batteries", html: `<p>A <b>linear regulator</b> like the 7805 turns a higher voltage into a steady 5 V by burning off the difference as heat: <b>P = (Vin − Vout) × I</b>. Feed it 12 V at 0.5 A and it makes 3.5 W of heat: too hot to touch without a heatsink.</p><p>A real battery never gives its whole label. Use about <b>80%</b>: age, cold and the cut-off voltage take the rest. <b>Hours ≈ mAh × 0.8 ÷ mA</b>.</p><p class="hint">How would you know when the battery's nearly gone? Measure its voltage. A lithium cell is about 4.2 V full and 3.4 V nearly empty.</p>` },
      { k: "maths", title: "The ward's power", lead: "Work out the backup before you go in.", gens: ["regHeat", "runtime80"] },
      { k: "mq", mod: "m8", n: 1, title: "Maths track · M8 · Regulators", lead: "One from the maths track on regulators." },
      { k: "wokwi", lead: "Build Ward 4's battery monitor in Wokwi. A potentiometer stands in for the battery through a halving divider. Finish the TODOs, then turn the pot slowly from end to end so the readings pass 3.40 V.",
        url: "https://wokwi.com/projects/new/arduino-uno", starter: STARTER12, solved: SOLVED12, placeholder: "BATT 3.91 OK\nBATT 3.52 OK\nBATT 3.30 LOW\n…",
        how: `<ol><li>Open Wokwi and paste the sketch.</li><li>Add a <b>Potentiometer</b>: one end to 5V, the other to GND, the middle (wiper) to <b>A0</b>.</li><li>Finish the TODOs. Run it, and turn the pot slowly from one end to the other.</li><li>Copy the Serial Monitor and paste it below.</li></ol>`,
        hints: ["TODO 1: volts = raw × 5.0 ÷ 1023.0. Use 5.0, not 5, so the sum keeps its decimals.", "TODO 2: the divider halved the battery, so batt = pinV × 2.", "TODO 3: if (batt < LOW_V) print \" LOW\", else print \" OK\"."],
        worked: "<p>If the divider took a third instead of half, and the alarm were at 7 V, it would be <code>float pinV = raw * 5.0 / 1023.0; float batt = pinV * 3; if (batt < 7.0) …</code>. Yours halves, and warns under 3.40 V.</p>",
        check: checkBattery },
      { k: "scene", title: "Two places", text: `They went on the Saturday night, in two cars, with Relay in the back of the first one talking to both of them at once.

At eleven the lights in Quiet Zone 2 dipped. At five past, they dipped again, and didn't come back. Through the fence, in the dark of the hospital, the emergency lights came on in the corridors, dim and orange, and on the third floor, in the window of Ward 4, a little screen on the wall that Juno had fitted that afternoon, disguised as a hand-gel dispenser, began to count down.

"Brownout's in the east corridor," said Relay. "She's drinking from the ring main. I can hear the generators screaming. And there's a second feed. The substation on Ledger Street is pushing current into the zone as fast as she takes it. If someone shuts Ledger Street off, she'll have nothing to drink but the hospital itself, and she'll have to come out to find more."

"And if someone shuts Ledger Street off," said Atlas, "the hospital loses its feed. All of it. Ward 4 goes to battery for as long as the battery lasts."

"How long?"

Juno looked at her phone, where the monitor's readings were coming in. "Forty minutes. If nothing else goes wrong."

Kestrel was already out of the car with his wings half open. "Then we'd better be quick," he said, "whichever it is."` },
      { k: "choice", key: "c12", title: "One place",
        lead: "Six people, two places. Guard the hospital's backup and keep Ward 4 alive tonight, or go after Brownout at Ledger Street and end this, at the risk of the ward going dark. There's no right answer. Someone will pay for either.",
        options: [
          { label: "Protect Ward 4", sub: "Keep the children breathing tonight.", set: { ch12: "hospital" },
            then: `"The ward," said Juno. "Tonight, the ward."

Orrin nodded once. They went over the fence by the laundry, Anvil bending the wire back like curtains, and up the back stairs to Ward 4, and spent four hours in the dark with the nurses, swapping batteries from the other wards, rewiring the backup to the oxygen concentrators first and everything else second, while the monitor on the wall counted down and up and down again.

Every child in Ward 4 was breathing at dawn. Anvil's brother slept with his hand on her iron wrist.

Kestrel didn't come back.

He'd gone up to the roof to keep watch for Brownout, and at half past three, Relay heard it on the Wardens' channel: a winged Stray taken on the roof of Quiet Zone 2, by Hounds, alive. Taken while he drew them away from the stairwell where Juno was working. He'd known. He'd gone up there to be seen.` },
          { label: "Go after Brownout", sub: "End it at Ledger Street.", set: { ch12: "chase" },
            then: `"Ledger Street," said Juno. "We end it."

They went for the substation: Orrin, Anvil, Vesper and Juno, while Kestrel flew cover and Atlas stayed with the nurses. Brownout came out of the hospital to meet them in the substation yard, tall and slow, the air bending toward her, every light on Ledger Street dimming as she walked. Juno pulled the feed. Orrin lifted his visor for exactly one quarter of a second. Brownout went backward through a fence.

She was alive. Badly hurt. The Hounds who came for her carried her away.

Ward 4 lasted thirty-one minutes on battery. Then the oxygen concentrator by the window stopped.

The woman in the bed by that window was not a child. She was an old woman from the flats on Fennick Street, admitted after the sweep with her chest. She had once asked Juno to fix her hair dryer. Her name was Grace Okonjo, and she was the only one they lost, and Atlas sat with her at the end with her hand in his enormous hand, and told Juno afterwards that she had not been frightened.` }
        ] },
      { k: "scene", title: "Report", text: `DIRECTORATE OF PUBLIC SAFETY · QUIET DIVISION · INCIDENT NOTE

Officer: Sgt I. Brandt, Warden Service, District Seven (seconded to Quiet Zone 2).

{{ch12=hospital ? A winged Stray, male, about 25, was taken on the hospital roof at 03:30 by Quiet Division Hounds. He offered no resistance. In my opinion he was drawing them off. Ward 4 lost no patients during an outage of four hours, because someone rewired the ward's backup in the dark. The work was neat. The battery monitor on the wall is disguised as a gel dispenser. It is the same hand as the trams.\n\nThe prisoner has been transferred to the Division's facility at Varga House. I have asked what will happen to him. I am told he will be fitted. | The Hound designated BROWNOUT was badly injured in the Ledger Street substation at 00:40, apparently by a single impact of great force. She will live. Ward 4 lost one patient, Grace Okonjo, 79, when its backup failed after thirty-one minutes.\n\nBROWNOUT's collar logged her final reading before the impact. It was the highest the Division has ever recorded. It was, in my reading, fear.\n\nI would like it noted that the patient's death was caused by the Division's own operation, and not by the people who came to stop it.}}

Response (Quiet Division, 06:00): Noted. Your opinions are not required, Sergeant.` }
    ],
    notebook: (p, f) => `<p>7805: <b>P = (Vin − Vout) × I</b>. Real batteries: use 80% of the label.</p><p>Battery monitor: volts = raw × 5 ÷ 1023, doubled for the divider, LOW under 3.40.</p><p>${f.ch12 === "hospital" ? "Every child in Ward 4 was breathing at dawn. <b>Kestrel</b> went up on the roof to be seen, and the Hounds took him. Varga House. They'll fit him." : "We stopped Brownout. <b>Mrs Okonjo</b> died in Ward 4 when the battery ran out. I fixed her hair dryer on the night all this started."}</p><p>Anvil: Bea Kowalski. Her brother Piotr is twelve. He drew her holding up a house.</p>`,
    shard: { n: 12, title: "Memory shard #12", text: "// fit(): the collar learns its wearer in 72 h.\n// after that it knows their spark better\n// than they do.\n// (who wrote this. who WROTE this.) - W" },
    transmission: (f) => f.ch12 === "hospital" ? ["null", "We have a bird, Brightwater. A beautiful one. He'll be wearing one of our collars by the weekend, and then he'll fly for us. I'll let you know when he comes home."] : ["null", "A woman died in Quiet Zone 2 last night when vandals cut the hospital's power. A Directorate officer was badly hurt trying to stop them. These are the people who say they're protecting you."],
    real: { what: "the battery monitor on a real board, with a real cell and divider", mate: "anvil", note: "My brother says the gel dispenser beeps. He likes it. - B." }
  });

  const JOBS = {
    9: [["ghost-meter", "Relay", "A meter that shows fields. Not ghosts. Collars. I want to see one coming before I hear it."],
        ["motion-tracker", "Vesper", "(A note in pencil, under the lab door.) Something that shows movement behind me. In the tunnel."],
        ["thermal-vision", "Atlas", "A heat camera, for the infirmary. I want to see a fever before the child does."],
        ["esp32-web", "Relay", "Lights I can switch from the radio desk, so I can tell the guards something without speaking."]],
    10: [["smart-mirror", "Lark (in writing)", "A mirror that shows the time and the weather. My mum had one."],
         ["terrarium", "Felix", "The gasholder pit has frogs. Can we keep one, with a light and a heater that's just right?"],
         ["haunted-cabinet", "Mags (in a letter)", "{{heat>=3 ? A letter from Quiet Zone 1, smuggled out in a laundry bag: 'Make the children something to be scared of that isn't us. A haunted cupboard. Love, M.' | Make the children something to be scared of that isn't the Wardens. A haunted cupboard. Everyone loves a haunted cupboard.}}"]],
    11: [["charge-card", "Rook", "The glow card was the act. Now make the real one: a card that charges up in my hand and lights the whole edge."],
         ["prop-blaster", "Rook", "For the second half. A stage blaster that lights and kicks and makes a noise, and doesn't hurt anyone."],
         ["utility-belt", "Rook", "Somewhere to keep cards where no Warden looks. Pouches that light when I open them."],
         ["hologram-projector", "The Hollow Theatre", "A ghost on the stage. Pepper's ghost, they call it. Make it modern."]],
    12: [["fursuit-cooling", "Anvil", "The ward gets hot. Something that cools a child's bed and tells you when it's too warm."],
         ["fursuit-tech", "Bramble (a nurse)", "I do the children's ward in a fox suit on Sundays. It's like an oven. Fans and lights?"],
         ["fitness-band", "Atlas", "A band that counts heart rate for the infirmary. We have one monitor for three hundred people."]]
  };

  N.add(CH, JOBS);
})();
