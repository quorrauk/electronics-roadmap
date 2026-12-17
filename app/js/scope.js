// Scope trainer: a pretend oscilloscope. Learn the knobs and measure waveforms
// before you ever buy one.
EB.screen("scope", function (root) {
  const { $, $$ } = EB;
  const VDIV = [0.05, 0.1, 0.2, 0.5, 1, 2, 5];
  const TDIV = [1e-5, 2e-5, 5e-5, 1e-4, 2e-4, 5e-4, 1e-3, 2e-3, 5e-3, 1e-2, 2e-2, 5e-2];
  const fmtT = (s) => s >= 1e-3 ? +(s * 1e3).toPrecision(3) + " ms" : +(s * 1e6).toPrecision(3) + " µs";
  root.innerHTML = `<h1>📈 Scope trainer</h1>
    <p class="lead">An oscilloscope draws voltage (up) against time (across). Set the knobs so the wave fits the screen, then measure it.</p>
    <div class="card task" id="sp-task"></div>
    <div class="scopewrap"><canvas id="sp-cv"></canvas><div class="readout" id="sp-ro"></div></div>
    <div class="knobs">
      <label>Volts/div <span id="sp-v"></span><input type="range" id="sp-vk" min="0" max="${VDIV.length - 1}" value="4"></label>
      <label>Time/div <span id="sp-t"></span><input type="range" id="sp-tk" min="0" max="${TDIV.length - 1}" value="6"></label>
      <label>Trigger level <span id="sp-l"></span><input type="range" id="sp-lk" min="-50" max="50" value="5"></label>
      <label>Position ↕ <input type="range" id="sp-pk" min="-4" max="4" step="0.5" value="0"></label>
    </div>
    <details class="card"><summary>What the knobs do</summary>
      <p><b>Volts/div</b> sets how many volts each grid square is tall. Turn it down to make a small wave bigger.</p>
      <p><b>Time/div</b> sets how much time each square is wide. Turn it down to zoom in on fast waves, up to see slow ones.</p>
      <p><b>Trigger</b> makes the scope start drawing at the same point of the wave every sweep, so it stands still. If the level is above or below the whole wave, nothing triggers and the trace rolls about. Real scopes do exactly this.</p>
      <p><b>Measuring:</b> count the squares for one full cycle, multiply by time/div to get the <b>period</b> T, and frequency = 1 ÷ T. Peak-to-peak voltage = squares from bottom to top × volts/div.</p></details>`;

  const cv = $("#sp-cv"), g = cv.getContext("2d");
  let sig = null, task = null, roll = 0, solved = false;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function newTask() {
    const kind = pick(["freq", "vpp", "period", "duty"]);
    const type = kind === "duty" ? "pwm" : pick(["sine", "square", "triangle"]);
    const f = pick([50, 100, 250, 440, 1000, 2500, 5000, 12000]) * (0.8 + Math.random() * 0.4);
    sig = { type, f, vpp: pick([0.4, 1, 2, 3.3, 5, 8, 12]), off: type === "pwm" ? 0 : pick([0, 0, 1, -1]), duty: pick([0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9]) };
    if (type === "pwm") sig.off = sig.vpp / 2; // PWM goes from 0 V up
    task = { kind };
    solved = false;
    const q = { freq: "Measure the <b>frequency</b> of this signal.", vpp: "Measure the <b>peak-to-peak voltage</b>.", period: "Measure the <b>period</b> (time for one cycle).", duty: "This is a PWM signal, like an Arduino's analogWrite. Measure its <b>duty cycle</b>: the percentage of each cycle it spends high." }[kind];
    const unit = { freq: `<select id="sp-u"><option value="1">Hz</option><option value="1000">kHz</option></select>`, vpp: "V", period: `<select id="sp-u"><option value="0.001">ms</option><option value="0.000001">µs</option></select>`, duty: "%" }[kind];
    $("#sp-task").innerHTML = `<p>🎯 ${q}</p><div class="row"><input id="sp-ans" inputmode="decimal" placeholder="Your answer"> ${unit} <button class="btn small" id="sp-go">Check</button><button class="btn small ghost" id="sp-new">New signal</button></div><div id="sp-fb"></div>`;
    $("#sp-go").onclick = check; $("#sp-new").onclick = newTask;
  }
  function truth() {
    if (task.kind === "freq") return sig.f;
    if (task.kind === "period") return 1 / sig.f;
    if (task.kind === "vpp") return sig.vpp;
    return sig.duty * 100;
  }
  function check() {
    const u = $("#sp-u") ? +$("#sp-u").value : 1;
    const a = parseFloat($("#sp-ans").value) * u, t = truth();
    const ok = task.kind === "duty" ? Math.abs(a - t) <= 6 : Math.abs(a - t) / t <= 0.08;
    const show = { freq: Math.round(t) + " Hz", period: fmtT(t), vpp: t.toFixed(2) + " V", duty: Math.round(t) + "%" }[task.kind];
    if (ok) {
      $("#sp-fb").innerHTML = `<p class="ok">✔ Spot on. The real answer was ${show}.</p>`;
      if (!solved) { solved = true; EB.bump("scope"); EB.addXP(20, "Scope challenge"); }
    } else if (isNaN(a)) $("#sp-fb").innerHTML = `<p class="warn">Type a number first.</p>`;
    else $("#sp-fb").innerHTML = `<p class="warn">Not quite. ${hint()}</p>`;
  }
  function hint() {
    const vd = VDIV[+$("#sp-vk").value], td = TDIV[+$("#sp-tk").value];
    if (task.kind === "vpp") return sig.vpp / vd < 2 ? "The wave is tiny: turn volts/div down so it fills more of the screen." : `Count squares from the lowest point to the highest, × ${vd} V.`;
    if (1 / sig.f / td > 8) return "Less than one cycle fits on screen: turn time/div up.";
    if (1 / sig.f / td < 1.5) return "The cycles are squashed together: turn time/div down to spread them out.";
    return task.kind === "duty" ? "Count squares it's high in one cycle, divide by squares for the whole cycle, × 100." : `Count squares for one full cycle, × ${fmtT(td)} per square.${task.kind === "freq" ? " Then frequency = 1 ÷ period." : ""}`;
  }
  function val(t) {
    const ph = ((t * sig.f) % 1 + 1) % 1, A = sig.vpp / 2;
    let y;
    if (sig.type === "sine") y = Math.sin(2 * Math.PI * ph);
    else if (sig.type === "square") y = ph < 0.5 ? 1 : -1;
    else if (sig.type === "triangle") y = ph < 0.5 ? 4 * ph - 1 : 3 - 4 * ph;
    else y = ph < sig.duty ? 1 : -1;
    return A * y + sig.off + (Math.random() - 0.5) * 0.01 * sig.vpp;
  }
  function size() {
    const w = Math.min(root.clientWidth || 360, 560), h = w * 0.8, d = window.devicePixelRatio || 1;
    cv.width = w * d; cv.height = h * d; cv.style.width = w + "px"; cv.style.height = h + "px";
    g.setTransform(d, 0, 0, d, 0, 0);
    size.w = w; size.h = h;
  }
  function draw() {
    const w = size.w, h = size.h;
    const vd = VDIV[+$("#sp-vk").value], td = TDIV[+$("#sp-tk").value], lvl = +$("#sp-lk").value / 5, pos = +$("#sp-pk").value;
    $("#sp-v").textContent = vd + " V"; $("#sp-t").textContent = fmtT(td); $("#sp-l").textContent = lvl.toFixed(1) + " V";
    g.fillStyle = "#03140c"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#1d4a33"; g.lineWidth = 1;
    for (let i = 0; i <= 10; i++) { g.beginPath(); g.moveTo(i * w / 10, 0); g.lineTo(i * w / 10, h); g.stroke(); }
    for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(0, i * h / 8); g.lineTo(w, i * h / 8); g.stroke(); }
    g.strokeStyle = "#2f6f4f"; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    const yOf = (v) => h / 2 - (v / vd + pos) * h / 8;
    // Trigger: find a rising crossing of the trigger level within one period.
    const T = 1 / sig.f, hi = sig.off + sig.vpp / 2, lo = sig.off - sig.vpp / 2;
    let t0 = null;
    if (lvl > lo && lvl < hi) {
      for (let i = 0; i < 2000; i++) { const t = T * i / 2000, t2 = T * (i + 1) / 2000; if (valClean(t) < lvl && valClean(t2) >= lvl) { t0 = t2; break; } }
    }
    if (t0 == null) { roll += td * 0.37 + T * 0.13; t0 = roll; }
    g.strokeStyle = "#6dff9e"; g.lineWidth = 2; g.shadowColor = "#6dff9e"; g.shadowBlur = 6; g.beginPath();
    const N = 600;
    for (let i = 0; i <= N; i++) { const x = i * w / N, t = t0 + (i / N) * 10 * td; const y = yOf(val(t)); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke(); g.shadowBlur = 0;
    g.strokeStyle = "#ffb547"; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(w - 14, yOf(lvl)); g.lineTo(w, yOf(lvl)); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#ffb547"; g.font = "11px system-ui"; g.fillText("T", w - 12, yOf(lvl) - 4);
    $("#sp-ro").innerHTML = `CH1 ${vd} V/div · ${fmtT(td)}/div · ${t0 === roll ? "<span class='warn'>not triggered</span>" : "Trig'd ↑"}`;
  }
  function valClean(t) { const s = sig, ph = ((t * s.f) % 1 + 1) % 1, A = s.vpp / 2; let y = s.type === "sine" ? Math.sin(2 * Math.PI * ph) : s.type === "triangle" ? (ph < 0.5 ? 4 * ph - 1 : 3 - 4 * ph) : (ph < (s.type === "pwm" ? s.duty : 0.5) ? 1 : -1); return A * y + s.off; }
  let running = false, last = 0;
  function loop(t) { if (!running) return; if (t - last > 60) { draw(); last = t; } requestAnimationFrame(loop); }
  newTask(); size();
  EB.onShow("scope", () => { size(); if (!running) { running = true; requestAnimationFrame(loop); } });
  window.addEventListener("hashchange", () => { if (!location.hash.startsWith("#scope")) running = false; });
  window.addEventListener("resize", size);
  void $$;
});
