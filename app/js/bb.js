// Breadboard diagrams: every circuit shape three ways. The schematic, the same circuit on a
// breadboard, and the path the current takes (moving dots). Tap any hole to light up
// everything joined to it, so you can see which holes are connected inside the board.
EB.BB = (function () {
  const { $, $$, esc } = EB;
  const COLS = 16, X0 = 64, DX = 15;
  // Rows from top to bottom. a–e are joined in each column, f–j too, and the rails run sideways.
  const ROWY = { "+t": 16, "-t": 30, a: 56, b: 70, c: 84, d: 98, e: 112, f: 146, g: 160, h: 174, i: 188, j: 202, "-b": 228, "+b": 242 };
  const W = X0 + COLS * DX + 10, H = 258;
  const hx = (c) => X0 + (c - 1) * DX;
  function pos(id) {
    const m = String(id).match(/^([+-][tb]|[a-j])(\d+)$/);
    if (!m) return null;
    return [hx(+m[2]), ROWY[m[1]]];
  }
  // Which holes are joined to this one.
  function group(id) {
    const m = String(id).match(/^([+-][tb]|[a-j])(\d+)$/); if (!m) return [];
    const r = m[1], c = +m[2];
    if (r.length === 2) return Array.from({ length: COLS }, (_, i) => r + (i + 1));
    const half = "abcde".includes(r) ? "abcde" : "fghij";
    return [...half].map((x) => x + c);
  }
  function groupName(id) {
    const m = String(id).match(/^([+-][tb]|[a-j])(\d+)$/); if (!m) return "";
    const r = m[1], c = +m[2];
    if (r.length === 2) return `the ${r[0] === "+" ? "+ (red)" : "− (blue)"} rail along the ${r[1] === "t" ? "top" : "bottom"}`;
    return `column ${c}, holes ${"abcde".includes(r) ? "a to e" : "f to j"}`;
  }
  const LEDC = { red: "#ff4a4a", green: "#3ee07a", blue: "#4a8dff", white: "#f4f4f4", yellow: "#ffd23f" };
  const BANDS = { 10: ["#7a4a24", "#111", "#111"], 22: ["#e33", "#e33", "#111"], 33: ["#f80", "#f80", "#111"], 47: ["#ee0", "#a0a", "#111"], 68: ["#38f", "#888", "#111"], 100: ["#7a4a24", "#111", "#7a4a24"], 150: ["#7a4a24", "#2a2", "#7a4a24"], 220: ["#e33", "#e33", "#7a4a24"], 330: ["#f80", "#f80", "#7a4a24"], 470: ["#ee0", "#a0a", "#7a4a24"], 1000: ["#7a4a24", "#111", "#e33"], 10000: ["#7a4a24", "#111", "#f80"] };

  // ---------- Breadboard drawing ----------
  function board(d) {
    let s = `<rect x="44" y="2" width="${W - 46}" height="${H - 4}" rx="8" fill="#f1ede3" stroke="#c9c4b8"/>`;
    s += `<rect x="44" y="124" width="${W - 46}" height="10" fill="#e2ddd0"/>`;
    [["+t", "#d33"], ["-t", "#36c"], ["-b", "#36c"], ["+b", "#d33"]].forEach(([r, c]) => { s += `<line x1="56" x2="${W - 12}" y1="${ROWY[r] + (r[0] === "+" ? (r[1] === "t" ? -8 : 8) : (r[1] === "t" ? 8 : -8))}" y2="${ROWY[r] + (r[0] === "+" ? (r[1] === "t" ? -8 : 8) : (r[1] === "t" ? 8 : -8))}" stroke="${c}" stroke-width="1.5"/>`; s += `<text x="50" y="${ROWY[r] + 4}" font-size="10" fill="${c}" text-anchor="middle">${r[0] === "+" ? "+" : "−"}</text>`; });
    for (let c = 1; c <= COLS; c++) {
      s += `<text x="${hx(c)}" y="${ROWY.a - 9}" font-size="7" fill="#8a8578" text-anchor="middle">${c}</text>`;
      Object.keys(ROWY).forEach((r) => { s += `<rect x="${hx(c) - 3}" y="${ROWY[r] - 3}" width="6" height="6" rx="1" fill="#5b5649"/>`; });
    }
    "abcdefghij".split("").forEach((r) => { s += `<text x="58" y="${ROWY[r] + 3}" font-size="7" fill="#8a8578" text-anchor="middle">${r}</text>`; });
    // The battery sits off the board, its leads into the top rails.
    if (d.bat) {
      s += `<rect x="6" y="30" width="30" height="58" rx="4" fill="#2b2f36" stroke="#111"/><rect x="14" y="25" width="14" height="6" fill="#999"/>`;
      s += `<text x="21" y="56" font-size="10" fill="#fff" text-anchor="middle" font-weight="700">${esc(d.bat)}</text><text x="21" y="42" font-size="9" fill="#f66" text-anchor="middle">+</text><text x="21" y="82" font-size="9" fill="#6af" text-anchor="middle">−</text>`;
      s += `<path d="M 21 25 C 21 10, 40 16, ${hx(1)} 16" fill="none" stroke="#d33" stroke-width="2.4"/><path d="M 30 84 C 48 84, 44 30, ${hx(1)} 30" fill="none" stroke="#222" stroke-width="2.4"/>`;
    }
    return s;
  }
  // Big invisible tap targets over every hole, on top of everything, so a finger can hit one.
  function hits() {
    let s = "";
    for (let c = 1; c <= COLS; c++) Object.keys(ROWY).forEach((r) => { s += `<rect class="bb-hole" data-h="${r}${c}" x="${hx(c) - 7}" y="${ROWY[r] - 7}" width="14" height="14" fill="transparent"><title>${r}${c}</title></rect>`; });
    return s;
  }
  function part(p) {
    const A = pos(p.a), B = pos(p.b);
    if (p.t === "w") {
      const col = { red: "#d33", black: "#222", blue: "#36c", yellow: "#d9a400", green: "#2a2", orange: "#e85d1a" }[p.c || "yellow"];
      const mx = (A[0] + B[0]) / 2, my = Math.min(A[1], B[1]) - (A[1] === B[1] ? 14 : 4);
      return `<path d="M ${A[0]} ${A[1]} Q ${mx} ${my}, ${B[0]} ${B[1]}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    if (p.t === "r") {
      const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, ang = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI;
      const b = BANDS[p.v] || ["#888", "#888", "#888"];
      return `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="#9a9a9a" stroke-width="1.6"/>
        <g transform="translate(${mx} ${my}) rotate(${ang})"><rect x="-14" y="-5" width="28" height="10" rx="4" fill="#e8c99a" stroke="#a88a5a"/>
        ${b.map((c, i) => `<rect x="${-9 + i * 5}" y="-5" width="2.6" height="10" fill="${c}"/>`).join("")}<rect x="7" y="-5" width="2.6" height="10" fill="#c9a227"/></g>
        ${p.label ? `<text x="${mx}" y="${my - 9}" font-size="8" fill="#333" text-anchor="middle">${esc(p.label)}</text>` : ""}`;
    }
    if (p.t === "led") {
      const c = LEDC[p.col] || LEDC.red, mx = (A[0] + B[0]) / 2, top = Math.min(A[1], B[1]) - 20;
      return `<line x1="${A[0]}" y1="${A[1]}" x2="${mx - 3}" y2="${top + 6}" stroke="#9a9a9a" stroke-width="1.6"/><line x1="${B[0]}" y1="${B[1]}" x2="${mx + 3}" y2="${top + 6}" stroke="#9a9a9a" stroke-width="1.6"/>
        <path d="M ${mx - 7} ${top + 6} L ${mx - 7} ${top - 2} A 7 7 0 0 1 ${mx + 7} ${top - 2} L ${mx + 7} ${top + 6} Z" fill="${c}" fill-opacity=".85" stroke="#555"/>
        <text x="${A[0] - 4}" y="${A[1] - 6}" font-size="8" fill="#c22" text-anchor="end">+</text>${p.label ? `<text x="${mx}" y="${top - 12}" font-size="8" fill="#333" text-anchor="middle">${esc(p.label)}</text>` : ""}`;
    }
    if (p.t === "m") {
      const mx = (A[0] + B[0]) / 2, my = Math.min(A[1], B[1]) - 34;
      return `<path d="M ${A[0]} ${A[1]} L ${mx - 8} ${my + 12}" stroke="#d33" stroke-width="1.8" fill="none"/><path d="M ${B[0]} ${B[1]} L ${mx + 8} ${my + 12}" stroke="#222" stroke-width="1.8" fill="none"/>
        <rect x="${mx - 16}" y="${my - 10}" width="32" height="22" rx="3" fill="#f0b429" stroke="#8a6a10"/><rect x="${mx - 12}" y="${my - 7}" width="24" height="9" fill="#cde8c8"/><text x="${mx}" y="${my + 1}" font-size="7" text-anchor="middle" font-family="monospace">${esc(p.read || "")}</text><text x="${mx}" y="${my + 10}" font-size="6" text-anchor="middle">${esc(p.mode || "V")}</text>`;
    }
    if (p.t === "tag") {
      return `<line x1="${A[0]}" y1="${A[1]}" x2="${A[0]}" y2="${A[1] + 22}" stroke="#e85d1a" stroke-width="1.6" stroke-dasharray="3 2"/><text x="${A[0]}" y="${A[1] + 32}" font-size="9" fill="#e85d1a" text-anchor="middle" font-weight="700">${esc(p.text)}</text>`;
    }
    return "";
  }
  // Moving dots along each loop the current takes.
  function flow(paths, reduce) {
    return paths.map((pts, k) => {
      const P = pts.map((id) => Array.isArray(id) ? id : pos(id)).filter(Boolean);
      const d = "M " + P.map((p) => p.join(" ")).join(" L ");
      const len = P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
      const dur = Math.max(2.5, len / 45);
      if (reduce) return `<path d="${d}" fill="none" stroke="#e8a400" stroke-width="1.4" stroke-dasharray="4 4" opacity=".9"/>`;
      return `<path d="${d}" fill="none" stroke="#e8a400" stroke-width="1" opacity=".35"/>` + Array.from({ length: 6 }, (_, i) =>
        `<circle r="2.6" fill="#ffb000" stroke="#7a5200" stroke-width=".6"><animateMotion dur="${dur}s" begin="${-(i * dur / 6 + k * 0.4).toFixed(2)}s" repeatCount="indefinite" path="${d}"/></circle>`).join("");
    }).join("");
  }

  // ---------- Schematic helpers (viewBox 0 0 220 150) ----------
  const S = {
    w: (...pts) => `<polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="currentColor" stroke-width="1.6"/>`,
    res(x1, y1, x2, y2, lab) {
      const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, nx = -uy, ny = ux;
      const a = (len - 30) / 2; const pts = [[x1, y1], [x1 + ux * a, y1 + uy * a]];
      for (let i = 0; i < 6; i++) { const t = a + 2.5 + i * 5; const s = i % 2 ? -5 : 5; pts.push([x1 + ux * t + nx * s, y1 + uy * t + ny * s]); }
      pts.push([x1 + ux * (a + 30), y1 + uy * (a + 30)], [x2, y2]);
      // Label beside a vertical resistor, above a horizontal one.
      const side = Math.abs(nx) > 0.5, lx = (x1 + x2) / 2 + (side ? (nx < 0 ? -9 : 9) : 0), ly = (y1 + y2) / 2 + (side ? 3 : -9);
      return `<polyline points="${pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="currentColor" stroke-width="1.6"/>${lab ? `<text x="${lx}" y="${ly}" font-size="9" fill="currentColor" text-anchor="${side ? (nx < 0 ? "end" : "start") : "middle"}">${esc(lab)}</text>` : ""}`;
    },
    // LED pointing from (x1,y1) [anode] to (x2,y2) [cathode].
    led(x1, y1, x2, y2, lab, col) {
      const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, nx = -uy, ny = ux;
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, b = [mx - ux * 6, my - uy * 6], t = [mx + ux * 6, my + uy * 6];
      const c = LEDC[col] || "currentColor";
      return `${S.w([x1, y1], b)}${S.w(t, [x2, y2])}<polygon points="${b[0] + nx * 7},${b[1] + ny * 7} ${b[0] - nx * 7},${b[1] - ny * 7} ${t[0]},${t[1]}" fill="${c}" fill-opacity=".5" stroke="currentColor" stroke-width="1.4"/>
        <line x1="${t[0] + nx * 7}" y1="${t[1] + ny * 7}" x2="${t[0] - nx * 7}" y2="${t[1] - ny * 7}" stroke="currentColor" stroke-width="1.6"/>
        <path d="M ${mx + nx * 9} ${my + ny * 9} l ${nx * 6 + ux * 3} ${ny * 6 + uy * 3} M ${mx + nx * 9 + ux * 5} ${my + ny * 9 + uy * 5} l ${nx * 6 + ux * 3} ${ny * 6 + uy * 3}" stroke="currentColor" stroke-width="1"/>
        ${lab ? `<text x="${mx - nx * 16}" y="${my - ny * 16 + 3}" font-size="9" fill="currentColor" text-anchor="middle">${esc(lab)}</text>` : ""}`;
    },
    // Vertical battery between y1 (+, top) and y2.
    bat(x, y1, y2, lab) {
      const m = (y1 + y2) / 2;
      return `${S.w([x, y1], [x, m - 4])}${S.w([x, m + 4], [x, y2])}<line x1="${x - 11}" y1="${m - 4}" x2="${x + 11}" y2="${m - 4}" stroke="currentColor" stroke-width="1.6"/><line x1="${x - 6}" y1="${m + 4}" x2="${x + 6}" y2="${m + 4}" stroke="currentColor" stroke-width="3"/>
        <text x="${x - 14}" y="${m - 8}" font-size="9" fill="currentColor">+</text><text x="${x - 30}" y="${m + 4}" font-size="9" fill="currentColor" text-anchor="end">${esc(lab || "")}</text>`;
    },
    dot: (x, y) => `<circle cx="${x}" cy="${y}" r="2.6" fill="currentColor"/>`,
    txt: (x, y, t, c) => `<text x="${x}" y="${y}" font-size="9" fill="${c || "#e85d1a"}" text-anchor="middle">${esc(t)}</text>`,
    arrow: (x1, y1, x2, y2, t, c) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c || "#e85d1a"}" stroke-width="1.4" marker-end="url(#ah)"/>${t ? S.txt((x1 + x2) / 2 + (y1 === y2 ? 0 : 12), (y1 + y2) / 2 + (y1 === y2 ? -4 : 3), t, c) : ""}`
  };

  // ---------- The diagrams ----------
  const D = {
    loop: { title: "One loop: battery, resistor, LED", kind: "series",
      say: "One path only. Current leaves the battery's +, goes through the resistor, through the LED (in at the long leg), and back to −.",
      notice: ["The resistor joins column 3 to column 7. The LED's long leg (anode, +) shares column 7 with it.", "The LED's short leg (cathode) is in column 8. A wire takes column 8 back to the − rail.", "The same current flows through every part: there's nowhere else for it to go."],
      bat: "3 V", parts: [{ t: "w", a: "+t3", b: "a3", c: "red" }, { t: "r", a: "b3", b: "b7", v: 68, label: "68 Ω" }, { t: "led", a: "d7", b: "d8", col: "red" }, { t: "w", a: "a8", b: "-t8", c: "black" }],
      flow: [["+t1", "+t3", "a3", "b3", "b7", "d7", "d8", "a8", "-t8", "-t1"]],
      sch: () => `${S.bat(30, 30, 120, "3 V")}${S.w([30, 30], [30, 20], [110, 20])}${S.res(110, 20, 190, 20, "68 Ω")}${S.w([190, 20], [190, 35])}${S.led(190, 35, 190, 110, "red", "red")}${S.w([190, 110], [190, 130], [30, 130], [30, 120])}${S.arrow(60, 12, 95, 12, "I")}` },
    seriesR: { title: "Series: two resistors in one path", kind: "series",
      say: "Series means end to end, one path. The same current goes through both. Their resistances add, and the battery's voltage is shared between them.",
      notice: ["R1 ends in column 7 and R2 starts in column 7: that shared column is the only link between them.", "Nothing else joins column 7, so every electron through R1 must go through R2.", "Total R = R1 + R2. The bigger resistor gets the bigger share of the voltage."],
      bat: "9 V", parts: [{ t: "w", a: "+t3", b: "a3", c: "red" }, { t: "r", a: "b3", b: "b7", v: 1000, label: "R1 1 kΩ" }, { t: "r", a: "d7", b: "d11", v: 470, label: "R2 470 Ω" }, { t: "w", a: "a11", b: "-t11", c: "black" }],
      flow: [["+t1", "+t3", "a3", "b3", "b7", "d7", "d11", "a11", "-t11", "-t1"]],
      sch: () => `${S.bat(30, 30, 120, "9 V")}${S.w([30, 30], [30, 20], [70, 20])}${S.res(70, 20, 150, 20, "R1 1 kΩ")}${S.w([150, 20], [190, 20])}${S.res(190, 20, 190, 120, "R2 470 Ω")}${S.w([190, 120], [190, 130], [30, 130], [30, 120])}${S.txt(110, 45, "same I through both")}` },
    seriesLED: { title: "Series LEDs: one resistor, two LEDs in a chain", kind: "series",
      say: "Each LED takes its forward voltage. What's left over is for the resistor: R = (Vs − Vf1 − Vf2) ÷ I.",
      notice: ["LED 1's short leg and LED 2's long leg share column 9. That's the chain.", "The same current flows through both LEDs, so they match in brightness.", "Two red LEDs use about 4 V, so 3 V can't light them: you need 5 V or more."],
      bat: "5 V", parts: [{ t: "w", a: "+t3", b: "a3", c: "red" }, { t: "r", a: "b3", b: "b7", v: 68, label: "68 Ω" }, { t: "led", a: "d7", b: "d9", col: "red", label: "LED 1" }, { t: "led", a: "e9", b: "e11", col: "red", label: "LED 2" }, { t: "w", a: "a11", b: "-t11", c: "black" }],
      flow: [["+t1", "+t3", "a3", "b3", "b7", "d7", "d9", "e9", "e11", "a11", "-t11", "-t1"]],
      sch: () => `${S.bat(30, 30, 120, "5 V")}${S.w([30, 30], [30, 20], [90, 20])}${S.res(90, 20, 170, 20, "68 Ω")}${S.w([170, 20], [190, 20], [190, 28])}${S.led(190, 28, 190, 74, "LED 1", "red")}${S.led(190, 74, 190, 122, "LED 2", "red")}${S.w([190, 122], [190, 132], [30, 132], [30, 120])}` },
    parallelLED: { title: "Parallel: two LEDs, each with its own resistor", kind: "parallel",
      say: "Parallel means side by side across the same two rails. Each branch gets the full battery voltage. The battery supplies both currents added together.",
      notice: ["Both branches start on the + rail and end on the − rail: the rails are the shared connection.", "Each branch has its own resistor, so each LED's current is set on its own.", "Battery current = branch 1 + branch 2. That's Kirchhoff's current law."],
      bat: "5 V", parts: [{ t: "w", a: "+t3", b: "a3", c: "red" }, { t: "r", a: "b3", b: "b7", v: 220, label: "220 Ω" }, { t: "led", a: "d7", b: "d8", col: "red" }, { t: "w", a: "a8", b: "-t8", c: "black" },
        { t: "w", a: "+t10", b: "a10", c: "red" }, { t: "r", a: "b10", b: "b14", v: 220, label: "220 Ω" }, { t: "led", a: "d14", b: "d15", col: "green" }, { t: "w", a: "a15", b: "-t15", c: "black" }],
      flow: [["+t1", "+t3", "a3", "b3", "b7", "d7", "d8", "a8", "-t8", "-t1"], ["+t1", "+t10", "a10", "b10", "b14", "d14", "d15", "a15", "-t15", "-t1"]],
      sch: () => `${S.bat(26, 40, 120, "5 V")}${S.w([26, 40], [26, 18], [200, 18])}${S.w([26, 120], [26, 138], [200, 138])}${S.dot(110, 18)}${S.dot(110, 138)}${S.res(110, 18, 110, 70, "220 Ω")}${S.led(110, 70, 110, 138, "", "red")}${S.res(200, 18, 200, 70, "220 Ω")}${S.led(200, 70, 200, 138, "", "green")}${S.arrow(60, 10, 95, 10, "I1 + I2")}` },
    sharedR: { title: "Wrong: two parallel LEDs sharing one resistor", kind: "mistake",
      say: "This looks tidy but it goes wrong. The LED with the lower forward voltage takes most of the current, and can burn out while the other stays dim.",
      notice: ["Both anodes are in column 6, after one resistor.", "Real LEDs never have exactly the same Vf, even two from the same bag.", "Fix: give each LED its own resistor, as in the parallel diagram."],
      bat: "5 V", parts: [{ t: "w", a: "+t2", b: "a2", c: "red" }, { t: "r", a: "b2", b: "b6", v: 100, label: "100 Ω" }, { t: "led", a: "c6", b: "c8", col: "red" }, { t: "led", a: "e6", b: "e10", col: "green" }, { t: "w", a: "a8", b: "-t8", c: "black" }, { t: "w", a: "a10", b: "-t10", c: "black" }],
      flow: [["+t1", "+t2", "a2", "b2", "b6", "c6", "c8", "a8", "-t8", "-t1"]],
      sch: () => `${S.bat(26, 40, 120, "5 V")}${S.w([26, 40], [26, 18], [60, 18])}${S.res(60, 18, 120, 18, "100 Ω")}${S.w([120, 18], [200, 18])}${S.dot(140, 18)}${S.led(140, 18, 140, 138, "red", "red")}${S.led(200, 18, 200, 138, "green", "green")}${S.w([26, 120], [26, 138], [200, 138])}${S.dot(140, 138)}${S.txt(170, 80, "✗ shared R", "#ff6b6b")}` },
    divider: { title: "Voltage divider: two resistors, output from the middle", kind: "series",
      say: "Two resistors in series share the voltage. The middle point sits part-way between + and −: Vout = Vin × R2 ÷ (R1 + R2).",
      notice: ["Column 7 is the middle point. Measure Vout there, with the black probe on −.", "If R1 = R2, Vout is exactly half of Vin.", "Anything you connect to Vout draws current and pulls it down. That's called loading."],
      bat: "9 V", parts: [{ t: "w", a: "+t3", b: "a3", c: "red" }, { t: "r", a: "b3", b: "b7", v: 10000, label: "R1 10 kΩ" }, { t: "r", a: "c7", b: "c11", v: 10000, label: "R2 10 kΩ" }, { t: "w", a: "a11", b: "-t11", c: "black" }, { t: "tag", a: "e7", text: "Vout" }],
      flow: [["+t1", "+t3", "a3", "b3", "b7", "c7", "c11", "a11", "-t11", "-t1"]],
      sch: () => `${S.bat(30, 30, 120, "9 V")}${S.w([30, 30], [30, 16], [150, 16])}${S.res(150, 16, 150, 74, "R1")}${S.res(150, 74, 150, 132, "R2")}${S.w([150, 132], [150, 140], [30, 140], [30, 120])}${S.dot(150, 74)}${S.w([150, 74], [200, 74])}${S.txt(205, 70, "Vout")}` },
    sameStrip: { title: "Wrong: both LED legs in the same column", kind: "mistake",
      say: "Both legs are in column 7, and column 7 is one strip of metal. The current takes the easy way through the strip and the LED never lights.",
      notice: ["Tap a hole in column 7: both LED legs light up as one connection.", "Fix: turn the LED so its legs are in two different columns.", "The same mistake with a resistor shorts the resistor out."],
      bat: "3 V", parts: [{ t: "w", a: "+t3", b: "a3", c: "red" }, { t: "r", a: "b3", b: "b7", v: 68, label: "68 Ω" }, { t: "led", a: "d7", b: "e7", col: "red" }, { t: "w", a: "a7", b: "-t9", c: "black" }],
      flow: [["+t1", "+t3", "a3", "b3", "b7", "a7", "-t9", "-t1"]],
      sch: () => `${S.bat(30, 30, 120, "3 V")}${S.w([30, 30], [30, 20], [110, 20])}${S.res(110, 20, 190, 20, "68 Ω")}${S.w([190, 20], [190, 130], [30, 130], [30, 120])}${S.dot(190, 50)}${S.dot(190, 110)}${S.w([190, 50], [160, 50])}${S.led(160, 50, 160, 110, "", "red")}${S.w([160, 110], [190, 110])}${S.txt(120, 85, "shorted out", "#ff6b6b")}` },
    ammeter: { title: "Measuring current: the meter goes in the gap", kind: "measure",
      say: "To measure current, the current has to flow through the meter. Make a gap in the loop and let the meter bridge it. Red probe on the side the current comes from.",
      notice: ["The LED's short leg is in column 8. The return wire starts in column 10, so there's a gap.", "The meter's red probe goes in column 8, black in column 10. Now all the current goes through the meter.", "Voltage is the other way round: no gap, one probe each side of the part."],
      bat: "3 V", parts: [{ t: "w", a: "+t3", b: "a3", c: "red" }, { t: "r", a: "b3", b: "b7", v: 68, label: "68 Ω" }, { t: "led", a: "d7", b: "d8", col: "red" }, { t: "m", a: "b8", b: "b10", mode: "mA", read: "14.7" }, { t: "w", a: "a10", b: "-t10", c: "black" }],
      flow: [["+t1", "+t3", "a3", "b3", "b7", "d7", "d8", "b8", [hx(9) - 8, 54], [hx(9) + 8, 54], "b10", "a10", "-t10", "-t1"]],
      sch: () => `${S.bat(30, 30, 120, "3 V")}${S.w([30, 30], [30, 20], [100, 20])}${S.res(100, 20, 170, 20, "68 Ω")}${S.w([170, 20], [190, 20], [190, 28])}${S.led(190, 28, 190, 88, "", "red")}${S.w([190, 88], [190, 98])}<circle cx="190" cy="112" r="13" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="190" y="116" font-size="11" text-anchor="middle" fill="currentColor">A</text>${S.w([190, 125], [190, 136], [30, 136], [30, 120])}` }
  };

  // ---------- Mount one diagram ----------
  function mount(host, id, opts) {
    const d = D[id]; host.innerHTML = ""; if (!d) return;
    const el = document.createElement("div"); host.appendChild(el);
    opts = opts || {};
    const reduce = matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.classList.add("bbd");
    el.innerHTML = `<h3>${esc(d.title)}</h3><p>${esc(d.say)}</p>
      <div class="bbd-grid"><figure class="bbd-sch"><figcaption>Schematic</figcaption><svg viewBox="0 0 220 150" role="img" aria-label="Schematic: ${esc(d.title)}"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#e85d1a"/></marker></defs>${d.sch()}</svg></figure>
      <figure class="bbd-board"><figcaption>On a breadboard <span class="hint">· tap a hole to see what it's joined to</span></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Breadboard: ${esc(d.title)}"><g class="bb-base">${board(d)}</g><g class="bb-hl"></g><g class="bb-parts">${d.parts.map(part).join("")}</g><g class="bb-flow"${opts.flow === false ? " hidden" : ""}>${flow(d.flow, reduce)}</g><g class="bb-hit">${hits()}</g></svg>
      <div class="row"><button type="button" class="btn small ghost" data-bb="flow">${opts.flow === false ? "▶ Show the current" : "⏸ Hide the current"}</button></div><p class="bb-info hint" aria-live="polite">The moving dots are the current (conventional current: + to −).</p></figure></div>
      <ul class="bbd-notice">${d.notice.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>`;
    const hl = $(".bb-hl", el), info = $(".bb-info", el);
    el.addEventListener("click", (e) => {
      const h = e.target.closest(".bb-hole");
      if (h) {
        const g = group(h.dataset.h);
        hl.innerHTML = g.map((id) => { const p = pos(id); return `<rect x="${p[0] - 5}" y="${p[1] - 5}" width="10" height="10" rx="2" fill="#2589bd" fill-opacity=".55"/>`; }).join("");
        const touching = d.parts.filter((p) => g.includes(p.a) || g.includes(p.b)).map((p) => p.t === "w" ? "a wire" : p.t === "r" ? `the ${p.label || "resistor"}` : p.t === "led" ? `an LED's ${g.includes(p.a) ? "long leg (+)" : "short leg (−)"}` : p.t === "m" ? `the meter's ${g.includes(p.a) ? "red" : "black"} probe` : "the Vout point");
        info.textContent = `${groupName(h.dataset.h)}: ${touching.length ? "joins " + touching.join(", ") : "nothing plugged in here"}.`;
        return;
      }
      const b = e.target.closest("[data-bb=flow]");
      if (b) { const f = $(".bb-flow", el); f.hidden = !f.hidden; b.textContent = f.hidden ? "▶ Show the current" : "⏸ Hide the current"; }
    });
  }
  // A gallery: series and parallel side by side, then the rest.
  function gallery(el, ids) {
    ids = ids || Object.keys(D);
    el.innerHTML = ids.map((id) => `<div class="card" data-bbg="${id}"></div>`).join("");
    ids.forEach((id) => mount($(`[data-bbg="${id}"]`, el), id));
  }
  return { mount, gallery, D, group };
})();
