// Sparkfall, the novel. Part VI: "The Archive" (chapters 21 to 24).
(function () {
  const N = EB.SFN, M = () => EB.M;
  const hx = (v) => "0x" + v.toString(16).toUpperCase().padStart(2, "0");
  const bin = (v, w = 8) => v.toString(2).padStart(w, "0");

  Object.assign(N.G, {
    bcdRead() {
      const { pick } = M();
      const [what, d] = pick([["minutes", pick([17, 23, 38, 45, 59])], ["seconds", pick([7, 19, 32, 46, 58])], ["hours", pick([3, 11, 19, 22])], ["date", pick([9, 14, 21, 30])]]);
      const raw = parseInt(String(d), 16);
      return { q: `The locket's clock chip stores <b>${what}</b> in BCD. The register reads <b>${hx(raw)}</b>, which a careless program would print as ${raw}. What's the real value?`, a: d, u: "", tol: 0, abs: 0, noPrefix: true,
        work: `BCD keeps one decimal digit in each half of the byte. ${hx(raw)}: the top four bits are ${d >= 10 ? Math.floor(d / 10) : 0}, the bottom four are ${d % 10}. So it's <b>${d}</b>. Read as plain binary it would be ${raw}, which is the bug.` };
    },
    bcdWrite() {
      const { pick } = M();
      const d = pick([12, 25, 31, 47, 50, 59]), raw = parseInt(String(d), 16);
      return { q: `To set the clock to <b>${d}</b> minutes you write a BCD byte. What is that byte as a plain number (decimal)?`, a: raw, u: "", tol: 0, abs: 0, noPrefix: true,
        work: `In BCD, ${d} is the digits ${Math.floor(d / 10)} and ${d % 10} side by side: 0x${d}. 0x${d} = ${Math.floor(d / 10)} × 16 + ${d % 10} = <b>${raw}</b>. In code: (tens << 4) | units.` };
    },
    shiftOut8() {
      const { pick } = M();
      const v = pick([0x81, 0xA5, 0x3C, 0x0F, 0xC3, 0x18, 0x5A, 0xF0]);
      const q = pick([0, 3, 7]);
      const bit = (v >> q) & 1;
      return { q: `Eight bits go into the shift register, first bit first, until it holds <b>${bin(v)}</b> (Q7 on the left, Q0 on the right). Is output <b>Q${q}</b> on (1) or off (0)?`, a: bit, u: "", tol: 0, abs: 0, noPrefix: true, zeroOk: true,
        work: `Count from the right: Q0 is the last digit. Q${q} is digit ${q} from the right of ${bin(v)}, which is <b>${bit}</b>.` };
    },
    setBit() {
      const { pick } = M();
      const reg = pick([0x00, 0x04, 0x21, 0x80, 0x0A]), b = pick([0, 1, 3, 5, 6]);
      const r = reg | (1 << b);
      return { q: `A control register holds <b>${bin(reg)}</b> (${reg}). Your driver does <code>reg |= (1 &lt;&lt; ${b});</code>. What does the register hold now, in decimal?`, a: r, u: "", tol: 0, abs: 0, noPrefix: true,
        work: `1 &lt;&lt; ${b} is ${bin(1 << b)} (${1 << b}). OR sets that bit and leaves the others alone: ${bin(reg)} | ${bin(1 << b)} = ${bin(r)} = <b>${r}</b>.` };
    },
    clearBit() {
      const { pick } = M();
      const reg = pick([0xFF, 0x3C, 0xA5, 0x0F, 0xE7]);
      const set = [0, 1, 2, 3, 4, 5, 6, 7].filter((k) => (reg >> k) & 1);
      const b = pick(set), r = reg & ~(1 << b) & 0xFF;
      return { q: `The register holds <b>${bin(reg)}</b> (${reg}). Your driver clears one bit with <code>reg &amp;= ~(1 &lt;&lt; ${b});</code>. What does it hold now, in decimal?`, a: r, u: "", tol: 0, abs: 0, noPrefix: true, zeroOk: true,
        work: `~(1 &lt;&lt; ${b}) is every bit on except bit ${b}: ${bin(~(1 << b) & 0xFF)}. AND keeps everything else: ${bin(reg)} &amp; ${bin(~(1 << b) & 0xFF)} = ${bin(r)} = <b>${r}</b>.` };
    },
    counter4() {
      const { pick } = M();
      const start = pick([3, 9, 12, 14]), n = pick([5, 7, 11, 20]), r = (start + n) % 16;
      return { q: `The gate's patrol counter is 4 bits wide: it counts 0 to 15, then rolls over to 0. It reads <b>${start}</b>. After <b>${n}</b> more pulses, what does it read?`, a: r, u: "", tol: 0, abs: 0, noPrefix: true, zeroOk: true,
        work: `${start} + ${n} = ${start + n}. Four bits can only hold 0 to 15, so it wraps every 16: ${start + n} mod 16 = <b>${r}</b>.` };
    },
    binAdd() {
      const { pick } = M();
      const a = pick([5, 6, 9, 11, 13]), b = pick([3, 7, 10, 12]);
      return { q: `Add the two 4-bit codes <b>${bin(a, 4)}</b> and <b>${bin(b, 4)}</b>. What's the total, in decimal? (Keep the carry.)`, a: a + b, u: "", tol: 0, abs: 0, noPrefix: true,
        work: `${bin(a, 4)} is ${a}, ${bin(b, 4)} is ${b}. ${a} + ${b} = <b>${a + b}</b> = ${bin(a + b, 5)}${a + b > 15 ? ": five bits, so a 4-bit adder sets its carry out" : ""}.` };
    }
  });

  const BCD_BUG = [
    "byte raw = readReg(0x01);       // minutes, in BCD",
    "byte tens = raw >> 4;",
    "byte units = raw & 0x0F;",
    "int minutes = raw;",
    "Serial.print(hours);",
    "Serial.print(\":\");",
    "Serial.println(minutes);"
  ];

  const STARTER22 = [
    "// The dead drop: a 74HC595 shift register drives 8 LEDs.",
    "// Each letter of the word shows on the LEDs as its 8-bit code.",
    "const int DATA = 2, CLOCK = 3, LATCH = 4;",
    "const char WORD[] = \"LANTERN\";",
    "",
    "void show(byte b) {",
    "  digitalWrite(LATCH, LOW);",
    "  // TODO 1: send b to the register, most significant bit first.",
    "  digitalWrite(LATCH, HIGH);   // copy the shifted bits to the outputs",
    "}",
    "",
    "void printBits(byte b) {",
    "  Serial.print(\"SHOW \");",
    "  // TODO 2: print all 8 bits, bit 7 first, as 0s and 1s.",
    "  //         Hint: bitRead(b, i) for i from 7 down to 0.",
    "  Serial.println();",
    "}",
    "",
    "void setup() {",
    "  Serial.begin(9600);",
    "  pinMode(DATA, OUTPUT); pinMode(CLOCK, OUTPUT); pinMode(LATCH, OUTPUT);",
    "  for (int i = 0; WORD[i]; i++) {",
    "    show(WORD[i]);",
    "    printBits(WORD[i]);",
    "    delay(800);",
    "  }",
    "}",
    "",
    "void loop() {}"
  ].join("\n");
  const SOLVED22 = STARTER22
    .replace("  // TODO 1: send b to the register, most significant bit first.", "  shiftOut(DATA, CLOCK, MSBFIRST, b);")
    .replace("  // TODO 2: print all 8 bits, bit 7 first, as 0s and 1s.\n  //         Hint: bitRead(b, i) for i from 7 down to 0.", "  for (int i = 7; i >= 0; i--) Serial.print(bitRead(b, i));");

  function checkDrop(text) {
    const L = N.lines(text).map((l) => l.match(/^show\s*([01]+)\s*$/)).filter(Boolean);
    if (!L.length) return [false, "I can't find any SHOW lines. Run the sketch and copy the whole Serial Monitor."];
    const short = L.find((m) => m[1].length !== 8);
    if (short) return [false, `"${short[1]}" has ${short[1].length} digits. Every letter needs all 8 bits, leading zeros too: that's why TODO 2 counts from 7 down to 0 instead of printing the number.`];
    const word = L.map((m) => String.fromCharCode(parseInt(m[1], 2))).join("");
    if (word.includes("LANTERN")) return [true, `${L.length} letters, read back from the bits: <b>${word}</b>. Same order on the wire as on the page.`];
    const rev = L.map((m) => String.fromCharCode(parseInt(m[1].split("").reverse().join(""), 2))).join("");
    if (rev.includes("LANTERN")) return [false, "Every byte is backwards: bit 0 printed first. The forged drop made exactly this mistake. Count i from 7 down to 0."];
    return [false, `Those bits spell "${word.replace(/[^\x20-\x7e]/g, "?")}", not LANTERN. Check TODO 2 prints bitRead(b, i), one bit per step, without spaces.`];
  }

  const MASK_BUG = [
    "// driver for the Archive's door controller",
    "const byte CTRL = 0x0E;",
    "const byte UNLOCK = 2;   // bit 2 opens the door",
    "",
    "void unlock() {",
    "  byte r = readReg(CTRL);",
    "  r = (1 << UNLOCK);",
    "  writeReg(CTRL, r);",
    "}"
  ];

  const CH = [];

  CH.push({ n: 21, title: "The Stopped Clock", shape: "investigation", time: "a weekend",
    teaches: { circuit: "A real-time clock chip", maths: "BCD: decimal digits in a byte", code: "Registers, datasheets and BCD (C4)" },
    blurb: "A widow brings a locket that stopped at 03:17. Her husband kept the Directorate's archive. He left something in the clock.",
    recap: "The Lanterns stole a sentinel from Harrow Hill and found its firmware maintained by Latch, alone, with no human edits for a year. {{brandt=free ? They let Sergeant Brandt go with a radio on one channel. | Sergeant Brandt is held in the pump room under the second gasholder.}}",
    blocks: [
      { k: "scene", when: "brandt=free", title: "Brandt", text: `Sergeant Ilse Brandt went back to work on the Monday as if nothing had happened, because nothing had: officially she had been knocked down on a school roof, and had woken up alone by the river with a headache, and the sentinel was gone. The Division gave her two days' leave and a form to fill in. She filled it in. She was good at forms.

On the Wednesday she asked for the archive.

The Directorate kept its archive in the basement of Varga House: three floors down, under the white rooms where they fitted the collars, behind a steel door with a keypad and a camera. Every Warden had the right to request a file. Nobody ever did. Brandt requested eleven, one at a time, over three days, so nobody would notice the pattern: the original Static contract, the Quiet Division's charter, the collar trials of the year before last, and, last, the personnel file of the man who had kept the archive for twenty-two years.

His name was Peter Halloran. He had died in March, of a heart attack, at his desk. The file said so in one line.

The file didn't say that his desk had been cleared within the hour. It didn't say that his widow had been refused his belongings, or that the archive had been re-indexed the next week by a contractor nobody could name. Brandt knew those things because she was a good detective, and because she had asked the man who cleaned the basement, and the man who cleaned the basement had been waiting eight months for someone to ask.

That night, in her flat, she took the little radio out of her inside pocket and held it in her hand for a long time. Then she pressed the button.

"Halloran," she said. "Peter. The archivist. Find his widow."` },
      { k: "scene", when: "brandt=held", title: "The pump room", text: `In the pump room under the second gasholder, Sergeant Ilse Brandt was reading poems.

She'd read all of Atlas's books by now, and asked for more, and Atlas, who could not help himself, had brought her more: history, physics, a fat green volume of Victorian ghost stories. Every evening Piotr brought soup and sat on the end of her bed and asked her about being a Warden, and she told him the truth, carefully, in words a twelve-year-old could carry.

"Did you ever catch anyone?" he asked.

"Hundreds."

"Were they bad?"

Brandt looked at the steel wall for a while. "One or two," she said. "The rest were just people who were frightened, and so was I."

On the fourth evening she asked to see Juno. Anvil stood at the door with her arms folded while they talked.

"There was a man called Halloran," Brandt said. "Peter. He kept the Directorate's archive for twenty-two years. He died at his desk in March, and his desk was cleared within the hour. His widow lives on Calder Street, in the flats over the bakery. If anyone in this city knows where the Static came from, it's him. I was going to visit her the week you took me." She looked at Juno steadily. "I'm telling you because I can't go. Use it or don't."

Anvil said, after, on the stairs: "It's a trap."

"Maybe," said Juno. "Or maybe she's still trying to find out which side she's on."` },
      { k: "scene", title: "Calder Street", text: `Mrs Eileen Halloran was seventy, small, sharp, and furious, and she had been furious for eight months with nobody to be furious at.

She sat across her kitchen table from Juno and Relay, who'd come because Relay could hear if anything in the flat was listening, and nothing was. On the table between them was a silver locket on a chain, oval, Victorian, with jet set in the lid and a tiny round window in the back. Behind the window, a clock face. Its hands stood at seventeen minutes past three.

"He gave it me on our fortieth," said Mrs Halloran. "He made the inside himself. He was always making things. The old works were gone, so he put in a little chip and a battery, and it kept perfect time for six years." She touched it. "It stopped the night he died. Not at the time he died. He died at four in the afternoon. It stopped at seventeen minutes past three in the morning, the night before. That's when he came home from work, that last night. He sat at this table with it open in front of him and a little screwdriver, and I asked him what he was doing, and he said, 'Leaving a note, love.' And then he kissed me and went to bed." She pushed the locket across the table. "I want to know what the note said."

Juno opened the locket. Inside the lid, behind a photograph of a young man in a cricket jumper, was a board the size of a fingernail: a clock chip, a button cell, eight tiny pads.

"A real-time clock," she said. "It counts seconds, minutes, hours, days, all by itself, in little memory boxes called registers. It doesn't need a computer. It just needs the battery." She turned it toward the light. "And it's got spare memory. A few bytes, for an alarm, that nobody ever uses."

{{ohmi=cage ? On the bench at the Works, OHMI, on its cable, said: "The DS-series clock chips store their time in BCD. If he wanted to hide something, he'd hide it where nobody looks: the alarm registers. Read all of them." | ohmi=wipe ? Ohm, through Juno's earpiece, said in its new, careful voice: "I've read your notes about clocks. You wrote that they store numbers strangely. Is this one of the strange ones?" | OHMI, through Juno's earpiece, said: "BCD. They all store the time in BCD. Read every register, the alarm ones too. If he wanted to hide something, that's where."}}` },
      { k: "concept", title: "Binary-coded decimal", html: `<p>A clock chip keeps time in <b>BCD</b>: each decimal digit gets its own four bits. 45 minutes is stored as <b>0x45</b> (the 4 in the top half, the 5 in the bottom half), not as 45 in plain binary.</p><p>To read it: <b>tens = raw &gt;&gt; 4</b>, <b>units = raw &amp; 0x0F</b>, value = tens × 10 + units. To write it: <b>(tens &lt;&lt; 4) | units</b>.</p><p class="hint">How would you know? The datasheet's register map says so, in a table nobody reads. Read it.</p>` },
      { k: "lesson", track: "code", id: "c4-2", title: "Code the chips · C4 · Read a datasheet: who are you?", lead: "Mr Halloran's chip, like every chip, starts with its datasheet. The code track teaches you to read one." },
      { k: "maths", title: "The locket's registers", lead: "Read what the clock chip is really holding.", gens: ["bcdRead", "bcdRead", "bcdWrite"] },
      { k: "lesson", track: "code", id: "c4-4", title: "Code the chips · C4 · BCD and a real-time clock", lead: "Read and set a real clock chip in Wokwi, and make the BCD mistake on purpose to see it." },
      { k: "scene", title: "The note", text: `They read the locket at the Works, on Atlas's bench, with a clip on the eight pads and a board between it and the laptop.

The time registers said 03:17:42 on the ninth of March. The battery was fine. The clock wasn't broken. It had been stopped: one bit, the clock-halt bit, set by hand.

The alarm registers held four bytes. Juno read them out: 0x51, 0x30, 0x27, 0x14.

"Fifty-one, thirty, twenty-seven, fourteen," said Relay. "Is that a time?"

"It's not a valid one," said Juno. "Fifty-one hours?" She looked at the bytes again. "But if you read them as plain numbers, the way a careless program would, they're 81, 48, 39, 20." She stopped. "No. That's the trap. He knew how they're stored. He'd use BCD properly." She wrote them down as he'd have meant them. 51, 30, 27, 14.

Atlas leaned over her shoulder, his glasses on the end of his nose. "Fifty-one degrees, thirty minutes north," he said softly. "Zero degrees, twenty-seven minutes, fourteen... no. Not seconds. That's too precise for a street. Fourteen is a box number. The left-luggage lockers at Saint Aldric's station are numbered by row and box." He smiled, a slow tired smile. "He was a careful man. He wrote down where it was, in the one place in his life nobody would ever think to look: the inside of his wife's present."

{{told_mags ? "Mags would have liked him," said Relay quietly, and nobody answered, because nobody knew where Mags was. | "I'd have liked him," said Relay.}}` },
      { k: "bug", lead: "Bug hunt: the program Juno almost used, which prints the locket's minutes wrong. The time it prints is nonsense. Tap the line that throws the BCD away.",
        code: BCD_BUG, bad: 3, patchHint: "tens and units are worked out, then...",
        why: "Line 4 sets <code>minutes = raw</code>, so 0x30 prints as 48 instead of 30. The tens and units on lines 2 and 3 are right, and then nothing uses them. It should be <code>int minutes = tens * 10 + units;</code>. The worst bugs leave the right answer lying on the floor next to them.",
        hints: ["Lines 2 and 3 do something useful. Does anything use what they made?", "What number does 0x30 become if you don't split it?", "Which line should have used tens and units?"],
        wrong: { 0: "Reading register 0x01 is right: that's minutes on this chip.", 1: "Shifting right by 4 gives the tens digit. Correct.", 2: "Masking with 0x0F keeps the units digit. Correct." } },
      { k: "scene", title: "Locker 14", text: `Locker 14, row 30, at Saint Aldric's station, held a canvas bag. In the bag was a hard drive the size of a paperback, and a letter in a neat, careful, old man's hand.

<i>To whoever reads my wife's locket: thank you, and I'm sorry you had to.</i>

<i>This is a copy of the Static's design archive, from the first version to the fifth. I have kept it for twenty-two years and nobody has ever asked to see it, and in February a contractor came to "re-index" it, and I watched him delete things. So I copied it.</i>

<i>The first version was written by a young woman called Wren Osei. It was not a weapon. It was built to find children whose Sparks were burning them out in the blackouts, so that doctors could reach them in time. It saved, by my count, three hundred and eleven lives in its first winter.</i>

<i>The fifth version hunts them. The man who changed it calls himself Null. I have met him twice. I do not believe he is entirely a man any more.</i>

<i>I think they will kill me for this. I'm leaving it anyway. Tell Eileen I left a note.</i>

Juno read it twice, standing in the echoing hall of the station with Relay beside her. Then she looked at Relay, and saw Relay's face, and understood something she should have understood weeks ago.

"Osei," said Juno.

"It's a common name," said Relay. Her voice was very small. "It's a very common name."` }
    ],
    notebook: (p, f) => `<p>BCD: one decimal digit per four bits. tens = raw &gt;&gt; 4, units = raw &amp; 0x0F.</p><p>The locket stopped at 03:17 on purpose. The alarm registers held 51, 30, 27, 14: row 30, box 14, Saint Aldric's.</p><p>Mr Halloran's letter: <b>Wren Osei</b> wrote the first Static to <i>save</i> children. 311 lives. Null turned it into a hunter.</p><p>${f.brandt === "free" ? "Brandt sent us. On the one channel." : "Brandt told us, from the pump room."}</p>`,
    shard: { n: 21, title: "Memory shard #21", text: "// v1 found a girl in a stairwell\n// in Kettle Lane with a temperature of 42.\n// the ambulance got there in nine minutes.\n// that was what it was for. - W" },
    transmission: ["latch", "// archive, sublevel 3: copy detected, 09 mar.\n// source: halloran, p. (deceased).\n// i reported it at the time.\n// null said: it doesn't matter, nobody reads.\n// somebody read.\n// L."],
    real: { what: "a real-time clock read and set, with BCD done right", mate: "atlas", note: "Mrs Halloran's locket runs again. She came to the Works and sat with us all evening. She was very rude about my tea. - A.K." }
  });

  CH.push({ n: 22, title: "Dead Drops", shape: "build", time: "a week",
    teaches: { circuit: "Shift registers: 8 outputs from 3 pins", maths: "Bits in order; which output is which", code: "shiftOut, bit order and bitRead (C4)" },
    blurb: "The archive names one more person: a contact who still leaves dead drops. Juno has to build a drop of her own, and spot the one that's forged.",
    recap: "Mr Halloran's locket led to a copy of the Static's archive, and a letter: Wren Osei wrote the first Static, to save children. Relay's surname is Osei.",
    blocks: [
      { k: "scene", title: "Relay", text: `Relay didn't speak for two days.

She did her job. She sat at her desk with her headphones on and listened to the city, and called out Warden movements, and tracked the trams, and on the second night guided Vesper through a sweep in Kettle Lane without a single wrong word. But she didn't speak otherwise, and she didn't eat much, and at night Spectra, who slept in the next bunk, heard her crying.

On the third day she came and sat on the end of Juno's workbench, where Juno was reading the archive.

"She was my sister," Relay said. "Is. Is my sister. Wren. She's nine years older than me. When I was little she used to build me things: a radio that only played one station, a night light that came on when I cried. She went to work for the Directorate when I was eight, and she was so proud. She said she was building something that would save people like me." She pulled her knees up. "When I was eleven she stopped coming home. They told my mum she'd died in an accident at work. There was a funeral. There was a box." She looked at the archive on the screen, at the name on every one of the first version's files. "Is she in it? Anywhere? After?"

Juno scrolled. Version two, version three: still Wren. Version four: a second name appearing, initials only. N. Version five: N, alone, and a line in the change log that read, <i>W. Osei removed from project. Access revoked.</i> And then nothing. No death. No funeral. Just revoked.

"She didn't die at work," said Juno. "Or if she did, nobody wrote it down here."

"Then where is she?"

Juno thought about the notes. The scrap of paper in a sealed box that said <i>Not for Orrin</i> in a hand that wasn't Rook's. The memory shards, every one signed W. The help that came when she was stuck, signed <i>Patch</i>.

"I don't know," she said, which was true, almost.` },
      { k: "scene", title: "The drop list", text: `At the back of the archive, in a folder called PERSONAL that Mr Halloran had clearly not meant anyone to find, there was a list of six places in the city and a note: <i>W's drops. Check Thursdays.</i>

A dead drop is a hiding place where one person leaves something and another collects it, and the two never meet. Mr Halloran's six were ordinary: a loose brick at the back of the Belfry, a book in the window of a second-hand shop on Fen Row, a sign over a chip shop on the quay with a row of eight little lights that spelled the specials in a code only a regular would know.

Juno and Vesper checked them on the Thursday. Five were empty. The sixth, the chip-shop sign, was lit.

Eight tiny lights, flicking through a pattern, a letter at a time, under the hand-painted words COD · HADDOCK · PLAICE. On, off, off, on, on, off, off, off. Then the next letter. Juno watched it twice through and wrote it down: eight bits, eight bits, eight bits.

"It's a shift register," she said. "Eight lights, three wires. You clock the bits in one by one, then latch them all onto the lights at once. Someone's driving it from inside." She read the bytes back. "It says... it doesn't say anything. It's garbage."

Vesper, standing in the shadow of the bus shelter where nobody could see her, tilted her head.

"Read it backwards," she said. It was the first time Juno had heard her voice in a week. "Each one. Right to left."

Juno did. The garbage became a sentence. <i>MEET FEN ROW SAT 2AM.</i>

"Someone sent it the wrong way round," said Juno slowly. "Least significant bit first. And they didn't notice, because whoever wrote it was copying a format they'd only seen from outside." She looked at Vesper. "Mr Halloran said W's drops. W would know the format. W would never make that mistake."

"So it's not from W," said Vesper.

"So it's from someone who wants us to think it is."` },
      { k: "concept", title: "Eight outputs from three pins", html: `<p>A <b>74HC595 shift register</b> takes bits one at a time on a <b>data</b> pin, one per pulse on the <b>clock</b> pin. After eight, a pulse on the <b>latch</b> pin copies them all to its eight outputs at once.</p><p><b>Bit order</b> matters. <code>shiftOut(DATA, CLOCK, MSBFIRST, b)</code> sends bit 7 first. LSBFIRST sends bit 0 first, and every byte comes out mirrored.</p><p class="hint">How would you know which order a sign uses? Send it a byte you know, like 0b10000000, and see which light comes on.</p>` },
      { k: "maths", title: "Which light?", lead: "Know which output is which before you wire a single LED.", gens: ["shiftOut8", "shiftOut8", "shiftOut8"] },
      { k: "lesson", track: "code", id: "c4-5", title: "Code the chips · C4 · Shift registers: 8 outputs from 3 pins", lead: "The chip-shop sign is a 74HC595. The code track wires one in Wokwi." },
      { k: "wokwi", lead: "Build your own drop: the 595 sign, sending LANTERN a letter at a time, the right way round. Finish the two TODOs and paste what the Serial Monitor prints.",
        url: "https://wokwi.com/projects/new/arduino-uno", starter: STARTER22, solved: SOLVED22, placeholder: "SHOW 01001100\nSHOW 01000001\n…",
        how: `<ol><li>Open Wokwi and paste the sketch.</li><li>Add a <b>74HC595</b>: DS to pin 2, SHCP to pin 3, STCP to pin 4, MR to 5V, OE to GND, VCC to 5V, GND to GND.</li><li>Add 8 LEDs (with 220 Ω resistors) on Q0 to Q7, Q7 on the left.</li><li>Finish the TODOs. Run it, watch the letters go by, and paste the Serial Monitor below.</li></ol>`,
        hints: ["TODO 1 is one line: shiftOut(DATA, CLOCK, MSBFIRST, b);", "TODO 2: a for loop from i = 7 down to 0, printing bitRead(b, i) each time.", "If your bits come out backwards, your loop counts up instead of down."],
        worked: "<p>For a word sent with bit 0 first, it would be <code>shiftOut(DATA, CLOCK, LSBFIRST, b);</code> and the print loop <code>for (int i = 0; i &lt; 8; i++)</code>. That's the forgery. Yours sends bit 7 first, and prints 7 down to 0.</p>",
        check: checkDrop },
      { k: "scene", title: "Fen Row, 2 a.m.", text: `They didn't go to Fen Row at two in the morning on the Saturday. Vesper went at midnight, alone, and stood in a shadow on the roof across the street for two hours.

At a quarter to two, three unmarked vans parked at the end of Fen Row with their lights off. Wardens got out, a dozen of them, and spread out into doorways, and waited.

At half past two, they got back into the vans and drove away. One of them, as he went, looked up at the roofs, straight at the shadow where Vesper was standing, for a long time. Then he shrugged and got in.

"A trap," Vesper said, back at the Works, flatly. "They were waiting for whoever reads W's drops."

"Which means Null knows about W's drops," said Orrin.

"Which means," said Juno, "Null knows W is alive."

Late that night, Juno went back to the chip-shop sign on the quay, alone, and wired a little board of her own into the back of it, three wires and a battery, sending LANTERN, a letter at a time, the right way round. It was a reply, to someone she'd never met, in a format only that someone would read properly.

By morning the sign had changed. Eight bits, eight bits, eight bits, the right way round this time, MSB first, careful as an old man's handwriting.

<i>GOOD. NOW YOU KNOW HOW TO TELL ME FROM THEM. P.</i>` },
      { k: "scene", title: "The meet", text: `Atlas had worked it out. It was eleven years, two months and nine days since he had been to a park, and he told Orrin so over breakfast on the Friday.

"I should like to go on Sunday," said Atlas. "With Thistle's friends."

Orrin put down his spoon. "In daylight. With a sentinel on the tennis pavilion. No."

"Show him, Juno," said Atlas.

She had the stolen sentinel running on the bench, and she'd spent three evenings walking things past it. Atlas on his own set it off from the far end of the pit. But a fursuit was full of motors: a fan in the head, another in the back, servos in the ears. They were cheap little brushed motors, and every one of them made thousands of tiny sparks a second at its contacts, and a spark is a radio transmitter, a filthy one, on every frequency at once. She switched on one suit, and the trace on the screen went ragged. She switched on six, and put Atlas behind them. Where there had been a tall clean peak there was a wide grey smear.

"He's still in there," said Juno. "The sentinel can't pick him out. It's like trying to hear one person humming in a hailstorm. That's six suits. On Sunday there'll be forty-nine."

"Why forty-nine?" said Orrin.

"Masks are banned," said Thistle, "unless you're a children's entertainer. Bramble's got a licence, for the hospital. Fifty costumed performers, first Sunday of the month, two hours. The Directorate signs it every year, because nobody there has ever read past the word hospital." The green ears swivelled towards Atlas. "With the children, we've got forty-nine."

Orrin looked at the grey smear for a long time.

"Two hours," he said.

There was frost on Hollis Park, and Thistle said that was perfect. Winter was the season for it. In July you could do twenty minutes before somebody had to pour you out of your own feet.

The furries of Brightwater had borrowed the boathouse and hung a sheet across the door with HEADLESS LOUNGE painted on it. You went in there to take your head off, and stand in front of Juno's fans, and drink water. It had two rules. You didn't take photographs, and you never told anyone outside whose face went with which animal.

Out on the grass there were otters. There was a red panda, and a pair of hyenas who were married to each other, and a blue dragon with lights in its wings, and a badger who turned out to be a tram inspector. Nearly all of them wore bands. Green for hugs, yellow for ask me, red for just looking, thanks. Nobody had told them to. They had found Juno's files online, the same as everybody else, and seen straight away what they were for, because when your face is made of foam nobody can see that you're tired.

And there were nine children from Ward 4, in borrowed heads and tails a size too big for them, who hadn't been in a park since the Registry took them. Piotr had his counting tail on. He went round the lake three times at a run and stopped, wheezing, to read the number.

{{ch12=hospital ? Spectra bought two bags of hot chestnuts from the man at the gate, and only opened one of them. "Dax would have come as a bird," said Spectra. "He'd have been unbearable." | Kestrel had come as a bird, in a cardboard beak. He walked up and down beside the water with his wings wide open in the sun, in front of everyone, and lost count of the people who told him the stitching was incredible.}}

Atlas stood under the trees at the edge of the grass for a quarter of an hour. Then a small boy in a bobble hat, an ordinary boy out with his mother, came across the frost and looked up at him.

"Are you a bear?" said the boy.

"I've never been certain," said Atlas. "What do you think?"

The boy thought bear. He asked if bears did hugs. Atlas looked at the band on his own wrist, on the longest strap Juno had been able to find, and pressed the button, and it went green.

After that there was a queue. He straightened up a little more for each of them, by degrees, until he was standing at his full height in the middle of Hollis Park with the sun on his face and his eyes shut, and people were steering prams round him. A woman with a pushchair stopped next to Juno to look.

"That is extraordinary," said the woman. "How long did it take him?"

"About eleven years," said Juno.

Thistle smelled them first. His jaw came open, and the fan in it whirred, and he turned his whole head towards the east gate.

"Collar," said Thistle, not loudly. "Two hundred metres. And a van."

There wasn't time to get nine children to the trees. A Warden corporal came over the frost with four constables behind him and a Hound at his side: a girl of about nineteen, in a grey coat too big for her, with an amber light at her throat. The corporal read Bramble's licence, all of it, and gave it back.

"Heads off," said the corporal. "Every one of them. I want to see faces."

Nobody moved. Juno counted, because it was something to do. Forty-nine heads that would come off, and one that wouldn't.

Thistle walked out in front. He never took his head off out of doors. Juno had seen what one kitchen tent did to him, and this was the whole of Brightwater with the wind in the east. He undid the strap under his chin and lifted the wolf's head off, and stood holding it against his chest with his hair flat and his eyes running, breathing through his mouth.

"Jory Pell," he said. "I mend sofas. Do you want me to spell it?"

Bramble went next. Then the hyenas. Then the rest, one at a time, and they took as long about it as they knew how. There were zips, and the zips stuck. One of the otters couldn't manage hers in paws and needed two people to help. The dragon had to be unscrewed. By the end there was a long row of ordinary people with red faces, steaming in the cold, holding their own heads.

"And that one," said the corporal.

Atlas hadn't moved. He was standing exactly as he had been when they came through the gate, with one arm held a little out from his side, like something in a shop window, and Juno saw what he was doing about a second before she needed to.

"That one doesn't come off," said Juno. "It's a rig. There's a steel frame in there and eleven motors. I'd want a stepladder and forty minutes." She had a remote in her pocket, a little box with three buttons. It worked the lights in the tunnel at the Works, two miles away, and here it did nothing whatever. She held it up. "I'm the engineer. Look. Left ear."

She pressed the first button. After a pause of exactly the right length, Atlas's left ear twitched.

"Right ear," said Juno.

It twitched.

"Does it talk?" said one of the constables, who was very young.

Juno pressed the third button. She had no idea what would happen.

"Nature, and nature's laws, lay hid in night," said Atlas, in the voice of a station announcer, with his jaw not quite in time to the words. "Please mind the doors."

The constable laughed out loud. The corporal didn't. He looked at the Hound.

"Well?" said the corporal. "Anything?"

Juno had had those collars open on her bench. She knew what they did if you lied. The girl looked along the row, at the steam, at the children with their hair on end, at Piotr holding his own tail. She looked at Atlas for a long time. Then she looked at Thistle, who had got down on one knee in the frost so as not to be taller than she was, and had turned his wrist so that she could see the band. It was green.

"Dogs," said the girl. Her voice sounded as if she didn't use it much. "It's full of dogs, sir."

It was perfectly true. The amber light ticked while the collar thought about it, and stayed as it was.

"Waste of a Sunday," said the corporal, and told them to be off the grass by two.

The girl looked back once, from the gate. Thistle was still on one knee with his wrist held up.

Afterwards, in the boathouse, he was sick in a bucket, and then sat against a rowing boat with his head back on and his jaw shut while Bramble held his paw.

"I've got her now," said Thistle, when he could talk. "I'd know her anywhere in the city." It didn't sound like a hunter. It sounded like someone writing down an address. Then he said, "Juno. There was someone else. On the bench across the lake, the one with the ducks on the plaque. A woman in a high scarf. She was there the whole time. Solder, and cold tea, and dry-cleaning fluid, and a collar with nothing running in it." He stopped. "She smells like your girl on the radio. I don't mean they've met. I mean the way families do."

Juno went out to look. The bench was empty. There was one clear patch in the frost where somebody had been sitting, for quite a long time, and a paper bag of crusts for the ducks.

She wrote it in the notebook, under the date. She didn't tell Relay yet. It was a smell and an empty bench, and Relay had already buried her sister once on less than that.

Atlas carried four of the children home through the tunnel, asleep. When Juno took him his tea that night he was at his desk with his own notebook open, and he turned it round, so that she could check his working.

<i>Hollis Park,</i> it said. <i>Cold, bright, no wind to speak of. Two hours. Mistaken for a costume by some two hundred people. Asked for my opinion of ducks. Bear, by general consensus.</i>

She ticked it.` }
    ],
    notebook: (p, f) => `<p>74HC595: data, clock, latch. Eight bits in, then latch them all at once.</p><p>MSBFIRST vs LSBFIRST. The forged drop was mirrored: someone copying a format from outside.</p><p>Relay is Tilly <b>Osei</b>. Wren is her sister. The archive says "access revoked". Not dead.</p><p>Brushed motors spark at their contacts, and sparks are radio noise. Forty-nine fursuits hid Atlas from a sentinel.</p><p>Fen Row was a trap. <b>Null knows W is alive.</b> The real reply, right way round: GOOD. NOW YOU KNOW HOW TO TELL ME FROM THEM. P.</p>`,
    shard: { n: 22, title: "Memory shard #22", text: "// rule for anyone talking to me:\n// MSB first. always.\n// Latch learned the drops from outside.\n// it reads the lights. it doesn't know the order. - P" },
    transmission: ["null", "Fen Row was lovely at two in the morning. Nobody came. That's all right, Brightwater. I'm very patient. And so, I'm told, is your friend."],
    real: { what: "a 74HC595 sending bytes to eight LEDs", mate: "vesper", note: "The chip-shop sign still says LANTERN, if you know how to read it. The owner thinks it's broken. He keeps it on for the children. - V" }
  });

  CH.push({ n: 23, title: "Patch", shape: "breather", time: "an evening",
    teaches: { circuit: "A chip from its register map", maths: "Setting and clearing bits with masks", code: "Write your own driver (C4)" },
    blurb: "Patch has been in the margins of every chapter. Tonight she knocks on the door.",
    recap: "A forged drop led to a Warden trap on Fen Row, which means Null knows W is alive. Juno answered the real drop the right way round, and it answered back: P.",
    blocks: [
      { k: "scene", title: "The door", text: `She came on a Tuesday, in the rain, at the river door, which nobody outside the Lanterns knew existed.

Anvil opened it, because Anvil always opened doors, and found a woman standing on the landing stage in a wet black coat with the hood down: thirty-five perhaps, thin, very straight, close-cropped hair, a face that was all cheekbones and tiredness, and a bag over her shoulder that clinked. She had a collar.

Not a Hound's collar. It was an old one, an early model, scratched, dull grey, and it wasn't glowing. Its little status light was dark. Someone had opened it and closed it again with a lot of care.

"I'd like to see the engineer," said the woman. "Please. Tell her it's Patch."

They let her into the lab with Anvil on one side and Orrin on the other, and Vesper somewhere, and Spectra on the stairs with her head tilted, listening to the woman's heartbeat, which was steady, and to her collar, which was silent. Juno came in from the bench wiping solder flux off her hands, and stopped.

"Hello," said the woman. "I'm sorry about the notes. I wasn't sure how else to help you without anyone seeing me do it." She looked around the lab: the stolen sentinel, the shelves, the band on Juno's wrist. "You're very good. You don't need nearly as much help as I thought."

"Who are you?"

"My name is Wren Osei," said the woman. "I built the Static. The first one. The good one." She took a breath. "And I think my sister lives here."` },
      { k: "scene", title: "What she says", text: `She told it in the lab, with the rain on the gasholder roof, in a quiet, precise voice, as if giving evidence.

She'd written the first Static at twenty-four, as a safety system: a mesh of field sensors on the rooftops, listening for the particular hum of a child's Spark running out of control in a blackout. It worked. Three hundred and eleven lives in the first winter. The Directorate gave her a medal and a bigger team and a new director to report to. He was young, clever, and charming, and he'd been Dr Ines Varga's student, and he had a Spark of his own, which nobody was supposed to know: he could feel networks. Any network. Power, radio, code. He could reach into them the way Juno reached into a wire.

"He loved the Static," said Wren. "He said it was the most beautiful thing he'd ever seen. He spent months inside it. And one day he asked me to change one thing. Instead of sending an ambulance, send a Warden. Just for the dangerous ones." Her hands were very still on the table. "I said no. He asked again. I said no again. The third time he didn't ask. He just did it, from the inside, while I watched, and then he revoked my access, and put this on me." She touched the dead collar. "To stop me fixing it."

"How did you get it off?" said Atlas.

"I didn't. It's still on. I can't take it off without it firing." She smiled thinly. "But I wrote the first driver for it, years ago, and I know its register map better than the man who built it. So I put it to sleep. One bit, in one register. It's been asleep for four years." She tapped it. "It thinks I'm dead. So does Null, until a few weeks ago."

Juno was looking at the collar. "You've been writing to me," she said. "The memory shards. The notes. Patch."

"I've been inside the Static's backups since the beginning," said Wren. "Latch doesn't know they're there. When you plugged OHMI into the city, I saw it. A tutor core. One of mine, from before. One they threw away because it wouldn't learn to hunt." She looked at the shelf. {{ohmi=trust ? "Hello, old friend," she said, and OHMI's lamp flickered, slowly, the way a person blinks back tears. | ohmi=cage ? OHMI's lamp, at the end of its cable, came on very bright, and stayed bright. "Hello, old friend," said Wren. "I'm sorry they made you choose between us." | Ohm's lamp blinked uncertainly. "Do I know you?" it said. "You used to," said Wren, gently. "You were my first. I'm sorry. I'm glad you're growing back."}}` },
      { k: "concept", title: "Your own driver", html: `<p>A <b>driver</b> is the code that talks to one chip. You write it from the datasheet's <b>register map</b>: which address does what, and what each bit inside means.</p><p>To change one bit without touching the others: <b>set</b> with <code>reg |= (1 &lt;&lt; n)</code>, <b>clear</b> with <code>reg &amp;= ~(1 &lt;&lt; n)</code>. Always read the register first, change your bit, and write it back.</p><p class="hint">How would you know you broke something? Read the register back after writing it, and compare every bit, not just yours.</p>` },
      { k: "maths", title: "One bit", lead: "Wren shows Juno the collar's register map. Change one bit at a time and nothing else.", who: "wren", gens: ["setBit", "clearBit", "clearBit"] },
      { k: "bug", lead: "Bug hunt: Wren's test. \"This is the driver I found on the Archive's door, last spring. It opens the door. It also does something else that set off every alarm in the building. Find it.\"",
        code: MASK_BUG, bad: 6, patchHint: "It reads the register first. Then does it keep what it read?",
        why: "Line 7 sets <code>r = (1 &lt;&lt; UNLOCK)</code>, which throws away everything it just read: every other bit in the control register goes to 0, including, on that door, the alarm-armed bit's partner, the one that says \"normal\". It should be <code>r |= (1 &lt;&lt; UNLOCK);</code>. Read, modify, write: the middle step must keep the rest.",
        hints: ["Line 6 reads the register. Does line 7 use what it read?", "= replaces; |= adds.", "Which line wipes the other seven bits?"],
        wrong: { 1: "0x0E is the control register's address on that chip.", 2: "Bit 2 is the unlock bit. Right.", 7: "Writing it back is the third step of read-modify-write. Right." } },
      { k: "lesson", track: "code", id: "c4-6", title: "Code the chips · C4 · Write your own driver", lead: "The code track's boss: a whole driver from a register map, for a chip no library helps you with." },
      { k: "scene", title: "Upstairs", text: `Relay wasn't in the lab.

She'd been in the lab when Wren came in. She'd been standing at her desk, behind the others, with her headphones round her neck. And when the woman in the wet coat said <i>My name is Wren Osei</i>, Relay had put her headphones on, very slowly, and walked out through the back door and up the iron stairs to the gantry on the top of the gasholder, where she went when she wanted to hear the whole city at once.

Wren had seen her go. She hadn't followed. She'd gone on talking, about the collar, about Null, in her quiet precise voice, and only her hands had changed: holding each other on the table, so hard the knuckles were white.

When it was over, and the others had gone, Wren stayed sitting at the table.

"She knows it's me," she said to Juno. "She heard my voice. She'd know my voice anywhere. She used to make me read to her." She looked at the ceiling, at the gantry, at the rain. "She thinks I left her. She was eleven, and I was gone, and there was a funeral. I let them have the funeral. I thought if Null believed I was dead he'd leave her alone." She closed her eyes. "I was right. He did. It's the only thing I've done right in four years."

"Do you want me to talk to her?"

Wren opened her eyes. "I want you to decide," she said. "You know her now. I don't."` },
      { k: "choice", key: "c23wren", title: "Wren and Tilly",
        lead: "Relay is on the gantry with her headphones on. Wren is at the table with her hands locked together. What does Juno do?",
        options: [
          { label: "Tell Relay everything", sub: "Go up now, with the archive and the letter, and tell her the whole truth.", set: { wren: "told" },
            then: `Juno went up the iron stairs with the laptop under her arm, and sat down on the gantry beside Relay in the rain, and showed her: the change log, the revoked access, Mr Halloran's letter. <i>It was built to find children whose Sparks were burning them out.</i> She told her about the funeral, and why. She told her about the notes.

Relay listened to all of it without taking her headphones off. When it was over she sat for a long time, looking at the city.

"She chose for me," she said at last. "She was always choosing for me." Then she took the headphones off. "I'll go down. Not tonight. But I'll go down."` },
          { label: "Let Wren tell her", sub: "Take Wren up the stairs, and leave them alone.", set: { wren: "herself" },
            then: `"Come on," said Juno, and took Wren up the iron stairs to the gantry, and left her at the top, and went back down without looking round.

She didn't hear what they said. Nobody did, except perhaps Spectra, who didn't tell. But two hours later, when the rain stopped, they came down together, and Relay's face was blotched and swollen, and Wren's was worse, and Relay was holding her sister's sleeve, the way a much younger child holds on in a crowd.` },
          { label: "Not yet", sub: "Relay's needed on the radio. Keep Wren apart until the job's done.", set: { wren: "hidden" },
            then: `"Not yet," said Juno. "We need her steady. Null's hunting you, and she's the only one who can hear him coming. When this is over."

Wren looked at her for a long moment. "That's what I told myself," she said quietly, "for four years." But she nodded, and took a bunk in the far gasholder, and kept out of the lab, and Relay never once asked where she was.

On the gantry, alone, Relay listened to the city all night, and in the morning her eyes were red, and she said nothing to anyone at all.` }
        ] }
    ],
    notebook: (p, f) => `<p>A driver comes from the register map. Read, modify, write. |= sets, &amp;= ~ clears.</p><p><b>Patch is Wren Osei.</b> She wrote Static v1. Null is a Spark: he feels networks. He changed the Static from inside and collared her. She put her collar to sleep with one bit.</p><p>${f.wren === "told" ? "I told Tilly everything, on the gantry. She'll go down when she's ready." : f.wren === "herself" ? "I took Wren up to Tilly and left them. They came down together." : "I kept Wren apart. Not yet, I said. Tilly hasn't asked."}</p>`,
    shard: { n: 23, title: "Memory shard #23", text: "// I'm not writing these any more.\n// she knows my name now.\n// - Wren" },
    transmission: (f) => f.wren === "hidden" ? ["latch", "// a sleeping collar woke for 0.4 s tonight. lantern works.\n// i know that collar. i wrote its watchdog.\n// i didn't report it.\n// i'd like to know what she's doing first.\n// L."] : ["latch", "// a sleeping collar woke for 0.4 s tonight. lantern works.\n// it was near a radio i know. the radio was crying.\n// i didn't report it.\n// L."],
    real: { what: "your own driver for a chip, from its datasheet", mate: "wren", note: "{{wren=hidden ? You did what I'd have done. I'm not sure that's a compliment. - W | Tilly made me read to her last night. The same book. She's fifteen. I don't care. - W}}" }
  });

  CH.push({ n: 24, title: "Quiet Zone", shape: "run", time: "one night",
    teaches: { circuit: "Counters and adders", maths: "Wrapping counters; binary addition and carry", code: "Counting pulses (C2)" },
    blurb: "Quiet Zone 3, by night. A patrol that runs on a counter, a gate that adds, and people the Lanterns thought they'd lost.",
    recap: "{{wren=told ? Wren Osei, who wrote the first Static and signed herself Patch, came to the Works. Juno told Relay the whole truth. | wren=herself ? Wren Osei, who wrote the first Static and signed herself Patch, came to the Works, and Juno took her up to her sister. | Wren Osei, who wrote the first Static and signed herself Patch, came to the Works. Juno kept her apart from Relay, for now.}}",
    blocks: [
      { k: "scene", title: "21:40", text: `Quiet Zone 3 was a housing estate with a fence round it.

Six tower blocks and a ring of low-rise maisonettes, built sixty years ago for dockers, walled in four years ago when the Registry began. Two thousand people lived inside: Sparks who had failed their assessments, their families, people who'd refused Tags, people nobody remembered the reason for. The fence was four metres high with a sensor strip along the top. The gate on Tanner's Road opened twice a day, for food.

Rook's sister Nell was in Block C, on the ninth floor. Wren knew that, because Wren had read the Registry's placement files from inside the Static's backups, and had read them twice to be sure.

And there was one more name on the Block C list. {{heat>=3 ? <i>ACHTERBERG, M. Age 71. Non-Spark. Held: harbouring.</i> Juno had read it four times, standing at Wren's laptop, before she could make herself believe it. Mags was alive. Mags had been alive for months, half a mile away. | <i>CALLOWAY, N.</i> And under it, a note: <i>Brother: R. Calloway. Informant. Leverage, retain.</i>}}

"In and out," said Orrin. "One night. Before the patrol works out we've been."

{{rook=forgive ? Rook was already at the door, in a dark coat, with a deck of cards in each pocket and a face like a man walking to his own trial. | Rook wasn't there. Nobody had heard from him since the night he left. Juno put the deck box in her bag anyway.}}` },
      { k: "concept", title: "Counters", html: `<p>A <b>counter</b> is a chain of flip-flops that adds 1 on every clock pulse. A <b>4-bit</b> counter counts 0 to 15, then <b>wraps</b> to 0: it's always counting mod 16.</p><p>An <b>adder</b> adds two binary numbers bit by bit. When a column overflows, it <b>carries</b> 1 into the next. A 4-bit adder adding past 15 sets its <b>carry out</b>.</p><p class="hint">How would you know when a patrol is due? If you know where the counter is now and how fast it ticks, you can tell exactly when it wraps.</p>` },
      { k: "lesson", track: "guide", id: "d-counters", title: "Guide · Flip-flops and counters", lead: "Where counters come from, one flip-flop at a time." },
      { k: "scene", title: "22:15 · The fence", text: `The fence's sensor strip ran on a patrol cycle: a 4-bit counter at the gatehouse, ticking once a minute, sweeping one sixteenth of the fence at a time. Wren had pulled its timing out of the Static's backups. At count 0, it listened to the stretch by the bins behind Block C. At every other count, somewhere else.

"It reads 9," said Relay, in their ears, from the Works, listening to the gatehouse's clock tick in the wiring. "Steady. One a minute."

Vesper was already in the shadow by the bins. Anvil had her hands on the fence. They needed the strip to be listening somewhere else when Anvil bent the bars. Juno counted.` },
      { k: "maths", title: "Through the fence", lead: "Timed work. The gate counter is ticking. Get the counts right before it comes round to the bins.", gens: ["counter4", "counter4"] },
      { k: "scene", title: "22:31 · Block C", text: `They were through. Anvil bent the bars back behind them like a woman closing a gate in her own garden, and they went across the dark yard between the tower blocks with the Zone's own lights off, because it was a Quiet Night here every night.

The stairs of Block C smelled of damp and cooking. People watched them from doorways: thin, tired people in coats indoors, children in hand-knitted jumpers. Nobody shouted. A woman on the fourth floor looked at the band on Juno's wrist, glowing green, and pulled her own sleeve back and showed them hers: a homemade band, wired by somebody's cousin from a picture on a forum, glowing green too.

"Ninth floor," she said. "End flat. They come for roll call at midnight."

On the ninth floor, the end flat's door had a keypad: a code lock, four bits from four buttons, added to a four-bit number fixed inside, and the sum had to match. Wren had built the lock's first version. She'd told Juno the fixed number in the van.` },
      { k: "maths", title: "The door", lead: "The lock adds your 4-bit code to the one inside it. Add them, carry and all.", gens: ["binAdd", "binAdd"] },
      { k: "scene", when: "rook=forgive", title: "22:40 · Nell", text: `Nell Calloway opened the door before the lock had finished clicking. She was twenty, small and fierce, with her brother's quick hands and none of his charm, and she looked at Rook in the doorway for one second, and then hit him in the face.

He didn't move. He let her. She hit him again, weaker, and then she was holding onto his coat and he was holding onto her, and he was saying, "I know. I know. I know," into her hair.

"You sold them," she said. "They told me. They showed me. Every time they wanted something they showed me what you'd sent."

"I know."

"I'd rather have worn the collar."

"I know," said Rook. "I'm sorry. I'm here now. I'm going to spend the rest of my life being sorry, Nell. Come on."` },
      { k: "scene", when: "rook=exile", title: "22:40 · Nell", text: `Nell Calloway opened the door before the lock had finished clicking. She was twenty, small and fierce, with quick card-sharp's hands, and she looked at them in the doorway: a stranger with a band on her wrist, a big iron-skinned woman, a man in a visor.

"Who sent you?"

Juno took the deck box out of her bag, and slid the lid open, and the light came up inside it, gold, like water.

Nell looked at it for a long moment. Her face did something complicated.

"He'd never let anyone else hold that," she said. "Never. Not even me." She looked up. "Where is he?"

"I don't know," said Juno. "I sent him away. For what he did to keep you out of a collar." She held the box out. "He said somebody should do the trick."

Nell took it, and held it against her chest, and said nothing at all, and came.` },
      { k: "scene", when: "heat>=3", title: "22:52 · The laundry", text: `Mags was in the basement.

The Zone had a laundry in the basement of Block C: a row of old machines in a damp concrete room, and a woman of seventy-one in a cardigan and slippers who had taken it over in her first week, because somebody had to, and who was folding sheets under a single bulb when they came down the stairs.

She looked up. She looked at Juno. She put the sheet down, very carefully, square, the way she'd always folded them.

"You took your time," said Mags Achterberg.

And then Juno was across the room, and Mags was holding her, small and fierce and smelling of soap powder exactly as she always had, and saying into her hair, "I know, love. I know. I told them nothing. Not one thing. Not about you, not about the route, not about anyone." She pulled back, and held Juno's face in both her hands, and looked at her. "I told them you were a nice girl who fixed my dryer."

{{told_mags ? Then, lower, so only Juno could hear: "And the little lamp in your shoebox. I've got something of its in my sewing tin, love. In the shop. Under the false bottom. In case." | Then she looked past Juno, at Anvil and Orrin and the man in the visor, and her face went sharp and practical. "Well," she said. "Are we going or not?"}}` },
      { k: "scene", when: "heat<3", title: "22:52 · The laundry", text: `On the way down they passed the Zone's laundry, in the basement: a row of old machines and a sign written in careful capitals, <i>FOLD YOUR OWN, PLEASE. MAGS SAYS.</i>

Juno stopped and looked at it.

"Someone from your launderette?" said Anvil.

"A woman Mags got out, last year, through the route," said Juno slowly. "Before the Zone took her anyway. She must have learned it from Mags." She touched the sign. Mags was safe, at home, behind her counter, because Juno had been careful. Somebody else's Mags was here.

She photographed the sign for her, and went on.` },
      { k: "scene", title: "23:20 · The gate", text: `They came out the way they'd gone in, through the bars by the bins, at count 0 plus one, with {{heat>=3 ? Nell, and Mags in her slippers with a sheet over her arm, because she'd refused to leave it | Nell}}, and eleven other people from Block C who'd seen the bands and followed them down the stairs, and whom nobody had the heart to send back.

Relay brought the vans round on the dot. They were across the river by midnight.

{{brandt=held ? At the Works, Piotr met them at the river door, white-faced. "She's gone," he said. "The sergeant. Anvil's relief went to get her soup and the door was open. She didn't hurt anybody." He swallowed. "She took Atlas's book back to his shelf first. And she took the map off the lab wall. The one of the Works. All the doors." | At the Works, Relay met them at the river door with the little one-channel radio in her hand. "Brandt," she said. "Ten minutes ago. One line. She said: they know you went into Zone 3. They don't know who. Don't use the Tanner's Road gate again." Relay looked at the radio. "I think she's on our side."}}

{{brandt=held ? Anvil stood in the empty pump room for a long time, with her iron fists clenched, looking at the open door. "She said she was good at her job," she said. | Orrin looked at the radio for a long time. "Or she wants us to think so," he said.}}` }
    ],
    notebook: (p, f) => `<p>4-bit counter: 0 to 15, then wraps. (now + pulses) mod 16.</p><p>Adder: carry into the next column; past 15 sets carry out.</p><p>Quiet Zone 3: <b>Nell</b> is out${f.rook === "forgive" ? ", and she hit Rook twice" : ", and she has Rook's deck box"}. ${f.heat >= 3 ? "<b>Mags is alive.</b> She told them nothing. She folded sheets." : "Mags is safe at home. Somebody else's Mags was in the laundry."} Eleven more followed the bands out.</p><p>${f.brandt === "held" ? "<b>Brandt escaped</b> while we were gone. She took the map of the Works." : "Brandt warned us about the Tanner's Road gate."}</p>`,
    shard: { n: 24, title: "Memory shard #24", text: "// (no shard tonight. Wren wrote this one by hand, on the lab whiteboard:)\n// 13 out. nobody hurt. the bands did that, not us.\n// that's what the first Static was for." },
    transmission: (f) => f.brandt === "held" ? ["null", "Thirteen residents of Quiet Zone 3 have absconded. And an officer of mine has come home, with a very interesting map. Welcome back, Sergeant."] : ["null", "Thirteen residents of Quiet Zone 3 have absconded. Someone inside my house warned someone outside it. I'll find them, Brightwater. I always do."],
    real: { what: "a counter or an adder, on a breadboard or in a simulator", mate: "anvil", note: "{{brandt=held ? She took the map. I was the one who said hold her. - B.K. | Nell's teaching Piotr card tricks. He's terrible. He loves it. - B.K.}}" }
  });

  const JOBS = {
    21: [["morse-ring", "Mrs Halloran", "A ring that taps out a message on my finger. Peter would have liked to make one."],
         ["smartwatch", "Atlas", "A watch with a real clock that shows my pulse. Doctors should wear their own medicine."],
         ["pocket-synth", "Mother Lune", "A pocket instrument for the Belfry's quiet nights. Something that sounds like rain."]],
    22: [["ha-setup", "Wren (by drop)", "A house that knows when a door opens and tells only you. For the Works' back doors."],
         ["esphome-sensors", "Vesper", "Little sensors in every room of the Works. Light, heat, movement. I want to know before anyone else does."],
         ["gesture-home", "Spectra", "Lights I can turn on with a wave. I don't need them. The others do."]],
    23: [["ble-remote", "Wren", "A remote for my collar that isn't theirs. Just in case I ever need to wake it."],
         ["esp32-devboard", "Wren", "Make your own board. Not a bought one. Know every part on it, the way I know my collar."],
         ["custom-ha-pcb", "Relay", "{{wren=hidden ? A board for the radio desk. I don't want to talk about why. | A board for the radio desk. Wren says I should design it myself. She's right. I hate that.}}"]],
    24: [["pet-tether", "A Block C child", "My dog got left behind in the Zone. A collar that tells me where she is."],
         ["pet-translator", "Mags", "{{heat>=3 ? A thing for my cat that says when she's cross. She's been on her own for months. She'll be very cross. | A thing for the cat that says when she's cross. She always is.}}"],
         ["weather-cloud", "Nell", "A cloud lamp for the ninth floor of somewhere that isn't a Zone. Rain, thunder, sun. I haven't seen the sky properly in six years."]]
  };

  N.add(CH, JOBS);
})();
