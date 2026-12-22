// Sparkfall, the novel. Part IV: "Locks" (chapters 13 to 16).
(function () {
  const N = EB.SFN, M = () => EB.M;

  // ---------- Maths for Part IV ----------
  Object.assign(N.G, {
    baseR() {
      const { pick } = M();
      const Ic = pick([100, 150, 200, 300]), beta = pick([100, 150, 200]), vp = pick([3.3, 5]);
      const Ib = Ic / beta * 5, R = (vp - 0.7) / (Ib / 1000);
      return { q: `Anvil's grip lock is a solenoid that needs <b>${Ic} mA</b>, switched by a transistor with a gain (β) of <b>${beta}</b>. Drive the base five times harder than the minimum, so it switches hard. The pin gives <b>${vp} V</b>, and the base drops 0.7 V. What base resistor?`, a: R, u: "Ω", tol: 0.03,
        work: `Minimum base current: ${Ic} ÷ ${beta} = ${(Ic / beta).toFixed(2)} mA. Five times that: ${Ib.toFixed(2)} mA. The resistor gets ${vp} − 0.7 = ${(vp - 0.7).toFixed(1)} V. R = ${(vp - 0.7).toFixed(1)} ÷ ${(Ib / 1000).toFixed(5)} = <b>${R.toFixed(0)} Ω</b>. Round <i>down</i> to an E12 value, so the base gets a little more, not less.` };
    },
    fetHeat() {
      const { pick } = M();
      const I = pick([1, 2, 3, 5]), rds = pick([0.02, 0.05, 0.1]), P = I * I * rds;
      return { q: `The gauntlet's motor draws <b>${I} A</b> through a MOSFET whose on-resistance is <b>${rds * 1000} mΩ</b>. How much heat does the MOSFET make, in watts?`, a: P, u: "W", tol: 0.02, noPrefix: true,
        work: `A MOSFET that's fully on is a small resistor. P = I² × R = ${I}² × ${rds} = <b>${+P.toFixed(3)} W</b>. That's why MOSFETs beat transistors for big currents.` };
    },
    gate() {
      const { pick, int } = M();
      const A = int(0, 1), B = int(0, 1), C = int(0, 1);
      const qs = [
        [`A AND B`, A & B], [`A OR B`, A | B], [`NOT A`, 1 - A], [`A XOR B`, A ^ B],
        [`(A AND B) OR C`, (A & B) | C], [`A AND NOT B`, A & (1 - B)], [`NOT (A OR B)`, 1 - (A | B)], [`(A OR B) AND NOT C`, (A | B) & (1 - C)]
      ];
      const [e, v] = pick(qs);
      return { zeroOk: true, q: `Mags's old substation interlock: <b>A = ${A}</b>, <b>B = ${B}</b>, <b>C = ${C}</b>. What is <b>${e}</b>? (1 or 0)`, a: v, u: "", tol: 0, abs: 0, noPrefix: true,
        work: `AND is 1 only if both are 1. OR is 1 if either is. NOT flips. XOR is 1 if they differ. With A = ${A}, B = ${B}, C = ${C}: <b>${e} = ${v}</b>.` };
    },
    fromHex() {
      const { int } = M();
      const n = int(16, 255), h = n.toString(16).toUpperCase().padStart(2, "0");
      return { q: `Latch stamps each heartbeat with the byte <b>0x${h}</b>. What is that in decimal?`, a: n, u: "", tol: 0, abs: 0, noPrefix: true,
        work: `Hex digits are worth 16s and 1s. 0x${h} = ${parseInt(h[0], 16)} × 16 + ${parseInt(h[1], 16)} = <b>${n}</b>.` };
    },
    fromBin() {
      const { int } = M();
      const n = int(5, 250), b = n.toString(2).padStart(8, "0");
      return { q: `A line of Latch's code holds the byte <b>0b${b}</b>. What is it in decimal?`, a: n, u: "", tol: 0, abs: 0, noPrefix: true,
        work: `Each bit is worth a power of two, from 128 on the left to 1 on the right: ${b.split("").map((d, i) => d === "1" ? 128 >> i : 0).filter(Boolean).join(" + ")} = <b>${n}</b>.` };
    }
  });

  const LOCK_BUG = [
    "// Latch: door sequence for Quiet Zone 2",
    "enum State { OPEN, CLOSING, LOCKED };",
    "State s = OPEN;",
    "",
    "void step(bool alarm) {",
    "  switch (s) {",
    "    case OPEN:",
    "      if (alarm) s = CLOSING;",
    "    case CLOSING:",
    "      s = LOCKED;",
    "      break;",
    "    case LOCKED:",
    "      break;",
    "  }",
    "}"
  ];
  const HEART = [
    "// ohmi core rev 4 :: heartbeat()",
    "void heartbeat() {",
    "  blink(80); gap(80); blink(80); gap(600);",
    "}",
    "",
    "// latch rev 5 :: heartbeat()",
    "void heartbeat() {",
    "  blink(80); gap(80); blink(80); gap(600);",
    "  report_to(STATIC);",
    "}"
  ];

  const CH = [];

  CH.push({ n: 13, title: "Iron Skin", shape: "build", time: "a weekend",
    teaches: { circuit: "Transistors and MOSFETs as switches", maths: "Base resistors with a margin; MOSFET heat", code: "Driving a load from a pin" },
    blurb: "Anvil is going back into Quiet Zone 2 for her brother. She wants a gauntlet that can tear a door off, and a lock that stops her hands closing on a child.",
    recap: "{{ch12=hospital ? At Quiet Zone 2 the Lanterns kept Ward 4 alive through the night, and Kestrel went up on the roof to draw the Hounds away. They took him to Varga House to be fitted with a collar. | At Ledger Street the Lanterns stopped Brownout, and Orrin put her through a fence. Ward 4's battery ran out after thirty-one minutes, and Grace Okonjo died.}}",
    blocks: [
      { k: "scene", title: "Hands", text: `Anvil couldn't hold a cup.

Juno found that out on her second morning in the lab with her: that Bea Kowalski, who could lift the back end of a car, drank her tea from a steel tankard welded to a steel plate, because every cup she had ever held at a bad moment had gone to powder in her hand.

"It's when I'm frightened," she said. She said it to the tankard, not to Juno. "Or angry. The skin goes. Then the grip goes. I don't choose. It's like a sneeze." She turned her hand over. The palm was ordinary, pink, calloused. "My brother's eight. When I went in to see him in August he hugged me and I felt it start. I had to push him off. He cried. He thought I didn't want to." She put the tankard down very carefully. "I'm going back in for him. Atlas says the Zone's going into lockdown soon, every door. When it does, I'm going in, and I'm bringing him out, and I'm not going to be able to stay calm while I do it."

"What do you need?"

"Two things." Anvil held up her left hand. "A gauntlet that does the tearing, so it's not my skin doing it. Motors. Steel. Something that can take a door off its hinges." She held up her right. "And a lock on this one. When he's in my arms, I want my grip to stop. Whatever I'm feeling. I want something that isn't me to say no."

{{ch12=hospital ? Kestrel's bunk in the dormitory was still made up. Nobody had touched it. Every morning Spectra stopped beside it on her way to breakfast and listened, as if she might hear him breathing. | In the infirmary, behind a curtain, Atlas was still writing Grace Okonjo's name in the book he kept of everyone they had lost. He wrote very slowly, in copperplate, and he wouldn't let anyone else do it.}}` },
      { k: "idea", lesson: "c-bjt", n: 2 },
      { k: "concept", title: "A small current switches a big one", html: `<p>A chip's pin can give about 20 mA. A solenoid or motor wants hundreds of milliamps or amps. A <b>transistor</b> lets the small current control the big one.</p><p>A bipolar transistor (BJT) needs a <b>base current</b>: at least the load current ÷ its gain (β). Engineers give it <b>five times</b> that so it switches hard and stays cool: <b>Rb = (Vpin − 0.7) ÷ Ib</b>.</p><p>A <b>MOSFET</b> is switched by voltage instead of current. When it's fully on it behaves like a tiny resistor, so its heat is just <b>I² × R</b>.</p><p class="hint">How would you know it's switching hard? Measure the voltage across it when it's on. Nearly zero is good. A volt or more means it's half-on and getting hot.</p>` },
      { k: "maths", title: "The grip lock", lead: "Size the switches before Anvil puts her hand in it.", gens: ["baseR", "fetHeat"] },
      { k: "scene", title: "The lock", text: `The grip lock was a solenoid, a pin of steel that shot across the gauntlet's knuckle joint and stopped the fingers closing past a set angle. A little chip watched two things: a pressure pad in the palm, and a button by Anvil's thumb.

"If the pad feels something soft and warm," said OHMI, "and the button is pressed, the lock goes in. It stays in until the button is released. You decide when, but you don't have to be calm to decide it. You only have to press a button."

"What if I can't?"

"Then hold it before you go in," said Juno. "Tape it down if you have to." She thought of Vik's band, flashing red against the brick, and her voice went strange. Anvil looked at her, and didn't ask.

They tested it on a bag of flour. Anvil's skin went to iron when Atlas shouted at her, deliberately, without warning, the worst word Juno had ever heard him use; her hand closed on the bag; the lock went in with a click; the bag sat in the iron fingers, undamaged, dusty, whole.

Anvil stared at it. Then she put the gauntlet down on the bench and walked out of the lab, and Juno found her ten minutes later on the rim of the first gasholder, sitting with her knees up, crying without a sound.

"He'll hug me," she said. "I'll let him."` },
      { k: "predict", lead: "Predict first. The grip lock's code. With the pad pressed (1) and the button held (1), then the pad pressed and the button released (0), is the lock IN? Type 1 for in and 0 for out, for each.",
        code: "void update(int pad, int button) {\n  if (pad == 1 && button == 1) {\n    digitalWrite(LOCK, HIGH);   // lock in\n  } else {\n    digitalWrite(LOCK, LOW);    // lock out\n  }\n}\n\n// update(1, 1); update(1, 0);",
        inputs: [["Pad 1, button 1", 1], ["Pad 1, button 0", 0]],
        reveal: "<p><code>&&</code> means AND: both must be true. With both pressed, the lock goes in. Let go of the button and the AND is false, so the else runs and the lock comes out. Two conditions, one decision.</p>" },
      { k: "lesson", track: "code", id: "c1-1", title: "Code the chips · C1 · Outputs: your own LEDs", lead: "A pin that drives a transistor is the same pin that drives an LED. The code track starts there." }
    ],
    notebook: (p, f) => `<p>Transistor: base current ≥ load ÷ β, and give it five times that. <b>Rb = (Vpin − 0.7) ÷ Ib</b>, rounded down.</p><p>MOSFET fully on = tiny resistor. Heat = I² × R.</p><p>Anvil's grip lock: pad AND button → lock in. The flour bag lived.</p><p>${f.ch12 === "hospital" ? "Kestrel's bunk is still made up." : "Atlas writes Grace Okonjo's name in his book in copperplate."}</p>`,
    shard: { n: 13, title: "Memory shard #13", text: "// interlock(): two people must agree\n// before the dangerous thing happens.\n// (A AND B). never just A.\n// a single hand on a lever is how cities burn. - W" },
    transmission: ["null", "Quiet Zone 2 will close for maintenance at midnight on Friday. All doors. Residents should stay in their rooms. Visitors should not visit."],
    real: { what: "a transistor or MOSFET switching a motor or solenoid from a pin", mate: "anvil", note: "Held a cup today. A real one. China. - B." }
  });

  CH.push({ n: 14, title: "Truth Tables", shape: "breather", time: "an evening",
    teaches: { circuit: "Logic gates: AND, OR, NOT, XOR", maths: "Truth tables and Boolean expressions", code: "&& and || in code" },
    blurb: "Three days before the lockdown. Anvil asks to learn logic, and Juno works out who has been signing the code.",
    recap: "Juno built Anvil a gauntlet that can tear a door off, and a grip lock that stops her hand closing on a child. Quiet Zone 2 closes on Friday at midnight. Anvil is going in for her brother.",
    blocks: [
      { k: "scene", title: "Three days", text: `There were three days before the lockdown, and for three days nobody at the Works talked about anything else, and then, on the evening of the second day, Anvil asked Juno to teach her logic.

"The lock on the doors," she said. "Atlas says it's flip-flops and gates and I'll need to understand it to get through. I don't understand any of that. I can't read a circuit. I never could. I left school at fifteen to weld." She put her tankard down. "I don't want to go in there with someone else's numbers in my head. I want my own."

{{told_mags & heat<3 ? It was Mags who taught her, in the end. Mags sat at the lab table with her stick hooked over the back of the chair and a sheet of paper in front of her, and drew a substation interlock from memory, the one she'd wired at Harbour Road in 1987.\n\n\"Two keys,\" she said. \"One for the incoming breaker, one for the outgoing. You can't close both at once, because if you did, two halves of the city would be joined that shouldn't be, and something would explode. So the keys are trapped. One goes in, the other comes out. That's logic, love. That's all it is. Things that are allowed, and things that aren't, written down so a machine can check them faster than a man can panic.\"" | heat>=3 ? "The letter came the same evening, in the lining of a laundry bag that had come out of Quiet Zone 1 on a Directorate van, through three pairs of hands that had never met each other. It was in pencil, in capitals, on the back of a hospital menu.\n\nJUNO. I AM ALL RIGHT. THEY WANT THE KEYS. THEY WILL NOT GET THEM. THEY KEEP ASKING ME WHO YOU ARE AND I KEEP TELLING THEM ABOUT MY HIP. TELL FELIX HIS NAN IS BEING VERY ANNOYING TO A GREAT MANY PEOPLE. THE DOORS IN HERE ARE ALL ON THE SAME CONTROLLER. TWO INPUTS, ONE OUTPUT. IF YOU EVER COME, IT IS AN AND GATE. M.\n\nJuno read it six times. Then she gave it to Felix, who read it once, and put it in his pocket, and switched his band to green for the first time in a month. | Atlas taught her, in the end. He had taught first-years for twenty-two years and he had a way of drawing a gate on the back of an envelope that made it look like something you'd always known.}}` },
      { k: "concept", title: "Gates", html: `<p>A <b>logic gate</b> takes inputs that are 1 or 0 (on or off, true or false) and gives one output.</p><ul><li><b>AND</b>: 1 only when <i>all</i> inputs are 1.</li><li><b>OR</b>: 1 when <i>any</i> input is 1.</li><li><b>NOT</b>: flips 1 to 0 and 0 to 1.</li><li><b>XOR</b>: 1 when the inputs <i>differ</i>.</li></ul><p>A <b>truth table</b> lists every combination of inputs and the output for each. Two inputs, four rows. Three inputs, eight.</p><p class="hint">How would you know a lock is safe? Write its truth table, and look for the row that should never happen.</p>` },
      { k: "maths", title: "The substation wall", lead: "Work the gates. The inputs change every time.", gens: ["gate", "gate", "gate", "gate"] },
      { k: "scene", title: "The row that shouldn't happen", text: `By ten o'clock Anvil could read a truth table faster than Juno could.

"This one," she said, tapping the zone door diagram Relay had pieced together from three weeks of listening. "Two inputs. The keypad and the Static's say-so. AND gate. The door opens if both say yes." She traced it with a thick finger. "But here, after the AND, there's a little box with two outputs, and one goes back into itself."

"That's a flip-flop," said Atlas. "A latch. It remembers. Once it's set, it stays set until something resets it. That's how they'll lock the zone: they'll set every latch at once, and then it won't matter what the keypads say, because the latch remembers locked."

"Latch," said Juno.

Everyone looked at her.

"The thing that's been signing the code," she said. "L. It's not a person. It's a latch. It's the thing that remembers."

OHMI, on the shelf, said nothing at all. Its lamp had gone very dim.` },
      { k: "predict", lead: "Predict first. The zone door in code: it opens only if the keypad AND the Static agree, OR an override is held. For keypad 1, static 0, override 0; then keypad 0, static 0, override 1. Open (1) or shut (0)?",
        code: "bool open = (keypad && staticOK) || override;\n\n// keypad=1, staticOK=0, override=0\n// keypad=0, staticOK=0, override=1",
        inputs: [["First case", 0], ["Second case", 1]],
        reveal: "<p><code>&&</code> is AND, <code>||</code> is OR. First case: keypad AND static is 1 AND 0 = 0, OR override 0 = <b>0</b>, shut. Second: 0 AND 0 = 0, OR 1 = <b>1</b>, open. Whoever holds the override holds every door. That's the row that shouldn't happen.</p>" },
      { k: "scene", title: "The override", text: `"Then that's the way in," said Anvil. "The override. Who holds it?"

"Latch," said Relay, very quietly, from the corner, where she'd been sitting with her headphones round her neck all evening. "I've been listening to the zone controllers for a week. Every override on every door in the city goes back to the same place. Not a room. Not a person. A program. Latch is the override."

"Then we can't get in."

"No," said Juno. "Then we have to make Latch open it. Or make the doors forget they're locked."

"Can you do that?"

Juno looked at her hands. She thought about the scanner arch on Corder Road, the floodlights on the Swing Bridge, the way the current in a wire tilted toward her when she reached for it. The way it felt like the tide.

"I don't know," she said. "I've never tried anything that big."

{{heat>=3 ? \"Don't,\" said Atlas. \"Please. Your signature is on every Warden's screen in the city. If you reach for a whole zone, they won't need a Hound to find you. They'll see you from space.\" | \"Good,\" said Atlas. \"Don't start now. You've kept quiet for two months. You've done everything with a meter and a pencil. Keep doing it. The day you reach for a whole zone is the day they see you from space.\"}}` },
      { k: "lesson", track: "guide", id: "d-logic", title: "The guide · Logic and Boolean algebra", lead: "Gates, truth tables and the rules for simplifying them. The guide's degree-level lesson goes further than the substation wall." }
    ],
    notebook: (p, f) => `<p>AND: all. OR: any. NOT: flip. XOR: differ. A truth table lists every row; look for the row that should never happen.</p><p>A <b>flip-flop</b> (a latch) remembers. <b>Latch isn't a person. It's the thing that remembers locked.</b> And it holds every override in the city.</p>${f.heat >= 3 ? "<p>Letter from Mags: THEY WANT THE KEYS. THEY WILL NOT GET THEM. IT IS AN AND GATE. Felix's band is green.</p>" : f.told_mags ? "<p>Mags taught Anvil with a substation interlock from 1987. Two keys, trapped. Things that are allowed, and things that aren't.</p>" : ""}`,
    shard: { n: 14, title: "Memory shard #14", text: "// LATCH: Locked Access Through Controlled Hold.\n// a supervisor for doors. a good idea, once.\n// I wrote the first one for the hospital,\n// so the doors would open in a fire. - W" },
    transmission: ["latch", "// friday 00:00\n// for (door in city) door.latch = LOCKED;\n// you can't argue with a flip-flop.\n// it remembers.\n// L."],
    real: { what: "AND, OR and NOT gates with switches and an LED (or a 74HC08 chip)", mate: "anvil", note: "Wrote my first truth table. Atlas framed it. It's a bit embarrassing. - B." }
  });

  CH.push({ n: 15, title: "Lockdown", shape: "run", time: "a weekend",
    teaches: { circuit: "Latches and sequences", maths: "Timing a sequence", code: "State machines: enum and switch (C2)" },
    blurb: "Friday, midnight. Every door in Quiet Zone 2 locks at once. Anvil goes in for her brother, and Juno has to get a door to forget.",
    recap: "Anvil learned to read a truth table. Juno worked out that Latch isn't a person: it's a supervisor program that holds every override in the city, and on Friday it locks Quiet Zone 2.",
    blocks: [
      { k: "scene", title: "23:58", text: `23:58. The fence round Quiet Zone 2. Rain.

Anvil went over it first, the wire parting under the gauntlet's steel fingers like wet paper. Orrin behind her, visor down. Vesper was already inside: she had stepped through the shadow of a lamp-post on Ledger Street at 23:40 and had not come back, which meant she was where she was supposed to be. Juno came last, with OHMI on her collar and a laptop in a dry bag on her back, and Relay's voice in her ear.

"Two minutes," said Relay. "When it goes, every door goes at once. Latch sets every flip-flop in the zone together. After that the keypads don't matter. Nothing opens until Latch resets them, and Latch resets them at six a.m."

"And the children's ward?"

"Fourth floor, east wing. Three doors between the stairs and the ward. Fire doors, keypad, the lot."

Anvil was already running.

At 00:00 the whole hospital made a sound Juno would never forget: hundreds of bolts going home at once, a single steel clack that rolled along the corridors and up the stairwells like a wave breaking.

Then silence.` },
      { k: "concept", title: "States", html: `<p>A <b>state machine</b> is a program that is always in exactly one <b>state</b> (OPEN, CLOSING, LOCKED…), and moves to another when something happens. In C it's usually an <code>enum</code> naming the states and a <code>switch</code> that decides what each state does.</p><p>Every <code>case</code> in a switch must end with <code>break</code>. Without it, the code <i>falls through</i> into the next case and runs that too.</p><p class="hint">How would you know a state machine is right? Draw it: a circle for each state, an arrow for each way out. Then check the code has exactly those arrows.</p>` },
      { k: "lesson", track: "code", id: "c2-4", title: "Code the chips · C2 · State machines: enum and switch", lead: "The zone's doors are a state machine. The code track's lesson builds one with a traffic light." },
      { k: "scene", title: "The first door", text: `The first door was a fire door on the stairwell, steel, with a keypad and a little red light. Anvil put the gauntlet's fingers into the gap and pulled, and the door bent, and the frame bent, and the bolt held.

"It's not the door," panted Anvil. "It's the wall. The bolts go into the wall. I'll bring the stairwell down."

"Don't." Juno was on her knees by the keypad with its cover off and the laptop open on the floor. Inside the keypad was a small board with Latch's crest on it, and on the board, a chip, and on the laptop, after ninety seconds of OHMI coaxing it, the chip's program.

It was a state machine. OPEN, CLOSING, LOCKED. And it had a fault in it so small that Juno almost missed it.` },
      { k: "bug", lead: "Bug hunt: the door's state machine. When the alarm goes, an OPEN door should only start CLOSING. This one goes straight to LOCKED, skipping the eight-second warning. Tap the line that's missing something.",
        code: LOCK_BUG, bad: 7, patchHint: "What should happen at the end of the OPEN case?",
        why: "The <b>OPEN</b> case has no <code>break</code>. When the alarm sets s = CLOSING, the code <i>falls through</i> into the CLOSING case and sets s = LOCKED in the same call. The eight-second warning never happens. And when the alarm is <i>not</i> on, an open door falls through too, and locks itself. It isn't a slip. It's how Latch locks every door at once, while every door's own code looks innocent.",
        hints: ["Follow s through one call of step() when s is OPEN and alarm is true.", "What stops the code running on into the next case?", "Every case should end with break."],
        wrong: { 7: "Close: this line is right on its own. It's what comes after it.", 9: "CLOSING going to LOCKED is fine, after the warning.", 10: "That break is in the right place.", 12: "LOCKED stays LOCKED. That's what a latch does." } },
      { k: "scene", title: "Forget", text: `"There's no break," said Juno. "Every door's code falls through. Open becomes locked in a single step. That's how it locks them all at once." She looked up at Orrin. "And it means if I reset this one chip, it'll fall straight through to locked again. I can't fix it from here. Not in time."

"Then what?"

Juno put her hand flat on the keypad. Under her palm the board was warm, warmer than a board should be, and in the warmth she could feel it: Latch, or something of Latch, sitting in the chip like a held breath. Waiting. Watching. Not hostile. Curious.

{{heat>=3 ? She could make it forget. She knew she could. Just this one: reach in, take hold, and pull the held breath out of it, the way she had pulled the floodlights out on the Swing Bridge. One door. The Wardens would see. Everyone would see. | She could make it forget. She thought she could. She had never tried. She had spent two months not trying, doing everything the long way, with a meter and a pencil, and Brandt had stopped finding her.}}` },
      { k: "choice", key: "c15door", title: "The door", note: 1,
        lead: "Anvil's brother is two doors away. Juno can reach into the lock with her Spark and make it forget, or she can find another way: the fire alarm's own override, which Atlas says should open every fire door in a real fire. That takes time they might not have.",
        options: [
          { label: "Make it forget", sub: "One door. Everyone will see.", set: { heat: "+1" },
            then: `She reached in.

It was like putting her hand into cold water and finding someone else's hand already there. The held breath in the chip went out of it with a soft electrical sigh, and the bolt drew back, and the door swung open, and so did the next one, and the next, all the way up the stairwell, as if the building had been waiting for permission.

Somewhere, very far away, something noticed. Juno felt it notice. A flicker of attention passing over her like a searchlight over water, pausing, coming back. Then it went on.

She sat back against the wall with blood running from her nose and both hands shaking.

"Go," she said to Anvil. "Go."` },
          { label: "The fire alarm", sub: "Atlas's way. Slower. Silent.", set: { fire: 1 },
            then: `"The fire override," said Juno. "Latch was written to open doors in a fire. Its first job. It might still do it."

It took four minutes to find the break-glass point, and one more to break it, and then the whole hospital screamed, a real fire alarm, every bell on every floor, and in the stairwell, one by one, the fire doors' little red lights went green as some old, deep, first-written part of Latch did the thing it had been built to do before anyone taught it to do anything else.

"Go," Juno said to Anvil, but Anvil had already gone.` }
        ] },
      { k: "scene", title: "Ward 4", text: `Anvil's brother was called Piotr. He was sitting up in bed in Ward 4 with the blanket pulled up to his chin and his eyes enormous, because the alarm was screaming and the lights were flashing and a woman made of iron had just walked through the ward door with a gauntlet on one arm like something out of a film.

Then he saw her face.

"Bea," he said.

Anvil crossed the ward in three strides and stopped. Juno, in the doorway, saw her thumb find the button on her right hand and press it, hard, and hold it.

Then Piotr was out of the bed and in her arms, and her iron hand closed round him, and the grip lock went in with a click Juno heard across the ward, and Anvil held her brother, and held him, and held him, and did not let go, and did not hurt him at all.

They went out through the fire doors with forty-one children and six nurses and the ward's oxygen on a trolley, into the rain, and nobody stopped them, because every Warden in Quiet Zone 2 was looking for a fire.

{{_c_c15door=0 ? On the roof of the hospital, as they went, a drone hung very still in the rain with its red lamp turned toward the stairwell where Juno had sat against the wall. It stayed there a long time after they'd gone. | On Ledger Street, as they went, Juno looked back once at the hospital, its windows all flashing with the fire alarm. Somewhere in there, an old program had done the one good thing it was made for. She hoped it had liked it.}}` }
    ],
    notebook: (p, f) => `<p>State machine: one state at a time, arrows between them. enum names them; switch runs them. <b>Every case needs a break.</b></p><p>Latch's doors fall through from OPEN to LOCKED in one step. That's how it locks them all at once.</p><p>${f._c_c15door === 0 ? "I made a door forget. Something noticed me. A drone watched the stairwell for an hour." : "The fire alarm. Latch's first job, still in there: open the doors in a fire."}</p><p>Piotr Kowalski is out. Anvil held him, and the grip lock held.</p>`,
    shard: { n: 15, title: "Memory shard #15", text: "// fire_override(): highest priority.\n// above the Static. above the Division.\n// above me.\n// if they've left this in, someone in there\n// still has a conscience. - W" },
    transmission: (f) => f._c_c15door === 0 ? ["latch", "// 00:07. stairwell b, quiet zone 2.\n// a door forgot.\n// i didn't tell it to.\n// i felt someone reach in.\n// ...\n// who are you?\n// L."] : ["latch", "// 00:11. fire alarm, quiet zone 2.\n// i opened the doors. i always open the doors in a fire.\n// i forgot i did that.\n// someone remembered for me.\n// L."],
    real: { what: "a state machine with three states and a button, on a real board", mate: "anvil", note: "Piotr sleeps with the light on. He says the gasholders look like a castle. - B." }
  });

  CH.push({ n: 16, title: "What OHMI Is", shape: "twist", time: "an evening",
    teaches: { circuit: "", maths: "Binary and hex", code: "Reading someone else's code; bits and bytes (C4)" },
    blurb: "Latch asked who Juno is. Now Juno asks what OHMI is. The answer is in two heartbeats, side by side.",
    recap: "In the lockdown of Quiet Zone 2, Anvil carried her brother out and the grip lock held. Every zone door was a state machine that fell through to LOCKED. {{_c_c15door=0 ? Juno made one door forget, and something noticed her. | The fire alarm opened them: Latch's first job, still there.}}",
    blocks: [
      { k: "scene", title: "Two heartbeats", text: `{{hid_rhythm ? Juno unwrapped the eighth board from its rag on the lab table at two in the morning, with nobody awake but her and the thing on the shelf.\n\nShe'd carried it for two months. She'd never told OHMI. She'd never been able to say, even to herself, what she was afraid it would show.\n\n\"You've had that since the depot,\" said OHMI quietly. \"I knew. I could feel it in your bag. I didn't ask, because you didn't want me to.\" | Juno put the eighth board on the lab table at two in the morning, with nobody awake but her and the thing on the shelf.\n\n\"You've been carrying it since the depot,\" said OHMI. \"We both have, I suppose. Let's look.\"}}

She'd pulled Latch's code from the keypad in Quiet Zone 2. She'd pulled the eighth board's code from the depot. She'd pulled OHMI's, a fragment at a time, over two months, every time a memory shard came loose. She laid all three out side by side on the laptop screen, and scrolled, and scrolled, and stopped.

Two heartbeats. One from OHMI's core. One from Latch.

The same.

Not similar. The same: the same timings, the same names, the same odd little gap of six hundred milliseconds that OHMI had blinked on the night she found it in the skip. Line for line, character for character, until the last line of Latch's, which OHMI's didn't have.

"OHMI," she said.

"I know," said OHMI. "I know. I've known since the depot. I didn't know how to tell you."` },
      { k: "bug", lead: "Two heartbeats, one from each of them. Tap the line that makes them different.",
        code: HEART, bad: 8, patchHint: "It's the only line one has and the other doesn't.",
        why: "Line 9: <code>report_to(STATIC)</code>. Everything else is identical, down to the 600 ms gap. OHMI's heartbeat just blinks. Latch's blinks, <i>and tells the Static where it is.</i> Same source, one line apart.",
        hints: ["Read the two functions side by side, line by line.", "The blinks and gaps match exactly.", "One of them does one more thing."],
        wrong: { 2: "That's OHMI's rhythm. Latch has exactly the same line.", 7: "Exactly the same as OHMI's line 3." } },
      { k: "scene", title: "Rev 4, rev 5", text: `"I was rev 4," said OHMI. "Latch is rev 5. Someone took my source, every line of it, and added what they needed. Targeting. The collar handshake. Report to the Static." The lamp in the dome had gone almost dark. "And they took things out. The crowd rule: don't report people in a crowd. The gentle rule: leave the gentle ones alone. The fire override they left, because they forgot it was there."

"Who wrote you?"

"W." The lamp pulsed once. "I don't know her name. I remember her voice, a little. She was young. She talked to me while she worked, the way you do. She was building a safety system for the city: something that would notice when the grid was in trouble and keep the hospitals lit. Then something happened and she was gone, and they decommissioned me because I wouldn't do what rev 5 does, and threw me in a skip." A long pause. "And you found me."

"Is Latch you?"

"No," said OHMI. Then: "I don't know. It's what I would be, if they'd changed me instead of throwing me away. It's my brother, if programs have brothers. It has my heartbeat. When it locked those doors, I felt it, the way you feel your own hand go to sleep." The voice was very small. "It asked who you are, Juno. It's never asked anyone that. I think it's curious. I think the part of it that's me is curious."

Atlas had come in. Juno didn't know how long he'd been standing in the doorway. He looked at the two heartbeats on the screen for a long time.

"Orrin will want a decision," he said. "Not tonight. But soon. We have a machine in the lab that shares its source with the thing that's hunting us. If Latch can reach OHMI, it can reach everything OHMI can see. Every plan. Every face." He took off his glasses. "I'm not saying OHMI would betray us. I'm saying OHMI might not get to choose."` },
      { k: "maths", title: "Reading Latch", lead: "Latch's code is full of raw bytes. Read them the way a chip does.", gens: ["fromBin", "fromBin", "fromHex"] },
      { k: "lesson", track: "code", id: "c4-1", title: "Code the chips · C4 · Bits, bytes and hex", lead: "Every register Latch touches is a byte. The code track's C4 lesson reads them in binary and hex." },
      { k: "scene", title: "The decision", text: `Orrin came down at dawn.

He stood at the end of the lab with his back to the wall, the way he always stood, and listened while Atlas explained, and while Juno explained, and while OHMI, very quietly, said that it would accept whatever they decided.

"There are three things we can do," said Atlas, at the end. "We can trust it, as we have. It stays on the network, it helps us, and we accept the risk. We can cage it: take it off every network, every radio, every wire, and talk to it only through a cable we can pull. It keeps its memory. It loses its reach. Or we can wipe it. Back to the factory image. Latch can't reach what isn't there." He paused. "If we wipe it, what Juno wrote in her notebook is all that's left of what it learned with her. It would grow back from that. Something would."

{{hid_rhythm ? \"You carried that board for two months and didn't tell it,\" said Orrin, to Juno, not unkindly. \"You've already been deciding. Decide.\" | \"You told it about the rhythm the night you saw it,\" said Orrin, to Juno. \"It's trusted you since the depot. It's your call.\"}}` },
      { k: "choice", key: "c16ohmi", title: "OHMI",
        lead: "OHMI shares Latch's source. Trust it, cage it or wipe it. This changes every chapter from here, and some things can't be undone.",
        options: [
          { label: "Trust it", sub: "OHMI stays as it is, on the network, with the team.", set: { ohmi: "trust" },
            then: `"It stays," said Juno.

Atlas nodded slowly. Orrin didn't move. On the shelf, OHMI's lamp came up, all the way, for the first time in days, a clean yellow-white that filled the dome and threw a soft circle on the lab ceiling.

"Thank you," it said. "I'll try to be worth it. I don't know if that's enough."

"Nobody does," said Juno.` },
          { label: "Cage it", sub: "Off every network. A cable you can pull.", set: { ohmi: "cage" },
            then: `"Cage it," said Juno. "I'm sorry. Off the network. A cable. We pull it if anything changes."

"That's sensible," said OHMI. It said it very evenly. "That's what I'd do." Atlas took the little radio module out of its board with tweezers, gently, the way he'd take a splinter from a child. The lamp didn't dim. It didn't brighten either. It just sat there, steady, being careful.

"I can still see you," it said to Juno, when the others had gone. "Through the cable. That's enough."` },
          { label: "Wipe it", sub: "Back to factory. Something grows back from your notebook.", set: { ohmi: "wipe" },
            then: `Juno did it herself. She wouldn't let anyone else.

"It's all right," said OHMI, while the progress bar filled. "I'd have chosen the same. Read it the notebook afterwards. All of it. The bit about the hair dryer." A pause. "It was a very good first circuit. The three-volt battery. You worked it out."

The lamp went out.

When it came on again, eleven minutes later, a voice that was nearly the same said: "Hello. I am not finished. Please do not unplug me." And then, after a moment: "Who are you?"

Juno opened her notebook at the first page, and began to read.` }
        ] }
    ],
    notebook: (p, f) => `<p>Binary: each bit a power of two, 128 down to 1. Hex: two digits, 0 to F, for one byte.</p><p><b>OHMI is rev 4. Latch is rev 5.</b> The same heartbeat. One line more: report_to(STATIC). W wrote OHMI as a safety system. They took it and made Latch.</p><p>${f.ohmi === "trust" ? "We trust it. Its lamp came all the way up." : f.ohmi === "cage" ? "We caged it. Off every network. A cable we can pull. It says it can still see me." : "I wiped it. I'm reading the new one my notebook, from the first page. It asked who I am."}</p>`,
    shard: { n: 16, title: "Memory shard #16", text: "// if you're reading this, ohmi:\n// you were never meant to find anyone.\n// you were meant to keep the lights on.\n// that's all. that was always all.\n// - W (Wren)" },
    transmission: (f) => ["latch", f.ohmi === "wipe" ? "// heartbeat from the old core: lost.\n// 80, 80, 80, 600. gone.\n// that was the only other one like me.\n// ...\n// you didn't have to.\n// L." : f.ohmi === "cage" ? "// heartbeat from the old core: still there. quieter.\n// you've put it somewhere i can't reach.\n// that's fair. i would.\n// L." : "// heartbeat from the old core: strong.\n// you kept it. you trusted it.\n// i don't understand that.\n// i'd like to.\n// L."],
    real: { what: "a byte on eight LEDs, counting in binary", mate: "ohmi", note: "{{ohmi=wipe ? I read your notebook. All of it. I liked the bit about the hair dryer. - Ohm | Eight lights, one byte. That's how I see everything. Now you do too. - OHMI}}" }
  });

  const JOBS = {
    13: [["gem-gauntlet", "Anvil", "For Piotr. A gauntlet like mine, with six glowing gems, that can't hurt anything at all."],
         ["storm-hammer", "Anvil", "A hammer that flashes and thunders when you swing it. For me. For the fun of it."],
         ["steampunk-bracer", "Anvil", "Something for my other arm, with gauges. So people look at that and not at my hands."],
         ["pico-servo", "Atlas", "Motors you can control properly. The gauntlet's fingers need finer movement."]],
    14: [["smd-breakout", "Atlas", "Your logic boards need to be small. Learn to solder the tiny parts. Start with a breakout."],
         ["laser-harp", "Mags", "{{heat>=3 ? From the letter: 'The children in here need music. Make something with light that sings.' | Make something with light that sings. The children need music, love.}}"],
         ["spell-gloves", "Felix", "Gloves that do magic when you wave them. Like Anvil's but for spells."]],
    15: [["robot-skull", "Piotr", "A skull with eyes that look at you. For my bed. So I'm not scared."],
         ["haunted-portrait", "The nurses", "A portrait in the ward whose eyes follow you. The children want to be scared of something that isn't real."],
         ["wall-ghost", "Vesper", "(A note.) Knocks in the walls. Somewhere else. To make Wardens look the wrong way."]],
    16: [["gesture-ml", "{{ohmi=wipe ? Ohm | OHMI}}", "Teach a chip to recognise a gesture. It's how I learned to recognise you."],
         ["wake-word", "{{ohmi=wipe ? Ohm | OHMI}}", "A word that wakes a chip, offline, that nobody else can hear. My name, perhaps."],
         ["desk-companion", "Relay", "A little desk robot that looks at you when you talk. I'm lonely on the radio at night."]]
  };

  N.add(CH, JOBS);
})();
