// Degree, Year 2: Communications (six units). Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table } = EB.DEGREE.kit;
  const H = (p) => -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);

  // ---------- Unit 1 ----------
  G.add("com", 1, {
    icon: "📻", summary: "Every radio in your phone is two numbers and an arrow. Its length is AM, and its turning is FM.",
    formulas: [
      { f: "s(t) = I cos ωt − Q sin ωt", says: "Any signal around a carrier is a slow arrow (I, Q).", ex: "Length: how strong. Angle: the phase" },
      { f: "AM: length = √(I² + Q²)", says: "The message is in the length.", ex: "The angle doesn't matter" },
      { f: "FM: frequency = change of angle ÷ 2π a second", says: "The message is in the turning.", ex: "90° in 1 ms: 250 Hz" }],
    steps: [
      card("Why modulate at all?", `<p>A voice reaches up to 3 kHz. An aerial for 3 kHz would be 25 km long, and all the radio stations would talk at once. So each one moves its message up to a <b>carrier</b> of its own: 100 MHz needs only 75 cm.</p><p>You met AM and FM in Year 1. Now you'll take them apart in software.</p>`,
        plain("A quarter-wave aerial for 433 MHz. How long is it, in cm? (Light: 300,000 km/s.)", 17.3, "cm", "300,000,000 ÷ 433,000,000 = 0.693 m. A quarter is <b>17.3 cm</b>.")),
      card("Turn the carrier away", `<p>Imagine you're sitting on a merry-go-round that turns exactly as fast as the carrier. The carrier now stands <b>still</b>: it's an arrow. All that's left is what the message does to it.</p><p>In software: multiply by cos and by sin of the carrier, and smooth both. You get <b>I</b> and <b>Q</b>. Every modern radio does this.</p>`,
        plain("I = 3 and Q = 4. How long is the arrow?", 5, "", "√(9 + 16) = <b>5</b>.")),
      worked("read an FM signal from two arrows", [
        ["First arrow: I = 1, Q = 0. It points at 0°", meas], ["0.1 ms later: I = 0.95, Q = 0.31. It points at 18°", meas], ["It turned by 18° in 0.1 ms", sum], ["That's 180,000° a second, or <b>500 turns a second</b>", sum], ["So at this moment the signal is 500 Hz above the carrier. That number is the message", ""]]),
      ask(plain("An arrow turns by 36° in 0.1 ms. How many hertz above the carrier is the signal?", 1000, "Hz", "0.1 turn in 0.0001 s = <b>1,000 Hz</b>.")),
      card("Family of modulations", table([["AM", "carrier and both sidebands", "aircraft radio, medium wave"], ["SSB", "one sideband only", "amateurs, half as wide, a third of the power"], ["FM", "the length stays the same", "music on VHF, walkie-talkies"], ["QAM", "length and angle together", "Wi-Fi, 4G, TV"]]),
        choice("FM keeps the arrow's length constant. What good is that?", ["The amplifier may distort the size and nothing is lost", "It needs less bandwidth"], 0, "Such amplifiers waste much less power.")),
      card("Noise pushes the arrow", `<p>Noise adds a small random arrow at the tip. AM hears it fully. In FM, only the part that <b>turns</b> the arrow counts, and with a wide swing the message is much larger than that. So wide FM is cleaner than AM.</p><p>But when the noise gets as long as the arrow itself, the tip runs round the middle, and FM <b>suddenly</b> falls apart: clicks, then only hiss. That's its <b>threshold</b>.</p>`,
        choice("You drive away from a town. How does its FM station end?", ["It gets quieter bit by bit", "It's fine for a long time, then breaks up within a few kilometres"], 1, "Once the noise is as long as the arrow, the decoder loses count.")),
      card("Fault finding: a tone that shouldn't be there", `<p>Your receiver's oscillator is 200 Hz off. In AM you hear nothing wrong. In SSB, voices sound like ducks.</p>`,
        choice("Why does AM not care?", ["The arrow turns slowly, but its length is still right", "AM has more power"], 0, "Without a carrier, SSB has nothing to tell it where 0 Hz was.")),
      lab("deg-w1", "decode AM and FM in software", `<p>Two lines of Python for you to write: one for the length, and one for the turning. Then use a real receiver over the internet.</p>`),
      reading("f", "In the finished program, with noise 0.3: how many dB is FM cleaner than the rest?", "dB", 20, 32),
      compare("f", "FM with noise 0.3", 25.4, "dB", "25 dB, where AM has 19. With noise 1.0 it's the other way round: 4 against 8. That's the threshold."),
      practice],
    gens: [
      () => { const [i, q, a] = M.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]); return whole(`I = ${i} and Q = ${q}. How long is the arrow?`, a, `√(${i * i} + ${q * q}) = <b>${a}</b>.`); },
      () => { const d = M.pick([9, 18, 36, 45, 72, 90]), t = M.pick([0.05, 0.1, 0.2, 0.5]); return plain(`An arrow turns by ${d}° in ${t} ms. How many hertz above the carrier is the signal?`, d / 360 / (t / 1000), "Hz", `${d / 360} turn ÷ ${t} ms = <b>${r3(d / 360 / (t / 1000))} Hz</b>.`); },
      () => { const f = M.pick([27, 100, 145, 433, 868, 2400]); return plain(`How long is a quarter wave at ${f} MHz, in cm?`, 7500 / f, "cm", `30,000 ÷ ${f} ÷ 4 = <b>${r3(7500 / f)} cm</b>.`); },
      () => { const i = M.int(1, 9), q = M.int(1, 9); return plain(`I = ${i} and Q = ${q}. At which angle does the arrow point, in degrees?`, Math.atan2(q, i) * 180 / PI, "°", `atan(${q} ÷ ${i}) = <b>${r3(Math.atan2(q, i) * 180 / PI)}°</b>.`); },
      () => oneOf([["Which kind is safest from an amplifier that distorts the size?", ["AM", "FM"], 1, "Its size says nothing."], ["Which kind needs the least bandwidth for a voice?", ["AM", "SSB", "FM"], 1, "One sideband only."], ["You listen in the wrong mode: an FM signal in AM. What do you hear?", ["Clean speech", "Almost nothing, or a distorted voice"], 1, "The length hardly changes."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("com", 2, {
    icon: "🌈", summary: "Radio is land, and bandwidth is how much of it you take. Sharp edges take the most.",
    formulas: [
      { f: "AM: 2 × highest tone", says: "Two sidebands.", ex: "3 kHz of voice: 6 kHz" },
      { f: "FM: 2 × (swing + highest tone)", says: "Carson's rule. It holds about 98% of the power.", ex: "2 × (75 + 15) = 180 kHz" },
      { f: "a pulse of length T: first zero at 1 ÷ T", says: "Short in time, wide in frequency.", ex: "1 µs: 1 MHz" }],
    steps: [
      card("Two views of one signal", `<p>In <b>time</b> you see when something happens. In <b>frequency</b> you see how much room it takes. You can't squeeze both: a pulse half as long is twice as wide.</p>`,
        calc("A radar pulse lasts 0.5 µs. Where's the first zero of its spectrum?", 2e6, "Hz", "1 ÷ 0.5 µs = <b>2 MHz</b>.")),
      card("Carson's rule", `<p>FM moves the carrier by its <b>swing</b>, and the message's own frequencies come on top. Both sides together: <b>2 × (swing + highest tone)</b>.</p><p>VHF radio: 75 kHz of swing and 15 kHz of music (for mono) give 180 kHz. That's why stations sit 200 kHz apart or more.</p>`,
        calc("A walkie-talkie: 2.5 kHz of swing and 3 kHz of voice. How wide is it?", 11000, "Hz", "2 × (2.5 + 3) = <b>11 kHz</b>. It fits into a 12.5 kHz channel.")),
      worked("the same bits, two shapes", [
        ["2,048 bits a second, switched hard", mine], ["99% of the power needs <b>22 kHz</b>", meas], ["The same bits, gliding from one to the next", mine], ["99% needs <b>2.9 kHz</b>", meas], ["Nothing is lost: in the middle of each bit, both show the same value", ""], ["The edges carried no message. They only disturbed the neighbours", ""]]),
      card("Pulse shaping", `<p>A sharp edge holds high frequencies. Real links <b>round</b> their bits so that they fit in their channel, and in such a way that each bit is exactly zero in the middle of all the others. The usual shape is called <b>raised cosine</b>.</p><p>The minimum for N symbols a second is N ÷ 2 hertz at the baseband, and N hertz on a carrier.</p>`,
        calc("You send 1 million symbols a second on a carrier. What's the least bandwidth?", 1e6, "Hz", "<b>1 MHz</b>. Real filters need 20 to 40% more.")),
      ask(calc("AM with music up to 4.5 kHz. How wide is it?", 9000, "Hz", "2 × 4.5 = <b>9 kHz</b>, exactly the spacing of medium-wave stations in Europe.")),
      card("Reading a waterfall", `<p>A <b>waterfall</b> shows frequency from left to right, time from top to bottom, and strength as colour. With some practice you can name a signal at sight:</p><ul><li>a bright line with two mirror-image sides: <b>AM</b></li><li>one-sided and with gaps, as speech has: <b>SSB</b></li><li>thin dashes: <b>Morse</b></li><li>an even block: <b>digital</b></li></ul>`,
        choice("You see a strong line in the middle, and patterns on both sides that mirror each other. What is it?", ["FM", "AM", "Digital"], 1, "The line is the carrier.")),
      card("Fault finding: your neighbour complains", `<p>Your home-made transmitter for data works well. But stations on both sides are disturbed.</p>`,
        choice("What's the most likely reason?", ["Too little power", "Hard switching with no filter"], 1, "In the UK you need a licence, or an approved module in a licence-free band. This is one of the reasons.")),
      lab("deg-w2", "compare the spectra of real transmissions", `<p>Work out four widths in Python. Then measure real stations on a receiver in the Netherlands, from your browser.</p>`),
      reading("s", "In Python, how wide is the soft data (99% of its power), in Hz?", "", 2500, 3400),
      compare("s", "width of soft data", 2928, "", "2,928 Hz for 2,048 bits a second. Switched hard, the same bits need 22,120 Hz."),
      practice],
    gens: [
      () => { const s = M.pick([2.5, 5, 25, 50, 75]), f = M.pick([3, 5, 10, 15]); return calc(`FM with ${s} kHz of swing and tones up to ${f} kHz. How wide is it?`, 2000 * (s + f), "Hz", `2 × (${s} + ${f}) = <b>${2 * (s + f)} kHz</b>.`); },
      () => { const f = M.pick([2.7, 3, 4.5, 5, 7.5]); return calc(`AM with tones up to ${f} kHz. How wide is it?`, 2000 * f, "Hz", `2 × ${f} = <b>${2 * f} kHz</b>.`); },
      () => { const t = M.pick([0.1, 0.2, 0.5, 1, 2, 10]); return calc(`A pulse lasts ${t} µs. Where's the first zero of its spectrum?`, 1e6 / t, "Hz", `1 ÷ ${t} µs = <b>${EB.M.eng(1e6 / t, "Hz")}</b>.`); },
      () => { const w = M.pick([200, 500, 1000, 2000]), c = M.pick([9, 12.5, 25, 200]); return whole(`A band is ${w} kHz wide, and each channel takes ${c} kHz. How many whole channels fit?`, Math.floor(w / c), `${w} ÷ ${c} = ${r3(w / c)}, so <b>${Math.floor(w / c)}</b>.`); },
      () => oneOf([["You make a pulse shorter. What happens to its spectrum?", ["It gets narrower", "It gets wider"], 1, "Short in time is wide in frequency."], ["What takes the most room for the same bits?", ["Hard edges", "Rounded edges"], 0, "Edges are high frequencies."], ["You see one side only, with gaps like speech. What is it?", ["AM", "SSB"], 1, "No carrier, and no mirror image."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("com", 3, {
    icon: "🌫️", summary: "Every receiver hisses. How far a link reaches depends on how far the signal still stands out from that hiss.",
    formulas: [
      { f: "noise floor = −174 dBm + 10 log(bandwidth) + NF", says: "The hiss of the universe at room temperature, times your bandwidth, plus what the receiver adds.", ex: "1 MHz, 6 dB: −108 dBm" },
      { f: "wrong bits = ½ erfc(√(Eb/N0))", says: "For the best simple way to send bits (BPSK).", ex: "10 dB: 4 in a million" },
      { f: "free space: 6 dB less for each doubling", says: "The energy spreads over a sphere.", ex: "10 times as far: 20 dB less" }],
    steps: [
      card("The hiss that never goes away", `<p>Electrons in anything warm jitter. At room temperature that makes <b>−174 dBm in each hertz</b>. Nobody can get below that without cooling.</p><p>Listen to twice the bandwidth, and you get twice the noise. So a slow, narrow link reaches further than a fast, wide one.</p>`,
        plain("How many dB more noise does a receiver with 1 MHz have than one with 1 kHz?", 30, "dB", "10 log 1,000 = <b>30 dB</b>.")),
      card("What the receiver adds", `<p>Each amplifier adds hiss of its own: its <b>noise figure</b>, NF. A good one has 1 dB, and a cheap one 6 to 10 dB.</p><p>The <b>first</b> amplifier counts most. What comes after it works on a signal that's already big. So put a good one right at the aerial.</p>`,
        plain("Bandwidth 10 kHz, NF 4 dB. Where's the noise floor, in dBm? (Give the size, without the minus sign.)", 130, "", "−174 + 40 + 4 = <b>−130 dBm</b>.")),
      worked("how far does 10 mW go at 2.4 GHz?", [
        ["10 mW is +10 dBm, and 2 dB from each aerial", mine], ["Loss over 1 km of free space: <b>100 dB</b>", sum], ["Arrives: 10 + 2 + 2 − 100 = <b>−86 dBm</b>", sum], ["Noise floor for 1 MHz and NF 6 dB: −108 dBm", sum], ["So it's 22 dB above the noise. 10 to 12 are enough", sum], ["12 dB to spare is 4 times the distance: about <b>4 km</b>. Indoors, one wall takes 5 to 15 dB of that", sum]]),
      ask(plain("A link has 18 dB to spare at 100 m of free space. Up to which distance does it still work, in metres?", 794, "", "18 dB is a factor of 10^(18 ÷ 20) = 7.94. So about <b>794 m</b>.", { tol: 0.03 })),
      card("The waterfall curve", `<p>With +1 and −1 volt and noise σ, a bit goes wrong if the noise is larger than 1. For a normal distribution, that chance falls <b>very</b> fast:</p>${table([["0 dB", "1 in 13"], ["4 dB", "1 in 80"], ["8 dB", "1 in 5,000"], ["10 dB", "1 in 260,000"]])}<p>So a link is either fine or useless, with only 3 or 4 dB in between.</p>`,
        choice("Your link loses 0.1% of its packets. You go 50% further away. What do you expect?", ["0.2%", "Most of them get lost"], 1, "That's 3.5 dB less, right over the edge.")),
      card("Light works like radio", `<p>An LED and a phototransistor are a link too. Received light falls with the distance squared, daylight adds noise, and the decision is the same: is it above the middle, or below?</p><p>If a 1 and a 0 are <b>g</b> apart and the noise is σ, an error needs noise larger than g ÷ 2.</p>`,
        choice("The gap is 6 times the noise. About how many bits go wrong?", ["1 in 10", "1 in 700"], 1, "The noise has to be 3σ in one direction: 0.13%.")),
      card("Fault finding: more gain doesn't help", `<p>Your receiver's signal is weak, so you add an amplifier after the filter. Everything's louder, but there are just as many errors.</p>`,
        choice("Why?", ["The amplifier is broken", "It makes the noise just as much louder", "It needs 5 V"], 1, "Only the ratio counts. Use a better first stage, a better aerial or less bandwidth.")),
      lab("deg-w3", "find the range where a link starts to fail", `<p>See the curve in Python, then walk an LED away from its sensor and count the errors.</p>`),
      reading("e", "In Python: how many of 100,000 bits go wrong at 4 dB, by the theory?", "", 1100, 1400),
      compare("e", "errors at 4 dB", 1250, "", "1,250 in 100,000. At 8 dB it's only 19. Four decibels make it 65 times better."),
      practice],
    gens: [
      () => { const b = M.pick([1, 10, 100, 1000, 10000]), nf = M.int(1, 10); const v = 174 - 10 * Math.log10(b * 1000) - nf; return plain(`Bandwidth ${b >= 1000 ? b / 1000 + " MHz" : b + " kHz"}, NF ${nf} dB. Where's the noise floor, in dBm? (Give the size, without the minus sign.)`, v, "", `−174 + ${10 * Math.log10(b * 1000)} + ${nf} = <b>−${v} dBm</b>.`); },
      () => { const n = M.pick([2, 4, 5, 8, 10, 20, 100]); return plain(`You go ${n} times as far away in free space. How many dB do you lose?`, 20 * Math.log10(n), "dB", `20 log ${n} = <b>${r3(20 * Math.log10(n))} dB</b>.`); },
      () => { const p = M.pick([1, 2, 5, 10, 20, 50, 100, 500]); return p === 1 ? plain("How many milliwatts is 20 dBm?", 100, "", "10^(20 ÷ 10) = <b>100 mW</b>.") : plain(`How many dBm is ${p} mW?`, 10 * Math.log10(p), "", `10 log ${p} = <b>${r3(10 * Math.log10(p))} dBm</b>.`); },
      () => { const a = M.int(60, 100), n = M.int(105, 125); return whole(`A signal arrives with −${a} dBm, and the noise floor is −${n} dBm. How many dB is it above the noise?`, n - a, `${n} − ${a} = <b>${n - a} dB</b>.`); },
      () => { const m = M.pick([6, 12, 20, 26, 40]), d = M.pick([10, 50, 100]); return plain(`A link has ${m} dB to spare at ${d} m of free space. Up to which distance does it work, in metres?`, d * Math.pow(10, m / 20), "", `10^(${m} ÷ 20) = ${r3(Math.pow(10, m / 20))}. × ${d} = <b>${r3(d * Math.pow(10, m / 20))} m</b>.`, { tol: 0.03 }); }
    ] });

  // ---------- Unit 4 ----------
  G.add("com", 4, {
    icon: "🔦", summary: "Turning a lamp on and off is easy. Knowing when a bit starts, how bright a 1 is, and whether it arrived: that's a modem.",
    formulas: [
      { f: "bit rate = symbol rate × log₂(M)", says: "M different symbols carry log₂ M bits each.", ex: "16-QAM: 4 bits for each symbol" },
      { f: "Manchester: 1 = on-off, 0 = off-on", says: "There's a change in the middle of every bit.", ex: "The clock comes free, at twice the bandwidth" },
      { f: "frame = preamble + sync + length + data + check", says: "Almost every link you know looks like this.", ex: "Bluetooth, Wi-Fi, infrared, tyre sensors" }],
    steps: [
      card("Symbols", `<p>A <b>symbol</b> is one state of the channel: a brightness, a phase, a frequency. With two states it carries one bit. With four it carries two, and with 256 it carries eight.</p><p>More states lie closer together. So they need less noise.</p>`,
        plain("64-QAM at 1 million symbols a second. How many million bits a second?", 6, "", "log₂ 64 = 6. So <b>6</b> million.")),
      card("Where does a bit begin?", `<p>A long row of 0s is just darkness. Is that 20 bits or 21? The receiver's clock is never quite the same as the sender's.</p><p><b>Manchester</b> code solves that by brute force: a change in the middle of <b>every</b> bit. The receiver sets its clock again at each one.</p>`,
        choice("What does Manchester cost?", ["Twice the changes, so twice the bandwidth", "Half of the power"], 0, "Faster links use codes such as 8b/10b, which only cost 25%.")),
      worked("a frame for the light modem", [
        ["Preamble: AA AA AA AA. That's 1010…, so there's a change only in the middle of the bits", mine], ["Sync: AB. It ends in <b>11</b>: “now it starts”", mine], ["Length: 21, then 21 letters", mine], ["Check: the sum of all the letters, lowest 8 bits", mine], ["28 bytes × 8 = 224 bits at 2 ms: <b>0.45 s</b>", sum], ["Of those, 168 bits are text: 75%. The rest is overhead", sum]]),
      ask(plain("A frame has 8 bytes of overhead and 24 bytes of data. What percentage is data?", 75, "%", "24 ÷ 32 = <b>75%</b>.")),
      card("Where's the middle?", `<p>How bright is a 1? That depends on the distance and on the daylight. The receiver looks at the preamble, takes the brightest and the darkest, and sets its <b>threshold</b> in the middle.</p><p>If somebody turns on a lamp during the message, the threshold is wrong. A better receiver lets it follow slowly.</p>`,
        plain("Dark reads 140 and light reads 620. Where do you put the threshold?", 380, "", "(140 + 620) ÷ 2 = <b>380</b>.")),
      card("ASK, FSK, PSK", table([["ASK / OOK", "strength", "simplest: garage doors, infrared, light"], ["FSK", "frequency", "robust: Bluetooth, tyre sensors"], ["PSK", "phase", "best for the same power: GPS, space probes"], ["OFDM", "hundreds of slow carriers side by side", "Wi-Fi, 4G: stands up to echoes"]]),
        choice("A room full of echoes smears each symbol over the next. What helps?", ["Shorter symbols", "Many slow carriers side by side"], 1, "Each symbol lasts longer than the echoes. That's OFDM.")),
      card("Fault finding: it only gets every other message", `<p>Your modem works, but about half of the messages are lost with “No start found”.</p>`,
        choice("The preamble was FF FF FF FF. Why's that a problem?", ["In Manchester, 1111 also has a change between the bits. The receiver can lock on half a bit off", "It's too short", "It's too bright"], 0, "With 1010 there's only one change per bit, so it can't lock on wrongly.")),
      lab("deg-w4", "a modem that sends text over light", `<p>One Uno sends and listens at the same time. With a second one, you can send a message across the room.</p>`),
      reading("h", "How long does the message “Hello from the light!” take, with everything around it?", "s", 0.35, 0.6),
      compare("h", "time for one frame", 0.45, "s", "28 bytes × 8 bits × 2 ms = 0.448 s (the timer's 252 µs steps add 1%)."),
      practice],
    gens: [
      () => { const k = M.pick([1, 2, 4, 6, 8]), s = M.pick([1, 2, 5, 10, 20]); return whole(`${2 ** k} different symbols, ${s} million a second. How many million bits a second?`, k * s, `log₂ ${2 ** k} = ${k}. ${k} × ${s} = <b>${k * s}</b>.`); },
      () => { const a = M.int(5, 30) * 10, b = a + M.int(5, 60) * 10; return whole(`Dark reads ${a} and light reads ${b}. Where do you put the threshold?`, (a + b) / 2, `(${a} + ${b}) ÷ 2 = <b>${(a + b) / 2}</b>.`); },
      () => { const o = M.pick([4, 6, 8, 12]), d = M.pick([4, 12, 24, 48, 92]); return plain(`A frame has ${o} bytes of overhead and ${d} bytes of data. What percentage is data?`, 100 * d / (o + d), "%", `${d} ÷ ${o + d} = <b>${r3(100 * d / (o + d))}%</b>.`); },
      () => { const n = M.int(5, 50), r = M.pick([500, 1000, 2400, 9600]); return calc(`${n} bytes at ${r.toLocaleString("en-GB")} bits a second. How long does it take? (8 bits for each byte.)`, n * 8 / r, "s", `${n * 8} ÷ ${r} = <b>${EB.M.eng(n * 8 / r, "s")}</b>.`); },
      () => oneOf([["What's the preamble for?", ["It lets the receiver find the level and the clock", "It says who's sending"], 0, "It carries no message."], ["Which modulation do garage door remotes use most often?", ["OOK", "QAM"], 0, "On and off: the cheapest there is."], ["More symbols (from 16 to 256 QAM). What do you need?", ["More bandwidth", "Less noise"], 1, "The points lie closer together."]])
    ] });

  // ---------- Unit 5 ----------
  G.add("com", 5, {
    icon: "🗜️", summary: "Information is surprise, measured in bits. Say common things briefly, and nothing gets lost.",
    formulas: [
      { f: "information = log₂(1 ÷ p)", says: "The rarer, the more it tells you.", ex: "p = 1/8: 3 bits" },
      { f: "entropy H = Σ p × log₂(1 ÷ p)", says: "Average bits per symbol. No code can beat it.", ex: "Coin with 90% heads: 0.47 bits" },
      { f: "capacity C = B log₂(1 + S/N)", says: "Shannon: the most bits a second that a channel can carry with no errors.", ex: "1 MHz, 20 dB: 6.7 Mbit/s" }],
    steps: [
      card("How much does a message tell you?", `<p>“The sun rose today” tells you nothing: you knew it. “It snowed in July” tells you a lot. Claude Shannon turned that into a number in 1948: <b>log₂(1 ÷ p)</b> bits.</p>`,
        plain("Something happens once in 16 days. How many bits does the news of it carry?", 4, "", "log₂ 16 = <b>4</b> bits.")),
      card("Entropy", `<p>Average it over all the symbols, and you get the <b>entropy</b>: how many bits a symbol is worth. If all are equally likely, it's as large as it can be. The more uneven, the smaller.</p><p>No lossless code gets below it. That's not a matter of skill. It's a proof.</p>`,
        plain("Four symbols, all equally likely. What's the entropy, in bits?", 2, "", "log₂ 4 = <b>2</b>.")),
      worked("Huffman's code by hand", [
        ["A 50%, B 25%, C 15%, D 10%", mine], ["Join the two rarest: C + D = 25%", sum], ["Again: B + CD = 50%. Again: A + BCD = 100%", sum], ["Read the branches: A = 0, B = 10, C = 110, D = 111", sum], ["Average: 0.5 × 1 + 0.25 × 2 + 0.25 × 3 = <b>1.75 bits</b>", sum], ["Entropy: 1.74 bits. So it's within 1% of the limit", sum], ["No code is the beginning of another, so you need no commas", ""]]),
      ask(plain("With A = 0, B = 10, C = 110, D = 111: how many bits does ABACAD take?", 11, "", "1 + 2 + 1 + 3 + 1 + 3 = <b>11</b>. With 2 bits each it would be 12.")),
      card("Think before you pack", `<p>A temperature log has large numbers, all different: hard to pack. But the <b>change</b> since the last reading is nearly always 0 or ±1. Those are easy.</p><p>A good model comes first, and then the code. PNG, FLAC and video all do it that way: predict, and store only the surprise.</p>`,
        choice("You want to pack a slowly changing sound. What do you store?", ["The samples", "The difference from a prediction"], 1, "FLAC does exactly this.")),
      card("Shannon's limit", `<p>How many bits a second fit through a noisy channel? <b>C = B × log₂(1 + S/N)</b>. Below that you can get everything through <b>without errors</b>, if your code is clever enough. Above it, never.</p><p>Doubling the bandwidth doubles it. Doubling the power gives only about one bit more per hertz.</p>`,
        plain("A telephone line: 3 kHz and S/N = 1,000. How many kbit/s at most?", 29.9, "", "3 × log₂ 1,001 = <b>29.9 kbit/s</b>. The old 33.6k modems came very close, on slightly better lines.")),
      card("Fault finding: the packed file is bigger", `<p>You pack a photo (JPEG) with your Huffman program, and it gets 2% larger.</p>`,
        choice("Why?", ["Your program has a mistake", "A JPEG is packed already, so all bytes are about equally likely"], 1, "There's no surprise left to save, and your code table has to go somewhere.")),
      lab("deg-w5", "a Huffman coder for a sensor log", `<p>Write the heart of it in eight lines, and shrink 2,000 readings about nine times.</p>`),
      reading("b", "How many bits for each reading does the finished program need?", "", 1.6, 1.9),
      compare("b", "bits for each reading", 1.74, "", "1.74, and the entropy is 1.69. Taking differences did most of the work: the raw log had 4.97 bits, stored in 16."),
      practice],
    gens: [
      () => { const k = M.int(1, 10); return whole(`Something happens with a chance of 1 in ${2 ** k}. How many bits does the news of it carry?`, k, `log₂ ${2 ** k} = <b>${k}</b>.`); },
      () => { const p = M.pick([0.05, 0.1, 0.2, 0.25, 0.3, 0.4]); return plain(`A bent coin shows heads ${Math.round(p * 100)}% of the time. What's its entropy, in bits?`, H(p), "", `${p} × log₂ ${r3(1 / p)} + ${r3(1 - p)} × log₂ ${r3(1 / (1 - p))} = <b>${r3(H(p))}</b>.`); },
      () => { const b = M.pick([1, 5, 20, 40]), d = M.pick([10, 20, 30]); const c = b * Math.log2(1 + 10 ** (d / 10)); return plain(`A channel has ${b} MHz and ${d} dB of signal to noise. How many Mbit/s at most?`, c, "", `${b} × log₂(1 + ${10 ** (d / 10)}) = <b>${r3(c)}</b>.`); },
      () => { const w = Array.from({ length: 6 }, () => M.pick(["A", "A", "A", "B", "C", "D"])).join(""), n = [...w].reduce((a, c) => a + ({ A: 1, B: 2, C: 3, D: 3 })[c], 0); return whole(`A = 0, B = 10, C = 110, D = 111. How many bits does ${w} take?`, n, `<b>${n}</b> bits.`); },
      () => oneOf([["Which has more entropy?", ["A fair coin", "A coin that shows heads 99% of the time"], 0, "You can't guess it."], ["A = 0, B = 01. Can you use that code without commas?", ["Yes", "No"], 1, "After a 0 you don't know if it's an A or the start of a B."], ["You want twice the bits per second. What costs less power?", ["Twice the bandwidth", "The same bandwidth and more power"], 0, "Power only counts inside the logarithm."]])
    ] });

  // ---------- Unit 6 ----------
  G.add("com", 6, {
    icon: "🛡️", summary: "Send a few bits more, and errors repair themselves. Then add up the decibels and see how far you get.",
    formulas: [
      { f: "distance d: finds d − 1 errors, repairs (d − 1) ÷ 2", says: "The distance is how many bits two valid words differ by, at least.", ex: "Hamming, d = 3: repairs 1" },
      { f: "received = sent + aerials − path loss − walls", says: "All in dB: just adding up.", ex: "10 + 2 + 2 − 80 = −66 dBm" },
      { f: "path loss = 20 log d + 20 log f − 147.55", says: "Free space, d in metres and f in hertz.", ex: "100 m at 2.4 GHz: 80 dB" },
      { f: "margin = received − sensitivity", says: "Keep at least 10 to 20 dB.", ex: "−66 − (−95) = 29 dB" }],
    steps: [
      card("Finding or repairing", `<p>A <b>parity</b> bit finds a single error, but not where it is. A <b>CRC</b> finds almost everything. Then you ask for the packet again.</p><p>If you can't ask again (a space probe, a disc, live sound), you need a code that <b>repairs</b>: forward error correction.</p>`,
        choice("Voyager 1 is about one light day away. Which one?", ["CRC and ask again", "Forward error correction"], 1, "Asking again would take two days.")),
      card("Hamming's trick", `<p>Number the bits from 1 to 7. Bits 1, 2 and 4 are check bits. Each one looks after all the places whose number contains it: check bit 1 after 1, 3, 5, 7. Bit 2 after 2, 3, 6, 7. Bit 4 after 4, 5, 6, 7.</p><p>If a bit flips, the check bits that complain <b>add up to its place</b>.</p>`,
        whole("Check bits 1 and 4 complain, and 2 doesn't. Which bit is wrong?", 5, "1 + 4 = <b>5</b>. Flip it back.")),
      worked("send 1011", [
        ["Places: 1 and 2 are checks, 3 is data 1, 4 is a check, 5 6 7 are data 0 1 1", sum], ["Check 1 looks at 3, 5, 7: 1, 0, 1 → <b>0</b>", sum], ["Check 2 looks at 3, 6, 7: 1, 1, 1 → <b>1</b>", sum], ["Check 4 looks at 5, 6, 7: 0, 1, 1 → <b>0</b>", sum], ["Sent: 0 1 1 0 0 1 1", sum], ["Bit 6 flips on the way: 0 1 1 0 0 0 1. Checks 2 and 4 complain: 6. Repaired", sum]]),
      ask(whole("A code has a distance of 7. How many errors can it repair in one word?", 3, "(7 − 1) ÷ 2 = <b>3</b>.")),
      card("It isn't free", `<p>Hamming(7,4) sends 7 bits for 4. With the same power, each bit gets less energy. If the channel is good, you win a lot: 1% of wrong bits gives 39 bad blocks in 1,000 without it, and 2 with it.</p><p>If 30% are wrong, it hardly helps. A code <b>moves the edge</b> of the waterfall curve. It doesn't remove it.</p>`,
        plain("Hamming(7,4): what percentage of the bits are data?", 57.1, "%", "4 ÷ 7 = <b>57%</b>.")),
      card("The link budget", `<p>Now put this module together. Start with the transmitter's dBm, add the aerials, take away the path and the walls. Compare with the receiver's <b>sensitivity</b> from its datasheet, which has the noise floor and the code already in it.</p><p>What's left is the <b>margin</b>. People, rain and a hand around the aerial eat 10 to 20 dB.</p>`,
        plain("+10 dBm, two aerials of 2 dB, 90 dB of path loss, sensitivity −95 dBm. What's the margin, in dB?", 19, "dB", "10 + 4 − 90 = −76. −76 + 95 = <b>19 dB</b>.")),
      card("Fault finding: 300 m on paper, 30 m at home", `<p>Your ESP32s should reach 300 m. In the house they stop at 30 m.</p>`,
        choice("Which part of the budget was wrong?", ["The sensitivity", "The path loss: walls and people aren't free space", "The transmitter"], 1, "Indoors, power falls with the distance to the power 3 or 4, not 2. Each wall takes its share.")),
      lab("deg-p4", "Hamming's code, a link budget and a range test", `<p>Repair broken bits in Python. Then see how far two small boards really get.</p>`),
      reading("c", "In Python, with 1% of the bits wrong: how many of 1,000 blocks are bad WITHOUT Hamming?", "", 34, 45),
      compare("c", "bad blocks without the code", 39.4, "", "1 − 0.99⁴ = 3.94%. With Hamming about 2 in 1,000 are left: those where two bits went wrong at once."),
      practice],
    gens: [
      () => { const p = M.int(1, 7), c = [1, 2, 4].filter((k) => p & k); return whole(`In a Hamming(7,4) word, check bit${c.length > 1 ? "s" : ""} ${c.join(" and ")} complain${c.length > 1 ? "" : "s"}. Which bit is wrong?`, p, `${c.join(" + ")} = <b>${p}</b>.`); },
      () => { const t = M.pick([0, 10, 14, 20]), a = M.int(1, 6), l = M.int(70, 110), s = M.int(90, 130), m = t + 2 * a - l + s; return m > 0 ? whole(`+${t} dBm, two aerials of ${a} dB, ${l} dB of path loss, sensitivity −${s} dBm. What's the margin, in dB?`, m, `${t} + ${2 * a} − ${l} = −${l - t - 2 * a}. Margin: <b>${m} dB</b>.`) : whole("A code has a distance of 5. How many errors can it repair in one word?", 2, "(5 − 1) ÷ 2 = <b>2</b>."); },
      () => { const d = M.pick([10, 100, 1000]), f = M.pick([433, 868, 2400]); const v = 20 * Math.log10(d) + 20 * Math.log10(f * 1e6) - 147.55; return plain(`What's the free-space path loss over ${d} m at ${f} MHz, in dB?`, v, "dB", `20 log ${d} + 20 log ${f},000,000 − 147.55 = <b>${r3(v)} dB</b>.`); },
      () => { const d = M.pick([3, 5, 7, 9]); return whole(`A code has a distance of ${d}. How many errors can it repair in one word?`, (d - 1) / 2, `(${d} − 1) ÷ 2 = <b>${(d - 1) / 2}</b>.`); },
      () => { const a = [M.int(0, 1), M.int(0, 1), M.int(0, 1), M.int(0, 1), M.int(0, 1), M.int(0, 1), M.int(0, 1)], p = a.reduce((q, v) => q ^ v, 0); return choice(`What's the even parity bit for ${a.join("")}?`, ["0", "1"], p, `There are ${a.reduce((q, v) => q + v, 0)} ones, so it's <b>${p}</b>.`); }
    ] });
})();
