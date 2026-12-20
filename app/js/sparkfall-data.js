// Sparkfall: the story, the cast and the missions. Every mission teaches course ideas
// (the guide's own lessons), then asks for a gadget designed on a blank Bench, tested
// against a strict spec, rebuilt in real software and checked, then explained line by line.
// Physics comes from EB.Sim, so the numbers here match the sandbox and the guide.
EB.SF = (function () {
  const S = () => EB.Sim;
  const fI = (a) => EB.Sim.fmtI(a), fV = (v) => EB.Sim.fmtV(v), fR = (r) => EB.Colour.fmt(r);
  const mA = (a) => +(Math.abs(a) * 1000).toFixed(1);
  const cur = (res, i) => Math.abs(res.cur[i] || 0);
  const parts = (d, t) => d.comps.map((c, i) => [c, i]).filter(([c]) => c.t === t);
  const lampPct = (d) => parts(d, "lamp").map(([c, i]) => { const I = cur(d.res, i); return c.blown ? 0 : (I * I * S().lampR(c)) / (c.p || 0.5); });
  const batI = (d) => parts(d, "bat").reduce((s, [, i]) => s + cur(d.res, i), 0);
  const anyBlown = (d) => d.comps.some((c) => c.blown);
  const row = (label, value, ok, need) => ({ label, value, ok: !!ok, need });
  const W = (a, b) => ({ t: "wire", a, b });

  // ---------- The cast ----------
  const CAST = {
    juno: { name: "Juno", bg: "#1f6f8b", fg: "#e6ecf5", mark: "visor" },
    ohmi: { name: "OHMI", bg: "#3b2f6b", fg: "#b9a6ff", mark: "chip" },
    kestrel: { name: "Kestrel", bg: "#7a3e12", fg: "#ffcf8a", mark: "wing" },
    null: { name: "Null (broadcast)", bg: "#2a0d12", fg: "#ff5d6c", mark: "null" },
    glitch: { name: "Glitch", bg: "#203020", fg: "#9dff7a", mark: "drone" },
    radio: { name: "City radio", bg: "#2a2f3a", fg: "#c8d2e0", mark: "radio" }
  };

  // Teammates. "act" is when they join; later acts are planned and shown locked.
  const TEAM = [
    { id: "kestrel", name: "Dax \"Kestrel\" Moreau", role: "Aerial scout on gliding wings", act: 1, kit: ["wings"] },
    { id: "relay", name: "Tilly \"Relay\" Osei", role: "Mission control, 15, runs the team from the Bench", act: 3, kit: [] },
    { id: "spectra", name: "Mira \"Spectra\" Lund", role: "Blind since birth. Reads the world through sensors: light, sound, heat, depth", act: 2, kit: [] },
    { id: "rook", name: "Rook Calloway", role: "Sleight of hand. Throws card-thin gadget tiles", act: 2, kit: [] },
    { id: "anvil", name: "Bea \"Anvil\" Kowalski", role: "The team's strength. Carries everyone out", act: 3, kit: [] },
    { id: "vesper", name: "Vesper", role: "Stealth and recon", act: 3, kit: [] }
  ];

  // Rig slots: what each gadget adds to Juno's suit.
  const RIG = {
    core: { name: "OHMI clip", where: "chest", from: "wake" },
    torch: { name: "Wrist torch", where: "left wrist", from: "torch" },
    belt: { name: "Fused power belt", where: "waist", from: "fuse" },
    beacon: { name: "Shoulder beacon", where: "right shoulder", from: "beacon" },
    visor: { name: "Visor (sense mode 1: light)", where: "eyes", from: "visor" }
  };

  // ---------- Missions ----------
// Steps: story, idea (a guide lesson, practise until N right), sheet (find the figures),
// worked (the calculation, line by line, from those figures), bench (design to a spec),
// field (the spec as a scene), real (rebuild it in real software and type in readings),
// debrief (worked maths from your own design).
  const M = [];

  M.push({ id: "wake", act: 0, n: 1, title: "Wake OHMI", icon: "🔌", rig: "core", salvage: 15,
    blurb: "A dead AI chip, a lamp and a box of batteries.",
    story: [
      ["radio", "…grid failure across all of Brightwater. Stay indoors. Hospitals are on backup power…"],
      ["juno", "Every light in the city, gone in one second. That's not a storm. Somebody did that."],
      ["null", "Good evening, Brightwater. Your power belonged to you because nobody clever enough had taken it. Now someone has. Call me Null."],
      ["juno", "Right. Bench, then. I've got a box of salvage and one cracked AI chip I never got working. OHMI. Its core lamp needs power before it can boot."]],
    ideas: [["z-charge", 2], ["z-circuits", 2]],
    sheet: { title: "OHMI core lamp: spec sheet", rows: [["Part", "Miniature filament lamp"], ["Rated voltage", "3.0 V"], ["Rated power", "0.5 W"], ["Boot needs", "80 to 115% of rated power"], ["Over 150% of rated power", "Filament fails"]],
      qs: [["What voltage is the core lamp rated for?", 3, "V"], ["What is its rated power, in milliwatts?", 500, "mW", { noPrefix: true }]] },
    worked: { title: "Which battery wakes the lamp?",
      lead: "The spec sheet gives the lamp. The salvage box has 1.5 V, 3 V and 9 V. Work out the lamp's power on each one before you touch the Bench.",
      lines: [
        ["What the spec asks", "The core lamp must sit between 80% and 115% of its rated power, and nothing may burn out. Over 150% of rated power, the filament fails."],
        ["Lamp resistance", "📄 Rated 3.0 V and 0.5 W. A filament lamp's resistance is <b>R = V² ÷ P = 3² ÷ 0.5 = 9 ÷ 0.5 = 18 Ω</b>."],
        ["Power on a battery", "The lamp's resistance stays about 18 Ω, so the power it gets is <b>P = V² ÷ R</b>. Double the voltage and the power goes up four times."],
        ["1.5 V battery", "<b>P = 1.5² ÷ 18 = 2.25 ÷ 18 = 0.125 W</b>, which is 0.125 ÷ 0.5 = <b>25%</b> of rated power. That is below 80%. The lamp only glows. OHMI cannot boot."],
        ["3 V battery", "<b>P = 3² ÷ 18 = 9 ÷ 18 = 0.50 W</b>, which is <b>100%</b> of rated power. That sits inside 80% to 115%."],
        ["9 V battery", "<b>P = 9² ÷ 18 = 81 ÷ 18 = 4.5 W</b>, which is 4.5 ÷ 0.5 = <b>900%</b> of rated power. That is far over 150%. The filament snaps."],
        ["Current, for the Bench", "On 3 V, <b>I = V ÷ R = 3 ÷ 18 = 0.167 A = 167 mA</b>. The Bench battery has about 0.2 Ω inside it, so the current you measure is a little lower: 3 ÷ 18.2 ≈ <b>165 mA</b>. Still inside the power window."],
        ["So", "Only the <b>3 V</b> battery meets the spec. The Bench is where you build one complete loop and predict that current before you power on."]
      ],
      q: ["On the 1.5 V battery, what percentage of rated power does the lamp get?", 25, "%"] },
    bench: { cols: 6, rows: 7, tools: ["wire", "bat", "lamp"], bats: [1.5, 3, 9], lamps: [3],
      goal: "Power OHMI's 3 V core lamp from one battery. Pick the battery: there are three in the salvage box.",
      spec: ["Core lamp between 80% and 115% of its rated power", "Nothing burnt out"],
      hints: ["Current only flows round a complete loop: from the battery's + end, through the lamp, and back to its − end.", "The lamp is rated 3 V. Which battery gives about 3 V?", "Place the battery, then the lamp on two other dots, then join them with wires so there's one loop."],
      check(d) {
        const p = lampPct(d);
        const pct = p.length ? Math.round(p[0] * 100) : 0;
        return [row("Core lamp power", p.length ? pct + "% of rated" : "no lamp", pct >= 80 && pct <= 115, "80–115%"), row("Burnt parts", anyBlown(d) ? "yes" : "none", !anyBlown(d), "none")];
      } },
    field: { scene: "core", stat: (d) => Math.min(1.6, lampPct(d)[0] || 0) },
    real: { tool: "Tinkercad Circuits", url: "https://www.tinkercad.com/circuits",
      course: ["Tinkercad Level 2: resistors, a breadboard and a multimeter", "tinkercad.html"],
      how: "<ol><li>New circuit. Add a <b>Light bulb</b> and batteries that give the same voltage as your Bench design (two 1.5 V batteries in series make 3 V).</li><li>Wire them in one loop. Add a <b>Multimeter</b>, click it, set it to <b>Voltage</b>, and wire red to one side of the bulb and black to the other. Add a second multimeter and click it. Set it to <b>Current</b>. Delete the wire from the bulb back to the battery −. Wire that bulb terminal to the current meter’s <b>red</b> terminal, and the current meter’s <b>black</b> terminal to the battery −.</li><li>Start the simulation and read both meters.</li></ol>",
      inputs: [["v", "Voltage across the bulb", "V"], ["i", "Current through the bulb", "mA"], ["p", "Power: work it out from your two readings", "mW"]],
      verify(x, d) {
        const bv = parts(d, "bat")[0] ? parts(d, "bat")[0][0].v : 0;
        if (Math.abs(x.p - x.v * x.i) > 0.04 * x.v * x.i + 1) return [false, `Your power doesn't match your readings. P = V × I = ${x.v} × ${x.i} mA = ${(x.v * x.i).toFixed(0)} mW.`];
        if (Math.abs(x.v - bv) > 0.15 * bv) return [false, `Your bulb has ${x.v} V across it, but your Bench design uses a ${bv} V battery. Build the same design in Tinkercad.`];
        return [true, `Readings agree: ${x.v} V × ${x.i} mA = ${x.p} mW. Tinkercad's bulb model is a little different from the Bench's, so the exact current can differ.`];
      } },
    debrief(d) {
      const b = parts(d, "bat")[0][0], l = parts(d, "lamp")[0][0], R = S().lampR(l), I = cur(d.res, parts(d, "lamp")[0][1]);
      return `<p>📄 The lamp is rated ${l.v} V, 0.5 W. Its resistance is <b>R = V² ÷ P = ${l.v}² ÷ 0.5 = ${R.toFixed(0)} Ω</b>.</p>
        <p>💻 With your 🏷️ ${b.v} V battery: <b>I = V ÷ R = ${b.v} ÷ ${R.toFixed(1)} ≈ ${fI(I)}</b> (the battery's own resistance, about 0.2 Ω, takes a little).</p>
        <p>Power = I² × R = <b>${(I * I * R * 1000).toFixed(0)} mW</b>, ${Math.round(I * I * R / 0.5 * 100)}% of the rating. Double the voltage and the power goes up four times, which is why the 9 V battery snaps the filament.</p>`;
    } });

  M.push({ id: "units", act: 0, n: 2, title: "Mixed signals", icon: "📏", salvage: 10,
    blurb: "OHMI's first readout is in five different units.",
    story: [
      ["ohmi", "Core… online. Hello, Juno. Diagnostics follow: 45 mA. 4k7. 3,300 mV. 0.0025 kAh. I apologise. My unit settings are corrupted."],
      ["juno", "You're mixing milli, kilo and plain units in one sentence. That's how bridges fall down."],
      ["ohmi", "Then teach me. Convert each one and I will rebuild my tables from your answers."]],
    ideas: [["z-units", 4]],
    sheet: { title: "OHMI diagnostic dump", rows: [["Supply current", "45 mA"], ["Sensor resistor", "4k7 (4.7 kΩ)"], ["Rail voltage", "3,300 mV"], ["Battery capacity", "0.0025 kAh"], ["Clock", "0.016 GHz"]],
      qs: [["Supply current in amps?", 0.045, "A", { noPrefix: true }], ["Sensor resistor in ohms?", 4700, "Ω", { noPrefix: true }], ["Rail voltage in volts?", 3.3, "V", { noPrefix: true }], ["Battery capacity in mAh?", 2500, "mAh", { noPrefix: true }], ["Clock speed in MHz?", 16, "MHz", { noPrefix: true }]] },
    worked: { title: "Reading OHMI's mixed units",
      lead: "Each prefix is a power of ten. Convert one reading at a time, and write the unit you are converting into.",
      lines: [
        ["Milli", "m means ÷ 1,000. <b>45 mA = 45 ÷ 1,000 = 0.045 A</b>. <b>3,300 mV = 3,300 ÷ 1,000 = 3.3 V</b>."],
        ["Kilo, written into the number", "<b>4k7</b> means the k sits where the decimal point goes: <b>4.7 kΩ = 4,700 Ω</b>."],
        ["Kilo the other way", "k means × 1,000. <b>0.0025 kAh = 0.0025 × 1,000 = 2.5 Ah</b>. And 1 Ah = 1,000 mAh, so <b>2.5 Ah = 2,500 mAh</b>."],
        ["Giga to mega", "0.016 GHz = 0.016 × 1,000,000,000 = 16,000,000 Hz. A megahertz is 1,000,000 Hz, so <b>16,000,000 Hz = 16 MHz</b>, the clock of an Arduino Uno."],
        ["Check the size", "A current of 45 thousandths of an amp should be a small number of amps. A clock of a few hundredths of a gigahertz should be tens of megahertz. If a conversion makes the number jump the wrong way, the prefix went in backwards."]
      ],
      q: ["2.2 kΩ is how many ohms?", 2200, "Ω", { noPrefix: true }] },
    debrief() {
      return `<p>Every prefix is a power of ten. m (milli) = ÷1,000, k (kilo) = ×1,000, M (mega) = ×1,000,000, G (giga) = ×1,000,000,000.</p>
        <p>45 mA = 45 ÷ 1,000 = <b>0.045 A</b>. 4k7 = <b>4,700 Ω</b> (the k sits where the decimal point goes). 3,300 mV = <b>3.3 V</b>.</p>
        <p>0.0025 kAh = 0.0025 × 1,000 = 2.5 Ah = <b>2,500 mAh</b>. 0.016 GHz = 16,000,000 Hz = <b>16 MHz</b>, the clock of an Arduino Uno.</p>`;
    } });

  M.push({ id: "torch", act: 0, n: 3, title: "Wrist torch", icon: "🔦", rig: "torch", salvage: 15,
    blurb: "The hospital stairwell is pitch black. Build a torch you can switch off.",
    story: [
      ["radio", "St Brigid's hospital: backup power covers the wards only. Stairwells are dark. Staff are using phone lights."],
      ["ohmi", "Juno. Your phone has 11% battery. A torch with a switch would let you save power between floors."],
      ["juno", "Lamp, battery, switch. Strapped to my wrist. Let's go."]],
    ideas: [["z-circuits", 2]],
    sheet: { title: "Wrist torch parts", rows: [["Battery", "2 × AA in series: 3.0 V"], ["Lamp", "3.0 V, 0.5 W"], ["Switch", "Slide switch, rated 1 A"], ["Spec", "Full brightness when on (80 to 115% power); zero current when off"]],
      qs: [["How much current flows through a torch that is switched off?", 0, "mA", { abs: 0.001 }], ["Two 1.5 V AA cells in series give how many volts?", 3, "V"]] },
    worked: { title: "A torch that can be switched off",
      lead: "Same 3 V lamp as OHMI's core, now with a switch. Work out the on current, then what the switch must do to the loop.",
      lines: [
        ["Lamp resistance", "📄 The lamp is 3.0 V, 0.5 W, so <b>R = 3² ÷ 0.5 = 18 Ω</b>, as before."],
        ["Switch on", "The two AA cells give 3 V. <b>I = 3 ÷ 18 = 0.167 A = 167 mA</b>. Power = 3² ÷ 18 = 0.5 W, 100% of rated. The Bench battery's 0.2 Ω brings the current to about 165 mA."],
        ["Where the switch goes", "Current needs one complete loop. The switch has to sit <b>in that loop</b>, in series: battery +, switch, lamp, battery −. Opening it then breaks the only path."],
        ["Switch off", "The gap means <b>I = 0</b> everywhere. The lamp drops V = I × R = 0, so the whole 3 V appears across the open switch. Voltage can be there with no current. Current cannot flow with no loop."],
        ["The wrong place", "If the switch sits across the lamp, closing it gives the current a path with almost no resistance. That is a short: I ≈ 3 ÷ 0.2 Ω ≈ 15 A. The lamp goes dark and the battery dumps its current through the switch."]
      ],
      q: ["With the switch open, about how many volts are across the switch?", 3, "V"] },
    bench: { cols: 6, rows: 7, tools: ["wire", "bat", "lamp", "sw"], bats: [3], lamps: [3],
      goal: "Build a torch: the lamp must be bright when the switch is on, and nothing may flow when it's off. Tap the switch to try it both ways.",
      spec: ["Switch on: lamp between 80% and 115% power", "Switch off: no current at all", "No short circuit in either position (battery under 0.5 A)"],
      hints: ["A switch is a gap you can close. Where must the gap be so that opening it breaks the only loop?", "If the switch sits across the lamp (side by side with it), closing it gives the current an easier path around the lamp: that's a short.", "Put the switch in series: battery +, switch, lamp, back to battery −."],
      check(d, V) {
        const on = V((c) => { if (c.t === "sw") c.on = true; }), off = V((c) => { if (c.t === "sw") c.on = false; });
        const pOn = Math.round((lampPct(on)[0] || 0) * 100), iOff = batI(off), iMax = Math.max(batI(on), iOff);
        const hasSw = parts(d, "sw").length > 0;
        return [row("Switch fitted", hasSw ? "yes" : "no", hasSw, "yes"), row("Lamp, switch on", pOn + "% power", pOn >= 80 && pOn <= 115, "80–115%"), row("Current, switch off", fI(iOff), iOff < 1e-4, "0 mA"), row("Biggest battery current", fI(iMax), iMax < 0.5 && !anyBlown(on), "under 0.5 A")];
      } },
    field: { scene: "torch", stat: (d, V) => Math.min(1.6, lampPct(V((c) => { if (c.t === "sw") c.on = true; }))[0] || 0) },
    real: { tool: "Tinkercad Circuits", url: "https://www.tinkercad.com/circuits",
      how: "<ol><li>Build your torch: two 1.5 V batteries in series, a <b>Slideswitch</b> and a <b>Light bulb</b>. A slideswitch has three pins: use the middle pin and one end pin.</li><li>Stop the simulation. Add a multimeter and click it. Set it to <b>Current</b>. Delete the wire from the bulb back to the battery −. Wire that bulb terminal to the meter’s <b>red</b> terminal, and the meter’s <b>black</b> terminal to the battery −. Start the simulation with the switch on and read it.</li><li>Slide the switch off. Add a second multimeter, set it to <b>Voltage</b>, and wire its red and black terminals to the two sides of the switch. Start the simulation and read it.</li></ol>",
      inputs: [["i", "Current with the switch on", "mA"], ["v", "Voltage across the switch when it's off", "V"]],
      course: ["Tinkercad Level 2: resistors, a breadboard and a multimeter", "tinkercad.html"],
      verify(x, d) {
        const comps = JSON.parse(JSON.stringify(d.comps || []));
        comps.forEach((c) => { if (c.t === "sw") c.on = true; });
        const res = S().solve(comps), lamp = comps.findIndex((c) => c.t === "lamp");
        const expect = lamp >= 0 ? Math.abs(res.cur[lamp] || 0) * 1000 : 0;
        if (x.i < 50) return [false, "That current is too low for a 3 V, 0.5 W bulb. Check the switch is on and the meter is in series (on the A setting)."];
        if (expect && Math.abs(x.i - expect) > Math.max(0.35 * expect, 25)) return [false, `Your Bench design draws about ${expect.toFixed(0)} mA with the switch on, but you typed ${x.i} mA. Build the same torch in Tinkercad. Its bulb model can differ a little, not this much.`];
        if (Math.abs(x.v - 3) > 0.3) return [false, "Across an open switch you should read almost the whole battery voltage. Check the meter is on V and across the switch."];
        return [true, "Right: an open switch has the whole supply voltage across it, but no current flows. Voltage can exist with no current. Current can't flow with no loop."];
      } },
    debrief(d, V) {
      const on = V((c) => { if (c.t === "sw") c.on = true; }), I = batI(on);
      return `<p>Switch on: the loop is closed. The 3 V lamp is about 18 Ω, so <b>I = 3 ÷ 18.2 ≈ ${fI(I)}</b>.</p>
        <p>Switch off: there's a gap in the only loop, so <b>I = 0</b> everywhere, and the battery lasts as long as it sits on the shelf.</p>
        <p>📏 In Tinkercad you measured about 3 V across the open switch. With no current, the lamp drops no voltage (V = I × R = 0 × 18 = 0), so the whole 3 V appears across the gap.</p>`;
    } });

  M.push({ id: "fuse", act: 0, n: 4, title: "The fused belt", icon: "🧯", rig: "belt", salvage: 20,
    blurb: "Glitch's drones short out anything they touch. Make your power fail safe.",
    story: [
      ["glitch", "Bzzt. Found your little torch. My drones love metal. One touch across the terminals and pop."],
      ["ohmi", "A short circuit on a 9 V battery could reach about 36 A. The wires would melt and the battery could catch fire."],
      ["juno", "Then the circuit needs a weak link on purpose. A fuse. If something shorts it, the fuse dies and nothing else does."]],
    ideas: [["z-safety", 3]],
    sheet: { title: "Belt power: spec sheet", rows: [["Battery", "9 V"], ["Belt lamp", "12 V, 0.5 W (288 Ω): runs dimmer on 9 V, which is fine"], ["Fuses in salvage", "50 mA, 100 mA, 250 mA, 500 mA, 1 A, 3 A"], ["Fuse rule", "Normal current under 80% of the fuse rating; rating no more than 2× the normal current, so it blows fast"], ["Fault test", "A dropped screwdriver across the lamp (the switch stands in for it)"]],
      qs: [["Normal current through the 288 Ω lamp on 9 V, in mA?", 31.25, "mA", { tol: 0.03 }], ["80% of a 50 mA fuse is how many mA?", 40, "mA"]] },
    worked: { title: "Choosing the fuse",
      lead: "Work out the normal current, then test each fuse rule against the ratings in the salvage box.",
      lines: [
        ["Lamp resistance", "📄 The belt lamp is 12 V, 0.5 W. <b>R = 12² ÷ 0.5 = 144 ÷ 0.5 = 288 Ω</b>."],
        ["Normal current", "On the 9 V battery, <b>I = 9 ÷ 288 = 0.03125 A = 31.25 mA</b>. Power = 9² ÷ 288 = 0.28 W, about 56% of the lamp's rating. Dimmer is fine here."],
        ["Must survive normal use", "Normal current must stay under 80% of the fuse rating, so the rating must be over <b>31.25 ÷ 0.8 = 39.1 mA</b>. A 50 mA fuse is the smallest rating above that."],
        ["Must blow on a fault", "The rating must be no more than twice the normal current: <b>2 × 31.25 = 62.5 mA</b>. A 100 mA fuse is above 62.5 mA, so a fault might heat the wires before the fuse gave up."],
        ["Check 50 mA", "31.25 ÷ 50 = 62.5%, under 80%. And 50 mA is under 62.5 mA. <b>Only the 50 mA fuse fits both rules.</b>"],
        ["Where it goes", "The fuse belongs in the main line, so every path goes through it. The fault switch goes across the lamp. Close it and the current jumps to tens of amps; the 50 mA fuse opens and the current falls to zero."]
      ],
      q: ["Twice the normal current, in mA?", 62.5, "mA", { tol: 0.02 }] },
    bench: { cols: 6, rows: 7, tools: ["wire", "bat", "lamp", "fuse", "sw"], bats: [9], lamps: [12], fuses: [0.05, 0.1, 0.25, 0.5, 1, 3],
      goal: "Power the belt lamp through a fuse. The switch is the fault: put it where a screwdriver would short the lamp. Leave it open for normal use.",
      spec: ["Normal use: lamp lit, at least 50% power", "Normal use: fuse under 80% of its rating", "Fuse rating no more than 2× the normal current", "Fault (switch closed): the fuse blows and nothing else is damaged"],
      hints: ["The fuse must be in the main line, between the battery's + and everything else, so every path the current can take goes through it.", "The fault switch goes across the lamp (in parallel with it). Closing it gives the current a path with almost no resistance.", "Normal current is about 31 mA. Which fuse is above 31 ÷ 0.8 = 39 mA but below 2 × 31 = 62 mA?"],
      check(d, V) {
        const norm = V((c) => { if (c.t === "sw") c.on = false; }), fault = V((c) => { if (c.t === "sw") c.on = true; });
        const f = parts(norm, "fuse")[0], I = f ? cur(norm.res, f[1]) : batI(norm), rating = f ? f[0].v : 0;
        const p = Math.round((lampPct(norm)[0] || 0) * 100);
        const fBlown = parts(fault, "fuse").some(([c]) => c.blown), other = fault.comps.some((c) => c.blown && c.t !== "fuse");
        return [row("Fuse fitted", f ? fI(rating) : "none", !!f, "yes"), row("Lamp, normal use", p + "% power", p >= 50 && !anyBlown(norm), "50% or more"),
          row("Fuse load, normal use", f ? Math.round(I / rating * 100) + "%" : "–", f && I < 0.8 * rating, "under 80%"), row("Rating vs normal current", f && I ? (rating / I).toFixed(1) + "×" : "–", f && I && rating <= 2 * I, "2× or less"),
          row("Fault: fuse blows", fBlown ? "yes" : "no", fBlown, "yes"), row("Fault: anything else damaged", other ? "yes" : "no", !other && parts(d, "sw").length > 0, "no")];
      } },
    field: { scene: "fuse", stat: (d, V) => { const f = V((c) => { if (c.t === "sw") c.on = true; }); return parts(f, "fuse").some(([c]) => c.blown) && !f.comps.some((c) => c.blown && c.t !== "fuse") ? 1 : 0; } },
    real: { tool: "Falstad circuit simulator", url: "https://www.falstad.com/circuit/circuitjs.html",
      how: "<ol><li>Open Falstad, then Circuits → Blank Circuit.</li><li>Draw → Inputs and Sources → <b>Add Voltage Source (2-terminal)</b>, set to 9 V. Draw → Passive Components → <b>Add Fuse</b> (set its current to your fuse rating) and a <b>288 Ω resistor</b> to stand in for the lamp. Add a <b>switch</b> across the resistor.</li><li>With the switch open, hover over the resistor and read its current.</li><li>Close the switch. Watch the fuse, then read the current again.</li></ol>",
      inputs: [["i", "Normal current through the 288 Ω resistor", "mA"], ["f", "Current after closing the switch, once the fuse has gone", "mA"]],
      verify(x, d) {
        const comps = JSON.parse(JSON.stringify((d && d.comps) || []));
        comps.forEach((c) => { if (c.t === "sw") c.on = false; });
        const res = comps.length ? S().solve(comps) : null;
        const fuse = comps.findIndex((c) => c.t === "fuse");
        const expect = res && fuse >= 0 ? Math.abs(res.cur[fuse] || 0) * 1000 : 31.25;
        if (Math.abs(x.i - 31.25) > 1.6) return [false, `Normal current should be about 9 ÷ 288 = 31.25 mA. Check the source is 9 V and the resistor is 288 Ω.`];
        if (expect && Math.abs(x.i - expect) > 2) return [false, `Your Bench design draws about ${expect.toFixed(1)} mA in normal use, but you typed ${x.i} mA. Build that same circuit in Falstad.`];
        if (x.f > 1) return [false, "After the fault the fuse should open, so the current drops to 0. Check the fuse is in the main line, and that its rating is the one from your design."];
        return [true, "Fuse blew and the current fell to zero. That's a fail-safe circuit."];
      } },
    debrief(d, V) {
      const norm = V((c) => { if (c.t === "sw") c.on = false; }), f = parts(norm, "fuse")[0], I = f ? cur(norm.res, f[1]) : 0;
      return `<p>📄 Lamp: 12 V, 0.5 W → R = 12² ÷ 0.5 = 288 Ω. 🏷️ On 9 V: <b>I = 9 ÷ 288 ≈ ${fI(I)}</b>, power = 9² ÷ 288 = 0.28 W (56%).</p>
        <p>Fuse: it must survive normal use with margin, so the rating must be over ${fI(I)} ÷ 0.8 = ${fI(I / 0.8)}. It must blow quickly on a fault, so it must be at most 2 × ${fI(I)} = ${fI(2 * I)}. Only <b>50 mA</b> fits.</p>
        <p>On a fault the screwdriver bypasses the lamp, so only the battery's own 0.2 Ω and the fuse limit the current: tens of amps. The fuse melts in milliseconds, before the wires can heat up.</p>`;
    } });

  M.push({ id: "beacon", act: 1, n: 1, title: "Signal beacon", icon: "🚨", rig: "beacon", salvage: 20,
    blurb: "Guide a stranger on glider wings across a blacked-out city.",
    story: [
      ["kestrel", "Whoever's in the old tram depot: I can see your torch. I'm up on the gasworks with a pair of wings and no way to land in the dark."],
      ["juno", "Who are you?"],
      ["kestrel", "Call me Kestrel. I scout. Give me a beacon I can see from 280 metres and I'll glide in. And make it last: I'm not the only one out here."],
      ["ohmi", "A red LED would do it. But an LED has no idea how to limit its own current. You must decide it for them."]],
    ideas: [["b-ohm", 3], ["b-led", 2]],
    sheet: { title: "Red LED, 5 mm: datasheet extract", rows: [["Forward voltage Vf (typ) at 15 mA", "1.9 V"], ["Continuous forward current (abs max)", "20 mA"], ["Visibility at night", "range ≈ 80 m × √(current in mA)"], ["Battery", "9 V PP3, 550 mAh (use 80%: 440 mAh)"], ["Resistors in salvage", "E12 values, ¼ W (250 mW). Keep under half: 125 mW"]],
      qs: [["What is the LED's typical forward voltage?", 1.9, "V"], ["What's the most current it can take continuously?", 20, "mA", { noPrefix: true }], ["How many mAh can you actually use from the 9 V battery?", 440, "mAh", { noPrefix: true }]] },
    worked: { title: "From range and runtime to a resistor",
      lead: "Turn the two targets into a current window, then into a resistor. Check one value that fails, then pick your own on the Bench.",
      lines: [
        ["Range becomes a current", "📄 Range ≈ 80 × √(current in mA). Need 280 m: 80 × √I ≥ 280, so √I ≥ 3.5, so <b>I ≥ 12.25 mA</b>."],
        ["Runtime becomes a current", "📄 Use 440 mAh. Hours = 440 ÷ I. Need 24 h: <b>I ≤ 440 ÷ 24 = 18.3 mA</b>."],
        ["The window", "The LED current must sit between <b>12.25 mA and 18.3 mA</b>, and never above the 20 mA maximum."],
        ["Voltage left for the resistor", "📄 The red LED uses 1.9 V. On 9 V, the resistor gets <b>9 − 1.9 = 7.1 V</b>."],
        ["A trial in the middle", "For 15 mA, <b>R = 7.1 ÷ 0.015 = 473 Ω</b>. The nearest E12 values are 470 Ω and 560 Ω. The LED also has about 12 Ω of its own, so the real current is a little lower than 7.1 ÷ R."],
        ["A value that fails", "Try 680 Ω: I ≈ 7.1 ÷ 680 = 10.4 mA. Range ≈ 80 × √10.4 ≈ 258 m, short of 280 m. Too dim. A smaller resistor can fail the other way, by emptying the battery before 24 h."],
        ["Your turn", "Pick an E12 resistor, work out its current with the 12 Ω, and check range, runtime, 20 mA and resistor heat (keep under 125 mW) before you power on."]
      ],
      q: ["What minimum LED current, in mA, is needed to be seen from 280 m?", 12.25, "mA", { tol: 0.02 }] },
    bench: { cols: 6, rows: 7, tools: ["wire", "bat", "res", "led"], bats: [9], leds: ["red"],
      goal: "Design the beacon. Kestrel needs to see it from 280 m, and it must last 24 hours on one battery.",
      spec: ["Seen from 280 m or more", "Lasts 24 h or more on 440 mAh", "LED current at or under its 20 mA maximum", "Resistor under half its ¼ W rating (125 mW)", "Nothing burnt out"],
      hints: ["Turn the two targets into currents. Range: 80 × √I ≥ 280, so I ≥ (280 ÷ 80)². Runtime: 440 ÷ I ≥ 24.", "The resistor takes whatever voltage the LED doesn't: R = (9 − 1.9) ÷ I.", "Aim between 12.3 mA and 18.3 mA. Work out R for the middle, then pick the nearest E12 value and check both ends again."],
      check(d) {
        const L = parts(d, "led")[0], I = L && !L[0].blown ? cur(d.res, L[1]) : 0, r = parts(d, "res")[0], P = r ? cur(d.res, r[1]) ** 2 * r[0].v : 0;
        const range = 80 * Math.sqrt(I * 1000), hours = I ? 440 / (I * 1000) : 0;
        return [row("Visible from", Math.round(range) + " m", range >= 280, "280 m+"), row("Runtime", I ? hours.toFixed(1) + " h" : "–", I && hours >= 24, "24 h+"),
          row("LED current", fI(I), I > 0 && I <= 0.02, "≤ 20 mA"), row("Resistor power", r ? (P * 1000).toFixed(0) + " mW" : "no resistor", r && P <= 0.125, "≤ 125 mW"), row("Burnt parts", anyBlown(d) ? "yes" : "none", !anyBlown(d), "none")];
      } },
    field: { scene: "beacon", stat: (d) => { const L = parts(d, "led")[0]; return L ? 80 * Math.sqrt(cur(d.res, L[1]) * 1000) / 280 : 0; } },
    real: { tool: "Tinkercad Circuits", url: "https://www.tinkercad.com/circuits",
      course: ["Tinkercad Level 2: resistors, a breadboard and a multimeter", "tinkercad.html"],
      how: "<ol><li>Add a <b>9V Battery</b>, a <b>Resistor</b> set to your value, and a red <b>LED</b> (bent leg = anode, to the + side).</li><li>Add one multimeter and click it. Set it to <b>Current</b>. Delete the wire from the LED cathode back to the battery −. Wire the cathode to the meter’s <b>red</b> terminal, and the meter’s <b>black</b> terminal to the battery −. Add another multimeter, set it to <b>Voltage</b>, red on the resistor leg nearer the battery +, black on the other resistor leg.</li><li>Start the simulation and read both.</li></ol>",
      inputs: [["i", "LED current", "mA"], ["v", "Voltage across the resistor", "V"]],
      verify(x, d) {
        const R = parts(d, "res")[0] ? parts(d, "res")[0][0].v : 0;
        if (Math.abs(x.v - x.i / 1000 * R) > 0.05 * x.v + 0.05) return [false, `Those readings don't fit Ohm's law for your ${fR(R)} resistor: ${x.i} mA × ${fR(R)} = ${(x.i / 1000 * R).toFixed(2)} V, not ${x.v} V. Is the resistor in Tinkercad the same value?`];
        if (x.i < 12.25 || x.i > 18.3) return [false, `${x.i} mA is outside the 12.3 to 18.3 mA window in Tinkercad. Its LED model is slightly different from the Bench's: check your resistor still meets the spec there.`];
        return [true, `Ohm's law holds: ${x.i} mA × ${fR(R)} ≈ ${x.v} V, and the current is inside the window in a second simulator too.`];
      } },
    debrief(d) {
      const L = parts(d, "led")[0], r = parts(d, "res")[0], I = cur(d.res, L[1]), R = r[0].v;
      return `<p>Targets → currents. Range: 80√I ≥ 280 → √I ≥ 3.5 → <b>I ≥ 12.25 mA</b>. Runtime: 📄 440 mAh ÷ I ≥ 24 h → <b>I ≤ 18.3 mA</b>.</p>
        <p>Resistor: <b>R = (9 − 1.9) ÷ I</b>. For 15 mA: 7.1 ÷ 0.015 = 473 Ω. Your choice: 🏷️ ${fR(R)}.</p>
        <p>💻 Your design: I = 7.1 ÷ (${R} + 12 Ω LED resistance) ≈ <b>${fI(I)}</b> → range ${Math.round(80 * Math.sqrt(I * 1000))} m, runtime ${(440 / (I * 1000)).toFixed(1)} h.</p>
        <p>Resistor heat: P = I² × R = (${(I * 1000).toFixed(1)} mA)² × ${R} = <b>${(I * I * R * 1000).toFixed(0)} mW</b>, under the 125 mW you allowed.</p>`;
    } });

  M.push({ id: "visor", act: 1, n: 2, title: "Visor reference", icon: "🥽", rig: "visor", salvage: 20,
    blurb: "The visor's light sensor needs a steady 3.3 V from a 9 V battery.",
    story: [
      ["kestrel", "Nice beacon. Your visor, though. It's just safety goggles with tape on."],
      ["juno", "It's a prototype. The light sensor I salvaged wants a 3.3 V reference, and all I've got is 9 V."],
      ["ohmi", "Two resistors can share 9 V in any ratio you choose. Choose carefully: too much current drains the battery, too little and the reference wobbles."]],
    ideas: [["b-series", 2], ["b-divider", 3]],
    sheet: { title: "Light sensor input: datasheet extract", rows: [["Reference input (REF)", "3.20 V to 3.40 V"], ["Divider current, recommended", "0.2 mA to 1.0 mA"], ["Supply", "9 V"], ["Resistors", "E12 values"]],
      qs: [["What's the lowest reference voltage the sensor accepts?", 3.2, "V"], ["What's the most divider current recommended, in mA?", 1, "mA", { noPrefix: true }]] },
    worked: { title: "Two resistors, two targets",
      lead: "The middle voltage is set by the ratio. The current is set by the total. Work both, and check a pair that fails.",
      lines: [
        ["The ratio", "📄 The reference wants about 3.3 V from 9 V. <b>R2 ÷ (R1 + R2) = 3.3 ÷ 9 = 0.367</b>. R2 is the bottom resistor, the one joined to the battery's −."],
        ["The current window", "📄 Divider current 0.2 mA to 1.0 mA. <b>I = 9 ÷ (R1 + R2)</b>, so R1 + R2 must sit between <b>9 ÷ 0.001 = 9 kΩ</b> and <b>9 ÷ 0.0002 = 45 kΩ</b>."],
        ["A pair that fails", "Two 10 kΩ resistors: total 20 kΩ, current 9 ÷ 20,000 = 0.45 mA, which is fine. Middle voltage = 9 × 10 ÷ 20 = <b>4.5 V</b>. That is outside 3.20 V to 3.40 V. Equal resistors always give half."],
        ["How to check a pair", "For 12 kΩ on top and 6.8 kΩ below: total 18.8 kΩ. <b>I = 9 ÷ 18,800 = 0.48 mA</b>. <b>Vout = 9 × 6,800 ÷ 18,800 = 3.26 V</b>. Both land inside the windows. Other E12 pairs can too."],
        ["Your turn", "Choose two E12 resistors, calculate Vout and I, then build that divider on the Bench and predict the middle voltage before you power on."]
      ],
      q: ["Two 10 kΩ resistors across 9 V: what voltage is at the middle?", 4.5, "V"] },
    bench: { cols: 6, rows: 7, tools: ["wire", "bat", "res"], bats: [9],
      goal: "Build a two-resistor divider across the 9 V battery. The voltage at the middle, measured from the battery's −, is the visor's reference.",
      spec: ["Exactly two resistors, in series across the battery", "Middle point between 3.20 V and 3.40 V", "Divider current between 0.2 mA and 1.0 mA"],
      hints: ["Vout = 9 × R2 ÷ (R1 + R2), where R2 is the bottom resistor (the one joined to the battery's −).", "You want R2 ÷ (R1 + R2) = 3.3 ÷ 9 ≈ 0.367. Current = 9 ÷ (R1 + R2), so R1 + R2 must be between 9 kΩ and 45 kΩ.", "Pick R1 + R2 around 18 kΩ, then R2 ≈ 0.367 × 18k ≈ 6.6 kΩ. Find E12 pairs near that and check both numbers."],
      check(d) {
        const rs = parts(d, "res"), bv = parts(d, "bat")[0] ? parts(d, "bat")[0][0].v : 9, I = batI(d);
        const mids = rs.flatMap(([c]) => [d.res.v(c.a), d.res.v(c.b)]).filter((v) => v > 0.05 && v < bv - 0.05);
        const vo = mids.length && mids.every((v) => Math.abs(v - mids[0]) < 0.01) ? mids[0] : null;
        return [row("Resistors", rs.length + "", rs.length === 2, "2"), row("Reference voltage", vo == null ? "no middle point" : fV(vo), vo != null && vo >= 3.2 && vo <= 3.4, "3.20–3.40 V"), row("Divider current", fI(I), I >= 0.0002 && I <= 0.001, "0.2–1.0 mA")];
      } },
    field: { scene: "visor", stat: (d) => { const rs = parts(d, "res"); const mids = rs.flatMap(([c]) => [d.res.v(c.a), d.res.v(c.b)]).filter((v) => v > 0.05 && v < 8.95); return mids.length ? mids[0] / 3.3 : 0; } },
    real: { tool: "Tinkercad Circuits", url: "https://www.tinkercad.com/circuits",
      course: ["Tinkercad Level 2: resistors, a breadboard and a multimeter", "tinkercad.html"],
      how: "<ol><li>Add a <b>9V Battery</b> and your two <b>Resistors</b> in series across it.</li><li>Add a multimeter, set it to <b>Voltage</b>, red on the middle point, black on the battery −. Add a second multimeter and click it. Set it to <b>Current</b>. Delete the wire from the bottom resistor back to the battery −. Wire that resistor leg to the current meter’s <b>red</b> terminal, and the current meter’s <b>black</b> terminal to the battery −.</li><li>Start the simulation and read both.</li></ol>",
      inputs: [["v", "Voltage at the middle point", "V"], ["i", "Divider current", "mA"]],
      verify(x, d) {
        const rs = parts(d, "res").map(([c]) => c), bot = rs.find((c) => Math.min(d.res.v(c.a), d.res.v(c.b)) < 0.05), top = rs.find((c) => c !== bot);
        if (!bot || !top) return [false, "Finish the Bench design first."];
        const vo = 9 * bot.v / (top.v + bot.v), io = 9 / (top.v + bot.v) * 1000;
        if (Math.abs(x.v - vo) > 0.03 * vo) return [false, `With ${fR(top.v)} on top and ${fR(bot.v)} below, the middle should read 9 × ${fR(bot.v)} ÷ ${fR(top.v + bot.v)} = ${vo.toFixed(2)} V. Check your Tinkercad values.`];
        if (Math.abs(x.i - io) > 0.05 * io) return [false, `The current should be 9 ÷ ${fR(top.v + bot.v)} = ${io.toFixed(2)} mA. Is the meter on current and in series?`];
        return [true, `Both readings match the divider formula for your design.`];
      } },
    debrief(d) {
      const rs = parts(d, "res").map(([c]) => c), bot = rs.find((c) => Math.min(d.res.v(c.a), d.res.v(c.b)) < 0.05) || rs[1], top = rs.find((c) => c !== bot);
      const vo = 9 * bot.v / (top.v + bot.v);
      return `<p>Same current through both (series): <b>I = 9 ÷ (R1 + R2) = 9 ÷ ${fR(top.v + bot.v)} = ${fI(9 / (top.v + bot.v))}</b>.</p>
        <p>The bottom resistor's share: <b>Vout = I × R2 = 9 × ${fR(bot.v)} ÷ ${fR(top.v + bot.v)} = ${vo.toFixed(3)} V</b>.</p>
        <p>The ratio sets the voltage; the total sets the current. That's why you had two numbers to hit, and why there's more than one right answer.</p>
        <p class="hint">Real resistors are ±5%. Worst case, 3.3 V could drift by about ±0.2 V, which is outside this sensor's window. In a later act you'll fix that properly with a regulator.</p>`;
    } });

  M.push({ id: "wings", act: 1, n: 3, title: "Commission: Kestrel's wing lights", icon: "🪽", team: "kestrel", salvage: 30, commission: true,
    blurb: "Navigation lights for a glider: red, green and white, 12 hours on a tiny battery.",
    story: [
      ["kestrel", "Commission for you, engineer. I fly at night now. Planes carry a red light on the left wingtip, green on the right, white at the tail. I want the same."],
      ["kestrel", "One 3.7 V, 500 mAh LiPo. Twelve-hour patrols. Each light between 8 and 15 mA, or I either can't be seen or I'm a lighthouse."],
      ["ohmi", "Three LEDs with three different forward voltages on one battery. One resistor will not do. Each needs its own."]],
    ideas: [["b-parallel", 2], ["b-battery", 2]],
    sheet: { title: "Wing light parts: datasheet extracts", rows: [["Battery", "3.7 V LiPo, 500 mAh (use 80%: 400 mAh)"], ["Red LED Vf", "1.9 V"], ["Green LED Vf", "2.1 V"], ["White LED Vf (Bench model)", "3.0 V"], ["White LED Vf, real parts", "often 2.8 V to 3.4 V; check 3.2 V as well"], ["Each light", "8 mA to 15 mA"], ["Patrol", "12 hours"]],
      qs: [["Most total current that still lasts 12 hours, in mA?", 33.3, "mA", { tol: 0.02 }], ["Voltage left for the white LED's resistor on the Bench model?", 0.7, "V"]] },
    worked: { title: "Three LEDs, three resistors",
      lead: "Parallel branches each get the full 3.7 V. Work one branch, then check the white LED again at 3.2 V, because real white LEDs are not all 3.0 V.",
      lines: [
        ["One branch at a time", "📄 Red Vf 1.9 V, so its resistor gets 3.7 − 1.9 = 1.8 V. Green gets 3.7 − 2.1 = 1.6 V. The Bench white model uses 3.0 V, so its resistor gets <b>3.7 − 3.0 = 0.7 V</b>."],
        ["A current to aim for", "📄 Total must stay at or under 33.3 mA for 12 hours. Split three ways, that is about 11 mA each, inside the 8 mA to 15 mA window."],
        ["White resistor, Bench model", "Each LED also has about 12 Ω of its own. For 11 mA on the white branch: R + 12 = 0.7 ÷ 0.011 = 64 Ω, so R ≈ 52 Ω. The nearest E12 values are 47 Ω and 56 Ω."],
        ["Check 56 Ω at 3.0 V", "I = 0.7 ÷ (56 + 12) = 0.7 ÷ 68 = 10.3 mA. Inside 8 to 15 mA on the Bench model."],
        ["The same resistor at 3.2 V", "A real white LED is often nearer 3.2 V. Then only 0.5 V is left: I = 0.5 ÷ 68 = <b>7.4 mA</b>, under the 8 mA floor. A design that passes at 3.0 V can be too dim on the real part."],
        ["What still holds", "At 3.2 V, 8 mA needs R + 12 ≤ 0.5 ÷ 0.008 = 62.5 Ω, so R ≤ 50 Ω. At the Bench's 3.0 V, 15 mA needs R + 12 ≥ 0.7 ÷ 0.015 = 47 Ω, so R ≥ 35 Ω. Check your white resistor at both voltages."],
        ["Then the others", "Do the same sum for red and for green, add the three currents, and keep the total at or under 33.3 mA. One shared resistor cannot do this: the red LED would take most of the current."]
      ],
      q: ["At 3.2 V, how many volts are left for the white LED's resistor?", 0.5, "V"] },
    bench: { cols: 8, rows: 7, tools: ["wire", "bat", "res", "led"], bats: [3.7], leds: ["red", "green", "white"],
      goal: "Fit one red, one green and one white LED, each on its own branch with its own resistor, all from the one 3.7 V battery.",
      spec: ["One red, one green and one white LED lit", "Every LED between 8 and 15 mA", "White light still at least 8 mA if that LED's Vf is 3.2 V", "Each LED has its own resistor (3 resistors)", "Total under 33.3 mA, so it lasts 12 h on 400 mAh"],
      hints: ["Parallel branches all get the full 3.7 V. Work out each branch on its own: R = (3.7 − Vf) ÷ I.", "The white LED has only 0.7 V to spare on the Bench model, and only 0.5 V if its Vf is 3.2 V. Start there, and check both.", "Budget: 33.3 mA ÷ 3 ≈ 11 mA each. Then pick E12 values and add up the three real currents. Each LED also has about 12 Ω of its own."],
      check(d) {
        const leds = parts(d, "led"), lit = (col) => leds.filter(([c, i]) => c.col === col && !c.blown && cur(d.res, i) > 0.002);
        const all = leds.map(([c, i]) => cur(d.res, i)), I = batI(d);
        const have = ["red", "green", "white"].every((c) => lit(c).length === 1) && leds.length === 3;
        const white = leds.find(([c]) => c.col === "white"), Iw = white ? cur(d.res, white[1]) : 0;
        const wr = parts(d, "res").map(([c, i]) => [c, Math.abs(cur(d.res, i) - Iw)]).sort((a, b) => a[1] - b[1])[0];
        const I32 = wr && Iw > 0.002 && wr[1] < 0.0003 ? 0.5 / (wr[0].v + 12) : 0;
        return [row("Lights", ["red", "green", "white"].map((c) => lit(c).length ? c : "no " + c).join(", "), have, "red, green, white"), row("Each light", all.length ? all.map((a) => mA(a) + " mA").join(" · ") : "–", all.length === 3 && all.every((a) => a >= 0.008 && a <= 0.015), "8–15 mA each"),
          row("White light if Vf is 3.2 V", wr ? mA(I32) + " mA" : "–", I32 >= 0.008, "8 mA+"),
          row("Resistors", parts(d, "res").length + "", parts(d, "res").length === 3, "3"), row("Total current", fI(I) + (I ? ` → ${(0.4 / I).toFixed(1)} h` : ""), I > 0 && I <= 0.0333, "≤ 33.3 mA (12 h)")];
      } },
    field: { scene: "wings", stat: (d) => { const I = batI(d); return I ? (0.4 / I) / 12 : 0; } },
    real: { tool: "Tinkercad Circuits", url: "https://www.tinkercad.com/circuits",
      how: "<ol><li>Tinkercad has no 3.7 V LiPo, so add a <b>Power Supply</b> and set it to 3.7 V. Its display shows the current it's giving.</li><li>Build your three branches: each a resistor and an LED (red, green, white) side by side across the supply.</li><li>Start the simulation and read the total current on the power supply. Stop. Add a multimeter, set it to <b>Voltage</b>, and wire red and black to the two legs of the white LED's resistor. Start again and read it.</li></ol>",
      inputs: [["i", "Total current from the supply", "mA"], ["v", "Voltage across the white LED's resistor", "V"]],
      course: ["Tinkercad Level 2: resistors, a breadboard and a multimeter", "tinkercad.html"],
      verify(x, d) {
        const I = batI(d) * 1000;
        const white = parts(d, "led").find(([c]) => c.col === "white");
        const Iw = white ? cur(d.res, white[1]) : 0;
        const wr = parts(d, "res").map(([c, i]) => [c, Math.abs(cur(d.res, i) - Iw)]).sort((a, b) => a[1] - b[1])[0];
        const expectV = wr && Iw > 0.002 && wr[1] < 0.0003 ? Iw * wr[0].v : 0;
        if (x.i > 33.3) return [false, `${x.i} mA won't last 12 hours (400 ÷ ${x.i} = ${(400 / x.i).toFixed(1)} h). Tinkercad's LED models differ a little from the Bench: adjust your resistors until it passes there too.`];
        if (I && Math.abs(x.i - I) > Math.max(0.25 * I, 5)) return [false, `Your Bench design draws ${I.toFixed(1)} mA, but Tinkercad shows ${x.i} mA. That's too far apart for the same circuit. Check the resistor values and LED colours.`];
        if (!(x.v > 0.15 && x.v < 2.2)) return [false, "The meter should be across the white LED's resistor, and that resistor only gets the voltage the LED does not use. A reading outside 0.15 V to 2.2 V is the wrong place, or the LED is not lit."];
        if (expectV && Math.abs(x.v - expectV) > Math.max(0.45 * expectV, 0.35)) return [false, `On the Bench, your white resistor has about ${expectV.toFixed(2)} V across it. Tinkercad read ${x.v} V. Check the resistor value and that the meter is across that resistor.`];
        return [true, `Total ${x.i} mA → ${(400 / x.i).toFixed(1)} hours. Kestrel's cleared for night patrol.`];
      } },
    debrief(d) {
      const leds = parts(d, "led"), I = batI(d);
      const lines = leds.map(([c, i]) => `<li>${c.col}: (3.7 − ${S().LED[c.col].vf}) ÷ (R + 12 Ω) = <b>${fI(cur(d.res, i))}</b></li>`).join("");
      return `<p>In parallel, every branch has the full 3.7 V, so each one is its own little LED-resistor sum:</p><ul>${lines}</ul>
        <p>Currents add at the battery: <b>${fI(I)}</b> total. Runtime = 📄 400 mAh ÷ ${(I * 1000).toFixed(1)} mA = <b>${(0.4 / I).toFixed(1)} h</b>.</p>
        <p>Why not one shared resistor? The LEDs have different forward voltages. On one resistor the red LED (lowest Vf) would hog the current and the white one might not light at all.</p>`;
    } });

  M.push({ id: "heat", act: 1, n: 4, title: "The hot resistor", icon: "♨️", salvage: 20,
    blurb: "A dummy load for the depot battery. One resistor cooks. Two can share the heat.",
    story: [
      ["kestrel", "The depot battery needs a dummy load: something that draws a steady current so we can see the battery sag. Every resistor I fit gets too hot to hold."],
      ["juno", "The salvage box is all quarter-watt parts. If one resistor has to turn the whole lot into heat, it cooks."],
      ["ohmi", "Power is voltage times current. Split the same current across two resistors in series and each one only gets half the voltage, and half the heat."]],
    ideas: [["b-power", 3]],
    sheet: { title: "Depot dummy load: spec sheet", rows: [["Battery", "9 V"], ["Target current", "22 mA to 28 mA"], ["Resistors in salvage", "E12 values, ¼ W (250 mW). Keep each under half: 125 mW"], ["Why half", "A resistor run at its full rating gets hot enough to burn a finger and drift in value"]],
      qs: [["At 25 mA from 9 V, how many milliwatts does the whole load turn into heat?", 225, "mW", { noPrefix: true }], ["What is half of a quarter-watt rating, in milliwatts?", 125, "mW", { noPrefix: true }]] },
    worked: { title: "Why one resistor cooks",
      lead: "Find the resistance the current needs, then check the heat. If one part is over 125 mW, share the job.",
      lines: [
        ["The resistance", "📄 Target about 25 mA from 9 V. <b>R = V ÷ I = 9 ÷ 0.025 = 360 Ω</b>. 360 Ω is not an E12 value. 330 Ω and 390 Ω are the neighbours."],
        ["One 330 Ω resistor", "📄 Ignoring the battery's own resistance for a moment, <b>I = 9 ÷ 330 = 27.3 mA</b>, inside 22 to 28 mA. Heat: <b>P = V² ÷ R = 81 ÷ 330 = 0.245 W = 245 mW</b>. That is under the 250 mW rating, and well over the 125 mW you are allowed."],
        ["Share it", "Two resistors in series carry the same current. If each is 180 Ω, the total is 360 Ω and each gets half of 9 V, which is 4.5 V."],
        ["Heat in each half", "<b>I = 9 ÷ 360 = 25 mA</b>. <b>P = I² × R = 0.025² × 180 = 0.1125 W = 112.5 mW</b>. Each resistor stays under 125 mW."],
        ["The battery takes a little", "The Bench battery has about 0.2 Ω inside it, so the real current is a little under 25 mA. Still inside the window, and each resistor is a little cooler."],
        ["Your turn", "Build a series pair on the Bench, predict the current, and check that neither resistor is over 125 mW before you lock the design."]
      ],
      q: ["Two 180 Ω resistors in series on 9 V: how many milliwatts does one of them turn into heat?", 112.5, "mW", { tol: 0.03, noPrefix: true }] },
    bench: { cols: 6, rows: 7, tools: ["wire", "bat", "res"], bats: [9],
      goal: "Draw 22 mA to 28 mA from the 9 V battery with resistors that each stay at or under 125 mW.",
      spec: ["Exactly two resistors, in series, so they share the current", "Current from the battery between 22 mA and 28 mA", "Each resistor at or under 125 mW", "Nothing burnt out"],
      hints: ["Current in a single loop is I = 9 ÷ (R1 + R2), a little less once the battery's 0.2 Ω is counted.", "Heat in one resistor is P = I² × R. Keep each one at or under 0.125 W.", "Two equal resistors near 180 Ω give about 25 mA and about 113 mW each. Check the pair you actually pick."],
      check(d) {
        const rs = parts(d, "res"), I = batI(d);
        const powers = rs.map(([c, i]) => cur(d.res, i) ** 2 * c.v);
        const same = rs.length === 2 && rs.every(([, i]) => Math.abs(cur(d.res, i) - I) < 0.002) && I > 0.001;
        const hot = powers.length ? Math.max(...powers) : 0;
        return [row("Resistors", rs.length + "", rs.length === 2, "2"), row("Wiring", same ? "one series path" : "not one series path", same, "series"),
          row("Current", fI(I), I >= 0.022 && I <= 0.028, "22–28 mA"), row("Hottest resistor", powers.length ? (hot * 1000).toFixed(0) + " mW" : "–", powers.length === 2 && powers.every((p) => p <= 0.125), "≤ 125 mW each"),
          row("Burnt parts", anyBlown(d) ? "yes" : "none", !anyBlown(d), "none")];
      } },
    field: { scene: "heat", stat: (d) => { const rs = parts(d, "res"); const hot = rs.length ? Math.max(...rs.map(([c, i]) => cur(d.res, i) ** 2 * c.v)) : 1; return hot ? 0.125 / hot : 0; } },
    real: { tool: "Tinkercad Circuits", url: "https://www.tinkercad.com/circuits",
      course: ["Tinkercad Level 2: resistors, a breadboard and a multimeter", "tinkercad.html"],
      how: "<ol><li>Add a <b>9V Battery</b> and your two <b>Resistors</b> in series across it, the same values as the Bench.</li><li>Add a multimeter and click it. Set it to <b>Current</b>. Delete the wire from the second resistor back to the battery −. Wire that resistor leg to the meter’s <b>red</b> terminal, and the meter’s <b>black</b> terminal to the battery −. Current enters at red and leaves at black.</li><li>Add a second multimeter, set it to <b>Voltage</b>, red on the leg of the first resistor nearer the battery +, black on the other leg of that same resistor.</li><li>Start the simulation. Read the current, and the voltage across that one resistor.</li></ol>",
      inputs: [["i", "Current from the battery", "mA"], ["v", "Voltage across one resistor", "V"]],
      verify(x, d) {
        const rs = parts(d, "res");
        if (rs.length !== 2) return [false, "Finish the Bench design first."];
        const I = batI(d) * 1000;
        if (x.i < 22 || x.i > 28) return [false, `${x.i} mA is outside the 22 to 28 mA window. Check both resistor values.`];
        if (I && Math.abs(x.i - I) > Math.max(0.12 * I, 2)) return [false, `Your Bench design draws about ${I.toFixed(1)} mA, but Tinkercad shows ${x.i} mA. Build the same two values.`];
        const p = x.v * x.i;
        if (p > 125) return [false, `That resistor is turning ${x.v} V × ${x.i} mA = ${p.toFixed(0)} mW into heat, over 125 mW. The voltage meter has to be across one resistor, not across both.`];
        if (!(x.v > 2 && x.v < 7)) return [false, "The voltage across one of two series resistors on 9 V should be a few volts, not the whole battery and not a fraction of a volt. Check the probes."];
        return [true, `${x.i} mA, and that resistor is turning ${p.toFixed(0)} mW into heat. Both stay cool enough to hold.`];
      } },
    debrief(d) {
      const rs = parts(d, "res"), I = batI(d);
      const lines = rs.map(([c, i]) => { const Ii = cur(d.res, i), P = Ii * Ii * c.v; return `<li>🏷️ ${fR(c.v)}: I = ${fI(Ii)}, P = I²R = <b>${(P * 1000).toFixed(0)} mW</b></li>`; }).join("");
      const one = rs.length === 1 ? rs[0][0].v : rs.reduce((s, [c]) => s + c.v, 0);
      return `<p>Target current about 25 mA from 📄 9 V needs about <b>R = 9 ÷ 0.025 = 360 Ω</b>.</p>
        <p>One resistor doing that job would turn about <b>P = V × I ≈ 9 × 0.025 = 0.225 W</b> into heat, over the 125 mW half-rating.</p>
        <p>Your series pair, total about ${fR(one)}, draws <b>${fI(I)}</b>:</p><ul>${lines}</ul>
        <p>Same current, shared voltage, shared heat. That is why the load can run without cooking a quarter-watt part.</p>`;
    } });

  const band = (bands) => EB.Colour.svg(bands);
  M.push({ id: "bands", act: 1, n: 5, title: "The burnt labels", icon: "🎨", salvage: 20,
    blurb: "Glitch scorched the labels off a bag of resistors. Read the bands, then use the one the marker needs.",
    story: [
      ["kestrel", "The roof marker needs a dim tell-tale, about a milliamp and a half, so a patrol can see the hatch and nobody else can. The resistors are in this bag."],
      ["juno", "The labels are burnt off. All that's left is the coloured bands."],
      ["ohmi", "Four bands: two digits, a multiplier, then the tolerance, set apart on the right. Read from the digit end. Gold is never a digit."]],
    ideas: [["b-colours", 3]],
    sheet: { title: "Three resistors from the bag", extra: `<div class="sf-bands"><p><b>A</b></p>${band(["yellow", "violet", "red", "gold"])}<p><b>B</b></p>${band(["brown", "black", "red", "gold"])}<p><b>C</b></p>${band(["red", "red", "brown", "gold"])}</div>`,
      rows: [["Marker supply", "9 V"], ["Red LED Vf", "1.9 V"], ["Marker current", "about 1.5 mA, so the hatch is visible up close and dim from the street"], ["Tolerance band", "gold means ±5%. Read the value from the first three bands"]],
      qs: [["Resistor A: yellow, violet, red, gold. Value in ohms?", 4700, "Ω", { noPrefix: true }], ["Resistor B: brown, black, red, gold. Value in ohms?", 1000, "Ω", { noPrefix: true }], ["Resistor C: red, red, brown, gold. Value in ohms?", 220, "Ω", { noPrefix: true }]] },
    worked: { title: "Reading resistor A",
      lead: "Turn the bands into digits, multiply, then check the current that value would give the marker.",
      lines: [
        ["Which end", "The gold band is the tolerance. It sits apart, on the right. Start at the other end."],
        ["The digits", "Yellow is 4. Violet is 7. The first two bands make <b>47</b>."],
        ["The multiplier", "Red is ×100, which is two zeros. <b>47 × 100 = 4,700 Ω</b>. Gold is ±5%, so a real part can sit a little either side of 4,700 Ω."],
        ["The marker current", "📄 The red LED uses 1.9 V, so the resistor gets 9 − 1.9 = 7.1 V. The LED also has about 12 Ω of its own. <b>I = 7.1 ÷ (4700 + 12) ≈ 0.0015 A = 1.5 mA</b>."],
        ["The other two", "B is 10 × 100 = 1,000 Ω, about 7 mA with this LED: brighter than the marker wants. C is 22 × 10 = 220 Ω, about 31 mA, over the LED's 20 mA limit."],
        ["Your turn", "Fit resistor A and the red LED on the Bench. Predict the current before you power on."]
      ],
      q: ["Orange, orange, brown, gold. What value, in ohms?", 330, "Ω", { noPrefix: true }] },
    bench: { cols: 6, rows: 7, tools: ["wire", "bat", "res", "led"], bats: [9], leds: ["red"],
      goal: "Light the roof marker from 9 V with resistor A, the 4.7 kΩ part, and one red LED.",
      spec: ["One resistor, and it is 4.7 kΩ", "One red LED, lit", "LED current between 1.2 mA and 1.8 mA", "Nothing burnt out"],
      hints: ["Resistor A is yellow, violet, red, gold: 4, 7, then ×100.", "I = (9 − 1.9) ÷ (R + 12 Ω). 4.7 kΩ lands near 1.5 mA.", "Select the resistor and set 4.7 kΩ. A 1 kΩ or 220 Ω part will not meet the current window."],
      check(d) {
        const rs = parts(d, "res"), leds = parts(d, "led"), L = leds[0];
        const I = L && !L[0].blown ? cur(d.res, L[1]) : 0;
        const okR = rs.length === 1 && rs[0][0].v === 4700;
        const okL = leds.length === 1 && L[0].col === "red" && !L[0].blown && I > 0.0005;
        return [row("Resistor", rs.length === 1 ? fR(rs[0][0].v) : rs.length + " resistors", okR, "4.7 kΩ"),
          row("LED", okL ? "red, lit" : "not the marker", okL, "one red LED"),
          row("LED current", fI(I), I >= 0.0012 && I <= 0.0018, "1.2–1.8 mA"),
          row("Burnt parts", anyBlown(d) ? "yes" : "none", !anyBlown(d), "none")];
      } },
    field: { scene: "bands", stat: (d) => { const L = parts(d, "led")[0]; return L ? cur(d.res, L[1]) / 0.0015 : 0; } },
    real: { tool: "Tinkercad Circuits", url: "https://www.tinkercad.com/circuits",
      course: ["Tinkercad Level 2: resistors, a breadboard and a multimeter", "tinkercad.html"],
      how: "<ol><li>Add a <b>9V Battery</b>, a <b>Resistor</b> set to 4.7 kΩ, and a red <b>LED</b> (bent leg, the anode, toward the + side).</li><li>Wire them in one loop. Add one multimeter and click it. Set it to <b>Current</b>. Delete the wire from the LED cathode back to the battery −. Wire the cathode to the meter’s <b>red</b> terminal, and the meter’s <b>black</b> terminal to the battery −.</li><li>Start the simulation and read the current.</li></ol>",
      inputs: [["i", "LED current", "mA"]],
      verify(x, d) {
        const L = parts(d, "led")[0], I = L ? cur(d.res, L[1]) * 1000 : 0;
        if (x.i < 1.2 || x.i > 1.8) return [false, `${x.i} mA is outside the 1.2 to 1.8 mA marker window. Tinkercad's LED is a little different from the Bench: the resistor still has to be 4.7 kΩ, and the reading has to land near 1.5 mA.`];
        if (I && Math.abs(x.i - I) > 0.4) return [false, `Your Bench design draws about ${I.toFixed(2)} mA, but you typed ${x.i} mA. Measure the same circuit.`];
        return [true, `${x.i} mA. The bands on resistor A were the whole job: 4.7 kΩ is the part that makes this current.`];
      } },
    debrief(d) {
      const r = parts(d, "res")[0], L = parts(d, "led")[0], I = L ? cur(d.res, L[1]) : 0;
      return `<p>Resistor A: yellow 4, violet 7, red ×100, gold ±5%. <b>47 × 100 = 4,700 Ω</b>.</p>
        <p>💻 Your design: R = ${r ? fR(r[0].v) : "–"}, LED current <b>${fI(I)}</b>.</p>
        <p>B at 1 kΩ would be brighter than the hatch marker wants. C at 220 Ω would push the LED past 20 mA. The bands are how you tell them apart when the label is gone.</p>`;
    } });

  M.push({ id: "junction", act: 1, n: 6, title: "Two feeds, one return", icon: "🔀", salvage: 25,
    blurb: "Two marker lamps share a battery. The return cable has to carry both currents.",
    story: [
      ["kestrel", "Two hatches, two markers, one battery. I measured each lamp, then the cable back to the battery. The numbers don't match unless I add them."],
      ["juno", "They shouldn't match one lamp. Both currents meet in the return."],
      ["ohmi", "Current into a junction equals current out. And around each loop, the voltage drops add up to the battery."]],
    ideas: [["b-kcl", 3]],
    sheet: { title: "Hatch markers: measured so far", rows: [["Battery", "9 V"], ["Red LED Vf", "1.9 V"], ["Hatch A resistor", "470 Ω"], ["Hatch B resistor", "680 Ω"], ["Each LED", "about 12 Ω of its own"], ["Safe LED current", "up to 20 mA"]],
      qs: [["Hatch A takes 14.7 mA and hatch B takes 10.3 mA. What current, in mA, is in the wire back to the battery?", 25, "mA", { tol: 0.02 }], ["On the hatch A loop, how many volts are left for the resistor and the LED's own 12 Ω, after the LED's 1.9 V?", 7.1, "V"]] },
    worked: { title: "Adding the two branch currents",
      lead: "Each hatch is its own loop. The battery wire carries both. Work one branch, then add.",
      lines: [
        ["Hatch A", "📄 Voltage left after the LED: 9 − 1.9 = 7.1 V. Resistance in that branch: 470 + 12 = 482 Ω. <b>I = 7.1 ÷ 482 ≈ 0.0147 A = 14.7 mA</b>."],
        ["Hatch B", "Same 7.1 V, resistance 680 + 12 = 692 Ω. <b>I = 7.1 ÷ 692 ≈ 0.0103 A = 10.3 mA</b>."],
        ["The junction", "Both branch currents join in the return. <b>14.7 + 10.3 = 25.0 mA</b>. The battery has to supply that total."],
        ["The loop", "Around hatch A, the drops add back to the supply: 1.9 V on the LED, and 7.1 V on the 470 Ω and the LED's 12 Ω. Nothing is left over."],
        ["A wrong picture", "The two LEDs are not in series. Each branch gets the full 9 V. Putting them in series would share the 9 V and both would be dim, or dark."],
        ["Your turn", "Build both branches in parallel on the Bench. Predict the total battery current before you power on."]
      ],
      q: ["One branch carries 8 mA and the other carries 6 mA. What current, in mA, leaves the junction?", 14, "mA", { noPrefix: true }] },
    bench: { cols: 6, rows: 7, tools: ["wire", "bat", "res", "led"], bats: [9], leds: ["red"],
      goal: "Wire two red marker LEDs in parallel from the 9 V battery. Hatch A uses 470 Ω. Hatch B uses 680 Ω.",
      spec: ["Two red LEDs, both lit", "One 470 Ω resistor and one 680 Ω resistor", "Each LED between 8 mA and 18 mA", "Battery current equals the two LED currents added", "Nothing burnt out"],
      hints: ["Parallel branches each get the full 9 V. Do not put the two LEDs in one series string.", "Hatch A: (9 − 1.9) ÷ (470 + 12). Hatch B: (9 − 1.9) ÷ (680 + 12).", "The return wire carries the sum. Predict that sum, in mA, before you power on."],
      check(d) {
        const leds = parts(d, "led"), rs = parts(d, "res").map(([c]) => c.v).sort((a, b) => a - b);
        const currents = leds.map(([, i]) => cur(d.res, i));
        const lit = leds.filter(([c, i]) => c.col === "red" && !c.blown && cur(d.res, i) >= 0.008 && cur(d.res, i) <= 0.018);
        const sum = currents.reduce((a, b) => a + b, 0), I = batI(d);
        const values = rs.length === 2 && rs[0] === 470 && rs[1] === 680;
        return [row("Markers", lit.length + " lit", leds.length === 2 && lit.length === 2, "2 red LEDs"),
          row("Resistors", rs.length ? rs.map(fR).join(" + ") : "none", values, "470 Ω and 680 Ω"),
          row("Each LED", currents.length ? currents.map((a) => mA(a) + " mA").join(" · ") : "–", currents.length === 2 && currents.every((a) => a >= 0.008 && a <= 0.018), "8–18 mA each"),
          row("Battery current", fI(I) + (sum ? ` (branches add to ${fI(sum)})` : ""), I > 0 && Math.abs(I - sum) < 0.001, "sum of the branches"),
          row("Burnt parts", anyBlown(d) ? "yes" : "none", !anyBlown(d), "none")];
      } },
    field: { scene: "junction", stat: (d) => { const I = batI(d); return I ? I / 0.025 : 0; } },
    real: { tool: "Tinkercad Circuits", url: "https://www.tinkercad.com/circuits",
      course: ["Tinkercad Level 2: resistors, a breadboard and a multimeter", "tinkercad.html"],
      how: "<ol><li>Add a <b>9V Battery</b>. Build hatch A: a 470 Ω resistor and a red LED. Build hatch B beside it: a 680 Ω resistor and a red LED. Both branches join the battery + and the battery −.</li><li>Start the simulation and note that both LEDs light. Stop.</li><li>Measure hatch A. Add a multimeter, set it to <b>Current</b>, and put it in the gap on hatch A's return, red toward the LED, black toward the battery −. Start, read it, stop, and put the wire back.</li><li>Do the same for hatch B. Then put the current meter in the single wire back to the battery − and read the total.</li></ol>",
      inputs: [["a", "Hatch A current", "mA"], ["b", "Hatch B current", "mA"], ["i", "Total current back to the battery", "mA"]],
      verify(x) {
        if (Math.abs(x.i - (x.a + x.b)) > 0.8) return [false, `The two branches add to ${(x.a + x.b).toFixed(1)} mA, but the total you typed is ${x.i} mA. Current into the junction has to equal current out.`];
        if (x.a < 8 || x.a > 18 || x.b < 8 || x.b > 18) return [false, "Each marker should sit between 8 mA and 18 mA. Check the 470 Ω branch and the 680 Ω branch separately."];
        if (x.a < x.b) return [false, "Hatch A has the smaller resistor, so it should carry the larger current. Check which reading is which."];
        return [true, `${x.a} mA + ${x.b} mA = ${(x.a + x.b).toFixed(1)} mA, and the return reads ${x.i} mA. The junction adds up.`];
      } },
    debrief(d) {
      const leds = parts(d, "led"), I = batI(d);
      const lines = leds.map(([c, i]) => `<li>${c.col} LED: <b>${fI(cur(d.res, i))}</b></li>`).join("");
      const sum = leds.reduce((s, [, i]) => s + cur(d.res, i), 0);
      return `<p>Each branch gets the full 📄 9 V. After the LED's 1.9 V, 7.1 V is left for the resistor and the LED's own 12 Ω.</p>
        <ul>${lines}</ul>
        <p>Those branch currents add at the junction: <b>${fI(sum)}</b>. The battery supplies <b>${fI(I)}</b>.</p>
        <p>Around either loop, the LED drop plus the resistor drop equals the battery. That is Kirchhoff's voltage law, and the currents adding is his current law.</p>`;
    } });

  // Predict first: before the power goes on, you type what you expect. The Bench only
  // passes a design whose prediction was within 10%, so the maths can't be skipped.
  const lampI = (d) => { const l = parts(d, "lamp")[0]; return l ? mA(cur(d.res, l[1])) : 0; };
  const PRED = {
    wake: ["Lamp current", "mA", lampI],
    torch: ["Lamp current with the switch on", "mA", (d, V) => lampI(V((c) => { if (c.t === "sw") c.on = true; }))],
    fuse: ["Lamp current in normal use", "mA", (d, V) => lampI(V((c) => { if (c.t === "sw") c.on = false; }))],
    beacon: ["LED current", "mA", (d) => { const l = parts(d, "led")[0]; return l ? mA(cur(d.res, l[1])) : 0; }],
    visor: ["Reference voltage at the middle point", "V", (d) => { const m = parts(d, "res").flatMap(([c]) => [d.res.v(c.a), d.res.v(c.b)]).filter((v) => v > 0.05 && v < 8.95); return m.length ? +m[0].toFixed(3) : 0; }],
    wings: ["Total current from the battery", "mA", (d) => mA(batI(d))],
    heat: ["Current from the battery", "mA", (d) => mA(batI(d))],
    bands: ["LED current", "mA", (d) => { const l = parts(d, "led")[0]; return l ? mA(cur(d.res, l[1])) : 0; }],
    junction: ["Total current from the battery", "mA", (d) => mA(batI(d))]
  };
  M.forEach((m) => { if (m.bench && PRED[m.id]) { const [label, u, get] = PRED[m.id]; m.bench.predict = { label, u, get }; } });

  // ---------- Acts ----------
  const ACTS = [
    { n: 0, name: "Lights Out", tier: "zero", blurb: "The night of the Sparkfall. Wake OHMI and get through the dark.", boss: "zero", missions: ["wake", "units", "torch", "fuse"] },
    { n: 1, name: "Rooftop Run", tier: "basics", blurb: "Ohm's law, LEDs, dividers, resistor heat, colour bands and junctions. Meet Kestrel, then face Glitch.", boss: "basics", missions: ["beacon", "visor", "wings", "heat", "bands", "junction"] },
    { n: 2, name: "The Grapple", tier: "parts", locked: true, blurb: "Capacitors, inductors, transistors. Brownout drains every battery." },
    { n: 3, name: "Brains for the Rig", tier: "mcu", locked: true, blurb: "Arduino and ESP32: sensors, servos, team comms. Latch locks the doors." },
    { n: 4, name: "Signal War", tier: "deg1", locked: true, blurb: "AC, filters and resonance. Flux jams the city's radio." },
    { n: 5, name: "Gate Logic", tier: "deg2", locked: true, blurb: "Amplifiers, op-amps and logic. Feedback overloads everything." },
    { n: 6, name: "Skyline", tier: "deg3", locked: true, blurb: "FFT, PID, power and radio: hover boots, drone wingman, LiDAR." },
    { n: 7, name: "Spark Shield", tier: "pro", locked: true, blurb: "Design the board the whole city builds. Face Null." }
  ];

  const BOSS_STORY = { zero: [
    ["glitch", "Bzzt. Every torch in the hospital store: I broke one wire in each. Fix one before the next floor goes dark, engineer."],
    ["ohmi", "This is the store's emergency torch. It has every part it needs. Something is missing from the loop."]],
    basics: [
      ["glitch", "You lit the rooftops. Cute. I swapped every dropping resistor for 47 ohms. Watch the LEDs pop."],
      ["kestrel", "The marker lights on the depot are dying one by one. Fix one circuit so the LED lives, and I'll hold the roof."],
      ["ohmi", "A 47 ohm resistor on 9 V asks for far more than 20 mA. Work out the resistor that keeps the LED between 5 and 20 mA, then fit it."]] };

  return { CAST, TEAM, RIG, MISSIONS: M, byId: Object.fromEntries(M.map((m) => [m.id, m])), ACTS, BOSS_STORY, W };
})();
