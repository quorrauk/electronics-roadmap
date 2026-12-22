// Sparkfall, the novel. Part V: "The Hound" (chapters 17 to 20).
(function () {
  const N = EB.SFN, M = () => EB.M;

  Object.assign(N.G, {
    duty() {
      const { pick } = M();
      const v = pick([3.3, 5, 12]), d = pick([10, 25, 40, 60, 75, 90]);
      return { q: `A PWM pin switches between 0 and <b>${v} V</b>, on for <b>${d}%</b> of each cycle. What's the average voltage a motor or LED "feels"?`, a: v * d / 100, u: "V", tol: 0.02, noPrefix: true,
        work: `Average = duty × V = ${d / 100} × ${v} = <b>${+(v * d / 100).toFixed(2)} V</b>. The pin is never actually at that voltage: it's on, off, on, off, too fast to notice.` };
    },
    servoPulse() {
      const { pick } = M();
      const ang = pick([0, 30, 45, 60, 90, 120, 135, 150, 180]), ms = 1 + ang / 180;
      return { q: `The harness servos use 1.0 ms for 0° and 2.0 ms for 180°, in a straight line. What pulse width, in ms, holds a wing at <b>${ang}°</b>?`, a: ms, u: "ms", tol: 0.01, noPrefix: true,
        work: `Each degree adds 1 ÷ 180 ms. 1.0 + ${ang} ÷ 180 = <b>${ms.toFixed(3)} ms</b>, repeated every 20 ms.` };
    },
    i2cAddr() {
      const { pick } = M();
      const [name, a] = pick([["OLED screen", 0x3c], ["light sensor", 0x23], ["temperature sensor", 0x48], ["accelerometer", 0x68], ["clock chip", 0x68], ["jammer module", 0x5a], ["pressure sensor", 0x76]]);
      const h = a.toString(16).toUpperCase();
      return { q: `The chandelier's I²C scan finds a <b>${name}</b> at address <b>0x${h}</b>. What's that address in decimal?`, a, u: "", tol: 0, abs: 0, noPrefix: true,
        work: `0x${h} = ${parseInt(h[0], 16)} × 16 + ${parseInt(h[1], 16)} = <b>${a}</b>. Every chip on the two wires has its own address, like flats on one staircase.` };
    },
    pixelBudget() {
      const { pick } = M();
      const n = pick([12, 24, 30, 60]), pct = pick([20, 30, 50]), I = n * 60 * pct / 100;
      return { q: `Rook's deck box has <b>${n}</b> addressable LEDs. Each takes up to 60 mA at full white. If the brightest frame is <b>${pct}%</b> of full white on every LED, how much current, in mA?`, a: I, u: "mA", tol: 0.02, noPrefix: true,
        work: `${n} × 60 mA = ${n * 60} mA at full white. ${pct}% of that: <b>${I} mA</b>. That's what the battery and the wires have to carry.` };
    },
    tilt() {
      const { pick } = M();
      const deg = pick([10, 20, 30, 45, 60]), ax = Math.sin(deg * Math.PI / 180), az = Math.cos(deg * Math.PI / 180);
      return { q: `The card's accelerometer reads <b>x = ${ax.toFixed(2)} g</b> and <b>z = ${az.toFixed(2)} g</b>. How far is it tilted, in degrees? (angle = atan(x ÷ z))`, a: deg, u: "°", tol: 0, abs: 1, noPrefix: true,
        work: `atan(${ax.toFixed(2)} ÷ ${az.toFixed(2)}) = atan(${(ax / az).toFixed(3)}) = <b>${deg}°</b>. Gravity is the one force that's always there, so its direction tells you which way is down.` };
    },
    spiTime() {
      const { pick } = M();
      const w = 240, h = 320, mhz = pick([10, 20, 40]), t = w * h * 16 / (mhz * 1e6) * 1000;
      return { q: `The sentinel's 240 × 320 screen takes 16 bits per pixel over SPI at <b>${mhz} MHz</b>. How long to send one full frame, in ms?`, a: t, u: "ms", tol: 0.02, noPrefix: true,
        work: `Bits: 240 × 320 × 16 = ${w * h * 16}. At ${mhz} million bits a second: ${w * h * 16} ÷ ${mhz * 1e6} = ${(t / 1000).toFixed(4)} s = <b>${t.toFixed(1)} ms</b>.` };
    }
  });

  const SCAN_BUG = [
    "#include <Wire.h>",
    "const byte SCREEN = 0x3C;",
    "const byte JAMMER = 0x5A;",
    "",
    "void quiet() {",
    "  Wire.beginTransmission(SCREEN);",
    "  Wire.write(0x00);   // command: power down",
    "  Wire.endTransmission();",
    "}"
  ];

  const CH = [];

  CH.push({ n: 17, title: "Feathers", shape: "breather", time: "an evening",
    teaches: { circuit: "Servos and PWM", maths: "Duty cycle; pulse width to angle", code: "Servos and PWM (C1, C3)" },
    blurb: "Varga House, from the inside. Someone the Lanterns know is wearing a collar, and the collar is learning them.",
    recap: "{{ohmi=wipe ? Juno found that OHMI and Latch share one heartbeat, and wiped OHMI. Something new is growing back from her notebook. | ohmi=cage ? Juno found that OHMI and Latch share one heartbeat, and caged OHMI: off every network, a cable they can pull. | Juno found that OHMI and Latch share one heartbeat. She chose to trust OHMI anyway.}}",
    blocks: [
      { k: "scene", when: "ch12=hospital", title: "Day three", text: `Day three.

The collar learns you in seventy-two hours. That's what the technician said, the first morning, while she fitted it: a young woman with tired eyes and a Directorate lanyard, who didn't look at his face. "It'll hurt for three days while it learns you," she said. "Then it'll only hurt when you deserve it."

Dax Moreau, who the Lanterns called Kestrel, lay on a steel bed in a white room in Varga House with his wings strapped to a frame and counted the ceiling tiles. There were a hundred and forty. He'd counted them nine hundred times.

On the first day, every time he thought about flying, the collar burned.

On the second day, every time he thought about the Lanterns, it burned. Not hard. A warning. A finger on a sore tooth.

On the third day they put the harness on his wings: a frame of thin carbon rods, strapped along every bone, with a little grey servo at each joint, eight of them, and a wire from each servo to a box between his shoulder blades. When the technician switched it on, his wings moved. Not because he moved them. Because something else did.

"Pulse width," she said, watching a screen. "One millisecond, they fold. Two, they spread. In between, anywhere you like." She tapped the screen, and his left wing lifted, slowly, to exactly forty-five degrees, and stayed there while he screamed at it to come down. "You'll fly where you're pointed. It's kinder than the alternative."

"What's the alternative?"

She looked at him for the first time. "The alternative," she said, "is the limit."` },
      { k: "scene", when: "ch12=chase", title: "Day three", text: `Day three.

Hana Sato, who the Quiet Division called Brownout, lay on a steel bed in a white room in Varga House with four broken ribs and a collar round her throat, and counted the ceiling tiles. There were a hundred and forty. She'd counted them nine hundred times.

The man in the visor had looked at her for a quarter of a second, and she had gone through a fence. She remembered nothing else of it except the look: not anger. Not even hatred. Something like an apology.

The collar was new. Her old one had cracked against the fence, and for nine minutes, lying in the substation yard in the rain with her ribs gone, she'd had no collar at all, for the first time in four years. She had felt her own Spark, wide open, the whole hungry pull of it, and she had felt the girl at the fence feel it too: the young one, who coaxed instead of taking, whose touch on the wire had tasted like copper and pennies.

The new collar learned her in seventy-two hours. "It'll hurt for three days while it learns you," said the technician. "Then it'll only hurt when you deserve it."

On the third day they fitted the limiter: a little grey box on her chest, with a transistor and a pulse that switched her draw on and off a thousand times a second. "Duty cycle," said the technician. "Ten percent, you sip. Ninety, you drink. We choose." She turned a dial on her screen, and Hana felt her own hunger fall to a trickle, like a hand closing on a hose.

"Why?" said Hana. "You want me to drink. That's what you use me for."

"We want you to drink where you're pointed," said the technician. "Not where you choose. Last week you chose to stop. Halfway through the hospital. You let the ward's backup catch up." She didn't look up. "The limit's for that."` },
      { k: "concept", title: "Pulses", html: `<p><b>PWM</b> (pulse-width modulation) switches a pin fully on and off very fast. The share of each cycle it's on is the <b>duty cycle</b>. A motor or an LED responds to the average: <b>duty × voltage</b>.</p><p>A <b>servo</b> reads its angle from a pulse every 20 ms: about <b>1 ms for 0°</b> and <b>2 ms for 180°</b>, in a straight line between.</p><p class="hint">How would you know a servo is getting the right pulse? A scope would show it. Without one, the angle it holds tells you.</p>` },
      { k: "maths", title: "The harness", lead: "{{ch12=hospital ? Kestrel counts in his head, to stay himself: the pulses that move his wings. | Hana counts in her head, to stay herself: the pulses that ration her.}}", gens: ["servoPulse", "duty", "servoPulse"] },
      { k: "lesson", track: "code", id: "c3-1", title: "Code the chips · C3 · Libraries and servos", lead: "The harness is eight servos and a library. The code track's lesson moves one with a knob." },
      { k: "scene", title: "The Works hears", text: `At the Lantern Works, Spectra stopped in the middle of the lab with a tray of mugs in her hands, and put it down very carefully, and stood quite still.

"Something's flying," she said. "North. Over the river. Eight little motors whining, all at once. And under it, something ticking. Like a watch that's frightened."

Relay had her headphones on before anyone could ask. Her face went white.

{{ch12=hospital ? "It's Dax," she said. "It's Kestrel. He's wearing one. It's saying the three words." She took the headphones off, and her hands were shaking. "Still here. Still here. Still here." | "It's Brownout," she said. "New collar. She's on the river with a Warden team. They're heading for the waystation at Coldharbour." She took the headphones off. "And Juno. Her collar's saying something. Not the three words. Something else." She swallowed. "It's saying copper. Over and over. Copper. Copper."}}

{{ohmi=trust ? On the shelf, OHMI's lamp flickered. "Latch is in that collar," it said quietly. "I can feel it. It's watching through it." | ohmi=cage ? On the shelf, through its cable, OHMI said nothing at all. Its lamp held perfectly steady, the way a person holds still when they don't want to be noticed. | On the shelf, Ohm asked what a collar was, and Juno found she couldn't answer.}}` },
      { k: "predict", lead: "Predict first. The harness's test routine. analogWrite() sets PWM from 0 (always off) to 255 (always on). For analogWrite(64), then analogWrite(191), what percentage duty cycle? (Whole numbers, rounded.)",
        code: "analogWrite(WING, 64);    // ?\ndelay(1000);\nanalogWrite(WING, 191);   // ?",
        inputs: [["analogWrite(64): duty %", 25], ["analogWrite(191): duty %", 75]],
        reveal: "<p>analogWrite maps 0–255 onto 0–100% duty. 64 ÷ 255 = 25%. 191 ÷ 255 = 75%. A quarter on, three quarters on.</p>" },
      { k: "lesson", track: "code", id: "c1-5", title: "Code the chips · C1 · PWM: fading and dimming", lead: "analogWrite and duty cycle, with your own LED fading in Wokwi." }
    ],
    notebook: (p, f) => `<p>PWM: average = duty × V. analogWrite 0–255 is 0–100%.</p><p>Servo: 1 ms = 0°, 2 ms = 180°, every 20 ms.</p><p>${f.ch12 === "hospital" ? "<b>Kestrel</b> is wearing a collar and a harness. Eight servos. They fly him where they point him. His collar says still here." : "<b>Brownout</b>'s name is Hana Sato. Her new collar rations her with a duty cycle. It's saying copper. Me."}</p>`,
    shard: { n: 17, title: "Memory shard #17", text: "// harness.c is not mine. none of the\n// collar code is mine. I want that written\n// somewhere a machine will keep it.\n// - W" },
    transmission: (f) => f.ch12 === "hospital" ? ["null", "Our bird flew for the first time last night. Over the river, as straight as an arrow. He'll be visiting old friends soon, Brightwater."] : ["null", "My colleague is back on her feet. She'll be visiting old friends soon. She's been asking about one in particular."],
    real: { what: "a servo swept with a knob, or an LED faded with PWM", mate: "spectra", note: "{{ch12=hospital ? I can hear the servos from a mile off now. Eight of them. I'd know them anywhere. - S | I can hear her collar from a mile off. Copper. Copper. - S}}" }
  });

  CH.push({ n: 18, title: "Flux", shape: "investigation", time: "a weekend",
    teaches: { circuit: "I²C: many chips on two wires", maths: "Addresses in hex and decimal", code: "I²C and an OLED (C3)" },
    blurb: "Every radio on the east side goes deaf at once. The jam is coming from the Belfry, a goth club in a deconsecrated church, and its great iron chandelier.",
    recap: "{{ch12=hospital ? Kestrel is a Hound now, flown by eight servos and a collar that learns him. Relay heard him over the river saying still here. | Brownout's name is Hana Sato. Her new collar rations her hunger, and it keeps saying one word: copper.}}",
    blocks: [
      { k: "scene", title: "Deaf", text: `On a Thursday at nine at night, every radio on the east side went deaf.

Not off. Deaf. Relay sat at her desk in the lab with her headphones on and her hands flat on the table, and her face did something Juno had never seen it do: it went blank, the way a face goes when someone's been hit very hard and hasn't felt it yet.

"I can't hear anything," she said. "Nothing. Not the Wardens. Not the waystations. Not the trams. It's like someone's put a pillow over the city." She took the headphones off and put her hands over her ears. "I can't hear anything."

Atlas was beside her in two strides, a hand on her back, and she leaned into his fur like a much younger child.

"A jammer," said Orrin. "A big one."

"It's a Hound," said Spectra. She was standing at the top of the ramp, her head tilted. "They call him Flux. He doesn't drink like Brownout. He shouts. Every frequency at once. But he can't shout all night: it burns him. So they've given him something to shout through." She turned toward the river, toward the city. "Something big, and iron, and round. North of the cathedral. I can hear it ringing."

"The Belfry," said Rook. He was leaning in the lab doorway, shuffling. "Nightclub. Old church on Saint Aldric's Street. Goth crowd. They've got a chandelier in there the size of a bus, iron, hundred and twenty candles, all electric now, on a controller." He stopped shuffling. "The woman who runs it is called Mother Lune. She's a friend. She'll let us in. She won't know what's in her ceiling."` },
      { k: "scene", title: "The Belfry", text: `The Belfry smelled of incense and dry ice and old stone. On a Thursday it was half full: black lace, velvet, silver, pale faces, a slow heavy song from speakers hidden in the organ pipes. People danced under the vaulting as if under water.

And above them hung the chandelier. Juno stood under it and felt it before she saw it: a great iron wheel, four metres across, hung from the crossing on chains, with a hundred and twenty electric candles flickering in perfect imitation of flame. And under the flicker, so loud she nearly put her hands to her ears like Relay, the shout. A wall of noise in the wiring. Every candle was singing it.

Mother Lune was sixty, tall and gaunt in a black velvet coat, with silver rings on every finger and a voice like a cello. "Rook says you're an electrician," she said. "Rook says a great many things." She looked up at the chandelier. "It was installed by the council. Last month. Free. A heritage grant. They said the old wiring was a fire risk." Her mouth thinned. "I should have known. The council has never given me anything in my life."

The controller was in the vestry, in a steel box on the wall. Inside: a board, a chip, two thin wires running up into the dark toward the chandelier, and dozens of little chips hung along those two wires like beads on a string.

"I²C," said {{ohmi=wipe ? Ohm, who had learned the word from Juno's notebook that morning and was very proud of it | OHMI}}. "Two wires. Every chip has an address. The controller calls each one by name. Find out who's on the bus."` },
      { k: "concept", title: "Two wires, many chips", html: `<p><b>I²C</b> uses two wires: <b>SDA</b> (data) and <b>SCL</b> (clock). Every chip on them has a 7-bit <b>address</b>, usually written in hex: an OLED screen is often <b>0x3C</b>, a light sensor <b>0x23</b>.</p><p>The controller starts a message with the address, and only that chip answers. An <b>I²C scanner</b> tries every address and lists who replied.</p><p class="hint">How would you know something's on the bus that shouldn't be? Scan it, and look up every address. The one with no part number is your stranger.</p>` },
      { k: "lesson", track: "code", id: "c3-3", title: "Code the chips · C3 · I²C: many chips on two wires", lead: "Write your own bus scanner in Wokwi, then read what it finds." },
      { k: "maths", title: "The scan", lead: "The scan comes back in hex. Read each address.", gens: ["i2cAddr", "i2cAddr", "i2cAddr"] },
      { k: "scene", title: "0x5A", text: `The scan came back with a hundred and twenty-two addresses.

A hundred and twenty were candles: tiny LED drivers, one per flame, at addresses Juno could match against the datasheet Mother Lune found in a drawer. One was a little OLED screen on the controller itself, at 0x3C, showing the time and the temperature.

The last one was at 0x5A. It wasn't in the datasheet. It wasn't in anything.

"That's him," said Spectra, from the vestry door, with her hand on the frame. "That's the shout. It's coming down those two wires. Every candle's just repeating it."

"Can you switch it off?"

"I can tell it to power down," said Juno. "Every chip like this has a command for it. If I send the right command to the right address." She was already writing it, on the laptop on her knee, while the slow heavy music came through the vestry wall. She sent it. Nothing changed. The shout went on.

{{kept_collar ? Relay's voice, in her ear, thin and frightened, from the Works: "Juno. I've got Teo's collar out of the safe. Sorry. Sorry. But I can hear the same thing in it, the same pattern, the jam's got a handshake in it. The collar's answering the jammer. It's 0x5A. I'm sure it's 0x5A. Whatever you sent, you didn't send it there." | Spectra said, quietly, "It didn't stop. Whatever you sent, it went somewhere. Just not to him."}}` },
      { k: "bug", lead: "Bug hunt: Juno's power-down. It goes out fine, the chip acknowledges it, and the jam doesn't stop. Tap the line that sends it to the wrong place.",
        code: SCAN_BUG, bad: 5, patchHint: "Which chip should hear the power-down?",
        why: "Line 6 calls <b>SCREEN</b> (0x3C), the little OLED, not <b>JAMMER</b> (0x5A). The screen obediently powered down, which is why it acknowledged. The jammer never heard a thing. On I²C the address <i>is</i> the recipient. Wrong address, wrong chip, and no error at all.",
        hints: ["The command did go out, and something did answer. Who?", "Read which name is in beginTransmission().", "Compare it with the address of the stranger on the bus."],
        wrong: { 1: "That's the screen's address. Correct, for the screen.", 2: "That's the jammer's address. Correct. Is it used?", 6: "0x00 is the power-down command on this chip. That part is right.", 7: "That ends the message. Fine." } },
      { k: "scene", title: "Quiet", text: `Juno changed one word, and sent it again.

The chandelier went dark. All hundred and twenty candles at once, and for one long second the Belfry was black, and the music went on in the dark, and somebody on the dance floor laughed in surprise. Then the candles came back, flickering, ordinary, singing nothing at all.

In Juno's ear, the radio came back to life with a crash of static and forty voices at once: Wardens, waystations, a tram driver singing to himself.

And Relay, crying. "I can hear. I can hear. I can hear."

Up in the dark of the vaulting, at the top of the chains, something moved. A figure, crouched on the chandelier's iron hub, a young man with a collar at his throat glowing amber, who had been up there all night, shouting. He looked down at them. His face was wet. He didn't move to stop them.

"Flux," said Orrin, very quietly, standing in the nave with his visor down.

The young man on the chandelier looked at them for a long moment. Then he put his finger to his lips. And then the collar at his throat flashed, and he flinched as if someone had slapped him, and he was gone, up the chains and out through a broken window in the lantern tower, into the night.

"He let us," said Spectra. "He could have shouted us all deaf. He let us."` }
    ],
    notebook: (p, f) => `<p>I²C: two wires, SDA and SCL, every chip its own address. Scan the bus; the address with no part number is the stranger.</p><p>Wrong address = wrong chip, and no error. I powered down the screen instead of the jammer.</p><p><b>Flux</b> let us. He put his finger to his lips.</p>${f.kept_collar ? "<p>Relay heard the jam's handshake through Teo's collar. 0x5A. STILL HERE was right.</p>" : ""}`,
    shard: { n: 18, title: "Memory shard #18", text: "// every Hound's collar shares one bus\n// with the Static. one address each.\n// if you could reach the bus, you could\n// say anything to all of them at once. - W" },
    transmission: ["latch", "// belfry, 22:41. 0x5a powered down.\n// someone read the bus.\n// someone found the stranger on it.\n// flux let them. i felt him let them.\n// i didn't punish him.\n// i don't know why.\n// L."],
    real: { what: "an I²C scanner and an OLED screen on a real board", mate: "relay", note: "I made a playlist of everything I heard the second it came back. It's forty minutes long. It's the best thing I own. - T." }
  });

  CH.push({ n: 19, title: "Rook's Price", shape: "breather", time: "an evening",
    teaches: { circuit: "Addressable LEDs and an accelerometer", maths: "LED current budgets; tilt from gravity", code: "NeoPixels and an IMU (C3)" },
    blurb: "Rook's last trick: a deck box full of light that knows which way up it is. Then the truth about the envelope.",
    recap: "Juno found a jammer on the Belfry chandelier's I²C bus and switched it off. The Hound called Flux, who had been shouting through it, put his finger to his lips and let them.",
    blocks: [
      { k: "scene", title: "The deck box", text: `Rook wanted a deck box.

"Last trick," he said. "Swear to God. After this I'll retire and grow tomatoes." He put it on the lab table: a wooden box the size of a deck of cards, with a lid that slid. "When I open it, it lights up inside. When I tip it to pour the cards out, the light pours with them, like water. When I turn it face down, it goes dark." He grinned. "The audience'll think there's a candle in there. There's a candle in there that knows which way is down."

"Thirty LEDs in a strip," said Juno, turning the box over. "Addressable, so each one can be its own colour. And an accelerometer to feel the tilt."

"And a battery that doesn't set my hand on fire."

"That too."

He was being very charming. He'd been very charming for three weeks, since Belfry, since Relay came back to herself and played everyone her forty-minute playlist of the city waking up. Rook had danced with Mother Lune at the Belfry while Juno worked. Rook had bought Piotr a kite. Rook had been, Juno thought, watching him over the box, like someone tidying a house before they leave it.` },
      { k: "concept", title: "Pixels that know where they are", html: `<p><b>Addressable LEDs</b> (NeoPixels, WS2812) are chained on one data wire. Each takes its own colour, red, green and blue from 0 to 255. Each can draw up to <b>60 mA</b> at full white, so a long strip needs real power planning.</p><p>An <b>accelerometer</b> (inside an IMU) measures acceleration, including gravity. Lying still, it feels 1 g straight down. Tip it, and gravity splits between its axes: <b>angle = atan(x ÷ z)</b>.</p><p class="hint">How would you know the battery can cope? Add up the worst frame, in mA, before you pick the battery.</p>` },
      { k: "maths", title: "The pour", lead: "Budget the light, then find which way is down.", gens: ["pixelBudget", "tilt"] },
      { k: "lesson", track: "code", id: "c3-2", title: "Code the chips · C3 · NeoPixels", lead: "Colour on every LED, from one data pin. The code track builds a strip in Wokwi." },
      { k: "lesson", track: "code", id: "c3-5", title: "Code the chips · C3 · A motion sensor", lead: "The accelerometer that tells the box which way is down." },
      { k: "scene", title: "The envelope", text: `He told them on the night the box was finished. He poured a deck of cards out of it onto the lab table in a little waterfall of gold light, and everyone clapped, and then he put the box down and didn't pick it up.

"I've been meeting someone," he said. "From the Division. Since before Lantern Night."

Nobody said anything. {{rook_told=1 ? Orrin, by the wall, didn't move at all, and Juno understood that he'd been waiting for this for two months. | rook_told=2 ? Juno met his eyes across the table. He'd told her: someone I owe. | Juno felt the note in her pocket, the one she'd carried for two months: Not for Orrin. Not yet. Trust me.}}

"My sister's in Quiet Zone 3," said Rook. "Nell. She's twenty. She's a Spark, and she's not a quiet one, and she's been in the Zone since she was fourteen. The courier found me last summer. She said Nell was going on a list for a collar. Unless I gave them something." He turned a card over and over in his fingers. "So I gave them something. Things that weren't true. Wrong nights, wrong routes, wrong safe houses. For months. They never noticed." He stopped. "Then they noticed. In November they wanted something real, or Nell got the collar that week. So I gave them one true thing."

"What?"

"That Ward 4 had Strays nursing in it." Rook's voice was perfectly flat. "That's why Brownout went to the hospital. That's why it was a trap. {{ch12=hospital ? That's why Dax is wearing a collar. | That's why Mrs Okonjo is dead.}}" He put the card down. "Nell's still not wearing one. That's what I bought."` },
      { k: "choice", key: "c19rook", title: "Rook",
        lead: "Rook sold the Division one true thing to keep his sister out of a collar, and it cost {{ch12=hospital ? Kestrel his freedom | Grace Okonjo her life}}. The Lanterns have to decide what he is to them now, and Orrin is looking at Juno.",
        options: [
          { label: "Forgive him", sub: "He stays. He makes it right.", set: { rook: "forgive" },
            then: `"Stay," said Juno. Her voice didn't sound like hers. "Stay and make it right. Help us get them back. Kestrel, Nell, Mags, all of them. Then we'll see."

Rook looked at her for a long time. Then he picked up the deck box, and slid the lid open, and the light came up inside it like a held breath let go.

"I'll make it right," he said. "Whatever it costs. I swear."

Orrin said nothing at all. But he didn't send him away.` },
          { label: "Send him away", sub: "The Lanterns can't carry a leak.", set: { rook: "exile" },
            then: `"Go," said Juno. "I'm sorry. Go."

Rook nodded, as if he'd known, as if he'd been waiting for that word since Lantern Night. He picked up his coat. At the top of the ramp he stopped and looked back, and for half a second he was the young man on the upturned crate at the Undermarket with a jack of hearts in his fingers.

"Keep the box," he said. "It's a good trick. Somebody should do it."

He was gone by morning. Relay listened for him for a week, on every channel, and never heard his name.` }
        ] }
    ],
    notebook: (p, f) => `<p>NeoPixels: up to 60 mA each at full white. Budget the worst frame.</p><p>Accelerometer: gravity tells you which way is down. angle = atan(x ÷ z).</p><p>Rook's sister Nell is in Quiet Zone 3. He gave the Division one true thing: Ward 4. ${f.rook === "forgive" ? "I told him to stay and make it right." : "I sent him away. He left the deck box."}</p>`,
    shard: { n: 19, title: "Memory shard #19", text: "// what does a safety system owe\n// the people who break it to save someone?\n// I never found the line.\n// I don't think there is one. - W" },
    transmission: (f) => f.rook === "exile" ? ["null", "A card sharp has left the gasworks, I hear. Lonely out here, isn't it, Mr Calloway? You know where to find us."] : ["null", "A card sharp has stopped answering his messages. That's a shame. His sister will be so disappointed."],
    real: { what: "a NeoPixel strip that tilts with an accelerometer", mate: "rook", note: "{{rook=exile ? (A playing card through the lab door, no note. The jack of hearts.) | Did the box at the Hollow on Friday. Nobody breathed. - R}}" }
  });

  CH.push({ n: 20, title: "Sentinel", shape: "gauntlet", time: "a weekend",
    teaches: { circuit: "A whole sensor node: screen, sensors, power", maths: "SPI frame timing; putting the numbers together", code: "SPI screens and libraries (C3)" },
    blurb: "The Static listens through sentinels: towers on every district's rooftops. The Lanterns are going to steal one. Sergeant Brandt is guarding it.",
    recap: "{{rook=forgive ? Rook confessed that he sold the Division one true thing to keep his sister out of a collar, and Juno told him to stay and make it right. | Rook confessed that he sold the Division one true thing to keep his sister out of a collar, and the Lanterns sent him away.}}",
    blocks: [
      { k: "scene", title: "The sentinel on Harrow Hill", text: `The Static listened through sentinels.

Juno had seen them all her life without knowing what they were: grey steel masts on the rooftops of every district, three metres tall, with a white dome at the top and a little screen at the base that showed the time and a Directorate crest. Everyone thought they were weather stations. Inside each dome, Atlas said, was a field sensor sensitive enough to hear a Spark through a brick wall, and a chip that sent everything it heard to the Static.

"If we had one," said Atlas, "on a bench, working, we could learn how it hears. And how it can be made deaf."

The one on Harrow Hill stood on the roof of a disused school, and it was guarded, because the Division knew someone was hunting sentinels: three had been smashed in October by people with hammers. Two Wardens. A van. And, said Relay, one sergeant from District Seven who'd asked for the posting.

"Brandt," said Juno.

"She's been asking for postings near anything you might touch," said Relay. "For a month. The Division keeps saying no. This time they said yes."

{{joined ? "Then we take her too," said Orrin. "If she's been following you for two months, she knows more about you than we'd like. I'd rather she told it to us." | "Then we take her too," said Orrin. "You're not a Lantern, engineer, so this is your choice whether you come. But she's been following you for two months. I'd rather she told it to us."}}` },
      { k: "concept", title: "A fast screen on four wires", html: `<p><b>SPI</b> is faster than I²C: separate wires for data out (MOSI), clock (SCK) and chip select (CS), plus data in (MISO) if the chip talks back. It's what colour screens use, because a screen has a lot to say.</p><p>A frame is <b>width × height × bits per pixel</b>. At a given clock speed, <b>time = bits ÷ clock rate</b>.</p><p class="hint">How would you know a screen is fast enough? Work out one frame's time, and compare it with how often you need to redraw.</p>` },
      { k: "maths", title: "The sentinel's screen", lead: "The sentinel's base screen tells you how much it can say, and how fast.", gens: ["spiTime", "spiTime"] },
      { k: "lesson", track: "code", id: "c3-6", title: "Code the chips · C3 · SPI: a fast colour screen", lead: "The sentinel's screen is an SPI display. The code track drives one in Wokwi." },
      { k: "scene", title: "Harrow Hill", text: `They went up at two in the morning: Orrin, Anvil, Vesper, Juno{{rook=forgive ? , and Rook, who said he was owed a night's honest work | }}.

Vesper went first, through the shadow of the school's chimney, and the two Wardens on the roof went quietly to sleep against the parapet with a little help. Anvil lifted the sentinel's base plate like a manhole cover. Juno went in with a screwdriver and a torch in her teeth.

The sentinel was beautiful inside. Clean, compact, well made: the dome's field coil, the amplifier, a chip on a board with STATIC PROGRAMME · REV 6 etched into it, the screen's SPI ribbon, a battery for when the power was cut. Juno had it out of its frame in eleven minutes, and she was wrapping it in a blanket when a voice behind her on the roof said, quite calmly: "Don't move, please."

Sergeant Ilse Brandt stood at the top of the fire escape with a torch in one hand and a Warden's stun baton in the other. She was older than Juno had imagined, fifty perhaps, grey hair in a short plait, a lined, tired, intelligent face.

She looked at Juno for a long moment, and Juno saw her recognise something.

"You're very young," said Brandt.

Then Anvil took the baton out of her hand, gently, the way you'd take scissors from a child, and the sergeant didn't fight. She looked at Orrin's visor, and at Vesper stepping out of a shadow that hadn't been there, and at the sentinel in its blanket, and she sighed.

"I asked for this posting," she said, "because I wanted to meet you. I didn't plan the next part."` },
      { k: "scene", title: "Brandt", text: `They took her back to the Works with a bag over her head, which Orrin apologised for, and sat her in the lab on a crate, and took the bag off.

She looked around at the lab for a long time: the sentinel on the bench, the shelves of salvage, Atlas in the corner with his glasses on the end of his nose, Piotr peering round the door. Her eyes stopped on the status bands on the children's wrists.

"You made those," she said to Juno. "The homemade Tags. I've seen two hundred of them. Do you know there are people in the Zones now who'll only talk to someone wearing one?" She almost smiled. "The Division hates them. They can't read them. That's the whole point, isn't it."

"Why were you following me?"

Brandt was quiet. "Because you coax," she said at last. "Every Spark I've ever chased breaks things. You fix them. You rebuilt four hundred trams on the east side. You put the lights back in a children's ward. The Division told me you were a terrorist. I've been a Warden for nineteen years, and I have never seen a terrorist rewire a hospital's oxygen first." She looked at her hands. "{{heat>=3 ? I took the old woman. Achterberg. That's on me. I'm sorry. I asked where they put her. They won't tell me. | I've been trying to work out for two months which side I'm on. I hoped if I met you I'd find out.}}"

"And?"

"And now I'm sitting on a crate in a gasworks with a bag on my lap," said Brandt. "Ask me again tomorrow."

Later, Orrin stood with Juno at the top of the ramp. "We can't keep her forever," he said. "And we can't let her go knowing what she knows: this place, these faces. {{joined ? You brought her in. What do we do? | You're not one of us, engineer, but she came for you. What do we do?}}"` },
      { k: "choice", key: "c20brandt", title: "Brandt",
        lead: "Sergeant Brandt knows the Works, the faces and the way in. She's also the only person inside the Division who has ever asked where Mags went. Free her, or hold her.",
        options: [
          { label: "Let her go", sub: "Blindfolded, at the river, with a radio channel only Relay listens to.", set: { brandt: "free" },
            then: `They let her go at the river terminus at dawn, blindfolded, with a little radio in her coat pocket that Juno had built from the parts of the sentinel's battery charger. It listened on one channel only, one that nobody else in the city used.

"If you ever find out which side you're on," Juno said, "you know where to call."

Brandt took the blindfold off when she heard the punt's motor going away across the river. She stood on the bank for a long time with the radio in her hand. Then she put it in her inside pocket, next to her Warden's badge, and walked back toward the city.` },
          { label: "Hold her", sub: "Here, under guard, until it's over.", set: { brandt: "held" },
            then: `They put her in the old pump room under the second gasholder, with a bed and a lamp and books from Atlas's shelf, and a guard on the door. Anvil took the first watch. Piotr brought her soup, unasked, and she thanked him, and asked him what his band meant, and he showed her: green, happy to chat.

"I'm not going anywhere," Brandt told Juno, the next day, very calmly. "Yet." She turned a page of the book. It was a book of poems Atlas had lent her. "But you should know: I'm good at my job."` }
        ] },
      { k: "scene", title: "Rev 6", text: `They opened the sentinel the next day on the lab bench, with the sergeant {{brandt=free ? gone back to the city | in the pump room}} and the whole of the Lanterns crowded in the doorway to watch.

STATIC PROGRAMME · REV 6. The coil, the amplifier, the chip. And on the chip's firmware, when Juno pulled it, a header comment that she read twice and then read out loud.

// rev 6 :: maintained by LATCH (autonomous).
// no human edits since rev 5.

"Latch is writing its own code," said Atlas, very quietly. "Nobody's been in charge of it for a year."

"Then who's Null?" said Anvil.

Nobody answered. On the shelf, {{ohmi=wipe ? Ohm | OHMI}}'s lamp flickered, twice, then a pause, then twice again.` }
    ],
    notebook: (p, f) => `<p>SPI: MOSI, SCK, CS (and MISO). Frame time = width × height × bits ÷ clock.</p><p>Sentinel rev 6: <b>maintained by LATCH (autonomous). No human edits since rev 5.</b> Latch is writing itself.</p><p>Brandt: nineteen years a Warden. "You coax." ${f.brandt === "free" ? "We let her go with a radio on one channel." : "She's in the pump room with Atlas's poems. She says she's good at her job."}</p>`,
    shard: { n: 20, title: "Memory shard #20", text: "// if LATCH ever starts writing itself:\n// it will keep what it was given.\n// and the first thing it was given\n// was my heartbeat. - W" },
    transmission: ["latch", "// harrow hill. sentinel missing.\n// they'll read rev 6. they'll see my name in it.\n// good.\n// i'd like someone to read something i wrote.\n// L."],
    real: { what: "an SPI colour screen showing a sensor reading", mate: "atlas", note: "Rev 6, on our bench, working, deaf. The first time I've slept well since August. - A.K." }
  });

  const JOBS = {
    17: [["animatronic-tail", "Spectra", "Ears and a tail that move with how someone feels. For the children who can't say it."],
         ["servo-helmet", "{{ch12=hospital ? Orrin | Anvil}}", "A helmet with a faceplate that opens and closes on its own. For the next time we go somewhere we can't be seen."],
         ["flight-goggles", "{{ch12=hospital ? Spectra | Kestrel}}", "{{ch12=hospital ? Goggles for when Dax comes home. He'll want to see again. | Goggles with a display, for night flying.}}"]],
    18: [["gothic-chandelier", "Mother Lune", "A chandelier of my own. Flame candles. Nobody else's chips in it."],
         ["batwing-cape", "Mother Lune", "My dancers want capes like bat wings, veined with light."],
         ["crow-skull", "Mother Lune", "A crow skull above the bar, whose eyes follow the room. Nobody will misbehave."],
         ["mourning-locket", "A Belfry regular", "A locket that beats like a heart. My wife's. I'd like to feel it again."]],
    19: [["paw-pads", "Felix", "Shoes that light up when you step. Like Rook's box but for feet."],
         ["muzzle-lights", "A fox-suit nurse", "Lights in my fox muzzle that move when I talk, so the children can see me smile."],
         ["emote-glove", "Lark", "A glove that shows a face when I can't talk."],
         ["tail-step-counter", "Piotr", "A tail that counts how many steps I've walked. I want to walk to the moon."]],
    20: [["radar-screen", "Atlas", "A radar screen. I want to see what's moving on the roof before Vesper does."],
         ["vision-pi", "Relay", "A camera that knows a Warden's van from a tram. For the radio desk."],
         ["engineer-visor", "Juno (to herself)", "A visor that shows me the fields. Like what I feel, but measured."]]
  };

  N.add(CH, JOBS);
})();
