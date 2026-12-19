// Shared maths helpers for the course: random values, engineering notation,
// parsing answers like "4k7" or "2.2 mA", and a safe calculator for the whiteboard.
EB.M = (function () {
  const rnd = (a, b) => a + Math.random() * (b - a);
  const int = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
  const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
  // A random E12 value between lo and hi.
  function e12(lo, hi) {
    const all = [];
    for (let d = -12; d <= 9; d++) E12.forEach((v) => { const x = v * Math.pow(10, d - 1); if (x >= lo * 0.999 && x <= hi * 1.001) all.push(+x.toPrecision(3)); });
    return pick(all);
  }
  // Next E12 value at or above x (for "choose a real resistor").
  function e12up(x) {
    for (let d = -12; d <= 9; d++) for (const v of E12) { const y = +(v * Math.pow(10, d - 1)).toPrecision(3); if (y >= x * 0.999) return y; }
    return x;
  }
  const round = (x, sf) => +(+x).toPrecision(sf || 3);
  const PRE = [[1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"]];
  // Engineering notation: eng(0.0047, "F") -> "4.7 mF"
  function eng(x, u, sf) {
    if (!isFinite(x)) return String(x);
    if (x === 0) return "0 " + (u || "");
    const a = Math.abs(x);
    for (const [m, p] of PRE) if (a >= m * 0.9995) return `${round(x / m, sf || 3)} ${p}${u || ""}`.trim();
    return `${round(x / 1e-12, sf || 3)} p${u || ""}`;
  }
  const PMAP = { p: 1e-12, n: 1e-9, u: 1e-6, "µ": 1e-6, "μ": 1e-6, m: 1e-3, k: 1e3, K: 1e3, M: 1e6, G: 1e9 };
  // Parse "4.7k", "4k7", "2.2 mA", "1e-3", "100n". If noPrefix, letters are ignored (for metres).
  function parse(s, noPrefix) {
    s = String(s).trim().replace(/,/g, "").replace(/\s+/g, "").replace(/(ohms?|Ω)$/i, "");
    let m = s.match(/^([-+]?\d+)([pnuµμmkKMGR])(\d+)/);
    if (m && !noPrefix) return parseFloat(m[1] + "." + m[3]) * (m[2] === "R" ? 1 : PMAP[m[2]]);
    m = s.match(/^([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)([pnuµμmkKMG])?/i);
    if (!m) return NaN;
    const v = parseFloat(m[1]);
    if (noPrefix || !m[2]) return v;
    // "m" followed by nothing else is milli; "M" is mega. Units after the prefix are ignored.
    return v * PMAP[m[2]];
  }
  function close(got, want, tol) {
    if (!isFinite(got)) return false;
    if (Math.abs(want) < 1e-12) return Math.abs(got) < 1e-6;
    return Math.abs(got - want) / Math.abs(want) <= (tol == null ? 0.03 : tol);
  }

  // ---------- Safe calculator (no eval) ----------
  // Supports + - * / ^, brackets, SI suffixes (4.7k, 100n), pi, e, sqrt, sin, cos, tan (degrees), ln, log, abs, exp, and "ans".
  function calc(src, ans) {
    let i = 0;
    const s = src.replace(/×/g, "*").replace(/÷/g, "/").replace(/π/g, "pi").replace(/√/g, "sqrt").replace(/\s+/g, "");
    const peek = () => s[i];
    function num() {
      const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)(e[-+]?\d+)?([pnuµμmkMG](?![a-z]))?/i);
      if (!m) throw new Error("Expected a number at " + (s.slice(i) || "the end"));
      i += m[0].length;
      let v = parseFloat(m[1] + (m[2] || ""));
      if (m[3]) v *= PMAP[m[3]];
      return v;
    }
    const FN = { sqrt: Math.sqrt, ln: Math.log, log: Math.log10, abs: Math.abs, exp: Math.exp,
      sin: (x) => Math.sin(x * Math.PI / 180), cos: (x) => Math.cos(x * Math.PI / 180), tan: (x) => Math.tan(x * Math.PI / 180),
      asin: (x) => Math.asin(x) * 180 / Math.PI, acos: (x) => Math.acos(x) * 180 / Math.PI, atan: (x) => Math.atan(x) * 180 / Math.PI };
    function atom() {
      if (peek() === "(") { i++; const v = expr(); if (peek() !== ")") throw new Error("Missing )"); i++; return v; }
      if (peek() === "-") { i++; return -power(); }
      if (peek() === "+") { i++; return power(); }
      const w = s.slice(i).match(/^[a-z]+/i);
      if (w) {
        const name = w[0].toLowerCase();
        if (name === "pi") { i += 2; return Math.PI; }
        if (name === "ans") { i += 3; return ans || 0; }
        if (name === "e" && !/^e\(/.test(s.slice(i))) { i += 1; return Math.E; }
        if (FN[name]) { i += name.length; return FN[name](atom()); }
        throw new Error("Unknown word: " + w[0]);
      }
      return num();
    }
    function power() { const b = atom(); if (peek() === "^") { i++; return Math.pow(b, power()); } return b; }
    function term() {
      let v = power();
      for (;;) {
        if (peek() === "*") { i++; v *= power(); }
        else if (peek() === "/") { i++; v /= power(); }
        else if (peek() === "(" || /[a-z]/i.test(peek() || "")) v *= power(); // implicit multiply: 2pi, 3(4)
        else return v;
      }
    }
    function expr() { let v = term(); for (;;) { if (peek() === "+") { i++; v += term(); } else if (peek() === "-") { i++; v -= term(); } else return v; } }
    const v = expr();
    if (i < s.length) throw new Error("Didn't understand: " + s.slice(i));
    return v;
  }
  // Read an answer: a plain value ("4k7", "20m", "35.9 mA") or a sum ("(9-2)/470", "1+1", "3.3/45k*1000").
  function answer(src, noPrefix) {
    const raw = String(src).trim().replace(/,/g, "");
    if (!raw) return NaN;
    // A plain value: the usual parser (it already understands "20mA", "4k7", "1e-3").
    if (!/[*/×÷^()]/.test(raw) && !/\d\s*[-+]\s*[\d.(]/.test(raw.replace(/e[-+]\d/gi, ""))) return parse(raw, noPrefix);
    // A sum: drop a unit written after it, then calculate.
    const s = raw.replace(/\s*(ohms?|Ω|[mµuk]?A|[mk]?V|[kM]?Hz|ms|W|s)\s*$/i, "").replace(/(\d+)([pnuµμmkKMG])(\d+)/g, "$1.$3$2").replace(/(\d+)R(\d+)/g, "$1.$2").replace(/(\d)K/g, "$1k");
    try { const v = calc(noPrefix ? s.replace(/(\d)[pnuµμmkMG](?![a-z(])/g, "$1") : s); return isFinite(v) ? v : NaN; } catch (e) { return NaN; }
  }
  return { rnd, int, pick, shuffle, e12, e12up, round, eng, parse, close, calc, answer, E12 };
})();
