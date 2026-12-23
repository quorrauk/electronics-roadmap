// "What does this print?" drills for the Code the chips track. Shared by the website (code.html) and the app
// (copied to app/js/code-drills.js by tools/exact/codetrack.py). Each generator makes a short Arduino snippet with
// random numbers, the exact Serial Monitor output, and the working. A generator only appears once its lesson is done.
// tools/exact/ct-drills-check.mjs compiles hundreds of generated snippets with g++ and checks every answer.
window.CTDrills = (function () {
  const R = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const tr = (x) => Math.trunc(x);
  const f2 = (x) => (Math.floor((x + 0.005) * 100) / 100).toFixed(2); // Arduino prints floats with 2 decimals, rounded
  const bin = (n) => (n >>> 0).toString(2);
  const hex = (n) => (n >>> 0).toString(16).toUpperCase();
  const h2 = (n) => "0x" + n.toString(16).toUpperCase().padStart(2, "0");
  const b8 = (n) => "0b" + n.toString(2).padStart(8, "0");

  // Each: id, after (lesson that must be done), make() -> { pre?, lines (inside setup), out: [printed lines], work }
  const GENS = [
    { id: "div", after: "c0-2", make() {
      const a = R(9, 60), b = R(2, 9);
      return { lines: [`int a = ${a};`, `int b = ${b};`, `Serial.print(a / b);`, `Serial.print(" ");`, `Serial.println(a % b);`],
        out: [`${tr(a / b)} ${a % b}`], work: `Both are whole numbers (int), so <code>/</code> throws the remainder away: ${a} / ${b} = ${tr(a / b)}. <code>%</code> gives what was thrown away: ${a} − ${tr(a / b)} × ${b} = ${a % b}.` };
    } },
    { id: "intfloat", after: "c0-2", make() {
      let a = R(5, 40), b = R(2, 8); if (a % b === 0) a++;
      return { lines: [`float f = ${a} / ${b};`, `Serial.println(f);`],
        out: [f2(tr(a / b))], work: `${a} and ${b} are both ints, so the division happens in whole numbers first (${tr(a / b)}), and only then is it stored in the float. Serial prints floats with 2 decimals: ${f2(tr(a / b))}. Writing <code>${a}.0 / ${b}</code> would give ${f2(a / b)}.` };
    } },
    { id: "ops", after: "c0-2", make() {
      const x = R(2, 20), k = R(2, 9);
      return { lines: [`int n = ${x};`, `n++;`, `n += ${k};`, `n *= 2;`, `Serial.println(n);`],
        out: [String(((x + 1) + k) * 2)], work: `Step by step: ${x}, then n++ makes ${x + 1}, += ${k} makes ${x + 1 + k}, *= 2 makes ${(x + 1 + k) * 2}.` };
    } },
    { id: "ifelse", after: "c0-3", make() {
      const hi = R(25, 35), lo = R(10, 20), t = R(5, 42);
      const w = t > hi ? "HOT" : t > lo ? "WARM" : "COLD";
      return { lines: [`int t = ${t};`, `if (t > ${hi}) Serial.println("HOT");`, `else if (t > ${lo}) Serial.println("WARM");`, `else Serial.println("COLD");`],
        out: [w], work: `Checks run top to bottom and stop at the first true one. ${t} > ${hi}? ${t > hi ? "yes" : "no"}.${t > hi ? "" : ` ${t} > ${lo}? ${t > lo ? "yes" : "no"}.`} So it prints ${w}.${t === hi || t === lo ? ` Careful: ${t} is not greater than itself.` : ""}` };
    } },
    { id: "for", after: "c0-4", make() {
      const s = R(0, 5), k = R(2, 4), e = s + k * R(2, 5) + R(0, k - 1);
      const vals = []; for (let i = s; i < e; i += k) vals.push(i);
      return { lines: [`for (int i = ${s}; i < ${e}; i += ${k}) {`, `  Serial.print(i);`, `  Serial.print(" ");`, `}`, `Serial.println();`],
        out: [vals.join(" ")], work: `Start at ${s}, add ${k} each time, and stop before reaching ${e}: ${vals.join(", ")}. The next one, ${vals[vals.length - 1] + k}, fails <code>i &lt; ${e}</code>.` };
    } },
    { id: "while", after: "c0-4", make() {
      const n = R(10, 40), k = R(3, 7);
      let m = n, c = 0; while (m > 0) { m -= k; c++; }
      return { lines: [`int n = ${n};`, `int count = 0;`, `while (n > 0) {`, `  n -= ${k};`, `  count++;`, `}`, `Serial.print(count);`, `Serial.print(" ");`, `Serial.println(n);`],
        out: [`${c} ${m}`], work: `Take ${k} away until n is 0 or less: that takes ${c} goes, and n ends at ${m}${m < 0 ? " (it overshoots below zero, the loop only checks at the top)" : ""}.` };
    } },
    { id: "func", after: "c0-5", make() {
      const c = R(1, 5), x = R(1, 9);
      const f = (v) => v * 2 + c;
      return { pre: [`int boost(int x) {`, `  return x * 2 + ${c};`, `}`], lines: [`Serial.println(boost(boost(${x})));`],
        out: [String(f(f(x)))], work: `Inside first: boost(${x}) = ${x} × 2 + ${c} = ${f(x)}. Then boost(${f(x)}) = ${f(x)} × 2 + ${c} = ${f(f(x))}.` };
    } },
    { id: "array", after: "c0-6", make() {
      const v = Array.from({ length: 5 }, () => R(1, 30)), i = R(0, 4), j = R(0, 4);
      return { lines: [`int v[] = {${v.join(", ")}};`, `Serial.println(v[${i}] + v[${j}]);`],
        out: [String(v[i] + v[j])], work: `Arrays count from 0, so v[${i}] is the ${["1st", "2nd", "3rd", "4th", "5th"][i]} item (${v[i]}) and v[${j}] is the ${["1st", "2nd", "3rd", "4th", "5th"][j]} (${v[j]}). ${v[i]} + ${v[j]} = ${v[i] + v[j]}.` };
    } },
    { id: "arraysum", after: "c0-6", make() {
      const v = Array.from({ length: R(4, 6) }, () => R(1, 12)), lim = R(2, v.length - 1);
      const s = v.slice(0, lim).reduce((a, b) => a + b, 0);
      return { lines: [`int v[] = {${v.join(", ")}};`, `int total = 0;`, `for (int i = 0; i < ${lim}; i++) total += v[i];`, `Serial.println(total);`],
        out: [String(s)], work: `i runs 0 to ${lim - 1}, so only the first ${lim} items are added: ${v.slice(0, lim).join(" + ")} = ${s}.` };
    } },
    { id: "map", after: "c1-6", make() {
      const x = R(0, 1023), top = pick([100, 180, 255]);
      const y = tr(x * top / 1023);
      return { lines: [`int raw = ${x};`, `Serial.println(map(raw, 0, 1023, 0, ${top}));`],
        out: [String(y)], work: `map() scales with whole numbers: ${x} × ${top} ÷ 1023 = ${(x * top / 1023).toFixed(2)}, and the part after the point is dropped (not rounded): ${y}.` };
    } },
    { id: "constrain", after: "c1-6", make() {
      const lo = R(10, 50), hi = R(150, 220), x = pick([R(-40, lo - 1), R(lo, hi), R(hi + 1, 300)]);
      const y = Math.min(hi, Math.max(lo, x));
      return { lines: [`int x = ${x};`, `Serial.println(constrain(x, ${lo}, ${hi}));`],
        out: [String(y)], work: `constrain() keeps x between ${lo} and ${hi}. ${x < lo ? `${x} is below ${lo}, so it becomes ${lo}.` : x > hi ? `${x} is above ${hi}, so it becomes ${hi}.` : `${x} is already inside, so it stays.`}` };
    } },
    { id: "volts", after: "c1-4", make() {
      const raw = R(50, 1000);
      return { lines: [`int raw = ${raw};  // pretend analogRead(A0) gave this`, `float volts = raw * 5.0 / 1023;`, `Serial.println(volts);`],
        out: [f2(raw * 5 / 1023)], work: `5.0 makes it a float sum: ${raw} × 5.0 ÷ 1023 = ${(raw * 5 / 1023).toFixed(4)}, printed with 2 decimals: ${f2(raw * 5 / 1023)} V.` };
    } },
    { id: "millis", after: "c2-1", make() {
      const last = R(10, 90) * 100, gap = R(3, 9) * 100, now = last + R(1, 9) * 100 + pick([0, 50]);
      const d = now - last, go = d >= gap;
      return { lines: [`unsigned long last = ${last};`, `unsigned long now = ${now};  // pretend millis() said this`, `if (now - last >= ${gap}) Serial.print("BLINK ");`, `else Serial.print("WAIT ");`, `Serial.println(now - last);`],
        out: [`${go ? "BLINK" : "WAIT"} ${d}`], work: `${now} − ${last} = ${d} ms since the last blink. Is ${d} ≥ ${gap}? ${go ? "Yes, so it's time to blink" : "No, so keep waiting"}.` };
    } },
    { id: "rollover", after: "c2-3", make() {
      const back = R(100, 900), now = R(50, 900);
      const last = 4294967296 - back;
      return { lines: [`unsigned long last = ${last}UL;  // just before millis() rolls over`, `unsigned long now = ${now};       // just after`, `Serial.println(now - last);`],
        out: [String(now + back)], work: `unsigned long can't go negative: it wraps round at 4,294,967,296. ${last} is ${back} below that, so ${now} − ${last} wraps to ${back} + ${now} = ${now + back}. That's why <code>now - last &gt;= interval</code> keeps working when millis() rolls over (after about 49.7 days).` };
    } },
    { id: "switch", after: "c2-4", make() {
      const n = R(2, 7), fall = Math.random() < 0.5;
      let s = 0; const seen = [];
      for (let i = 0; i < n; i++) { if (s === 0) s = fall ? 2 : 1; else if (s === 1) s = 2; else s = 0; seen.push(s); }
      return { lines: [`int s = 0;`, `for (int i = 0; i < ${n}; i++) {`, `  switch (s) {`, `    case 0: s = 1;${fall ? "" : " break;"}`, `    case 1: s = 2; break;`, `    case 2: s = 0; break;`, `  }`, `}`, `Serial.println(s);`],
        out: [String(s)], work: `${fall ? "Case 0 has no <code>break</code>, so it falls straight into case 1: from 0 it goes to 1 and then to 2 in one pass. " : ""}The state after each pass: ${seen.join(", ")}. It ends on ${s}.` };
    } },
    { id: "hex", after: "c3-3", make() {
      const a = pick([0x27, 0x3C, 0x3D, 0x48, 0x50, 0x57, 0x68, 0x69, 0x76, 0x77]);
      const d = R(20, 250);
      return { lines: [`byte addr = ${h2(a)};`, `Serial.print(addr);`, `Serial.print(" ");`, `Serial.println(${d}, HEX);`],
        out: [`${a} ${hex(d)}`], work: `Printing a number on its own shows it in decimal: ${h2(a)} = ${a >> 4} × 16 + ${a & 15} = ${a}. With HEX it shows base 16, without the 0x: ${d} = ${hex(d)}.` };
    } },
    { id: "bits", after: "c4-1", make() {
      const b = R(1, 255), k = R(0, 7), m = pick([0x0F, 0xF0, 0x3C, 0x81]);
      return { lines: [`byte b = ${b8(b)};`, `Serial.print((b >> ${k}) & 1);`, `Serial.print(" ");`, `Serial.println(b & ${h2(m)}, BIN);`],
        out: [`${(b >> k) & 1} ${bin(b & m)}`], work: `Bit ${k} (counting from 0 on the right) of ${b8(b)} is ${(b >> k) & 1}. ${b8(b)} AND ${b8(m)} keeps only the bits set in both: ${b8(b & m)}, and BIN drops the leading zeros: ${bin(b & m)}.` };
    } },
    { id: "setbit", after: "c4-1", make() {
      const b = R(0, 255), k = R(0, 7), j = R(0, 7);
      const r = (b | (1 << k)) & ~(1 << j) & 255;
      return { lines: [`byte b = ${b};`, `b |= (1 << ${k});`, `b &= ~(1 << ${j});`, `Serial.println(b);`],
        out: [String(r)], work: `${b} is ${b8(b)}. Setting bit ${k} gives ${b8((b | (1 << k)) & 255)}. Clearing bit ${j} gives ${b8(r)}, which is ${r}.${j === k ? " (Same bit both times: the clear wins because it runs second.)" : ""}` };
    } },
    { id: "overflow", after: "c4-1", make() {
      const x = R(200, 250), k = R(10, 80);
      return { lines: [`byte n = ${x};`, `n += ${k};`, `Serial.println(n);`],
        out: [String((x + k) % 256)], work: `A byte only holds 0 to 255. ${x} + ${k} = ${x + k}, which wraps round past 255: ${x + k} − 256 = ${(x + k) % 256}.` };
    } },
    { id: "join16", after: "c4-3", make() {
      const hi = R(0, 255), lo = R(0, 255);
      const v = ((hi << 8) | lo) << 16 >> 16;
      return { lines: [`byte hi = ${h2(hi)};`, `byte lo = ${h2(lo)};`, `int16_t v = (hi << 8) | lo;`, `Serial.println(v);`],
        out: [String(v)], work: `Join them: 0x${hi.toString(16).toUpperCase().padStart(2, "0")}${lo.toString(16).toUpperCase().padStart(2, "0")} = ${(hi << 8) | lo}. ${hi >= 0x80 ? `The top bit is 1, so as a signed 16-bit number it's negative: ${(hi << 8) | lo} − 65536 = ${v}.` : "The top bit is 0, so it's positive."}` };
    } },
    { id: "adc12", after: "c5-1", make() {
      const raw = R(100, 4000), top = pick([255, 100, 1023]);
      const y = tr(raw * top / 4095);
      return { lines: [`int raw = ${raw};  // analogRead() on the ESP32: 0 to 4095`, `Serial.println(map(raw, 0, 4095, 0, ${top}));`],
        out: [String(y)], work: `The ESP32 reads in 12 bits, so the top is 4095, not 1023. ${raw} × ${top} ÷ 4095 = ${(raw * top / 4095).toFixed(2)}, and map() drops the part after the point: ${y}.` };
    } },
    { id: "divider", after: "c5-6", make() {
      const pin = R(1650, 2100);
      return { lines: [`int pinMv = ${pin};          // the divider's middle point`, `int battery = pinMv * 2;    // two equal resistors halved it`, `Serial.print(battery);`, `Serial.println(battery < 3500 ? " LOW" : " OK");`],
        out: [`${pin * 2} ${pin * 2 < 3500 ? "LOW" : "OK"}`], work: `Equal resistors halve the battery voltage, so double it back: ${pin} × 2 = ${pin * 2} mV. ${pin * 2 < 3500 ? "That's under 3500, so LOW." : "That's 3500 or more, so OK."}` };
    } },
    { id: "packet", after: "c5-5", make() {
      const pool = [["uint8_t type;", 1], ["uint8_t from;", 1], ["uint16_t seq;", 2], ["uint32_t sentAt;", 4], ["uint8_t status;", 1], ["int16_t level;", 2], ["float volts;", 4]];
      const fields = []; while (fields.length < R(2, 4)) { const f = pick(pool); if (!fields.includes(f)) fields.push(f); }
      const size = fields.reduce((a, x) => a + x[1], 0);
      return { pre: [`struct Packet {`, ...fields.map((x) => `  ${x[0]}`), `} __attribute__((packed));`], lines: [`Serial.println(sizeof(Packet));`],
        out: [String(size)], work: `Add the field sizes: ${fields.map((x) => `${x[0].split(" ")[0]} is ${x[1]}`).join(", ")}. ${fields.map((x) => x[1]).join(" + ")} = ${size} bytes. <code>packed</code> tells the compiler not to add any gaps, so the bytes on the air are exactly these.` };
    } },
    { id: "byref", after: "c6-1", make() {
      const start = R(2, 9), k = R(2, 6), ref = pick([true, false]);
      const y = ref ? start + k : start;
      return { pre: [`void addTo(int ${ref ? "&" : ""}n, int k) { n = n + k; }`], lines: [`int score = ${start};`, `addTo(score, ${k});`, `Serial.println(score);`],
        out: [String(y)], work: ref ? `n is a reference (&), another name for score itself, so score becomes ${start} + ${k} = ${y}.` : `n is a copy. The copy becomes ${start + k} and is thrown away, so score is still ${start}.` };
    } },
    { id: "ringwrap", after: "c6-5", make() {
      const N = pick([4, 5, 8]), k = R(N + 1, 3 * N);
      const head = k % N, count = Math.min(k, N), oldest = (head - count + N) % N;
      return { lines: [`const int N = ${N};`, `int head = 0, count = 0;`, `for (int i = 0; i < ${k}; i++) { head = (head + 1) % N; if (count < N) count++; }`, `Serial.print(head); Serial.print(" "); Serial.println((head - count + N) % N);`],
        out: [`${head} ${oldest}`], work: `After ${k} records head has wrapped round: ${k} % ${N} = ${head}. The buffer is full, so count = ${count}, and the oldest event is at (${head} − ${count} + ${N}) % ${N} = ${oldest}.` };
    } },
    { id: "divfirst", after: "c6-6", make() {
      const b = pick([100, 200, 250]), a = R(10, b - 10), c = pick([20, 25, 40, 50]);
      const first = tr(a / b) * c, last = tr(a * c / b);
      return { lines: [`int a = ${a}, b = ${b}, c = ${c};`, `Serial.print(a / b * c); Serial.print(" "); Serial.println(a * c / b);`],
        out: [`${first} ${last}`], work: `a / b = ${a} / ${b} = 0 in whole numbers, so the first is 0 × ${c} = ${first}. Multiplying first keeps the detail: ${a} × ${c} = ${a * c}, ÷ ${b} = ${last} (the fraction is dropped only at the end).` };
    } },
    { id: "sleepavg", after: "c7-4", make() {
      const period = pick([10000, 30000, 60000]), awake = pick([100, 200, 500, 1000]), ma = pick([40, 50, 80]), ua = pick([10, 20, 50]);
      const avg = tr((awake * ma * 1000 + (period - awake) * ua) / period);
      return { lines: [`long periodMs = ${period}, awakeMs = ${awake};`, `long awakeUa = ${ma} * 1000L, sleepUa = ${ua};`, `long avgUa = (awakeMs * awakeUa + (periodMs - awakeMs) * sleepUa) / periodMs;`, `Serial.println(avgUa);`],
        out: [String(avg)], work: `Awake: ${awake} ms × ${ma * 1000} µA = ${awake * ma * 1000}. Asleep: ${period - awake} ms × ${ua} µA = ${(period - awake) * ua}. Add them and divide by ${period} ms: ${avg} µA on average. The short awake time still dominates.` };
    } },
    { id: "bothways", after: "c8-4", make() {
      const loss = pick([10, 20, 25, 30, 40]), keep = 100 - loss, y = tr(keep * keep / 100);
      return { lines: [`int lossPct = ${loss};               // lost each way: message, then ACK`, `int keep = 100 - lossPct;`, `int perTry = keep * keep / 100;     // % of tries that are sent AND confirmed`, `Serial.println(perTry);`],
        out: [String(y)], work: `Both the message and its ACK must survive: ${keep}% × ${keep}% = ${keep * keep / 100}%, and whole-number maths gives ${y}. Losses each way multiply, so ${loss}% loss costs far more than ${loss}% of your tries.` };
    } },
    { id: "bcd", after: "c4-4", make() {
      const n = R(10, 59), bcd = ((tr(n / 10)) << 4) | (n % 10), toBcd = Math.random() < 0.5;
      if (toBcd) return { lines: [`byte d = ${n};`, `Serial.println(((d / 10) << 4) | (d % 10));`], out: [String(bcd)],
        work: `This packs ${n} as BCD: tens (${tr(n / 10)}) in the top 4 bits, units (${n % 10}) in the bottom 4: ${h2(bcd)}. Printed in decimal that's ${bcd}, not ${n}. That's why reading the clock chip without decoding gives strange numbers.` };
      return { lines: [`byte r = ${h2(bcd)};  // seconds register from the clock chip`, `Serial.println((r >> 4) * 10 + (r & 0x0F));`], out: [String(n)],
        work: `Top 4 bits = tens digit (${tr(n / 10)}), bottom 4 = units (${n % 10}): ${tr(n / 10)} × 10 + ${n % 10} = ${n}.` };
    } }
  ];

  const open = (done) => GENS.filter((g) => done(g.after));
  function make(g) {
    const q = g.make();
    q.id = g.id; q.after = g.after;
    q.code = (q.pre ? q.pre.join("\n") + "\n\n" : "") + "void setup() {\n  Serial.begin(9600);\n" + q.lines.map((l) => "  " + l).join("\n") + "\n}\n\nvoid loop() {}";
    q.answer = q.out.join(" ");
    return q;
  }
  // done: (lessonId) => bool. Returns n questions, no generator twice in a row.
  function roll(done, n) {
    const pool = open(done);
    if (!pool.length) return [];
    const out = []; let last = null;
    for (let i = 0; i < n; i++) {
      const choices = pool.length > 1 ? pool.filter((g) => g !== last) : pool;
      last = pick(choices);
      out.push(make(last));
    }
    return out;
  }
  const toks = (s) => String(s).trim().split(/[\s,]+/).filter(Boolean);
  // Same tokens in the same order. Numbers with a decimal point may be 0.01 out (float rounding).
  function check(q, input) {
    const a = toks(q.answer), b = toks(input);
    if (a.length !== b.length) return false;
    return a.every((x, i) => {
      const y = b[i];
      if (/^-?\d+\.\d+$/.test(x) && /^-?\d+(\.\d+)?$/.test(y)) return Math.abs(+x - +y) <= 0.011;
      return x.toUpperCase() === y.toUpperCase();
    });
  }
  return { GENS, open, make, roll, check };
})();
