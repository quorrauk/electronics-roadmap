// Degree, Year 1: Devices, Power and Communications (eight units). Step format: see maths-data.js.
(function () {
  const M = EB.M, G = EB.DEGREE, eng = (x, u) => M.eng(x, u), r3 = (x) => M.round(x, 3);
  const sum = "🧮 worked out", part = "🏷️ on the part", known = "📏 a constant of nature", pick = "🎯 your choice";
  const calc = (q, a, unit, working, more) => Object.assign({ kind: "calc", q, a, unit, tol: 0.03, working }, more || {});
  const plain = (q, a, unit, working, more) => Object.assign({ kind: "plain", q, a, unit, tol: 0.03, working }, more || {});
  const choice = (q, options, answer, why) => ({ kind: "choice", q, options, answer, why });
  const recap = (ids) => `<p class="hint">Rusty? Go back to ${ids.map(([id, t]) => `<a href="${G.mathsHref(id)}">${t}</a>`).join(" or ")} first.</p>`;
  const lab = (id, title, html) => ({ t: "card", title: `Lab: ${title}`, html: `${html}<p><a class="btn" href="${G.buildHref(id)}">🛠️ Open the step-by-step build</a></p><p class="hint">Make your prediction before you build. Come back here with your reading.</p>` });
  const practice = { t: "practice", title: "Problem sheet" };
  const VT = 0.0259;

  // ---------- Unit 1 ----------
  G.add("dpc", 1, {
    icon: "⚛️", summary: "Why some materials conduct, how a pinch of another element changes silicon, and why blue LEDs need more volts than red ones.",
    formulas: [
      { f: "Photon energy (eV) = 1240 ÷ wavelength (nm)", says: "Shorter waves carry more energy.", ex: "465 nm (blue) → 2.67 eV" },
      { f: "n × p = nᵢ²", says: "More electrons means fewer holes.", ex: "Silicon: nᵢ is about 10¹⁰ in each cm³" },
      { f: "conductivity = q × n × mobility", says: "How many carriers, and how easily they move.", ex: "10¹⁶ /cm³ × 1,200 cm²/Vs → 1.9 S/cm" }],
    steps: [
      { t: "card", title: "Energy bands", html: `<p>In a solid, electrons can only have certain energies, and those come in <b>bands</b>. The top full one is the <b>valence band</b>. The empty one above it is the <b>conduction band</b>. Between them there's a <b>gap</b> where no electron can be.</p><ul><li><b>Metal:</b> no gap. Electrons move freely.</li><li><b>Insulator:</b> a big gap. Nothing gets across.</li><li><b>Semiconductor:</b> a small gap, 1.1 eV in silicon. A few electrons make it, and we can control how many.</li></ul>`,
        how: "One electronvolt (eV) is the energy an electron gets from 1 volt. It's a tiny unit made for tiny things: 1.6 × 10⁻¹⁹ J.",
        q: choice("Silicon conducts better when it's hot. Why?", ["The atoms move apart", "More electrons get enough energy to cross the gap", "The gap closes"], 1, "In a metal it's the other way round: heat only makes the atoms get in the way more.") },
      { t: "card", title: "Holes", html: `<p>When an electron leaves the valence band, it leaves an empty seat: a <b>hole</b>. A neighbour moves into the seat, and so the hole moves the other way. We treat it as a real, <b>positive</b> particle.</p><p>Current in a semiconductor is electrons going one way plus holes going the other.</p>`,
        q: choice("Which way do holes move in an electric field?", ["The same way as electrons", "Toward the negative side", "They don't move"], 1, "They act as positive charges, so they go to the negative side.") },
      { t: "card", title: "Doping", html: `<p>Pure silicon hardly conducts. Swap one atom in a million for <b>phosphorus</b>, which brings a spare electron, and you get <b>N-type</b>. Use <b>boron</b>, which is one short, and you get holes: <b>P-type</b>.</p><p>The product n × p always stays at nᵢ² (10²⁰ per cm⁶ in silicon). So if doping gives you 10¹⁶ electrons, only 10⁴ holes are left.</p>`,
        q: choice("N-type silicon has spare electrons. Is a lump of it negatively charged?", ["Yes", "No"], 1, "Each phosphorus atom also brings one extra proton. The lump is neutral. Its spare electrons are free to move, and that's the only change.") },
      { t: "worked", title: "Worked example: how much better does it conduct?", lines: [
        ["Silicon doped with 10¹⁶ phosphorus atoms per cm³", pick], ["Electron mobility at that doping: about 1,200 cm²/Vs", part], ["Conductivity = q × n × mobility = 1.6 × 10⁻¹⁹ × 10¹⁶ × 1,200 = <b>1.9 S/cm</b>", sum], ["Pure silicon: about 4 × 10⁻⁶ S/cm", part], ["So one phosphorus atom for every 5 million silicon atoms makes it <b>nearly half a million times</b> better", sum]] },
      { t: "card", title: "Light and the gap", html: `<p>When an electron falls back across the gap, it can give off its energy as one <b>photon</b>. The size of the gap sets the colour. That's an LED.</p><p>energy in eV = 1240 ÷ wavelength in nm</p><p>To push electrons up that high, the supply has to give each one about that much energy. So the forward voltage goes with the colour. (Silicon itself loses the energy as heat, so there are no silicon LEDs in the shops.)</p>`,
        q: plain("What's the energy of a red photon, 620 nm, in electronvolts?", 2, "", "1240 ÷ 620 = <b>2.0 eV</b>.") },
      { t: "build", title: "Build it: wavelength from the gap", spec: { target: "nm", unit: "", vars: { Eg: { v: 2.48, u: "", show: "2.48 (eV)" } }, numbers: ["1240"], solution: "1240 ÷ Eg", placeholder: "1240 / Eg", why: "500 nm: a blue-green. Choosing the mix of gallium, indium and nitrogen sets the gap, and so the colour." } },
      { t: "card", title: "Fault finding: the odd one out", html: `<p>You connect a red and a white LED side by side to one resistor. The red one is bright and the white one is dark.</p>`,
        q: choice("Is the white LED broken?", ["Yes", "No, the red one holds the voltage at about 1.8 V and the white one needs about 2.8 V", "It's in backwards"], 1, "Parts in parallel share one voltage. Give each LED its own resistor.") },
      lab("deg-v1", "colour against voltage", `<p>Measure five LEDs at the same small current and plot volts against photon energy. The slope gives you your own estimate of Planck's constant.</p>`),
      { t: "measure", id: "v", ask: "What forward voltage did you measure on the blue LED?", unit: "V", min: 2.2, max: 3.3 },
      { t: "compare", label: "blue LED", pred: () => 2.67, meas: (v) => v.v, unit: "V", explain: "The photon has 2.67 eV at 465 nm. At a small current, LEDs often sit a little below that, because heat gives the electrons some help. At 20 mA they're above it, because of the resistance inside." },
      practice],
    gens: [
      () => { const nm = M.pick([405, 465, 525, 590, 625, 850, 940]); return plain(`What's the photon energy at ${nm} nm, in electronvolts?`, 1240 / nm, "", `1240 ÷ ${nm} = <b>${r3(1240 / nm)} eV</b>.`); },
      () => { const e = M.pick([1.12, 1.42, 1.9, 2.26, 2.7, 3.4]); return plain(`A material has a gap of ${e} eV. What wavelength does it give off, in nm?`, 1240 / e, "", `1240 ÷ ${e} = <b>${r3(1240 / e)} nm</b>.`); },
      () => { const n = M.pick([14, 15, 16, 17]); return plain(`Silicon has nᵢ² = 10²⁰. It's doped with 10^${n} donors per cm³. There are 10 to the power of what holes per cm³?`, 20 - n, "", `20 − ${n} = <b>${20 - n}</b>.`, { tol: 0.001 }); },
      () => { const n = M.pick([1, 2, 5, 10]), mu = M.pick([400, 800, 1200]); return plain(`${n} × 10¹⁶ carriers per cm³ with a mobility of ${mu} cm²/Vs. Conductivity in S/cm? (q = 1.6 × 10⁻¹⁹)`, 1.6e-3 * n * mu, "", `1.6 × 10⁻¹⁹ × ${n} × 10¹⁶ × ${mu} = <b>${r3(1.6e-3 * n * mu)} S/cm</b>.`); },
      () => { const [q, a, w] = M.pick([["Phosphorus in silicon", 0, "It has one more outer electron than silicon."], ["Boron in silicon", 1, "It's one electron short, and that makes a hole."], ["Arsenic in silicon", 0, "It has five outer electrons, as phosphorus does."]]); return choice(`${q} makes which type?`, ["N-type", "P-type"], a, w); }
    ] });

  // ---------- Unit 2 ----------
  G.add("dpc", 2, {
    icon: "🌡️", summary: "What happens where P meets N, why current goes one way, and how a 2p diode measures temperature.",
    formulas: [
      { f: "V(bi) = (kT ÷ q) × ln(Na × Nd ÷ nᵢ²)", says: "The hill that builds itself at the junction.", ex: "10¹⁶ and 10¹⁷ → 0.77 V" },
      { f: "I = I₀ × (e^(V ÷ nV<sub>T</sub>) − 1), V<sub>T</sub> = 25.9 mV at 27 °C", says: "The diode equation.", ex: "60 mV more → 10 times the current (n = 1)" },
      { f: "dV ÷ dT ≈ −2 mV per °C", says: "At a steady current, a warm diode needs less voltage.", ex: "20 °C warmer → 42 mV less" }],
    steps: [
      { t: "card", title: "Where P meets N", html: `<p>At the join, electrons spread into the P side and fill holes. They leave fixed charges behind: positive on the N side, negative on the P side. Those push back harder and harder until the spreading stops.</p><p>What's left is a thin layer with no free carriers, the <b>depletion layer</b>, and a built-in voltage hill across it.</p>`,
        q: choice("What does a depletion layer with a charge on each side remind you of?", ["A resistor", "A capacitor", "A coil"], 1, "Two charged sides with an insulator between them. Every diode has a capacitance, and it shrinks as reverse voltage widens the gap. Radios tune with this.") },
      { t: "card", title: "Forward and reverse", html: `<p><b>Forward</b> (+ to the P side): you lower the hill. Each bit you lower it lets through several times more carriers, so the current grows <b>exponentially</b>.</p><p><b>Reverse:</b> you raise the hill. Only a tiny leakage gets through, until the field is strong enough to break it down.</p>`,
        q: choice("Why does a diode have no exact “turn-on voltage”?", ["It does, 0.7 V", "The current is an exponential, so it depends on how much current you call “on”", "Diodes are badly made"], 1, "At 1 µA it's about 0.4 V and at 1 A nearly 1 V. We say 0.6 or 0.7 because most circuits run at milliamps.") },
      { t: "worked", title: "Worked example: ten times the current", lines: [
        ["For more than about 0.1 V, the −1 doesn't matter: I = I₀ × e^(V ÷ nV<sub>T</sub>)", ""], ["Ten times the current: e^(ΔV ÷ nV<sub>T</sub>) = 10", ""], ["ΔV = nV<sub>T</sub> × ln 10 = n × 25.9 mV × 2.303", sum], ["n = 1: <b>60 mV</b>. A 1N4148 has n of about 1.75: <b>104 mV</b>", part], ["So from 1 mA to 1 A, three times ten, a good diode's voltage only rises by about 0.2 to 0.3 V, plus what its own resistance adds", sum]] },
      { t: "ask", q: calc("A diode with n = 1 carries 1 mA at 0.60 V. What's its voltage at 100 mA? (60 mV for each ten times.)", 0.72, "V", "100 mA is ten times ten: 0.60 + 2 × 0.06 = <b>0.72 V</b>.", { tol: 0.01 }) },
      { t: "card", title: "Warm diodes need less", html: `<p>Heat gives more carriers enough energy to climb the hill, so I₀ roughly doubles for every 10 °C. Keep the current steady and the voltage has to <b>fall</b>, by about <b>2 mV for each °C</b>.</p><p>It's a nuisance in amplifiers and a gift for thermometers. Your computer's processor measures its own temperature this way.</p>`,
        q: calc("A diode reads 562 mV at 20 °C and loses 2.1 mV per °C. What does it read at 40 °C?", 0.52, "V", "562 − 20 × 2.1 = <b>520 mV</b>.", { tol: 0.01 }) },
      { t: "build", title: "Build it: volts into degrees", spec: { target: "T", unit: "", vars: { T0: { v: 20, u: "", show: "20 (°C)" }, V0: { v: 562, u: "", show: "562 (mV)" }, V: { v: 541, u: "", show: "541 (mV)" } }, numbers: ["2.1"], solution: "T0 + (V0 − V) ÷ 2.1", placeholder: "T0 + (V0 - V) / 2.1", why: "30 °C. The voltage went down by 21 mV, and each 2.1 mV is one degree." } },
      { t: "card", title: "Fault finding: thermal runaway", html: `<p>Two identical power diodes share a big current in parallel. After a minute, one is burning hot and the other is cool.</p>`,
        q: choice("What happened?", ["The cool one is broken", "The slightly warmer one needed less voltage, took more current, and got warmer still", "The current is AC"], 1, "It feeds itself. Small resistors in series with each diode share the current out again. MOSFETs behave better: they resist more when they're warm.") },
      lab("deg-v2", "a diode thermometer", `<p>Simulate a diode at eight temperatures. Then let an Arduino read a real one, warm it with your fingers and see tenths of a degree.</p>`),
      { t: "measure", id: "s", ask: "In LTspice, how many millivolts did the diode lose between 20 °C and 30 °C?", unit: "", min: 15, max: 27 },
      { t: "compare", label: "mV lost in 10 °C", pred: () => 21.1, meas: (v) => v.s, unit: "", explain: "About 2.1 mV per °C. The exact value depends on the current and on the diode, so a real thermometer needs one known temperature to start from." },
      practice],
    gens: [
      () => { const v = M.pick([0.55, 0.6, 0.65]), k = M.int(1, 3); return calc(`A diode (60 mV for each ten times) carries 1 mA at ${v} V. What's its voltage at ${10 ** k} mA?`, v + 0.06 * k, "V", `${v} + ${k} × 0.06 = <b>${r3(v + 0.06 * k)} V</b>.`, { tol: 0.01 }); },
      () => { const t = M.pick([5, 10, 15, 25, 40]); return calc(`A diode loses 2 mV per °C. It warms by ${t} °C. How far does its voltage fall?`, t * 2e-3, "V", `${t} × 2 = <b>${t * 2} mV</b>.`); },
      () => { const d = M.pick([10, 21, 42, 63]); return plain(`A diode thermometer's voltage falls by ${d} mV, at 2.1 mV per °C. How much warmer is it, in °C?`, d / 2.1, "", `${d} ÷ 2.1 = <b>${r3(d / 2.1)} °C</b>.`); },
      () => { const a = M.pick([15, 16, 17]), b = M.pick([15, 16, 17, 18]), v = VT * Math.log(10) * (a + b - 20); return calc(`A junction has Na = 10^${a} and Nd = 10^${b} per cm³, with nᵢ² = 10²⁰. What's the built-in voltage at 27 °C?`, v, "V", `0.0259 × ln(10^${a + b - 20}) = <b>${r3(v)} V</b>.`); },
      () => { const n = M.pick([1, 1.5, 1.75, 2]); return calc(`A diode has n = ${n}. How many volts for ten times the current, at 27 °C?`, n * VT * Math.LN10, "V", `${n} × 25.9 mV × 2.303 = <b>${eng(n * VT * Math.LN10, "V")}</b>.`); },
      () => { const c = M.pick([10, 20, 30, 40]); return plain(`A diode's leakage doubles every 10 °C. It warms by ${c} °C. How many times bigger is the leakage?`, 2 ** (c / 10), "", `2^${c / 10} = <b>${2 ** (c / 10)}</b>.`, { tol: 0.001 }); }
    ] });

  // ---------- Unit 3 ----------
  G.add("dpc", 3, {
    icon: "☀️", summary: "A solar cell is a diode that light pushes backwards. Find its best operating point, and how a tracker stays there.",
    formulas: [
      { f: "I = I<sub>light</sub> − I₀ × (e^(V ÷ nV<sub>T</sub>) − 1)", says: "What light makes, minus what the cell's own diode eats.", ex: "Flat, then a sharp knee" },
      { f: "Fill factor = best power ÷ (Voc × Isc)", says: "How square the curve is.", ex: "1.09 W ÷ (7 V × 0.2 A) = 0.78" },
      { f: "Efficiency = power out ÷ (area × light)", says: "Full sun is about 1,000 W on each m².", ex: "1 W from 60 cm² → 17%" }],
    steps: [
      { t: "card", title: "Light makes current", html: `<p>A photon with more energy than the gap knocks an electron loose. The field in the depletion layer sweeps it one way and its hole the other. That's a current, from light alone.</p><p>Photons with <b>less</b> than 1.1 eV pass straight through silicon. The extra energy of blue ones turns into heat. Those two losses alone hold a plain silicon cell to about 32% or less.</p>`,
        q: choice("Infrared at 1,300 nm has 0.95 eV. What does it do in a silicon cell?", ["Makes current", "Passes through", "Makes twice the current"], 1, "It doesn't have enough energy to cross a 1.1 eV gap. Remote controls use 940 nm for this reason: silicon can see it.") },
      { t: "card", title: "The curve", html: `<p>Two points are easy to measure:</p><ul><li><b>Isc</b>: short-circuit current. No voltage, so no power.</li><li><b>Voc</b>: open-circuit voltage. No current, so no power.</li></ul><p>Between them, current stays nearly flat and then falls off a cliff, where the cell's own diode starts to conduct. The best power is just <b>before</b> the cliff, at the <b>maximum power point</b>.</p>`,
        q: choice("You measure 7 V and 200 mA on a panel with nothing else connected, one after the other. Can it give 1.4 W?", ["Yes, 7 × 0.2", "No, you never get both at once"], 1, "A good silicon panel gives about 70 to 80% of that product. The rest is the missing corner of the curve.") },
      { t: "worked", title: "Worked example: the right load", lines: [
        ["A panel has its best point at 5.84 V and 186 mA in full sun", part], ["Power = 5.84 × 0.186 = <b>1.09 W</b>", sum], ["The resistor that puts it there: 5.84 ÷ 0.186 = <b>31 Ω</b>", sum], ["Now a cloud halves the light. With the same 31 Ω, current is stuck at 100 mA: 3.1 V and 0.31 W", sum], ["But the panel's best is now 5.56 V and 93 mA, 0.52 W, with a load of 60 Ω", sum], ["So a fixed load wastes <b>40%</b> of it", sum]] },
      { t: "ask", q: calc("A panel gives its best power at 18 V and 5 A. What load resistance is that?", 3.6, "Ω", "18 ÷ 5 = <b>3.6 Ω</b>.") },
      { t: "card", title: "Trackers", html: `<p>A <b>maximum power point tracker</b> (MPPT) is a switching converter that changes how the load looks to the panel. The simplest method is <b>perturb and observe</b>: nudge the voltage and see. If power went up, nudge the same way again. If it went down, turn round.</p><p>It never sits still. It walks back and forth over the top of the hill.</p>`,
        q: choice("What happens with a smaller nudge?", ["It's closer to the top, but slower to follow a cloud", "It's faster and closer", "Nothing"], 0, "Good trackers use big steps far from the top and small ones near it.") },
      { t: "card", title: "Fault finding: one leaf", html: `<p>A leaf covers one cell of a panel with 36 cells in series. Power drops by far more than 1 in 36.</p>`,
        q: choice("Why?", ["The leaf cools the panel", "In series, the shaded cell limits the current for all of them", "It was already dirty"], 1, "Worse, the other cells push current through it and it can overheat. Bypass diodes let the current go round a shaded group.") },
      lab("deg-v3", "find the best point", `<p>Plot a panel's curve and power in Python, and watch a tracker find the top. Then do the same with a real panel, a few resistors and a meter.</p>`),
      { t: "measure", id: "v", ask: "At what voltage did your panel (or the program's) give the most power?", unit: "V", min: 1, max: 25 },
      { t: "compare", label: "best voltage", pred: () => 5.84, meas: (v) => v.v, unit: "V", explain: "5.84 V is the program's panel. For your own, compare with 80% of its open-circuit voltage: most silicon panels are near that." },
      practice],
    gens: [
      () => { const v = M.pick([5.5, 17, 30.5]), i = M.pick([0.15, 0.6, 5.5, 9]); return calc(`Best point: ${v} V and ${eng(i, "A")}. What load resistance?`, v / i, "Ω", `${v} ÷ ${i} = <b>${eng(v / i, "Ω")}</b>.`); },
      () => { const [voc, isc, p] = M.pick([[7, 0.2, 1.09], [21.6, 6.1, 100], [37.5, 9.2, 270], [0.6, 3, 1.4]]); return plain(`Voc ${voc} V, Isc ${isc} A, best power ${p} W. Fill factor?`, p / voc / isc, "", `${p} ÷ (${voc} × ${isc}) = <b>${r3(p / voc / isc)}</b>.`); },
      () => { const w = M.pick([330, 400, 430]), a = M.pick([1.7, 1.9, 2]); return plain(`A panel of ${a} m² gives ${w} W in full sun (1,000 W/m²). What's its efficiency, in percent?`, w / a / 10, "%", `${w} ÷ ${a * 1000} = <b>${r3(w / a / 10)}%</b>.`); },
      () => { const n = M.pick([36, 60, 72]); return calc(`${n} cells in series, each 0.6 V with nothing connected. What's the panel's Voc?`, n * 0.6, "V", `${n} × 0.6 = <b>${r3(n * 0.6)} V</b>.`); },
      () => { const i = M.pick([2, 5, 9]), s = M.pick([20, 25, 50, 75]); return calc(`Isc is ${i} A in full sun. What is it at ${s}% sun?`, i * s / 100, "A", `Short-circuit current follows the light: <b>${eng(i * s / 100, "A")}</b>.`); }
    ] });

  // ---------- Unit 4 ----------
  G.add("dpc", 4, {
    icon: "🔀", summary: "Two junctions back to back make an amplifier. See why, and measure how much real ones differ.",
    formulas: [
      { f: "Ic = β × Ib", says: "A small base current controls a big collector current.", ex: "9.3 µA × 180 = 1.67 mA" },
      { f: "Ic = I<sub>S</sub> × e^(Vbe ÷ V<sub>T</sub>)", says: "It's really the voltage that's in charge.", ex: "60 mV more → 10 times the current" },
      { f: "Ie = Ic + Ib", says: "What goes in must come out.", ex: "1.67 + 0.009 mA" }],
    steps: [
      { t: "card", title: "A very thin base", html: `<p>An NPN transistor is N, a very thin P, and N. Turn on the base-emitter junction and electrons pour from the emitter into the base. The base is so thin, and doped so lightly, that nearly all of them drift right across before they find a hole. The collector sweeps them up.</p><p>The few that do get lost are the <b>base current</b>. Make the base thinner and the gain goes up.</p>${recap([["m10", "Transistors as switches"]])}`,
        q: choice("99.5% of electrons make it across. What's β?", ["About 200", "0.995", "About 50"], 0, "Ic ÷ Ib = 99.5 ÷ 0.5 = 199.") },
      { t: "card", title: "Three regions", html: `<ul><li><b>Cutoff:</b> both junctions are off. No current.</li><li><b>Active:</b> base-emitter on, base-collector off. Ic = β × Ib, whatever the collector voltage. This is where amplifiers work.</li><li><b>Saturation:</b> both on. Vce falls to 0.1 or 0.2 V and the outside circuit sets the current. This is a closed switch.</li></ul>`,
        q: choice("5 V, a 1 kΩ collector resistor, β = 200 and Ib = 100 µA. Which region?", ["Active", "Saturation", "Cutoff"], 1, "It would like 20 mA, but the resistor can only pass about 5 mA. So it's full on.") },
      { t: "worked", title: "Worked example: measure β with two resistors", lines: [
        ["Pin at 5 V → 470 kΩ → base. 5 V → 1 kΩ → collector.", pick], ["Measured: base 0.65 V, collector 3.33 V", "🔎 measured"], ["Ib = (5 − 0.65) ÷ 470k = <b>9.3 µA</b>", sum], ["Ic = (5 − 3.33) ÷ 1k = <b>1.67 mA</b>", sum], ["β = 1.67 mA ÷ 9.3 µA = <b>180</b>", sum], ["The collector is well above 0.3 V, so it's in the active region and the answer means something", sum]] },
      { t: "build", title: "Build it: β from two voltages", spec: { target: "beta", unit: "", vars: { VC: { v: 3.33, u: "V" }, VB: { v: 0.65, u: "V" }, VS: { v: 5, u: "V" }, RC: { v: 1000, u: "Ω", show: "1 kΩ" }, RB: { v: 470000, u: "Ω", show: "470 kΩ" } }, solution: "((VS − VC) ÷ RC) ÷ ((VS − VB) ÷ RB)", placeholder: "((VS - VC) / RC) / ((VS - VB) / RB)", why: "About 180. Two uses of Ohm's law, one divided by the other." } },
      { t: "card", title: "Never trust β", html: `<p>A datasheet might say “gain 110 to 800”. Two from the same bag can differ by a third. β also changes with temperature and current.</p><p>So good circuits don't depend on it. A switch gets far more base current than it needs. An amplifier gets an emitter resistor, so that its gain is a ratio of two resistors.</p>`,
        q: calc("A switch must pass 100 mA and β could be as low as 100. How much base current do you need at the very least?", 1e-3, "A", "100 mA ÷ 100 = <b>1 mA</b>. In practice give it 3 to 10 times as much, to be sure that it saturates.") },
      { t: "card", title: "Fault finding: it works, but badly", html: `<p>A transistor shows a gain of 6. The circuit is right and the transistor isn't damaged.</p>`,
        q: choice("What have you done?", ["Used a PNP", "Swapped the collector and emitter", "Used too big a resistor"], 1, "Seen from the wrong end it's still an NPN, but the emitter is doped heavily for a reason. Look up the pinout: BC547 and 2N3904 are mirror images of each other.") },
      lab("deg-v4", "gain meter", `<p>Build a circuit that measures a transistor's gain in two seconds. Then test a handful from one bag.</p>`),
      { t: "measure", id: "b", ask: "What gain did you measure for your first transistor?", unit: "", min: 20, max: 900 },
      { t: "compare", label: "gain", pred: () => 200, meas: (v) => v.b, unit: "", explain: "There's no right answer here, and that's the lesson. Tinkercad's transistor is an ideal one, often near 100. Real small ones run from about 100 to 500." },
      practice],
    gens: [
      () => { const ib = M.pick([5, 10, 20, 50]), b = M.pick([80, 120, 200, 350]); return calc(`Ib = ${ib} µA and β = ${b}, in the active region. What's Ic?`, ib * b * 1e-6, "A", `${ib} µA × ${b} = <b>${eng(ib * b * 1e-6, "A")}</b>.`); },
      () => { const vc = M.pick([1.2, 2.4, 3.1, 4]), ib = M.pick([8, 9.3, 12]); return plain(`5 V, 1 kΩ to the collector, collector at ${vc} V, base current ${ib} µA. What's β?`, (5 - vc) / ib * 1e3, "", `Ic = ${r3(5 - vc)} mA. ÷ ${ib} µA = <b>${r3((5 - vc) / ib * 1e3)}</b>.`); },
      () => { const i = M.pick([50, 100, 200, 500]), b = M.pick([50, 100, 150]); return calc(`Switch ${i} mA with a β of at least ${b}. What's the smallest base current that could work?`, i / b * 1e-3, "A", `${i} ÷ ${b} = <b>${eng(i / b * 1e-3, "A")}</b>.`); },
      () => { const p = M.pick([99, 99.5, 98, 99.8]); return plain(`${p}% of electrons cross the base. What's β?`, p / (100 - p), "", `${p} ÷ ${r3(100 - p)} = <b>${r3(p / (100 - p))}</b>.`); },
      () => { const ib = M.pick([5, 20, 100, 200]), b = 200, sat = ib * b / 1000 > 4.8; return choice(`5 V, 1 kΩ collector resistor, β = 200, Ib = ${ib} µA. Which region?`, ["Active", "Saturation"], sat ? 1 : 0, `β × Ib = ${ib * b / 1000} mA, and the resistor can pass at most about 5 mA.`); }
    ] });

  // ---------- Unit 5 ----------
  G.add("dpc", 5, {
    icon: "🚪", summary: "A switch worked by an electric field: threshold, saturation, on-resistance and heat.",
    formulas: [
      { f: "Saturation: I<sub>D</sub> = ½ K (V<sub>GS</sub> − V<sub>T</sub>)²", says: "When the drain voltage is high.", ex: "K = 0.1, 0.2 V over → 2 mA" },
      { f: "Triode: I<sub>D</sub> ≈ K (V<sub>GS</sub> − V<sub>T</sub>) V<sub>DS</sub>", says: "When V<sub>DS</sub> is small, it's a resistor.", ex: "R = 1 ÷ (K × (V<sub>GS</sub> − V<sub>T</sub>))" },
      { f: "Heat when on = I² × R<sub>DS(on)</sub>", says: "Why low on-resistance matters.", ex: "10 A, 5 mΩ → 0.5 W" }],
    steps: [
      { t: "card", title: "A field makes a channel", html: `<p>The gate is a metal plate over silicon, with a thin layer of glass between. No current can cross it. Put a positive voltage on the gate and it pulls electrons to the surface below. Above the <b>threshold voltage</b> there are enough to join source to drain: a <b>channel</b>.</p><p>So the gate is a capacitor. Holding the switch on takes no current at all. Switching it does.</p>`,
        q: choice("You take the gate wire off while a MOSFET is on. What happens?", ["It turns off", "It stays on for a while, since the charge has nowhere to go", "It's damaged"], 1, "That's why a gate always gets a resistor to ground, usually 10 kΩ or 100 kΩ.") },
      { t: "card", title: "Two ways to be on", html: `<p>With little voltage from drain to source, the channel is a <b>resistor</b> that the gate controls. That's the <b>triode</b> region, where switches live.</p><p>With V<sub>DS</sub> above V<sub>GS</sub> − V<sub>T</sub>, the channel pinches off at the drain end, and the current stops rising. That's <b>saturation</b>, where amplifiers live.</p><p class="warn">⚠️ Careful: for a bipolar transistor “saturation” means full on. For a MOSFET it means nearly the opposite.</p>`,
        q: choice("V<sub>T</sub> = 2 V, V<sub>GS</sub> = 5 V, V<sub>DS</sub> = 0.1 V. Which region?", ["Triode (a small resistor)", "Saturation", "Off"], 0, "V<sub>GS</sub> − V<sub>T</sub> = 3 V, far above 0.1 V.") },
      { t: "worked", title: "Worked example: find the threshold with a straight line", lines: [
        ["In saturation, I = ½K(V<sub>GS</sub> − V<sub>T</sub>)². A square is hard to judge by eye.", ""], ["Take the root: √I = √(K ÷ 2) × (V<sub>GS</sub> − V<sub>T</sub>)", sum], ["That's a <b>straight line</b> against V<sub>GS</sub>, and it meets zero exactly at V<sub>T</sub>", sum], ["Measured: 0.46 mA at 2.19 V and 2.27 mA at 2.31 V", "🔎 measured"], ["Roots: 0.0214 and 0.0476. Slope = 0.0262 ÷ 0.12 = 0.218", sum], ["V<sub>T</sub> = 2.19 − 0.0214 ÷ 0.218 = <b>2.09 V</b>", sum]] },
      { t: "ask", q: calc("K = 0.1 A/V², V<sub>T</sub> = 2.1 V and V<sub>GS</sub> = 2.4 V, in saturation. What's the drain current?", 4.5e-3, "A", "½ × 0.1 × 0.3² = <b>4.5 mA</b>.") },
      { t: "card", title: "“Logic level” means something", html: `<p>The threshold is where the channel <b>starts</b>: usually measured at 250 µA. A power MOSFET with V<sub>T</sub> = 3 V is <b>not</b> properly on at 3.3 V, or even at 5 V.</p><p>Look in the datasheet for R<sub>DS(on)</sub> and read which V<sub>GS</sub> it's promised at. If it says 10 V, a microcontroller can't drive it directly. If it says 4.5 V or 2.5 V, it can.</p>`,
        q: choice("The datasheet says “V<sub>GS(th)</sub> 2 to 4 V, R<sub>DS(on)</sub> 0.018 Ω at V<sub>GS</sub> = 10 V”. Good for a 5 V Arduino?", ["Yes, 5 V is above 4 V", "No, it's only promised to be fully on at 10 V", "Only for AC"], 1, "At 5 V it may be half on, with volts across it and amps through it. That's how they burn.") },
      { t: "build", title: "Build it: heat in a switch", spec: { target: "P", unit: "W", vars: { I: { v: 10, u: "A" }, R: { v: 0.005, u: "Ω", show: "5 mΩ" } }, ops: ["+", "−", "×", "÷", "(", ")", "²"], solution: "I² × R", placeholder: "I^2 * R", why: "0.5 W: warm, with no heatsink needed. Twice the current gives four times the heat." } },
      { t: "card", title: "Fault finding: hot, but only when it's fast", html: `<p>A motor driver's MOSFET stays cool when it's fully on. With PWM at 50 kHz it gets very hot.</p>`,
        q: choice("Why?", ["PWM uses more average current", "The gate fills slowly through a big resistor, so it spends a long time half on", "The motor heats it"], 1, "Each time it crosses the middle it has high voltage and high current at once. A stronger gate drive makes that moment shorter.") },
      lab("deg-v5", "threshold meter", `<p>Raise a gate slowly, watch the current start, and let a straight line find the threshold. Then simulate a 2 A switch at different gate voltages.</p>`),
      { t: "measure", id: "t", ask: "What threshold did the straight line give?", unit: "V", min: 0.5, max: 4.5 },
      { t: "compare", label: "threshold", pred: () => 2.1, meas: (v) => v.t, unit: "V", explain: "2.1 V is typical for a 2N7000, but its datasheet allows anything from 0.8 to 3 V. That's why you design for the worst one in the bag." },
      practice],
    gens: [
      () => { const k = M.pick([0.05, 0.1, 0.3]), o = M.pick([0.2, 0.4, 0.5, 1]), t = M.pick([1.5, 2, 2.1]); return calc(`Saturation: K = ${k} A/V², V<sub>T</sub> = ${t} V, V<sub>GS</sub> = ${r3(t + o)} V. Drain current?`, 0.5 * k * o * o, "A", `½ × ${k} × ${o}² = <b>${eng(0.5 * k * o * o, "A")}</b>.`); },
      () => { const i = M.pick([2, 5, 8, 15]), r = M.pick([4, 9, 18, 40]); return calc(`${i} A through a MOSFET with R<sub>DS(on)</sub> = ${r} mΩ. How much heat?`, i * i * r / 1000, "W", `${i}² × ${r / 1000} = <b>${eng(i * i * r / 1000, "W")}</b>.`); },
      () => { const g = M.pick([3, 4, 5, 6]), d = M.pick([0.1, 0.5, 8, 12]); return choice(`V<sub>T</sub> = 2 V, V<sub>GS</sub> = ${g} V, V<sub>DS</sub> = ${d} V. Which region?`, ["Triode", "Saturation"], d < g - 2 ? 0 : 1, `V<sub>GS</sub> − V<sub>T</sub> = ${g - 2} V, and V<sub>DS</sub> is ${d < g - 2 ? "below" : "above"} that.`); },
      () => { const k = M.pick([0.1, 1, 12]), o = M.pick([1, 2, 3]); return calc(`K = ${k} A/V² and the gate is ${o} V above threshold. What's the channel's resistance for a small V<sub>DS</sub>?`, 1 / (k * o), "Ω", `1 ÷ (${k} × ${o}) = <b>${eng(1 / (k * o), "Ω")}</b>.`); },
      () => { const q = M.pick([5, 20, 60]), i = M.pick([0.02, 0.1, 1]); return calc(`A gate needs ${q} nC to switch, and the driver gives ${eng(i, "A")}. How long does it take?`, q * 1e-9 / i, "s", `t = Q ÷ I = <b>${eng(q * 1e-9 / i, "s")}</b>.`); }
    ] });

  // ---------- Unit 6 ----------
  G.add("dpc", 6, {
    icon: "🗼", summary: "How power crosses a country, why frequency tells you the balance, and how a solar inverter joins in.",
    formulas: [
      { f: "Line loss = I² × R, and I = P ÷ V", says: "Ten times the voltage, a hundredth of the loss.", ex: "Why the grid runs at 400 kV" },
      { f: "P = V₁ × V₂ × sin δ ÷ X", says: "Power flows from the wave that's ahead.", ex: "230 V, 3.14 Ω, 3.4° → 1 kW" },
      { f: "f above 50 Hz: too much power · below: too little", says: "Every generator feels it at once.", ex: "Great Britain aims for 49.8 to 50.2 Hz" }],
    steps: [
      { t: "card", title: "Safety first", html: `<p class="warn">⚠️ <b>This whole unit is simulation only.</b> Mains can kill. Connecting any generator to it, even a small one, is work for a registered electrician with approved equipment, and the network operator has to be told.</p><p>The physics is worth knowing, and a simulator can't hurt you.</p>`,
        q: choice("You've built an inverter that works well in LTspice. What's next?", ["Plug it in to test it", "Nothing on the mains. Keep it in the simulator, or work at 12 V away from the mains", "Try it for a few seconds"], 1, "Approved inverters are tested to switch off in a power cut, so they can't kill the person repairing the line.") },
      { t: "worked", title: "Worked example: why so many volts?", lines: [
        ["Send 10 MW through a line with 5 Ω of resistance", ""], ["At 11 kV: I = 909 A. Loss = 909² × 5 = <b>4.1 MW</b>. Nearly half of it.", sum], ["At 132 kV: I = 75.8 A. Loss = 75.8² × 5 = <b>28.7 kW</b>, or 0.3%", sum], ["12 times the voltage, 144 times less loss", sum], ["Transformers make this easy, and they only work with AC. That's how AC won.", ""]] },
      { t: "ask", q: calc("A line carries 100 A and has 2 Ω of resistance. How much power is lost in it?", 20000, "W", "100² × 2 = <b>20 kW</b>.") },
      { t: "card", title: "Frequency is the balance", html: `<p>The grid stores almost nothing. Each second, power in has to equal power out. If demand jumps, the missing energy comes from the spinning weight of the generators, and they slow down. So the <b>frequency drops everywhere</b> at once.</p><p>Solar panels and batteries have no spinning weight. A grid with a lot of them changes speed faster, and has to be caught faster.</p>`,
        q: choice("The frequency reads 49.85 Hz and is falling. What does the grid need?", ["Less generation", "More generation, or less demand", "A higher voltage"], 1, "Demand is ahead. Batteries can react in well under a second.") },
      { t: "card", title: "Making a sine from DC", html: `<p>An inverter is four switches that connect a DC supply to the output one way round, then the other, thousands of times a second. Compare the sine you want with a fast triangle, and switch whenever they cross. The <b>average</b> follows your sine. A coil smooths out the rest.</p>`,
        q: calc("UK mains is 230 V RMS. What peak voltage does an inverter have to reach?", 325, "V", "230 × √2 = <b>325 V</b>. So its DC supply has to be higher than that: 400 V is common.") },
      { t: "card", title: "Joining the grid", html: `<p>Think of two waves with a coil of reactance X between them. The grid is one. Your inverter makes the other.</p><p>If yours is a little <b>ahead</b>, power flows out to the grid. If it's behind, power flows in. If yours is <b>taller</b>, you supply reactive power as well.</p><p>P = V₁V₂ sin δ ÷ X. A few degrees are enough.</p>${recap([["m13", "AC and filters"]])}`,
        q: calc("V₁ = V₂ = 230 V, X = 3.14 Ω and δ = 6°. How much power flows?", 230 * 230 * Math.sin(6 * Math.PI / 180) / 3.14, "W", "52,900 × 0.1045 ÷ 3.14 = <b>1.76 kW</b>.") },
      { t: "card", title: "Fault finding: the wrong moment", html: `<p>In your simulation, the inverter joins the grid at t = 0 with its wave 180° out. Current shoots past 100 A.</p>`,
        q: choice("What did you leave out?", ["A bigger coil", "Synchronising: match voltage, frequency and phase before you connect", "A fuse"], 1, "Real ones watch the grid's wave with a phase-locked loop, and connect only once they're in step.") },
      lab("deg-v6", "a solar inverter, simulated", `<p>Build an inverter in LTspice, set it a few degrees ahead of the grid, and see how much power it delivers.</p>`),
      { t: "measure", id: "w", ask: "How much power went into the grid with a lead of 3.4°?", unit: "W", min: 700, max: 1150 },
      { t: "compare", label: "power into the grid", pred: () => 904, meas: (v) => v.w, unit: "W", explain: "About 909 W in the simulation. The simple formula says 1 kW, but it leaves out the coil's 1 Ω of resistance. With it in, the sum gives 904 W." },
      practice],
    gens: [
      () => { const p = M.pick([1, 5, 20]), v = M.pick([11, 33, 132]), r = M.pick([1, 2, 5]), l = (p * 1e3 / v) ** 2 * r; return calc(`${p} MW at ${v} kV through ${r} Ω. How much is lost in the line?`, l, "W", `I = ${r3(p * 1e3 / v)} A. I²R = <b>${eng(l, "W")}</b>.`); },
      () => { const d = M.pick([2, 4, 8, 12]), x = M.pick([2, 3.14, 5]), p = 52900 * Math.sin(d * Math.PI / 180) / x; return calc(`Two 230 V waves, ${d}° apart, with ${x} Ω of reactance between them. Power?`, p, "W", `52,900 × sin ${d}° ÷ ${x} = <b>${eng(p, "W")}</b>.`); },
      () => { const v = M.pick([110, 120, 230, 240]); return calc(`${v} V RMS. What's the peak?`, v * Math.SQRT2, "V", `${v} × 1.414 = <b>${r3(v * Math.SQRT2)} V</b>.`); },
      () => { const k = M.pick([2, 3, 5, 10]); return plain(`You send the same power at ${k} times the voltage. How many times smaller is the loss in the line?`, k * k, "", `${k}² = <b>${k * k}</b>.`, { tol: 0.001 }); },
      () => { const f = M.pick([49.7, 49.8, 50.2, 50.3]); return choice(`Grid frequency: ${f} Hz. What does that tell you?`, ["Demand is greater than generation", "Generation is greater than demand"], f < 50 ? 0 : 1, f < 50 ? "The generators are being slowed down." : "The generators are speeding up."); },
      () => { const l = M.pick([5, 10, 20]), x = 2 * Math.PI * 50 * l / 1000; return calc(`What's the reactance of ${l} mH at 50 Hz?`, x, "Ω", `2π × 50 × ${l / 1000} = <b>${r3(x)} Ω</b>.`); }
    ] });

  // ---------- Unit 7 ----------
  G.add("dpc", 7, {
    icon: "🔁", summary: "Turn 12 V into 5 V without wasting the rest: switches, coils, ripple and efficiency.",
    formulas: [
      { f: "Buck: Vout = D × Vin", says: "D is the part of the time the switch is on.", ex: "0.42 × 12 = 5 V" },
      { f: "Boost: Vout = Vin ÷ (1 − D)", says: "Steps up.", ex: "3.7 ÷ (1 − 0.26) = 5 V" },
      { f: "ΔI = (Vin − Vout) × D ÷ (L × f)", says: "How much the coil's current swings.", ex: "7 × 0.42 ÷ (47 µ × 100 k) = 0.63 A" },
      { f: "Efficiency = Pout ÷ Pin", says: "What you keep.", ex: "5.01 ÷ 5.31 = 94%" }],
    steps: [
      { t: "card", title: "The hot way", html: `<p>A linear regulator is a resistor that adjusts itself. All the current goes through it, and it burns whatever voltage is left over. From 12 V to 5 V, that's 7 of every 12 watts.</p>`,
        q: plain("What's the best efficiency a linear regulator can have from 12 V to 5 V, in percent?", 41.7, "%", "Same current in and out, so 5 ÷ 12 = <b>41.7%</b>.") },
      { t: "card", title: "The cool way", html: `<p>A switch that's fully on has no voltage across it. One that's fully off has no current through it. Either way, almost no heat.</p><p>So chop the 12 V on and off, and use a <b>coil</b> to smooth the current. While the switch is on, the coil stores energy. When it's off, the coil keeps the current flowing, through a diode, and gives the energy back. That's a <b>buck converter</b>.</p>`,
        q: choice("Why does it need the diode?", ["To stop reverse polarity", "The coil's current has to flow somewhere when the switch opens", "To drop 0.7 V"], 1, "Without it, the coil would push its voltage up until something broke. Better designs use a second MOSFET, which wastes less.") },
      { t: "worked", title: "Worked example: where Vout = D × Vin comes from", lines: [
        ["When it's running steadily, the coil's current ends each cycle where it began", ""], ["On, for D of the time: it rises at (Vin − Vout) ÷ L", "🧮 from V = L × dI/dt"], ["Off, for 1 − D: it falls at Vout ÷ L", sum], ["Up equals down: (Vin − Vout) × D = Vout × (1 − D)", sum], ["Multiply out: Vin × D − Vout × D = Vout − Vout × D", sum], ["<b>Vout = D × Vin</b>. For 5 V from 12 V: D = 0.417", sum]] },
      { t: "build", title: "Build it: the coil's ripple", spec: { target: "dI", unit: "A", vars: { Vin: { v: 12, u: "V" }, Vout: { v: 5, u: "V" }, D: { v: 0.42, u: "" }, L: { v: 47e-6, u: "H", show: "47 µH" }, f: { v: 100000, u: "Hz", show: "100 kHz" } }, solution: "(Vin − Vout) × D ÷ (L × f)", placeholder: "(Vin - Vout) * D / (L * f)", why: "0.63 A of swing on an average of 1 A. Designers aim for 20 to 40% of the average, so this coil is a bit small. Double L or f to halve it." } },
      { t: "card", title: "Real losses", html: `<p>The rest of the heat comes from:</p><ul><li>the diode's forward drop, while the switch is off</li><li>the resistance of the switch and the coil</li><li>the moments between on and off</li><li>the chip itself, and this is what hurts at tiny loads</li></ul><p>Faster switching means smaller coils but more of those moments. Every converter is a compromise between them.</p>`,
        q: calc("A buck gives 5 V at 1 A and is 94% efficient. How much power does it take in?", 5.32, "W", "5 ÷ 0.94 = <b>5.32 W</b>, with 0.32 W of heat. The linear one made 7 W.") },
      { t: "card", title: "Stepping up", html: `<p>In a <b>boost</b> converter the switch connects the coil to ground, and the current builds up. When it opens, the coil's voltage <b>adds</b> to the supply's. That's how one 3.7 V cell runs 5 V LEDs.</p><p>Power still has to balance: 5 V at 1 A out means at least 1.35 A in from 3.7 V, and more as the cell runs down.</p>`,
        q: plain("What duty takes 4 V up to 5 V?", 0.2, "", "5 = 4 ÷ (1 − D), so 1 − D = 0.8 and D = <b>0.2</b>.") },
      { t: "card", title: "Fault finding: the whine", html: `<p>A converter is silent at full load. At light load it gives off a high-pitched whine, and the output ripple grows.</p>`,
        q: choice("What's happening?", ["It's about to fail", "At light load it skips pulses to save power, and the bursts fall in the range you can hear", "The coil is upside down"], 1, "That's normal for many chips. Coils and ceramic capacitors move slightly with each burst. Some chips have a pin that forces steady switching.") },
      lab("deg-p2", "a buck converter", `<p>Simulate a buck converter in LTspice and see the coil's current climb and fall. Then set up a real module and measure its efficiency.</p>`),
      { t: "measure", id: "e", ask: "What efficiency did you get, in percent?", unit: "%", min: 55, max: 99 },
      { t: "compare", label: "efficiency", pred: () => 94.3, meas: (v) => v.e, unit: "%", explain: "5.01 W out for 5.31 W in, in the simulation. Small real modules usually reach 80 to 92% here. The simulation's switch opens in an instant, and a real one doesn't." },
      practice],
    gens: [
      () => { const vi = M.pick([9, 12, 24]), vo = M.pick([1.8, 3.3, 5]); return plain(`Buck: ${vi} V to ${vo} V. What duty (from 0 to 1)?`, vo / vi, "", `${vo} ÷ ${vi} = <b>${r3(vo / vi)}</b>.`); },
      () => { const vi = M.pick([3, 3.7, 6]), d = M.pick([0.2, 0.4, 0.5, 0.6]); return calc(`Boost: ${vi} V in, duty ${d}. Output?`, vi / (1 - d), "V", `${vi} ÷ ${r3(1 - d)} = <b>${r3(vi / (1 - d))} V</b>.`); },
      () => { const o = M.pick([5, 10, 25]), e = M.pick([80, 85, 90, 95]); return calc(`${o} W out at ${e}% efficiency. How much heat?`, o / e * 100 - o, "W", `In: ${r3(o / e * 100)} W. Heat = <b>${eng(o / e * 100 - o, "W")}</b>.`); },
      () => { const l = M.pick([22, 47, 100]), f = M.pick([100, 300, 500]), d = 5 / 12, i = 7 * d / (l * 1e-6 * f * 1e3); return calc(`Buck, 12 V to 5 V, ${l} µH at ${f} kHz. How big is the current ripple?`, i, "A", `7 × 0.417 ÷ (${l} µ × ${f} k) = <b>${eng(i, "A")}</b>.`); },
      () => { const vi = M.pick([9, 12, 15]), i = M.pick([0.2, 0.5, 1]); return calc(`A linear regulator makes 5 V from ${vi} V at ${i} A. How much heat?`, (vi - 5) * i, "W", `(${vi} − 5) × ${i} = <b>${eng((vi - 5) * i, "W")}</b>.`); },
      () => { const o = M.pick([5, 9, 12]), io = M.pick([0.5, 1, 2]); return calc(`A perfect boost converter gives ${o} V at ${io} A from a 3.7 V cell. What current does the cell supply?`, o * io / 3.7, "A", `${o * io} W ÷ 3.7 V = <b>${eng(o * io / 3.7, "A")}</b>.`); }
    ] });

  // ---------- Unit 8 ----------
  G.add("dpc", 8, {
    icon: "📻", summary: "How to send a slow signal on a fast one, what that does to its spectrum, and how to get it back.",
    formulas: [
      { f: "AM: (1 + m sin 2πf<sub>m</sub>t) × sin 2πf<sub>c</sub>t", says: "The carrier's size follows the signal.", ex: "m = 0.5: size swings from 0.5 to 1.5" },
      { f: "Sidebands at f<sub>c</sub> ± f<sub>m</sub>, each m ÷ 2 of the carrier", says: "Two copies, one on each side.", ex: "500 ± 50 Hz → 450 and 550" },
      { f: "AM bandwidth = 2f<sub>m</sub> · FM ≈ 2(Δf + f<sub>m</sub>)", says: "Carson's rule for FM.", ex: "FM radio: 2(75 + 15) = 180 kHz" }],
    steps: [
      { t: "card", title: "Why use a carrier?", html: `<p>A good antenna is about a quarter of a wavelength long. For a 1 kHz sound that's 75 km. For 100 MHz it's 75 cm. And if everyone sent plain sound, they'd all be on the same frequencies.</p><p>So put your slow signal on a fast <b>carrier</b>, each station on its own. Changing the carrier to match your signal is <b>modulation</b>.</p>`,
        q: plain("How long is a quarter-wave antenna for 433 MHz, in centimetres? (Light travels at 300,000,000 m/s.)", 17.32, "cm", "300 ÷ 433 = 0.693 m. ÷ 4 = <b>17.3 cm</b>.") },
      { t: "card", title: "Amplitude modulation", html: `<p><b>AM</b> changes the carrier's size. The <b>depth</b> m says how strongly. At m = 1 the carrier just reaches zero on the quietest moment. Above 1 it folds over, and a simple receiver gives a distorted sound.</p>`,
        q: plain("An AM wave swings between 1.4 V and 0.6 V in size. What's its depth m?", 0.4, "", "(1.4 − 0.6) ÷ (1.4 + 0.6) = <b>0.4</b>.") },
      { t: "worked", title: "Worked example: where do sidebands come from?", lines: [
        ["Start with sin A × sin B, with A the carrier and B the tone", ""], ["Known: sin A × sin B = ½cos(A − B) − ½cos(A + B)", "🧮 from Maths 1A"], ["So carrier × tone is <b>two new waves</b>: one at f<sub>c</sub> − f<sub>m</sub> and one at f<sub>c</sub> + f<sub>m</sub>", sum], ["Each has the size m ÷ 2 of the carrier", sum], ["For 500 Hz, a tone of 50 Hz and m = 0.5: 450 Hz at 0.25, 500 Hz at 1, 550 Hz at 0.25", sum], ["And <b>nothing at all</b> at 50 Hz itself", sum]] },
      { t: "ask", q: plain("A carrier has size 1 and m = 0.8. How big is each sideband?", 0.4, "", "0.8 ÷ 2 = <b>0.4</b>.") },
      { t: "card", title: "Getting it back", html: `<p>The easiest receiver is one diode and a capacitor. The diode keeps the top half. The capacitor fills on each peak and leaks away slowly in between, so its voltage traces the outline: the <b>envelope</b>. That's a crystal radio, and it needs no battery.</p><p>The leak has to be slow next to the carrier and fast next to the signal.</p>`,
        q: choice("The RC is far too long. What do you hear?", ["Nothing changes", "The output can't fall fast enough, so high notes are lost or distorted", "Only high notes"], 1, "Rule of thumb: 1 ÷ f<sub>c</sub> ≪ RC ≪ 1 ÷ f<sub>m</sub>.") },
      { t: "card", title: "Frequency modulation", html: `<p><b>FM</b> keeps the size steady and moves the <b>frequency</b>. The size carries no information, so noise, which mostly adds to the size, can be clipped off. That's why FM radio is quieter.</p><p>The price is bandwidth. <b>Carson's rule</b>: 2 × (how far you swing + highest signal frequency).</p>`,
        q: calc("FM radio swings ±75 kHz and carries sound up to 15 kHz. What bandwidth does it need?", 180000, "Hz", "2 × (75 + 15) = <b>180 kHz</b>. So stations sit 200 kHz apart.") },
      { t: "card", title: "Fault finding: the ghost", html: `<p>Your light receiver picks up a strong 100 Hz signal, even with the transmitter off.</p>`,
        q: choice("Where does it come from?", ["The Arduino's clock", "Room lights flicker at twice the mains frequency", "The LED"], 1, "This is the point of a carrier: you listen at 500 Hz, where the room is quiet. TV remotes use 38 kHz for the same reason.") },
      lab("deg-v8", "a tone on a beam of light", `<p>Make an AM wave in Python and find its three frequencies. Then send one across your desk with an LED and measure the depth at the other end.</p>`),
      { t: "measure", id: "m", ask: "What size did Python give for the 450 Hz sideband?", unit: "", min: 0.2, max: 0.3 },
      { t: "compare", label: "lower sideband", pred: () => 0.25, meas: (v) => v.m, unit: "", explain: "m ÷ 2 = 0.25. With the real light beam, the ratio of sidebands to carrier stays the same however far away you hold it, because both fade together." },
      practice],
    gens: [
      () => { const c = M.pick([60, 136, 198]), f = M.pick([2, 3, 4]); return calc(`A ${c} kHz carrier with a ${f} kHz tone in AM. What's the frequency of the upper sideband?`, (c + f) * 1e3, "Hz", `${c} + ${f} = <b>${c + f} kHz</b>.`, { tol: 0.004 }); },
      () => { const m = M.pick([0.2, 0.5, 0.6, 1]), a = M.pick([1, 2, 10]); return calc(`A ${a} V carrier with depth ${m}. How big is each sideband?`, a * m / 2, "V", `${a} × ${m} ÷ 2 = <b>${r3(a * m / 2)} V</b>.`); },
      () => { const d = M.pick([5, 25, 75]), f = M.pick([3, 5, 15]); return calc(`FM: swing ±${d} kHz, signal up to ${f} kHz. Bandwidth by Carson's rule?`, 2e3 * (d + f), "Hz", `2 × (${d} + ${f}) = <b>${2 * (d + f)} kHz</b>.`); },
      () => { const f = M.pick([27, 145, 433, 868, 2400]); return plain(`How long is a quarter wave at ${f} MHz, in centimetres?`, 7500 / f, "cm", `300 ÷ ${f} ÷ 4 = ${r3(75 / f)} m = <b>${r3(7500 / f)} cm</b>.`); },
      () => { const [hi, lo] = M.pick([[1.5, 0.5], [1.2, 0.8], [3, 1], [9, 6]]); return plain(`An AM wave's size swings between ${hi} V and ${lo} V. What's m?`, (hi - lo) / (hi + lo), "", `(${hi} − ${lo}) ÷ (${hi} + ${lo}) = <b>${r3((hi - lo) / (hi + lo))}</b>.`); },
      () => { const f = M.pick([3, 4.5, 5, 10]); return calc(`AM with sound up to ${f} kHz. How much bandwidth does it take?`, 2e3 * f, "Hz", `2 × ${f} = <b>${2 * f} kHz</b>.`); }
    ] });
})();
