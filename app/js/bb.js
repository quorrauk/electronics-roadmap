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
  const BANDS = { 10: ["#7a4a24", "#111", "#111"], 22: ["#e33", "#e33", "#111"], 33: ["#f80", "#f80", "#111"], 47: ["#ee0", "#a0a", "#111"], 68: ["#38f", "#888", "#111"], 100: ["#7a4a24", "#111", "#7a4a24"], 150: ["#7a4a24", "#2a2", "#7a4a24"], 220: ["#e33", "#e33", "#7a4a24"], 330: ["#f80", "#f80", "#7a4a24"], 470: ["#ee0", "#a0a", "#7a4a24"], 1000: ["#7a4a24", "#111", "#e33"], 10000: ["#7a4a24", "#111", "#f80"], 2200: ["#e33", "#e33", "#e33"], 4700: ["#ee0", "#a0a", "#e33"], 100000: ["#7a4a24", "#111", "#ee0"] };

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
        ${p.label ? (p.lpos === "end" ? `<text x="${B[0] + 6}" y="${B[1] + 3}" font-size="8" fill="#333">${esc(p.label)}</text>` : `<text x="${mx}" y="${my - 9}" font-size="8" fill="#333" text-anchor="middle">${esc(p.label)}</text>`) : ""}`;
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
      return `<line x1="${A[0]}" y1="${A[1]}" x2="${A[0]}" y2="${A[1] + 14}" stroke="#e85d1a" stroke-width="1.6" stroke-dasharray="3 2"/><text x="${A[0]}" y="${A[1] + 23}" font-size="8.5" fill="#e85d1a" text-anchor="middle" font-weight="700">${esc(p.text)}</text>`;
    }
    if (p.t === "cap") {
      // Electrolytic: blue can, stripe on the − side. Ceramic (p.small): a small orange disc.
      const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2 - (A[1] === B[1] ? 12 : 0);
      const legs = `<line x1="${A[0]}" y1="${A[1]}" x2="${mx - 2}" y2="${my}" stroke="#9a9a9a" stroke-width="1.5"/><line x1="${B[0]}" y1="${B[1]}" x2="${mx + 2}" y2="${my}" stroke="#9a9a9a" stroke-width="1.5"/>`;
      const body = p.small ? `<circle cx="${mx}" cy="${my}" r="5" fill="#e0952f" stroke="#8a5a10"/>` : `<rect x="${mx - 6}" y="${my - 9}" width="12" height="16" rx="3" fill="#2e5fb8" stroke="#163a7a"/><rect x="${mx + 2}" y="${my - 9}" width="3" height="16" fill="#cfd8e6"/>`;
      return `${legs}${body}${p.label ? `<text x="${mx}" y="${my - 12}" font-size="8" fill="#333" text-anchor="middle">${esc(p.label)}</text>` : ""}`;
    }
    if (p.t === "ldr") {
      const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
      return `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="#9a9a9a" stroke-width="1.6"/><circle cx="${mx}" cy="${my}" r="7" fill="#d8b26a" stroke="#8a6a30"/><path d="M ${mx - 4} ${my - 3} q 2 3 4 0 t 4 0 M ${mx - 4} ${my + 2} q 2 3 4 0 t 4 0" stroke="#a33" fill="none" stroke-width="1"/>${p.label ? `<text x="${mx}" y="${my - 10}" font-size="8" fill="#333" text-anchor="middle">${esc(p.label)}</text>` : ""}`;
    }
    if (p.t === "btn") {
      const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
      return `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="#9a9a9a" stroke-width="1.6"/><rect x="${mx - 8}" y="${my - 8}" width="16" height="16" rx="2" fill="#333" stroke="#111"/><circle cx="${mx}" cy="${my}" r="4.5" fill="#888"/>${p.label ? `<text x="${mx}" y="${my - 11}" font-size="8" fill="#333" text-anchor="middle">${esc(p.label)}</text>` : ""}`;
    }
    if (p.t === "ic") {
      // A DIP chip across the centre gap: pins 1 to n/2 along row f, the rest back along row e.
      const n = p.pins.length, half = n / 2, x0 = hx(p.c) - 7, x1 = hx(p.c + half - 1) + 7;
      let g = `<rect x="${x0}" y="${ROWY.e + 4}" width="${x1 - x0}" height="${ROWY.f - ROWY.e - 8}" rx="2" fill="#1d1f24" stroke="#000"/><circle cx="${x0 + 5}" cy="${ROWY.f - 9}" r="2" fill="#555"/><text x="${(x0 + x1) / 2}" y="${(ROWY.e + ROWY.f) / 2 + 3}" font-size="6.5" fill="#ddd" text-anchor="middle" font-weight="700">${esc(p.name)}</text>`;
      for (let i = 0; i < half; i++) g += `<text x="${hx(p.c + i)}" y="${ROWY.f - 6}" font-size="5" fill="#9ab" text-anchor="middle">${i + 1}</text><text x="${hx(p.c + i)}" y="${ROWY.e + 10}" font-size="5" fill="#9ab" text-anchor="middle">${n - i}</text>`;
      return g;
    }
    if (p.t === "reg") {
      const P = p.pins.map(pos), mx = P[1][0], top = P[0][1] - 30;
      // A transistor (p.legs) is a TO-92: a black half-round body with no metal tab.
      if (p.legs) return `${P.map((q) => `<line x1="${q[0]}" y1="${q[1]}" x2="${q[0]}" y2="${top + 14}" stroke="#9a9a9a" stroke-width="1.8"/>`).join("")}<path d="M ${P[0][0] - 6} ${top + 16} L ${P[0][0] - 6} ${top + 2} L ${P[2][0] + 6} ${top + 2} L ${P[2][0] + 6} ${top + 16} Q ${mx} ${top + 24} ${P[0][0] - 6} ${top + 16} Z" fill="#1d1f24"/><text x="${mx}" y="${top + 11}" font-size="6.5" fill="#ddd" text-anchor="middle">${esc(p.name)}</text>${P.map((q, i) => `<text x="${q[0]}" y="${top - 2}" font-size="6" fill="#555" text-anchor="middle">${esc(p.legs[i])}</text>`).join("")}`;
      return `${P.map((q) => `<line x1="${q[0]}" y1="${q[1]}" x2="${q[0]}" y2="${top + 18}" stroke="#9a9a9a" stroke-width="1.8"/>`).join("")}<rect x="${P[0][0] - 6}" y="${top - 8}" width="${P[2][0] - P[0][0] + 12}" height="8" fill="#aaa" stroke="#777"/><rect x="${P[0][0] - 6}" y="${top}" width="${P[2][0] - P[0][0] + 12}" height="18" fill="#1d1f24"/><text x="${mx}" y="${top + 12}" font-size="7" fill="#ddd" text-anchor="middle">${esc(p.name)}</text>`;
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

  // ---------- More schematic symbols ----------
  Object.assign(S, {
    // Capacitor from (x1,y1) [+] to (x2,y2): two plates across the line.
    cap(x1, y1, x2, y2, lab) {
      const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, nx = -uy, ny = ux;
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, a = [mx - ux * 3, my - uy * 3], b = [mx + ux * 3, my + uy * 3];
      const side = Math.abs(nx) > 0.5;
      return `${S.w([x1, y1], a)}${S.w(b, [x2, y2])}<line x1="${a[0] + nx * 9}" y1="${a[1] + ny * 9}" x2="${a[0] - nx * 9}" y2="${a[1] - ny * 9}" stroke="currentColor" stroke-width="1.8"/><line x1="${b[0] + nx * 9}" y1="${b[1] + ny * 9}" x2="${b[0] - nx * 9}" y2="${b[1] - ny * 9}" stroke="currentColor" stroke-width="1.8"/>${lab ? `<text x="${mx + (side ? (nx < 0 ? -12 : 12) : 0)}" y="${my + (side ? 3 : -12)}" font-size="9" fill="currentColor" text-anchor="${side ? (nx < 0 ? "end" : "start") : "middle"}">${esc(lab)}</text>` : ""}`;
    },
    // Push button between two points on a vertical line.
    btn(x, y1, y2, lab) { const m = (y1 + y2) / 2; return `${S.w([x, y1], [x, m - 7])}${S.w([x, m + 7], [x, y2])}<line x1="${x - 2}" y1="${m - 7}" x2="${x + 8}" y2="${m + 5}" stroke="currentColor" stroke-width="1.6"/><line x1="${x + 3}" y1="${m - 1}" x2="${x + 12}" y2="${m - 1}" stroke="currentColor"/>${lab ? `<text x="${x + 14}" y="${m + 3}" font-size="9" fill="currentColor">${esc(lab)}</text>` : ""}`; },
    // A labelled box with pins: pins = [[x, y, "label", anchor]].
    box(x, y, w, h, name, pins, at) { return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="${at ? at[0] : x + w / 2}" y="${at ? at[1] : y + h / 2 + 4}" font-size="10" fill="currentColor" text-anchor="middle" font-weight="700">${esc(name)}</text>${pins.map(([px, py, t, an]) => `<text x="${px}" y="${py}" font-size="7" fill="currentColor" text-anchor="${an || "middle"}" opacity=".8">${esc(t)}</text>`).join("")}`; },
    gnd(x, y) { return `${S.w([x, y], [x, y + 4])}<line x1="${x - 7}" y1="${y + 4}" x2="${x + 7}" y2="${y + 4}" stroke="currentColor" stroke-width="1.6"/><line x1="${x - 4}" y1="${y + 7}" x2="${x + 4}" y2="${y + 7}" stroke="currentColor"/>`; }
  });
  // The 555 drawn the same way in both 555 schematics. Box 90..150 × 30..110.
  const S555 = () => S.box(90, 30, 60, 80, "555", [[105, 39, "8 VCC"], [137, 39, "4 RST"], [93, 52, "7 DIS", "start"], [93, 70, "6 THR", "start"], [93, 88, "2 TRIG", "start"], [147, 63, "3 OUT", "end"], [120, 106, "1 GND"]], [133, 86]);
  const POWER555 = [{ t: "w", a: "+t1", b: "+b1", c: "red" }, { t: "w", a: "-t2", b: "-b2", c: "black" }, { t: "ic", c: 6, name: "NE555", pins: ["GND", "TRIG", "OUT", "RESET", "CTRL", "THRESH", "DISCH", "VCC"] },
    { t: "w", a: "a6", b: "+t6", c: "red" }, { t: "w", a: "j6", b: "-b6", c: "black" }, { t: "w", a: "j9", b: "+b9", c: "red" }];
  Object.assign(D, {
    kvl: { title: "Kirchhoff's voltage law: round the loop", kind: "series",
      say: "Walk round any loop. The battery lifts the voltage up; each part drops some. Every rise and drop added together comes to zero.",
      notice: ["The 9 V rise is shared: 6.1 V across R1, 2.9 V across R2.", "6.1 + 2.9 = 9.0. If your drops don't add up to the supply, a reading or a sum is wrong.", "It works for any loop, however many parts are in it."],
      bat: "9 V", parts: D.seriesR.parts, flow: D.seriesR.flow,
      sch: () => `${S.bat(30, 30, 120, "9 V")}${S.w([30, 30], [30, 20], [70, 20])}${S.res(70, 20, 150, 20, "1 kΩ")}${S.w([150, 20], [190, 20])}${S.res(190, 20, 190, 120, "470 Ω")}${S.w([190, 120], [190, 130], [30, 130], [30, 120])}${S.arrow(46, 110, 46, 40, "+9 V", "#4ade80")}${S.txt(110, 45, "−6.1 V")}${S.txt(168, 75, "−2.9 V")}${S.txt(110, 100, "+9 − 6.1 − 2.9 = 0", "#4ade80")}` },
    kcl: { title: "Kirchhoff's current law: one junction, three branches", kind: "parallel",
      say: "All the current flowing into a junction flows out again. None is made or lost there. The battery's current splits three ways and joins up again at the − rail.",
      notice: ["Column 6 is the junction: one wire in, three resistors out. Each resistor's far end has its own wire to the − rail.", "I in = I1 + I2 + I3. With 9 V and 1 kΩ, 2.2 kΩ and 4.7 kΩ that's 9 + 4.1 + 1.9 = 15 mA.", "The smallest resistor takes the biggest share."],
      bat: "9 V", parts: [{ t: "w", a: "+t6", b: "a6", c: "red" }, { t: "r", a: "b6", b: "b9", v: 1000, label: "1k", lpos: "end" }, { t: "r", a: "c6", b: "c12", v: 2200, label: "2.2k", lpos: "end" }, { t: "r", a: "d6", b: "d15", v: 4700, label: "4.7k", lpos: "end" },
        { t: "w", a: "a9", b: "-t9", c: "black" }, { t: "w", a: "a12", b: "-t12", c: "black" }, { t: "w", a: "a15", b: "-t15", c: "black" }, { t: "tag", a: "e9", text: "I1" }, { t: "tag", a: "e12", text: "I2" }, { t: "tag", a: "e15", text: "I3" }],
      flow: [["+t1", "+t6", "a6", "b6", "b9", "a9", "-t9", "-t1"], ["+t1", "+t6", "a6", "c6", "c12", "a12", "-t12", "-t1"], ["+t1", "+t6", "a6", "d6", "d15", "a15", "-t15", "-t1"]],
      sch: () => `${S.bat(24, 40, 120, "")}${S.w([24, 40], [24, 18], [200, 18])}${S.w([24, 120], [24, 138], [200, 138])}${S.dot(90, 18)}${S.dot(145, 18)}${S.dot(90, 138)}${S.dot(145, 138)}${S.res(90, 18, 90, 138, "1k")}${S.res(145, 18, 145, 138, "2.2k")}${S.res(200, 18, 200, 138, "4.7k")}${S.arrow(40, 10, 80, 10, "I in")}${S.arrow(100, 50, 100, 70, "")}${S.txt(108, 86, "I1")}${S.txt(163, 86, "I2")}${S.txt(212, 70, "I3")}` },
    twoSource: { title: "Two batteries feeding one node", kind: "series", parts: [], flow: [],
      say: "Two supplies push into one point through their own resistors, and a third resistor goes to ground. Kirchhoff's current law at that point gives you its voltage.",
      notice: ["Call the middle point Vn. Current in from the 9 V side: (9 − Vn) ÷ R1. From the 5 V side: (5 − Vn) ÷ R2. Out to ground: Vn ÷ R3.", "In = out gives one equation with one unknown. That's nodal analysis.", "If Vn came out above 9 V, the 9 V battery would be charged backwards, which tells you a sign is wrong."],
      sim: "Falstad or Tinkercad: two batteries (9 V and 5 V), R1 1 kΩ, R2 2.2 kΩ, R3 4.7 kΩ, as in the schematic. Measure the middle point to ground.",
      sch: () => `${S.bat(22, 40, 120, "")}${S.txt(22, 34, "9 V", "currentColor")}${S.bat(198, 40, 120, "")}${S.txt(198, 34, "5 V", "currentColor")}${S.w([22, 40], [22, 20], [50, 20])}${S.res(50, 20, 105, 20, "R1 1k")}${S.w([105, 20], [115, 20])}${S.res(115, 20, 170, 20, "R2 2.2k")}${S.w([170, 20], [198, 20], [198, 40])}${S.dot(110, 20)}${S.res(110, 20, 110, 120, "R3 4.7k")}${S.w([22, 120], [22, 136], [198, 136], [198, 120])}${S.w([110, 120], [110, 136])}${S.dot(110, 136)}${S.txt(110, 12, "Vn")}` },
    ldr: { title: "Light sensor divider: an LDR on top", kind: "series",
      say: "An LDR's resistance drops in bright light. Put it on top of a divider and the middle voltage goes up when it gets brighter.",
      notice: ["Bright: LDR about 1 kΩ, so Vout = 5 × 10k ÷ 11k ≈ 4.5 V.", "Dark: LDR about 100 kΩ, so Vout = 5 × 10k ÷ 110k ≈ 0.45 V.", "Swap the LDR and the 10 kΩ and it works the other way round: higher in the dark."],
      bat: "5 V", parts: [{ t: "w", a: "+t3", b: "a3", c: "red" }, { t: "ldr", a: "b3", b: "b7", label: "LDR" }, { t: "r", a: "c7", b: "c11", v: 10000, label: "10 kΩ" }, { t: "w", a: "a11", b: "-t11", c: "black" }, { t: "tag", a: "e7", text: "Vout" }],
      flow: [["+t1", "+t3", "a3", "b3", "b7", "c7", "c11", "a11", "-t11", "-t1"]],
      sch: () => `${S.bat(30, 30, 120, "5 V")}${S.w([30, 30], [30, 16], [150, 16])}${S.res(150, 16, 150, 74, "LDR")}<circle cx="150" cy="45" r="14" fill="none" stroke="currentColor" stroke-width="1"/>${S.res(150, 74, 150, 132, "10 kΩ")}${S.w([150, 132], [150, 140], [30, 140], [30, 120])}${S.dot(150, 74)}${S.w([150, 74], [200, 74])}${S.txt(205, 70, "Vout")}` },
    loading: { title: "Loading: a divider with something plugged in", kind: "series",
      say: "Connect a load to Vout and it sits in parallel with the bottom resistor. The bottom of the divider gets smaller, so Vout drops.",
      notice: ["10 kΩ and 10 kΩ on 9 V gives 4.5 V with nothing connected.", "Add a 10 kΩ load: the bottom becomes 10k ∥ 10k = 5 kΩ, so Vout falls to 3 V.", "Rule of thumb: keep the load at least 10 times the bottom resistor. To power something, use a regulator, not a divider."],
      bat: "9 V", parts: [{ t: "w", a: "+t3", b: "a3", c: "red" }, { t: "r", a: "b3", b: "b7", v: 10000, label: "R1 10 kΩ" }, { t: "r", a: "c7", b: "c11", v: 10000, label: "R2 10k", lpos: "end" }, { t: "r", a: "d7", b: "d11", v: 10000, label: "load 10k", lpos: "end" }, { t: "w", a: "a11", b: "-t11", c: "black" }, { t: "tag", a: "e7", text: "Vout" }],
      flow: [["+t1", "+t3", "a3", "b3", "b7", "c7", "c11", "a11", "-t11", "-t1"], ["+t1", "+t3", "a3", "b3", "b7", "d7", "d11", "a11", "-t11", "-t1"]],
      sch: () => `${S.bat(30, 30, 120, "9 V")}${S.w([30, 30], [30, 16], [120, 16])}${S.res(120, 16, 120, 74, "R1")}${S.res(120, 74, 120, 132, "R2")}${S.w([120, 132], [120, 140], [30, 140], [30, 120])}${S.dot(120, 74)}${S.w([120, 74], [180, 74])}${S.res(180, 74, 180, 132, "load")}${S.w([180, 132], [180, 140], [120, 140])}${S.dot(120, 140)}${S.txt(150, 68, "Vout")}` },
    internalR: { title: "A real battery: a perfect source and a hidden resistor", kind: "series", parts: [], flow: [],
      say: "Inside every battery is a small resistance, r. Draw current and some voltage is lost across r before it reaches the terminals.",
      notice: ["Terminal voltage V = E − I × r. E is what the meter reads with nothing connected.", "Measure V twice, with and without a load, and you can work out r: r = (E − V) ÷ I.", "A coin cell's r is 10 to 40 Ω, so it sags a lot. An AA's is about 0.1 to 0.3 Ω."],
      sim: "Tinkercad: a coin cell (it has internal resistance built in) and a 100 Ω resistor. Measure the cell's voltage with the resistor out, then in, and the current.",
      sch: () => `<rect x="14" y="22" width="74" height="112" fill="none" stroke="currentColor" stroke-dasharray="4 3" opacity=".6"/>${S.txt(51, 145, "inside the battery", "currentColor")}${S.bat(40, 40, 80, "")}${S.txt(58, 64, "E", "currentColor")}${S.res(40, 80, 40, 124, "r")}${S.w([40, 40], [40, 16], [180, 16])}${S.w([40, 124], [40, 140], [180, 140])}${S.res(180, 16, 180, 140, "load")}${S.dot(110, 16)}${S.dot(110, 140)}<circle cx="110" cy="78" r="12" fill="none" stroke="currentColor" stroke-width="1.4"/><text x="110" y="82" font-size="10" text-anchor="middle" fill="currentColor">V</text>${S.w([110, 16], [110, 66])}${S.w([110, 90], [110, 140])}` },
    reg7805: { title: "A 7805 regulator: steady 5 V from 9 V", kind: "series",
      say: "The 7805 takes anything from about 7 V up and gives a steady 5 V. The difference is burned off as heat in the regulator.",
      notice: ["Legs, facing the writing: IN, GND, OUT. Check the datasheet: other regulators use other orders.", "The datasheet asks for 0.33 µF on the input and 0.1 µF on the output, close to the legs: the two small orange discs.", "Heat = (Vin − Vout) × I. With 9 V in and 15 mA out that's 4 × 0.015 = 0.06 W: cool. At 500 mA it's 2 W and needs a heatsink."],
      bat: "9 V", parts: [{ t: "w", a: "a5", b: "+t5", c: "red" }, { t: "w", a: "a6", b: "-t6", c: "black" }, { t: "reg", name: "7805", pins: ["e5", "e6", "e7"] }, { t: "cap", a: "b5", b: "b6", small: true }, { t: "cap", a: "b7", b: "b6", small: true },
        { t: "r", a: "a7", b: "a11", v: 220, label: "220 Ω" }, { t: "led", a: "d11", b: "d12", col: "green" }, { t: "w", a: "a12", b: "-t12", c: "black" }, { t: "tag", a: "e11", text: "5 V" }],
      flow: [["+t1", "+t5", "a5", "e5", "e7", "a7", "a11", "d11", "d12", "a12", "-t12", "-t1"]],
      sch: () => `${S.bat(22, 40, 120, "")}${S.txt(40, 98, "9 V", "currentColor")}${S.w([22, 40], [22, 20], [80, 20])}${S.box(80, 8, 50, 26, "7805", [[85, 44, "IN", "start"], [125, 44, "OUT", "end"]])}${S.w([105, 34], [105, 136])}${S.w([130, 20], [165, 20])}${S.cap(60, 20, 60, 136, "")}${S.txt(70, 70, "0.33µ", "currentColor").replace("middle", "start")}${S.res(165, 20, 165, 70, "220 Ω")}${S.led(165, 70, 165, 136, "", "green")}${S.w([22, 120], [22, 136], [165, 136])}${S.dot(60, 20)}${S.dot(60, 136)}${S.dot(105, 136)}${S.txt(150, 14, "5 V")}` },
    rc: { title: "RC: a resistor charging a capacitor", kind: "series",
      say: "Current flows through the resistor into the capacitor, and the capacitor's voltage climbs. It's fast at first and slows down as it fills.",
      notice: ["τ (tau) = R × C. With 10 kΩ and 100 µF, τ = 1 second.", "After 1 τ it's at 63% of the supply; after 5 τ it's about 99%: full, for practical purposes.", "The capacitor's stripe (−) goes to the − rail. Electrolytics in backwards can burst."],
      bat: "9 V", parts: [{ t: "w", a: "+t3", b: "a3", c: "red" }, { t: "r", a: "b3", b: "b7", v: 10000, label: "10 kΩ" }, { t: "cap", a: "d7", b: "d9", label: "100 µF" }, { t: "w", a: "a9", b: "-t9", c: "black" }, { t: "tag", a: "e7", text: "Vc" }],
      flow: [["+t1", "+t3", "a3", "b3", "b7", "d7", "d9", "a9", "-t9", "-t1"]],
      sch: () => `${S.bat(30, 30, 120, "9 V")}${S.w([30, 30], [30, 20], [90, 20])}${S.res(90, 20, 170, 20, "10 kΩ")}${S.w([170, 20], [190, 20])}${S.cap(190, 20, 190, 130, "100 µF")}${S.w([190, 130], [30, 130], [30, 120])}${S.txt(150, 80, "Vc")}` },
    astable: { title: "555 astable: it blinks on its own", kind: "chip", flow: [],
      say: "The capacitor charges through R1 and R2, then empties through R2 into pin 7, over and over. Pin 3 is high while it charges and low while it empties.",
      notice: ["Pin 1 to −, pins 4 and 8 to +. Pins 2 and 6 are joined, and go to the capacitor.", "R1 goes from + to pin 7; R2 from pin 7 to pins 2 and 6.", "f = 1.44 ÷ ((R1 + 2 × R2) × C). With 1 kΩ, 10 kΩ and 100 µF: about 0.69 Hz, one blink every 1.46 s.", "The two long wires on the left join the top rails to the bottom rails."],
      bat: "9 V", parts: [...POWER555, { t: "r", a: "+t7", b: "a7", v: 1000, label: "R1" }, { t: "r", a: "b7", b: "b11", v: 10000, label: "R2 10 kΩ" }, { t: "w", a: "c11", b: "c8", c: "yellow" }, { t: "w", a: "d8", b: "g7", c: "yellow" },
        { t: "cap", a: "i7", b: "-b8", label: "100 µF" }, { t: "r", a: "h8", b: "h12", v: 470, label: "470 Ω" }, { t: "led", a: "g12", b: "g13", col: "red" }, { t: "w", a: "j13", b: "-b13", c: "black" }],
      sch: () => `${S.bat(18, 40, 120, "")}${S.w([18, 40], [18, 12], [200, 12])}${S.w([18, 120], [18, 140], [200, 140])}${S555()}${S.w([105, 12], [105, 30])}${S.w([135, 12], [135, 30])}${S.res(60, 12, 60, 49, "R1")}${S.w([60, 49], [90, 49])}${S.dot(60, 49)}${S.res(60, 49, 60, 76, "R2")}${S.w([60, 76], [75, 76], [75, 67], [90, 67])}${S.w([75, 76], [75, 85], [90, 85])}${S.dot(75, 76)}${S.cap(60, 76, 60, 140, "C")}${S.w([120, 110], [120, 140])}${S.res(150, 60, 190, 60, "")}${S.w([190, 60], [200, 60], [200, 75])}${S.led(200, 75, 200, 140, "", "red")}` },
    monostable: { title: "555 monostable: one press, one timed pulse", kind: "chip", flow: [],
      say: "Press the button and pin 3 goes high for a set time, then switches off by itself. The time is set by R and C: t = 1.1 × R × C.",
      notice: ["The button pulls pin 2 (trigger) down to −. The 10 kΩ pull-up keeps it high the rest of the time.", "Pins 6 and 7 are joined, with R from + and C to −.", "100 kΩ and 100 µF: 1.1 × 100,000 × 0.0001 = 11 seconds of light."],
      bat: "9 V", parts: [...POWER555, { t: "r", a: "+t7", b: "a7", v: 100000, label: "R 100k" }, { t: "w", a: "c7", b: "c8", c: "yellow" }, { t: "cap", a: "b8", b: "-t10", label: "100 µF" },
        { t: "r", a: "j7", b: "+b7", v: 10000, label: "10k" }, { t: "btn", a: "h7", b: "h4" }, { t: "w", a: "j4", b: "-b4", c: "black" }, { t: "r", a: "h8", b: "h12", v: 470, label: "470 Ω" }, { t: "led", a: "g12", b: "g13", col: "yellow" }, { t: "w", a: "j13", b: "-b13", c: "black" }],
      sch: () => `${S.bat(18, 40, 120, "")}${S.w([18, 40], [18, 12], [200, 12])}${S.w([18, 120], [18, 140], [200, 140])}${S555()}${S.w([105, 12], [105, 30])}${S.w([135, 12], [135, 30])}${S.res(68, 12, 68, 58, "R")}${S.w([68, 58], [80, 58], [80, 49], [90, 49])}${S.w([80, 58], [80, 67], [90, 67])}${S.dot(80, 58)}${S.dot(68, 58)}${S.cap(68, 58, 68, 140, "C")}${S.res(42, 12, 42, 85, "10k")}${S.w([42, 85], [90, 85])}${S.dot(42, 85)}${S.btn(42, 85, 140, "")}${S.w([120, 110], [120, 140])}${S.res(150, 60, 190, 60, "")}${S.w([190, 60], [200, 60], [200, 75])}${S.led(200, 75, 200, 140, "", "yellow")}` },
    chaser: { title: "555 + 4017: a ten-LED chaser", kind: "chip", parts: [], flow: [],
      say: "The 555 makes clock pulses. Each pulse moves the 4017's single high output along by one: Q0, Q1, Q2 … Q9, then back to Q0.",
      notice: ["555 pin 3 goes to 4017 pin 14 (clock). 4017 pin 13 (clock enable) and pin 15 (reset) go to −.", "Each output drives an LED through its own resistor. Only one is on at a time, so one resistor's worth of current.", "A full lap takes 10 clock pulses: at 5 Hz that's 2 seconds."],
      sim: "Tinkercad has both chips: search “555” and “4017”. Or use Falstad's “Decade counter” example and add a clock.",
      sch: () => `${S.box(14, 50, 46, 40, "555", [[37, 100, "astable"]])}${S.w([60, 70], [90, 70])}${S.txt(75, 64, "CLK", "currentColor")}${S.box(90, 30, 50, 90, "4017", [[115, 130, "decade counter"]])}${[0, 1, 2, 3, 4].map((i) => `${S.w([140, 40 + i * 18], [160, 40 + i * 18])}${S.led(160, 40 + i * 18, 200, 40 + i * 18, "", ["red", "yellow", "green", "blue", "white"][i])}${S.txt(150, 36 + i * 18, "Q" + i, "currentColor")}`).join("")}${S.txt(180, 134, "… to Q9", "currentColor")}` }
  });

  // ---------- Stage C symbols: transistor, op-amp, AC source, inductor ----------
  Object.assign(S, {
    // NPN with its base at (x − 22, y). Collector ends at (x + 14, y − 18), emitter at (x + 14, y + 18).
    npn(x, y, lab) { return `<circle cx="${x + 4}" cy="${y}" r="15" fill="none" stroke="currentColor" stroke-width="1.2"/>${S.w([x - 22, y], [x - 4, y])}<line x1="${x - 4}" y1="${y - 10}" x2="${x - 4}" y2="${y + 10}" stroke="currentColor" stroke-width="2.4"/>${S.w([x - 4, y - 5], [x + 14, y - 14], [x + 14, y - 18])}${S.w([x - 4, y + 5], [x + 14, y + 14], [x + 14, y + 18])}<path d="M ${x + 11} ${y + 7} L ${x + 14} ${y + 14} L ${x + 6} ${y + 14} Z" fill="currentColor"/>${lab ? `<text x="${x + 22}" y="${y + 3}" font-size="8" fill="currentColor">${esc(lab)}</text>` : ""}`; },
    // N-channel MOSFET, gate at (x − 22, y). Drain ends at (x + 10, y − 18), source at (x + 10, y + 18).
    nmos(x, y, lab) { return `${S.w([x - 22, y], [x - 6, y])}<line x1="${x - 6}" y1="${y - 10}" x2="${x - 6}" y2="${y + 10}" stroke="currentColor" stroke-width="1.6"/><line x1="${x - 2}" y1="${y - 11}" x2="${x - 2}" y2="${y + 11}" stroke="currentColor" stroke-width="2.4" stroke-dasharray="5 3"/>${S.w([x - 2, y - 8], [x + 10, y - 8], [x + 10, y - 18])}${S.w([x - 2, y + 8], [x + 10, y + 8], [x + 10, y + 18])}${S.w([x - 2, y], [x + 10, y], [x + 10, y + 8])}${lab ? `<text x="${x + 16}" y="${y + 3}" font-size="8" fill="currentColor">${esc(lab)}</text>` : ""}`; },
    // Op-amp: inputs on the left at y − 12 (−) and y + 12 (+), output at (x + 44, y).
    opamp(x, y, lab) { return `<path d="M ${x} ${y - 24} L ${x + 44} ${y} L ${x} ${y + 24} Z" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="${x + 4}" y="${y - 9}" font-size="11" fill="currentColor">−</text><text x="${x + 4}" y="${y + 16}" font-size="10" fill="currentColor">+</text>${lab ? `<text x="${x + 22}" y="${y + 36}" font-size="8" fill="currentColor" text-anchor="middle">${esc(lab)}</text>` : ""}`; },
    // AC source on a vertical line between y1 and y2.
    ac(x, y1, y2, lab) { const m = (y1 + y2) / 2; return `${S.w([x, y1], [x, m - 13])}${S.w([x, m + 13], [x, y2])}<circle cx="${x}" cy="${m}" r="13" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M ${x - 8} ${m} q 4 -9 8 0 t 8 0" fill="none" stroke="currentColor" stroke-width="1.4"/>${lab ? `<text x="${x - 17}" y="${m + 3}" font-size="9" fill="currentColor" text-anchor="end">${esc(lab)}</text>` : ""}`; },
    // Inductor (coil) on a horizontal line.
    ind(x1, y, x2, lab) { const a = (x1 + x2) / 2 - 16; return `${S.w([x1, y], [a, y])}<path d="M ${a} ${y} ${[0, 1, 2, 3].map((i) => `a 4 4 0 0 1 8 0`).join(" ")}" fill="none" stroke="currentColor" stroke-width="1.6"/>${S.w([a + 32, y], [x2, y])}${lab ? `<text x="${(x1 + x2) / 2}" y="${y - 9}" font-size="9" fill="currentColor" text-anchor="middle">${esc(lab)}</text>` : ""}`; }
  });
  const RAILS = [{ t: "w", a: "+t1", b: "+b1", c: "red" }, { t: "w", a: "-t2", b: "-b2", c: "black" }];
  Object.assign(D, {
    npnSwitch: { title: "A transistor as a switch", kind: "chip",
      say: "A small current into the base lets a much bigger current flow from collector to emitter. Press the button: about 4 mA into the base switches about 13 mA through the LED.",
      notice: ["The transistor's flat face points at you: legs E, B, C from left to right (2N3904 and 2N2222; check the datasheet for others).", "The 1 kΩ base resistor is essential. Without it the base is a diode straight across the supply.", "The LED and its 220 Ω sit between + and the collector. The emitter goes to −.", "In a real build the button is a microcontroller pin: the pin only supplies the small base current."],
      bat: "5 V", parts: [...RAILS, { t: "reg", name: "2N3904", legs: ["E", "B", "C"], pins: ["f5", "f6", "f7"] }, { t: "w", a: "j5", b: "-b5", c: "black" },
        { t: "r", a: "j6", b: "j10", v: 1000, label: "1 kΩ" }, { t: "btn", a: "i10", b: "i12" }, { t: "w", a: "j12", b: "+b12", c: "red" },
        { t: "led", a: "g9", b: "g7", col: "red" }, { t: "r", a: "h9", b: "h13", v: 220, label: "220 Ω" }, { t: "w", a: "j13", b: "+b13", c: "red" }],
      flow: [["+t1", "+b1", "+b13", "j13", "h13", "h9", "g9", "g7", "f7", "f5", "j5", "-b5", "-b2", "-t2", "-t1"], ["+t1", "+b1", "+b12", "j12", "i12", "i10", "j10", "j6", "f6", "f5", "j5", "-b5", "-b2", "-t2", "-t1"]],
      sch: () => `${S.bat(20, 40, 120, "")}${S.txt(34, 84, "5 V", "currentColor").replace("middle", "start")}${S.w([20, 40], [20, 14], [180, 14])}${S.w([20, 120], [20, 140], [180, 140])}${S.btn(70, 14, 70, "")}${S.w([70, 70], [70, 100])}${S.res(70, 100, 128, 100, "1 kΩ")}${S.npn(150, 100, "")}${S.res(164, 14, 164, 44, "220 Ω")}${S.led(164, 44, 164, 82, "", "red")}${S.txt(186, 104, "2N3904", "currentColor")}${S.w([164, 118], [164, 140])}${S.dot(70, 14)}${S.dot(164, 14)}${S.dot(164, 140)}${S.arrow(84, 80, 112, 80, "Ib")}` },
    uln2003: { title: "ULN2003: seven transistors in one chip", kind: "chip", parts: [], flow: [],
      say: "Each input pin switches its own output to ground through a pair of transistors (a Darlington). It handles up to 500 mA per output and has the flyback diodes for motors and relays built in.",
      notice: ["Inputs 1 to 7 take a 3.3 V or 5 V logic signal straight from a microcontroller pin: no base resistors needed, they're inside.", "The load goes from + to the output. The output pulls it down to ground when the input is high.", "Pin 9 (COM) goes to the load's + supply, which connects the built-in diodes. Pin 8 goes to ground.", "The output drops about 1 V when on, so a 5 V relay coil sees about 4 V. Check the relay's must-operate voltage."],
      sim: "Wokwi has the ULN2003 stepper driver board. Tinkercad doesn't, so try two transistors there (the npn switch) first.",
      sch: () => `${S.box(14, 30, 60, 90, "ESP32", [[72, 61, "GPIO 4", "end"], [72, 83, "GPIO 5", "end"], [72, 110, "GND", "end"]], [44, 46])}${S.w([74, 58], [110, 58])}${S.w([74, 80], [110, 80])}${S.box(110, 30, 50, 90, "ULN2003", [[113, 61, "1B", "start"], [113, 83, "2B", "start"], [157, 61, "1C", "end"], [157, 83, "2C", "end"], [157, 43, "COM", "end"], [135, 116, "GND"]], [135, 103])}${S.w([74, 107], [92, 107], [92, 136], [135, 136], [135, 120])}${S.w([160, 40], [168, 40], [168, 18], [212, 18])}${S.txt(192, 12, "+5 V", "currentColor")}${S.w([160, 58], [180, 58])}${S.res(180, 58, 180, 18, "")}${S.dot(180, 18)}${S.txt(180, 70, "relay", "currentColor")}${S.w([160, 80], [206, 80])}${S.res(206, 80, 206, 18, "")}${S.dot(206, 18)}${S.txt(198, 94, "motor", "currentColor")}` },
    thevenin: { title: "Thevenin: a whole circuit as one battery and one resistor", kind: "series", parts: [], flow: [],
      say: "Seen from its two output terminals, any circuit of batteries and resistors behaves exactly like one battery (Vth) in series with one resistor (Rth). Swap it in and loads are easy.",
      notice: ["Vth: the voltage at the terminals with nothing connected. For a divider, Vin × R2 ÷ (R1 + R2).", "Rth: replace every battery with a wire and work out the resistance looking in. For a divider, R1 ∥ R2.", "Then any load RL gets VL = Vth × RL ÷ (Rth + RL). That's M7's loading problem done the quick way."],
      sim: "Falstad: build the 9 V, 10 kΩ, 10 kΩ divider and measure the output with nothing on it (Vth). Then put a 1 Ω resistor across the output and read the current: Rth = Vth ÷ that current, near enough.",
      sch: () => `${S.bat(16, 40, 120, "")}${S.txt(30, 84, "9 V", "currentColor").replace("middle", "start")}${S.w([16, 40], [16, 16], [70, 16])}${S.res(70, 16, 70, 76, "10k")}${S.res(70, 76, 70, 136, "10k")}${S.w([70, 136], [16, 136], [16, 120])}${S.w([70, 76], [96, 76])}<circle cx="96" cy="76" r="2.5" fill="none" stroke="currentColor"/><circle cx="96" cy="136" r="2.5" fill="none" stroke="currentColor"/>${S.w([70, 136], [96, 136])}${S.txt(110, 108, "=", "currentColor")}${S.bat(130, 70, 130, "")}${S.txt(150, 104, "4.5 V", "currentColor")}${S.w([130, 70], [130, 50], [146, 50])}${S.res(146, 50, 196, 50, "Rth 5k")}${S.w([196, 50], [206, 50], [206, 76])}<circle cx="206" cy="78" r="2.5" fill="none" stroke="currentColor"/>${S.w([130, 130], [130, 136], [206, 136])}<circle cx="206" cy="136" r="2.5" fill="none" stroke="currentColor"/>${S.txt(150, 30, "Vth", "#4ade80")}` },
    comparator: { title: "LM358 as a comparator: a dusk switch", kind: "chip", parts: [], flow: [],
      say: "With no feedback resistor, an op-amp just compares its two inputs. + higher than −: output high. − higher: output low. Nothing in between.",
      notice: ["The LDR divider (M7) goes to the − input. In the dark the LDR's resistance rises, so the − input falls.", "A potentiometer sets the + input: the switching point. When the light falls below it, the output goes high and the LED lights.", "The LM358's output can't reach the top rail: on 5 V it goes up to about 3.5 V. Fine for an LED or a microcontroller pin.", "Datasheet: LM358 pin 8 to +, pin 4 to −, and amplifier 1 is pins 1 (out), 2 (−) and 3 (+)."],
      sim: "Tinkercad has a general op-amp, and Falstad has a comparator example. Build it, then slide the light level (or the LDR's resistance) and watch the output flip.",
      sch: () => `${S.w([10, 14], [210, 14])}${S.w([10, 140], [210, 140])}${S.txt(20, 10, "+5 V", "currentColor")}${S.res(30, 14, 30, 70, "LDR")}${S.res(30, 70, 30, 140, "10k")}${S.dot(30, 70)}${S.w([30, 70], [70, 70], [70, 66], [100, 66])}${S.res(60, 14, 60, 140, "")}${S.txt(46, 112, "pot", "currentColor")}${S.w([60, 102], [90, 102], [90, 90], [100, 90])}${S.dot(60, 102)}${S.opamp(100, 78, "LM358")}${S.w([144, 78], [160, 78])}${S.res(160, 78, 192, 78, "")}${S.w([192, 78], [200, 78], [200, 92])}${S.led(200, 92, 200, 140, "", "yellow")}` },
    nonInverting: { title: "Op-amp gain: the non-inverting amplifier", kind: "chip", parts: [], flow: [],
      say: "Feed part of the output back to the − input and the op-amp settles where its two inputs match. The output becomes a bigger copy of the input: gain = 1 + Rf ÷ Rg.",
      notice: ["Rule 1: with feedback, the op-amp makes its − input equal its + input.", "Rule 2: no current flows into the inputs. So Rf and Rg make a plain divider from the output.", "Rf = 47 kΩ and Rg = 10 kΩ: gain = 1 + 4.7 = 5.7. A 0.2 V sensor signal becomes 1.14 V.", "The output can't go past the supply. Ask for more and the top of the wave is flattened (clipped)."],
      sim: "Falstad: open the “Non-inverting amplifier” example, change Rf and Rg, and watch the gain on the scope.",
      sch: () => `${S.w([10, 92], [100, 92])}${S.txt(22, 86, "Vin", "currentColor")}${S.opamp(100, 80, "")}${S.w([144, 80], [200, 80])}${S.txt(200, 74, "Vout", "currentColor")}${S.dot(170, 80)}${S.w([170, 80], [170, 30])}${S.res(170, 30, 90, 30, "Rf 47k")}${S.w([90, 30], [80, 30], [80, 68], [100, 68])}${S.dot(80, 68)}${S.res(80, 68, 80, 136, "Rg 10k")}${S.gnd(80, 136)}` },
    rcFilter: { title: "RC low-pass filter", kind: "series", parts: [], flow: [],
      say: "At low frequencies the capacitor barely conducts, so the output follows the input. At high frequencies the capacitor shorts the signal to ground. The changeover is the cut-off, fc = 1 ÷ (2π × R × C).",
      notice: ["1 kΩ and 100 nF: fc = 1 ÷ (2π × 1,000 × 0.0000001) = 1,592 Hz.", "At fc the output is 0.707 of the input: that's −3 dB.", "Every ten times higher in frequency, the output falls ten times more (−20 dB per decade).", "Swap R and C over and it's a high-pass: it blocks low notes and passes high ones."],
      sim: "Falstad: open the “Low-pass filter” example. Put a sine generator in, a scope on the output, and sweep the frequency past 1.6 kHz.",
      sch: () => `${S.ac(30, 40, 120, "Vin")}${S.w([30, 40], [30, 24], [60, 24])}${S.res(60, 24, 130, 24, "R 1k")}${S.w([130, 24], [190, 24])}${S.dot(150, 24)}${S.cap(150, 24, 150, 136, "C 100n")}${S.w([30, 120], [30, 136], [190, 136])}${S.dot(150, 136)}<circle cx="190" cy="24" r="2.5" fill="none" stroke="currentColor"/><circle cx="190" cy="136" r="2.5" fill="none" stroke="currentColor"/>${S.txt(196, 80, "Vout", "currentColor")}` },
    sine: { title: "AC: peak, peak to peak and RMS", kind: "measure", parts: [], flow: [],
      say: "Mains and audio swing up and down. The peak is the top of the wave. The RMS value is the steady DC voltage that would heat a resistor just as much: peak × 0.707.",
      notice: ["UK mains is 230 V RMS. Its peak is 230 × 1.414 = 325 V. Peak to peak: 650 V. (Never work on mains.)", "A multimeter on AC reads RMS. An oscilloscope shows peak and peak to peak.", "Frequency is how many full waves a second; the period is one wave: T = 1 ÷ f. UK mains: 50 Hz, 20 ms."],
      sim: "Falstad or Wokwi's scope: put a 5 V peak, 50 Hz sine on a 100 Ω resistor and compare the meter (RMS) with the scope (peak).",
      sch: () => `${S.w([10, 76], [210, 76])}<path d="M 20 76 ${Array.from({ length: 41 }, (_, i) => `L ${20 + i * 4.5} ${76 - 46 * Math.sin(i * Math.PI / 20)}`).join(" ")}" fill="none" stroke="#e85d1a" stroke-width="2"/>${S.w([20, 30], [70, 30])}${S.txt(46, 26, "peak", "#4ade80")}${S.w([200, 30], [200, 122])}${S.txt(186, 140, "peak to peak", "#4ade80")}<line x1="20" y1="43" x2="200" y2="43" stroke="#4ade80" stroke-dasharray="4 3"/>${S.txt(135, 39, "RMS = 0.707 × peak", "#4ade80")}` }
  });

  // ---------- Stage D: logic gate symbols ----------
  // Gate body from x to about x + 30, inputs at (x − 10, y ∓ 6) (one input at y for NOT), output at (x + 40, y).
  Object.assign(S, {
    gate(kind, x, y, lab) {
      const st = `fill="none" stroke="currentColor" stroke-width="1.6"`;
      const and = `<path d="M ${x} ${y - 12} H ${x + 14} A 12 12 0 0 1 ${x + 14} ${y + 12} H ${x} Z" ${st}/>`;
      const or = `<path d="M ${x} ${y - 12} Q ${x + 18} ${y - 12} ${x + 30} ${y} Q ${x + 18} ${y + 12} ${x} ${y + 12} Q ${x + 7} ${y} ${x} ${y - 12} Z" ${st}/>`;
      const bub = (bx) => `<circle cx="${bx + 3}" cy="${y}" r="3" ${st}/>`;
      let body, outFrom, ins = [[y - 6], [y + 6]], inTo = kind === "or" || kind === "nor" || kind === "xor" ? x + 4 : x;
      if (kind === "not") { body = `<path d="M ${x} ${y - 10} L ${x + 22} ${y} L ${x} ${y + 10} Z" ${st}/>${bub(x + 22)}`; outFrom = x + 28; ins = [[y]]; inTo = x; }
      else if (kind === "and") { body = and; outFrom = x + 26; }
      else if (kind === "nand") { body = and + bub(x + 26); outFrom = x + 32; }
      else if (kind === "or") { body = or; outFrom = x + 30; }
      else if (kind === "nor") { body = or + bub(x + 30); outFrom = x + 36; }
      else { body = or + `<path d="M ${x - 5} ${y - 12} Q ${x + 2} ${y} ${x - 5} ${y + 12}" ${st}/>`; outFrom = x + 30; }
      return `${body}${ins.map(([iy]) => S.w([x - 10, iy], [inTo, iy])).join("")}${S.w([outFrom, y], [x + 40, y])}${lab ? `<text x="${x + 14}" y="${y + 24}" font-size="8" fill="currentColor" text-anchor="middle">${esc(lab)}</text>` : ""}`;
    }
  });
  const HC08 = ["1A", "1B", "1Y", "2A", "2B", "2Y", "GND", "3Y", "3A", "3B", "4Y", "4A", "4B", "VCC"];
  Object.assign(D, {
    gates: { title: "The six logic gates", kind: "chip", parts: [], flow: [],
      say: "Every digital chip, up to a whole processor, is built from these. Inputs on the left, output on the right. A small circle means “then flip it”.",
      notice: ["AND: 1 only if both inputs are 1. OR: 1 if either is. NOT: flips its one input.", "NAND and NOR are AND and OR followed by NOT: the bubble.", "XOR (exclusive OR): 1 if the inputs are different. It's the heart of an adder (L4)."],
      sim: "Logisim Evolution (free) or Falstad's “Logic gates” examples: put two switches into each gate and an LED on the output.",
      sch: () => `${S.gate("and", 22, 28, "AND")}${S.gate("or", 92, 28, "OR")}${S.gate("not", 162, 28, "NOT")}${S.gate("nand", 22, 98, "NAND")}${S.gate("nor", 92, 98, "NOR")}${S.gate("xor", 162, 98, "XOR")}` },
    hc08: { title: "A real AND gate: the 74HC08 on a breadboard", kind: "chip", flow: [],
      say: "Four AND gates in one 14-pin chip. Here gate 1's inputs (pins 1 and 2) are both wired high, so its output (pin 3) is high and the LED lights.",
      notice: ["Pin 14 to +, pin 7 to −. Every 74HC chip in this family puts power there.", "The two yellow wires are the inputs A and B. Move either one to the − rail (a 0) and the LED goes out: that's AND.", "Tap the chip's pins to read their names. Gates 2 to 4 are unused here: on a real board tie their inputs to − so they don't float.", "Swap in a 74HC32 (OR) or 74HC86 (XOR): same pins, different gate."],
      bat: "5 V", parts: [...RAILS, { t: "ic", c: 4, name: "74HC08", pins: HC08 }, { t: "w", a: "a4", b: "+t4", c: "red" }, { t: "w", a: "j10", b: "-b10", c: "black" },
        { t: "w", a: "j4", b: "+b3", c: "yellow" }, { t: "w", a: "j5", b: "+b6", c: "yellow" }, { t: "r", a: "i6", b: "i13", v: 330, label: "330 Ω" }, { t: "led", a: "g13", b: "g14", col: "green" }, { t: "w", a: "j14", b: "-b14", c: "black" }],
      sch: () => `${S.gate("and", 90, 70, "74HC08, gate 1")}${S.w([20, 64], [80, 64])}${S.w([20, 76], [80, 76])}${S.txt(24, 58, "A (pin 1)", "currentColor").replace("middle", "start")}${S.txt(24, 92, "B (pin 2)", "currentColor").replace("middle", "start")}${S.w([130, 70], [150, 70])}${S.res(150, 70, 190, 70, "330 Ω")}${S.w([190, 70], [200, 70], [200, 84])}${S.led(200, 84, 200, 130, "", "green")}${S.gnd(200, 130)}${S.txt(140, 84, "pin 3", "currentColor")}` },
    nandOr: { title: "Any gate from NAND: OR made of three NANDs", kind: "chip", parts: [], flow: [],
      say: "A NAND with both inputs joined is a NOT. Flip both inputs, then NAND them, and you get OR. That's De Morgan's law in hardware.",
      notice: ["NOT A and NOT B come from two NANDs with their inputs tied.", "NAND(NOT A, NOT B) = NOT(NOT A AND NOT B) = A OR B.", "Because NAND can build every gate, a whole CPU can be made from one chip type: the Apollo guidance computer was built that way."],
      sim: "Logisim Evolution: three NAND gates, two input pins, one LED. Check all four rows of the truth table.",
      sch: () => `${S.w([14, 40], [40, 40])}${S.w([40, 34], [40, 46])}${S.gate("nand", 50, 40, "")}${S.w([14, 110], [40, 110])}${S.w([40, 104], [40, 116])}${S.gate("nand", 50, 110, "")}${S.w([90, 40], [110, 40], [110, 69], [130, 69])}${S.w([90, 110], [110, 110], [110, 81], [130, 81])}${S.gate("nand", 140, 75, "")}${S.w([40, 34], [40, 34])}${S.txt(18, 34, "A", "currentColor")}${S.txt(18, 104, "B", "currentColor")}${S.txt(100, 32, "NOT A", "#4ade80")}${S.txt(100, 128, "NOT B", "#4ade80")}${S.txt(200, 70, "A OR B", "#4ade80")}` },
    halfAdder: { title: "Half adder: XOR for the sum, AND for the carry", kind: "chip", parts: [], flow: [],
      say: "Adding two bits gives a sum bit and a carry bit. 1 + 1 = 10 in binary: sum 0, carry 1. XOR makes the sum, AND makes the carry.",
      notice: ["Both gates see the same two inputs A and B.", "A full adder adds a carry in as well: two half adders and an OR gate.", "Chain four full adders and you have a 4-bit adder, the 74HC283. That's the ALU of the tiny CPU in L8."],
      sim: "Logisim Evolution: one XOR, one AND, two input pins, two LEDs (Sum and Carry).",
      sch: () => `${S.w([14, 44], [60, 44])}${S.w([14, 104], [40, 104])}${S.dot(40, 104)}${S.dot(30, 44)}${S.w([40, 104], [40, 56], [60, 56])}${S.w([30, 44], [30, 92], [60, 92])}${S.w([40, 104], [60, 104])}${S.gate("xor", 70, 50, "XOR")}${S.gate("and", 70, 98, "AND")}${S.w([110, 50], [150, 50])}${S.w([110, 98], [150, 98])}${S.txt(18, 38, "A", "currentColor")}${S.txt(18, 98, "B", "currentColor")}${S.txt(175, 54, "Sum", "#4ade80")}${S.txt(178, 102, "Carry", "#4ade80")}` },
    srLatch: { title: "SR latch: two NANDs that remember", kind: "chip", parts: [], flow: [],
      say: "Each gate's output feeds the other's input. Pull S̄ low for a moment and Q goes to 1, and stays there. Pull R̄ low and Q goes to 0. One bit of memory, from two gates.",
      notice: ["The bars mean “active low”: the inputs do something when they're 0, and normally sit at 1.", "Both inputs high: the latch holds whatever it had. That's the memory.", "Both low at once is forbidden: Q and Q̄ would both be 1.", "Add a clock and a single D input and it becomes a D flip-flop, like the 74HC74."],
      sim: "Logisim Evolution: two NAND gates cross-coupled, two buttons (pressed = 0) and an LED on Q.",
      sch: () => `${S.gate("nand", 80, 44, "")}${S.gate("nand", 80, 110, "")}${S.w([20, 38], [70, 38])}${S.w([20, 116], [70, 116])}${S.w([120, 44], [180, 44])}${S.w([120, 110], [180, 110])}${S.dot(140, 44)}${S.dot(140, 110)}${S.w([140, 44], [140, 66], [56, 88], [56, 104], [70, 104])}${S.w([140, 110], [140, 88], [56, 66], [56, 50], [70, 50])}${S.txt(22, 32, "S̄", "currentColor")}${S.txt(22, 132, "R̄", "currentColor")}${S.txt(192, 48, "Q", "#4ade80")}${S.txt(192, 114, "Q̄", "#4ade80")}` },
    sr595: { title: "74HC595: eight outputs from three pins", kind: "chip", parts: [], flow: [],
      say: "Send eight bits one at a time on DATA, with a pulse on the shift clock for each. Then pulse the latch clock and all eight appear on Q0 to Q7 at once.",
      notice: ["Three wires from the microcontroller: DATA (pin 14), SRCLK (pin 11) and RCLK, the latch (pin 12).", "Pin 13 (OE) to − and pin 10 (MR) to + or the outputs stay off or cleared.", "Q7′ (pin 9) passes the bits on: chain a second 595 for 16 outputs, still from three pins.", "Each output can drive an LED through its own resistor, about 6 mA each and 70 mA for the whole chip."],
      sim: "Wokwi: “74HC595” with an Arduino or ESP32 and shiftOut(). Tinkercad has the 74HC595 too.",
      sch: () => `${S.box(10, 40, 54, 80, "ESP32", [[62, 58, "DATA", "end"], [62, 78, "CLK", "end"], [62, 98, "LATCH", "end"]], [37, 112])}${S.w([64, 55], [96, 55])}${S.w([64, 75], [96, 75])}${S.w([64, 95], [96, 95])}${S.box(96, 30, 54, 100, "74HC595", [[99, 58, "14 SER", "start"], [99, 78, "11 SRCLK", "start"], [99, 98, "12 RCLK", "start"]], [123, 124])}${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `${S.w([150, 36 + i * 12], [164, 36 + i * 12])}<circle cx="${172}" cy="${36 + i * 12}" r="4.5" fill="${["#ff4a4a", "#ffd23f", "#3ee07a", "#4a8dff"][i % 4]}" fill-opacity=".7" stroke="currentColor"/>${S.txt(190, 39 + i * 12, "Q" + i, "currentColor")}`).join("")}` },
    cpu: { title: "A tiny 4-bit CPU", kind: "chip", parts: [], flow: [],
      say: "Seven blocks on one shared bus. The program counter says where in memory to look; the instruction goes into the instruction register; the control unit decodes it and makes the other blocks act.",
      notice: ["Memory: 16 bytes (4 address bits). Program and data share it.", "A: the accumulator, an 8-bit register (L5). The ALU is the adder from L4, with subtract by two's complement.", "Each instruction is one byte: the top 4 bits say what to do (the opcode), the bottom 4 say which address.", "The bus is tri-state (L7): only one block drives it at a time."],
      sim: "Logisim Evolution: build it from a counter (PC), a RAM (4-bit address, 8-bit data), two registers, an adder and a small ROM for the control. The L8 steps walk you through it.",
      sch: () => `${S.w([110, 12], [110, 142])}${S.txt(110, 8, "BUS", "#e85d1a")}${[["PC", 14, 18], ["RAM 16×8", 14, 62], ["IR", 14, 106], ["A reg", 150, 18], ["ALU (+ −)", 150, 62], ["OUT", 150, 106]].map(([n, x, y]) => `${S.box(x, y, 62, 28, n, [])}${S.w([x < 100 ? x + 62 : x, y + 14], [110, y + 14])}`).join("")}${S.box(66, 146 - 14, 0.1, 0.1, "", [])}${S.txt(110, 148, "Control unit: decodes the opcode", "currentColor")}` }
  });

  // ---------- Mount one diagram ----------
  function mount(host, id, opts) {
    const d = D[id]; host.innerHTML = ""; if (!d) return;
    const el = document.createElement("div"); host.appendChild(el);
    opts = opts || {};
    const reduce = matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.classList.add("bbd");
    el.innerHTML = `<h3>${esc(d.title)}</h3><p>${esc(d.say)}</p>
      <div class="bbd-grid"><figure class="bbd-sch"><figcaption>Schematic</figcaption><svg viewBox="0 0 220 150" role="img" aria-label="Schematic: ${esc(d.title)}"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#e85d1a"/></marker></defs>${d.sch()}</svg></figure>
      ${d.parts.length ? `<figure class="bbd-board"><figcaption>On a breadboard <span class="hint">· tap a hole to see what it's joined to</span></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Breadboard: ${esc(d.title)}"><g class="bb-base">${board(d)}</g><g class="bb-hl"></g><g class="bb-parts">${d.parts.map(part).join("")}</g><g class="bb-flow"${opts.flow === false ? " hidden" : ""}>${flow(d.flow, reduce)}</g><g class="bb-hit">${hits()}</g></svg>
      ${d.flow.length ? `<div class="row"><button type="button" class="btn small ghost" data-bb="flow">${opts.flow === false ? "▶ Show the current" : "⏸ Hide the current"}</button></div>` : ""}<p class="bb-info hint" aria-live="polite">${d.flow.length ? "The moving dots are the current (conventional current: + to −)." : "Tap any hole, or a chip's pin, to see what it's joined to."}</p></figure>`
        : `<figure class="bbd-board"><figcaption>Build it in a simulator</figcaption><p>${esc(d.sim || "")}</p></figure>`}</div>
      <ul class="bbd-notice">${d.notice.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>`;
    const hl = $(".bb-hl", el), info = $(".bb-info", el);
    el.addEventListener("click", (e) => {
      const h = e.target.closest(".bb-hole");
      if (h) {
        const g = group(h.dataset.h);
        hl.innerHTML = g.map((id) => { const p = pos(id); return `<rect x="${p[0] - 5}" y="${p[1] - 5}" width="10" height="10" rx="2" fill="#2589bd" fill-opacity=".55"/>`; }).join("");
        const touching = d.parts.flatMap((p) => {
          if (p.t === "ic") { const n = p.pins.length; return p.pins.map((nm, i) => [i < n / 2 ? "f" + (p.c + i) : "e" + (p.c + n - 1 - i), i + 1, nm]).filter(([h]) => g.includes(h)).map(([, k, nm]) => `${p.name} pin ${k} (${nm})`); }
          if (p.t === "reg") return p.pins.map((h, i) => [h, (p.legs || ["IN", "GND", "OUT"])[i]]).filter(([h]) => g.includes(h)).map(([, nm]) => `the ${p.name}'s ${p.legs ? ({ E: "emitter", B: "base", C: "collector", G: "gate", D: "drain", S: "source" }[nm] || nm) + ` (${nm})` : nm} leg`);
          if (!(g.includes(p.a) || g.includes(p.b))) return [];
          const lab = p.label ? ` (${p.label})` : "";
          return [p.t === "w" ? "a wire" : p.t === "r" ? `the ${p.label || "resistor"}` : p.t === "led" ? `an LED's ${g.includes(p.a) ? "long leg (+)" : "short leg (−)"}` : p.t === "m" ? `the meter's ${g.includes(p.a) ? "red" : "black"} probe`
            : p.t === "cap" ? `the capacitor${lab}${p.small ? "" : g.includes(p.a) ? ", + leg" : ", − leg (stripe)"}` : p.t === "ldr" ? `the light sensor (LDR)` : p.t === "btn" ? "the push button" : `the ${p.text} point`];
        });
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
