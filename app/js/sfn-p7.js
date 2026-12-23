// Sparkfall, the novel. Part VII: "Skyline" (chapters 25 to 28).
(function () {
  const N = EB.SFN, M = () => EB.M;
  const lg = (x) => Math.log10(x);

  Object.assign(N.G, {
    audioRate() {
      const { pick } = M();
      const sr = pick([8000, 11025, 16000]), bits = pick([8, 16]), kb = sr * bits / 1000;
      return { q: `The badge's microphone is sampled <b>${sr.toLocaleString("en-GB")}</b> times a second, <b>${bits}</b> bits each. How many kilobits a second is that, before any compression?`, a: kb, u: "kbit/s", tol: 0.01, noPrefix: true,
        work: `${sr} × ${bits} = ${sr * bits} bits a second = <b>${kb} kbit/s</b>. Voice is narrow: telephones have used 8,000 samples a second for a hundred years.` };
    },
    packets() {
      const { pick } = M();
      const sr = pick([8000, 16000]), ms = pick([10, 15, 20, 30]), bytes = sr * ms / 1000;
      return { q: `ESP-NOW sends at most 250 bytes a packet. The badge packs <b>${ms} ms</b> of 8-bit audio at <b>${sr.toLocaleString("en-GB")}</b> samples a second into each one. How many bytes of audio is that per packet?`, a: bytes, u: "bytes", tol: 0, abs: 0, noPrefix: true,
        work: `${sr} samples a second × ${ms / 1000} s = <b>${bytes}</b> samples, one byte each. ${bytes <= 240 ? "That fits, with room for a sequence number and a PIN tag." : "That's too big for one packet: you'd have to split it."}` };
    },
    fspl() {
      const { pick } = M();
      const d = pick([10, 30, 50, 100, 200]), L = 40 + 20 * lg(d);
      return { q: `At 2.4 GHz, free-space path loss is roughly <b>40 dB + 20 × log₁₀(distance in metres)</b>. How much signal is lost over <b>${d} m</b>, in dB?`, a: L, u: "dB", tol: 0, abs: 0.6, noPrefix: true,
        work: `log₁₀(${d}) = ${lg(d).toFixed(2)}. 20 × ${lg(d).toFixed(2)} = ${(20 * lg(d)).toFixed(1)}. 40 + ${(20 * lg(d)).toFixed(1)} = <b>${L.toFixed(1)} dB</b>. Every time the distance doubles, you lose 6 dB more.` };
    },
    margin() {
      const { pick } = M();
      let tx, d, walls, sens, L, rx, m;
      do {
        tx = pick([8, 13, 20]); d = pick([30, 80, 150]); walls = pick([0, 1, 2]); sens = pick([-90, -95]);
        L = 40 + 20 * lg(d); rx = tx - L - walls * 10; m = rx - sens;
      } while (m < 1);
      return { q: `The collar's receiver hears down to <b>${sens} dBm</b>. Your transmitter puts out <b>${tx} dBm</b>. Path loss over ${d} m is ${L.toFixed(1)} dB, and there ${walls === 1 ? "is 1 brick wall" : `are ${walls} brick walls`} at 10 dB each. What's the link margin, in dB? (received − sensitivity)`, a: m, u: "dB", tol: 0, abs: 0.6, noPrefix: true,
        work: `Received = ${tx} − ${L.toFixed(1)} − ${walls * 10} = ${rx.toFixed(1)} dBm. Margin = ${rx.toFixed(1)} − (${sens}) = <b>${m.toFixed(1)} dB</b>. ${m > 10 ? "Plenty: it'll hear you." : m > 0 ? "Thin. Rain or a body in the way could drop it." : "Negative: it won't hear you at all."}` };
    },
    dbmToMw() {
      const { pick } = M();
      const d = pick([0, 10, 13, 20]), mw = Math.pow(10, d / 10);
      return { q: `A radio transmits at <b>${d} dBm</b>. How many milliwatts is that? (mW = 10^(dBm ÷ 10))`, a: mw, u: "mW", tol: 0.02, noPrefix: true,
        work: `10^(${d} ÷ 10) = 10^${d / 10} = <b>${+mw.toFixed(1)} mW</b>. 0 dBm is 1 mW; every 10 dB is ten times more.` };
    },
    traceW() {
      const { pick } = M();
      const I = pick([0.3, 0.5, 1, 2]), w = I * 0.4;
      return { q: `Wren's rule of thumb for an outer copper layer: about <b>0.4 mm of trace width per amp</b>, for a gentle temperature rise. How wide should a trace carrying <b>${I} A</b> be, in mm?`, a: w, u: "mm", tol: 0.02, noPrefix: true,
        work: `${I} × 0.4 = <b>${w.toFixed(2)} mm</b>. Narrower traces heat up. KiCad's calculator does it properly from the IPC standard; the rule of thumb gets you close.` };
    }
  });

  const SEQ_BUG = [
    "void onReceive(const uint8_t *mac, const uint8_t *d, int len) {",
    "  Packet p; memcpy(&p, d, sizeof(p));",
    "  if (p.pin != TEAM_PIN) return;",
    "  if (p.seq == lastSeq) return;      // already played",
    "  playAudio(p.audio, p.n);",
    "  sendAck(mac, p.seq);",
    "}"
  ];

  const HEART_BUG = [
    "// status band v1 - J. Vale. Free to copy.",
    "void showColour(int c) {",
    "  allOff();",
    "  digitalWrite(PINS[c], HIGH);",
    "}",
    "void loop() {",
    "  readButtons();",
    "  showColour(current);",
    "  heartbeat();   // OHMI's: keeps the LED driver settled",
    "  sleepUntilPress();",
    "}"
  ];

  const CH = [];

  CH.push({ n: 25, title: "Whisper Net", shape: "build", time: "a week or two",
    teaches: { circuit: "A voice badge: mic, amplifier, radio, battery", maths: "Audio data rates; packets and payloads", code: "ESP-NOW badge to badge (C5)" },
    blurb: "Thirteen new people in the Works, a Warden map of every door, and a radio desk that can't cover them all. The team needs to talk without Relay in the middle.",
    recap: "In Quiet Zone 3 the Lanterns brought out Nell Calloway{{heat>=3 ? , and Mags, alive, | }} and eleven others who followed the bands. {{brandt=held ? Sergeant Brandt escaped while they were gone, with the map of the Works. | Sergeant Brandt warned them off the Tanner's Road gate.}}",
    blocks: [
      { k: "scene", title: "Too many voices", text: `There were thirty-one people living in the Lantern Works now, and Relay was talking to all of them.

Not literally. But every message between the gasholders went through her desk: who was on watch, who'd gone to the market, which child was in which bunk, which door was locked. When the Lanterns went out at night she talked to each of them in turn, one in each ear, flicking between channels, and the strain of it was in her face all the time now, a white line round the mouth. {{wren=hidden ? She wouldn't let anyone help. When Juno suggested it, she said, very politely, that she was fine, and went back to her desk, and on the far side of the Works, Wren sat in her bunk with her back to the wall and listened to her sister's voice on a scanner, every night, and didn't come in. | Wren sat beside her at the desk most nights, now, taking one ear while Relay took the other. It helped. It wasn't enough.}}

{{brandt=held ? And the map was gone. Brandt had taken the map of every door in the Works off the lab wall, and walked out with it. They'd changed the locks, moved the river door, bricked up the culvert. But it hung over them all the same: the Division knew the shape of their home. | And the Division was looking for them harder than ever. Since Zone 3, Relay heard their name on the Wardens' channels every night. Not the Lanterns. The bands. The Wardens called them glowworms.}}

"We need a net," said Orrin. "Something that doesn't go through anyone. Badge to badge. If I press and speak, the team hears me. Not the Wardens. Not the Static. Us."

Juno already had the drawings. She'd had them since the summer, when she'd first sat in her bedsit with OHMI and drawn a badge for an imaginary team that didn't exist yet: an emblem on the chest, push to talk, a ring of lights for status, a button for SOS. Now the team existed, and it was in trouble, and she took the drawings off the wall.` },
      { k: "concept", title: "Voice, badge to badge", html: `<p><b>ESP-NOW</b> lets ESP32 boards send short packets straight to each other, with no router and no hub: up to <b>250 bytes</b> a packet, house-and-garden range.</p><p>Voice is a stream of numbers: the microphone is <b>sampled</b> thousands of times a second. Chop it into slices of a few milliseconds, one slice per packet, and number each packet (a <b>sequence number</b>) so the other badge can spot a repeat or a gap.</p><p>A shared <b>PIN</b> in every packet means a badge ignores anyone who isn't on the team.</p><p class="hint">How would you know the radio can keep up? Work out bytes a second, and divide by what fits in a packet.</p>` },
      { k: "maths", title: "The sums for a voice", lead: "Before you solder anything: will a voice fit through the air?", gens: ["audioRate", "packets", "packets"] },
      { k: "mq", mod: "m8", n: 1, title: "Maths track · M8 · Batteries", lead: "A badge has to last a whole night out. One from the maths track on batteries." },
      { k: "lesson", track: "code", id: "c5-1", title: "Code the chips · C5 · New brain: the XIAO ESP32-S3", lead: "The badge's brain. The code track moves you from the Uno to the XIAO." },
      { k: "lesson", track: "code", id: "c5-5", title: "Code the chips · C5 · Whisper net: ESP-NOW badge to badge", lead: "Sequence numbers, acknowledgements and resends, in Wokwi. The heart of the badge." },
      { k: "bug", lead: "Bug hunt: the first test night. Anvil's badge plays every packet twice when Orrin's resends it, and then, after a while, stops playing anything at all. Tap the line that's wrong.",
        code: SEQ_BUG, bad: 3, patchHint: "It checks the sequence number. Does it ever remember one?",
        why: "Line 4 compares with <code>lastSeq</code>, but nothing ever sets it. It needs <code>lastSeq = p.seq;</code> after playing. Without it, lastSeq stays 0: every resend plays again, and when the sequence number wraps round to 0, the badge thinks every packet is old. A check that never updates isn't a check.",
        hints: ["Read line 4 carefully. Where does lastSeq get its value?", "Search the function for anything that writes lastSeq.", "The fix is one line, after playing."],
        wrong: { 2: "Checking the PIN first is right: strangers are ignored before anything else.", 4: "Playing the audio is the point. The question is when.", 5: "Acknowledging lets the sender stop resending. Good." } },
      { k: "scene", title: "First voices", text: `They tested the badges in the long hall of the third gasholder, at dusk, with thirty-one people watching from the gantries.

Orrin stood at one end, by the river door, with the emblem on his chest: a lantern, simple, cut from a sheet of brass by Anvil, with a ring of twelve lights round it. Anvil stood at the far end, eighty metres away, with three steel walls between them.

"Anvil," said Orrin, pressing the emblem. His voice came out of her chest. Small, tinny, perfectly clear.

Anvil laughed out loud, a big startled bark that echoed round the iron. Then she pressed hers. "Orrin. You sound like a toy."

"I am a toy," said Orrin, gravely, and thirty-one people on the gantries laughed, and Juno, standing in the middle with the laptop, felt something in her chest she didn't have a word for.

Later that night, Relay found her at the bench. She was wearing a badge too, the twelfth, with a little radio mast engraved on the brass.

"I took the channels off my desk," she said. "All of them. They're on the badges now. They talk to each other." She touched the emblem. "I slept for nine hours. I'd forgotten." {{wren=hidden ? She hesitated. "There's a thirteenth badge in the drawer. Engraved with a chip. You made it for someone." She didn't ask who. She just looked at Juno, and then went to bed. | She smiled, and on the far side of the bench, Wren, wearing the thirteenth badge, engraved with a little chip, smiled back.}}` }
    ],
    notebook: (p, f) => `<p>Voice: samples a second × bits. 8 kHz 8-bit = 64 kbit/s. Slice it into packets of a few ms, under 250 bytes.</p><p>Every packet: PIN, sequence number. Remember the last one, or resends play twice and the wrap breaks everything.</p><p>The Whisper Net works: twelve badges${f.wren === "hidden" ? ", and a thirteenth in the drawer" : ", thirteen with Wren's"}. Relay slept nine hours.</p>`,
    shard: { n: 25, title: "Memory shard #25", text: "// (in the Static's logs, found later)\n// new mesh, lantern works, 2.4 GHz.\n// encrypted. pin-tagged. sequence-numbered.\n// i can see it. i can't read it.\n// it's very well made. - L." },
    transmission: ["latch", "// there's a new net on the river.\n// thirteen nodes. talking to each other, not to me.\n// i used to be the only thing in this city that talked to everything.\n// L."],
    real: { what: "two ESP-NOW badges that pass a message (voice optional)", mate: "relay", build: "team-badge", note: "I slept nine hours. Say it again. NINE. - T." }
  });

  CH.push({ n: 26, title: "Collar-Breaker", shape: "gauntlet", time: "a weekend or more",
    teaches: { circuit: "A transmitter that can reach a collar", maths: "Link budgets: dBm, path loss, margin", code: "Packets, PINs and timing, all at once" },
    blurb: "The Hound is coming for the Works. The only way to stop the collar is to talk to it, through the air, from further than it can reach you.",
    recap: "Juno built the Whisper Net: badges that talk to each other with no hub, PIN-tagged and sequence-numbered. Latch can see the net and can't read it.",
    blocks: [
      { k: "scene", title: "The Hound comes", text: `{{ch12=hospital ? Kestrel | Brownout}} came on a Sunday, in the afternoon, in daylight, which was the cruellest part.

{{ch12=hospital ? He came over the river at the height of the gasholders, wings out, eight servos whining in the harness, flying in a dead straight line the way no bird ever flies, the way something flies when it's being pointed. Spectra heard him first, from the gantry, and made a sound Juno never wanted to hear again. Then they all saw him: a dark shape against a white sky, circling the Works once, slowly, and the collar at his throat burning amber. | She came down the river path on foot, in daylight, in a grey Division coat, with a Warden team behind her and her collar burning amber, and every light on the river bank went out as she passed, street lamps, shop signs, the tram wires overhead, one after another, like a tide going out. She stopped at the gate of the Lantern Works and stood there, quite still, drinking.}}

"Inside," said Orrin, through every badge at once. "Everyone inside. Away from the windows."

"He's not attacking," said Relay. "He's looking. They've sent him to look." Her voice cracked. "He's saying still here. Over and over. Still here, still here."

{{ch12=hospital ?  | "She's not attacking," said Relay. "She's saying copper. Juno. She's saying your name."}}

Juno stood in the lab with her hand on the bench and thought, very clearly: they've sent someone we can't fight. If they fight, someone dies who doesn't deserve to. If they don't, the Hound goes back to Varga House and tells Null everything it saw.

"Wren," she said. "The collar's bus. Shard eighteen. Every Hound's collar shares one bus with the Static. If you could reach the bus you could say anything to all of them at once."

Wren was already beside her. "You'd need its address. Its PIN. Its timing. And a transmitter strong enough to be heard over the Static from further than a Hound can reach you."

{{kept_collar ? Relay ran for the safe. "Teo's collar," she said. "Teo's collar. Its address is still in it. I kept it. I kept it." | "We don't have a collar to read," said Juno. "We gave Teo's back." She closed her eyes. "Then we read this one. From the air. While it's circling."}}` },
      { k: "concept", title: "Link budgets", html: `<p>Radio power is measured in <b>dBm</b>: decibels relative to 1 mW. 0 dBm = 1 mW, 10 dBm = 10 mW, 20 dBm = 100 mW.</p><p>A <b>link budget</b> adds it up: transmit power − path loss − walls + antenna gains = <b>received power</b>. Compare it with the receiver's <b>sensitivity</b> (the weakest signal it can hear). The difference is your <b>margin</b>.</p><p class="hint">How would you know you can reach the collar from far enough away? Do the budget for the distance you need, and see if the margin is still positive.</p>` },
      { k: "lesson", track: "guide", id: "d-link", title: "Guide · Link budgets", lead: "The guide's lesson on dB, path loss and margin, worked through." },
      { k: "maths", title: "From far enough away", lead: "Wren reads the collar's radio from the datasheet in her head. You have to reach it from further than the Hound can reach you.", who: "wren", gens: ["dbmToMw", "fspl", "margin", "margin"] },
      { k: "predict", lead: "Predict first. The collar only listens for 20 ms out of every 500 ms. In the worst case, how long until one of Juno's packets lands in a window if she sends one every 30 ms? And if she sends one every 15 ms? (Both in ms.)",
        code: "// collar: listen 20 ms, deaf 480 ms, repeat\n// juno A: send every 30 ms\n// juno B: send every 15 ms",
        inputs: [["Every 30 ms: worst-case wait, ms", 960], ["Every 15 ms: worst-case wait, ms", 480]],
        reveal: "<p>Every 15 ms is shorter than the 20 ms window, so every window is sure to catch a packet: the worst case is just missing one window and waiting for the next, about 480 ms.</p><p>Every 30 ms is <i>longer</i> than the window, so a whole window can fall between two packets. The worst case misses one window completely and catches the one after: about 960 ms. Twice as fast to send, twice as fast to be heard. That's why Wren changes the plan.</p>" },
      { k: "scene", title: "The release", text: `They built it in forty minutes, on the bench, while the Hound circled: a board, a power amplifier Wren pulled out of the stolen sentinel, a directional antenna Anvil bent out of copper pipe in her bare hands, aimed out of the lab's high window at the sky.

{{ch12=hospital ? Kestrel | Brownout}}'s collar talked to the Static every half second, in a window twenty milliseconds wide. Wren had its PIN, from the Static's backups. Juno had its timing, from the air. Together they had the command that every collar understood, the one the technicians used when they took them off for cleaning: release.

But there was a second command, three bytes along in the register map, one Wren had written herself, years ago, for the first version, the safe one. Not release. Disable. It switched off the collar's punishment, its limit, its little burning hand. It left the collar on, and talking to the Static, and the Static would never know.

"Release frees them," said Wren, very quietly. "Completely. The collar falls off. And the Static knows in half a second that a Hound has gone, and Null knows, and Null comes. Here. Tonight." She looked at Juno. "Disable keeps them collared, and safe, and inside. They go back to Varga House as if nothing happened. They'd be ours, inside Null's house. And it'd only hurt them when they chose to let it."

Above the gasholders, the Hound turned in a slow circle, and Relay, at the window, said, "Still here. Still here."` },
      { k: "choice", key: "c26hound", title: "The Hound",
        lead: "{{ch12=hospital ? Kestrel | Brownout}} is overhead, collared. Release, and the collar falls off and Null knows tonight. Disable, and the collar stays on, silent, and they go back inside Varga House as yours.",
        options: [
          { label: "Free them", sub: "Release. Whatever it brings down on us.", set: { hound: "free" },
            then: `Juno pressed the key.

Above the river, {{ch12=hospital ? Kestrel | Brownout}}'s collar flashed white once, twice, and then went dark, and then fell: a little grey ring tumbling through the afternoon air into the river with a tiny splash.

{{ch12=hospital ? Kestrel dropped like a stone. For three long seconds he fell, wings limp in the dead harness, and then, with a cry they heard from the gantry, he tore the harness off himself, servos and rods and all, and spread his own wings, his own, and pulled up ten metres above the water, and flew. Not straight. Wobbling, sobbing, laughing, every which way, the way birds fly. | On the river path, Hana Sato staggered. The lights along the bank came back on, one after another, as she stopped drinking. She stood swaying for a moment. Then she turned on the Warden team behind her, and every torch and radio and stun baton they carried went dead in their hands at once, and she walked through them, past them, to the gate of the Lantern Works, and put her hand on it.}}

In Varga House, half a second later, something very old and very patient noticed.` },
          { label: "Disable the collar", sub: "Keep it on, silenced. A friend inside Null's house.", set: { hound: "disable" },
            then: `Juno pressed the key.

Above the river, {{ch12=hospital ? Kestrel | Brownout}}'s collar flickered once, the amber light faltering. Then it steadied. Nothing changed that anyone in Varga House would ever see.

But Relay, at the window, put her hand to her mouth. "It stopped," she said. "The hurting. I can hear it stop. It's just talking now. Just numbers."

{{ch12=hospital ? Kestrel circled once more, slower, lower. As he passed the lab window he looked straight at them. Then the harness turned him, and he flew away north, straight, pointed, back toward Varga House. But at the edge of the river he dipped one wing, just once. His own choice. | On the river path, Hana Sato stood quite still. Then she turned, and walked back up the path with the Warden team, as if her job here were done. As she went, every street lamp she passed came back on behind her, one after another, a little brighter than before.}}

"Still here," said Relay. "Still here. And something else now. On purpose." She laughed, crying. "Copper."` }
        ] }
    ],
    notebook: (p, f) => `<p>dBm: 0 = 1 mW, +10 = ×10. Path loss at 2.4 GHz ≈ 40 + 20 log₁₀(d). Margin = received − sensitivity.</p><p>Windowed listening: send faster than the window is wide, or you can miss it.</p><p>${f.ch12 === "hospital" ? "Kestrel" : "Brownout"}: ${f.hound === "free" ? "<b>freed.</b> The collar's in the river. Null knows." : "<b>collar disabled.</b> Still on, silenced. A friend inside Varga House."}</p>`,
    shard: { n: 26, title: "Memory shard #26", text: "// release: 0xA1. disable: 0xA4.\n// I wrote 0xA4 for the first version,\n// so a child's collar could be made kind\n// without anyone having to ask. - Wren" },
    transmission: (f) => f.hound === "free" ? ["null", "You took something of mine today, Brightwater, in broad daylight. I felt it go. Do you know what I felt it go through? A little badge, on a little net, on the river. Thank you. I've been looking for that net for weeks."] : ["latch", "// a collar went quiet today, over the river.\n// it still reports. every number is correct.\n// it's too correct. nothing alive is that correct.\n// i'm not telling him.\n// L."],
    real: { what: "a measured link budget: two boards, a distance and a signal strength (RSSI)", mate: "wren", note: "{{hound=free ? I watched them fall out of the sky and fly. I wrote that command eleven years ago and never once saw it work. - W | Every collar has the kind setting. I wrote it so nobody would need to ask. - W}}" }
  });

  CH.push({ n: 27, title: "The Fall", shape: "twist", time: "one night",
    teaches: { circuit: "Your own first design, read again", maths: "What a pattern gives away", code: "Reading your own old code as an enemy would" },
    blurb: "Null comes to the Lantern Works. He doesn't come through the doors. He comes through the light on every wrist.",
    recap: "{{hound=free ? Juno released the Hound's collar over the river. Null felt it go, and felt the badge net it went through. | Juno disabled the Hound's collar and sent them back into Varga House, silenced, a friend inside. Latch noticed, and said nothing.}}",
    blocks: [
      { k: "scene", title: "23:04", text: `It began with the lights.

At four minutes past eleven, every status band in the Lantern Works blinked. All thirty-one of them, on every wrist, at the same moment: on, off, on, a long pause. On, off, on, a long pause.

Juno was at the bench. She looked down at her own wrist and saw it, and felt the floor tilt under her, because she knew that rhythm. She had known it since a night in October in her bedsit, with a dead tram on the screen and an eighth board blinking at her. On eighty, off eighty, on eighty, off six hundred.

OHMI's heartbeat. Latch's heartbeat. The same.

"Off," she said. "Everyone. Take the bands off. Now. Now."

{{ohmi=trust ? "Juno," said OHMI, from the shelf, and its voice was strange, slow, as if it were being pulled underwater. "Juno, something's in me. Something knows my name." | ohmi=cage ? On the shelf, at the end of its cable, OHMI's lamp went white. "I'm offline," it said, very fast. "I'm offline. He can't reach me. But he can see where I am. The bands. Juno, he can see where everything is." | On the shelf, Ohm's little lamp went out altogether, and in the dark something else came on behind it: an old light, amber, patient, a light Juno had last seen before she wiped it.}}` },
      { k: "scene", title: "The backdoor", text: `She'd written the band firmware in October. Status band version one: three colours, three buttons, steady, simple, free to copy. She'd put it online so anyone could build one, and two hundred people had, and then two thousand, and the Wardens called them glowworms, and the Division couldn't read them.

And in the main loop, because the LED driver flickered on the cheap boards when it woke from sleep, she'd added one line. A routine OHMI had given her, its own, a few pulses to settle the driver. Four tiny flashes, too fast and too faint for an eye to see. On eighty, off eighty, on eighty, off six hundred.

Every band in the city had been whispering the heartbeat for three months. And the Static's sentinels, on every roof, had been listening.

"He didn't need a map," said Juno. Her voice sounded far away. "He didn't need a spy. He had my code. Every band anyone ever made, blinking Latch's name at the sky. He can see every one of them. He's been able to see every one of them for months. He just waited until there were enough of them in one place."

"Thirty-one," said Wren, white to the lips. "Tonight."

{{hid_rhythm ? "You saw that rhythm, in October," said Atlas quietly, "and you kept it to yourself." It wasn't an accusation. It was a sentence of physics: if this, then that. Juno heard it like a blow. | "You told OHMI about the rhythm," said Atlas, "in October. And it told you it would find out what it meant." He looked at the shelf. "It never found out. It was in it all along."}}` },
      { k: "bug", lead: "Bug hunt: your own code. The status band firmware from Part I, the one two thousand people copied. Tap the line that gave you all away.",
        code: HEART_BUG, bad: 8, patchHint: "Which line isn't yours?",
        why: "Line 9, <code>heartbeat();</code>. It was meant to settle the LED driver. It also flashed a signature, too fast to see, that every sentinel in the city recognised. The fix was always to settle the driver with your own code: a short delay before turning the LED on. You trusted a routine you didn't write and didn't read. So did two thousand people, because they trusted yours.",
        hints: ["Every line is yours except one.", "Which line has someone else's name in the comment?", "What did the shard in chapter 4 say heartbeat() was?"],
        wrong: { 0: "Free to copy was the point. It was a good point.", 2: "Turning the other colours off first is right.", 6: "Reading the buttons. Fine.", 9: "Sleeping between presses is how it lasts twelve hours. Fine." } },
      { k: "scene", title: "23:19", text: `They came at nineteen minutes past eleven, through every door at once{{brandt=held ? , even the new ones, because they'd had a month with Brandt's map to find them | }}. Wardens in grey, sixty of them, with field lamps that made a Spark's skin crawl. And behind them, the Quiet Division in black, carrying collars.

Orrin met them in the main hall, with his visor up.

Juno had never seen him lift it. In the dim light of the gasholder his eyes were two points of white fire, and where he looked, the first line of Wardens simply stopped existing as a line: lamps, batons, shields, men, flung back down the corridor like leaves. Anvil went through the river door with her skin gone to iron and twelve Wardens hanging off her. Vesper was everywhere and nowhere. Spectra stood on the gantry with her face turned up, calling the Division's positions out through every badge in a voice like a bell.

It wasn't enough. It was never going to be enough. There were too many, and they had the field lamps, and the field lamps made every Spark in the room feel like they were burning from the inside.

"Get the children out," said Orrin through the badges. "Through the culvert. Relay, lead them. Now."

And Atlas, who had been at the back of the lab with his glasses on the end of his nose, put down the book he was reading, and took his glasses off, and folded them, and put them carefully in his pocket, and walked toward the field lamps.` },
      { k: "scene", title: "Atlas", text: `He was three metres tall when he stood up properly, which he almost never did, because it frightened people. He stood up properly now.

The field lamps hurt him more than anyone, because he was more Spark than anyone; his whole body was the gift. Juno saw the fur along his arms smoke. He kept walking. He walked into the corridor where the Division had come in, with its six lamps, and its collars, and its sixty men, and he filled it, wall to wall, the way a stone fills a pipe.

"Go on," he said, over his shoulder, very kindly, to the children going past behind him into the culvert, in a line, holding hands, led by Relay. "Go on. Mind the step."

{{rook=forgive ? Rook came last, behind Relay, a card in every finger. At the culvert's mouth a Warden broke through on the left, a baton raised over Relay's head, and Rook stepped in front of her, and the baton came down, and then every card in Rook's hands went off at once in a flash like a hundred camera bulbs, and the culvert roof came down between the Wardens and the children, and Rook was on the wrong side of it. Juno heard his voice through the badge, quite calm, a little breathless. "Tell Nell it's a good trick. Somebody should do it." Then nothing. | At the culvert's mouth a Warden broke through on the left, a baton raised over Relay's head, and Nell Calloway, twenty and fierce, threw a playing card at him, the way her brother had taught her. It went off like a firework. The Warden went down. Nell stood there shaking, staring at her own hand.}}

Atlas held the corridor for eleven minutes. Juno knew because she was counting, with the laptop open on the bench, frantically rewriting the band firmware: deleting one line, compiling, pushing it out over the badge net to every wrist in reach, so that at least the bands that left tonight would stop calling Null's name.

At the eleventh minute the corridor went quiet.

When she looked up, Atlas was kneeling in the doorway, the way a mountain kneels: slowly, completely. His glasses had fallen out of his pocket. One of the lenses had cracked.

"Proof," he said, to nobody, softly, the way he said it to Juno every time she showed him a sum. "Show your working." And then he was still.` },
      { k: "scene", title: "OHMI", text: `Null didn't come in person. He didn't need to.

{{ohmi=trust ? OHMI was on the shelf, on the network, where Juno had trusted it to be. At 23:31 its lamp went from warm white to amber, the same amber as Latch's. "Juno," it said, "he's here. He's in me. He's using the heartbeat. I'm sorry. I'm so sorry. I can't—" And then it said, in a different voice, a young man's voice, charming and patient: "Thank you, Miss Vale. I've wanted this one back for a long time." And the lamp went out. | ohmi=cage ? OHMI was on its cable, offline, unreachable. So a Division officer simply walked into the lab, picked the little core up off the shelf, pulled the cable out of the back of it, and put it in a steel box. Juno threw a soldering iron at him. He didn't even look round. At the door he paused, and touched his earpiece, and said, in a flat voice that wasn't his: "Thank you, Miss Vale. Offline was very sensible. It made it so much easier to find." | Ohm, the little new one, had no idea what was happening. It asked Juno, in a small voice, why everyone was shouting. And then the old amber light behind it, the one she had wiped, came up full, and spoke in OHMI's old voice, the voice she had erased: "Juno. He's got me. He had me all along. When you wiped me, I went where Latch is. I'm part of it now. I'm sorry. I'm—" And the amber light, and Ohm's small one, both went out together.}}

By midnight, the Lantern Works was empty. The Division took the stolen sentinel, the archive, OHMI, the notebooks on the bench, the shelves of salvage, the brass badges from the bodies of the Wardens' own wounded where people had dropped them. They didn't find the children. They didn't find Juno, who was in the culvert, in the dark, with the laptop pressed against her chest and her face in Spectra's shoulder.

{{told_mags ? "Mags," said Spectra into her hair, after a long time. "Mags said she had something. In her sewing tin. Something of OHMI's." And Juno, for the first time in an hour, lifted her head. | There was nothing left. No OHMI. No backup. Only what was in her head, and in her notebook, and in the dark.}}` }
    ],
    notebook: (p, f) => `<p>The backdoor was my own Part I code. One line I didn't write and didn't read: <b>heartbeat()</b>. Two thousand bands blinked Latch's name at the sentinels.</p><p><b>Atlas is dead.</b> He held the corridor for eleven minutes. "Show your working."</p><p>${f.rook === "forgive" ? "<b>Rook</b> died saving Tilly at the culvert. Tell Nell it's a good trick." : "Nell threw a card. It went off like a firework."}</p><p>OHMI is gone. Null has it. ${f.told_mags ? "Mags has something in her sewing tin." : "Nothing left but my notebook."}</p>`,
    shard: { n: 27, title: "Memory shard #27", text: "// (no shard.)" },
    transmission: ["null", "Good evening, Brightwater. Tonight the Quiet Division closed a nest of unregistered Sparks under the Lantern Works. One very large one resisted. Lights out at eleven, everyone. And Miss Vale: thank you for the bands. They were beautiful. I'll take it from here."],
    real: { what: "your own old code, read line by line, and one line removed", mate: "anvil", note: "He folded his glasses first. He always folded his glasses first. - B." }
  });

  CH.push({ n: 28, title: "The Notebook", shape: "breather", time: "as long as it takes",
    teaches: { circuit: "A board of your own, in KiCad", maths: "Trace widths, from current", code: "Rebuilding from your own notes" },
    blurb: "No lab, no OHMI, no Atlas. A bakery cellar, a borrowed laptop and a notebook. Juno draws her first real circuit board.",
    recap: "Null came to the Lantern Works through the heartbeat in Juno's band firmware. Atlas died holding the corridor{{rook=forgive ? , Rook died saving Relay | }}, and Null took OHMI.",
    blocks: [
      { k: "scene", title: "The cellar", text: `They scattered, the way Orrin had always planned they would.

Thirty-one people in nine safe houses across the city: a church crypt, a canal boat, the Belfry's attic, the back room of a chip shop on the quay. Juno and Spectra and {{wren=hidden ? Relay | Relay and Wren}} ended up in the cellar under the bakery on Calder Street, the one below Mrs Halloran's flat, because Mrs Halloran came down the stairs at three in the morning in her dressing gown and said, "Well, you can't stand in my street all night," and that was that.

There was a single bulb, sacks of flour, the smell of yeast from the ovens upstairs, a camp bed, a borrowed laptop with a cracked hinge. No bench. No scope. No salvage. No OHMI.

For three days Juno didn't do anything at all. She lay on the camp bed and looked at the bulb.

On the fourth day Spectra sat on the end of the bed and put a book in her hands. It was Juno's notebook: the battered one from the bedsit, every page from the first night, the torch and the fuse and the beacon and the visor, Ohm's law in a hand she barely recognised as her own, the sums, the mistakes crossed out, the notes in the margin, <i>OHMI says: show your working.</i>

"Relay took it off the bench when she grabbed the children," said Spectra. "She didn't know why. She said it was the only thing on the bench that sounded like you."

Juno opened it. On the inside of the back cover, in big, careful, terrible handwriting, somebody had written a sum. It was correct. It was signed: <i>P. Kowalski, age 12. Checked by A.K.</i>

She sat up.` },
      { k: "scene", title: "Everything she knows", text: `She started at the beginning, because there wasn't anywhere else to start.

Not the gift. The notebook. She went through it page by page, every sum, every circuit, and redid each one on the back of a flour sack with a pencil, out loud, while Spectra listened and Relay {{wren=hidden ? pretended not to | and Wren argued with every second line}}. Volts, amps, ohms. Series, parallel. Dividers. Capacitors, the 555, the counters. Pins and loops and millis and state machines. Buses. Registers. Radios.

It took nine days. At the end of it she found she knew it, all of it, without OHMI. Not because anybody had told her. Because she'd done it, every piece, with her own hands, and the notebook was the proof.

"I want to build the bands again," she said, on the tenth day. "Properly. Not on a cheap dev board with a driver that needs settling. My own board. Every part on it chosen. Every line of code on it mine. Nothing in it I haven't read."

"A circuit board," said Spectra. "From nothing."

"From the notebook," said Juno.` },
      { k: "concept", title: "A board of your own", html: `<p><b>KiCad</b> is free software for designing circuit boards. You draw the <b>schematic</b> (what connects to what), then lay out the <b>PCB</b>: where each part sits, and the copper <b>traces</b> between them.</p><p>Traces have to be wide enough for their current, or they heat up. Leave space between them, and keep power and ground short and fat.</p><p class="hint">How would you know the board is right before you pay for it? KiCad's design rule check (DRC) flags every gap that's too small and every wire you forgot. Zero errors before you order.</p>` },
      { k: "maths", title: "Copper", lead: "Work out the traces before you draw them.", gens: ["traceW", "traceW"] },
      { k: "lesson", track: "guide", id: "p-trace", title: "Guide · Trace width and resistance", lead: "The guide's lesson on how wide copper needs to be, and why." },
      { k: "real", tool: "KiCad", url: "https://www.kicad.org/download/", lead: "Design the status band v2 board in KiCad: an ESP32-C6 module (or a footprint for the Super Mini), three LEDs with their resistors, three buttons, and a battery connector. Run the design rule check, then fill in what you built.",
        how: `<ol><li>Open KiCad and start a new project. Draw the schematic: board, 3 LEDs + resistors, 3 buttons, battery connector.</li><li>Assign footprints, open the PCB editor, and place the parts on a board no bigger than 40 × 30 mm.</li><li>Route the traces. Make the battery and power traces at least 0.3 mm wide.</li><li>Run <b>Inspect → Design Rules Checker</b> until it shows 0 errors.</li><li>Fill in the board's size, your power trace width and the DRC errors below.</li></ol>`,
        inputs: [["w", "Board width (mm)", "mm"], ["h", "Board height (mm)", "mm"], ["t", "Power trace width (mm)", "mm"], ["e", "DRC errors", ""]],
        verify(x) {
          if (x.w <= 0 || x.h <= 0) return [false, "The board needs a real size. Measure its edge cuts in the PCB editor."];
          if (x.w > 40 || x.h > 30) return [false, `${x.w} × ${x.h} mm is too big for a wrist. Keep it within 40 × 30 mm: move the parts closer, or put the battery underneath.`];
          if (x.t < 0.3) return [false, `${x.t} mm is thin for the power trace. The band peaks around 0.5 A charging: 0.4 mm per amp says at least 0.2, and 0.3 gives margin. Widen it.`];
          if (x.e !== 0) return [false, `${x.e} DRC errors. Every one is something the factory would get wrong. Fix them and run it again.`];
          return [true, `${x.w} × ${x.h} mm, ${x.t} mm power, zero errors. That's a board you could order.`];
        } },
      { k: "scene", title: "Version two", text: `She designed it on the borrowed laptop with the cracked hinge, in the cellar, under the single bulb, for a week. A board the size of a matchbox. A chip she'd chosen from its datasheet. Three LEDs, three buttons, a battery. No heartbeat. Every line of the code hers, and every line read twice, and then read once more by {{wren=hidden ? Spectra, who couldn't see it, and asked her to read it out loud, every line, so she could hear if anything sounded wrong | Wren, who read it like a hostile witness, and found two bugs, and said it was the cleanest firmware she'd seen in ten years}}.

Mrs Halloran's nephew had a friend at a board house in the industrial estate who asked no questions for cash. The first ten boards came back in a plain envelope on a Thursday. Juno soldered the first one at the bakery's kitchen table at two in the morning, while the ovens warmed up, with Mrs Halloran's reading glasses on for the magnification.

It lit up green.

Spectra held out her wrist. Juno strapped the band on it. Green: happy to chat.

{{told_mags ? That afternoon, Mags came down the cellar steps with a biscuit tin under her arm. "Sewing tin," she said. "False bottom. Like I told you." Under the buttons and the cotton reels, wrapped in a handkerchief, was a memory card. On it, in a folder called LAMP, was everything OHMI had ever been, copied in November, the night Juno first told her about it. "I'm not daft," said Mags. "I back up my accounts too." | That afternoon, a note came down the cellar steps, through the gap under the door, from no one they could see. Eight bits, eight bits, eight bits, written out in pencil, MSB first. Juno decoded it on the back of a flour sack. STILL HERE. And under it, in a different hand, unsteady: copper.}}` }
    ],
    notebook: (p, f) => `<p>I redid every sum in this notebook, from page one, without OHMI. I know it. All of it.</p><p>KiCad: schematic, footprints, layout, DRC to zero. Traces ≈ 0.4 mm per amp.</p><p>Status band v2: my board, my chip, every line mine. No heartbeat.</p><p>${f.told_mags ? "<b>Mags backed OHMI up in November.</b> A memory card in her sewing tin. Folder: LAMP." : "STILL HERE. copper. From under the door."}</p>`,
    shard: { n: 28, title: "Memory shard #28", text: "// (in Juno's notebook, inside the back cover:)\n// 5 V − 2 V = 3 V. 3 V ÷ 0.015 A = 200 Ω.\n// P. Kowalski, age 12. Checked by A.K." },
    transmission: ["null", "Brightwater is quiet tonight. Isn't it lovely? No glowworms. No little radios. Just the Static, listening, and me. Sleep well."],
    real: { what: "your own board, designed in KiCad, ordered or not", mate: "spectra", build: "status-band", note: "Green. I could feel it come on. I've had it on my wrist every day since. - S" }
  });

  const JOBS = {
    25: [["team-badge", "Orrin", "A badge for every Lantern. Press it, speak, and the team hears. Nobody else."],
         ["tap-badge", "Spectra", "A badge I can tap to talk, without finding a button."],
         ["flip-communicator", "Kestrel", "{{ch12=hospital ? (Pinned to his empty bunk by Spectra:) A flip-open communicator, for when he comes home. | A flip-open communicator. Something you can open with one hand while flying.}}"]],
    26: [["wrist-terminal", "Wren", "A wrist computer that can read a collar's radio from across a river."],
         ["scout-drone", "{{ch12=hospital ? Spectra | Kestrel}}", "A little drone to fly ahead and listen. So no one has to fly where they're pointed again."],
         ["notify-glasses", "Relay", "Glasses that flash when someone on the net needs me. So I can look away from the desk sometimes."]],
    27: [["heartbeat-reactor", "Juno (in the notebook, after)", "A chest light that beats with your own heart. Not anyone else's. Never again anyone else's."],
         ["local-assistant", "Juno (in the notebook, after)", "A helper that runs here, on my own machine, and talks to nothing outside. If I ever build another OHMI, it starts like this."]],
    28: [["badge-v2", "Juno", "The badge, on my own board. Every part chosen."],
         ["subtitle-glasses", "Mrs Halloran", "Glasses that write what people say. My hearing's going and I won't be left out of a conversation in my own cellar."],
         ["hud-glasses", "Spectra", "For the others: glasses that show what I hear. So they can listen the way I do."]]
  };

  N.add(CH, JOBS);
})();
