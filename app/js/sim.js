// DC circuit simulator (modified nodal analysis) and a grid board renderer,
// shared by the sandbox and the fault clinic.
EB.Sim = (function () {
  const LED = { red: { vf: 1.9, c: "#ff3b3b" }, yellow: { vf: 2.0, c: "#ffd43b" }, green: { vf: 2.1, c: "#3bff6a" }, blue: { vf: 3.0, c: "#3b8bff" }, white: { vf: 3.0, c: "#ffffff" } };
  const LED_RS = 12;          // LED's own series resistance (Ω)
  const BAT_R = 0.2;          // battery internal resistance (Ω)
  const WIRE_G = 1000;        // wires and closed switches: 1 mΩ
  const LED_MAX = 0.03;       // above 30 mA a standard 5 mm LED burns out
  const key = (p) => p[0] + "," + p[1];

  // Solve with Gaussian elimination and partial pivoting.
  function gauss(A, b) {
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let p = i;
      for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
      const d = A[i][i] || 1e-30;
      for (let r = i + 1; r < n; r++) {
        const f = A[r][i] / d;
        if (!f) continue;
        for (let c = i; c < n; c++) A[r][c] -= f * A[i][c];
        b[r] -= f * b[i];
      }
    }
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      let s = b[i];
      for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c];
      x[i] = s / (A[i][i] || 1e-30);
    }
    return x;
  }

  // comps: [{t, a, b, v, col, on, open}]. Returns node voltages and each part's current (a → b).
  function solve(comps) {
    const idx = new Map();
    const node = (p) => { const k = key(p); if (!idx.has(k)) idx.set(k, idx.size); return idx.get(k); };
    comps.forEach((c) => { node(c.a); node(c.b); });
    const bat = comps.find((c) => c.t === "bat");
    const gnd = bat ? idx.get(key(bat.b)) : 0;
    const n = idx.size;
    const ledOn = new Map();
    let V = new Array(n).fill(0);
    for (let iter = 0; iter < 40; iter++) {
      const A = Array.from({ length: n }, () => new Array(n).fill(0)), I = new Array(n).fill(0);
      const G = (i, j, g) => { A[i][i] += g; A[j][j] += g; A[i][j] -= g; A[j][i] -= g; };
      const S = (i, j, cur) => { I[i] += cur; I[j] -= cur; }; // current injected into i, taken from j
      for (let i = 0; i < n; i++) A[i][i] += 1e-9;
      comps.forEach((c, ci) => {
        const a = idx.get(key(c.a)), b = idx.get(key(c.b));
        if (c.open || c.blown) return;
        if (c.t === "wire") G(a, b, WIRE_G);
        else if (c.t === "sw") { if (c.on) G(a, b, WIRE_G); }
        else if (c.t === "res") G(a, b, 1 / c.v);
        else if (c.t === "bat") { G(a, b, 1 / BAT_R); S(a, b, c.v / BAT_R); }
        else if (c.t === "led" && ledOn.get(ci)) { G(a, b, 1 / LED_RS); S(a, b, LED[c.col].vf / LED_RS); }
      });
      // Ground: replace the ground row with V = 0.
      A[gnd] = new Array(n).fill(0); A[gnd][gnd] = 1; I[gnd] = 0;
      V = gauss(A, I);
      let changed = false;
      comps.forEach((c, ci) => {
        if (c.t !== "led" || c.open || c.blown) return;
        const vd = V[idx.get(key(c.a))] - V[idx.get(key(c.b))];
        const on = vd > LED[c.col].vf + 1e-9;
        if (on !== !!ledOn.get(ci)) { ledOn.set(ci, on); changed = true; }
      });
      if (!changed) break;
    }
    const v = (p) => V[idx.get(key(p))] || 0;
    const cur = comps.map((c, ci) => {
      if (c.open || c.blown) return 0;
      const vd = v(c.a) - v(c.b);
      if (c.t === "wire") return vd * WIRE_G;
      if (c.t === "sw") return c.on ? vd * WIRE_G : 0;
      if (c.t === "res") return vd / c.v;
      if (c.t === "bat") return (vd - c.v) / BAT_R;
      if (c.t === "led") return ledOn.get(ci) ? Math.max(0, (vd - LED[c.col].vf) / LED_RS) : 0;
      return 0;
    });
    return { v, cur, has: (p) => idx.has(key(p)) };
  }

  const fmtV = (x) => (Math.abs(x) < 0.005 ? "0" : x.toFixed(Math.abs(x) < 10 ? 2 : 1)) + " V";
  const fmtI = (x) => { x = Math.abs(x); return x >= 1 ? x.toFixed(2) + " A" : x >= 0.001 ? (x * 1000).toFixed(1) + " mA" : x >= 1e-6 ? (x * 1e6).toFixed(0) + " µA" : "0 mA"; };

  // ---------- Board: draws a grid circuit with moving current dots ----------
  function Board(canvas, opts) {
    this.cv = canvas; this.ctx = canvas.getContext("2d");
    this.cols = opts.cols || 6; this.rows = opts.rows || 7;
    this.comps = []; this.sel = null; this.probes = []; this.phase = 0; this.res = null;
    this.onTap = opts.onTap || (() => {});
    this.resize();
    window.addEventListener("resize", () => this.resize());
    canvas.addEventListener("pointerdown", (e) => {
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * this.W, y = (e.clientY - r.top) / r.height * this.H;
      this.onTap(this.hit(x, y));
    });
  }
  Board.prototype.resize = function () {
    const w = Math.min(this.cv.parentElement.clientWidth || 360, 560);
    this.s = w / this.cols; this.W = w; this.H = this.s * this.rows;
    const dpr = window.devicePixelRatio || 1;
    this.cv.width = w * dpr; this.cv.height = this.H * dpr;
    this.cv.style.width = w + "px"; this.cv.style.height = this.H + "px";
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  Board.prototype.xy = function (p) { return [(p[0] + 0.5) * this.s, (p[1] + 0.5) * this.s]; };
  Board.prototype.hit = function (x, y) {
    const gx = x / this.s - 0.5, gy = y / this.s - 0.5;
    const nx = Math.round(gx), ny = Math.round(gy);
    const dn = Math.hypot(gx - nx, gy - ny);
    let best = null, bd = 0.3;
    this.comps.forEach((c, i) => {
      const mx = (c.a[0] + c.b[0]) / 2, my = (c.a[1] + c.b[1]) / 2;
      // Distance to the part's segment.
      const ax = c.a[0], ay = c.a[1], bx = c.b[0], by = c.b[1];
      const L2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
      const t = Math.max(0.15, Math.min(0.85, ((gx - ax) * (bx - ax) + (gy - ay) * (by - ay)) / L2));
      const d = Math.hypot(gx - (ax + t * (bx - ax)), gy - (ay + t * (by - ay)));
      if (d < bd && (c.t !== "wire" || dn > 0.25)) { bd = d; best = i; }
      void mx; void my;
    });
    const nodeOk = nx >= 0 && ny >= 0 && nx < this.cols && ny < this.rows;
    if (dn < 0.3 && nodeOk) return { node: [nx, ny], comp: best };
    return { node: null, comp: best };
  };
  Board.prototype.solve = function () { this.res = solve(this.comps); return this.res; };
  Board.prototype.draw = function (dt) {
    const g = this.ctx, s = this.s, res = this.res;
    g.clearRect(0, 0, this.W, this.H);
    g.fillStyle = "#0e1522"; g.fillRect(0, 0, this.W, this.H);
    for (let y = 0; y < this.rows; y++) for (let x = 0; x < this.cols; x++) {
      const [px, py] = this.xy([x, y]);
      g.fillStyle = "#2a3a55"; g.beginPath(); g.arc(px, py, 2.5, 0, 7); g.fill();
    }
    this.phase += (dt || 0) / 1000;
    this.comps.forEach((c, i) => this.part(c, i, res ? res.cur[i] : 0));
    if (this.pending) { const [px, py] = this.xy(this.pending); g.strokeStyle = "#ffb547"; g.lineWidth = 3; g.beginPath(); g.arc(px, py, 9, 0, 7); g.stroke(); }
    this.probes.forEach((p, i) => {
      const [px, py] = this.xy(p);
      g.fillStyle = i ? "#222" : "#e33"; g.strokeStyle = "#fff"; g.lineWidth = 2;
      g.beginPath(); g.arc(px, py, 8, 0, 7); g.fill(); g.stroke();
      g.fillStyle = "#fff"; g.font = "bold 10px system-ui"; g.textAlign = "center"; g.fillText(i ? "−" : "+", px, py + 3.5);
    });
  };
  Board.prototype.part = function (c, i, I) {
    const g = this.ctx, s = this.s;
    const [ax, ay] = this.xy(c.a), [bx, by] = this.xy(c.b);
    const L = Math.hypot(bx - ax, by - ay), ang = Math.atan2(by - ay, bx - ax);
    g.save(); g.translate(ax, ay); g.rotate(ang);
    const sel = this.sel === i;
    g.lineWidth = 3; g.strokeStyle = sel ? "#ffb547" : "#9fb3d1"; g.lineCap = "round";
    const m = L / 2, k = s * 0.22;
    const line = (x0, x1) => { g.beginPath(); g.moveTo(x0, 0); g.lineTo(x1, 0); g.stroke(); };
    if (c.t === "wire") line(0, L);
    else if (c.t === "res") {
      line(0, m - k * 1.3); line(m + k * 1.3, L);
      g.fillStyle = "#d9c39a"; g.fillRect(m - k * 1.3, -k * 0.5, k * 2.6, k); g.strokeRect(m - k * 1.3, -k * 0.5, k * 2.6, k);
      const bands = resBands(c.v);
      bands.forEach((b, j) => { g.fillStyle = EB.Colour.C[b].sw; g.fillRect(m - k * 1.05 + j * k * (j === 3 ? 0.62 : 0.5), -k * 0.5, k * 0.22, k); });
    } else if (c.t === "led") {
      line(0, m - k * 0.6); line(m + k * 0.6, L);
      const col = LED[c.col].c;
      const bright = c.blown ? 0 : Math.min(1, Math.abs(I) / 0.015);
      if (bright > 0.02) {
        const gr = g.createRadialGradient(m, 0, 0, m, 0, k * 2.6);
        gr.addColorStop(0, col); gr.addColorStop(1, "transparent");
        g.globalAlpha = 0.25 + 0.75 * bright; g.fillStyle = gr; g.beginPath(); g.arc(m, 0, k * 2.6, 0, 7); g.fill(); g.globalAlpha = 1;
      }
      g.fillStyle = c.blown ? "#333" : col; g.globalAlpha = c.blown ? 1 : 0.35 + 0.65 * bright;
      g.beginPath(); g.moveTo(m - k * 0.6, -k * 0.7); g.lineTo(m - k * 0.6, k * 0.7); g.lineTo(m + k * 0.6, 0); g.closePath(); g.fill(); g.globalAlpha = 1; g.stroke();
      g.beginPath(); g.moveTo(m + k * 0.6, -k * 0.7); g.lineTo(m + k * 0.6, k * 0.7); g.stroke();
      if (c.blown) { g.fillStyle = "#aaa"; g.font = `${k * 1.2}px system-ui`; g.fillText("💨", m - k * 0.5, -k); }
    } else if (c.t === "bat") {
      line(0, m - k * 0.3); line(m + k * 0.3, L);
      g.lineWidth = 4; g.beginPath(); g.moveTo(m - k * 0.3, -k); g.lineTo(m - k * 0.3, k); g.stroke();
      g.lineWidth = 7; g.beginPath(); g.moveTo(m + k * 0.3, -k * 0.5); g.lineTo(m + k * 0.3, k * 0.5); g.stroke();
      g.restore(); g.save();
      g.fillStyle = "#ffb547"; g.font = "bold 12px system-ui"; g.textAlign = "center";
      const lx = ax + (bx - ax) * 0.5 + (ay === by ? 0 : 22), ly = ay + (by - ay) * 0.5 + (ay === by ? -16 : 4);
      g.fillText(`${c.label || c.v} V`, lx, ly);
      const [px, py] = [ax + (bx - ax) * 0.2 + (ay === by ? 0 : -12), ay + (by - ay) * 0.2 + (ay === by ? -10 : 0)];
      g.fillText("+", px, py);
    } else if (c.t === "sw") {
      line(0, m - k); line(m + k, L);
      g.beginPath(); g.moveTo(m - k, 0); g.lineTo(m + k, c.on ? 0 : -k * 1.1); g.stroke();
      g.fillStyle = "#9fb3d1"; g.beginPath(); g.arc(m - k, 0, 3, 0, 7); g.arc(m + k, 0, 3, 0, 7); g.fill();
    }
    g.restore();
    // Current: dots move from a to b when I > 0. Speed grows with the log of the current.
    if (Math.abs(I) > 1e-6) {
      const dir = I > 0 ? 1 : -1;
      const speed = Math.min(160, 20 + 18 * Math.log10(Math.abs(I) * 1e6));
      const gap = 14, off = ((this.phase * speed * dir) % gap + gap) % gap;
      g.fillStyle = Math.abs(I) > 1 ? "#ff5050" : "#ffe066";
      for (let d = off; d < L; d += gap) {
        g.beginPath(); g.arc(ax + (bx - ax) * d / L, ay + (by - ay) * d / L, 2.2, 0, 7); g.fill();
      }
    }
  };

  // Colour bands for a resistor value (E12 values), for drawing.
  function resBands(ohms) {
    const p = Math.floor(Math.log10(ohms)) - 1;
    const two = Math.round(ohms / Math.pow(10, p));
    const C = EB.Colour;
    return [C.DIGITS[Math.floor(two / 10)], C.DIGITS[two % 10], C.MULTS.find((m) => C.C[m].m === p) || "black", "gold"];
  }

  // Values offered in pickers.
  const RVALUES = [10, 22, 47, 100, 150, 220, 330, 470, 680, 1000, 2200, 4700, 10000, 22000, 47000, 100000, 1000000];

  return { solve, Board, LED, LED_MAX, fmtV, fmtI, RVALUES, key };
})();
