// Degree, Year 1: Programming for Engineers (six units). Step format: see maths-data.js.
(function () {
  const M = EB.M, G = EB.DEGREE, r3 = (x) => M.round(x, 3);
  const sum = "🧮 worked out", pick = "🎯 your choice";
  const plain = (q, a, working, more) => Object.assign({ kind: "plain", q, a, unit: "", tol: 0.01, working }, more || {});
  const whole = (q, a, working) => ({ kind: "plain", q, a, unit: "", exact: true, working });
  const choice = (q, options, answer, why) => ({ kind: "choice", q, options, answer, why });
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const code = (s) => `<pre class="sb-mono" style="overflow-x:auto;white-space:pre">${esc(s)}</pre>`, c = (s) => `<code>${esc(s)}</code>`;
  const lab = (id, title, html) => ({ t: "card", title: `Lab: ${title}`, html: `${html}<p><a class="btn" href="${G.buildHref(id)}">🛠️ Open the step-by-step build</a></p><p class="hint">Write your own version first. The finished program stays hidden until you ask for it.</p>` });
  const practice = { t: "practice", title: "Problem sheet" };

  // ---------- Unit 1 ----------
  G.add("prg", 1, {
    icon: "⌨️", summary: "Store a number, make a decision, repeat something, and never trust what the user types.",
    formulas: [
      { f: "7 / 2 = 3 · 7 % 2 = 1 · 7.0 / 2 = 3.5", says: "Whole numbers divide into whole numbers.", ex: "Put a .0 on one of them to keep the fraction" },
      { f: "for (int i = 0; i < n; i++)", says: "Runs n times, with i from 0 to n − 1.", ex: "n = 5: 0, 1, 2, 3, 4" },
      { f: "&& and · || or · ! not · == equal", says: "= stores a value. == asks a question.", ex: "if (volts > 3 && volts < 5)" }],
    steps: [
      { t: "card", title: "A type is a promise", html: `<p>C++ wants to know what kind of thing each variable holds. That lets the compiler find mistakes before your program ever runs.</p><ul><li>${c("int")}: whole numbers. At least 16 bits: 32 on a PC and 16 on an Uno.</li><li>${c("double")}: fractions, to about 15 digits. (On an Uno it's the same as float, about 7.)</li><li>${c("bool")}: true or false.</li><li>${c("string")}: text. ${c("char")}: a single letter.</li></ul>${code("double volts = 4.7;\nint pin = 13;\nbool on = true;")}`,
        q: choice("Which type fits a resistor's tolerance, such as 0.05?", ["int", "double", "bool"], 1, "An int would store 0.") },
      { t: "card", title: "The whole-number trap", html: `<p>${c("5 / 2")} is <b>2</b>. Two ints give an int, and the fraction is thrown away, not rounded. ${c("5 % 2")} is what's left over: 1.</p><p>So ${c("double half = 1 / 2;")} stores 0. The division happens first, and only then does the result become a double. Write ${c("1.0 / 2")}.</p>`,
        q: whole("What does 17 / 5 give, with two ints?", 3, "17 ÷ 5 = 3.4, and the .4 is thrown away: <b>3</b>.") },
      { t: "ask", q: whole("What does 17 % 5 give?", 2, "5 goes in 3 times, and 17 − 15 = <b>2</b> is left.") },
      { t: "card", title: "Decisions", html: `${code('if (milliamps > 20) {\n    cout << "Too much\\n";\n} else if (milliamps > 5) {\n    cout << "Good\\n";\n} else {\n    cout << "Dim\\n";\n}')}<p>The first true one wins, and the rest are skipped. So the order matters.</p><p class="hint">${c("if (x = 5)")} is a famous bug. It stores 5 and then counts as true. Turn on warnings (-Wall) and the compiler tells you.</p>`,
        q: choice("With milliamps = 25, what gets printed?", ["Too much", "Too much, then Good", "Good"], 0, "25 is also more than 5, but the first match ends it.") },
      { t: "worked", title: "Worked example: follow a loop by hand", lines: [
        [c("int total = 0;"), ""], [c("for (int i = 1; i <= 4; i++) total += i * i;"), ""], ["i = 1: total = 1", sum], ["i = 2: total = 1 + 4 = 5", sum], ["i = 3: total = 5 + 9 = 14", sum], ["i = 4: total = 14 + 16 = <b>30</b>", sum], ["i = 5: 5 <= 4 is false, so it stops", sum], ["Doing this on paper finds more bugs than staring at the screen.", ""]] },
      { t: "card", title: "People type anything", html: `${code('double volts;\nif (!(cin >> volts)) {\n    cout << "That isn\'t a number.\\n";\n    return 1;\n}')}<p>${c("cin >> volts")} can be asked whether it worked. If you don't ask, your program carries on with nonsense.</p><p>Check three things: is it a number at all, is it in a sensible range, and does it make sense <b>together</b> with the others?</p>`,
        q: choice("Supply 5 V, LED 6 V. Both are fine as numbers. What should a resistor calculator do?", ["Give the negative answer", "Say that the LED won't light, and stop", "Swap them round"], 1, "Each number is fine alone. Together they're impossible.") },
      { t: "card", title: "Fault finding: 0 volts, always", html: `${code("int reading = 512;\ndouble volts = reading / 1023 * 5.0;")}`,
        q: choice("volts is 0 for every reading below 1023. Why?", ["5.0 is wrong", "reading / 1023 is worked out first, with ints, and gives 0", "reading is too big"], 1, "Write reading * 5.0 / 1023. Now the first step uses a double.") },
      lab("deg-g1", "a resistor calculator", `<p>Write a program that asks for three numbers, refuses nonsense, and picks a resistor you can actually buy.</p>`),
      { t: "measure", id: "r", ask: "Supply 9 V, LED 2 V, 15 mA. Which resistor does your program tell you to buy, in ohms?", unit: "", min: 300, max: 700 },
      { t: "compare", label: "resistor to buy", pred: () => 470, meas: (v) => v.r, unit: "", explain: "7 V ÷ 15 mA = 467 Ω, and the next one up is 470 Ω. Going up keeps the current at or below what you asked for." },
      practice],
    gens: [
      () => { const a = M.int(11, 60), b = M.int(3, 9); return whole(`ints: ${a} / ${b} = ?`, Math.floor(a / b), `${a} ÷ ${b} = ${r3(a / b)}, cut down to <b>${Math.floor(a / b)}</b>.`); },
      () => { const b = M.int(3, 9), a = M.int(2, 9) * b + M.int(1, b - 1); return whole(`ints: ${a} % ${b} = ?`, a % b, `${b} × ${Math.floor(a / b)} = ${a - a % b}, and <b>${a % b}</b> is left.`); },
      () => { const n = M.int(3, 7), k = M.int(2, 5); let t = 0; for (let i = 0; i < n; i++) t += i * k; return whole(`int t = 0; for (int i = 0; i < ${n}; i++) t += i * ${k}; What's t at the end?`, t, `i runs from 0 to ${n - 1}. ${k} × (0 + 1 + … + ${n - 1}) = <b>${t}</b>.`); },
      () => { const a = M.int(1, 9), s = M.int(2, 4), n = a + s * M.int(3, 6); let k = 0; for (let i = a; i < n; i += s) k++; return whole(`How many times does this run? for (int i = ${a}; i < ${n}; i += ${s})`, k, `(${n} − ${a}) ÷ ${s} = <b>${k}</b>.`); },
      () => { const v = M.int(1, 30), a = v > 5 && v < 20, w = M.pick([0, 1]); return choice(w ? `x = ${v}. Is (x <= 5 || x >= 20) true?` : `x = ${v}. Is (x > 5 && x < 20) true?`, ["true", "false"], (w ? !a : a) ? 0 : 1, `x > 5 is ${v > 5} and x < 20 is ${v < 20}.`); }
    ] });

  // ---------- Unit 2 ----------
  G.add("prg", 2, {
    icon: "✅", summary: "Break a program into pieces with one job each, and let the computer check them for you.",
    formulas: [
      { f: "returnType name(type a, type b) { return …; }", says: "Values in, one value out.", ex: "double power(double v, double i)" },
      { f: "f(T x) copies · f(T& x) uses yours · f(const T& x) only looks", says: "Three ways to pass something in.", ex: "Use const T& for anything big" },
      { f: "Floats: fabs(a − b) <= tolerance", says: "Never test them with ==.", ex: "0.1 + 0.2 isn't exactly 0.3" }],
    steps: [
      { t: "card", title: "One job each", html: `${code("double parallel(double a, double b) {\n    return a * b / (a + b);\n}\n\ncout << parallel(1000, 2200);")}<p>A good function does one thing, and its name says what. If you need the word “and” to describe it, it's probably two functions.</p>`,
        q: choice("Which is easiest to test?", ["A function that asks for input, works something out and prints it", "A function that takes numbers and returns a number"], 1, "A test can call it a thousand times and nobody has to type or read anything.") },
      { t: "ask", q: whole("What does parallel(100, 100) return?", 50, "100 × 100 ÷ 200 = <b>50</b>.") },
      { t: "card", title: "Copies and originals", html: `${code("void add1(int x)  { x++; }   // changes its own copy\nvoid add2(int& x) { x++; }   // changes yours")}<p>By default a function gets a <b>copy</b>. With ${c("&")} it gets a <b>reference</b>: another name for your own variable.</p><p>${c("const string&")} means “don't copy it, and I promise not to change it”.</p>`,
        q: whole("int n = 5; add1(n); add2(n); add2(n); What's n now?", 7, "add1 only changes a copy. The two add2 calls make it <b>7</b>.") },
      { t: "card", title: "Test first", html: `<p>Write the tests <b>before</b> the function. It sounds backwards, but it makes you decide what “right” means while you still have an open mind.</p><p>Look for the edges: nothing at all, zero, negative, the smallest, the biggest, and rubbish.</p>${code('check("4k7", close(parse("4k7"), 4700));\ncheck("empty is refused", isnan(parse("")));')}`,
        q: choice("A function gives the largest number in a list. Which test is the most likely to find a bug?", ["{1, 2, 3}", "{−5, −2, −9}", "{10, 20, 30}"], 1, "Many people start with “largest = 0”. A list of negatives catches that at once.") },
      { t: "worked", title: "Worked example: why floats need a tolerance", lines: [
        [c("0.1 + 0.2 == 0.3") + " is <b>false</b>", ""], ["In binary, 0.1 goes on for ever, as ⅓ does in decimals. So it's rounded.", ""], ["The two sides differ by about 5.6 × 10⁻¹⁷", sum], ["Ask in place of that: " + c("fabs(a - b) <= 1e-9 * fabs(b)"), pick], ["The tolerance grows with the number, so it works for nanofarads and for megaohms", sum]] },
      { t: "card", title: "Say no properly", html: `<p>What should a function return if it can't do its job? Not 0: that looks like a real answer. Options:</p><ul><li>${c("NAN")}, “not a number”, for a function that returns a double. Ask with ${c("isnan(x)")}.</li><li>${c("throw runtime_error(\"why\")")}, and let the caller ${c("catch")} it.</li><li>A bool for “did it work?”, and the answer through a reference. This is usual on small chips.</li></ul>`,
        q: choice("double x = NAN; Is x == x true?", ["Yes, of course", "No"], 1, "NAN isn't equal to anything, itself included. That's why isnan() exists.") },
      { t: "card", title: "Fault finding: it worked yesterday", html: `<p>You make one function faster. All the programs that use it still run. A week later you find that one of them has been giving slightly wrong answers.</p>`,
        q: choice("What would have caught it the same minute?", ["More comments", "Running your tests after every change", "A faster computer"], 1, "This is called a regression. Every time you fix a bug, add a test for it, and it can never come back unseen.") },
      lab("deg-g2", "a unit converter with tests", `<p>Here are 18 tests, and nearly all of them fail. Write the two functions that make them pass.</p>`),
      { t: "measure", id: "n", ask: "How many of the 18 tests fail before you write anything?", unit: "", min: 8, max: 18 },
      { t: "compare", label: "failing at the start", pred: () => 14, meas: (v) => v.n, unit: "", explain: "Only 14, because the empty function returns NAN and so it “refuses” all four bad inputs. A passing test only means something if you've seen it fail." },
      practice],
    gens: [
      () => { const [a, b] = M.pick([[100, 300], [200, 200], [600, 300], [1000, 1000], [60, 30], [120, 60]]); return plain(`double parallel(double a, double b) returns a * b / (a + b). What's parallel(${a}, ${b})?`, a * b / (a + b), `${a * b} ÷ ${a + b} = <b>${r3(a * b / (a + b))}</b>.`); },
      () => { const n = M.int(3, 20), k = M.int(1, 3), j = M.int(1, 3); return whole(`void f(int x) { x += 10; } void g(int& x) { x += 2; } n is ${n}. You call f(n) ${k} time${k > 1 ? "s" : ""} and g(n) ${j} time${j > 1 ? "s" : ""}. What's n?`, n + 2 * j, `f changes only its copy. ${n} + 2 × ${j} = <b>${n + 2 * j}</b>.`); },
      () => { const a = M.int(2, 6), b = M.int(2, 6); return whole(`int twice(int x) { return 2 * x; } int f(int a, int b) { return twice(a) + twice(twice(b)); } What's f(${a}, ${b})?`, 2 * a + 4 * b, `${2 * a} + ${4 * b} = <b>${2 * a + 4 * b}</b>.`); },
      () => { const [q, o, a, w] = M.pick([["Which signature promises not to change your string, and doesn't copy it?", ["string s", "string& s", "const string& s"], 2, "const is the promise and & avoids the copy."], ["Your average() function gets an empty list. What's the best thing to do?", ["Return 0", "Say clearly that it can't be done", "Return the last average"], 1, "0 looks like a real answer."], ["Which test for doubles is safest?", ["a == b", "fabs(a - b) < 1e-9 * fabs(b)", "(int)a == (int)b"], 1, "Rounding makes exact equality unreliable."]]); return choice(q, o, a, w); },
      () => { const n = M.int(3, 6); let f = 1; for (let i = 2; i <= n; i++) f *= i; return whole(`int f(int n) { if (n <= 1) return 1; return n * f(n - 1); } What's f(${n})?`, f, `${Array.from({ length: n }, (_, i) => n - i).join(" × ")} = <b>${f}</b>. A function that calls itself is recursive.`); }
    ] });

  // ---------- Unit 3 ----------
  G.add("prg", 3, {
    icon: "📦", summary: "Keep things that belong together in one place, and send them down a wire as bytes.",
    formulas: [
      { f: "T a[n]: a[0] to a[n − 1]", says: "Counting starts at 0.", ex: "int a[5] has no a[5]" },
      { f: "two bytes → number: high << 8 | low", says: "The way back: >> 8 and & 0xFF.", ex: "0x0E, 0x80 → 3,712" },
      { f: "checksum = b₀ ^ b₁ ^ b₂ …", says: "XOR of all bytes. Catches any single flipped bit.", ex: "AA ^ 07 ^ FF = 52" }],
    steps: [
      { t: "card", title: "Arrays", html: `${code("int readings[5] = {512, 498, 530, 505, 511};\nreadings[0]        // 512, the first\nreadings[4]        // 511, the last")}<p>An array is a row of boxes, numbered from <b>0</b>. C++ does <b>not</b> check the number. ${c("readings[5]")} quietly reads, or worse, writes, whatever is next in memory.</p><p>On a PC, use ${c("vector<int>")}. It can grow, it knows its size, and ${c(".at(i)")} does check.</p>`,
        q: whole("What's the last valid index of int a[12]?", 11, "0 to <b>11</b>.") },
      { t: "card", title: "Structs", html: `${code("struct Reading {\n    byte id;\n    int tenths;             // -53 means -5.3 C\n    byte humidity;\n    unsigned int millivolts;\n};\nReading r = {7, -53, 81, 3712};\nr.tenths")}<p>Things that belong together travel together. You can pass one to a function, return one, and make an array of them.</p><p class="hint">Storing tenths in an int keeps the exact value in 2 bytes. A float takes 4.</p>`,
        q: choice("Why keep millivolts, and not volts in a float?", ["It's easier to read", "Exact steps in half the space", "Floats can't be sent"], 1, "Many sensors and radios do this. The unit in the name stops mix-ups.") },
      { t: "worked", title: "Worked example: a number in two bytes", lines: [
        ["Send 3,712 mV. In hex that's 0x0E80.", ""], ["High byte: 3712 >> 8 = 14 = <b>0x0E</b>", sum], ["Low byte: 3712 & 0xFF = 128 = <b>0x80</b>", sum], ["At the other end: 0x0E << 8 = 3,584", sum], ["3,584 | 128 = <b>3,712</b> ✓", sum], ["Both ends must agree which byte comes first. “Big end first” is usual on networks. Most processors store the small end first.", pick]] },
      { t: "ask", q: whole("High byte 0x02, low byte 0x10. What's the number, in decimal?", 528, "2 × 256 + 16 = <b>528</b>.") },
      { t: "card", title: "Don't just send the struct", html: `<p>Can't you send the struct's bytes as they are in memory? It works until the two ends differ:</p><ul><li>An int is 2 bytes on an Uno and 4 on an ESP32.</li><li>The compiler may leave gaps between fields (<b>padding</b>) so that they line up.</li><li>The byte order can be different.</li></ul><p>Write each byte yourself and none of that matters.</p>`,
        q: choice("On an ESP32, struct { uint8_t a; uint32_t b; } usually takes how many bytes?", ["5", "8", "4"], 1, "b has to start at a multiple of 4, so 3 bytes are left empty after a.") },
      { t: "card", title: "Did it arrive in one piece?", html: `<p>A <b>start byte</b> says where a message begins. A <b>checksum</b> says whether it was damaged.</p><p>XOR all the bytes. If one bit flips, the result changes, always. If two bits in the same column flip, they cancel out, and it's fooled. A <b>CRC</b> mixes the bits much better, and catches all double flips in short messages. Real protocols use one.</p>`,
        q: whole("Checksum by XOR: 0x0F ^ 0x05. What's the result in decimal?", 10, "0000 1111 ^ 0000 0101 = 0000 1010 = <b>10</b>.") },
      { t: "card", title: "Text is an array as well", html: `<p>In plain C, text is an array of char with a <b>zero</b> at the end. "OK" takes <b>3</b> bytes. Forget room for the zero and the next function to print it runs on through memory.</p><p>C++'s ${c("string")} looks after that for you. On a small chip, avoid gluing Strings together in a loop: it leaves holes in the memory.</p>`,
        q: whole("How many bytes does char s[] = \"HELLO\" take?", 6, "5 letters and the zero: <b>6</b>.") },
      { t: "card", title: "Fault finding: the wrong variable changes", html: `${code("int data[4];\nint total = 0;\nfor (int i = 0; i <= 4; i++) data[i] = i;")}<p>After the loop, total is sometimes 4.</p>`,
        q: choice("What happened?", ["total was never set", "i <= 4 writes data[4], which isn't yours, and it may be where total lives", "A chip fault"], 1, "It's called a buffer overflow, and it's one of the commonest security holes there are. Use < and not <=.") },
      lab("deg-g3", "a packed sensor message", `<p>Pack a sensor reading into 8 bytes, then damage it on purpose, thousands of times, and count what gets past your checksum.</p>`),
      { t: "measure", id: "f", ask: "With 2 bits flipped, how many of 1,000 damaged messages got through?", unit: "", min: 50, max: 125 },
      { t: "compare", label: "wrong ones accepted", pred: () => 83, meas: (v) => v.f, unit: "", explain: "About 1 in 12. Both flips have to be in the same column, and in none of the start byte: 168 of the 2,016 possible pairs. That's 83 in 1,000." },
      practice],
    gens: [
      () => { const h = M.int(1, 15), l = M.int(1, 255); return whole(`High byte ${h}, low byte ${l}. What number do they make?`, h * 256 + l, `${h} × 256 + ${l} = <b>${h * 256 + l}</b>.`); },
      () => { const n = M.int(300, 5000); return whole(`What's ${n} >> 8 (the high byte), in decimal?`, n >> 8, `${n} ÷ 256 = ${r3(n / 256)}, cut down to <b>${n >> 8}</b>.`); },
      () => { const a = M.int(1, 15), b = M.pick([1, 2, 4, 8, 3, 5]), x = a ^ b; return x ? whole(`What's ${a} ^ ${b} (XOR), in decimal?`, x, `${a.toString(2).padStart(4, "0")} ^ ${b.toString(2).padStart(4, "0")} = ${x.toString(2).padStart(4, "0")} = <b>${x}</b>.`) : whole("What's 9 ^ 5 (XOR), in decimal?", 12, "1001 ^ 0101 = 1100 = <b>12</b>."); },
      () => { const w = M.pick(["OK", "READY", "ON", "ERROR", "TEMP"]); return whole(`How many bytes does char s[] = "${w}" take?`, w.length + 1, `${w.length} letters and the zero at the end: <b>${w.length + 1}</b>.`); },
      () => { const a = [M.int(1, 9), M.int(1, 9), M.int(1, 9), M.int(1, 9)], i = M.int(0, 2); return whole(`int a[] = {${a.join(", ")}}; What's a[${i}] + a[${i + 1}]?`, a[i] + a[i + 1], `Counting from 0: ${a[i]} + ${a[i + 1]} = <b>${a[i] + a[i + 1]}</b>.`); }
    ] });

  // ---------- Unit 4 ----------
  G.add("prg", 4, {
    icon: "📍", summary: "Every variable has an address. Learn to use it, and you can talk to hardware.",
    formulas: [
      { f: "&x = the address of x · *p = what's at address p", says: "Two halves of one idea.", ex: "int* p = &x; *p = 5; now x is 5" },
      { f: "a[i] is *(a + i)", says: "An array's name is the address of its first box.", ex: "a[2] = *(a + 2)" },
      { f: "p + 1 moves by sizeof(*p) bytes", says: "To the next item, not the next byte.", ex: "int* on a PC: 4 bytes on" }],
    steps: [
      { t: "card", title: "Addresses", html: `${code("int x = 42;\nint* p = &x;      // p holds the ADDRESS of x\ncout << *p;       // 42: what's AT that address\n*p = 7;           // now x is 7")}<p>Memory is one long street of bytes, and each has a number. A <b>pointer</b> is a variable that holds such a number.</p><p>${c("&")} asks “where does it live?” ${c("*")} says “go there”.</p>`,
        q: whole("int a = 3, b = 8; int* p = &a; *p = b; p = &b; *p = 1; What's a now?", 8, "*p = b puts 8 into a. Then p moves to b, and b becomes 1. a stays <b>8</b>.") },
      { t: "card", title: "Arrays and pointers", html: `${code("int a[] = {10, 20, 30};\nint* p = a;       // same as &a[0]\n*(p + 2)          // 30\np++;              // now it points at 20")}<p>${c("p + 1")} moves on by one <b>item</b>, however many bytes that is.</p>`,
        q: whole("int a[] = {4, 7, 9, 2}; int* p = a + 1; What's *p + *(p + 2)?", 9, "*p is 7 and *(p + 2) is a[3] = 2: <b>9</b>.") },
      { t: "ask", q: whole("On a PC an int takes 4 bytes. p holds address 1000. What address is p + 3?", 1012, "3 × 4 = 12: <b>1012</b>.") },
      { t: "worked", title: "Worked example: reverse an array where it stands", lines: [
        ["Two pointers: one on the first box and one on the last", pick], ["Swap what they point at. Move both inwards. Stop when they meet.", ""], ["1 2 3 4 5 → swap ends → 5 2 3 4 1", sum], ["→ swap the next two → 5 4 3 2 1", sum], ["Now they meet in the middle, so stop", sum], ["No second array needed. On a chip with 2 KB of memory, that matters.", ""]] },
      { t: "card", title: "Bits, with masks", html: `<table class="mini"><tr><td>Set bit n</td><td>${c("x |= (1 << n)")}</td></tr><tr><td>Clear bit n</td><td>${c("x &= ~(1 << n)")}</td></tr><tr><td>Flip bit n</td><td>${c("x ^= (1 << n)")}</td></tr><tr><td>Test bit n</td><td>${c("if (x & (1 << n))")}</td></tr></table><p>Going through a byte from the top bit down is one loop: ${c("for (byte mask = 0x80; mask; mask >>= 1)")}.</p>`,
        q: whole("x = 0101 0000. After x |= (1 << 1), what is it in decimal?", 82, "0101 0010 = 64 + 16 + 2 = <b>82</b>.") },
      { t: "card", title: "Where hardware comes in", html: `${code("volatile uint8_t* portb = (volatile uint8_t*)0x25;\n*portb |= (1 << 5);     // pin 13 goes high")}<p>On an Uno, address 0x25 <b>is</b> port B. Writing there moves real voltages. Every library you've ever used ends in lines like these.</p><p>${c("volatile")} tells the compiler that something other than your code can change it, or cares about it, so it must never skip a read or a write.</p>`,
        q: choice("You wait with while (!(*status & 1)); and leave out volatile. What may happen?", ["Nothing changes", "The compiler reads it once and then loops for ever", "It runs faster and works"], 1, "As far as it can see, nothing in the loop changes *status.") },
      { t: "card", title: "Stack, heap, and who cleans up", html: `<p>Ordinary variables live on the <b>stack</b> and vanish when their function ends. ${c("new")} takes memory from the <b>heap</b>, and it stays until you ${c("delete")} it. Forget, and it <b>leaks</b>. Do it twice, and the program breaks.</p><p>In modern C++ you hardly ever write new. ${c("vector")}, ${c("string")} and ${c("unique_ptr")} clean up by themselves.</p>`,
        q: choice("int* f() { int x = 5; return &x; } What's wrong?", ["Nothing", "x is gone when f ends, so the address points at nothing useful", "x should be a double"], 1, "It's a dangling pointer. It may even seem to work, until the memory gets used again.") },
      lab("deg-e1", "drive a shift register, bit by bit", `<p>Three pins, eight LEDs and no library. Send patterns with pointers and masks alone.</p>`),
      { t: "measure", id: "k", ask: "How many clock pulses does it take to send one byte?", unit: "", min: 1, max: 20 },
      { t: "compare", label: "clock pulses", pred: () => 8, meas: (v) => v.k, unit: "", explain: "One for each bit, then one latch pulse to show them all together. Three chips in a row need 24, and still only three pins." },
      practice],
    gens: [
      () => { const a = [M.int(1, 9), M.int(1, 9), M.int(1, 9), M.int(1, 9), M.int(1, 9)], k = M.int(0, 2), j = M.int(1, 2); return whole(`int a[] = {${a.join(", ")}}; int* p = a + ${k}; What's *(p + ${j})?`, a[k + j], `That's a[${k + j}] = <b>${a[k + j]}</b>.`); },
      () => { const s = M.pick([["char", 1], ["int", 4], ["double", 8]]), b = M.int(10, 40) * 100, k = M.int(2, 6); return whole(`A ${s[0]} takes ${s[1]} byte${s[1] > 1 ? "s" : ""}. p is a ${s[0]}* that holds ${b}. What address is p + ${k}?`, b + k * s[1], `${b} + ${k} × ${s[1]} = <b>${b + k * s[1]}</b>.`); },
      () => { const x = M.int(1, 100), y = M.int(1, 100); return whole(`int x = ${x}, y = ${y}; int* p = &x; *p += y; What's x?`, x + y, `p points at x, so x = ${x} + ${y} = <b>${x + y}</b>.`); },
      () => { const x = M.int(16, 255), n = M.int(0, 7); return choice(`x is ${x.toString(2).padStart(8, "0")}. Is (x & (1 << ${n})) true?`, ["Yes", "No"], x >> n & 1 ? 0 : 1, `Bit ${n}, counting from 0 on the right, is ${x >> n & 1}.`); },
      () => { const x = M.int(1, 60), n = M.int(0, 5), y = x ^ (1 << n); return y ? whole(`x is ${x.toString(2).padStart(8, "0")}. After x ^= (1 << ${n}), what is it in decimal?`, y, `${y.toString(2).padStart(8, "0")} = <b>${y}</b>.`) : whole("x is 00000101. After x ^= (1 << 1), what is it in decimal?", 7, "00000111 = <b>7</b>."); },
      () => { const n = M.int(2, 5); return whole(`${n} shift registers in a chain. How many clock pulses does it take to fill them all?`, 8 * n, `8 × ${n} = <b>${8 * n}</b>.`); }
    ] });

  // ---------- Unit 5 ----------
  G.add("prg", 5, {
    icon: "🧱", summary: "Put data and the code that looks after it in one box, then make as many boxes as you like.",
    formulas: [
      { f: "class Name { public: … private: … };", says: "public is the front panel. private is what's behind it.", ex: "Button b(2); b.update();" },
      { f: "Name(type a) : a(a) { }", says: "The constructor sets the starting values.", ex: "Led(byte pin) : pin(pin) { }" },
      { f: "class B : public A · virtual", says: "One interface, many kinds.", ex: "Sensor* s: a thermometer or a light sensor" }],
    steps: [
      { t: "card", title: "From struct to class", html: `<p>A button needs a pin, its last state and a time. Three buttons need three of each, and you'd copy the same code three times.</p>${code("class Led {\npublic:\n    Led(byte pin) : pin(pin) { }\n    void begin() { pinMode(pin, OUTPUT); }\n    void set(bool on) { lit = on; digitalWrite(pin, on); }\nprivate:\n    byte pin;\n    bool lit = false;\n};\n\nLed red(8), green(9);")}<p>The class is the drawing. ${c("red")} and ${c("green")} are two <b>objects</b> made from it, each with its own pin and state.</p>`,
        q: choice("red.set(true) runs. What's green's lit?", ["true", "false"], 1, "Each object has its own copy of the data.") },
      { t: "card", title: "Keep it private", html: `<p>If anyone can change ${c("lit")} directly, it can say “on” while the LED is off. With ${c("private")}, the only way in is ${c("set()")}, and that always does both.</p><p>A class's job is to keep its own data <b>true</b>. Also, you can rewrite the inside later and nobody who uses it will notice.</p>`,
        q: choice("Which line will the compiler refuse?", ["red.set(true);", "red.lit = true;", "red.begin();"], 1, "lit is private.") },
      { t: "card", title: "Constructors", html: `<p>The <b>constructor</b> has the same name as the class and runs when the object is made. ${c(": pin(pin)")} stores what you passed in.</p><p class="hint">On an Arduino, global objects are made before the board is fully set up. So only store things there, and touch the hardware in a begin() that you call from setup(). That's why nearly every library has one.</p>`,
        q: choice("Where does pinMode() belong?", ["In the constructor", "In begin()", "In loop()"], 1, "By then the board is ready.") },
      { t: "worked", title: "Worked example: design a Button from the outside in", lines: [
        ["Write the code you <b>wish</b> you could write:", pick], [c("if (b.update() == Button::SHORT_PRESS) led.toggle();"), ""], ["So update() must return an event, and must never wait", sum], ["What does it have to remember? The pin, the raw level and when it last changed, the steady level, and when the press began", sum], ["All of that is private. The user sees one function.", sum], ["Two buttons: " + c("Button buttons[] = {Button(2), Button(3)};") + " and no code was copied", sum]] },
      { t: "ask", q: whole("Class Led has a byte and two bools, and an Uno packs them with no gaps. How many bytes do 10 Led objects take?", 30, "3 bytes × 10 = <b>30</b>. The functions exist only once.") },
      { t: "card", title: "One plug, many devices", html: `${code("class Sensor {\npublic:\n    virtual float read() = 0;\n    virtual ~Sensor() { }\n};\nclass Lm35 : public Sensor {\npublic:\n    float read() override { return analogRead(A0) * 0.488; }\n};")}<p>Code that works with a ${c("Sensor&")} works with <b>any</b> sensor, even one that you invent next year. In tests, you give it a <b>fake</b> one that returns whatever you like.</p>`,
        q: choice("What does “= 0” after virtual float read() mean?", ["It returns 0", "Every real kind of Sensor has to write its own", "It's switched off"], 1, "You can't make a plain Sensor, only a particular kind.") },
      { t: "card", title: "Don't overdo it", html: `<p>Not everything needs a class. If it has no data to look after, a function is better. And prefer “<b>has a</b>” to “<b>is a</b>”: a robot <b>has</b> two motors. It isn't a kind of motor.</p>`,
        q: choice("double toFahrenheit(double c). Should it be in a class?", ["Yes, everything should be", "No, a plain function is enough"], 1, "It remembers nothing between calls.") },
      { t: "card", title: "Fault finding: only the last one works", html: `${code("class Blinker {\n    static unsigned long last;\n    ...")}<p>With one Blinker all is well. With three, their timing goes wrong.</p>`,
        q: choice("Why?", ["Too many objects", "static means that one “last” is shared by all of them", "millis() is slow"], 1, "Take out static, and each gets its own. Static is right for constants that they really do share.") },
      lab("deg-g5", "a Button and an Led you'll use again", `<p>Finish two classes: one tells a short press from a long one, and the other blinks without delay(). Then move them into files of their own.</p>`),
      { t: "measure", id: "o", ask: "Hold a button until its LED blinks. How many times does it light up in 10 seconds?", unit: "", min: 15, max: 35 },
      { t: "compare", label: "flashes in 10 s", pred: () => 25, meas: (v) => v.o, unit: "", explain: "blink(200) changes over every 200 ms, so on and off together take 400 ms: 2.5 flashes a second. It stays exact because each change is timed from the last one, with last += period." },
      practice],
    gens: [
      () => { const n = M.int(3, 20), b = M.pick([3, 5, 8, 12]); return whole(`Each object holds ${b} bytes of data. How many bytes do ${n} of them take?`, n * b, `${n} × ${b} = <b>${n * b}</b>. The code is stored only once.`); },
      () => { const a = M.int(1, 5), b = M.int(1, 5), k = M.int(1, 4); return whole(`class Counter { public: void add(int k) { n += k; } int get() { return n; } private: int n = 0; }; Counter a, b; a.add(${a}); b.add(${b}); a.add(${k}); What does a.get() return?`, a + k, `b has its own n. ${a} + ${k} = <b>${a + k}</b>.`); },
      () => { const [q, o, a, w] = M.pick([["Which part of a class can the rest of the program use?", ["private", "public"], 1, "public is the front panel."], ["When does a constructor run?", ["When the object is made", "When you call it by name", "At the end"], 0, "It gives the object its starting values."], ["A car and an engine. Which fits?", ["A car is an engine", "A car has an engine"], 1, "So the engine is a member of the car, and not its base class."], ["You want code that works with any display. What do you write it for?", ["One particular display class", "A base class with virtual functions"], 1, "Each display then writes its own version."], ["What does “static” in front of a member variable mean?", ["It never changes", "All objects share one"], 1, "const is the word for “never changes”."]]); return choice(q, o, a, w); },
      () => { const n = M.int(2, 6), s = M.int(1, 3); return whole(`class A { public: static int made; A() { made++; } }; made starts at 0. You make ${n} objects, then ${s} more. What's A::made?`, n + s, `It's shared, and each constructor adds 1: <b>${n + s}</b>.`); }
    ] });

  // ---------- Unit 6 ----------
  G.add("prg", 6, {
    icon: "🗂️", summary: "Pick the right container, know what it costs, and write a program that solves any circuit you type in.",
    formulas: [
      { f: "vector: a row · map: name → value · queue: first in, first out", says: "Three containers do most jobs.", ex: "map<string, int> row; row[\"a\"]" },
      { f: "O(n): doubles with n · O(n²): four times · O(log n): one more step", says: "How the work grows.", ex: "Sorted list of 1,000,000: 20 looks" },
      { f: "Gaussian elimination: about n³ ÷ 3 steps", says: "Ten times the nodes, a thousand times the work.", ex: "That's why SPICE skips all the zeros" }],
    steps: [
      { t: "card", title: "Containers", html: `<ul><li>${c("vector<double> v;")} A row that can grow. ${c("v.push_back(3.3)")}, ${c("v[0]")}, ${c("v.size()")}.</li><li>${c("map<string, double> value;")} Look things up by name: ${c('value["R1"] = 1000;')}</li><li>${c("queue")}: first in, first out. ${c("stack")}: last in, first out.</li></ul>${code("for (double x : v) total += x;")}<p>If you don't know which one, start with a vector.</p>`,
        q: choice("You're counting how many of each part number a list contains. Which container?", ["vector", "map", "queue"], 1, "count[part]++ is the whole program.") },
      { t: "card", title: "How work grows", html: `<p>Forget the exact time. Ask what happens when there's <b>ten times as much</b>.</p><ul><li><b>O(n)</b>: look at each one. 10 times the work.</li><li><b>O(n²)</b>: compare each with every other. 100 times.</li><li><b>O(log n)</b>: halve what's left each time. About 3 more steps.</li></ul>`,
        q: whole("An O(n²) program takes 2 seconds for 1,000 parts. How many seconds for 5,000?", 50, "5² = 25 times as long: <b>50 s</b>.") },
      { t: "worked", title: "Worked example: binary search", lines: [
        ["Find 47 in this sorted list: 3, 9, 15, 22, 31, 47, 58, 76", ""], ["Look near the middle: 22. Too small, so throw away the left half.", sum], ["Middle of 31, 47, 58, 76: 47. <b>Found in 2 looks.</b>", sum], ["Each look halves the list. 1,000,000 items: 2²⁰ is about a million, so at most <b>20</b> looks", sum], ["But it only works on a list that's <b>sorted</b>. Sorting costs about n × log n, once.", ""]] },
      { t: "ask", q: whole("A sorted list has 1,024 items. How many times can you halve it before one is left?", 10, "2¹⁰ = 1,024: <b>10</b>.") },
      { t: "card", title: "Reading a parts list", html: `${code("V1 in  0   9\nR1 in  a   1000\nR2 a   0   2200")}<p>Take one line at a time. Split it into words. Check that each is there and makes sense. Put the result in a ${c("struct Part")}, and that in a ${c("vector")}.</p><p>If a line is wrong, say <b>which</b> line. An error message that helps is part of the program.</p>`,
        q: choice("The user types “R1 in a”, with no value. What's best?", ["Assume 1 kΩ", "Skip the line quietly", "Stop, and show the line"], 2, "Both of the others give an answer that looks right and isn't.") },
      { t: "card", title: "From parts to equations", html: `<p>You know this method already, from nodal analysis. Now a program does it:</p><ol><li>Give each node name a number, with a map.</li><li>For each resistor, add g = 1 ÷ R in four places: + where each node meets itself, − where they meet each other.</li><li>For each voltage source, add one more unknown, its current, and one more equation.</li><li>Solve by elimination.</li></ol><p>This is the core of SPICE.</p>`,
        q: whole("A circuit has 5 nodes besides ground, and 2 voltage sources. How many equations?", 7, "5 + 2 = <b>7</b>.") },
      { t: "card", title: "Choosing the pivot", html: `<p>Elimination divides by the number on the diagonal. If that's 0, it fails. If it's tiny, rounding errors blow up. So first swap up the row with the <b>biggest</b> number in that column. It's called <b>partial pivoting</b>.</p><p>With a voltage source there are zeros on the diagonal every time, so you can't leave this out.</p>`,
        q: choice("After choosing the biggest, it's still 0. What does that tell you?", ["A bug", "There's no single answer: perhaps a node connects to nothing", "Add more digits"], 1, "SPICE calls it a singular matrix. Now you know what it means.") },
      { t: "card", title: "Fault finding: fast, then hopeless", html: `<p>Your program finds duplicate parts by comparing each with every other. With 100 parts it's instant. With 200,000 it runs all night.</p>`,
        q: choice("What's the best fix?", ["A faster computer", "Put each into a map or a set as you go, and ask if it's already there", "Write it in assembly"], 1, "From n² to about n × log n. 20 billion comparisons become about 4 million.") },
      lab("deg-g6", "your own circuit solver", `<p>Write the two missing parts of a program that reads a list of parts and prints every voltage. Then try to catch it out with LTspice.</p>`),
      { t: "measure", id: "a", ask: "What voltage did your solver give for node a?", unit: "V", min: 4, max: 8 },
      { t: "compare", label: "V(a)", pred: () => 5.698, meas: (v) => v.a, unit: "V", explain: "By hand: R3 + R4 = 8 kΩ. In parallel with 2.2 kΩ that's 1.725 kΩ. 9 × 1.725 ÷ 2.725 = 5.70 V." },
      practice],
    gens: [
      () => { const k = M.int(2, 10), t = M.pick([1, 2, 3]); return whole(`An O(n²) program takes ${t} s. You give it ${k} times as much data. How many seconds?`, t * k * k, `${k}² × ${t} = <b>${t * k * k}</b>.`); },
      () => { const p = M.int(5, 16); return whole(`How many times can you halve ${2 ** p} items before one is left?`, p, `2^${p} = ${2 ** p}: <b>${p}</b>.`); },
      () => { const n = M.int(3, 12), v = M.int(1, 3); return whole(`${n} nodes besides ground and ${v} voltage source${v > 1 ? "s" : ""}. How many equations does the solver need?`, n + v, `${n} + ${v} = <b>${n + v}</b>.`); },
      () => { const n = M.int(4, 12); return whole(`You compare each of ${n} parts with every other part once. How many comparisons?`, n * (n - 1) / 2, `${n} × ${n - 1} ÷ 2 = <b>${n * (n - 1) / 2}</b>.`); },
      () => { const [q, o, a, w] = M.pick([["Messages must be handled in the order that they arrived. Which container?", ["stack", "queue", "map"], 1, "First in, first out."], ["You need an “undo” button. Which container?", ["stack", "queue", "map"], 0, "The last thing done is the first to be undone."], ["Look up a resistor's value from its name. Which container?", ["vector", "map", "queue"], 1, "name → value is what a map is for."], ["Store 1,000 readings in order and add them up. Which container?", ["vector", "map", "stack"], 0, "A plain row, read from end to end."]]); return choice(q, o, a, w); },
      () => { const v = [M.int(1, 9), M.int(1, 9), M.int(1, 9)], x = M.int(1, 9); return whole(`vector<int> v = {${v.join(", ")}}; v.push_back(${x}); What's v[3] + v.size()?`, x + 4, `v[3] is ${x} and the size is 4: <b>${x + 4}</b>.`); }
    ] });
})();
