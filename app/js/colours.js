// Resistor colour code data, decoding and the teaching text that goes with it.
EB.Colour = (function () {
  // digit, multiplier (power of ten), tolerance %, tempco ppm/K, swatch, typical camera colour
  const C = {
    black:  { d: 0, m: 0,  tc: 250, sw: "#111",    cam: [35, 33, 32] },
    brown:  { d: 1, m: 1,  t: 1,    tc: 100, sw: "#7b3f1d", cam: [112, 62, 38] },
    red:    { d: 2, m: 2,  t: 2,    tc: 50,  sw: "#d42a2a", cam: [190, 45, 40] },
    orange: { d: 3, m: 3,  t: 0.05, tc: 15,  sw: "#f2802a", cam: [228, 118, 45] },
    yellow: { d: 4, m: 4,  t: 0.02, tc: 25,  sw: "#f5d930", cam: [225, 200, 55] },
    green:  { d: 5, m: 5,  t: 0.5,  tc: 20,  sw: "#2f9e44", cam: [50, 135, 70] },
    blue:   { d: 6, m: 6,  t: 0.25, tc: 10,  sw: "#2f62d4", cam: [45, 85, 175] },
    violet: { d: 7, m: 7,  t: 0.1,  tc: 5,   sw: "#8a3fc4", cam: [120, 65, 150] },
    grey:   { d: 8, m: 8,  t: 0.01, tc: 1,   sw: "#8d8d8d", cam: [130, 130, 128] },
    white:  { d: 9, m: 9,  sw: "#f4f4f4", cam: [225, 225, 220] },
    gold:   { m: -1, t: 5,  sw: "#c9a13b", cam: [175, 145, 75] },
    silver: { m: -2, t: 10, sw: "#c3c6cc", cam: [175, 175, 178] }
  };
  const NAMES = Object.keys(C);
  const DIGITS = NAMES.filter((n) => C[n].d != null);
  const MULTS = NAMES.filter((n) => C[n].m != null);
  const TOLS = NAMES.filter((n) => C[n].t != null);
  const MEMO = "Bad Beer Rots Our Young Guts But Vodka Goes Well: Black, Brown, Red, Orange, Yellow, Green, Blue, Violet, Grey, White (0 to 9).";

  const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
  const E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91];
  const E96 = [100,102,105,107,110,113,115,118,121,124,127,130,133,137,140,143,147,150,154,158,162,165,169,174,178,182,187,191,196,200,205,210,215,221,226,232,237,243,249,255,261,267,274,280,287,294,301,309,316,324,332,340,348,357,365,374,383,392,402,412,422,432,442,453,464,475,487,499,511,523,536,549,562,576,590,604,619,634,649,665,681,698,715,732,750,768,787,806,825,845,866,887,909,931,953,976];

  function fmt(ohms) {
    if (ohms >= 1e6) return +(ohms / 1e6).toPrecision(3) + " MΩ";
    if (ohms >= 1e3) return +(ohms / 1e3).toPrecision(3) + " kΩ";
    if (ohms >= 1) return +ohms.toPrecision(3) + " Ω";
    return +ohms.toPrecision(2) + " Ω";
  }
  // Which standard series (if any) a value belongs to. Real resistors almost always do.
  function series(ohms) {
    if (!(ohms > 0)) return null;
    const mant = ohms / Math.pow(10, Math.floor(Math.log10(ohms)));
    const near = (arr, scale) => arr.some((v) => Math.abs(v / scale - mant) < 0.006);
    if (near(E12, 10)) return "E12";
    if (near(E24, 10)) return "E24";
    if (near(E96, 100)) return "E96";
    return null;
  }

  // Decode a list of band colour names. Returns null if the pattern isn't valid.
  function decode(bands) {
    const n = bands.length;
    if (n < 3 || n > 6) return null;
    const nd = n <= 4 ? 2 : 3;
    const digits = bands.slice(0, nd), mult = bands[nd];
    if (digits.some((b) => C[b].d == null) || C[mult].m == null) return null;
    const tolB = n >= 4 ? bands[nd + 1] : null;
    if (tolB && C[tolB].t == null) return null;
    const tcB = n === 6 ? bands[5] : null;
    if (tcB && C[tcB].tc == null) return null;
    const base = +digits.map((b) => C[b].d).join("");
    const ohms = base * Math.pow(10, C[mult].m);
    const tol = tolB ? C[tolB].t : 20;
    return { ohms, tol, tc: tcB ? C[tcB].tc : null, base, nd, digits, mult, tolB, tcB, min: ohms * (1 - tol / 100), max: ohms * (1 + tol / 100) };
  }

  // The step-by-step lesson for a decode result.
  function lesson(bands) {
    const r = decode(bands);
    if (!r) {
      const rev = decode(bands.slice().reverse());
      return `<p class="warn">That band order doesn't make a valid code.${rev ? " Try reading it from the other end: tap <b>Flip</b>." : " Check each colour, and that you've got every band."}</p>`;
    }
    const cap = (s) => s[0].toUpperCase() + s.slice(1);
    const sw = (b) => `<span class="chip" style="--c:${C[b].sw}">${cap(b)}</span>`;
    const rows = [];
    r.digits.forEach((b, i) => rows.push(`<li>${sw(b)} <b>Band ${i + 1}: digit</b>. ${cap(b)} means <b>${C[b].d}</b>.</li>`));
    const mp = C[r.mult].m;
    const mtxt = mp >= 0 ? `add ${mp} zero${mp === 1 ? "" : "s"} (×${(Math.pow(10, mp)).toLocaleString()})` : `multiply by ${Math.pow(10, mp)}`;
    rows.push(`<li>${sw(r.mult)} <b>Band ${r.nd + 1}: multiplier</b>. ${cap(r.mult)} means ${mtxt}. So ${r.base} becomes <b>${fmt(r.ohms)}</b>.</li>`);
    if (r.tolB) rows.push(`<li>${sw(r.tolB)} <b>Band ${r.nd + 2}: tolerance</b>. ${cap(r.tolB)} means ±${r.tol}%. The real value can be anywhere from ${fmt(r.min)} to ${fmt(r.max)}.</li>`);
    else rows.push(`<li><b>No tolerance band</b>, so it's ±20%: ${fmt(r.min)} to ${fmt(r.max)}.</li>`);
    if (r.tcB) rows.push(`<li>${sw(r.tcB)} <b>Band 6: temperature coefficient</b>. ${cap(r.tcB)} means ${r.tc} ppm/K: the value drifts ${r.tc} millionths per degree. Matters in precision circuits.</li>`);
    const s = series(r.ohms);
    const rev = decode(bands.slice().reverse());
    let check = s ? `<p class="ok">✔ ${fmt(r.ohms)} is a standard ${s} value, so this reading is probably right.</p>`
      : `<p class="warn">⚠ ${fmt(r.ohms)} isn't a standard value.${rev && series(rev.ohms) ? ` Read the other way it's ${fmt(rev.ohms)}, which is standard. Tap <b>Flip</b>.` : " Check the colours under better light."}</p>`;
    const led = r.ohms >= 10 && r.ohms <= 100000
      ? `<p class="tip">💡 <b>What could it do?</b> With a red LED (about 2 V drop): on 5 V it lets through about <b>${((5 - 2) / r.ohms * 1000).toFixed(r.ohms > 3000 ? 2 : 1)} mA</b>, on 3.3 V about <b>${((3.3 - 2) / r.ohms * 1000).toFixed(r.ohms > 3000 ? 2 : 1)} mA</b>. LEDs like 5 to 20 mA. That's Ohm's law: I = V ÷ R.</p>` : "";
    return `<div class="value">${fmt(r.ohms)} <small>±${r.tol}%</small></div>
      <ol class="steps">${rows.join("")}</ol>${check}${led}
      <details><summary>How to remember the colours</summary><p>${MEMO}</p>
      <p>Gold and silver only appear as the multiplier (÷10, ÷100) or tolerance (±5%, ±10%). Start reading from the end where the bands are bunched up; the tolerance band usually has a gap before it.</p>
      <p>Always check with a multimeter on Ω if you're unsure: colours shift under warm light.</p></details>`;
  }

  // Draw a resistor as SVG with the given bands.
  function svg(bands, opts) {
    opts = opts || {};
    const w = 260, h = 70, x0 = 55, x1 = 205;
    const n = bands.length;
    let out = "";
    bands.forEach((b, i) => {
      // Value bands bunch up at the left; the tolerance band (4+ bands) sits apart on the right.
      const bx = n >= 4 && i === n - 1 ? x1 - 26 : x0 + 20 + i * 17;
      out += `<rect x="${bx}" y="17" width="10" height="36" fill="${C[b] ? C[b].sw : "#333"}" stroke="#0003" ${opts.pick ? `data-i="${i}" class="pickband"` : ""}/>`;
    });
    const body = opts.body || "#d9c39a";
    return `<svg viewBox="0 0 ${w} ${h}" class="res-svg" role="img" aria-label="Resistor ${bands.join(" ")}">
      <line x1="0" y1="35" x2="${w}" y2="35" stroke="#aab" stroke-width="4"/>
      <rect x="${x0}" y="14" width="${x1 - x0}" height="42" rx="18" fill="${body}" stroke="#0004"/>
      ${out}</svg>`;
  }

  // ---------- Colour matching for the camera ----------
  function lab(rgb) {
    const f = (c) => { c /= 255; return c > 0.04045 ? Math.pow((c + 0.055) / 1.055, 2.4) : c / 12.92; };
    const [r, g, b] = rgb.map(f);
    let X = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047, Y = r * 0.2126 + g * 0.7152 + b * 0.0722, Z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
    const t = (v) => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
    X = t(X); Y = t(Y); Z = t(Z);
    return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
  }
  const camLab = Object.fromEntries(NAMES.map((n) => [n, lab(C[n].cam)]));
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
  // Nearest band colour to an RGB sample. Lightness counts a little less, to cope with shadows.
  function nearest(rgb) {
    const L = lab(rgb);
    let best = null, bd = 1e9;
    for (const n of NAMES) {
      const c = camLab[n];
      const d = Math.hypot((L[0] - c[0]) * 0.6, L[1] - c[1], L[2] - c[2]);
      if (d < bd) { bd = d; best = n; }
    }
    return { name: best, d: bd };
  }

  // Random standard resistor for quizzes.
  function randomBands(nb) {
    nb = nb || 4;
    if (nb === 4) {
      const v = E12[Math.floor(Math.random() * 12)];
      const p = Math.floor(Math.random() * 6) - 1; // 1 Ω to 1 MΩ range
      const tol = Math.random() < 0.8 ? "gold" : "silver";
      return [DIGITS[Math.floor(v / 10)], DIGITS[v % 10], MULTS.find((m) => C[m].m === p), tol];
    }
    const v = E96[Math.floor(Math.random() * 96)];
    const p = Math.floor(Math.random() * 5) - 1;
    return [DIGITS[Math.floor(v / 100)], DIGITS[Math.floor(v / 10) % 10], DIGITS[v % 10], MULTS.find((m) => C[m].m === p), "brown"];
  }

  return { C, NAMES, DIGITS, MULTS, TOLS, decode, lesson, svg, nearest, dist, lab, fmt, series, randomBands, E12, MEMO };
})();
