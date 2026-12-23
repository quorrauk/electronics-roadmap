// The workshop: practice tools beside the guide. Component encyclopedia, datasheet trainer,
// symbol-to-breadboard, soldering simulator, design briefs, challenges, the AI tutor,
// the skill map and your portfolio (with certificates).
(function () {
  const { $, $$, esc } = EB;
  const today = () => new Date().toISOString().slice(0, 10);
  const mark = (store, id, xp, why) => { const d = EB.get(store, {}); if (d[id]) return false; d[id] = today(); EB.set(store, d); if (xp) EB.addXP(xp, why); return true; };

  // ---------- Hub ----------
  const TOOLS = [
    ["#encyclopedia", "📚", "Component encyclopedia", "Every part: symbol, pins, uses and the classic mistake"],
    ["#symbols", "🔀", "Symbol to breadboard", "Turn a circuit drawing into real wiring, and spot wiring mistakes"],
    ["#datasheet", "📄", "Datasheet trainer", "Find the numbers that matter in a real-style datasheet"],
    ["#solder", "🔥", "Soldering simulator", "Practise the timing, then spot good and bad joints"],
    ["#challenges", "⚡", "Challenge mode", "Familiar circuits with a twist"],
    ["#wiring", "🔌", "Wokwi wiring checker", "Paste your diagram.json and get hints on wiring mistakes"],
    ["#hunt", "🏠", "Find it at home", "Spot what you're learning in real things"],
    ["#recap", "📅", "Your week", "What you did in the last 7 days"],
    ["#briefs", "📝", "Design briefs", "A goal and some parts. No instructions. Your design."],
    ["#tutor", "🧑‍🏫", "Ask the bench", "An AI tutor that gives hints, never the answer"],
    ["#map", "🗺️", "Skill map", "Everything you've mastered and what's next"],
    ["#portfolio", "🎓", "Portfolio", "Your certificates, builds and designs"]
  ];
  EB.screen("workshop", function (root) {
    EB.onShow("workshop", () => {
      root.innerHTML = `<h1>🧰 Workshop</h1><p class="lead">Practice tools that sit beside the guide. Use them whenever you like.</p>
        <div class="tiles">${TOOLS.map(([h, i, t, d]) => `<a class="tile" href="${h}"><span>${i}</span><b>${esc(t)}</b><small>${esc(d)}</small></a>`).join("")}</div>`;
    });
  });

  // ---------- Schematic symbols (SVG, 120 × 60) ----------
  const L = (d) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const SYM = {
    resistor: L("M5 30H30M90 30H115") + `<rect x="30" y="20" width="60" height="20" fill="none" stroke="currentColor" stroke-width="2.5"/>`,
    led: L("M5 30H45M75 30H115M45 15V45L75 30Z M75 15V45 M80 12l10-10m-4 0h4v4 M92 20l10-10m-4 0h4v4"),
    diode: L("M5 30H45M75 30H115M45 15V45L75 30Z M75 15V45"),
    capacitor: L("M5 30H55M65 30H115M55 12V48M65 12V48"),
    electrolytic: L("M5 30H55M68 30H115M55 12V48") + `<path d="M70 12Q62 30 70 48" fill="none" stroke="currentColor" stroke-width="2.5"/>` + `<text x="40" y="14" font-size="12" fill="currentColor">+</text>`,
    battery: L("M5 30H50M70 30H115M50 10V50M58 20V40M70 10V50M62 20V40").replace("M62 20V40", "") + L("M78 20V40"),
    button: L("M5 40H40M80 40H115M40 40h2M78 40h2M45 28H75M60 28V14M52 14H68") + `<circle cx="42" cy="40" r="3" fill="currentColor"/><circle cx="78" cy="40" r="3" fill="currentColor"/>`,
    switch: L("M5 40H40M80 40H115M42 40L76 24") + `<circle cx="42" cy="40" r="3" fill="currentColor"/><circle cx="78" cy="40" r="3" fill="currentColor"/>`,
    pot: L("M5 30H30M90 30H115M60 5V16M55 11l5 6 5-6") + `<rect x="30" y="20" width="60" height="20" fill="none" stroke="currentColor" stroke-width="2.5"/>`,
    npn: `<circle cx="70" cy="30" r="22" fill="none" stroke="currentColor" stroke-width="2"/>` + L("M5 30H58M58 16V44M58 22L82 8M58 38L82 52M76 44l6 8-10 0"),
    mosfet: L("M5 44H50M50 14V44M58 12V20M58 26V34M58 40V48M58 16H85V5M58 44H85V55M58 30H85V44M66 26l-6 4 6 4"),
    lamp: `<circle cx="60" cy="30" r="18" fill="none" stroke="currentColor" stroke-width="2.5"/>` + L("M5 30H42M78 30H115M47 17L73 43M73 17L47 43"),
    buzzer: L("M5 40H45M75 40H115M45 40V20H75V40") + `<path d="M50 20Q60 5 70 20" fill="none" stroke="currentColor" stroke-width="2.5"/>`,
    motor: `<circle cx="60" cy="30" r="18" fill="none" stroke="currentColor" stroke-width="2.5"/><text x="53" y="36" font-size="16" fill="currentColor">M</text>` + L("M5 30H42M78 30H115"),
    relay: `<rect x="20" y="22" width="30" height="16" fill="none" stroke="currentColor" stroke-width="2.5"/>` + L("M5 30H20M50 30H60M70 44L100 30M68 44H62M100 44H115M35 22V10M35 38V50"),
    regulator: `<rect x="40" y="12" width="40" height="30" fill="none" stroke="currentColor" stroke-width="2.5"/><text x="46" y="32" font-size="11" fill="currentColor">REG</text>` + L("M5 27H40M80 27H115M60 42V58"),
    ldr: L("M5 30H30M90 30H115M15 5l12 10m-4 0h4v-4 M30 2l12 10m-4 0h4v-4") + `<rect x="30" y="20" width="60" height="20" fill="none" stroke="currentColor" stroke-width="2.5"/>`,
    thermistor: L("M5 30H30M90 30H115M28 48L92 12h8") + `<rect x="30" y="20" width="60" height="20" fill="none" stroke="currentColor" stroke-width="2.5"/>`,
    chip: `<rect x="35" y="5" width="50" height="50" rx="3" fill="none" stroke="currentColor" stroke-width="2.5"/>` + L("M20 15H35M20 25H35M20 35H35M20 45H35M85 15H100M85 25H100M85 35H100M85 45H100"),
    fuse: L("M5 30H30M90 30H115M30 30H90") + `<rect x="30" y="20" width="60" height="20" fill="none" stroke="currentColor" stroke-width="2.5"/>`,
    ground: L("M60 5V25M40 25H80M47 33H73M54 41H66")
  };
  const sym = (k, cls) => `<svg viewBox="0 0 120 60" class="sym ${cls || ""}" aria-hidden="true">${SYM[k] || ""}</svg>`;
  EB.sym = sym;

  // ---------- Component encyclopedia ----------
  const PARTS = [
    { id: "resistor", name: "Resistor", sym: "resistor", tier: "basics", pins: "Two legs, either way round.", what: "Limits current and sets voltages. Value in ohms from its colour bands.", uses: "LED current limiting, voltage dividers, pull-ups.", mistake: "Using one with too low a power rating: it overheats (P = I²R).", lesson: "b-ohm" },
    { id: "led", name: "LED", sym: "led", tier: "zero", pins: "Anode (+, long leg) and cathode (−, short leg, flat edge).", what: "A light that only conducts one way and needs about 2–3 V.", uses: "Indicators, lighting, displays.", mistake: "No resistor: it burns out instantly.", lesson: "b-led" },
    { id: "capacitor", name: "Ceramic capacitor", sym: "capacitor", tier: "parts", pins: "Two legs, either way round. Code like 104 = 100 nF.", what: "Stores a little charge; passes quick changes, blocks steady DC.", uses: "Decoupling next to chips (100 nF), filters, timing.", mistake: "Reading 104 as 104 pF. It's 10 + 4 zeros = 100,000 pF = 100 nF.", lesson: "c-cap" },
    { id: "electrolytic", name: "Electrolytic capacitor", sym: "electrolytic", tier: "parts", pins: "− leg marked with a stripe; the long leg is +.", what: "A large capacitance in a small can, for smoothing power.", uses: "Power supply smoothing, motor and LED strip supplies.", mistake: "Fitting it backwards or below the supply voltage: it can burst.", lesson: "c-cap" },
    { id: "diode", name: "Diode", sym: "diode", tier: "parts", pins: "Stripe = cathode (−).", what: "A one-way valve for current. Drops about 0.7 V.", uses: "Reverse-polarity protection, rectifiers, flyback diodes.", mistake: "Putting a flyback diode the wrong way: it shorts the supply.", lesson: "c-diode" },
    { id: "battery", name: "Battery", sym: "battery", tier: "zero", pins: "+ and −. The long plate in the symbol is +.", what: "Stores energy and provides a voltage.", uses: "Powering anything portable.", mistake: "Shorting it with a wire. It gets hot fast, and LiPos can catch fire.", lesson: "b-battery" },
    { id: "button", name: "Push button", sym: "button", tier: "basics", pins: "Four legs in two joined pairs. Use opposite corners.", what: "Connects while pressed.", uses: "Inputs to a microcontroller.", mistake: "Using two legs that are always joined, so it reads pressed all the time.", lesson: "m-pull" },
    { id: "switch", name: "Slide or toggle switch", sym: "switch", tier: "zero", pins: "Common middle pin and two outer pins.", what: "Stays on or off.", uses: "Power switches, mode selection.", mistake: "Wiring the two outer pins, which are never connected to each other.", lesson: "z-circuits" },
    { id: "pot", name: "Potentiometer", sym: "pot", tier: "basics", pins: "Outer pins to + and GND, middle pin (wiper) is the output.", what: "A knob that's an adjustable voltage divider.", uses: "Volume, brightness, analogue input practice.", mistake: "Using an outer pin as the output: it never changes.", lesson: "b-divider" },
    { id: "npn", name: "NPN transistor", sym: "npn", tier: "parts", pins: "Emitter, base, collector (check the datasheet: the order varies).", what: "A small base current switches a bigger collector current.", uses: "Switching LEDs, buzzers and small relays from a pin.", mistake: "No base resistor: the pin and transistor are overloaded.", lesson: "c-bjt" },
    { id: "mosfet", name: "N-channel MOSFET", sym: "mosfet", tier: "parts", pins: "Gate, drain, source.", what: "A voltage-controlled switch that handles big currents.", uses: "Motors, LED strips, heaters.", mistake: "Using a non-logic-level MOSFET with 3.3 V: it only half turns on and gets hot.", lesson: "c-mosfet" },
    { id: "regulator", name: "Voltage regulator", sym: "regulator", tier: "parts", pins: "In, GND, Out (order varies by part).", what: "Turns a higher voltage into a steady lower one.", uses: "5 V or 3.3 V supplies from batteries.", mistake: "Forgetting the capacitors on input and output, or the heat it makes.", lesson: "c-zener" },
    { id: "ldr", name: "Light sensor (LDR)", sym: "ldr", tier: "basics", pins: "Two legs, either way round.", what: "Resistance falls as light rises.", uses: "Night lights, with a resistor as a divider.", mistake: "Connecting it straight to a pin without the second resistor.", lesson: "b-divider" },
    { id: "thermistor", name: "Thermistor", sym: "thermistor", tier: "basics", pins: "Two legs, either way round.", what: "Resistance changes with temperature.", uses: "Thermometers, overheating protection.", mistake: "Expecting a straight line: you need its curve (B value).", lesson: "b-divider" },
    { id: "lamp", name: "Filament lamp", sym: "lamp", tier: "zero", pins: "Two legs, either way round.", what: "A thin wire that glows when hot.", uses: "Old torches and indicators; good for learning about power.", mistake: "Running it far above its rated voltage: the filament snaps.", lesson: "b-power" },
    { id: "buzzer", name: "Buzzer", sym: "buzzer", tier: "basics", pins: "+ (long leg) and −.", what: "Active buzzers beep on DC; passive ones need a tone signal.", uses: "Alarms, beeps, simple tunes.", mistake: "Expecting a passive buzzer to beep on plain DC.", lesson: "m-pwm" },
    { id: "motor", name: "DC motor", sym: "motor", tier: "parts", pins: "Two terminals; swap them to reverse.", what: "Spins when powered. Draws a big surge when starting.", uses: "Wheels, fans, toys.", mistake: "Driving it from a GPIO pin, or forgetting the flyback diode.", lesson: "c-ind" },
    { id: "relay", name: "Relay", sym: "relay", tier: "parts", pins: "Coil (2 pins) plus COM, NO and NC contacts.", what: "An electromagnet that flips a separate switch.", uses: "Switching a separate circuit from a low-power one.", mistake: "Driving the coil straight from a pin with no transistor and diode.", lesson: "c-ind" },
    { id: "fuse", name: "Fuse", sym: "fuse", tier: "basics", pins: "Either way round.", what: "A deliberate weak link that melts above its current rating.", uses: "Protecting batteries and wiring from shorts.", mistake: "Fitting a bigger fuse because the small one keeps blowing.", lesson: "z-safety" },
    { id: "ic", name: "Chip (IC)", sym: "chip", tier: "mcu", pins: "A notch or dot marks pin 1; count anticlockwise from it.", what: "A whole circuit in one package: timers, amplifiers, microcontrollers.", uses: "555 timers, op-amps, sensors, MCUs.", mistake: "Inserting it the wrong way round, or forgetting its 100 nF decoupling capacitor.", lesson: "p-datasheet" },
    { id: "ground", name: "Ground symbol", sym: "ground", tier: "zero", pins: "Every ground symbol is connected together.", what: "The 0 V reference of the circuit.", uses: "Every circuit.", mistake: "Two boards or supplies without a shared ground: signals make no sense.", lesson: "z-circuits" }
  ];
  EB.ENCYCLOPEDIA = PARTS;
  EB.screen("encyclopedia", function (root) {
    EB.onShow("encyclopedia", () => {
      const max = EB.guideTierIndex ? EB.guideTierIndex() : 1, order = EB.COURSE.map((t) => t.id);
      root.innerHTML = `<h1>📚 Component encyclopedia</h1><p class="lead">Each part with its circuit symbol, its pins, what it's for and the classic beginner mistake.</p>
        <input id="en-q" type="search" placeholder="Search parts…" autocomplete="off">
        <div class="encyc">${PARTS.map((p) => `<details class="card part" data-n="${esc(p.name.toLowerCase())}"><summary>${sym(p.sym)} <b>${esc(p.name)}</b>${order.indexOf(p.tier) > max ? ` <small>coming up later</small>` : ""}</summary>
          <p><b>Pins:</b> ${esc(p.pins)}</p><p><b>What it does:</b> ${esc(p.what)}</p><p><b>Used for:</b> ${esc(p.uses)}</p><p class="warn">⚠ Classic mistake: ${esc(p.mistake)}</p>
          <div class="row"><a class="btn small ghost" href="#learn/${p.lesson}">📖 Lesson</a><a class="btn small ghost" href="#scanner">🔍 Scanner</a></div></details>`).join("")}</div>`;
      $("#en-q").oninput = (e) => { const q = e.target.value.toLowerCase(); $$(".part", root).forEach((d) => { d.hidden = q && !d.dataset.n.includes(q); }); };
      $$(".part", root).forEach((d) => d.addEventListener("toggle", () => { if (d.open) { EB.gloss(d); const s = new Set(EB.get("encyc", [])); s.add(d.dataset.n); EB.set("encyc", [...s]); } }));
    });
  });

  // ---------- Datasheet trainer ----------
  // Example datasheets with typical values, laid out like real ones.
  const SHEETS = [
    { id: "led", title: "Example datasheet: 5 mm red LED", tier: "basics",
      table: [["Parameter", "Symbol", "Min", "Typ", "Max", "Unit"], ["Forward voltage (at 20 mA)", "VF", "1.8", "2.0", "2.4", "V"], ["Continuous forward current", "IF", "", "", "25", "mA"], ["Peak forward current (1/10 duty, 0.1 ms)", "IFP", "", "", "100", "mA"], ["Reverse voltage", "VR", "", "", "5", "V"], ["Luminous intensity (at 20 mA)", "IV", "150", "250", "", "mcd"], ["Viewing angle", "2θ½", "", "30", "", "°"], ["Operating temperature", "Topr", "−40", "", "85", "°C"]],
      qs: [["What's the most current you can run it at all the time?", "25", "mA", "Continuous forward current, IF max: 25 mA. The 100 mA peak is only for tiny pulses."],
        ["What forward voltage should you use to work out its resistor?", "2.0", "V", "Use the typical VF: 2.0 V."],
        ["How many volts can it take the wrong way round?", "5", "V", "Reverse voltage VR max: 5 V."],
        ["Using the typical values, what resistor gives 20 mA from 5 V?", "150", "Ω", "(5 − 2.0) ÷ 0.020 = 150 Ω."]] },
    { id: "reg", title: "Example datasheet: 5 V linear regulator (TO-220)", tier: "parts",
      table: [["Parameter", "Symbol", "Min", "Typ", "Max", "Unit"], ["Output voltage", "VOUT", "4.8", "5.0", "5.2", "V"], ["Input voltage", "VIN", "7", "", "35", "V"], ["Dropout voltage (at 1 A)", "VDO", "", "2.0", "", "V"], ["Output current", "IOUT", "", "", "1.5", "A"], ["Quiescent current", "IQ", "", "5", "8", "mA"], ["Thermal resistance, junction to air", "θJA", "", "50", "", "°C/W"], ["Max junction temperature", "TJ", "", "", "125", "°C"]],
      qs: [["What's the lowest input voltage it works from?", "7", "V", "VIN min: 7 V, because it needs about 2 V of dropout on top of 5 V."],
        ["From 12 V at 0.5 A, how much heat does it make?", "3.5", "W", "(12 − 5) × 0.5 = 3.5 W."],
        ["Without a heatsink, how much hotter than the air does it get at 3.5 W?", "175", "°C", "3.5 W × 50 °C/W = 175 °C. Way over 125 °C: it needs a heatsink or a buck converter."],
        ["How much current does it use itself, typically?", "5", "mA", "Quiescent current IQ: 5 mA."]] },
    { id: "npn", title: "Example datasheet: small NPN transistor (TO-92)", tier: "parts",
      table: [["Parameter", "Symbol", "Min", "Typ", "Max", "Unit"], ["Collector–emitter voltage", "VCEO", "", "", "40", "V"], ["Collector current", "IC", "", "", "600", "mA"], ["DC current gain (IC = 150 mA)", "hFE", "100", "", "300", ""], ["Base–emitter on voltage", "VBE(on)", "", "0.7", "", "V"], ["Collector–emitter saturation (IC = 150 mA, IB = 15 mA)", "VCE(sat)", "", "0.3", "", "V"], ["Power dissipation", "PD", "", "", "625", "mW"]],
      qs: [["What's the biggest current it can switch?", "600", "mA", "IC max: 600 mA."],
        ["Using the minimum gain, what base current do you need for 150 mA?", "1.5", "mA", "150 ÷ 100 = 1.5 mA. Then give it 5–10× more so it's fully on."],
        ["From a 5 V pin, what base resistor gives about 15 mA of base current?", "287", "Ω", "(5 − 0.7) ÷ 0.015 ≈ 287 Ω, so use 270 Ω."],
        ["Fully on at 150 mA, how much power does it waste?", "45", "mW", "0.3 V × 0.15 A = 0.045 W = 45 mW. Well under 625 mW."]] }
  ];
  EB.screen("datasheet", function (root) {
    let cur = 0;
    function render() {
      const s = SHEETS[cur], done = EB.get("sheets", {});
      root.innerHTML = `<h1>📄 Datasheet trainer</h1><p class="lead">Datasheets look scary, but you only need a few numbers. Find them in the table to answer each question. (Example datasheets with typical values.)</p>
        <div class="row seg">${SHEETS.map((x, i) => `<button data-i="${i}"${i === cur ? ' class="on"' : ""}>${done[x.id] ? "✅ " : ""}${esc(x.title.replace("Example datasheet: ", ""))}</button>`).join("")}</div>
        <div class="card sheet"><h3>${esc(s.title)}</h3><p class="hint">Absolute maximum ratings: going past a Max value can damage the part. Typical values are what you design with.</p>
        <div class="tablewrap"><table>${s.table.map((r, i) => `<tr>${r.map((c) => i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`).join("")}</tr>`).join("")}</table></div></div>
        ${s.qs.map(([q, a, u], i) => `<div class="card dsq" data-i="${i}"><p>${esc(q)}</p><div class="row ans"><input inputmode="decimal" placeholder="Your answer"><span class="unit">${esc(u)}</span><button class="btn small">Check</button></div><div class="out"></div></div>`).join("")}`;
      $$(".seg button", root).forEach((b) => b.onclick = () => { cur = +b.dataset.i; render(); });
      let right = 0;
      $$(".dsq", root).forEach((box) => {
        const [, a, , why] = s.qs[+box.dataset.i];
        const inp = box.querySelector("input");
        const go = () => {
          const v = EB.M.answer(inp.value, true), ok = Math.abs(v - +a) <= Math.max(0.05, Math.abs(+a) * 0.05);
          box.querySelector(".out").innerHTML = `<p class="${ok ? "ok" : "warn"}">${ok ? "✔ Right." : `✘ It's ${a}.`} ${esc(why)}</p>`;
          if (ok && !box.dataset.ok) { box.dataset.ok = 1; right++; EB.addXP(5, null, true); EB.renderBar(); }
          if (right === s.qs.length && mark("sheets", s.id, 30, "Datasheet mastered")) EB.toast("📄 Datasheet mastered", "badge");
        };
        box.querySelector("button").onclick = go;
        inp.onkeydown = (e) => { if (e.key === "Enter") go(); };
      });
    }
    EB.onShow("datasheet", render);
  });

  // ---------- Symbol to breadboard ----------
  // A tiny breadboard: columns 1–12, each column's five holes joined, with + and − rails on top.
  // Parts: [type, fromCol, toCol, label]; type "res", "led" (from = anode), "w+" / "w-" (column to rail), "btn".
  function bb(parts) {
    const X = (c) => 18 + c * 26, Y0 = 56;
    let svg = `<svg viewBox="0 0 340 170" class="bb">`;
    svg += `<rect x="4" y="4" width="332" height="162" rx="8" fill="#e9e4d8"/><line x1="12" y1="16" x2="328" y2="16" stroke="#d33" stroke-width="2"/><line x1="12" y1="34" x2="328" y2="34" stroke="#36c" stroke-width="2"/><text x="6" y="20" font-size="10" fill="#d33">+</text><text x="6" y="38" font-size="10" fill="#36c">−</text>`;
    for (let c = 1; c <= 12; c++) { for (let r = 0; r < 5; r++) svg += `<rect x="${X(c) - 3}" y="${Y0 + r * 20 - 3}" width="6" height="6" fill="#555"/>`; svg += `<text x="${X(c) - 4}" y="${Y0 + 104}" font-size="9" fill="#777">${c}</text>`; }
    for (let c = 1; c <= 12; c++) { svg += `<rect x="${X(c) - 3}" y="13" width="6" height="6" fill="#555"/><rect x="${X(c) - 3}" y="31" width="6" height="6" fill="#555"/>`; }
    parts.forEach(([t, a, b, lab], k) => {
      const y = Y0 + 20 + (k % 3) * 20;
      if (t === "w+" || t === "w-") svg += `<line x1="${X(a)}" y1="${Y0}" x2="${X(a)}" y2="${t === "w+" ? 16 : 34}" stroke="${t === "w+" ? "#d33" : "#222"}" stroke-width="3"/>`;
      else if (t === "res") svg += `<line x1="${X(a)}" y1="${y}" x2="${X(b)}" y2="${y}" stroke="#888" stroke-width="2"/><rect x="${(X(a) + X(b)) / 2 - 16}" y="${y - 6}" width="32" height="12" rx="5" fill="#d9b48a"/><text x="${(X(a) + X(b)) / 2 - 12}" y="${y + 4}" font-size="9">${lab || "R"}</text>`;
      else if (t === "led") svg += `<line x1="${X(a)}" y1="${y}" x2="${X(b)}" y2="${y}" stroke="#888" stroke-width="2"/><circle cx="${(X(a) + X(b)) / 2}" cy="${y - 4}" r="9" fill="#f44" opacity=".85"/><text x="${X(a) - 4}" y="${y + 14}" font-size="9" fill="#a00">+</text>`;
      else if (t === "btn") svg += `<line x1="${X(a)}" y1="${y}" x2="${X(b)}" y2="${y}" stroke="#888" stroke-width="2"/><rect x="${(X(a) + X(b)) / 2 - 10}" y="${y - 10}" width="20" height="20" fill="#333"/><circle cx="${(X(a) + X(b)) / 2}" cy="${y}" r="5" fill="#999"/>`;
    });
    return svg + `</svg>`;
  }
  // Schematics for the exercises, drawn as simple loops.
  function schem(items) {
    return `<div class="schem"><span class="node">+</span>${items.map((k) => `${sym(k)}`).join("")}<span class="node">−</span></div>`;
  }
  const BB_EX = [
    { q: "Which breadboard matches this circuit: battery +, a resistor, then an LED, back to −?", schem: ["resistor", "led"],
      opts: [[["w+", 2], ["res", 2, 5, "220"], ["led", 5, 7], ["w-", 7]], [["w+", 2], ["res", 2, 5, "220"], ["led", 7, 5], ["w-", 7]], [["w+", 2], ["res", 2, 2, "220"], ["led", 5, 7], ["w-", 7]]], answer: 0,
      why: "The resistor bridges column 2 to 5, the LED's + leg is in column 5 and its − leg goes to column 7, which joins the − rail. In option 2 the LED is backwards; in option 3 both resistor legs are in the same column, so it does nothing." },
    { q: "Which one adds a push button before the resistor?", schem: ["button", "resistor", "led"],
      opts: [[["w+", 1], ["btn", 1, 3], ["res", 3, 6, "330"], ["led", 6, 8], ["w-", 8]], [["w+", 1], ["btn", 1, 3], ["res", 4, 6, "330"], ["led", 6, 8], ["w-", 8]], [["w+", 1], ["btn", 1, 3], ["res", 3, 6, "330"], ["led", 6, 8], ["w+", 8]]], answer: 0,
      why: "Each part must share a column with the next. In option 2 there's a gap between columns 3 and 4. In option 3 the LED's − goes to the + rail, so there's no loop." },
    { q: "This circuit is a voltage divider. Which breadboard is right?", schem: ["resistor", "resistor"],
      opts: [[["w+", 2], ["res", 2, 6, "R1"], ["res", 6, 10, "R2"], ["w-", 10]], [["w+", 2], ["res", 2, 6, "R1"], ["res", 2, 10, "R2"], ["w-", 10]], [["w+", 2], ["res", 2, 6, "R1"], ["res", 7, 10, "R2"], ["w-", 10]]], answer: 0,
      why: "The two resistors must meet in one column (6), which is the output. Option 2 puts them side by side (parallel); option 3 leaves a gap." }
  ];
  const BB_FIX = [
    { q: "This should light the LED from the + rail through a resistor. What's wrong?", parts: [["w+", 2], ["res", 2, 5, "220"], ["led", 7, 5], ["w-", 7]],
      opts: ["The LED is backwards", "The resistor is too big", "Nothing, it works", "The rails are swapped"], answer: 0, why: "The LED's + (anode) leg is in column 7, joined to the − rail. Turn it round." },
    { q: "What's wrong with this one?", parts: [["w+", 2], ["res", 2, 2, "220"], ["led", 5, 7], ["w-", 7]],
      opts: ["Both resistor legs are in the same column, so nothing reaches the LED", "The LED is backwards", "It needs a second resistor", "The − wire is in the wrong rail"], answer: 0, why: "Holes in a column are joined, so a part with both legs in one column is shorted out and connects nothing. Spread it across two columns." },
    { q: "And this one?", parts: [["w+", 2], ["res", 2, 5, "220"], ["led", 5, 7]],
      opts: ["There's no wire from the LED back to the − rail", "The resistor is backwards", "The LED needs to be in column 2", "Nothing"], answer: 0, why: "Column 7 doesn't connect to anything, so there's no complete loop. Add a wire from column 7 to the − rail." }
  ];
  EB.screen("symbols", function (root) {
    let mode = "to", i = 0;
    function render() {
      const list = mode === "to" ? BB_EX : BB_FIX, ex = list[i % list.length];
      root.innerHTML = `<h1>🔀 Symbol to breadboard</h1><p class="lead">Circuit drawings show how things connect; breadboards are how you build them. Practise both ways.</p>
        <div class="row seg"><button data-m="to"${mode === "to" ? ' class="on"' : ""}>Drawing → breadboard</button><button data-m="fix"${mode === "fix" ? ' class="on"' : ""}>Spot the wiring mistake</button></div>
        <div class="card"><p class="hint">Tip: on a breadboard, the five holes in each numbered column are joined. The red and blue lines are the + and − rails.</p>
        <p><b>${esc(ex.q)}</b></p>${mode === "to" ? schem(ex.schem) : bb(ex.parts)}
        <div class="${mode === "to" ? "bbopts" : "opts"}">${mode === "to" ? ex.opts.map((o, k) => `<button class="opt bbopt" data-k="${k}">${bb(o)}<span>Option ${k + 1}</span></button>`).join("") : ex.opts.map((o, k) => `<button class="btn ghost opt" data-k="${k}">${esc(o)}</button>`).join("")}</div>
        <div id="sy-out"></div></div>`;
      $$(".seg button", root).forEach((b) => b.onclick = () => { mode = b.dataset.m; i = 0; render(); });
      $$(".opt", root).forEach((b) => b.onclick = () => {
        const ok = +b.dataset.k === ex.answer;
        $$(".opt", root).forEach((x) => x.disabled = true);
        b.classList.add(ok ? "right" : "wrong"); $$(".opt", root)[ex.answer].classList.add("right");
        if (ok) { EB.addXP(10, null, true); EB.bump("wiring"); EB.renderBar(); }
        $("#sy-out").innerHTML = `<p class="${ok ? "ok" : "warn"}">${ok ? "✔ Right." : "✘ Not quite."} ${esc(ex.why)}</p><button class="btn small" id="sy-next">Next →</button>`;
        $("#sy-next").onclick = () => { i++; render(); };
      });
    }
    EB.onShow("symbols", render);
  });

  // ---------- Soldering simulator ----------
  EB.screen("solder", function (root) {
    let raf = 0;
    function render() {
      root.innerHTML = `<h1>🔥 Soldering simulator</h1><p class="lead">A good joint is: heat the pad and the leg together for 1–2 seconds, feed solder into the joint (not onto the iron), take the solder away, then the iron.</p>
        <div class="card solder"><div class="gauge"><div class="zone"></div><i id="sd-t"></i></div>
        <p id="sd-msg" class="hint">Press <b>Touch the iron on</b>. Feed solder when the bar is in the green zone, then <b>Lift the iron</b>.</p>
        <div class="row"><button class="btn" id="sd-heat">🔥 Touch the iron on</button><button class="btn ghost" id="sd-feed" disabled>🧵 Feed solder</button></div>
        <div id="sd-joint"></div></div>
        <h2>Spot the joint</h2><div class="card" id="sd-quiz"></div>`;
      let temp = 0, heating = false, fed = 0, feedAt = 0, t0 = 0;
      const bar = $("#sd-t"), msg = $("#sd-msg"), feed = $("#sd-feed");
      const tick = () => {
        temp = Math.max(0, Math.min(100, temp + (heating ? 1.1 : -1.5)));
        bar.style.width = temp + "%"; bar.className = temp < 45 ? "cold" : temp <= 80 ? "good" : "hot";
        if (heating) raf = requestAnimationFrame(tick); else if (temp > 0) raf = requestAnimationFrame(tick);
      };
      const hb = $("#sd-heat");
      const start = () => { if (heating) return; heating = true; hb.textContent = "✋ Lift the iron"; fed = 0; feedAt = 0; t0 = performance.now(); feed.disabled = false; $("#sd-joint").innerHTML = ""; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
      const stop = () => {
        if (!heating) return; heating = false; feed.disabled = true; hb.textContent = "🔥 Touch the iron on";
        const held = (performance.now() - t0) / 1000;
        let kind;
        if (!fed) kind = "none"; else if (feedAt < 45) kind = "cold"; else if (feedAt > 80 || held > 6) kind = "burnt"; else if (fed > 4) kind = "blob"; else kind = "good";
        const R = { good: ["✅ A good joint", "Shiny and shaped like a little volcano. The solder flowed onto both the pad and the leg."], cold: ["❄️ Cold joint", "You fed solder before the joint was hot, so it sat on top: dull and lumpy, and it may not connect. Heat the pad and leg first."], burnt: ["♨️ Overheated", "Too hot for too long: the flux burnt off and the pad can lift. Two or three seconds is plenty."], blob: ["🟠 Too much solder", "A big ball can hide a bad joint or bridge to the next pad. A little goes a long way."], none: ["🤷 No solder", "You heated it but never fed any solder. Press Feed while it's in the green."] }[kind];
        $("#sd-joint").innerHTML = `${joint(kind === "none" ? "little" : kind)}<p><b>${R[0]}</b>. ${R[1]}</p>`;
        msg.innerHTML = "Try again: iron on, wait for green, feed once or twice, lift the iron.";
        if (kind === "good") { EB.bump("goodJoints"); if ((EB.stats().goodJoints || 0) === 3) EB.toast("🔥 Three good joints. You've got the timing!", "badge"); EB.addXP(5, null, true); EB.renderBar(); }
      };
      hb.onclick = () => (heating ? stop() : start());
      feed.onclick = () => { if (!heating) return; fed++; if (!feedAt) feedAt = temp; };
      quiz();
    }
    // Joint drawings: pad, leg and solder shape.
    function joint(k) {
      const shapes = {
        good: `<path d="M30 80 Q60 78 70 40 L80 40 Q90 78 120 80 Z" fill="#cfd6dd"/>`,
        cold: `<ellipse cx="75" cy="62" rx="26" ry="20" fill="#9aa0a6"/><circle cx="66" cy="58" r="3" fill="#7a8086"/><circle cx="84" cy="66" r="3" fill="#7a8086"/>`,
        burnt: `<path d="M38 80 Q60 76 70 42 L80 42 Q90 76 112 80 Z" fill="#8d8f92"/><path d="M25 82 h100" stroke="#6b3e1e" stroke-width="5"/>`,
        blob: `<circle cx="75" cy="58" r="30" fill="#cfd6dd"/>`,
        little: `<path d="M60 80 Q66 76 70 60 L80 60 Q84 76 90 80 Z" fill="#cfd6dd"/>`,
        bridge: `<path d="M20 80 Q40 60 75 62 Q110 60 130 80 Z" fill="#cfd6dd"/>`
      };
      return `<svg viewBox="0 0 150 100" class="joint"><rect x="0" y="80" width="150" height="20" fill="#2f6b3a"/><rect x="25" y="78" width="100" height="6" fill="#c8913a"/><rect x="71" y="5" width="8" height="78" fill="#b9b9b9"/>${shapes[k] || ""}</svg>`;
    }
    const JQ = [["good", "Good joint", "Shiny, smooth, concave sides like a volcano."], ["cold", "Cold joint", "Dull, lumpy and sitting on top: the solder never flowed onto the pad."], ["blob", "Too much solder", "A ball hides whether it bonded, and can bridge to the next pad."], ["little", "Too little solder", "Not enough to make a strong joint around the leg."], ["bridge", "Solder bridge", "Solder joining two pads that should be separate: a short circuit. Remove it with braid."], ["burnt", "Overheated", "Burnt flux and a damaged pad from too much heat."]];
    function quiz() {
      const box = $("#sd-quiz"), [k, name, why] = JQ[Math.floor(Math.random() * JQ.length)];
      const opts = [name, ...JQ.filter((x) => x[1] !== name).sort(() => Math.random() - 0.5).slice(0, 3).map((x) => x[1])].sort(() => Math.random() - 0.5);
      box.innerHTML = `<p>What's this joint?</p>${joint(k)}<div class="opts">${opts.map((o) => `<button class="btn ghost opt">${esc(o)}</button>`).join("")}</div><div id="jq-out"></div>`;
      $$(".opt", box).forEach((b) => b.onclick = () => {
        const ok = b.textContent === name; $$(".opt", box).forEach((x) => x.disabled = true); b.classList.add(ok ? "right" : "wrong");
        if (ok) { EB.addXP(3, null, true); EB.renderBar(); }
        $("#jq-out").innerHTML = `<p class="${ok ? "ok" : "warn"}">${ok ? "✔" : `✘ It's: ${esc(name)}.`} ${esc(why)}</p><button class="btn small" id="jq-next">Another →</button>`;
        $("#jq-next").onclick = quiz;
      });
    }
    EB.onShow("solder", render);
  });

  // ---------- Design briefs ----------
  const BRIEFS = [
    { id: "nightlight", tier: "basics", title: "Night light", brief: "A light that comes on by itself when the room gets dark.", parts: ["LDR", "Resistors", "LED", "NPN transistor or an Arduino"], hints: ["An LDR's resistance rises in the dark. Put it in a voltage divider.", "The divider's middle voltage changes with light. Use it to switch a transistor, or read it with analogRead().", "Add a potentiometer so you can set how dark is 'dark'."], tool: "Tinkercad" },
    { id: "doorbell", tier: "basics", title: "Door buzzer with a light", brief: "Press a button: a buzzer sounds and an LED flashes for 3 seconds.", parts: ["Button", "Buzzer", "LED + resistor", "Arduino"], hints: ["Read the button with INPUT_PULLUP.", "Note the time with millis() when it's pressed, and keep things on until 3 seconds have passed."], tool: "Tinkercad" },
    { id: "plant", tier: "mcu", title: "Thirsty plant alarm", brief: "Something that tells you when a plant needs watering.", parts: ["Soil moisture sensor (or a potentiometer to fake it)", "LED or buzzer", "ESP32"], hints: ["Read the sensor with the ADC and print the numbers for wet and dry soil.", "Pick a threshold between them, with a gap so it doesn't flicker (hysteresis)."], tool: "Wokwi" },
    { id: "reaction", tier: "mcu", title: "Reaction timer game", brief: "An LED lights after a random wait; press the button as fast as you can and see your time.", parts: ["LED", "Button", "OLED or the Serial Monitor", "ESP32 or Arduino"], hints: ["random() picks the wait. millis() at the LED and at the press gives the time.", "Catch cheats: pressing before the LED lights."], tool: "Wokwi" },
    { id: "fan", tier: "parts", title: "Temperature-controlled fan", brief: "A fan that speeds up as it gets warmer.", parts: ["Temperature sensor", "Small DC fan", "Logic-level MOSFET + diode", "Microcontroller"], hints: ["Drive the fan with PWM through the MOSFET.", "Map the temperature range to a PWM range, and keep a minimum so the fan doesn't stall."], tool: "Wokwi" },
    { id: "batt", tier: "deg1", title: "Battery level meter", brief: "Show how full a 3.7 V LiPo is on a bar of LEDs, without draining it.", parts: ["LiPo", "Resistors", "LEDs or a small screen", "Microcontroller"], hints: ["A LiPo can be 4.2 V: divide it down below 3.3 V before the ADC.", "Use large resistors (100 kΩ) so the divider barely drains the battery."], tool: "Wokwi" },
    { id: "theremin", tier: "deg2", title: "Light theremin", brief: "An instrument whose pitch follows your hand over a light sensor.", parts: ["LDR or a distance sensor", "Buzzer or speaker", "Microcontroller"], hints: ["tone() makes a frequency. Map the sensor reading to a musical range.", "Smooth the reading so it glides instead of jumping."], tool: "Wokwi" },
    { id: "logger", tier: "deg3", title: "Data logger", brief: "Record temperature every minute for a day and graph it.", parts: ["Temperature sensor", "ESP32", "SD card or Wi-Fi"], hints: ["Deep sleep between readings saves power.", "Timestamp each reading so the graph is right."], tool: "Wokwi" }
  ];
  EB.BRIEFS = BRIEFS;
  EB.screen("briefs", function (root) {
    function render() {
      const done = EB.get("briefs", {}), max = EB.guideTierIndex ? EB.guideTierIndex() : 1, order = EB.COURSE.map((t) => t.id);
      const open = BRIEFS.filter((b) => order.indexOf(b.tier) <= max), later = BRIEFS.length - open.length;
      root.innerHTML = `<h1>📝 Design briefs</h1><p class="lead">A goal, a list of parts and some hints. No step-by-step: you design it. Prototype it online first, then for real.</p>${EB.designList ? EB.designList() : ""}
        ${open.map((b) => `<details class="card brief"><summary>${done[b.id] ? "✅" : "📝"} <b>${esc(b.title)}</b></summary>
          ${EB.safetyHtml(b.brief + " " + b.parts.join(" "))}
          <p>${esc(b.brief)}</p><p><b>Parts:</b> ${b.parts.map(esc).join(", ")}</p><p class="hint">Try it in ${b.tool} first.</p>
          <div class="hints" data-id="${b.id}"></div><div class="row"><button class="btn small ghost" data-hint="${b.id}">💡 Show a hint</button>
          ${done[b.id] ? `<span class="ok">Done on ${esc(done[b.id])}</span>` : `<button class="btn small" data-done="${b.id}">✅ I designed it</button>`}<a class="btn small ghost" href="#tutor">🧑‍🏫 Ask the bench</a></div></details>`).join("")}
        ${later ? `<p class="hint">🔒 ${later} more briefs open up as you go through the guide.</p>` : ""}`;
      $$("[data-hint]", root).forEach((b) => b.onclick = () => {
        const br = BRIEFS.find((x) => x.id === b.dataset.hint), box = root.querySelector(`.hints[data-id="${br.id}"]`), n = box.children.length;
        if (n < br.hints.length) box.insertAdjacentHTML("beforeend", `<p class="hint">💡 ${esc(br.hints[n])}</p>`);
        if (n + 1 >= br.hints.length) b.disabled = true;
      });
      if (EB.bindDesigns) EB.bindDesigns(root);
      $$("[data-done]", root).forEach((b) => b.onclick = () => { mark("briefs", b.dataset.done, 50, "Design brief"); render(); });
    }
    EB.onShow("briefs", render);
  });

  // ---------- Challenges ----------
  EB.screen("challenges", function (root) {
    EB.onShow("challenges", () => {
      const done = EB.get("challenges", {});
      root.innerHTML = `<h1>⚡ Challenge mode</h1><p class="lead">Circuits you know, with a twist. Each opens in the sandbox with its own rules.</p>
        ${EB.CHALLENGES.map((c) => `<div class="card ch"><h3>${c.icon} ${esc(c.title)} ${done[c.id] ? "✅" : ""}</h3><p>${esc(c.goal)}</p><p class="hint">Rules: ${esc(c.rules)}</p><button class="btn small" data-ch="${c.id}">Start</button></div>`).join("")}`;
      $$("[data-ch]", root).forEach((b) => b.onclick = () => EB.startChallenge(EB.CHALLENGES.find((c) => c.id === b.dataset.ch), "#challenges"));
    });
  });

  // ---------- Ask the bench (AI tutor) ----------
  EB.screen("tutor", function (root) {
    let chat = [];
    function render() {
      const step = EB.get("lastStep", "");
      root.innerHTML = `<h1>🧑‍🏫 Ask the bench</h1><p class="lead">Stuck? Describe what you're trying and what happens. The tutor answers with a question or a hint so <i>you</i> work it out. It never just gives the answer.</p>
        <div class="card chat" id="tu-chat">${chat.map((m) => `<div class="msg ${m.role}">${m.role === "user" ? esc(m.text) : EB.AI.md(m.text)}</div>`).join("") || `<p class="hint">For example: "My LED stays off. 5 V, 220 Ω, red LED. The meter shows 5 V across the LED."</p>`}</div>
        <div class="row ans"><textarea id="tu-in" rows="2" maxlength="600" placeholder="What are you stuck on?"></textarea><button class="btn" id="tu-go">Ask</button></div>
        <p class="hint">${EB.AI.available() ? `${step ? `It knows you're on: ${esc(step)}. ` : ""}Your messages go to the AI only when you press Ask.` : "The tutor needs the AI turned on: add your key in the scanner's AI identify section. Meanwhile, the 😕 Stuck? panel on each step has the usual fixes."}</p>`;
      const go = $("#tu-go"), inp = $("#tu-in");
      go.disabled = !EB.AI.available();
      go.onclick = async () => {
        const text = inp.value.trim(); if (!text) return;
        chat.push({ role: "user", text }); chat.push({ role: "assistant", text: "…" }); render();
        try { chat[chat.length - 1].text = await EB.AI.tutor(chat.slice(0, -1), step); EB.bump("tutor"); }
        catch (e) { chat[chat.length - 1].text = "Sorry: " + EB.AI.errorText(e).replace(/<[^>]+>/g, ""); }
        chat = chat.slice(-12); render();
      };
      inp.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); go.click(); } };
    }
    EB.onShow("tutor", render);
  });

  // ---------- Skill map ----------
  EB.screen("map", function (root) {
    EB.onShow("map", () => {
      const p = EB.get("learn", {}), gates = EB.get("gates", {}), bosses = EB.get("bosses", {});
      root.innerHTML = `<h1>🗺️ Skill map</h1><p class="lead">Every skill in the guide. Green is mastered, amber is started, grey is still to come. Tap one to practise it.</p>
        <p class="hint"><span class="sk done">mastered</span> <span class="sk part">started</span> <span class="sk">not yet</span></p>
        <div class="skillmap">${EB.COURSE.map((t, ti) => `<div class="skrow"><div class="sktier">${t.icon}<b>${esc(t.name.split(":")[0])}</b></div><div class="sknodes">${t.lessons.map((l) => {
          const k = p[l.id] || 0;
          return `<a class="sk ${k >= 3 ? "done" : k ? "part" : ""}" href="#learn/${l.id}" title="${esc(l.title)}">${esc(l.title)}</a>`;
        }).join("")}${EB.BOSSES[t.id] ? `<a class="sk boss ${bosses[t.id] ? "done" : ""}" href="#learn/boss/${t.id}">👾 Boss</a>` : ""}<a class="sk gate ${gates[t.id] ? "done" : ""}" href="#learn/gate/${t.id}">🎓 Stage quiz</a></div>${ti < EB.COURSE.length - 1 ? `<div class="skarrow">↓</div>` : ""}</div>`).join("")}</div>`;
    });
  });

  // ---------- Certificates and portfolio ----------
  EB.drawCertificate = function (cv, o) {
    const g = cv.getContext("2d"), W = cv.width, H = cv.height;
    const grd = g.createLinearGradient(0, 0, W, H); grd.addColorStop(0, "#0d1422"); grd.addColorStop(1, "#1a2540");
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    g.strokeStyle = "#ffb547"; g.lineWidth = 10; g.strokeRect(30, 30, W - 60, H - 60);
    g.strokeStyle = "#4fd1ff"; g.lineWidth = 2; g.strokeRect(50, 50, W - 100, H - 100);
    g.textAlign = "center"; g.fillStyle = "#4fd1ff"; g.font = "bold 40px system-ui, sans-serif"; g.fillText("⚡ Sparkbench", W / 2, 140);
    g.fillStyle = "#e6ecf5"; g.font = "28px system-ui, sans-serif"; g.fillText("Certificate of completion", W / 2, 200);
    g.font = "bold 64px system-ui, sans-serif"; g.fillStyle = "#ffffff"; g.fillText(o.name, W / 2, 320);
    g.font = "28px system-ui, sans-serif"; g.fillStyle = "#c9d3e3"; g.fillText(`has completed Stage ${o.n} of the electronics guide`, W / 2, 390);
    g.font = "bold 44px system-ui, sans-serif"; g.fillStyle = "#ffb547"; g.fillText(`${o.icon} ${o.stage}`, W / 2, 470);
    g.font = "24px system-ui, sans-serif"; g.fillStyle = "#c9d3e3"; g.fillText(`${o.lessons} lessons, a boss fight and the stage quiz passed`, W / 2, 540);
    g.fillText(`Awarded ${new Date(o.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`, W / 2, 690);
  };
  EB.screen("portfolio", function (root) {
    EB.onShow("portfolio", () => {
      const gates = EB.get("gates", {}), built = EB.built ? [...EB.built()] : [], briefs = EB.get("briefs", {}), ch = EB.get("challenges", {});
      const RD = window.ROADMAP || { projects: [] }, byId = Object.fromEntries(RD.projects.map((p) => [p.id, p]));
      const certs = EB.COURSE.filter((t) => gates[t.id]);
      root.innerHTML = `<h1>🎓 ${esc(EB.profile().name)}'s portfolio</h1><p class="lead">Everything you've earned and made. Download it as a page to share or print.</p>
        <h2>Certificates</h2>${certs.length ? `<div class="certs">${certs.map((t) => `<a class="card cert-card" href="#learn/cert/${t.id}">${t.icon} <b>${esc(t.name)}</b><small>${esc(gates[t.id])}</small></a>`).join("")}</div>` : `<p class="hint">Pass a stage quiz in the guide to earn your first certificate.</p>`}
        <h2>Builds</h2>${built.filter((id) => byId[id]).length ? `<ul>${built.filter((id) => byId[id]).map((id) => `<li><b>${esc(byId[id].title)}</b>: ${esc(byId[id].summary)}</li>`).join("")}</ul>` : `<p class="hint">Tick a build as done in the guide or Projects and it appears here.</p>`}
        <h2>Designs and challenges</h2>${Object.keys(briefs).length + Object.keys(ch).length ? `<ul>${Object.keys(briefs).map((id) => `<li>📝 ${esc((EB.BRIEFS.find((b) => b.id === id) || {}).title || id)}</li>`).join("")}${Object.keys(ch).map((id) => `<li>⚡ ${esc((EB.CHALLENGES.find((c) => c.id === id) || {}).title || id)}</li>`).join("")}</ul>` : `<p class="hint">Design briefs and challenges you finish appear here.</p>`}
        <button class="btn" id="pf-dl">⬇️ Download portfolio page</button>`;
      $("#pf-dl").onclick = () => {
        const html = `<!DOCTYPE html><html lang="en-GB"><meta charset="utf-8"><title>${esc(EB.profile().name)}'s electronics portfolio</title><style>body{font-family:system-ui,sans-serif;max-width:760px;margin:2rem auto;padding:0 1rem;color:#222}h1{color:#0a6}li{margin:.4rem 0}</style><body>` +
          root.innerHTML.replace(/<button[\s\S]*?<\/button>/g, "").replace(/ href="#[^"]*"/g, "") + `<p><small>Made with Sparkbench.</small></p></body></html>`;
        const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([html], { type: "text/html" })); a.download = "my-electronics-portfolio.html"; document.body.appendChild(a); a.click(); a.remove();
      };
    });
  });
})();
