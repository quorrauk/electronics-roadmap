// Parts scanner: resistor band reading from the camera, code readers, a field guide,
// optional AI identification and the scanner-glasses build brief. Everything teaches.
EB.screen("scanner", function (root) {
  const { $, $$, esc, Colour } = { ...EB, Colour: EB.Colour };
  const C = Colour.C;

  root.innerHTML = `
    <h1>🔍 Parts scanner</h1>
    <p class="lead">Point it at a part and it tells you what it is <i>and why</i>, so next time you can read it yourself.</p>
    <nav class="subtabs">
      <button data-t="res" class="on">Resistor</button><button data-t="codes">Codes</button>
      <button data-t="guide">Field guide</button><button data-t="chip">Chip lookup</button>
      <button data-t="ai">AI identify</button><button data-t="glasses">Glasses</button>
    </nav>
    <section data-p="res">
      <div class="row">
        <button class="btn" id="sc-live">📷 Live camera</button>
        <label class="btn">🖼️ Photo<input type="file" accept="image/*" capture="environment" id="sc-file" hidden></label>
        <button class="btn ghost" id="sc-hand">✍️ Pick colours by hand</button>
      </div>
      <div id="sc-stage" hidden>
        <div class="camwrap"><video id="sc-video" playsinline muted></video><div class="guide"></div></div>
        <div class="row"><button class="btn" id="sc-snap">Capture</button><button class="btn ghost" id="sc-stop">Cancel</button></div>
        <p class="hint">Fill the box with the resistor body, lying left to right, in good white light.</p>
      </div>
      <div id="sc-imgwrap" hidden>
        <div class="row seg"><button data-m="drag" class="on">Drag across</button><button data-m="tap">Tap bands</button></div>
        <canvas id="sc-canvas"></canvas>
        <p class="hint" id="sc-modehint">Drag a line along the resistor body, from one end cap to the other. I'll find the bands.</p>
      </div>
      <div id="sc-bands" class="card" hidden>
        <h3>Bands <small>(tap one to change it)</small></h3>
        <div id="sc-svg"></div>
        <div id="sc-chips" class="chips"></div>
        <div class="row">
          <button class="btn small ghost" id="sc-add">+ Band</button>
          <button class="btn small ghost" id="sc-flip">⇄ Flip</button>
          <button class="btn small ghost" id="sc-clear">Clear</button>
        </div>
        <div id="sc-palette" class="palette" hidden></div>
        <div id="sc-lesson"></div>
        <button class="btn" id="sc-ok" hidden>✔ I've checked it: log this resistor</button>
      </div>
      <details class="card"><summary>Why do resistors use colours?</summary>
        <p>Resistors are tiny and round, so printed numbers would rub off or face the wrong way. Coloured rings can be read from any angle. Each colour is a digit from 0 to 9, and the position of the ring tells you what the digit is for.</p>
        <p>4-band resistors (±5% carbon film, usually beige) have 2 digits. 5-band ones (±1% metal film, often blue) have 3 digits, for more precise values.</p>
      </details>
    </section>
    <section data-p="codes" hidden>
      <div class="card"><h3>SMD resistor code</h3>
        <p class="hint">Tiny surface-mount resistors have numbers instead of colours. Try <code>103</code>, <code>4R7</code>, <code>1002</code> or <code>01C</code>.</p>
        <input id="cd-smd" placeholder="e.g. 472" autocomplete="off"><div id="cd-smd-out"></div></div>
      <div class="card"><h3>Ceramic capacitor code</h3>
        <p class="hint">Small yellow or blue capacitors are marked in picofarads. Try <code>104</code>, <code>473J</code> or <code>22</code>.</p>
        <input id="cd-cap" placeholder="e.g. 104" autocomplete="off"><div id="cd-cap-out"></div></div>
    </section>
    <section data-p="guide" hidden><div id="fg"></div></section>
    <section data-p="chip" hidden>
      <div class="card"><h3>What chip is this?</h3>
        <p class="hint">Type the biggest line of text printed on the part, e.g. <code>NE555P</code>, <code>LM358N</code>, <code>BC547</code>, <code>AMS1117-3.3</code>.</p>
        <input id="ch-in" placeholder="Marking on the part" autocomplete="off"><div id="ch-out"></div></div>
      <details class="card"><summary>How to read a chip's markings</summary>
        <ul><li><b>The part number</b> is the long line. Letters at the start are often the maker (NE, LM, SN, MC); the core number is the function (555, 358); letters at the end are the package or temperature range (P or N = through-hole DIP).</li>
        <li><b>A 4-digit number</b> like 2334 is usually a date code: 2023, week 34.</li>
        <li><b>The notch or dot</b> marks pin 1. Count pins anticlockwise from there, looking from the top.</li>
        <li>Then search "<i>part number</i> datasheet" for the pinout. Reading datasheets is a core skill, and they all follow the same layout.</li></ul></details>
    </section>
    <section data-p="ai" hidden>
      <div class="card"><h3>🤖 Ask the AI what this is</h3>
        <p>For parts the scanner can't read: modules, sensors, mystery boards. Claude looks at the photo and explains how it worked it out, so you learn the clues.</p>
        <div id="ai-keybox"><p class="hint">Uses your own Anthropic API key (from console.anthropic.com). It's stored only on this device, never exported, and sent only to Anthropic. Each photo costs about 1 to 3p.</p>
        <div class="row"><input id="ai-key" type="password" placeholder="sk-ant-… (saved on this device)" autocomplete="off"><button class="btn small ghost" id="ai-forget">Forget key</button></div></div>
        <div class="row"><label class="btn">📷 Take or choose photo<input type="file" accept="image/*" capture="environment" id="ai-file" hidden></label></div>
        <input id="ai-q" placeholder="Optional question, e.g. which pin is ground?">
        <img id="ai-prev" hidden alt="Your photo">
        <button class="btn" id="ai-go" disabled>Identify</button>
        <div id="ai-out"></div></div>
    </section>
    <section data-p="glasses" hidden><div id="gl"></div></section>`;

  // ---------- Sub-tabs ----------
  $$(".subtabs button", root).forEach((b) => b.onclick = () => {
    $$(".subtabs button", root).forEach((x) => x.classList.toggle("on", x === b));
    $$("section[data-p]", root).forEach((s) => s.hidden = s.dataset.p !== b.dataset.t);
    if (b.dataset.t !== "res") stopCam();
  });

  // ---------- Resistor: bands state ----------
  let bands = [];
  let editing = -1;
  function renderBands() {
    $("#sc-bands").hidden = false;
    $("#sc-svg").innerHTML = bands.length ? Colour.svg(bands, { pick: true }) : "";
    $("#sc-chips").innerHTML = bands.map((b, i) => `<button class="chip${i === editing ? " sel" : ""}" data-i="${i}" style="--c:${C[b].sw}">${i + 1}. ${b}</button>`).join("");
    $$("#sc-chips .chip, #sc-svg .pickband").forEach((el) => el.onclick = () => openPalette(+el.dataset.i));
    $("#sc-lesson").innerHTML = bands.length >= 3 ? Colour.lesson(bands) : `<p class="hint">Add at least 3 bands.</p>`;
    $("#sc-ok").hidden = !Colour.decode(bands);
  }
  function openPalette(i) {
    editing = i;
    const p = $("#sc-palette");
    p.hidden = false;
    p.innerHTML = Colour.NAMES.map((n) => `<button style="--c:${C[n].sw}" data-n="${n}"><i></i>${n}<small>${C[n].d != null ? C[n].d : C[n].m === -1 ? "×0.1" : "×0.01"}</small></button>`).join("") +
      (i < bands.length ? `<button data-n="" class="del">✕ remove</button>` : "");
    $$("button", p).forEach((b) => b.onclick = () => {
      if (!b.dataset.n) bands.splice(i, 1); else if (i >= bands.length) bands.push(b.dataset.n); else bands[i] = b.dataset.n;
      p.hidden = true; editing = -1; renderBands();
    });
    renderBands();
  }
  $("#sc-add").onclick = () => openPalette(bands.length);
  $("#sc-flip").onclick = () => { bands.reverse(); renderBands(); };
  $("#sc-clear").onclick = () => { bands = []; renderBands(); };
  $("#sc-hand").onclick = () => { stopCam(); bands = ["brown", "black", "red", "gold"]; renderBands(); EB.toast("Example loaded: tap a band to change it"); };
  const logged = new Set();
  $("#sc-ok").onclick = () => {
    const key = bands.join("-");
    EB.bump("scans");
    if (!logged.has(key)) { logged.add(key); EB.addXP(15, "Resistor decoded"); }
    $("#sc-ok").hidden = true;
  };

  // ---------- Camera ----------
  let stream = null;
  async function startCam() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1920 } }, audio: false });
      const v = $("#sc-video");
      v.srcObject = stream; await v.play();
      $("#sc-stage").hidden = false; $("#sc-imgwrap").hidden = true;
      // Turn the torch on where the phone allows it: even light makes the colours far more reliable.
      const track = stream.getVideoTracks()[0];
      const caps = track.getCapabilities ? track.getCapabilities() : {};
      if (caps.torch) track.applyConstraints({ advanced: [{ torch: true }] }).catch(() => {});
    } catch (e) {
      EB.toast("Camera not available. Use 🖼️ Photo instead.");
    }
  }
  function stopCam() {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null; $("#sc-stage").hidden = true;
  }
  $("#sc-live").onclick = startCam;
  $("#sc-stop").onclick = stopCam;
  $("#sc-snap").onclick = () => {
    const v = $("#sc-video");
    const c = document.createElement("canvas");
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d").drawImage(v, 0, 0);
    stopCam();
    loadImage(c);
  };
  $("#sc-file").onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image();
    img.onload = () => { loadImage(img); URL.revokeObjectURL(img.src); };
    img.src = URL.createObjectURL(f);
    e.target.value = "";
  };

  // ---------- Image analysis ----------
  const cv = $("#sc-canvas"), ctx = cv.getContext("2d", { willReadFrequently: true });
  let base = null, pixels = null, mode = "drag", marks = [], line = null;
  function loadImage(src) {
    const sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height;
    const k = Math.min(1, 1200 / Math.max(sw, sh));
    cv.width = Math.round(sw * k); cv.height = Math.round(sh * k);
    ctx.drawImage(src, 0, 0, cv.width, cv.height);
    base = ctx.getImageData(0, 0, cv.width, cv.height);
    pixels = base.data; marks = []; line = null;
    $("#sc-imgwrap").hidden = false;
    redraw();
  }
  function redraw() {
    if (!base) return;
    ctx.putImageData(base, 0, 0);
    const r = Math.max(6, cv.width / 90);
    ctx.lineWidth = Math.max(2, cv.width / 300);
    if (line) {
      ctx.strokeStyle = "#4fd1ff"; ctx.beginPath(); ctx.moveTo(line[0], line[1]); ctx.lineTo(line[2], line[3]); ctx.stroke();
    }
    ctx.font = `bold ${r * 1.6}px system-ui`;
    marks.forEach((m, i) => {
      ctx.fillStyle = C[m.n].sw; ctx.strokeStyle = "#fff";
      ctx.beginPath(); ctx.arc(m.x, m.y, r, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.strokeStyle = "#000"; ctx.strokeText(i + 1, m.x + r * 1.3, m.y - r); ctx.fillText(i + 1, m.x + r * 1.3, m.y - r);
    });
  }
  // Average colour of a small square, so one noisy pixel doesn't decide.
  function avg(x, y, rad) {
    x = Math.round(x); y = Math.round(y);
    let r = 0, g = 0, b = 0, n = 0;
    for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) {
      const xx = x + i, yy = y + j;
      if (xx < 0 || yy < 0 || xx >= cv.width || yy >= cv.height) continue;
      const o = (yy * cv.width + xx) * 4;
      r += pixels[o]; g += pixels[o + 1]; b += pixels[o + 2]; n++;
    }
    return n ? [r / n, g / n, b / n] : [0, 0, 0];
  }
  const median = (a) => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

  // Walk along the drawn line, find the body colour, then the runs that differ from it.
  function analyseLine(x0, y0, x1, y1) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 20) return;
    const N = Math.min(400, Math.max(60, Math.round(len / 2)));
    const rad = Math.max(2, Math.round(cv.width / 400));
    const samp = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, rgb = avg(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, rad);
      samp.push({ t, rgb, lab: Colour.lab(rgb) });
    }
    const body = [0, 1, 2].map((k) => median(samp.map((s) => s.lab[k])));
    const d = samp.map((s) => Colour.dist(s.lab, body));
    const T = Math.max(14, median(d) * 2.2);
    const runs = []; let cur = null, gap = 0;
    d.forEach((v, i) => {
      if (v > T) { if (!cur) cur = { a: i, b: i }; cur.b = i; gap = 0; }
      else if (cur) { if (++gap > 1) { runs.push(cur); cur = null; gap = 0; } }
    });
    if (cur) runs.push(cur);
    const minLen = Math.max(2, Math.round(N * 0.015));
    const found = runs.filter((r) => r.b - r.a + 1 >= minLen && r.a > 0 && r.b < N).map((r) => {
      const q = Math.floor((r.b - r.a) / 4);
      const mid = samp.slice(r.a + q, r.b - q + 1);
      const rgb = [0, 1, 2].map((k) => mid.reduce((s, m) => s + m.rgb[k], 0) / mid.length);
      const t = samp[Math.round((r.a + r.b) / 2)].t;
      return { n: Colour.nearest(rgb).name, x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, w: r.b - r.a };
    });
    marks = found.slice(0, 6);
    bands = marks.map((m) => m.n);
    redraw(); renderBands();
    if (!marks.length) EB.toast("No bands found. Try better light, or switch to Tap bands.");
    else {
      // Bands at the far end of the line that sit apart are the tolerance band: read from the other end.
      if (bands.length >= 4 && Colour.decode(bands.slice().reverse()) && !Colour.decode(bands)) { bands.reverse(); marks.reverse(); redraw(); renderBands(); }
      EB.toast(`Found ${marks.length} bands. Check each one against the photo.`);
    }
  }
  function pt(e) {
    const r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height];
  }
  let dragFrom = null;
  cv.addEventListener("pointerdown", (e) => {
    if (!base) return;
    const p = pt(e);
    if (mode === "tap") {
      const rgb = avg(p[0], p[1], Math.max(3, Math.round(cv.width / 250)));
      const n = Colour.nearest(rgb).name;
      marks.push({ n, x: p[0], y: p[1] });
      bands = marks.map((m) => m.n).slice(0, 6);
      redraw(); renderBands();
      return;
    }
    dragFrom = p; cv.setPointerCapture(e.pointerId); e.preventDefault();
  });
  cv.addEventListener("pointermove", (e) => {
    if (!dragFrom) return;
    const p = pt(e); line = [dragFrom[0], dragFrom[1], p[0], p[1]]; redraw();
  });
  cv.addEventListener("pointerup", (e) => {
    if (!dragFrom) return;
    const p = pt(e); line = [dragFrom[0], dragFrom[1], p[0], p[1]]; dragFrom = null;
    analyseLine(...line);
  });
  $$(".seg button", root).forEach((b) => b.onclick = () => {
    mode = b.dataset.m;
    $$(".seg button", root).forEach((x) => x.classList.toggle("on", x === b));
    marks = []; line = null; bands = []; redraw();
    $("#sc-modehint").textContent = mode === "drag"
      ? "Drag a line along the resistor body, from one end cap to the other. I'll find the bands."
      : "Tap the middle of each band in order, starting from the end where they're bunched together.";
  });

  // ---------- Codes ----------
  const TOL = { B: "±0.1 pF", C: "±0.25 pF", D: "±0.5 pF", F: "±1%", G: "±2%", J: "±5%", K: "±10%", M: "±20%", Z: "+80% / −20%" };
  function pF(v) {
    if (v >= 1e6) return `${+(v / 1e6).toPrecision(3)} µF`;
    if (v >= 1e3) return `${+(v / 1e3).toPrecision(3)} nF`;
    return `${+v.toPrecision(3)} pF`;
  }
  const EIA = { Z: 0.001, Y: 0.01, R: 0.01, X: 0.1, S: 0.1, A: 1, B: 10, H: 10, C: 100, D: 1e3, E: 1e4, F: 1e5 };
  const E96 = [100,102,105,107,110,113,115,118,121,124,127,130,133,137,140,143,147,150,154,158,162,165,169,174,178,182,187,191,196,200,205,210,215,221,226,232,237,243,249,255,261,267,274,280,287,294,301,309,316,324,332,340,348,357,365,374,383,392,402,412,422,432,442,453,464,475,487,499,511,523,536,549,562,576,590,604,619,634,649,665,681,698,715,732,750,768,787,806,825,845,866,887,909,931,953,976];
  let codeXP = new Set();
  function codeDone(k) { if (!codeXP.has(k)) { codeXP.add(k); EB.bump("codes"); EB.addXP(10, "Code decoded"); } }
  $("#cd-smd").oninput = (e) => {
    const s = e.target.value.trim().toUpperCase(), out = $("#cd-smd-out");
    let m, html = "";
    if ((m = s.match(/^(\d*)R(\d*)$/)) && s.length >= 2) {
      const v = parseFloat((m[1] || "0") + "." + (m[2] || "0"));
      html = `<div class="value">${Colour.fmt(v)}</div><p><b>R marks the decimal point.</b> So ${esc(s)} reads as ${m[1] || "0"}.${m[2] || "0"} Ω. Used for small values where there's no room for a multiplier.</p>`;
    } else if ((m = s.match(/^(\d{2})([ZYRXSABHCDEF])$/))) {
      const i = +m[1];
      if (i >= 1 && i <= 96) {
        const v = E96[i - 1] * EIA[m[2]];
        html = `<div class="value">${Colour.fmt(v)} <small>±1%</small></div><p><b>EIA-96 code</b> (for precise ±1% parts). The two digits <b>${m[1]}</b> are an index into the E96 list: entry ${i} is <b>${E96[i - 1]}</b>. The letter <b>${m[2]}</b> is the multiplier ×${EIA[m[2]]}. So ${E96[i - 1]} × ${EIA[m[2]]} = ${Colour.fmt(v)}.</p><p class="hint">You can't work this one out in your head; you look up the table. That's normal.</p>`;
      }
    } else if ((m = s.match(/^(\d{2,3})(\d)$/))) {
      const v = +m[1] * Math.pow(10, +m[2]);
      const kind = m[1].length === 2 ? "3-digit code (±5%)" : "4-digit code (±1%)";
      html = `<div class="value">${Colour.fmt(v)}</div><p><b>${kind}</b>. Same idea as the colour bands: the first ${m[1].length} digits <b>${m[1]}</b> are the value, the last digit <b>${m[2]}</b> is how many zeros to add. ${m[1]} + ${"0".repeat(+m[2]) || "no zeros"} = ${(+m[1] * Math.pow(10, +m[2])).toLocaleString()} Ω = ${Colour.fmt(v)}.</p>${+m[2] === 0 && m[1] === "00" ? "" : ""}${s === "000" || s === "0" ? "<p>000 is a zero-ohm link: just a wire in a resistor's body.</p>" : ""}`;
    } else if (s === "0" || s === "000") {
      html = `<div class="value">0 Ω</div><p>A zero-ohm link: a jumper in a resistor package, used to bridge tracks on a board.</p>`;
    }
    out.innerHTML = s ? html || `<p class="hint">Not a code I recognise yet. SMD codes are 3 digits, 4 digits, R notation or 2 digits + a letter.</p>` : "";
    if (html) codeDone("smd" + s);
  };
  $("#cd-cap").oninput = (e) => {
    const s = e.target.value.trim().toUpperCase(), out = $("#cd-cap-out");
    let m, html = "";
    if ((m = s.match(/^(\d{1,2})([BCDFGJKMZ])?$/))) {
      const v = +m[1];
      html = `<div class="value">${pF(v)}</div><p>One or two digits with no multiplier is the value in <b>picofarads</b> directly.</p>`;
    } else if ((m = s.match(/^(\d{2})(\d)([BCDFGJKMZ])?$/))) {
      const mul = m[2] === "8" ? 0.01 : m[2] === "9" ? 0.1 : Math.pow(10, +m[2]);
      const v = +m[1] * mul;
      html = `<div class="value">${pF(v)}${m[3] ? ` <small>${TOL[m[3]]}</small>` : ""}</div>
        <p><b>${m[1]}</b> is the value and <b>${m[2]}</b> is how many zeros to add, in <b>picofarads</b> (pF). ${m[1]} with ${m[2]} zeros = ${v.toLocaleString()} pF.</p>
        <p>Then convert: 1,000 pF = 1 nF, and 1,000 nF = 1 µF. So that's <b>${pF(v)}</b>.</p>
        ${m[3] ? `<p>The letter <b>${m[3]}</b> is the tolerance: ${TOL[m[3]]}.</p>` : ""}
        ${s.startsWith("104") ? `<p class="tip">💡 104 (100 nF) is the most common capacitor in electronics: the "decoupling" cap next to every chip's power pin, smoothing out tiny dips in the supply.</p>` : ""}`;
    }
    out.innerHTML = s ? html || `<p class="hint">Try 3 digits, optionally followed by a tolerance letter.</p>` : "";
    if (html) codeDone("cap" + s);
  };

  // ---------- Field guide ----------
  const FG = [
    ["resistor", "〰️", "Resistor", "A small tube with coloured rings and a wire at each end.", "Limits current. The rings give its value.", "Either way round.", "Set the meter to Ω and touch both legs. Take it out of the circuit first, or other parts change the reading.", "Too small a value next to an LED and the LED burns out."],
    ["led", "💡", "LED", "Clear or coloured dome, two legs, one longer. A flat edge on one side of the rim.", "Light-emitting diode: lights when current flows from + to −.", "Long leg = + (anode). Flat side and short leg = − (cathode).", "Meter on the diode setting: it glows faintly and reads about 1.8 to 3 V one way round only.", "Always needs a series resistor. On its own it draws too much current and dies."],
    ["ceramic", "🟡", "Ceramic capacitor", "Small flat disc or blob, often yellow or blue, with a number code like 104.", "Stores a tiny charge. Smooths power and filters noise.", "Either way round.", "Hard to test with a basic meter; many meters have a capacitance (F) setting.", "Mixing up pF, nF and µF. Use the Codes tab."],
    ["electrolytic", "🥫", "Electrolytic capacitor", "A little can with a stripe down one side and a voltage printed on it.", "Stores a big charge. Smooths power supplies and audio.", "Stripe (with − signs) = negative leg, which is also shorter.", "Capacitance setting on the meter, out of circuit, after discharging it.", "Wrong way round or over its voltage rating and it can pop. Respect the stripe."],
    ["diode", "➡️", "Diode", "Small black or glass cylinder with a band at one end.", "A one-way valve for current.", "The band is the cathode (−). Current flows towards the band.", "Diode setting: about 0.6 V one way, OL the other.", "Put in backwards, it blocks everything and the circuit seems dead."],
    ["transistor", "🔺", "Transistor (TO-92)", "Black half-cylinder, three legs, flat face with a part number like BC547.", "An electronic switch or amplifier: a small current controls a bigger one.", "Pin order depends on the part (EBC, CBE…). Check the datasheet with the flat face towards you.", "Diode setting between pairs of legs; use the Chip lookup tab for the pinout.", "Assuming every transistor has the same pin order. They don't."],
    ["ic", "🐛", "Integrated circuit (DIP)", "Black rectangle with rows of legs, a notch or dot at one end.", "A whole circuit in one package: timers, amplifiers, microcontrollers.", "Notch/dot = pin 1 end. Count anticlockwise from pin 1, viewed from the top.", "Can't test simply; check it gets power on the right pins.", "Putting it in backwards swaps power and ground. It gets hot fast. Check the notch."],
    ["pot", "🎛️", "Potentiometer", "A knob on a body with three legs.", "A variable resistor: turning the knob moves a wiper between the two ends.", "Outer legs = the two ends; middle = the wiper.", "Ω setting between the outer legs gives the total value; outer-to-middle changes as you turn.", "Wiring the middle leg to power directly and turning it to zero: a short."],
    ["button", "🔘", "Push button", "Square tactile switch with four legs.", "Connects two points while pressed.", "Pairs of legs are already joined inside; legs on the same long side are usually connected.", "Continuity (beep) setting: it should beep only while pressed across the right pair.", "Using two already-joined legs, so it seems always on."],
    ["crystal", "⏱️", "Crystal", "Silver oval can with two legs, marked with a frequency like 16.000.", "Gives a chip a very accurate clock tick.", "Either way round.", "Not testable with a meter; check the frequency marking.", "Missing its two small load capacitors (often 22 pF)."],
    ["inductor", "🌀", "Inductor", "A coil of wire, or a fat resistor-like part with colour bands, or a little black block.", "Resists changes in current. Used in power supplies and filters.", "Either way round.", "Ω setting reads very low (it's just wire). Colour-banded ones use the resistor code, in µH.", "Mistaking a banded inductor for a resistor: it reads near 0 Ω."],
    ["regulator", "🔌", "Voltage regulator", "Three-legged black block, often with a metal tab (TO-220), marked like 7805 or AMS1117.", "Turns a higher voltage into a steady lower one, e.g. 9 V into 5 V.", "Pin order varies (7805: in, ground, out). Check the datasheet.", "Power it and measure the output pin against ground.", "Expecting it to stay cool: it burns the spare volts as heat."]
  ];
  const seen = new Set(EB.stats().cards || []);
  $("#fg").innerHTML = FG.map(([id, icon, name, look, what, pol, test, oops]) => `
    <details class="card fg" data-id="${id}"><summary><span class="ic">${icon}</span> ${name}${seen.has(id) ? " ✔" : ""}</summary>
      <p><b>👀 How to spot it:</b> ${look}</p><p><b>⚙️ What it does:</b> ${what}</p>
      <p><b>➕➖ Which way round:</b> ${pol}</p><p><b>🧪 Test it:</b> ${test}</p><p class="warn"><b>Common mistake:</b> ${oops}</p></details>`).join("");
  $$("#fg details").forEach((d) => d.addEventListener("toggle", () => {
    if (!d.open || seen.has(d.dataset.id)) return;
    seen.add(d.dataset.id); EB.setStat("cards", [...seen]); EB.addXP(5, "Field guide card");
  }));

  // ---------- Chip lookup ----------
  const CHIPS = [
    [/^(NE|LM|NA|SE|TLC)?555/, "555 timer", "Makes pulses and blinks. The classic beginner chip.", "8 pins: 1 GND, 2 trigger, 3 output, 4 reset, 5 control, 6 threshold, 7 discharge, 8 VCC.", "Step 1: 555 timer & transistor switching."],
    [/^(LM|NE|TL)?358/, "LM358 dual op-amp", "Two amplifiers in one chip, for sensors and audio.", "8 pins: outputs on 1 and 7, power on 8, ground on 4.", "Degree path: analogue electronics."],
    [/^LM386/, "LM386 audio amplifier", "Drives a small speaker from a weak audio signal.", "8 pins: inputs 2 and 3, output 5, power 6, ground 4.", "Sound for props."],
    [/^(LM|L|MC|UA)?78(05|09|12|33)/, "78xx linear regulator", "Fixed voltage regulator. The last two digits are the output voltage.", "TO-220: input, ground, output (tab = ground).", "Step 1: Power, regulators & batteries."],
    [/^(AMS|LM)?1117/, "AMS1117 LDO regulator", "Low-dropout regulator, often 3.3 V for ESP32 boards.", "SOT-223: ground/adjust, output, input (tab = output).", "Microcontroller boards."],
    [/^LM317/, "LM317 adjustable regulator", "Set any output voltage with two resistors.", "Adjust, output, input.", "Bench power supply builds."],
    [/^ATMEGA328/, "ATmega328P microcontroller", "The brain of the Arduino Uno.", "28-pin DIP; pin 1 is reset. Needs 16 MHz crystal for Arduino timing.", "Step 2: Arduino and later your own boards."],
    [/^ATTINY85/, "ATtiny85 microcontroller", "Tiny 8-pin Arduino-compatible chip for small wearables.", "Pin 8 VCC, pin 4 GND, five I/O pins.", "Wearables."],
    [/^(SN)?74(HC|HCT|LS)?595/, "74HC595 shift register", "Turns 3 pins into 8 outputs: drive many LEDs.", "16 pins: outputs QA–QH, data 14, clock 11, latch 12.", "LED projects."],
    [/^(SN)?74(HC|HCT|LS)?14/, "74HC14 Schmitt inverter", "Six inverters that clean up noisy signals (button debounce).", "14 pins, VCC 14, GND 7.", "Logic."],
    [/^(CD|HEF)?4017/, "CD4017 decade counter", "Counts pulses and lights 10 outputs in turn: chasers.", "16 pins, clock 14, reset 15.", "LED chasers with a 555."],
    [/^L293/, "L293D motor driver", "Drives two small DC motors forwards and backwards.", "16 pins, two H-bridges; pin 8 motor power, pin 16 logic power.", "Robots and moving props."],
    [/^ULN2003/, "ULN2003 Darlington array", "Seven strong switches, often for stepper motors and relays.", "16 pins, inputs 1–7, outputs 10–16, GND 8.", "Motors and relays."],
    [/^(BC)?54[789]/, "BC547/548/549 NPN transistor", "General small switch for LEDs, buzzers and relays (with a diode).", "TO-92, flat face towards you: C, B, E (left to right).", "Step 1: transistor switching."],
    [/^(BC)?55[789]/, "BC557/558 PNP transistor", "The PNP partner of the BC547: switches on the high side.", "TO-92, flat face towards you: C, B, E.", "Step 1."],
    [/^(2N|PN)2222/, "2N2222 NPN transistor", "General-purpose switch, a bit stronger than a BC547.", "PN2222 (TO-92) flat face towards you: E, B, C. Check, it varies by maker.", "Step 1."],
    [/^2N390[46]/, "2N3904 / 2N3906 transistor", "NPN (3904) and PNP (3906) small-signal pair.", "TO-92 flat face towards you: E, B, C.", "Step 1."],
    [/^TIP12[0-2]/, "TIP120 Darlington transistor", "Switches bigger loads: LED strips, motors.", "TO-220: B, C, E.", "Armour and props."],
    [/^IRL?Z?44|^IRF520|^IRLB?8721/, "Power MOSFET", "Switches big currents with almost no heat. Logic-level (IRL…) ones work from 3.3 V or 5 V.", "TO-220: gate, drain, source.", "LED strips and motors."],
    [/^1N400[1-7]/, "1N4001–4007 rectifier diode", "Blocks reverse current; protects circuits and catches motor spikes.", "Band = cathode.", "Everywhere."],
    [/^1N4148/, "1N4148 signal diode", "Small, fast diode for logic and protection.", "Band = cathode.", "Everywhere."],
    [/^1N58(1[7-9])/, "1N5817–5819 Schottky diode", "Low voltage drop diode for battery circuits.", "Band = cathode.", "Wearables."],
    [/^TP4056/, "TP4056 Li-ion charger", "Charges a single lithium cell from USB.", "Usually on a module: B+ and B− to the cell, OUT to your circuit.", "Wearables."],
    [/^ESP32/, "ESP32 module", "Wi-Fi + Bluetooth microcontroller, the heart of most of your builds.", "Check your board's pinout diagram; avoid strapping pins for buttons.", "Step 2 onwards."],
    [/^CH340|^CP210/, "USB-to-serial chip", "Lets your computer talk to a microcontroller over USB.", "On the board; you may need a driver on Windows.", "Microcontrollers."]
  ];
  $("#ch-in").oninput = (e) => {
    const s = e.target.value.trim().toUpperCase().replace(/\s+/g, "");
    const hit = s.length >= 3 && CHIPS.find(([re]) => re.test(s));
    $("#ch-out").innerHTML = !s ? "" : hit
      ? `<div class="value small">${hit[1]}</div><p><b>What it does:</b> ${hit[2]}</p><p><b>Pins:</b> ${hit[3]}</p><p><b>Where you'll use it:</b> ${hit[4]}</p><p class="hint">Always confirm with the datasheet: search "${esc(s)} datasheet".</p>`
      : `<p class="hint">Not in my list yet. Search "${esc(s)} datasheet", or use AI identify with a photo.</p>`;
    if (hit && !codeXP.has("chip" + hit[1])) { codeXP.add("chip" + hit[1]); EB.addXP(5, "Chip identified"); }
  };

  // ---------- AI identify ----------
  // Two modes: a proxy server holds the key (for public releases), or the learner pastes their own.
  const PROXY = EB.CONFIG.AI_PROXY_URL;
  const keyIn = $("#ai-key");
  if (PROXY) $("#ai-keybox").hidden = true;
  keyIn.value = EB.get("key", "");
  keyIn.onchange = () => { const k = keyIn.value.trim(); if (k && !/^sk-ant-[\w-]{20,}$/.test(k)) { EB.toast("That doesn't look like an Anthropic API key."); return; } EB.set("key", k); check(); };
  $("#ai-forget").onclick = () => { localStorage.removeItem("ebench.key"); keyIn.value = ""; check(); EB.toast("API key removed from this device."); };
  let photo = null;
  function check() { $("#ai-go").disabled = !(photo && (PROXY || keyIn.value.trim())); }
  $("#ai-file").onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1024 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      const url = c.toDataURL("image/jpeg", 0.85);
      photo = url.split(",")[1];
      $("#ai-prev").src = url; $("#ai-prev").hidden = false;
      URL.revokeObjectURL(img.src); check();
    };
    img.src = URL.createObjectURL(f);
  };
  const md = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/^#+\s*(.+)$/gm, "<h4>$1</h4>").replace(/^[-*] (.+)$/gm, "<li>$1</li>").replace(/\n{2,}/g, "<br><br>").replace(/\n/g, "<br>");
  const SYSTEM = `You are a friendly electronics tutor inside a learning app for a UK hobbyist who is learning electronics from scratch towards designing their own PCBs and wearables.
The user sends a photo of a component, module or board. Identify it, then teach:
1. What it is (name and likely part number). If there are several parts, focus on the most prominent one.
2. How you identified it: point out the clues in the photo (shape, markings, colour bands, pin count, logos). If it is a resistor, decode each colour band step by step.
3. What it does and a typical beginner use.
4. Which way round it goes, and how to test it with a multimeter.
5. One short question for the learner to check they understood.
If you are not sure, say so, give your best guesses, and explain how to confirm. Use UK English. Keep it under 250 words. Use short headings and bullet points.`;
  $("#ai-go").onclick = async () => {
    const out = $("#ai-out"), go = $("#ai-go");
    go.disabled = true; out.innerHTML = `<p class="hint">Looking closely…</p>`;
    try {
      const question = $("#ai-q").value.trim().slice(0, 300) || "What is this part? Teach me how to recognise it.";
      let text;
      if (PROXY) {
        // The proxy keeps the key on the server, rate-limits, and applies the same tutor prompt.
        const r = await fetch(PROXY, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ image: photo, question }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || "AI service error " + r.status);
        text = String(j.text || "");
      } else {
      // The SDK is bundled with the app (vendor/), so no code is ever loaded from the internet.
      const { default: Anthropic } = await import("../vendor/anthropic-sdk.mjs");
      const client = new Anthropic({ apiKey: keyIn.value.trim(), dangerouslyAllowBrowser: true });
      const msg = await client.beta.messages.create({
        model: "claude-opus-5-5",
        max_tokens: 4000,
        output_config: { effort: "low" },
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        system: SYSTEM,
        messages: [{ role: "user", content: [
          { type: "image", source: { type: "base64", media_type: "image/jpeg", data: photo } },
          { type: "text", text: question }
        ] }]
      });
      if (msg.stop_reason === "refusal") { out.innerHTML = `<p class="warn">The AI declined to answer that one. Try a clearer photo of just the part.</p>`; return; }
      text = msg.content.filter((b) => b.type === "text").map((b) => b.text).join("\n");
      }
      out.innerHTML = `<div class="ai">${md(text)}</div>`;
      EB.bump("ai"); EB.addXP(10, "AI second opinion");
    } catch (e) {
      const m = String(e && e.message || e);
      out.innerHTML = `<p class="warn">${/401|auth/i.test(m) ? "That API key didn't work. Check it at console.anthropic.com." : /429|rate/i.test(m) ? "Too many requests. Wait a minute and try again." : /fetch|network|import/i.test(m) ? "Couldn't reach the AI. AI identify needs an internet connection." : "Something went wrong: " + esc(m)}</p>`;
    } finally { go.disabled = false; check(); }
  };

  // ---------- Glasses brief ----------
  $("#gl").innerHTML = `
    <div class="card"><h3>🕶️ Build it into glasses</h3>
    <p>The scanner in this app is the prototype. The same idea fits on a pair of glasses: look at a resistor, press a button on the arm, and the value appears in the corner of your eye. You already own the main part: the <b>Seeed XIAO ESP32-S3 Sense</b>, which has a camera.</p>
    <h4>How it works</h4>
    <ol class="steps">
      <li><b>See:</b> the XIAO's camera grabs a small frame (320×240) when you press the button.</li>
      <li><b>Look along a line:</b> just like <i>Drag across</i> here, the code walks along the middle row of pixels. You line the resistor up with a crosshair (a dot of paint on the lens works).</li>
      <li><b>Find the bands:</b> work out the body colour (the most common colour on the line), then find runs of pixels that are different. Each run is a band.</li>
      <li><b>Name the colours:</b> compare each band's average colour with a table, as this app does.</li>
      <li><b>Show it:</b> write "1k ±5%" and the band names on a tiny 0.42" or 0.49" OLED on the arm, reflected into view with a small angled piece of acrylic.</li>
      <li><b>Teach mode:</b> a long press shows each band's meaning one at a time: "Brown = 1, first digit".</li>
      <li><b>Hard parts:</b> a double press sends the photo to Claude, like the smart visor, and scrolls the answer.</li>
    </ol>
    <h4>Parts</h4>
    <ul><li>Seeed XIAO ESP32-S3 Sense (you have it)</li><li>0.42" or 0.49" I²C OLED (SSD1306, about £4)</li><li>Tactile button, small LiPo (150 mAh) and the XIAO's built-in charger</li><li>A white LED next to the camera for even light</li><li>Safety-glasses frame or 3D-printed clip-on arm</li></ul>
    <h4>Try it online first</h4>
    <p>Wokwi can't simulate a camera, so prototype in two halves: the band-finding code runs on your computer or in this app (it's the same maths), and the OLED + button part runs in Wokwi with a fake array of colours.</p>
    <details><summary>Starter code (you fill in the TODOs)</summary>
<pre><code>// Scanner glasses: find resistor bands on the middle row of a camera frame.
#include "esp_camera.h"
struct Band { const char* name; uint8_t r, g, b; };
const Band TABLE[] = { {"black",35,33,32}, {"brown",112,62,38}, {"red",190,45,40},
  {"orange",228,118,45}, {"yellow",225,200,55}, {"green",50,135,70},
  {"blue",45,85,175}, {"violet",120,65,150}, {"grey",130,130,128},
  {"white",225,225,220}, {"gold",175,145,75}, {"silver",175,175,178} };

const char* nearestColour(uint8_t r, uint8_t g, uint8_t b) {
  // TODO: loop over TABLE, work out the distance to each colour
  // (dr*dr + dg*dg + db*db is fine to start), return the closest name.
  // Why: this is exactly what the app's "nearest" function does.
}

void scanRow(camera_fb_t* fb) {
  int y = fb-&gt;height / 2;
  // TODO 1: read each pixel on row y. The frame is RGB565: two bytes per pixel.
  //         Look up how to unpack RGB565 into 8-bit r, g, b.
  // TODO 2: find the body colour (hint: the median of each channel).
  // TODO 3: mark pixels that are far from the body colour, group them into runs.
  // TODO 4: for each run, average its colour and call nearestColour().
  // TODO 5: turn the band names into a value (copy the maths from the app's lesson).
}</code></pre></details>
    <h4>What else you could do</h4>
    <ul><li>Read capacitor codes with on-device text recognition (stretch goal: TinyML).</li><li>Speak the value through a tiny speaker for hands-free soldering.</li><li>Log every resistor you scan into your parts inventory.</li><li>Phone version now: mount your phone in a head strap and use <b>Live camera</b> in this app.</li></ul>
    <p class="hint">Once you've built the Step 1 projects and the smart visor, this is a great showcase build.</p></div>`;
});
