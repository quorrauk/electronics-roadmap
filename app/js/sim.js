// DC circuit simulator (modified nodal analysis) and a grid board renderer,
// shared by the sandbox and the fault clinic.
EB.Sim = (function () {
  const LED = { red: { vf: 1.9, c: "#ff3b3b" }, yellow: { vf: 2.0, c: "#ffd43b" }, green: { vf: 2.1, c: "#3bff6a" }, blue: { vf: 3.0, c: "#3b8bff" }, white: { vf: 3.0, c: "#ffffff" } };
  const LED_RS = 12;          // LED's own series resistance (Ω)
  const BAT_R = 0.2;          // battery internal resistance (Ω)
  const WIRE_G = 1000;        // wires and closed switches: 1 mΩ
  const LED_MAX = 0.03;       // above 30 mA a standard 5 mm LED burns out
  const key = (p) => p[0] + "," + p[1];
  const FUSE_R = 0.05;
  // A filament lamp rated V volts at P watts has a resistance of V²/P (we ignore it changing as it heats).
  const lampR = (c) => (c.v * c.v) / (c.p || 0.5);
  const WIRE_MAX = 3; // jumper wires start to cook above about 3 A
  const fmtW = (w) => (w >= 1 ? w.toFixed(w >= 10 ? 0 : 1) + " W" : Math.round(w * 1000) + " mW");

  // ---------- Damage: what happens when parts are pushed too far (or not far enough) ----------
  // Marks failed parts as blown and returns teaching messages: [kind, html] with kind ok/warn/bad/"".
  function damage(comps, res) {
    const out = [];
    let failed = [];
    comps.forEach((c, i) => {
      c.heat = 0; c.bright = 0;
      if (c.blown || c.open) return;
      const I = Math.abs(res.cur[i]), vd = res.v(c.a) - res.v(c.b);
      if (c.t === "led") {
        const vr = -vd;
        if (res.cur[i] > LED_MAX) failed.push([i, `💥 <b>The ${c.col} LED burnt out</b> at ${fmtI(I)}. LEDs can't limit their own current: past their forward voltage it shoots up. Add a resistor: R = (V − ${LED[c.col].vf}) ÷ 0.015.`]);
        else if (vr > 5) failed.push([i, `💥 <b>The ${c.col} LED was destroyed by reverse voltage</b> (${vr.toFixed(1)} V backwards). Most LEDs only survive about 5 V the wrong way round.`]);
        else if (I > 0.02) { c.heat = 0.5 + (I - 0.02) / 0.01; out.push(["warn", `🔥 ${c.col} LED: ${fmtI(I)}. Over its 20 mA rating: dazzling, running hot, and it won't last. Use a bigger resistor.`]); }
        else if (I > 0.002) out.push(["ok", `✔ ${c.col} LED: ${fmtI(I)}. Safe and lit.`]);
        else if (I > 1e-5) out.push(["", `🌑 ${c.col} LED: only ${fmtI(I)}, very dim. Too much resistance: try a smaller resistor.`]);
        else if (vd > 0.3 && vd < LED[c.col].vf) out.push(["", `🌑 ${c.col} LED: dark. It has ${vd.toFixed(2)} V across it, but needs a bit more than ${LED[c.col].vf} V before current flows, with some left over for its resistor. Use a higher supply.`]);
      } else if (c.t === "res") {
        const P = I * I * c.v, W = c.w || 0.25;
        c.heat = P / W;
        if (P > 2 * W) failed.push([i, `🔥 <b>The ${EB.Colour.fmt(c.v)} resistor burnt out</b>: it had to turn ${fmtW(P)} into heat but is rated ${fmtW(W)}. P = I²R. Use a larger value or a higher-wattage resistor.`]);
        else if (P > W) out.push(["warn", `🔥 The ${EB.Colour.fmt(c.v)} resistor is overheating: ${fmtW(P)} in a ${fmtW(W)} part. It smells hot and will fail soon.`]);
        else if (P > W * 0.5) out.push(["", `♨️ The ${EB.Colour.fmt(c.v)} resistor is warm: ${fmtW(P)} of its ${fmtW(W)} rating. Engineers aim for under half.`]);
      } else if (c.t === "lamp") {
        const rated = c.p || 0.5, r = (I * I * lampR(c)) / rated;
        c.bright = Math.min(1.4, r);
        if (r > 1.8) failed.push([i, `💥 <b>The ${c.v} V lamp's filament snapped</b>: it got ${Math.round(r * 100)}% of its rated power. Double the voltage gives four times the power (P = V²/R).`]);
        else if (r > 1.15) out.push(["warn", `☀️ The ${c.v} V lamp is overdriven (${Math.round(r * 100)}% power): dazzling, but its life is much shorter.`]);
        else if (r > 0.6) out.push(["ok", `✔ ${c.v} V lamp: ${Math.round(r * 100)}% power. Nicely lit.`]);
        else if (r > 0.02) out.push(["", `🌑 ${c.v} V lamp: only ${Math.round(r * 100)}% power, a dull glow. It needs closer to ${c.v} V.`]);
      } else if (c.t === "fuse") {
        if (I > c.v) failed.push([i, `⚡ <b>The ${fmtI(c.v)} fuse blew</b> at ${fmtI(I)}, and the rest of the circuit is safe. That's its job: a cheap part fails on purpose.`]);
        else if (I > 0.8 * c.v) out.push(["warn", `Fuse at ${Math.round(100 * I / c.v)}% of its rating, close to blowing.`]);
      } else if (c.t === "cap") {
        if (c.pol && vd < -0.5) failed.push([i, `💥 <b>The electrolytic capacitor burst</b>: it was in backwards (${vd.toFixed(1)} V). The stripe (−) side must go towards the battery's −.`]);
        else if (Math.abs(vd) > c.rv) failed.push([i, `💥 <b>The ${c.rv} V capacitor exploded</b>: ${Math.abs(vd).toFixed(1)} V across it. Pick a voltage rating above your supply, ideally 1.5×.`]);
        else if (Math.abs(vd) > 0.05) out.push(["", `Capacitor charged to ${Math.abs(vd).toFixed(2)} V (rated ${c.rv} V). Once charged, no DC current flows through it.`]);
      } else if (c.t === "wire") {
        c.heat = I / WIRE_MAX;
        if (I > 2 * WIRE_MAX) failed.push([i, `🔥 <b>A wire melted</b> carrying ${fmtI(I)}. Thin jumper wires are only good for an amp or two.`]);
      } else if (c.t === "bat") {
        c.heat = I / 2;
        if (I > 2) out.push(["warn", `⚠ <b>Short circuit!</b> ${fmtI(I)} is pouring out of the battery with almost nothing to slow it down. Real batteries get hot fast and LiPos can catch fire.`]);
      }
    });
    // A fuse opens in milliseconds, faster than wires or parts can overheat, so when one
    // blows it protects everything else in that moment. The next solve shows what's left.
    const fuses = failed.filter(([i]) => comps[i].t === "fuse");
    if (fuses.length) { failed = fuses; for (let k = out.length - 1; k >= 0; k--) if (/Short circuit/.test(out[k][1])) out.splice(k, 1); }
    failed.forEach(([i, msg]) => { comps[i].blown = true; out.push(["bad", msg]); });
    return { msgs: out, failed: failed.map(([i]) => i) };
  }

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
        else if (c.t === "lamp") G(a, b, 1 / lampR(c));
        else if (c.t === "fuse") G(a, b, 1 / FUSE_R);
        // A capacitor in a DC circuit, once charged, passes no current: an open circuit.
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
      if (c.t === "lamp") return vd / lampR(c);
      if (c.t === "fuse") return vd / FUSE_R;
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
    // Fit the width, and on wide screens the height too, so the whole board is visible at once.
    const fitH = window.innerWidth >= 1100 ? Math.max(300, (window.innerHeight - 190) / this.rows * this.cols) : 1e9;
    const w = Math.min(this.cv.parentElement.clientWidth || 360, 560, fitH);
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
  Board.prototype.puff = function (i) {
    const c = this.comps[i]; if (!c) return;
    const [ax, ay] = this.xy(c.a), [bx, by] = this.xy(c.b);
    this.smoke = this.smoke || [];
    for (let j = 0; j < 7; j++) this.smoke.push({ x: (ax + bx) / 2 + (Math.random() - 0.5) * 10, y: (ay + by) / 2, t: -j * 0.12, s: Math.random() * 6 });
    if (navigator.vibrate) navigator.vibrate(60);
  };
  Board.prototype.draw = function (dt) {
    const g = this.ctx, s = this.s, res = this.res;
    g.clearRect(0, 0, this.W, this.H);
    g.fillStyle = "#0e1522"; g.fillRect(0, 0, this.W, this.H);
    for (let y = 0; y < this.rows; y++) for (let x = 0; x < this.cols; x++) {
      const [px, py] = this.xy([x, y]);
      g.fillStyle = "#2a3a55"; g.beginPath(); g.arc(px, py, 2.5, 0, 7); g.fill();
    }
    this.phase += (dt || 0) / 1000;
    // Smoke puffs drift up from parts that just failed.
    this.smoke = (this.smoke || []).filter((p) => (p.t += (dt || 16) / 1000) < 2.2);
    this.comps.forEach((c, i) => this.part(c, i, res ? res.cur[i] : 0));
    this.smoke.forEach((p) => {
      if (p.t < 0) return;
      const a = 1 - p.t / 2.2;
      g.fillStyle = `rgba(170,170,170,${0.45 * a})`;
      g.beginPath(); g.arc(p.x + Math.sin(p.t * 3 + p.s) * 6, p.y - p.t * 38, 5 + p.t * 9, 0, 7); g.fill();
    });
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
    // Heat glow: warm parts glow orange, overheating ones red.
    if (c.heat > 0.5 && !c.blown) {
      const hot = Math.min(1, (c.heat - 0.5) / 1.5);
      const gr = g.createRadialGradient(m, 0, 0, m, 0, k * 3);
      gr.addColorStop(0, hot > 0.5 ? "rgba(255,60,30,0.75)" : "rgba(255,150,40,0.55)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(m, 0, k * 3, 0, 7); g.fill();
    }
    if (c.blown) { g.strokeStyle = "#7a6a5a"; g.setLineDash([4, 4]); }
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
    } else if (c.t === "lamp") {
      line(0, m - k); line(m + k, L);
      const b = c.blown ? 0 : Math.min(1.4, c.bright || 0);
      if (b > 0.03) {
        const gr = g.createRadialGradient(m, 0, 0, m, 0, k * (2 + 2 * b));
        gr.addColorStop(0, b > 1.15 ? "#ffffff" : "#ffe9a0"); gr.addColorStop(1, "rgba(0,0,0,0)");
        g.globalAlpha = Math.min(1, 0.2 + b); g.fillStyle = gr; g.beginPath(); g.arc(m, 0, k * (2 + 2 * b), 0, 7); g.fill(); g.globalAlpha = 1;
      }
      g.fillStyle = c.blown ? "#2a2a2a" : `rgba(255,230,140,${0.15 + 0.6 * Math.min(1, b)})`;
      g.beginPath(); g.arc(m, 0, k, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(m - k * 0.7, -k * 0.7); g.lineTo(m + k * 0.7, k * 0.7); g.moveTo(m - k * 0.7, k * 0.7); g.lineTo(m + k * 0.7, -k * 0.7); g.stroke();
    } else if (c.t === "fuse") {
      line(0, m - k * 1.2); line(m + k * 1.2, L);
      g.strokeRect(m - k * 1.2, -k * 0.45, k * 2.4, k * 0.9);
      g.beginPath(); g.moveTo(m - k * 1.2, 0);
      if (c.blown) { g.lineTo(m - k * 0.2, 0); g.moveTo(m + k * 0.2, 0); }
      g.lineTo(m + k * 1.2, 0); g.stroke();
    } else if (c.t === "cap") {
      line(0, m - k * 0.3); line(m + k * 0.3, L);
      g.lineWidth = 4; g.beginPath(); g.moveTo(m - k * 0.3, -k); g.lineTo(m - k * 0.3, k); g.stroke();
      g.beginPath();
      if (c.pol) g.arc(m + k * 1.3, 0, k * 1.1, Math.PI * 0.78, Math.PI * 1.22); else { g.moveTo(m + k * 0.3, -k); g.lineTo(m + k * 0.3, k); }
      g.stroke(); g.lineWidth = 3;
      if (c.pol) { g.fillStyle = "#9fb3d1"; g.font = "bold 12px system-ui"; g.fillText("+", m - k * 1.3, -k * 0.5); }
    } else if (c.t === "sw") {
      line(0, m - k); line(m + k, L);
      g.beginPath(); g.moveTo(m - k, 0); g.lineTo(m + k, c.on ? 0 : -k * 1.1); g.stroke();
      g.fillStyle = "#9fb3d1"; g.beginPath(); g.arc(m - k, 0, 3, 0, 7); g.arc(m + k, 0, 3, 0, 7); g.fill();
    }
    g.setLineDash([]);
    if (c.blown && c.t !== "led") { g.font = `${k * 1.3}px system-ui`; g.fillText(c.t === "fuse" ? "⚡" : c.t === "cap" ? "💥" : "🔥", m - k * 0.6, -k * 0.9); }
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
  const RVALUES = [10, 22, 47, 68, 100, 150, 220, 330, 470, 680, 1000, 2200, 4700, 10000, 22000, 47000, 100000, 1000000];

  return { solve, damage, Board, LED, LED_MAX, fmtV, fmtI, fmtW, RVALUES, key, lampR };
})();
