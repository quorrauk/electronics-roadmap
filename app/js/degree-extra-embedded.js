// Degree extras, group 3: secure hardware, embedded networks, real-time computing, green electronics (themes from Southampton). Topics our own.
// Step format: see maths-data.js.
(function () {
  const { M, G, r3, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table, hide } = EB.DEGREE.kit;

  // ===== Secure Hardware and Embedded Devices =====
  G.add("sec", 1, {
    icon: "🤫", summary: "A chip can keep its mouth shut and still talk: through the time it takes, the current it draws and the heat it gives off.",
    formulas: [
      { f: "codes = 10ⁿ", says: "All codes with n digits. Trying them all takes for ever.", ex: "10⁶ = a million" },
      { f: "guesses digit by digit = 10 × n", says: "If the lock lets slip which digit was wrong.", ex: "10 × 6 = 60" }],
    steps: [
      card("Who, what, how?", `<p>Before you protect something, write down three things: <b>what</b> is worth something, <b>who</b> might want it, and <b>how close</b> they get. A neighbour with a phone is another matter than someone who can open the case on their desk.</p>`,
        choice("Your team badge shows a color. Somebody could fake it by radio. What's a fitting effort?", ["A short proof on each message", "A safe chip with armor"], 0, "Fit the lock to the loot.")),
      card("Side channels", `<p>A <b>side channel</b> is anything that a chip gives away without meaning to: time, current, radio noise, sound. The maths of the code can be perfect, and it still leaks.</p>`,
        choice("An old safe clicks softly when a wheel is right. What is that?", ["A side channel", "A weak number"], 0, "Nobody has guessed anything. They've listened.")),
      card("The early no", `<p>The simplest way to compare two codes stops at the first wrong digit. That's quick. But then a code with three right digits takes <b>longer</b> to refuse than one with none.</p>`,
        whole("6 digits. With this leak, how many guesses do you need at most?", 60, "10 for each place, 6 places: <b>60</b>, in place of a million.")),
      card("Noise only delays", `<p>Other things go on in the chip, so times wobble. Ask many times and take the mean: the wobble shrinks with the <b>root</b> of the number of tries.</p>`,
        plain("A single time wobbles by 3 µs. You take the mean of 100. By how much does the mean wobble, in µs?", 0.3, "", "3 ÷ √100 = <b>0.3</b>. A step of 1.5 µs now stands out.")),
      card("Always the same time", `<p>The cure costs one line: look at <b>all</b> digits, collect the differences, judge at the end. Nothing in the time tells where the error was. Ready-made ones are called <code>compare_digest</code> or “constant time”.</p>`,
        choice("Would a random pause before each answer do as well?", ["No, the mean shows through", "Yes"], 0, "It only makes the attacker ask more often.")),
      card("And count", `<p>The second cure is a limit: after a few wrong codes, wait. Phones and bank cards do that. Be careful, though: a lock that shuts <b>for ever</b> can be used to lock out its owner.</p>`,
        plain("5 tries a minute. How many hours for 6,000 codes?", 20, "", "6,000 ÷ 5 = 1,200 minutes = <b>20 hours</b>.")),
      worked("how long does a leak hold out?", [
        ["6 digits, 10 choices each", mine], ["Each choice asked 50 times: 6 × 10 × 50 = 3,000 questions", sum], ["At 1,000 questions a second: 3 seconds", sum], ["With 5 questions a minute: 3,000 ÷ 5 = 600 minutes = 10 hours", sum], ["So the limit slows it down, but only the patient lock closes the leak", ""]]),
      ask(whole("A code of 8 hex digits (16 choices each) leaks digit by digit. How many guesses at most?", 128, "16 × 8 = <b>128</b>, in place of 4 billion.")),
      card("Fault finding: still a leak", `<p>You compare all digits. But if the code has the wrong <b>length</b>, the lock says no at once.</p>`,
        choice("What does that give away?", ["How long the code is", "Nothing"], 0, "For a door with a known length: harmless. For a password: a gift. Decide it, don't overlook it.")),
      lab("deg-sec1", "a lock that gives itself away", `<p>Open your own make-believe lock by listening to its times. Then make it silent.</p>`),
      reading("s", "The hasty lock, each guess 50 times: after how many questions does it open?", "", 2000, 3000),
      compare("s", "questions", 3000, "", "3,000 would be all of them. It opens as soon as the last digit is right, so a bit sooner."),
      practice],
    gens: [
      () => { const n = M.pick([3, 4, 5, 6, 8]), b = M.pick([10, 16]); return whole(`A code of ${n} places with ${b} choices each leaks place by place. How many guesses at most?`, n * b, `${n} × ${b} = <b>${n * b}</b>.`); },
      () => { const s = M.pick([2, 3, 6]), n = M.pick([4, 25, 100, 400]); return plain(`One time wobbles by ${s} µs. You take the mean of ${n}. How much does that wobble, in µs?`, s / Math.sqrt(n), "", `${s} ÷ √${n} = <b>${r3(s / Math.sqrt(n))}</b>.`); },
      () => { const c = M.pick([1000, 10000]), r = M.pick([2, 5, 10]); return plain(`${c} codes, ${r} tries a minute. How many hours for all?`, c / r / 60, "", `${c} ÷ ${r} ÷ 60 = <b>${r3(c / r / 60)}</b>.`); },
      () => oneOf([["Which of these is a side channel?", ["The current that a chip draws", "The key in the manual"], 0, "It wasn't meant as a message."], ["What makes a comparison silent?", ["It always looks at every digit", "It's written in assembler"], 0, "Same work, same time."], ["You find a leak in a product you bought. What now?", ["Tell the maker, and give them time", "Post how it works at once"], 0, "That's called responsible disclosure. And test only what's yours."]])
    ] });

  G.add("sec", 2, {
    icon: "🔑", summary: "Prove that you know a secret, without saying it, and never the same way twice.",
    formulas: [
      { f: "seal = HMAC(secret, message)", says: "A short proof. Only someone with the secret can make it or check it.", ex: "8 bytes" },
      { f: "tries = 2^bits", says: "For guessing a seal or a key.", ex: "2¹⁶ = 65,536" }],
    steps: [
      card("Secret isn't enough", `<p>A key fob sends “open” with a code nobody knows. A thief doesn't need to understand it. They record it and <b>play it back</b>.</p>`,
        choice("Would it help to encrypt “open”?", ["No, played back it still opens", "Yes"], 0, "The lock sees exactly what it has always seen.")),
      card("A seal", `<p>A <b>seal</b> (a message authentication code, such as HMAC) mixes the message with a shared secret. Change one bit of the message and the seal is wrong. It doesn't hide the message. It proves where it's from.</p>`,
        choice("Your lamp's messages may be read by anyone, but not faked. What do you need?", ["A seal", "Encryption only"], 0, "Many builds need just that.")),
      card("Never twice", `<p>Three ways to make each message new: a <b>counter</b> that only goes up, a <b>fresh question</b> from the lock, or the <b>time</b>. A counter needs no reply. A question does, but it's the strongest.</p>`,
        choice("A counting lock last saw number 41. Which one does it take?", ["42", "41", "40"], 0, "Only larger ones, and not too far off.")),
      card("Pressed in your pocket", `<p>You play with the fob on the bus: 30 presses that the lock never hears. So the lock accepts numbers a bit ahead. This <b>window</b> must be wide enough for pockets, and no wider.</p>`,
        whole("The lock last saw 200, and its window is 50. What's the largest number that it takes?", 250, "200 + 50 = <b>250</b>.")),
      card("Guess the seal", `<p>Without the secret, one can only guess. Two bytes are 65,536 choices. Eight bytes are 1.8 × 10¹⁹. Long seals cost a few bytes of radio time, and nothing else.</p>`,
        plain("A seal of 2 bytes, 1,000 guesses a second. After how many seconds have you tried them all?", 65.5, "", "65,536 ÷ 1,000 = <b>65.5 s</b>.", { tol: 0.01 })),
      card("Don't invent your own", `<p>Home-made ciphers fall, almost without exception. Use the ones that thousands have tried to break: AES, SHA-256, HMAC, Ed25519. An ESP32 has some of them built in as hardware.</p>`,
        choice("Someone offers a “secret, new, unbreakable” method. What's wrong?", ["Nobody has been able to test it", "New is better"], 0, "Only the key should be secret, never the method. That's an old rule by Kerckhoffs.")),
      worked("a badge message", [
        ["Who: 1 byte. Color: 1 byte", mine], ["Counter: 4 bytes, enough for 4 billion messages", sum], ["Seal: HMAC-SHA-256, cut to the first 8 bytes", mine], ["Together 14 bytes. ESP-NOW carries up to 250", sheet], ["At one a second, the counter lasts 4.29 × 10⁹ ÷ 31.5 million = 136 years", sum]]),
      ask(plain("A counter of 2 bytes, one message a second. After how many hours is it used up?", 18.2, "", "65,536 ÷ 3,600 = <b>18.2 h</b>. That's why you take 4 bytes.", { tol: 0.01 })),
      card("Fault finding: after a new battery", `<p>Your fob worked for weeks. With a new battery, the lock refuses it.</p>`,
        choice("Why?", ["Its counter started again at 0", "The secret has worn out"], 0, "Store the counter in flash, and write it <b>before</b> you send. To spare the flash, save every 100th and jump ahead after a restart.")),
      lab("deg-sec2", "a key that never says the same thing twice", `<p>Three keys and one thief who records everything. Which locks hold?</p>`),
      reading("s", "Guessing a seal of 2 bytes: how many seconds?", "s", 65, 67),
      compare("s", "time to guess", 65.5, "s", "2¹⁶ ÷ 1,000. With 8 bytes: hundreds of millions of years."),
      practice],
    gens: [
      () => { const b = M.pick([8, 10, 12, 16]), r = M.pick([10, 100, 1000]); return plain(`A seal of ${b} bits, ${r} guesses a second. How many seconds for all of them?`, 2 ** b / r, "", `2^${b} = ${2 ** b}. Divided by ${r}: <b>${r3(2 ** b / r)}</b>.`); },
      () => { const s = M.pick([100, 512, 1200]), w = M.pick([16, 50, 100]); return whole(`The lock last saw ${s}, and its window is ${w}. What's the largest number it accepts?`, s + w, `${s} + ${w} = <b>${s + w}</b>.`); },
      () => { const a = M.pick([1, 2, 6]), c = M.pick([2, 4]), s = M.pick([4, 8, 16]); return whole(`A message: ${a} bytes of data, ${c} bytes of counter, ${s} bytes of seal. How many bytes?`, a + c + s, `${a} + ${c} + ${s} = <b>${a + c + s}</b>.`); },
      () => oneOf([["What stops a recorded message from working again?", ["A counter or a fresh question", "Stronger encryption"], 0, "It must be new each time."], ["What should be secret?", ["Only the key", "The method too"], 0, "Methods leak out sooner or later."], ["Your secret is on GitHub by mistake. You delete it. Is it safe again?", ["No, make a new one", "Yes"], 0, "The history keeps it, and robots search for such things all the time."]])
    ] });

  G.add("sec", 3, {
    icon: "🧬", summary: "Real randomness, a start that checks itself, and updates that only you can send.",
    formulas: [
      { f: "bits = log₂(choices)", says: "How hard something is to guess.", ex: "a 4-digit code: 13.3 bits" },
      { f: "fingerprint = SHA-256(file)", says: "32 bytes that change wholly if one bit of the file does.", ex: "" }],
    steps: [
      card("Is that random?", `<p>The Arduino's <code>random()</code> gives the same row after each start. It's a formula. For keys you need noise from nature: a <b>true</b> random number generator. The ESP32 has one, which needs its radio switched on (or another noise source) to be good.</p>`,
        choice("Your key is made by random() right after the start. How many different keys are there?", ["One, the same each time", "Billions"], 0, "Anyone with the same sketch can make it too.")),
      card("Bits of guesswork", `<p>Each bit doubles the work. A 4-digit code has 10,000 choices, about 13 bits. A key of 128 bits can't be guessed by all computers on Earth together.</p>`,
        whole("A word list has 2,048 words. You draw 4 by dice. How many bits is that?", 44, "2,048 = 2¹¹. 4 × 11 = <b>44 bits</b>.")),
      card("Signed with two keys", `<p>A <b>signature</b> uses a pair of keys. The <b>private</b> one signs and stays with you. The <b>public</b> one only checks, so it can sit in every device. Whoever opens a device finds nothing that helps them sign.</p>`,
        choice("Which key goes into the 1,000 lamps that you sell?", ["The public one", "The private one"], 0, "Sparkbench's own updates work just like this.")),
      card("A chain from the start", `<p><b>Secure boot</b>: a tiny program that can't be changed checks the signature of the next one, which checks the next. If one link is wrong, it stops.</p>`,
        choice("Where must the first program be?", ["In memory that can't be rewritten", "On the SD card"], 0, "Something has to be the anchor.")),
      card("Fuses are for good", `<p>On an ESP32 you switch such things on by burning <b>eFuses</b>. That can't be undone. A wrong step, and the board is scrap. So: on a spare board, last of all, and only if you need it.</p>`,
        choice("Your first prop build. Do you burn fuses?", ["No", "Yes, to be safe"], 0, "Nobody attacks it, and you'd lock yourself out.")),
      card("Yesterday's hole", `<p>An old version is properly signed too. If it has a known hole, a thief simply puts it back. So a device should refuse anything <b>older</b> than what it has: protection against rollback.</p>`,
        choice("But what if the new version doesn't start?", ["Keep the last good one, until the new one has proved itself", "Bad luck"], 0, "Two places in flash. You've met this in the coding track.")),
      worked("an update by Wi-Fi", [
        ["Program: 1.2 MB. Flash: 4 MB", sheet], ["Two places of 1.5 MB, and 1 MB for the rest", sum], ["At 100 kB a second: 12 seconds to load", sum], ["Fingerprint: 32 bytes, signature: 64 bytes", sheet], ["Check signature, then version, then start it on trial", mine], ["It hasn't reported “I'm well” after a minute? Back to the old one", mine]]),
      ask(plain("A program of 1.5 MB comes at 60 kB a second. How many seconds?", 25, "", "1,500 ÷ 60 = <b>25 s</b>.")),
      card("Fault finding: the open back door", `<p>Secure boot is on, updates are signed, the radio has seals. On the circuit board there are four neat little pads labeled TX, RX, GND, 3V3.</p>`,
        choice("What does somebody do who has it on their desk?", ["Solder on a serial cable and read along", "Give up"], 0, "Debug ports are the most common hole. In a product, switch them off. In your own build, enjoy them.")),
      practice],
    gens: [
      () => { const w = M.pick([[2048, 11], [1024, 10], [4096, 12], [8192, 13]]), n = M.pick([3, 4, 5, 6]); return whole(`You draw ${n} words from a list of ${w[0]}, by dice. How many bits?`, w[1] * n, `${w[0]} = 2^${w[1]}. ${n} × ${w[1]} = <b>${w[1] * n}</b>.`); },
      () => { const k = M.pick([600, 900, 1200, 1800]), v = M.pick([50, 100, 150]); return plain(`An update of ${k} kB at ${v} kB a second. How many seconds?`, k / v, "", `${k} ÷ ${v} = <b>${r3(k / v)}</b>.`); },
      () => { const b = M.pick([1, 2, 3, 5, 10]); return whole(`A key gets ${b} bits longer. How many times as long does guessing take?`, 2 ** b, `2^${b} = <b>${2 ** b}</b>.`); },
      () => oneOf([["What does a signature prove?", ["Who made it, and that nobody changed it", "That the program has no bugs"], 0, "Signed bugs are still bugs."], ["Which key may be known to all?", ["The public one", "The private one"], 0, "It can only check."], ["What refuses an old, signed version?", ["Rollback protection", "Encryption"], 0, "A version number that only goes up."]])
    ] });

  // ===== Embedded Networked Systems =====
  G.add("ens", 1, {
    icon: "🚌", summary: "One pair of wires, twenty small computers, and no one in charge: how the parts of a car talk.",
    formulas: [
      { f: "time = bits ÷ bit rate", says: "How long a message holds the wires.", ex: "111 ÷ 500,000 = 0.22 ms" },
      { f: "load = Σ time ÷ period", says: "How full the bus is. Stay below about 60%.", ex: "" }],
    steps: [
      card("Too many wires", `<p>A car has dozens of small computers. A wire from each to each would weigh more than the engine. So they share <b>one pair</b>: a <b>bus</b>. Most use <b>CAN</b>.</p>`,
        whole("8 boxes, a wire between each two. How many wires?", 28, "8 × 7 ÷ 2 = <b>28</b>. With a bus: one pair.")),
      card("What, not who", `<p>On CAN, a message says <b>what</b> it's about, not who it's for: “wheel speed, number 0x120”. All hear it. Each takes what it needs.</p>`,
        choice("You add a display for the speed. What must change in the box that measures it?", ["Nothing", "It must send twice"], 0, "That's the beauty of it.")),
      card("The lower number wins", `<p>Two start at the same moment. A 0 on the wires beats a 1. Each listens while it sends. Whoever sends 1 and hears 0 stops at once and tries later. So the <b>lowest number</b> wins, and nothing is lost.</p>`,
        choice("0x100 (brakes) and 0x300 (radio volume) start together. What happens?", ["0x100 goes through unharmed", "Both are garbled"], 0, "The radio volume waits a fifth of a millisecond.")),
      card("Why it can't be fast", `<p>For that trick, a bit must reach the far end and come back within one bit's time. Signals need about 5 ns for a metre. So long buses must be slow: 40 m for 1 Mbit/s, about 500 m for 125 kbit/s.</p>`,
        plain("A bus of 40 m, 5 ns a metre, there and back. How many ns?", 400, "", "2 × 40 × 5 = <b>400 ns</b>. A bit at 1 Mbit/s lasts 1,000. The chips need the rest.")),
      card("Two wires, two ends", `<p>The wires carry opposite voltages, so noise hits both alike and cancels out. At <b>each end</b> sits a resistor of 120 Ω, so that signals don't bounce back.</p>`,
        plain("You measure between the two wires, with the power off. Both resistors are there. How many Ω?", 60, "", "Two of 120 Ω side by side: <b>60</b>. This is the first test of every CAN mechanic.")),
      card("Loud errors", `<p>Each message carries a check sum. If one box hears an error, it shouts at once, all throw the message away, and it's sent again. A box that errs too often <b>switches itself off</b>.</p>`,
        choice("Why should a broken box go silent by itself?", ["It would block the bus for all", "To save power"], 0, "One babbler can stop a whole car.")),
      worked("how full is it?", [
        ["8 bytes of data make about 111 bits, up to 135 with stuffing", sheet], ["Take 130 bits at 500 kbit/s: 0.26 ms", sum], ["10 messages, each every 10 ms: 10 × 0.26 ÷ 10 = 26%", sum], ["20 more, each every 100 ms: 20 × 0.26 ÷ 100 = 5.2%", sum], ["31%. Room to grow", ""]]),
      ask(plain("125 bits at 250,000 bits a second. How many ms?", 0.5, "", "125 ÷ 250 = <b>0.5 ms</b>.")),
      card("Fault finding: works on the desk", `<p>Two boards talk over 20 cm of wire. In the robot, with 5 m, there are errors all the time. You measure 120 Ω between the wires.</p>`,
        choice("What's missing?", ["The resistor at one end", "A faster chip"], 0, "It should be 60. Over 20 cm, nobody noticed the echo.")),
      practice],
    gens: [
      () => { const n = M.pick([4, 5, 6, 10, 12]); return whole(`${n} boxes, one wire between each two. How many wires?`, n * (n - 1) / 2, `${n} × ${n - 1} ÷ 2 = <b>${n * (n - 1) / 2}</b>.`); },
      () => { const b = M.pick([100, 125, 130]), r = M.pick([125, 250, 500]); return plain(`${b} bits at ${r} kbit/s. How many ms?`, b / r, "", `${b} ÷ ${r} = <b>${r3(b / r)}</b>.`); },
      () => { const n = M.pick([5, 10, 20]), t = M.pick([0.25, 0.5]), p = M.pick([20, 50, 100]); return plain(`${n} messages of ${t} ms, each every ${p} ms. How full is the bus, in %?`, 100 * n * t / p, "", `${n} × ${t} ÷ ${p} = <b>${r3(100 * n * t / p)}%</b>.`); },
      () => { const a = M.pick([0x100, 0x120, 0x080]), b = M.pick([0x200, 0x300, 0x121]); return choice(`0x${a.toString(16)} and 0x${b.toString(16)} start together on CAN. Which goes first?`, [`0x${b.toString(16)}`, `0x${a.toString(16)}`], 1, "The lowest number wins."); }
    ] });

  G.add("ens", 2, {
    icon: "👑", summary: "Several computers, one decision. Even if some fail, and nobody knows which.",
    formulas: [
      { f: "majority = floor(n ÷ 2) + 1", says: "Two majorities always share at least one member. So there can't be two leaders.", ex: "7 → 4" },
      { f: "n = 2 × f + 1", says: "How many you need so that f may fail.", ex: "f = 2 → 5" }],
    steps: [
      card("Slow or dead?", `<p>Lamp 3 doesn't answer. Is it broken, or is its message late, or did yours get lost? From afar, you <b>can't tell</b>. All of this module grows from that one sentence.</p>`,
        choice("You wait 2 seconds, then call it dead. What may go wrong?", ["It was only slow, and still acts", "Nothing"], 0, "Now two of them may do the same job.")),
      card("One in charge", `<p>For a joint light show, one lamp should set the beat. Fixing it in the code is simple, until that one's battery is empty. So let them <b>choose</b>, and choose again when needed.</p>`,
        choice("The leader says “I lead” every 5 ticks. What does silence for 20 ticks mean?", ["Probably it's gone: choose anew", "All is well"], 0, "Probably. More, you'll never know.")),
      card("More than half", `<p>Whoever stands for election needs votes from <b>more than half of all</b>. Each votes once per round. Two majorities would share a voter, and nobody votes twice. So there's one leader at most.</p>`,
        whole("9 lamps. How many votes do you need?", 5, "9 ÷ 2 = 4.5, so <b>5</b>.")),
      card("Cut in two", `<p>A wall blocks the radio: 2 lamps here, 5 there. The 5 can choose a leader. The 2 can't. That's on purpose: a small part should rather do <b>nothing</b> than something else.</p>`,
        choice("6 lamps are cut into 3 and 3. Who can choose?", ["Neither side", "Both"], 0, "That's why you take an odd number.")),
      card("Terms", `<p>Each election has a number, the <b>term</b>. An old leader that comes back hears a higher number and steps down. No clock needed: the number itself says what's newer.</p>`,
        choice("“I lead, term 2” reaches a lamp that is in term 5. What does it do?", ["Ignore it", "Obey"], 0, "News from the past.")),
      card("Dice against ties", `<p>If all notice the silence at the same moment, all stand at once, and each votes for itself. So each waits a <b>random</b> time first. Usually one is clearly the earliest.</p>`,
        choice("Two still tie. What now?", ["New dice, next term", "The game is over"], 0, "The odds of a tie shrink each time.")),
      worked("how long without a leader?", [
        ["The leader speaks every 5 ticks", mine], ["Each waits 15 to 30 ticks: at least three lost messages", mine], ["The earliest of 6 waits about 17 ticks", sum], ["Asking and answering: 2 to 4 ticks", sum], ["So about 20 ticks. With 50 ms a tick: a second of darkness", sum]]),
      ask(whole("You want the show to go on when 3 lamps fail. How many do you need?", 7, "2 × 3 + 1 = <b>7</b>. The other 4 are still a majority.")),
      card("Fault finding: two leaders", `<p>Your code counts a majority of those that <b>answer</b>. After a cut, both halves flash to different beats.</p>`,
        choice("What's the mistake?", ["It must be a majority of all lamps there are", "Too much loss"], 0, "The total is fixed in the code, or changed only by a vote.")),
      lab("deg-ens1", "who's in charge?", `<p>Seven lamps choose a leader. Then you kill it, bring it back, and cut the hall in two.</p>`),
      reading("s", "How many percent of the time is there no leader at all?", "%", 4, 9),
      compare("s", "without a leader", 6, "%", "Mostly the start and the time after the leader dies: about 20 ticks each, of 800, plus a few unlucky rounds."),
      practice],
    gens: [
      () => { const n = M.pick([3, 5, 6, 7, 9, 11]); return whole(`${n} computers. How many are a majority?`, Math.floor(n / 2) + 1, `More than ${n / 2}: <b>${Math.floor(n / 2) + 1}</b>.`); },
      () => { const f = M.pick([1, 2, 3, 4]); return whole(`${f} may fail. How many do you need at least?`, 2 * f + 1, `2 × ${f} + 1 = <b>${2 * f + 1}</b>.`); },
      () => { const n = M.pick([5, 7, 9]), a = M.pick([1, 2, 3, 4]); const m = Math.floor(n / 2) + 1; return choice(`${n} lamps are cut into ${a} and ${n - a}. Can the ${a} choose a leader?`, ["Yes", "No"], a >= m ? 0 : 1, `They'd need ${m}.`); },
      () => oneOf([["Why does each wait a random time?", ["So they don't all stand at once", "To save power"], 0, "Dice break ties."], ["What does a term number do?", ["Shows which message is newer", "Counts lamps"], 0, "No shared clock needed."], ["From afar, can you tell slow from dead?", ["No", "Yes"], 0, "You can only choose how long to wait."]])
    ] });

  G.add("ens", 3, {
    icon: "📬", summary: "Post office, not phone call: messages by topic, delivered once, twice or never, and clocks that agree.",
    formulas: [
      { f: "offset = ((t₂ − t₁) + (t₃ − t₄)) ÷ 2", says: "How far your clock is off, from four time stamps.", ex: "" },
      { f: "drift = ppm × time", says: "1 ppm is about 0.09 s a day.", ex: "20 ppm → 1.7 s a day" }],
    steps: [
      card("Publish and subscribe", `<p>With <b>MQTT</b>, senders post to a topic such as <code>home/bedroom/temp</code>. A <b>broker</b> passes it on to all who asked for that topic. Neither side knows the other. They needn't even be awake at the same time.</p>`,
        choice("Your lamp should follow a new sensor. What do you change?", ["The topic that the lamp listens to", "The sensor's program"], 0, "Loosely tied parts are easy to swap.")),
      card("Once, twice, never", `<p>Three promises: <b>at most once</b> (send and forget), <b>at least once</b> (repeat until confirmed, so doubles may come), <b>exactly once</b> (more messages, slower).</p>`,
        choice("A temperature every 10 seconds. Which one?", ["At most once", "Exactly once"], 0, "The next one comes soon anyway.")),
      card("Doubles that do no harm", `<p>“Toggle the light”, delivered twice, does nothing. “Light <b>on</b>”, delivered twice, is still on. Write messages that can be repeated. The long word is <b>idempotent</b>.</p>`,
        choice("Which message survives being doubled?", ["Volume = 7", "Volume + 1"], 0, "Say how it should be, not what to change.")),
      card("The last will", `<p>A device can leave a <b>last will</b> with the broker: “if I vanish, post <code>offline</code> for me.” And the broker can keep the <b>last value</b> of a topic for newcomers.</p>`,
        choice("Your display starts and shows nothing until the next reading, 10 minutes later. The cure?", ["Keep the last value (retain)", "Read more often"], 0, "One flag when you publish.")),
      card("Clocks run apart", `<p>A crystal is off by about 20 parts in a million. Two of them can drift apart at 40 ppm. For a light show, a few ms matter.</p>`,
        plain("Two clocks drift apart at 40 ppm. After how many seconds are they 2 ms apart?", 50, "", "0.002 ÷ 0.00004 = <b>50 s</b>. So bring them together about once a minute.")),
      card("Ask for the time", `<p>You ask at t₁. The other hears it at t₂, answers at t₃, you hear it at t₄. If both ways take equally long, the travel time <b>cancels out</b>. That's how NTP sets your phone.</p>`,
        choice("One way takes 30 ms, the other 10. By how much are you wrong?", ["10 ms", "0 ms"], 0, "Half of the difference. You can't notice it from the stamps.")),
      worked("off by how much?", [
        ["I ask at 100 ms (my clock)", meas], ["They hear it at 160 and answer at 162 (their clock)", meas], ["I hear it at 122 (my clock)", meas], ["(60 + 40) ÷ 2 = 50: their clock is 50 ms ahead", sum], ["On the way: 22 − 2 = 20 ms, so 10 each way. Check: 100 + 10 + 50 = 160", sum]]),
      ask(plain("t₁ = 0, t₂ = 35, t₃ = 36, t₄ = 11 ms. By how many ms is the other clock ahead?", 30, "", "((35 − 0) + (36 − 11)) ÷ 2 = (35 + 25) ÷ 2 = <b>30</b>.")),
      card("Fault finding: the light that switches itself", `<p>Now and then your lamp goes on and straight off again. The button sends “toggle” with “at least once”.</p>`,
        choice("The cause?", ["A confirmation got lost, so it came twice", "A loose wire in the lamp"], 0, "Send “on” or “off”, or number the messages and ignore repeats.")),
      practice],
    gens: [
      () => { const o = M.pick([10, 20, 45, 80]), d = M.pick([3, 5, 12]), p = M.pick([1, 2]); const t2 = d + o, t3 = t2 + p, t4 = 2 * d + p; return plain(`t₁ = 0, t₂ = ${t2}, t₃ = ${t3}, t₄ = ${t4} ms. By how many ms is the other clock ahead?`, o, "", `(${t2} + ${t3 - t4}) ÷ 2 = <b>${o}</b>.`); },
      () => { const p = M.pick([10, 20, 40, 50]), m = M.pick([1, 2, 5]); return plain(`Clocks drift apart at ${p} ppm. After how many seconds are they ${m} ms apart?`, m * 1000 / p, "", `${m} ms ÷ ${p} µs a second = <b>${r3(m * 1000 / p)}</b>.`); },
      () => { const a = M.pick([20, 40, 60]), b = M.pick([4, 10, 12]); return plain(`One way takes ${a} ms, the other ${b}. How wrong is your clock, in ms?`, (a - b) / 2, "", `(${a} − ${b}) ÷ 2 = <b>${(a - b) / 2}</b>.`); },
      () => oneOf([["Which message may come twice without harm?", ["Set to 20 °C", "One degree warmer"], 0, "It says how things should be."], ["Which promise may deliver doubles?", ["At least once", "At most once"], 0, "It repeats until it's sure."], ["Who tells others that a device has vanished?", ["The broker, with its last will", "The device itself"], 0, "The device can't any more."]])
    ] });

  // ===== Real-Time Computing and Embedded Systems =====
  G.add("rtc", 1, {
    icon: "🛸", summary: "A robot on Mars kept restarting. The cause: three tasks and one lock.",
    formulas: [
      { f: "R = B + C + Σ ⌈R ÷ Tⱼ⌉ × Cⱼ", says: "Longest answer time: blocked, own work, and all that's more important.", ex: "" },
      { f: "load U = Σ C ÷ T", says: "Above 1, no order in the world will save you.", ex: "4/10 + 8/14 = 0.97" }],
    steps: [
      card("Right, but late", `<p>For an airbag, the right answer after a second is a wrong answer. <b>Real time</b> doesn't mean quick. It means: <b>always</b> before the deadline, even on the worst day.</p>`,
        choice("Which one is better for a motor control?", ["Always 4 ms", "Mostly 1 ms, now and then 30"], 0, "Only the worst case counts.")),
      card("July 1997", `<p>Pathfinder lands on Mars and works. After a few days it starts anew again and again. An important task, the bus manager, missed its deadline. A watchdog saw that and pulled the plug.</p>`,
        choice("Was the watchdog the fault?", ["No, it did its job", "Yes"], 0, "It turned a hidden fault into a visible one.")),
      card("Upside down", `<p>The <b>weather</b> task (low) held the lock. The <b>bus</b> task (high) needed it and waited. Then the <b>radio</b> task (middle) woke up and pushed the weather aside. So the middle one held up the high one, though they'd nothing to do with each other: <b>priority inversion</b>.</p>`,
        choice("How long may the high one have to wait?", ["As long as the middle one likes", "Only while the lock is held"], 0, "That's what makes it so bad: there's no limit.")),
      card("Borrow a rank", `<p>The cure: whoever holds the lock <b>inherits</b> the rank of the most important one waiting for it. Then the middle one can't push in. FreeRTOS does this for a <b>mutex</b>, but not for a plain semaphore.</p>`,
        choice("You guard a display shared by two tasks. What do you take?", ["xSemaphoreCreateMutex", "xSemaphoreCreateBinary"], 0, "They look alike. Only the first one passes on the rank.")),
      card("Fixed or by deadline?", `<p>With <b>fixed</b> ranks, the task with the shortest period comes first. Up to a load of n(2^(1/n) − 1) all is sure to be well: 83% for two, 69% for many. If you always run whoever is <b>due first</b> (EDF), it works up to 100%.</p>`,
        plain("Two tasks: 2 ms every 10, 12 ms every 30. How high is the load, in %?", 60, "", "20 + 40 = <b>60%</b>. Below 83, so fixed ranks are fine.")),
      card("When it's too much", `<p>Above 100%, somebody must lose. With fixed ranks it's always the lowest: you know in advance <b>who</b>. With EDF, anyone can be hit. That's why many builders stay with fixed ranks.</p>`,
        choice("Motor and camera together need 104%. Which plan keeps the motor safe?", ["Fixed ranks, motor first", "Due first"], 0, "The camera drops a picture. Nobody falls down the stairs.")),
      worked("how long does the alarm wait at worst?", [
        ["Alarm: 4 ms of its own work, every 40 ms", mine], ["Weather holds the bus for up to 8 ms", meas], ["Radio: 25 ms, in the middle", mine], ["Without inheriting: 8 + 25 + 4 = 37 ms, or more", sum], ["With it: 8 + 4 = 12 ms at most", sum]]),
      ask(plain("A task works 3 ms and may be blocked for 5. Above it, one of 2 ms runs once in that time. Its longest answer time, in ms?", 10, "", "5 + 3 + 2 = <b>10</b>.")),
      card("Fault finding: only on Tuesdays", `<p>Your robot stops about once a week. In every test, it works.</p>`,
        choice("What helps the most?", ["Log which task held which lock, for how long", "More tests"], 0, "The engineers of Pathfinder had left their trace recorder switched on. After 18 hours in the lab, they saw it.")),
      lab("deg-rtc1", "a robot on Mars", `<p>Watch it go wrong, line by line. Lend a rank. Then load the chip to the brim.</p>`),
      reading("s", "With the borrowed rank: how long does the alarm take at most, in ms?", "ms", 9, 11),
      compare("s", "alarm", 12, "ms", "12 is the worst possible. In your run, the weather had already done 2 of its 8 ms when the alarm came."),
      practice],
    gens: [
      () => { const a = M.pick([[2, 10], [1, 5], [4, 20]]), b = M.pick([[10, 40], [5, 50], [9, 30]]); const u = 100 * (a[0] / a[1] + b[0] / b[1]); return plain(`${a[0]} ms every ${a[1]}, and ${b[0]} ms every ${b[1]}. How high is the load, in %?`, u, "", `${r3(100 * a[0] / a[1])} + ${r3(100 * b[0] / b[1])} = <b>${r3(u)}</b>.`); },
      () => { const c = M.pick([2, 3, 5]), b = M.pick([1, 4, 6]), h = M.pick([1, 2, 3]); return plain(`Own work ${c} ms, blocked up to ${b}, and a more important task of ${h} ms runs once. The longest answer time, in ms?`, c + b + h, "", `${b} + ${c} + ${h} = <b>${c + b + h}</b>.`); },
      () => { const u = M.pick([55, 65, 95, 99, 104, 120]); return choice(`The load is ${u}%. Can “due first” meet all deadlines?`, ["Yes", "No"], u <= 100 ? 0 : 1, "Up to 100%, if the tasks don't block each other."); },
      () => oneOf([["What does a mutex have that a semaphore hasn't?", ["It passes on the rank", "It's quicker"], 0, "That's what Mars needed."], ["What does real time mean?", ["In time, always", "As quick as possible"], 0, "Even on the worst day."], ["What's a good way to make inversion short?", ["Hold locks only briefly", "Give all the same rank"], 0, "Copy the data, let go, then work."]])
    ] });

  G.add("rtc", 2, {
    icon: "⏲️", summary: "How long does this code take at most? Measure it, distrust it, and keep a reserve.",
    formulas: [
      { f: "time = clock ticks ÷ clock rate", says: "At 16 MHz, a tick is 62.5 ns.", ex: "160 ticks = 10 µs" },
      { f: "jitter = longest − shortest", says: "How much a moment wobbles.", ex: "" }],
    steps: [
      card("The longest you've seen", `<p>You time a function 1,000 times: 2.0 to 2.3 ms. Is 2.3 the longest? Only the longest <b>you've seen</b>. The rare branch, the full buffer, the retry: perhaps they never came up.</p>`,
        choice("What do you plan with?", ["The longest seen, plus a reserve", "The mean"], 0, "And try to provoke the bad case on purpose.")),
      card("Count the paths", `<p>Loops with a fixed limit can be counted. <code>while (!ready)</code> has none. Give every wait an <b>end</b>: a time-out.</p>`,
        choice("while (!Serial.available()); — how long does it take at worst?", ["For ever", "1 ms"], 0, "The classic cause of a robot that “just stops”.")),
      card("Helpful, and unreliable", `<p>A <b>cache</b> keeps recent things at hand. A hit takes one tick, a miss into flash dozens. On average that's lovely. For the worst case, think as if it always missed, or put urgent code into RAM (<code>IRAM_ATTR</code> on an ESP32).</p>`,
        plain("1,000 reads, 95% take 1 tick, the rest 41. How many ticks?", 3000, "", "950 + 50 × 41 = 950 + 2,050 = <b>3,000</b>. Without any miss: 1,000.")),
      card("Interrupts steal", `<p>Your function takes 2 ms. In that time, an interrupt of 10 µs comes every 100 µs. It takes 10% of the chip, so your function takes longer, and during that extra time more interrupts come.</p>`,
        plain("2 ms of work, and interrupts take 20% of the time. How long does it take, in ms?", 2.5, "", "2 ÷ (1 − 0.2) = <b>2.5</b>. Not 2.4.")),
      card("A pin tells the truth", `<p>Switch a pin on at the start and off at the end. An oscilloscope or logic analyzer shows each run, and all the odd ones, without slowing the code down like Serial does.</p>`,
        choice("Printing 40 characters at 115,200 baud takes about 3.5 ms. What does that do to your measurement?", ["It ruins it", "Nothing"], 0, "A look that changes what you look at. On an ESP32, use its cycle counter.")),
      card("Heap surprises", `<p>Getting memory with <code>new</code>, <code>malloc</code> or a growing <code>String</code> takes a different time each time, and may fail after a week. In urgent parts: fix all sizes at the start.</p>`,
        choice("Where's a String fine?", ["In setup(), or in a slow menu", "In the motor loop"], 0, "Same rule as for locks: keep urgent paths simple.")),
      worked("a budget for 5 ms", [
        ["Read sensor: longest seen 0.62 ms", meas], ["Work out: 0.35 ms", meas], ["Drive motors: 0.08 ms", meas], ["Sum 1.05, plus 50% reserve: 1.58 ms", sum], ["Interrupts take 10%: 1.58 ÷ 0.9 = 1.75 ms", sum], ["35% of 5 ms. Room for a filter", ""]]),
      ask(plain("480 clock ticks at 240 MHz. How many µs?", 2, "", "480 ÷ 240 = <b>2 µs</b>.")),
      card("Fault finding: every 49 days", `<p>A device runs well for seven weeks, then hangs. The code says <code>if (millis() > next)</code>.</p>`,
        choice("What's behind it?", ["millis() starts again at 0 after 49.7 days", "Heat"], 0, "Write <code>millis() - last >= wait</code>. The subtraction survives the jump.")),
      practice],
    gens: [
      () => { const f = M.pick([16, 48, 160, 240]), n = M.pick([2, 5, 10, 25]); return plain(`${f * n} clock ticks at ${f} MHz. How many µs?`, n, "", `${f * n} ÷ ${f} = <b>${n}</b>.`); },
      () => { const c = M.pick([1, 2, 3, 4]), p = M.pick([10, 20, 25, 50]); return plain(`${c} ms of work, and interrupts take ${p}% of the time. How long does it take, in ms?`, c / (1 - p / 100), "", `${c} ÷ ${1 - p / 100} = <b>${r3(c / (1 - p / 100))}</b>.`); },
      () => { const h = M.pick([90, 95, 98]), m = M.pick([11, 21, 41]); const v = 10 * h + (1000 - 10 * h) * m; return whole(`1,000 reads. ${h}% take 1 tick, the rest ${m}. How many ticks?`, v, `${10 * h} + ${1000 - 10 * h} × ${m} = <b>${v}</b>.`); },
      () => { const a = M.pick([1.9, 2.0, 4.8]), d = M.pick([0.1, 0.3, 1.2]); return plain(`The shortest time was ${a} ms, the longest ${r3(a + d)}. How large is the jitter, in ms?`, d, "", `<b>${d}</b>.`); }
    ] });

  G.add("rtc", 3, {
    icon: "🧯", summary: "Two cores, mixed jobs, and what to do when something fails after all.",
    formulas: [
      { f: "speed-up = 1 ÷ (s + (1 − s) ÷ n)", says: "Amdahl: the part s that can't be shared sets the limit.", ex: "s = 0.2, n = 2 → 1.67" },
      { f: "both fail = p × p", says: "Only if they fail for different reasons.", ex: "" }],
    steps: [
      card("Two cores aren't twice as fast", `<p>An ESP32-S3 has two cores. If a fifth of the work can't be shared, two cores make it 1.67 times as fast, and a thousand cores never more than 5 times.</p>`,
        plain("Half of the work can be shared. How many times as fast do two cores make it?", 1.33, "", "1 ÷ (0.5 + 0.25) = <b>1.33</b>.", { tol: 0.01 })),
      card("Use them to keep apart", `<p>Better than speed: <b>peace</b>. Wi-Fi with its sudden bursts on core 0, your motor loop on core 1. Then neither disturbs the other, as long as they share little.</p>`,
        choice("What still lets one core hold up the other?", ["A lock or memory that both use", "Nothing"], 0, "Pass data through a queue, and keep it small.")),
      card("Half a number", `<p>Core 0 writes x and y of a position. In between, core 1 reads: new x, old y. Such a <b>race</b> shows up once in a million times. Write both under a lock, or put the pair into a queue as one piece.</p>`,
        choice("Is <code>count++</code> safe if both cores do it?", ["No, it's read, add, write", "Yes, it's one line"], 0, "Both read 7, both write 8. One count is gone.")),
      card("What if it fails?", `<p>Decide for each part: what's its <b>safe state</b>? A heater: off. A robot arm: brakes on. A drone: not “motors off”. The safe state must come about <b>by itself</b> if the program hangs.</p>`,
        choice("A relay for a heater. Which wiring is safe if the board dies?", ["It needs current to stay on", "It needs current to go off"], 0, "Without a program, no current, no heat.")),
      card("Three brains", `<p>Planes let several computers work out the same thing and take the <b>majority</b>. It helps against chance faults. If all run the same program, all have the same <b>bug</b>.</p>`,
        choice("What helps against the shared bug?", ["A second, much simpler way to check", "A fourth copy"], 0, "Such as a thermal fuse that knows nothing of your code.")),
      card("Prove it to others", `<p>For machines that can hurt people there are standards, such as IEC 61508. They ask for a list: what can go wrong, how bad, how often, and what's done about it. You can make such a list for a prop in ten minutes.</p>`,
        choice("LED mask: battery gets hot. What stands beside it in your list?", ["Fuse, ready-made pack, can be taken off quickly", "Shouldn't happen"], 0, "Three layers, and only one of them is electronics.")),
      worked("a heated prop glove, thought through", [
        ["Danger: too hot, and the wearer doesn't notice", mine], ["Layer 1: the program holds 38 °C", mine], ["Layer 2: a watchdog restarts a hung program, and heating starts switched off", mine], ["Layer 3: a thermal cut-out at 45 °C in the heater's wire, without any code", sheet], ["If each fails once in 1,000 uses, and for different reasons: once in 10⁹", sum]]),
      ask(plain("20% of the work can't be shared. How many times as fast are 4 cores?", 2.5, "", "1 ÷ (0.2 + 0.8 ÷ 4) = 1 ÷ 0.4 = <b>2.5</b>.")),
      card("Fault finding: the watchdog sleeps", `<p>Your motor task hung, but the watchdog did nothing. It's fed by a timer interrupt.</p>`,
        choice("What's wrong?", ["The interrupt goes on, even if the task hangs", "The watchdog is too slow"], 0, "Feed it where the work gets done, and only if <b>all</b> tasks have reported.")),
      practice],
    gens: [
      () => { const s = M.pick([0.1, 0.2, 0.25, 0.5]), n = M.pick([2, 4, 8]); const v = 1 / (s + (1 - s) / n); return plain(`${100 * s}% of the work can't be shared. How many times as fast are ${n} cores?`, v, "", `1 ÷ (${s} + ${1 - s} ÷ ${n}) = <b>${r3(v)}</b>.`); },
      () => { const s = M.pick([0.05, 0.1, 0.2, 0.25]); return plain(`${100 * s}% of the work can't be shared. How many times as fast can it get at most, with endless cores?`, 1 / s, "", `1 ÷ ${s} = <b>${r3(1 / s)}</b>.`); },
      () => { const a = M.pick([10, 100, 1000]), b = M.pick([20, 50, 1000]); return whole(`One guard fails once in ${a} uses, another, for other reasons, once in ${b}. Both together once in how many?`, a * b, `${a} × ${b} = <b>${a * b}</b>.`); },
      () => oneOf([["What's the safe state of a heater?", ["Off", "Half power"], 0, "And without any help from the program."], ["Three computers run the same buggy program. What does the vote bring?", ["The same wrong answer three times", "The right answer"], 0, "Copies share their bugs."], ["Where do you feed the watchdog?", ["Where the work gets done", "In a timer interrupt"], 0, "Otherwise it guards nothing."]])
    ] });

  // ===== Green Electronics =====
  G.add("grn", 1, {
    icon: "🧾", summary: "Where does the energy really go? Asleep, awake, or long before you switched it on?",
    formulas: [
      { f: "energy a year = W × 8.76 kWh", says: "For anything that's always on.", ex: "1 W → 8.76 kWh" },
      { f: "mean power = Σ power × share of time", says: "Short peaks may matter less than long sleep.", ex: "" }],
    steps: [
      card("Always on", `<p>A year has 8,760 hours. So each watt that never sleeps is 8.76 kWh a year, at 25 to 30p each: more than £2.</p>`,
        plain("A small plug-in supply draws 0.5 W all year. How many kWh?", 4.38, "", "0.5 × 8.76 = <b>4.38</b>.", { tol: 0.005 })),
      card("Asleep or awake?", `<p>A sensor wakes for 0.1 s each minute and draws 300 mW. In between it sleeps at 0.5 mW. Awake: 0.5 mW on average. Asleep: 0.5 mW. <b>Half each</b>. Below that, only a better sleep helps.</p>`,
        plain("30 mW for 1 s in every 100. How many mW is that on average?", 0.3, "", "30 ÷ 100 = <b>0.3</b>.")),
      card("The little leaks", `<p>A development board in deep sleep often draws a hundred times what the chip's datasheet says. The culprits: a power LED (1 to 2 mA), an old regulator (5 mA for an AMS1117), a voltage divider, a sensor left on.</p>`,
        choice("The chip sleeps at 10 µA. The board draws 6 mA. Where do you look first?", ["Regulator and power LED", "The program"], 0, "Pull them off or choose a board made for batteries, such as a XIAO.")),
      card("Slow or in a hurry?", `<p>Is it better to compute slowly at low power, or quickly and then sleep? Usually <b>hurry, then sleep</b>: the board's other parts draw power the whole time that you're awake.</p>`,
        plain("Fast: 60 mW for 1 s. Slow: 25 mW for 4 s. How many mJ does the fast one save?", 40, "", "100 − 60 = <b>40</b>.")),
      card("Radio is dear", `<p>Sending one byte by Wi-Fi costs as much as thousands of sums. So think on the spot and send less: only changes, only means, only alarms.</p>`,
        choice("A temperature hardly changes. What do you send?", ["Only if it moved by 0.3 °C, plus one “I'm alive” an hour", "Each reading"], 0, "The curve looks the same.")),
      card("Measure it", `<p>A multimeter shows sleep or peak, but not both: it's too slow, and its µA range chokes the chip when it wakes up. A <b>power profiler</b> (Nordic PPK2, or a borrowed one) draws the whole curve.</p>`,
        choice("In the µA range, your board restarts at each wake-up. Why?", ["The meter's resistor eats the voltage", "It's broken"], 0, "Bridge the meter with a wire while it's awake.")),
      worked("a year on two AA cells", [
        ["Two AA cells: 2,000 mAh × 3 V = 6 Wh = 21,600 J", sheet], ["Asleep at 50 µW: 50 × 10⁻⁶ × 31.5 million s = 1,577 J a year", sum], ["96 readings a day at 0.03 J: 1,051 J a year", sum], ["Together 2,628 J: 8 years on paper", sum], ["In truth 4 to 5: the cells lose charge by themselves, and the converter takes its share", mine]]),
      ask(plain("How much does 3 W of standby cost in a year, at £0.27 for a kWh? In £.", 7.1, "", "3 × 8.76 = 26.3 kWh. × 0.27 = <b>£7.10</b>.", { tol: 0.01 })),
      card("Fault finding: two weeks in place of a year", `<p>The sketch sleeps as planned, but the battery (2,000 mAh) is empty after two weeks.</p>`,
        choice("What's the mean current, roughly?", ["6 mA", "60 µA"], 0, "2,000 ÷ 336 hours. That's no program. That's a regulator and an LED.")),
      practice],
    gens: [
      () => { const w = M.pick([0.3, 0.5, 1, 2, 5, 8]); return plain(`Something draws ${w} W all year round. How many kWh?`, w * 8.76, "", `${w} × 8.76 = <b>${r3(w * 8.76)}</b>.`); },
      () => { const p = M.pick([60, 100, 300]), t = M.pick([0.1, 0.5, 2]), e = M.pick([60, 100, 600]); return plain(`${p} mW for ${t} s in every ${e} s. How many mW on average?`, p * t / e, "", `${p} × ${t} ÷ ${e} = <b>${r3(p * t / e)}</b>.`); },
      () => { const c = M.pick([1000, 2000, 3000]), i = M.pick([0.05, 0.1, 0.5, 5]); return plain(`${c} mAh, and a mean of ${i} mA. How many days does it last, on paper?`, c / i / 24, "", `${c} ÷ ${i} ÷ 24 = <b>${r3(c / i / 24)}</b>.`); },
      () => { const a = M.pick([60, 80, 120]), ta = M.pick([1, 2]), b = M.pick([20, 30]), tb = M.pick([8, 10]); return plain(`Fast: ${a} mW for ${ta} s. Slow: ${b} mW for ${tb} s. How many mJ does the slow one need?`, b * tb, "", `${b} × ${tb} = <b>${b * tb}</b>. The fast one: ${a * ta}.`); }
    ] });

  G.add("grn", 2, {
    icon: "🪟", summary: "Living from the light of a room: collect little, store it, and spend it wisely.",
    formulas: [
      { f: "P = lux ÷ 120 × area × efficiency", says: "Roughly, for white LED light. For sunlight, about lux ÷ 110.", ex: "" },
      { f: "E = ½ × C × (V₁² − V₂²)", says: "What a capacitor gives between two voltages.", ex: "½ × 2 × (25 − 4.84) = 20.2 J" }],
    steps: [
      card("Your room is dark", `<p>Outside in the sun: 100,000 lux. A bright office: 500. Your sofa at night: 50 to 150. Our eyes hide that. A solar cell doesn't: indoors it gives a few hundred times <b>less</b>.</p>`,
        plain("Sun 100,000 lux, room 200. How many times less light?", 500, "", "100,000 ÷ 200 = <b>500</b>.")),
      card("Another cell", `<p>Garden-lamp cells are made for sun. In dim light, cells of <b>amorphous</b> silicon do better, like those in pocket calculators. 5 × 8 cm at 200 lux give about 0.7 mW at best.</p>`,
        plain("240 lux ÷ 120 × 0.004 m² × 10%. How many mW?", 0.8, "", "2 × 0.004 × 0.1 = 0.0008 W = <b>0.8 mW</b>.")),
      card("Ask it for its best", `<p>Pull too much current and the cell's voltage breaks down. Pull too little, and you waste it. In between is the point of <b>most power</b>. Charging chips such as the BQ25570 or e-peas AEM10941 look for it by themselves, from a few µW up.</p>`,
        choice("Such chips often hold the cell at about 80% of its open voltage. Why not measure all the time?", ["Measuring costs energy too", "It's exact anyway"], 0, "At 100 µW, every look counts.")),
      card("Tank: battery or capacitor?", `<p>A <b>supercapacitor</b> survives a million charges and frost, but holds little and leaks. A battery holds a hundred times more, and wears out. For nights and weekends, a capacitor of a few farads may do.</p>`,
        plain("2 F, from 5 V down to 3 V. How many J?", 16, "", "½ × 2 × (25 − 9) = <b>16</b>.")),
      card("Spend what you earn", `<p>Fixed plans fail: too greedy, and it dies on the first long weekend. Too timid, and full tanks throw light away. So let it look at its tank <b>every hour</b>: full, then more readings. Low, then fewer.</p>`,
        choice("The tank is full at noon, and the sun shines. What's a reading worth now?", ["Nothing: the light would be lost anyway", "As much as at night"], 0, "So this is the time for big jobs.")),
      card("Waking from the dead", `<p>After weeks in a drawer, the tank is at 0 V. Now the chip must start from almost nothing: a <b>cold start</b>. If it switches on too early, it drains the tank at once and starts again, for ever.</p>`,
        choice("The cure?", ["Switch on only well above the voltage where it switches off", "A larger cell"], 0, "Two thresholds. You know that trick from the comparator: hysteresis.")),
      worked("does it add up?", [
        ["Light: 57 lux on average over two weeks, nights included", meas], ["57 ÷ 120 × 0.004 × 0.10 = 190 µW from the cell", sum], ["70% after the charging chip: 133 µW", sheet], ["Sleep and leaks: 15 µA × 3.3 V = 50 µW", sheet], ["83 µW left, 0.30 J an hour: 10 readings of 30 mJ", sum]]),
      ask(plain("100 µW are left over. A reading costs 0.036 J. How many readings an hour?", 10, "", "100 × 10⁻⁶ × 3,600 = 0.36 J. ÷ 0.036 = <b>10</b>.")),
      card("Fault finding: dead every Monday", `<p>It takes 10 readings an hour, exactly what it can afford on average. Yet every long weekend it dies.</p>`,
        choice("Why?", ["The average doesn't come on a dark weekend", "The sum is wrong"], 0, "Average fits, but the tank is too small for that plan. Spend less when it gets low.")),
      lab("deg-grn1", "a sensor that lives from light", `<p>A light curve of eight weeks, a cell, a tank. Write the rule that never runs dry.</p>`),
      reading("s", "The clever plan: how many readings a day?", "", 215, 250),
      compare("s", "readings a day", 240, "", "10 an hour would be 240. It gets almost all of them, and never goes dark."),
      practice],
    gens: [
      () => { const l = M.pick([120, 240, 360, 600]), a = M.pick([20, 40, 60]), e = M.pick([10, 15]); const v = l / 120 * a / 1e4 * e / 100 * 1000; return plain(`${l} lux, a cell of ${a} cm² that uses ${e}%. How many mW? (lux ÷ 120 gives W for each m².)`, v, "", `${l / 120} × ${a / 1e4} × ${e / 100} = <b>${r3(v)} mW</b>.`); },
      () => { const c = M.pick([1, 2, 5, 10]), v = M.pick([[5, 3], [5, 2], [4, 2]]); const e = 0.5 * c * (v[0] ** 2 - v[1] ** 2); return plain(`${c} F, from ${v[0]} V down to ${v[1]} V. How many J?`, e, "", `½ × ${c} × (${v[0] ** 2} − ${v[1] ** 2}) = <b>${r3(e)}</b>.`); },
      () => { const p = M.pick([50, 100, 200]), j = M.pick([0.02, 0.03, 0.06]); return plain(`${p} µW are left over. A reading costs ${j} J. How many an hour?`, p * 0.0036 / j, "", `${r3(p * 0.0036)} J ÷ ${j} = <b>${r3(p * 0.0036 / j)}</b>.`); },
      () => { const e = M.pick([10, 20, 40]), p = M.pick([25, 50, 100]); return plain(`${e} J in the tank, ${p} µW asleep. How many days does it last?`, e / (p * 1e-6) / 86400, "", `${e} ÷ ${r3(p * 0.0864)} J a day = <b>${r3(e / (p * 1e-6) / 86400)}</b>.`); }
    ] });

  G.add("grn", 3, {
    icon: "🔧", summary: "The greenest device is the one you don't have to replace. Making, mending and taking apart.",
    formulas: [
      { f: "CO₂ a year = making ÷ years + use", says: "The longer it lives, the smaller the first part.", ex: "" },
      { f: "electricity: kWh × grid factor", says: "In Britain somewhere near 0.15 to 0.2 kg for a kWh, and falling. Look up this year's.", ex: "" }],
    steps: [
      card("Before you switch it on", `<p>For a phone or a small gadget, most of the CO₂ is spent <b>making</b> it: chips, boards, screens. For a heater or a fridge, using it counts most.</p>`,
        choice("A phone: what helps the most?", ["Use it for two years longer", "Charge it only at night"], 0, "Charging takes only a few kWh a year.")),
      card("Spread it out", `<p>Say a gadget costs 30 kg of CO₂ to make and 2 kg a year to run. After 2 years that's 17 kg a year. After 6 years, 7.</p>`,
        plain("Making: 40 kg. Use: 3 kg a year. It lives 8 years. How many kg a year?", 8, "", "40 ÷ 8 + 3 = <b>8</b>.")),
      card("What dies first", `<p>Mostly not the chips: <b>batteries</b>, connectors, cables, dried-out electrolytic capacitors, and software that nobody updates. Make just those easy to get at.</p>`,
        choice("You build a wrist terminal. What should come out without a soldering iron?", ["The battery", "The chip"], 0, "A plug costs 20p.")),
      card("Kind to batteries", `<p>Lithium cells age by heat, by being full, and by deep cycles. Charging only to 80% can double the number of cycles or more. For a lamp that's always plugged in, that's an easy win.</p>`,
        choice("Your badge lies in a drawer for months. At which charge?", ["About half", "Full"], 0, "Cool, and half full.")),
      card("Heat halves life", `<p>A rule of thumb for electrolytic capacitors: <b>10 °C cooler, twice the life</b>. A capacitor for 2,000 hours at 105 °C lasts far longer at 65.</p>`,
        plain("2,000 hours at 105 °C. How many hours at 65 °C, by the rule?", 32000, "", "Four steps of 10: 2,000 × 2⁴ = <b>32,000</b>, almost four years.")),
      card("Screws, not glue", `<p>For somebody who mends it: screws, a drawing inside the lid, test points with labels, spare parts anyone can buy, the code online. The first one to need it's you, two years from now.</p>`,
        choice("Which label helps the most in two years?", ["“5 V in, max 2 A, code: github…”", "“v2 final new”"], 0, "Write to somebody who has forgotten everything.")),
      card("The end", `<p>Electronics don't belong in the household bin: tip or shop take them back. Batteries go separately, with their poles <b>taped</b>: lithium cells start fires in bin lorries.</p>`,
        choice("An old board from your box: what first?", ["Take off parts and sockets that you can use", "Bin it"], 0, "Reuse, then mend, then recycle.")),
      worked("a new lamp, or mend the old one?", [
        ["Old: 8 W, 3 hours a day: 8.8 kWh a year", sum], ["New: 5 W: 5.5 kWh a year. Saves 3.3 kWh", sum], ["At 0.18 kg for a kWh: 0.6 kg of CO₂ a year", mine], ["Making a new one: roughly 5 kg (a guess)", mine], ["5 ÷ 0.6 = more than 8 years to break even. Mend it", sum]]),
      ask(plain("A new one saves 20 kWh a year at 0.2 kg each. Making it costs 24 kg. After how many years does it pay off?", 6, "", "20 × 0.2 = 4 kg a year. 24 ÷ 4 = <b>6</b>.")),
      card("Fault finding: “eco” on the box", `<p>“Now 30% less plastic! Climate neutral!” No number, no source, and the battery is glued in.</p>`,
        choice("What do you ask?", ["Compared to what, how measured, and can I mend it?", "Where can I buy it?"], 0, "The same questions as for every number in this app.")),
      practice],
    gens: [
      () => { const m = M.pick([20, 30, 60]), y = M.pick([2, 4, 5, 10]), u = M.pick([1, 2, 4]); return plain(`Making: ${m} kg. Use: ${u} kg a year. It lives ${y} years. How many kg a year?`, m / y + u, "", `${m} ÷ ${y} + ${u} = <b>${r3(m / y + u)}</b>.`); },
      () => { const h = M.pick([1000, 2000, 5000]), t = M.pick([1, 2, 3, 4]); return whole(`${h} hours at 105 °C. How many at ${105 - 10 * t} °C, by the 10-degree rule?`, h * 2 ** t, `${h} × 2^${t} = <b>${h * 2 ** t}</b>.`); },
      () => { const k = M.pick([10, 20, 50]), m = M.pick([6, 12, 30]); return plain(`A new device saves ${k} kWh a year at 0.2 kg each. Making it costs ${m} kg. After how many years does it pay off?`, m / (k * 0.2), "", `${m} ÷ ${r3(k * 0.2)} = <b>${r3(m / (k * 0.2))}</b>.`); },
      () => oneOf([["What usually fails first?", ["Battery and connectors", "Resistors"], 0, "So make those easy to swap."], ["Where does an old lithium cell go?", ["To a collection point, poles taped", "Into the household bin"], 0, "It can start a fire."], ["How do you store a lithium battery for months?", ["About half full, and cool", "Full, and warm"], 0, "Full and warm ages it fastest."]])
    ] });
})();
