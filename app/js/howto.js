// "How do I…?" cards: short recipes for everyday jobs, each with the steps, the formula,
// a worked example and links to the tool or lesson that helps. Each card belongs to a tier
// and only appears once the learner has reached it, so ideas aren't introduced too early.
EB.HOWTO = [
  { id: "loop", tier: "zero", icon: "🔁", title: "Check a circuit will work at all",
    steps: ["Put your finger on the battery's + end.", "Follow the wires through every part and back to the battery's − end.", "If you can't get back without lifting your finger, there's a gap: current needs a complete loop."],
    example: "Battery + → resistor → LED → back to battery −: a complete loop, so the LED can light.",
    links: [["🧪 Try it in the sandbox", "#sandbox"], ["📖 Lesson: circuits and loops", "#learn/z-circuits"]] },
  { id: "units", tier: "zero", icon: "📏", title: "Turn mA, kΩ and µF into plain numbers",
    steps: ["m (milli) means ÷ 1,000. k (kilo) means × 1,000. M (mega) means × 1,000,000. µ (micro) means ÷ 1,000,000.", "Convert before you do any sums, so everything is in volts, amps and ohms."],
    formula: "20 mA = 0.020 A · 4.7 kΩ = 4,700 Ω · 100 µF = 0.0001 F",
    links: [["📖 Lesson: units and prefixes", "#learn/z-units"]] },
  { id: "bands", tier: "basics", icon: "🌈", title: "Read a resistor's colour bands",
    steps: ["Turn the resistor so the gold or silver band is on the right.", "The first two bands are digits: black 0, brown 1, red 2, orange 3, yellow 4, green 5, blue 6, violet 7, grey 8, white 9.", "The third band says how many zeros to add.", "The last band is the tolerance: gold ±5%, silver ±10%, brown ±1%."],
    formula: "value = (digit 1, digit 2) × 10^(band 3)",
    example: "Yellow, violet, red, gold = 4, 7, then 2 zeros = 4,700 Ω = 4.7 kΩ, ±5%.",
    links: [["🔍 Scan one with the camera", "#scanner"], ["🌈 Practise with the colour trainer", "#trainer"], ["📖 Lesson: colour codes", "#learn/b-colours"]] },
  { id: "current", tier: "basics", icon: "⚡", title: "Work out the current in a circuit",
    steps: ["Find the voltage across the part (V) and its resistance (R).", "Divide: current = voltage ÷ resistance.", "Multiply by 1,000 to get milliamps."],
    formula: "I = V ÷ R",
    example: "9 V across 1 kΩ: 9 ÷ 1,000 = 0.009 A = 9 mA.",
    links: [["✏️ Work it out on the whiteboard", "board:Ohm's law"], ["📖 Lesson: Ohm's law", "#learn/b-ohm"]] },
  { id: "led", tier: "basics", icon: "💡", title: "Pick the resistor for an LED",
    steps: ["Look up the LED's forward voltage: about 2 V for red, yellow and green, 3 V for blue and white.", "Pick a current: 10 mA is bright enough and safe (20 mA is the usual maximum).", "Take the LED's voltage off the supply, then divide by the current in amps.", "Choose the next standard resistor value up."],
    formula: "R = (supply − LED voltage) ÷ current",
    example: "Red LED on 5 V at 10 mA: (5 − 2) ÷ 0.010 = 300 Ω, so use 330 Ω.",
    links: [["🧪 See what happens with no resistor", "#sandbox"], ["✏️ Whiteboard formulas", "board:LED resistor"], ["📖 Lesson: LED resistors", "#learn/b-led"]] },
  { id: "battery", tier: "basics", icon: "🔋", title: "Choose a battery for a project",
    steps: ["Voltage: match what the parts need. 3.7 V LiPo for ESP32 boards (through the board's regulator), 9 V or 4 × AA (6 V) for simple circuits, 5 V USB power bank for Arduinos and LED strips.", "Current: add up what everything draws, in mA.", "Capacity: decide how many hours it must last, then multiply.", "Allow about 20% extra, because batteries never give their full label."],
    formula: "capacity (mAh) = current (mA) × hours ÷ 0.8",
    example: "A badge drawing 60 mA that must last 8 hours: 60 × 8 ÷ 0.8 = 600 mAh, so a 650 mAh or bigger LiPo.",
    links: [["✏️ Whiteboard formulas", "board:Batteries"], ["📖 Lesson: batteries and runtime", "#learn/b-battery"]] },
  { id: "power", tier: "basics", icon: "🔥", title: "Check a resistor won't overheat",
    steps: ["Work out the current through it (I = V ÷ R).", "Power = current squared × resistance.", "Most small resistors are rated ¼ W (0.25 W). Stay under half that to keep them cool."],
    formula: "P = I² × R  (or V × I, or V² ÷ R)",
    example: "9 V across 100 Ω: I = 0.09 A, P = 0.09² × 100 = 0.81 W. Far too much for a ¼ W resistor: it burns.",
    links: [["🧪 Watch one burn in the sandbox", "#sandbox"], ["📖 Lesson: power", "#learn/b-power"]] },
  { id: "combine", tier: "basics", icon: "🔗", title: "Make a value you don't have from two resistors",
    steps: ["In a line (series), resistances add.", "Side by side (parallel), the total is less than the smallest: multiply them, then divide by their sum."],
    formula: "series: R1 + R2 · parallel: (R1 × R2) ÷ (R1 + R2)",
    example: "Two 1 kΩ in parallel = 500 Ω. A 220 Ω and a 100 Ω in series = 320 Ω.",
    links: [["📖 Lesson: series", "#learn/b-series"], ["📖 Lesson: parallel", "#learn/b-parallel"]] },
  { id: "divider", tier: "basics", icon: "➗", title: "Get a lower voltage from a higher one (for a signal)",
    steps: ["Put two resistors in series from the supply to ground.", "Take the output from the middle.", "Only use this for signals: it can't power anything that draws real current. For power, use a regulator."],
    formula: "Vout = Vin × R2 ÷ (R1 + R2)   (R2 is the bottom one)",
    example: "5 V down to 3.3 V for an ESP32 input: R1 = 1 kΩ, R2 = 2 kΩ gives 3.33 V.",
    links: [["📖 Lesson: voltage dividers", "#learn/b-divider"]] },
  { id: "capv", tier: "parts", icon: "🥫", title: "Pick a capacitor",
    steps: ["Voltage rating: at least 1.5 × your supply (16 V for a 9 V circuit).", "Electrolytic capacitors have a stripe marking the − leg. Put it towards ground, or it can burst.", "For smoothing a chip's supply, use 100 nF right next to its power pin."],
    links: [["🧪 See a reversed capacitor burst", "#sandbox"], ["📖 Lesson: capacitors", "#learn/c-cap"]] },
  { id: "motor", tier: "parts", icon: "⚙️", title: "Drive a motor or a strip of lights from a board",
    steps: ["A board's pin can only give about 20 mA: never connect a motor straight to it.", "Use a logic-level MOSFET (AO3400, IRLZ44N) as a switch: the pin controls the gate, the MOSFET carries the current.", "For motors and relays, fit a diode across the coil (stripe to +) to soak up the spike when it switches off."],
    links: [["📖 Lesson: MOSFETs", "#learn/c-mosfet"], ["📖 Lesson: inductors and flyback", "#learn/c-ind"]] },
  { id: "regulator", tier: "parts", icon: "🔌", title: "Power a 3.3 V board from a bigger battery",
    steps: ["A linear regulator (AMS1117) turns the extra voltage into heat.", "Work out the heat. Over about 0.5 W, use a buck converter instead: it wastes far less."],
    formula: "heat (W) = (Vin − Vout) × current (A)",
    example: "9 V to 3.3 V at 200 mA: (9 − 3.3) × 0.2 = 1.14 W. Too hot: use a buck converter.",
    links: [["📖 Lesson: regulators", "#learn/c-zener"]] },
  { id: "adc", tier: "mcu", icon: "📊", title: "Turn a sensor reading into a voltage",
    steps: ["Boards measure voltages with an ADC (analogue-to-digital converter): it turns a voltage into a number.", "Find the biggest number it can give: 1023 on an Arduino Uno (10-bit), 4095 on an ESP32 (12-bit).", "Divide the reading by that, then multiply by the board's voltage."],
    formula: "voltage = reading ÷ max reading × board voltage",
    example: "An ESP32 reads 2048: 2048 ÷ 4095 × 3.3 = 1.65 V.",
    links: [["📖 Lesson: ADC", "#learn/m-adc"]] },
  { id: "pwm", tier: "mcu", icon: "🎚️", title: "Dim an LED or slow a motor with PWM",
    steps: ["PWM switches the pin fully on and off very fast.", "The duty cycle is the share of time it's on. The LED or motor 'sees' the average.", "On Arduino, analogWrite(pin, 0–255) sets it."],
    formula: "average voltage = duty cycle × supply",
    example: "analogWrite(9, 64) on 5 V: 64 ÷ 255 = 25% duty, an average of about 1.25 V.",
    links: [["📖 Lesson: PWM", "#learn/m-pwm"]] },
  { id: "pullup", tier: "mcu", icon: "🔘", title: "Wire a button so it reads reliably",
    steps: ["Connect the button between the pin and ground.", "Use pinMode(pin, INPUT_PULLUP): a resistor inside the chip holds the pin HIGH.", "Pressed reads LOW. Ignore changes for about 20 ms (debouncing), because the contacts bounce."],
    links: [["📖 Lesson: pull-ups and inputs", "#learn/m-pull"]] }
];

EB.screen("howto", function (root) {
  const { $$, esc } = EB;
  const ORDER = EB.COURSE.map((t) => t.id);
  function allowed() { return EB.guideTierIndex ? EB.guideTierIndex() : 1; }
  function cardHtml(h, open) {
    return `<details class="card howto" id="ht-${h.id}"${open ? " open" : ""}><summary>${h.icon} ${esc(h.title)}</summary>
      <ol>${h.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
      ${h.formula ? `<p class="formula-line"><b>${esc(h.formula)}</b></p>` : ""}
      ${h.example ? `<p class="hint">Example: ${esc(h.example)}</p>` : ""}
      <div class="row">${h.links.map(([label, href]) => href.startsWith("board:") ? `<button class="btn small ghost" data-ref="${esc(href.slice(6))}">${esc(label)}</button>` : `<a class="btn small ghost" href="${href}">${esc(label)}</a>`).join("")}</div></details>`;
  }
  function render() {
    const max = allowed(), want = location.hash.split("/")[1];
    const show = EB.HOWTO.filter((h) => ORDER.indexOf(h.tier) <= max || h.id === want);
    const hidden = EB.HOWTO.length - show.length;
    root.innerHTML = `<h1>🛟 How do I…?</h1>
      <p class="lead">Quick recipes for everyday jobs: what to do, the formula, a worked example, and where to practise.</p>
      ${EB.COURSE.filter((t) => show.some((h) => h.tier === t.id)).map((t) => `<h2>${t.icon} ${esc(t.name)}</h2>${show.filter((h) => h.tier === t.id).map((h) => cardHtml(h, h.id === want)).join("")}`).join("")}
      ${hidden ? `<p class="hint">🔒 ${hidden} more appear as you move through the guide, so new ideas arrive when you're ready for them.</p>` : ""}`;
    $$(".howto", root).forEach((el) => EB.gloss(el));
    $$("[data-ref]", root).forEach((b) => b.onclick = () => EB.Board.open("ref", b.dataset.ref));
    if (want) { const el = document.getElementById("ht-" + want); if (el) el.scrollIntoView({ block: "start" }); }
  }
  EB.onShow("howto", render);
});
