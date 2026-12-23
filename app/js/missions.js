// Boss fights (one per stage), sandbox challenges with a twist, safety coach rules,
// rough part prices for shopping lists, and the KiCad netlist export.
(function () {
  const W = (a, b, x) => Object.assign({ t: "wire", a, b }, x || {});
  const cur = (res, i) => Math.abs(res.cur[i] || 0);
  const live = (comps, t) => comps.map((c, i) => [c, i]).filter(([c]) => c.t === t && !c.blown);
  const noneBlown = (comps) => !comps.some((c) => c.blown);
  const safeLit = (comps, res) => live(comps, "led").filter(([, i]) => cur(res, i) > 0.002 && cur(res, i) <= 0.02);
  const count = (comps, t) => comps.filter((c) => c.t === t).length;

  // ---------- Boss fights ----------
  // Sandbox bosses for the first stages; diagnosis bosses (3 lives) for later ones,
  // using only ideas from that stage.
  EB.BOSSES = {
    zero: { kind: "sandbox", title: "Boss: the dead torch", icon: "🔦",
      goal: "This torch never lights. Find the problem and fix it so the LED glows.",
      hint: "Follow the loop from the battery's + all the way round. Is there a gap? Wires go between neighbouring dots.",
      win: "A circuit only works as a complete loop. You found the gap.",
      comps: [{ t: "bat", a: [1, 2], b: [1, 3], v: 5 }, W([1, 2], [1, 1]), W([1, 1], [2, 1]), { t: "res", a: [2, 1], b: [3, 1], v: 220 }, W([3, 1], [4, 1]), { t: "led", a: [4, 2], b: [4, 3], col: "red" }, W([4, 3], [4, 4]), W([4, 4], [1, 4]), W([1, 4], [1, 3])],
      check: (c, r) => safeLit(c, r).length >= 1 && noneBlown(c) },
    basics: { kind: "sandbox", title: "Boss: the LED killer", icon: "💀",
      goal: "Every LED fitted to this 9 V circuit burns out. Make the LED light safely, between 5 and 20 mA, and keep it alive.",
      hint: "Work out the resistor with R = (9 − 1.9) ÷ 0.015. Use ✋ Select on the resistor to change its value, then 🛠 Replace anything that burnt out.",
      win: "R = (V − Vf) ÷ I saved it. That's the most useful sum in electronics.",
      comps: [{ t: "bat", a: [1, 2], b: [1, 3], v: 9 }, W([1, 2], [1, 1]), W([1, 1], [2, 1]), { t: "res", a: [2, 1], b: [3, 1], v: 47 }, W([3, 1], [4, 1]), W([4, 1], [4, 2]), { t: "led", a: [4, 2], b: [4, 3], col: "red" }, W([4, 3], [4, 4]), W([4, 4], [1, 4]), W([1, 4], [1, 3])],
      check: (c, r) => safeLit(c, r).length >= 1 && noneBlown(c) },
    parts: { kind: "sandbox", title: "Boss: smoke from the power board", icon: "🔥",
      goal: "A 12 V lamp board keeps going bang. Fix it so the lamp is properly lit and the smoothing capacitor survives.",
      hint: "Two things are wrong with the capacitor. Check which way round it is, and compare its voltage rating with the supply.",
      win: "Electrolytics need the right polarity and a voltage rating above the supply (1.5× is a good rule).",
      comps: [{ t: "bat", a: [1, 2], b: [1, 3], v: 12 }, W([1, 2], [1, 1]), W([1, 1], [3, 1]), W([3, 1], [3, 2]), { t: "cap", a: [3, 3], b: [3, 2], uf: 470, rv: 6.3, pol: true }, W([3, 3], [3, 4]), W([3, 1], [4, 1]), W([4, 1], [4, 2]), { t: "lamp", a: [4, 2], b: [4, 3], v: 12, p: 0.5 }, W([4, 3], [4, 4]), W([4, 4], [3, 4]), W([3, 4], [1, 4]), W([1, 4], [1, 3])],
      check: (c, r) => noneBlown(c) && live(c, "cap").length >= 1 && live(c, "lamp").some(([, i]) => cur(r, i) > 0.03) },
    mcu: { kind: "diagnose", title: "Boss: the haunted button", icon: "👻",
      story: "An ESP32 reads a button on GPIO 4 with pinMode(4, INPUT). The button connects the pin to GND. With nobody touching it, the Serial Monitor shows 0, 1, 1, 0, 1, 0… at random, and it changes when you wave your hand near the wire.",
      readings: ["Pin 4 to GND, button not pressed: wanders between 0.3 V and 2.9 V", "Pin 4 to GND, button pressed: 0.00 V", "3.3 V rail: 3.29 V"],
      options: ["The input is floating: use INPUT_PULLUP (or a 10 kΩ resistor to 3.3 V)", "The ESP32 is faulty", "The button needs a capacitor across it", "GPIO 4 can't be used as an input"], answer: 0,
      why: "With nothing holding it, an input 'floats' and picks up noise. A pull-up holds it HIGH until the button pulls it LOW." },
    deg1: { kind: "diagnose", title: "Boss: the muffled filter", icon: "📉",
      story: "An RC low-pass filter should let through everything below about 1.6 kHz. It uses R = 10 kΩ and a capacitor marked 104. Music through it sounds badly muffled.",
      readings: ["Measured cut-off (−3 dB): about 160 Hz", "R measures 9.96 kΩ", "Supply and signal levels are fine"],
      options: ["The capacitor is 100 nF, ten times too big: fit 10 nF (103)", "The resistor is the wrong value", "It needs an inductor", "The signal is too loud"], answer: 0,
      why: "f = 1 ÷ (2πRC). With 10 kΩ and 100 nF that's 159 Hz. A 10 nF capacitor (code 103) gives 1.59 kHz." },
    deg2: { kind: "diagnose", title: "Boss: the stuck amplifier", icon: "🔊",
      story: "A non-inverting op-amp amplifier on a 5 V single supply uses Rf = 100 kΩ and Rg = 1 kΩ. A 0.1 V sensor signal goes in, but the output sits flat at about 4.8 V.",
      readings: ["Input: 0.10 V", "Output: 4.82 V, not changing", "Op-amp supply: 5.0 V"],
      options: ["The gain is 101, so it wants 10.1 V and clips at the rail: lower Rf", "The op-amp is dead", "Rg is open circuit", "It needs a bigger supply capacitor"], answer: 0,
      why: "Gain = 1 + Rf ÷ Rg = 101. 0.1 V × 101 = 10.1 V, above what a 5 V supply can give, so it saturates. Rf = 39 kΩ gives a gain of 40 (4 V out)." },
    deg3: { kind: "diagnose", title: "Boss: the scorching MOSFET", icon: "♨️",
      story: "A 3.3 V microcontroller drives an IRF540 MOSFET with PWM to run a 12 V, 3 A motor. The MOSFET gets too hot to touch within a minute and the motor is weak.",
      readings: ["Gate voltage when ON: 3.3 V", "Drain to source when ON: 2.1 V at 3 A", "Motor supply: 12.0 V"],
      options: ["The IRF540 isn't logic-level, so it's only half on at 3.3 V: use a logic-level MOSFET or a gate driver", "The motor needs more voltage", "The PWM frequency is too low", "The flyback diode is missing"], answer: 0,
      why: "2.1 V × 3 A = 6.3 W of heat. A logic-level MOSFET is fully on at 3.3 V, with only a few tens of milliohms." },
    pro: { kind: "diagnose", title: "Boss: the shy sensor board", icon: "🧩",
      story: "Your first custom PCB talks I²C at 400 kHz to a sensor 25 cm away along a cable. The bus works at 100 kHz but fails at 400 kHz.",
      readings: ["Pull-ups fitted: 47 kΩ", "SCL rising edge: about 3 µs (slow curve)", "Logic levels when steady: fine"],
      options: ["The pull-ups are far too weak for the cable's capacitance: use about 2.2–4.7 kΩ", "The sensor is fake", "SDA and SCL are swapped", "400 kHz needs 5 V"], answer: 0,
      why: "Rise time is set by R × C. 47 kΩ with a long cable is far too slow for 400 kHz, where edges must rise in under 0.3 µs." }
  };

  // ---------- Challenges: the same circuits, with a twist ----------
  EB.CHALLENGES = [
    { id: "two-one", title: "Two LEDs, one resistor", icon: "💡💡",
      goal: "From a 9 V battery, light two red LEDs safely using only one resistor.", rules: "Exactly one resistor. Both LEDs between 5 and 20 mA.",
      hint: "LEDs in series share the same current, so one resistor can set it for both. R = (9 − 1.9 − 1.9) ÷ 0.015.",
      comps: [{ t: "bat", a: [1, 2], b: [1, 3], v: 9 }],
      check: (c, r) => count(c, "res") === 1 && safeLit(c, r).length >= 2 && noneBlown(c) },
    { id: "three-three", title: "Make 3.3 V from 9 V", icon: "➗",
      goal: "Use two resistors to make a point at 3.3 V (± 0.2 V) from a 9 V battery. Check it with the 📟 meter.", rules: "Exactly two resistors, no LEDs.",
      hint: "Vout = Vin × R2 ÷ (R1 + R2). You want R2 ÷ (R1 + R2) ≈ 0.37. Try R1 = 1.7 × R2.",
      comps: [{ t: "bat", a: [1, 2], b: [1, 3], v: 9 }],
      check: (c, r) => count(c, "res") === 2 && count(c, "led") === 0 && c.some((x) => x.t === "res" && [x.a, x.b].some((p) => { const v = r.v(p) - r.v(c[0].b); return v > 3.1 && v < 3.5; })) },
    { id: "brightest", title: "Brightest safe LED", icon: "☀️",
      goal: "From 5 V, run a red LED as bright as it safely goes: between 15 and 20 mA.", rules: "One LED, any resistors.",
      hint: "R = (5 − 1.9) ÷ 0.018. Pick a standard value that keeps it under 20 mA.",
      comps: [{ t: "bat", a: [1, 2], b: [1, 3], v: 5 }],
      check: (c, r) => live(c, "led").some(([, i]) => cur(r, i) >= 0.015 && cur(r, i) <= 0.02) && noneBlown(c) },
    { id: "lamps-par", title: "Two lamps, full brightness", icon: "🔆",
      goal: "Light two 6 V lamps from a 6 V battery, both at full brightness (over 80% power).", rules: "Two lamps, no resistors.",
      hint: "In series they share the voltage (3 V each, dim). How do you give each lamp the full 6 V?",
      comps: [{ t: "bat", a: [1, 2], b: [1, 3], v: 6 }],
      check: (c, r) => count(c, "res") === 0 && live(c, "lamp").filter(([x, i]) => { const R = EB.Sim.lampR(x); return cur(r, i) ** 2 * R / (x.p || 0.5) > 0.8; }).length >= 2 },
    { id: "fewer", title: "One fewer resistor", icon: "✂️",
      goal: "Three LEDs usually means three resistors. Light three red LEDs safely from 9 V with only one.", rules: "One resistor, three LEDs, all between 5 and 20 mA.",
      hint: "Three red LEDs in series drop about 5.7 V. What's left for the resistor at 15 mA?",
      comps: [{ t: "bat", a: [0, 2], b: [0, 3], v: 9 }],
      check: (c, r) => count(c, "res") === 1 && safeLit(c, r).length >= 3 && noneBlown(c) }
  ];
  EB.startChallenge = function (ch, back) {
    EB.startMission(Object.assign({}, ch, { kind: "⚡ Challenge mode", back, onWin() { const d = EB.get("challenges", {}); if (!d[ch.id]) { d[ch.id] = new Date().toISOString().slice(0, 10); EB.set("challenges", d); EB.addXP(40, "Challenge"); } } }));
  };

  // ---------- Safety coach ----------
  EB.SAFETY = [
    { id: "mains", re: /\bmains\b|230 ?V|240 ?V|wall socket|plug socket|AC outlet|energy monitor/i, icon: "⚡", title: "Mains electricity can kill",
      rules: ["Never open, touch or wire anything plugged into the wall.", "Use clip-on current sensors (CT clamps) or ready-made smart plugs instead.", "Leave mains wiring to a qualified electrician."] },
    { id: "lipo", re: /LiPo|lithium|18650|Li-ion/i, icon: "🔋", title: "Lithium batteries can catch fire",
      rules: ["Never short, puncture, bend or overcharge one.", "Charge with a proper charger board, never unattended or overnight.", "Match the charger to the cell: its current in mA must be no more than the cell's mAh. A standard TP4056 module charges at 1 A, too fast for anything under 1000 mAh.", "Stop using any battery that swells. Keep it away from heat."] },
    { id: "solder", re: /solder/i, icon: "🔥", title: "Soldering irons run at 350 °C",
      rules: ["Always put the iron back in its stand.", "Work in fresh air or with a fan pulling fumes away from your face.", "Wear safety glasses: solder can spit. Wash hands after (leaded solder)."] },
    { id: "laser", re: /laser/i, icon: "🔴", title: "Lasers damage eyes",
      rules: ["Use only Class 1 or 2 modules (under 1 mW), never point at people, animals or aircraft."] },
    { id: "highv", re: /high voltage|ignition|Tesla coil|flash capacitor|camera flash/i, icon: "☠️", title: "High voltage",
      rules: ["Large or charged capacitors can shock you even when unplugged. Discharge them through a resistor before touching."] },
    { id: "drone", re: /drone|quadcopter|propeller|\bprops?\b/i, icon: "🚁", title: "Spinning propellers cut",
      rules: ["Props off whenever you're testing on the bench.", "Fit prop guards, fly away from people, and follow the CAA's rules."] },
    { id: "heat", re: /heater|heating element|hot wire|nichrome/i, icon: "♨️", title: "Things that get hot",
      rules: ["Mount heating parts away from plastics, and add a thermal cut-out."] }
  ];
  EB.safetyFor = (text) => EB.SAFETY.filter((s) => s.re.test(text || ""));
  EB.safetyHtml = function (text) {
    const ack = EB.get("safety", {});
    return EB.safetyFor(text).map((s) => ack[s.id]
      ? `<details class="card safety done"><summary>${s.icon} Safety: ${EB.esc(s.title)}</summary><ul>${s.rules.map((x) => `<li>${EB.esc(x)}</li>`).join("")}</ul></details>`
      : `<div class="card safety" data-safety="${s.id}"><h3>${s.icon} Safety coach: ${EB.esc(s.title)}</h3><ul>${s.rules.map((x) => `<li>${EB.esc(x)}</li>`).join("")}</ul><button class="btn small" data-ack="${s.id}">✅ I understand</button></div>`).join("");
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-ack]");
    if (!b) return;
    const a = EB.get("safety", {}); a[b.dataset.ack] = new Date().toISOString().slice(0, 10); EB.set("safety", a);
    const card = b.closest(".safety"); if (card) { card.classList.add("done"); b.replaceWith(Object.assign(document.createElement("p"), { className: "ok", textContent: "✔ Got it. Stay safe." })); }
    EB.bump("safetyAcks");
  });

  // ---------- Rough UK prices per part category (GBP, for planning only) ----------
  EB.PRICES = { mcu: [5, 12], s3cam: [12, 18], pi: [40, 80], bread: [5, 10], passives: [8, 15], leds: [3, 6], pixels: [6, 15], meter: [15, 30], iron: [25, 60], lipo: [5, 12], charger: [1, 3], power: [5, 15], display: [4, 12], servo: [3, 8], motor: [4, 12], fet: [3, 6], audio: [4, 10], mic: [3, 6], env: [4, 12], imu: [4, 20], range: [3, 15], thermal: [40, 70], input: [3, 8], body: [5, 12], light: [2, 8], hall: [2, 5], rfid: [4, 10], gps: [8, 15], ic555: [3, 6], printer: [5, 20], pcb: [5, 20] };
  // "£15–25" → [15, 25]
  EB.costRange = (s) => { const m = String(s || "").match(/£\s*(\d+)(?:\s*[–-]\s*£?\s*(\d+))?/); return m ? [+m[1], +(m[2] || m[1])] : [0, 0]; };

  // ---------- KiCad netlist ----------
  EB.kicadNetlist = function (comps) {
    const key = (p) => p[0] + "," + p[1];
    const parent = new Map();
    const find = (k) => { while (parent.get(k) !== k) { parent.set(k, parent.get(parent.get(k))); k = parent.get(k); } return k; };
    const add = (k) => { if (!parent.has(k)) parent.set(k, k); };
    const join = (a, b) => { add(a); add(b); const x = find(a), y = find(b); if (x !== y) parent.set(x, y); };
    comps.forEach((c) => { add(key(c.a)); add(key(c.b)); if (c.t === "wire" && !c.open) join(key(c.a), key(c.b)); });
    const FP = {
      res: ["R", "Device", "R", "Resistor_THT:R_Axial_DIN0207_L6.3mm_D2.5mm_P10.16mm_Horizontal"],
      led: ["D", "Device", "LED", "LED_THT:LED_D5.0mm"],
      cap: ["C", "Device", "C", "Capacitor_THT:C_Disc_D5.0mm_W2.5mm_P5.00mm"],
      capPol: ["C", "Device", "C_Polarized", "Capacitor_THT:CP_Radial_D5.0mm_P2.00mm"],
      bat: ["J", "Connector", "Conn_01x02", "Connector_PinHeader_2.54mm:PinHeader_1x02_P2.54mm_Vertical"],
      sw: ["SW", "Switch", "SW_Push", "Button_Switch_THT:SW_PUSH_6mm"],
      lamp: ["J", "Connector", "Conn_01x02", "Connector_PinHeader_2.54mm:PinHeader_1x02_P2.54mm_Vertical"],
      fuse: ["F", "Device", "Fuse", "Connector_PinHeader_2.54mm:PinHeader_1x02_P2.54mm_Vertical"]
    };
    const n = {}, comp = [], nodes = new Map();
    const node = (k, ref, pin) => { const r = find(k); if (!nodes.has(r)) nodes.set(r, []); nodes.get(r).push([ref, pin]); };
    comps.forEach((c) => {
      if (c.t === "wire") return;
      const f = FP[c.t === "cap" && c.pol ? "capPol" : c.t]; if (!f) return;
      const ref = f[0] + (n[f[0]] = (n[f[0]] || 0) + 1);
      const value = c.t === "res" ? EB.Colour.fmt(c.v).replace(/\s*Ω/, "") : c.t === "led" ? `LED ${c.col}` : c.t === "cap" ? `${c.uf}u ${c.rv}V` : c.t === "bat" ? `Battery ${c.v}V` : c.t === "lamp" ? `Lamp ${c.v}V` : c.t === "fuse" ? `Fuse ${Math.round(c.v * 1000)}mA` : "Switch";
      comp.push(`    (comp (ref "${ref}") (value "${value}") (footprint "${f[3]}") (libsource (lib "${f[1]}") (part "${f[2]}") (description "From Sparkbench")))`);
      // KiCad pin numbers: LED pad 1 is the cathode; polarised capacitor pad 1 is +; connectors 1 = +.
      if (c.t === "led") { node(key(c.b), ref, "1"); node(key(c.a), ref, "2"); }
      else { node(key(c.a), ref, "1"); node(key(c.b), ref, "2"); }
    });
    const bat = comps.find((c) => c.t === "bat");
    const gnd = bat ? find(key(bat.b)) : null;
    let code = 0;
    const nets = [...nodes.entries()].map(([r, list]) => {
      code++;
      const name = r === gnd ? "GND" : bat && r === find(key(bat.a)) ? "VBAT" : `Net-${code}`;
      return `    (net (code "${code}") (name "${name}")\n${list.map(([ref, pin]) => `      (node (ref "${ref}") (pin "${pin}"))`).join("\n")})`;
    });
    return `(export (version "E")\n  (design\n    (source "sparkbench")\n    (date "${new Date().toISOString().slice(0, 10)}")\n    (tool "Sparkbench learning app"))\n  (components\n${comp.join("\n")})\n  (nets\n${nets.join("\n")}))\n`;
  };
})();
