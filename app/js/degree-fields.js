// Degree, Year 2: Electromagnetism (eight units). Step format: see maths-data.js.
(function () {
  const { M, G, r3, eng, PI, sum, sheet, meas, mine, calc, plain, whole, choice, oneOf, card, worked, ask, lab, reading, compare, practice, table } = EB.DEGREE.kit;
  const E0 = 8.854e-12, MU = 4e-7 * PI;

  // ---------- Unit 1 ----------
  G.add("emf", 1, {
    icon: "🧭", summary: "A field is an arrow at every point of space. Two questions tell you nearly everything about it: does it spread out, and does it turn?",
    formulas: [
      { f: "div F = ∂Fx/∂x + ∂Fy/∂y + ∂Fz/∂z", says: "Does more come out of this point than goes in?", ex: "Positive at a + charge, 0 in empty space" },
      { f: "curl F (z part) = ∂Fy/∂x − ∂Fx/∂y", says: "Would a tiny paddle wheel spin here?", ex: "Inside a wire with current: yes" },
      { f: "E = −grad V", says: "The field points downhill, and it's strong where the hill is steep.", ex: "5 V over 1 mm: 5,000 V/m" },
      { f: "magnet: B ∝ 1 ÷ r³", says: "A small magnet, from a few times its own size on.", ex: "Twice as far: an eighth" }],
    steps: [
      card("Numbers and arrows in space", `<p>The temperature in a room is one <b>number</b> at each point: a <b>scalar field</b>. The wind is an <b>arrow</b> at each point: a <b>vector field</b>.</p><p>Voltage is a scalar field. The electric field <b>E</b> and the magnetic field <b>B</b> are vector fields. This whole module is about how they hang together.</p>`,
        choice("Which one is a vector field?", ["The height of the ground on a map", "The flow of water in a river", "The brightness on a wall"], 1, "It has a direction at each point.")),
      card("Gradient: the way uphill", `<p>On a map with height lines, the <b>gradient</b> is the arrow that points straight uphill. Its length is the steepness.</p><p>The electric field is the gradient of the voltage, with a minus: it points <b>downhill</b>, from + to −. So its unit is volts per metre.</p>`,
        plain("Two tracks on a board have 12 V between them and are 0.2 mm apart. How strong is the field between them, in kV/m?", 60, "", "12 ÷ 0.0002 = <b>60 kV/m</b>. Air breaks down at about 3,000 kV/m.")),
      card("Divergence: is there a source?", `<p>Draw a tiny box round a point. If more field comes out than goes in, there's a <b>source</b> inside. That's the <b>divergence</b>: one number.</p><p>You work it out from three slopes: how fast the x part grows along x, plus y along y, plus z along z.</p>`,
        plain("F = (3x, −y, 2z). What's its divergence?", 4, "", "3 − 1 + 2 = <b>4</b>, at every point.")),
      card("Curl: does it turn?", `<p>Put a tiny paddle wheel into the flow. If it spins, there's <b>curl</b> there. It's an arrow along the wheel's axis.</p><p>Careful: a flow can go round in circles and still have no curl at a point. In a bath, water circles round the drain, and a floating cork doesn't turn on itself.</p>`,
        plain("F = (−2y, 3x, 0). What's the z part of its curl?", 5, "", "∂Fy/∂x − ∂Fx/∂y = 3 − (−2) = <b>5</b>.")),
      worked("take a derivative with two readings", [
        ["1 mm to the left the field is 24.1 mT, and 1 mm to the right it's 26.0 mT", meas], ["The change is 1.9 mT over 2 mm", sum], ["The slope is <b>0.95 mT/mm</b>", sum], ["Do that along x, y and z, and you have all you need for div and curl", ""], ["The program in the lab does it with steps of 0.01 mm", ""]]),
      ask(plain("0.5 mm to the left you read 10.0 mT, and 0.5 mm to the right 10.6. What's the slope in mT per mm?", 0.6, "", "0.6 mT over 1 mm: <b>0.6</b>.")),
      card("A magnet's field", `<p>A magnet has two poles, and you can't have one alone. From far away their fields nearly cancel. That's why a magnet fades so quickly: with the <b>cube</b> of the distance, not the square.</p><p>Its field lines are closed loops. So the divergence of B is <b>zero everywhere</b>. Nobody has ever found a place where a magnetic field begins.</p>`,
        plain("A small magnet gives 16 mT at 2 cm. What does it give at 4 cm, in mT?", 2, "", "Twice as far: 16 ÷ 8 = <b>2</b>.")),
      card("Fault finding: a sensor that misses half", `<p>Your Hall sensor sees a magnet well when it comes from the front. When the same magnet passes at the side, the reading stays near zero.</p>`,
        choice("Is it broken?", ["Yes", "No. It measures only the part of the arrow that goes straight through its face"], 1, "One sensor, one direction. A compass chip has three of them at right angles.")),
      lab("deg-f1", "map a magnet's field", `<p>Write div and curl in Python. Then follow a magnet with a Hall sensor and find out if the cube law holds.</p>`),
      reading("b", "In the finished program: the divergence of the charge's field inside the ball?", "", 2, 4),
      compare("b", "divergence inside the ball", 3, "", "3: one for each direction. Outside it's 0, although the field is still there. Divergence shows only where the sources are."),
      practice],
    gens: [
      () => { const a = M.int(1, 9), b = M.int(1, 9), c = M.int(1, 9); return whole(`F = (${a}x, ${b}y, ${c}z). What's its divergence?`, a + b + c, `${a} + ${b} + ${c} = <b>${a + b + c}</b>.`); },
      () => { const a = M.int(1, 9), b = M.int(1, 9); return whole(`F = (−${a}y, ${b}x, 0). What's the z part of its curl?`, a + b, `${b} − (−${a}) = <b>${a + b}</b>.`); },
      () => { const v = M.pick([3.3, 5, 9, 12, 24]), d = M.pick([0.1, 0.15, 0.2, 0.5, 1]); return plain(`Two tracks have ${v} V between them and are ${d} mm apart. How strong is the field, in kV/m?`, v / d, "", `${v} ÷ ${d} = <b>${r3(v / d)}</b>.`); },
      () => { const k = M.int(2, 5), b = M.pick([1, 2, 3, 5]); return plain(`A small magnet gives ${b * k ** 3} mT at 2 cm. What does it give at ${2 * k} cm, in mT?`, b, "", `${k} times as far: ÷ ${k ** 3} = <b>${b}</b>.`); },
      () => oneOf([["Where does the magnetic field have a source?", ["At the north pole", "Nowhere"], 1, "The lines go on through the inside of the magnet and close."], ["The voltage is the same everywhere in a metal. How strong is the field in it?", ["Zero", "Very strong"], 0, "No slope, no field (as long as no current flows)."], ["Water flows straight, but faster in the middle than at the edge. Does a paddle wheel near the edge spin?", ["Yes", "No"], 0, "One side gets pushed harder. Straight flow can have curl."]])
    ] });

  // ---------- Unit 2 ----------
  G.add("emf", 2, {
    icon: "📦", summary: "Count what goes through the walls, and you know what's inside. Three theorems by Gauss, Stokes and Green, and one idea.",
    formulas: [
      { f: "flux = field × area × cos θ", says: "Only the part that goes straight through counts.", ex: "At 60°: half" },
      { f: "Gauss: ∮ F·dA = ∫ div F dV", says: "What comes out of a closed surface is the sum of all sources inside.", ex: "Charge: E-flux = Q ÷ ε₀" },
      { f: "Stokes: ∮ F·dl = ∫ curl F·dA", says: "A walk round the edge adds up all the turning inside.", ex: "Wire: round trip of B = µ₀ × I" },
      { f: "Green: the same as Stokes, in a flat plane", says: "Area and edge know the same thing.", ex: "It's how a planimeter measures area" }],
    steps: [
      card("Three kinds of adding up", `<ul><li>Along a <b>line</b>: field × step. For E, that's the voltage.</li><li>Over a <b>surface</b>: field × area. That's the <b>flux</b>.</li><li>Through a <b>volume</b>: density × volume. That's the total charge.</li></ul><p>An integral is only a sum with very small pieces. In the lab, you'll do it with 21,600 of them.</p>`,
        calc("A field of 200 V/m runs along your path for 3 cm. What's the voltage between the two ends?", 6, "V", "200 × 0.03 = <b>6 V</b>.")),
      card("Only straight through counts", `<p>Hold a hoop in the rain. Upright rain fills it best when it's flat. Tilt it, and less goes through: × <b>cos θ</b>, where θ is the angle between the flow and the hoop's <b>axis</b>.</p>`,
        plain("A field of 40 mT goes through a loop of 0.01 m², whose axis is tilted by 60°. What's the flux in mWb?", 0.2, "", "40 × 0.01 × 0.5 = <b>0.2 mWb</b>.")),
      card("Gauss: look only at the walls", `<p>Divide a box into small cells. What flows out of one cell flows into its neighbour, so inside everything cancels. Only the outer walls are left.</p><p>So <b>the flux out of a closed surface equals the sum of the sources inside</b>. For charge: <b>Q ÷ ε₀</b>, whatever the shape of the box.</p>`,
        choice("A charge sits outside the box. How large is the total flux through its walls?", ["Small, but not zero", "Exactly zero"], 1, "What goes in on one side comes out on the other.")),
      worked("the field near a long charged wire, without any integral", [
        ["A wire carries 2 nC on each metre. Which field is 5 cm away?", ""], ["Wrap a tube of 5 cm radius and 1 m length round it. By symmetry, the field is the same all over it", mine], ["Area: 2π × 0.05 × 1 = 0.314 m²", sum], ["Flux: 2 nC ÷ 8.854 pF/m = 226 V·m", sum], ["Field: 226 ÷ 0.314 = <b>719 V/m</b>", sum], ["Clever choice of the box does the work", ""]]),
      ask(plain("A ball has a flux of 565 V·m through its skin. How much charge is inside, in nC? (ε₀ = 8.854 × 10⁻¹².)", 5, "", "565 × 8.854 × 10⁻¹² = <b>5 nC</b>.", { tol: 0.03 })),
      card("Stokes: walk round the edge", `<p>The same trick with turning. Where two small loops touch, their shared edge is walked both ways and cancels. Only the outer edge remains.</p><p>So <b>a round trip along the edge adds up all the curl inside</b>. For a magnetic field: µ₀ × the current that goes through. That's <b>Ampère's law</b>.</p>`,
        plain("A walk round a cable gives 6.28 µT·m. How much current flows through it, in A? (µ₀ = 1.257 × 10⁻⁶.)", 5, "", "6.28 ÷ 1.257 = <b>5 A</b>. A current clamp does just this.", { tol: 0.02 })),
      card("Fault finding: a clamp that shows nothing", `<p>You put a current clamp round the cable of a lamp that's on. It shows 0.00 A. The clamp works on other things.</p>`,
        choice("Why?", ["The lamp uses too little", "Both wires go through it, there and back, and their sum is zero", "The cable is shielded"], 1, "Put it round one wire only. An RCD in your fuse box uses the same sum to notice a leak.")),
      lab("deg-f2", "check Gauss's law numerically", `<p>Add up 21,600 little squares around a charge, wherever you put it. Then do Gauss's law with a lamp and a phone.</p>`),
      reading("g", "Flux out of the box with the charge near a corner, in V·m?", "", 105, 120),
      compare("g", "flux with 1 nC inside", 112.9, "", "113, as with the charge in the middle. The place doesn't matter, only the amount."),
      practice],
    gens: [
      () => { const q = M.int(1, 9); return plain(`${q} nC sit in a closed box. What's the flux out of it, in V·m? (ε₀ = 8.854 × 10⁻¹².)`, q * 1e-9 / E0, "", `${q} × 10⁻⁹ ÷ 8.854 × 10⁻¹² = <b>${r3(q * 1e-9 / E0)}</b>.`); },
      () => { const b = M.pick([10, 20, 50, 100]), a = M.pick([10, 20, 50]), [t, c] = M.pick([[0, 1], [60, 0.5], [45, 0.7071], [30, 0.866]]); return calc(`${b} mT go through a loop of ${a} cm², whose axis is tilted by ${t}°. What's the flux?`, b * 1e-3 * a * 1e-4 * c, "Wb", `${b} mT × ${a} cm² × ${c} = <b>${eng(b * 1e-3 * a * 1e-4 * c, "Wb")}</b>.`); },
      () => { const i = M.int(1, 20), d = M.pick([1, 2, 5, 10]); return calc(`A wire carries ${i} A. How strong is the magnetic field ${d} cm away? (B = µ₀I ÷ 2πr, and µ₀ ÷ 2π = 0.2 µT·m/A.)`, 2e-7 * i / (d / 100), "T", `0.2 × ${i} ÷ ${d / 100} = <b>${eng(2e-7 * i / (d / 100), "T")}</b>.`); },
      () => { const a = M.int(2, 9), b = M.int(1, 9), c = M.int(1, a + b - 1); return whole(`Three wires go through a loop: ${a} A towards you, ${b} A towards you and ${c} A away. How many amps does a clamp show?`, a + b - c, `${a} + ${b} − ${c} = <b>${a + b - c}</b>.`); },
      () => oneOf([["You make the box round a charge twice as large. What happens to the flux?", ["It stays the same", "It gets 4 times smaller"], 0, "4 times the area, a quarter of the field."], ["A closed surface round a bar magnet's north pole. What's the magnetic flux out of it?", ["Large", "Zero"], 1, "The lines come back through the magnet itself."], ["Which theorem goes from a round trip to a surface?", ["Gauss", "Stokes"], 1, "Gauss goes from a surface to a volume."]])
    ] });

  // ---------- Unit 3 ----------
  G.add("emf", 3, {
    icon: "⚡", summary: "Four short laws hold every motor, radio, lamp and lens. You've met three of them already.",
    formulas: [
      { f: "div E = ρ ÷ ε₀", says: "Charges are where electric fields begin and end.", ex: "Gauss" },
      { f: "div B = 0", says: "Magnetic fields have no beginning.", ex: "No single poles" },
      { f: "curl E = −∂B/∂t", says: "A changing magnetic field makes a voltage round it.", ex: "Faraday: coil voltage = −N × change of flux ÷ time" },
      { f: "curl B = µ₀ (J + ε₀ ∂E/∂t)", says: "Currents, and changing electric fields, make magnetic fields.", ex: "Ampère, with Maxwell's extra part" }],
    steps: [
      card("The whole list", `<p>In 1865, James Clerk Maxwell put together what others had found, and added one missing piece. Written with div and curl, it fits on a T-shirt:</p>${table([["div E = ρ ÷ ε₀", "charge makes E"], ["div B = 0", "no single poles"], ["curl E = −∂B/∂t", "changing B makes E"], ["curl B = µ₀J + µ₀ε₀ ∂E/∂t", "current and changing E make B"]])}`,
        choice("Which one explains a generator?", ["div B = 0", "curl E = −∂B/∂t", "div E = ρ ÷ ε₀"], 1, "Turn a magnet near a coil, and a voltage appears.")),
      card("Faraday: change makes voltage", `<p>A steady field in a coil does nothing. Only its <b>change</b> gives a voltage, and each turn adds its share:</p><p><b>V = N × ΔΦ ÷ Δt</b></p>`,
        calc("The flux through 200 turns goes from 0 to 30 µWb in 10 ms. What's the voltage?", 0.6, "V", "200 × 30 µWb ÷ 10 ms = <b>0.6 V</b>.")),
      card("Lenz: nature resists", `<p>The minus sign says: the current that this voltage drives makes a field <b>against the change</b>. Push a magnet in, and the coil pushes back. If it helped you instead, you'd get energy for nothing.</p>`,
        choice("You turn a hand generator. Someone switches a lamp on. What do you feel?", ["Nothing", "It gets harder to turn"], 1, "Now a current flows, and its field brakes you. That's where the lamp's energy comes from.")),
      worked("a magnet falls through a coil", [
        ["200 turns. In the middle, each turn holds 30 µWb", meas], ["All turns together: 6 mWb", sum], ["Falling 10 cm gives 1.4 m/s. It crosses the coil's 1.5 cm in about 11 ms", sum], ["Average on the way in: 6 mWb ÷ 11 ms = <b>0.55 V</b>", sum], ["On the way out, the same with the other sign, a bit quicker and taller", ""], ["But the <b>area</b> of each pulse is 6 mV·s, however fast it falls", sum]]),
      ask(plain("A pulse from 500 turns has an area of 10 mV·s. How much did the flux through each turn change, in µWb?", 20, "", "10 mV·s ÷ 500 = <b>20 µWb</b>.")),
      card("Maxwell's missing piece", `<p>Charge a capacitor. Current flows in the wires, but none between the plates. Does the magnetic field stop there? It can't.</p><p>Maxwell saw that the <b>changing electric field</b> in the gap acts like a current. Then a changing E makes a B, whose change makes an E, and so on: <b>a wave</b>. Its speed comes out as 1 ÷ √(µ₀ε₀).</p>`,
        plain("Work out 1 ÷ √(µ₀ε₀) in millions of m/s. (µ₀ε₀ = 1.1127 × 10⁻¹⁷.)", 299.8, "", "<b>299.8</b>: the speed of light. That's how Maxwell found out what light is.", { tol: 0.01 })),
      card("Fault finding: a strange voltage", `<p>A long wire to your sensor runs in a big loop past the transformer of a lamp. With the sensor taken off and the ends joined, you still measure 5 mV at 50 Hz.</p>`,
        choice("What do you do?", ["Buy a better sensor", "Make the loop small: twist the two wires together"], 1, "Voltage = change of flux, and flux = field × area. No area, no flux. In a twisted pair, each small loop cancels its neighbour.")),
      lab("deg-f3", "catch a falling magnet", `<p>Predict the pulse with Faraday's law in Python. Then wind 200 turns on a straw, drop a magnet through, and compare the two areas.</p>`),
      reading("v", "In the finished program: the highest voltage, in mV?", "", 700, 850),
      compare("v", "highest voltage", 789, "", "789 mV on the way out and 744 on the way in, since it's faster by then. The areas are the same."),
      practice],
    gens: [
      () => { const n = M.pick([50, 100, 200, 500]), f = M.int(1, 9) * 10, t = M.pick([5, 10, 20, 50]); return calc(`The flux through ${n} turns changes by ${f} µWb in ${t} ms. What's the voltage?`, n * f * 1e-6 / (t * 1e-3), "V", `${n} × ${f} µWb ÷ ${t} ms = <b>${eng(n * f * 1e-6 / (t * 1e-3), "V")}</b>.`); },
      () => { const n = M.pick([100, 200, 400]), a = M.pick([2, 5, 10]), v = M.pick([2, 4, 8, 10]); return plain(`A pulse from ${n} turns has an area of ${v} mV·s. By how much did the flux through each turn change, in µWb?`, v * 1000 / n, "", `${v} mV·s ÷ ${n} = <b>${r3(v * 1000 / n)}</b>.`); },
      () => { const h = M.pick([5, 10, 20, 40, 80]); return plain(`You drop a magnet from ${h} cm. How fast is it, in m/s? (v = √(2 × 9.81 × h).)`, Math.sqrt(2 * 9.81 * h / 100), "", `√(19.62 × ${h / 100}) = <b>${r3(Math.sqrt(19.62 * h / 100))}</b>.`); },
      () => { const n = M.pick([100, 200, 500]), b = M.pick([10, 50, 100]), a = M.pick([1, 2, 5]), f = M.pick([10, 50, 100]); return calc(`A coil with ${n} turns of ${a} cm² spins ${f} times a second in ${b} mT. What's its peak voltage? (N × B × A × 2πf.)`, n * b * 1e-3 * a * 1e-4 * 2 * PI * f, "V", `${n} × ${b / 1000} × ${a}e−4 × ${r3(2 * PI * f)} = <b>${eng(n * b * 1e-3 * a * 1e-4 * 2 * PI * f, "V")}</b>.`); },
      () => oneOf([["A strong magnet lies still in a coil. What's the voltage?", ["Large", "Zero"], 1, "Only change counts."], ["Why does a magnet fall slowly through a copper pipe?", ["Copper is slightly magnetic", "Its moving field drives currents in the pipe, and they brake it"], 1, "Lenz's law."], ["What did Maxwell add?", ["Magnetic poles", "A changing electric field makes a magnetic field"], 1, "And with that, waves."], ["Your wireless charger sits under a steel plate. What happens?", ["It heats the plate", "Nothing changes"], 0, "The changing field drives currents in it. An induction hob does this on purpose."]])
    ] });

  // ---------- Unit 4 ----------
  G.add("emf", 4, {
    icon: "🍽️", summary: "Any two pieces of metal are a capacitor. You and a piece of foil are one, too.",
    formulas: [
      { f: "C = ε₀ εr A ÷ d", says: "Large plates, thin gap, good insulator.", ex: "1 cm², 0.1 mm of air: 8.9 pF" },
      { f: "E = V ÷ d", says: "The field between two plates.", ex: "5 V over 0.1 mm: 50 kV/m" },
      { f: "energy = ½ C V²", says: "It sits in the field, not in the metal.", ex: "100 µF at 5 V: 1.25 mJ" },
      { f: "ε₀ = 8.854 pF/m", says: "How much field empty space takes up.", ex: "Plastic: 2 to 4 times. FR4: 4.4. Water: 80" }],
    steps: [
      card("Charge pushes charge", `<p>Two charges push each other with F = Q₁Q₂ ÷ (4πε₀r²). The field of one is simply <b>the push on 1 coulomb</b>.</p><p>Charge on metal moves until nothing pushes any more. So <b>inside metal there's no field</b>, and the same voltage everywhere. That's why a metal box shields what's in it.</p>`,
        choice("Your phone lies in a closed biscuit tin. Why does it lose the network?", ["The tin is too thick", "Charges in the metal move until the field inside is zero"], 1, "It's a Faraday cage. A gap much smaller than the wavelength doesn't matter.")),
      card("From a field to a capacitance", `<p>Put +Q and −Q on two plates. By Gauss, the field is Q ÷ (ε₀A). The voltage is field × gap. So Q ÷ V, the <b>capacitance</b>, comes out as <b>ε₀A ÷ d</b>.</p>`,
        calc("Two plates of 10 cm × 10 cm, 1 mm apart, in air. What's the capacitance? (ε₀ = 8.854 pF/m.)", 88.54e-12, "F", "8.854 × 0.01 ÷ 0.001 = <b>88.5 pF</b>.")),
      card("Fill the gap", `<p>In an insulator, the charges can't leave their atoms, but they shift a little. That weakens the field, so the plates can hold more charge for the same voltage. The factor is <b>ε<sub>r</sub></b>.</p>${table([["air", "1.0006"], ["paper, plastics", "2 to 4"], ["circuit board (FR4)", "4.4"], ["water", "80"], ["ceramic in capacitors (X7R)", "about 3,000"]])}`,
        plain("88.5 pF in air. You slide in plastic with εr = 3. How many pF now?", 265.5, "", "× 3 = <b>266</b>.")),
      worked("a finger on foil", [
        ["Fingertip: about 1 cm² = 0.0001 m²", meas], ["Two sheets of paper, 0.2 mm, εr about 3", sheet], ["C = 8.854 × 3 × 0.0001 ÷ 0.0002 = <b>13 pF</b>", sum], ["Through 1 MΩ that adds 0.69 × 13 = 9 µs to the charging time", sum], ["That's enough for a cheap chip to notice. Each phone screen does it hundreds of times at once", ""]]),
      ask(calc("Foil of 20 cm × 15 cm on both sides of paper of 0.1 mm with εr = 3. What's the capacitance?", 8.854e-12 * 3 * 0.03 / 0.0001, "F", "8.854 × 3 × 0.03 ÷ 0.0001 = <b>7.97 nF</b>.")),
      card("Where the energy is", `<p>½CV², spread over the space between the plates. With the plates' sizes put in, each cubic metre holds <b>½ε₀E²</b>. So the energy is in the <b>field</b>, even in empty space.</p><p>Air can take about 3 MV/m, then it sparks. Good film takes over 100 times more.</p>`,
        calc("A 470 µF capacitor is charged to 25 V. How much energy is in it?", 0.147, "J", "½ × 470 µF × 625 = <b>147 mJ</b>.")),
      card("Fault finding: a touch key with a will of its own", `<p>Your touch key worked all evening. In the morning it's “touched” all the time, though no one's there. The room is colder and damper.</p>`,
        choice("What do you change?", ["A larger resistor", "Let the zero follow slow changes, and react only to quick ones"], 1, "Damp air and warm parts change C slowly. A finger comes within a tenth of a second.")),
      lab("deg-f4", "a touch key from foil", `<p>One resistor, a piece of foil and a stopwatch in software. Then measure ε₀ with two sheets of foil and a book.</p>`),
      reading("t", "How many pF did the pretend finger add in Wokwi?", "", 14, 25),
      compare("t", "the pretend finger", 19.6, "", "14 µs more × 1.4 pF for each µs. A real finger on bare foil gives 20 to 100, and through paper 5 to 20."),
      practice],
    gens: [
      () => { const a = M.pick([1, 4, 10, 25, 100]), d = M.pick([0.1, 0.2, 0.5, 1]), e = M.pick([1, 2.2, 3, 4.4]); const c = E0 * e * a * 1e-4 / (d * 1e-3); return calc(`Plates of ${a} cm², ${d} mm apart, with εr = ${e}. What's the capacitance? (ε₀ = 8.854 pF/m.)`, c, "F", `8.854 × ${e} × ${a}e−4 ÷ ${d}e−3 = <b>${eng(c, "F")}</b>.`); },
      () => { const v = M.pick([3.3, 5, 12, 50]), d = M.pick([0.1, 0.2, 0.5, 1]); return plain(`${v} V across a gap of ${d} mm. How strong is the field, in kV/m?`, v / d, "", `${v} ÷ ${d} = <b>${r3(v / d)}</b>.`); },
      () => { const c = M.pick([10, 47, 100, 470, 1000]), v = M.pick([3, 5, 9, 12, 25]); return calc(`${c} µF at ${v} V. How much energy is stored?`, 0.5 * c * 1e-6 * v * v, "J", `½ × ${c} µF × ${v * v} = <b>${eng(0.5 * c * 1e-6 * v * v, "J")}</b>.`); },
      () => { const c = M.pick([5, 10, 15, 20, 50]), r = M.pick([1, 2.2, 4.7]); return calc(`A finger adds ${c} pF. By how much does the charging time (0.69RC) grow with ${r} MΩ?`, 0.69 * c * 1e-12 * r * 1e6, "s", `0.69 × ${r} MΩ × ${c} pF = <b>${eng(0.69 * c * 1e-6 * r, "s")}</b>.`); },
      () => oneOf([["You halve the gap between two plates. What happens to C?", ["It halves", "It doubles"], 1, "C = εA ÷ d."], ["A charged capacitor is on its own. You pull its plates apart. What happens to its voltage?", ["It rises", "It falls", "It stays"], 0, "The charge can't leave, and C gets smaller. Your work goes into the field."], ["Where should a touch key's wire run?", ["Beside the USB cable", "Short, and away from ground and other wires"], 1, "The wire's own capacitance hides the finger's."]])
    ] });

  // ---------- Unit 5 ----------
  G.add("emf", 5, {
    icon: "🌀", summary: "Wind a wire, and it begins to resist change. A formula from 1928 tells you how much, before you wind it.",
    formulas: [
      { f: "long coil: B = µ₀ N I ÷ ℓ", says: "The field inside.", ex: "100 turns on 5 cm, 1 A: 2.5 mT" },
      { f: "short coil: L = µ₀ N² π r² ÷ (ℓ + 0.9 r)", says: "Wheeler's rule.", ex: "50 turns, 32 mm across, 17.5 mm long: 79 µH" },
      { f: "V = L × ΔI ÷ Δt", says: "Inductance resists a change of current.", ex: "1 mH, 1 A in 1 ms: 1 V" },
      { f: "f = 1 ÷ (2π√(LC)),  energy = ½ L I²", says: "With a capacitor it rings.", ex: "90 µH and 100 nF: 53 kHz" }],
    steps: [
      card("Many small fields add up", `<p>Each bit of a wire makes a small ring of field round itself (Biot and Savart found out how much). Wind the wire into a coil, and inside all of them point the <b>same way</b>.</p><p>With Ampère's law you get the field in one line: <b>B = µ₀NI ÷ ℓ</b>. It counts turns for each metre. The width doesn't matter.</p>`,
        calc("200 turns on 4 cm carry 0.5 A. How strong is the field inside? (µ₀ = 1.257 µH/m.)", 3.142e-3, "T", "1.257 µ × 200 × 0.5 ÷ 0.04 = <b>3.1 mT</b>.")),
      card("What inductance is", `<p>Current makes flux, and flux goes through all the turns. <b>L = N × flux ÷ current</b>, in henries. Twice the turns give twice the field, and it goes through twice as many turns: <b>four times</b> the L.</p>`,
        plain("A coil has 90 µH. You wind it with three times the turns on the same length. How many µH?", 810, "", "3² = 9 times: <b>810</b>.")),
      card("Real coils are short", `<p>The simple formula assumes that the coil is much longer than it's wide. Yours isn't, so much of the field leaks out at the ends. Wheeler's rule fixes that: pretend it's <b>0.9 r longer</b>.</p>`,
        plain("A coil is 10 mm long with a radius of 10 mm. The simple formula gives 38 µH. What does Wheeler's rule give, in µH?", 20, "", "38 × 10 ÷ (10 + 9) = <b>20</b>.")),
      worked("measure a coil by its ring", [
        ["The coil rings with 100 nF at 53 kHz", meas], ["L = 1 ÷ ((2πf)² × C)", ""], ["2π × 53,000 = 333,000", sum], ["333,000² × 100 nF = 11,090", sum], ["L = 1 ÷ 11,090 = <b>90 µH</b>", sum], ["C is 5% off? Then so is L", ""]]),
      ask(calc("A coil rings with 1 µF at 5.03 kHz. What's its inductance?", 1.0e-3, "H", "2π × 5,030 = 31,600. 1 ÷ (31,600² × 1 µF) = <b>1.0 mH</b>.", { tol: 0.03 })),
      card("Iron and ferrite", `<p>Put iron inside, and its own tiny magnets line up. The field gets 100 to 10,000 times stronger, and so does L. There are two catches:</p><ul><li>It <b>saturates</b> at about 1.5 T for iron and 0.3 T for ferrite. Then L collapses.</li><li>Solid iron is a wire too: changing fields drive currents in it (<b>eddy currents</b>). So transformers use thin sheets, and fast coils use ferrite, which doesn't conduct.</li></ul>`,
        choice("Your converter works at 1 A. At 3 A its coil suddenly gets hot, and the current shoots up. What happened?", ["The wire is too thin", "The core saturated"], 1, "Read the “saturation current” in the datasheet, not only the “rated current”.")),
      card("Fault finding: a coil with no inductance", `<p>You wound 100 turns, and you measure 3 Ω as expected. But it rings at a frequency far too high: a few µH only. You had run out of space, and wound the second half back in the other direction, turning the tube round.</p>`,
        choice("What went wrong?", ["The second half cancels the first", "The varnish is damaged"], 0, "One half turns clockwise, the other anticlockwise. Going back along the tube is fine, as long as you keep turning the same way.")),
      lab("deg-f5", "wind a coil and predict it", `<p>Work out five coils in Python, wind one, and let the Uno time its ring to a sixteenth of a microsecond.</p>`),
      reading("l", "Wheeler's rule for the 50-turn coil, in µH?", "", 75, 84),
      compare("l", "50 turns, by Wheeler", 79.2, "", "79 µH. The simple formula says 144, nearly twice too much."),
      practice],
    gens: [
      () => { const n = M.pick([50, 100, 200, 500]), l = M.pick([2, 4, 5, 10]), i = M.pick([0.1, 0.5, 1, 2]); const b = MU * n * i / (l / 100); return calc(`${n} turns on ${l} cm carry ${i} A. How strong is the field inside? (µ₀ = 1.257 µH/m.)`, b, "T", `1.257 µ × ${n} × ${i} ÷ ${l / 100} = <b>${eng(b, "T")}</b>.`); },
      () => { const l = M.pick([10, 47, 100, 220]), k = M.int(2, 5); return whole(`A coil has ${l} µH. You wind ${k} times the turns on the same length. How many µH?`, l * k * k, `× ${k * k} = <b>${l * k * k}</b>.`); },
      () => { const L = M.pick([10, 47, 100, 470, 1000]), C = M.pick([10, 100, 1000]); const f = 1 / (2 * PI * Math.sqrt(L * 1e-6 * C * 1e-9)); return calc(`${L} µH and ${C} nF. At which frequency do they ring?`, f, "Hz", `1 ÷ (2π√(LC)) = <b>${eng(f, "Hz")}</b>.`); },
      () => { const L = M.pick([10, 47, 100, 1000]), i = M.pick([0.5, 1, 2, 3]); return calc(`${i} A flow through ${L} µH. How much energy is in the coil?`, 0.5 * L * 1e-6 * i * i, "J", `½ × ${L} µH × ${i * i} = <b>${eng(0.5 * L * 1e-6 * i * i, "J")}</b>.`); },
      () => oneOf([["You push an aluminium rod into a coil that rings. What happens to L?", ["It rises", "It falls a little"], 1, "Eddy currents work against the field."], ["Why are transformer cores made of thin sheets?", ["To save weight", "To stop eddy currents"], 1, "Each sheet is insulated from the next."], ["What saturates first?", ["Ferrite", "Iron"], 0, "At about 0.3 T, against 1.5 T for iron."]])
    ] });

  // ---------- Unit 6 ----------
  G.add("emf", 6, {
    icon: "🪃", summary: "A signal doesn't know what's at the end of the cable until it gets there. If it doesn't fit, it comes back.",
    formulas: [
      { f: "Z₀ = √(L ÷ C)  (for each metre)", says: "What the start of a long cable looks like, for a moment.", ex: "250 nH/m and 100 pF/m: 50 Ω" },
      { f: "v = 1 ÷ √(LC)", says: "The speed in the cable.", ex: "0.2 m/ns, two thirds of light" },
      { f: "Γ = (Z − Z₀) ÷ (Z + Z₀)", says: "Which part of the wave turns back.", ex: "Open +1, short −1, match 0" },
      { f: "S11 = 20 log |Γ|,  S21 = 20 log |what gets through|", says: "The same in dB, as a network analyser shows it.", ex: "Γ = 0.1: −20 dB" }],
    steps: [
      card("When is a wire a line?", `<p>A change needs about 6 ns for 1 m of board or cable, there and back 12. If your signal changes more slowly than that, the wire is just a wire. If it changes faster, the wire has echoes.</p><p>Rule of thumb: worry if the wire is longer than <b>a sixth of the edge's length in space</b>.</p>`,
        plain("A chip's edge takes 1 ns. On a board, signals run at 0.15 m/ns. From which length in cm do you have to worry?", 2.5, "", "The edge is 15 cm long. ÷ 6 = <b>2.5 cm</b>. So every fast board is full of transmission lines.")),
      card("What does the wave see?", `<p>Each metre of cable has a little L and a little C. At the first moment, the source charges the first piece, then the next … It must push a steady current for that. So a long cable looks like a <b>resistor</b>: Z₀.</p><p>50 Ω for radio, 75 Ω for TV, 100 Ω for the pairs in a network cable.</p>`,
        calc("A cable has 250 nH and 100 pF for each metre. What's its Z₀?", 50, "Ω", "√(250 n ÷ 100 p) = √2,500 = <b>50 Ω</b>.")),
      card("The end decides", `<p>At the end, volts and amps must fit the load. If they don't, part of the wave turns back: <b>Γ = (Z − Z₀) ÷ (Z + Z₀)</b>.</p>${table([["matched", "0", "it's as if the cable went on for ever"], ["open", "+1", "comes back the right way up, voltage doubles"], ["short circuit", "−1", "comes back upside down"]])}`,
        plain("A 75 Ω cable ends in 50 Ω. What's Γ, without its sign?", 0.2, "", "(50 − 75) ÷ (50 + 75) = <b>−0.2</b>.")),
      worked("a logic signal that rings", [
        ["A 5 V output with 20 Ω of its own drives 50 Ω of cable, open at the end", mine], ["Into the cable go 5 × 50 ÷ 70 = <b>3.57 V</b>", sum], ["At the open end it doubles: <b>7.14 V</b>", sum], ["The echo meets the source: Γ = (20 − 50) ÷ 70 = −0.43", sum], ["So −1.53 V set off again, and double: 7.14 − 3.06 = <b>4.08 V</b>", sum], ["And so on: 5.39, 4.83 … until it settles at 5 V", sum]]),
      ask(plain("The same output gets 30 Ω in series, 50 Ω in all. How many volts arrive at the open end?", 5, "V", "2.5 V go in and double: <b>5 V</b> at once, and the echo ends in the source. That's called series termination.")),
      card("S-parameters", `<p>At radio frequencies you can't measure volts and amps well. You <b>can</b> measure waves. Send one into port 1 and ask:</p><ul><li><b>S11</b>: how much comes back?</li><li><b>S21</b>: how much comes out at port 2?</li></ul><p>In dB. A good antenna has an S11 below −10 dB: at most a tenth of the power comes back. A NanoVNA shows you both for £40.</p>`,
        plain("An antenna sends back a tenth of the voltage. What's its S11, in dB (without the minus)?", 20, "", "20 × log 0.1 = <b>−20 dB</b>. Only 1% of the power comes back.")),
      card("Fault finding: ghosts on the bus", `<p>Two boards on a 3 m cable talk at 8 MHz. The receiver sometimes counts two clocks where only one was sent. With a 10 cm cable, all is well.</p>`,
        choice("What's the cure?", ["A stronger driver", "A resistor of about 33 Ω in series at the driver", "A larger supply capacitor"], 1, "The echo dips through the threshold and looks like another edge. A stronger driver makes it worse.")),
      lab("deg-f6", "see reflections on a cable", `<p>Write the one line that turns a pulse round. Then watch the same echoes run along a rope.</p>`),
      reading("r", "The first voltage at the end of the cable for the 5 V logic signal?", "V", 6.8, 7.4),
      compare("r", "first step at the open end", 7.14, "V", "7.14 V from a 5 V signal. The formula said so before the program did."),
      practice],
    gens: [
      () => { const z = M.pick([25, 75, 100, 150, 200, 300]); return plain(`A 50 Ω cable ends in ${z} Ω. How large is Γ, without its sign?`, Math.abs(z - 50) / (z + 50), "", `(${z} − 50) ÷ (${z} + 50) = <b>${r3((z - 50) / (z + 50))}</b>.`); },
      () => { const l = M.pick([1, 2, 5, 10, 20, 50]); return calc(`Signals run at 0.2 m/ns in a cable of ${l} m. When does an echo come back?`, 2 * l / 0.2 * 1e-9, "s", `2 × ${l} ÷ 0.2 = <b>${10 * l} ns</b>.`); },
      () => { const t = M.pick([20, 45, 80, 130, 260, 500]); return plain(`An echo comes back after ${t} ns, at 0.2 m/ns. How far away is the break in the cable, in m?`, t * 0.1, "", `${t} × 0.2 ÷ 2 = <b>${r3(t * 0.1)}</b>.`); },
      () => { const g = M.pick([0.5, 0.316, 0.2, 0.1, 0.05]); return plain(`${g} of the voltage comes back. What's S11 in dB (without the minus)?`, -20 * Math.log10(g), "", `20 × log ${g} = <b>−${r3(-20 * Math.log10(g))}</b>.`); },
      () => { const [l, c] = M.pick([[250, 100], [370, 67], [500, 50], [300, 120], [225, 100]]); return calc(`A line has ${l} nH and ${c} pF for each metre. What's its Z₀?`, Math.sqrt(l * 1000 / c), "Ω", `√(${l} n ÷ ${c} p) = <b>${r3(Math.sqrt(l * 1000 / c))} Ω</b>.`); },
      () => oneOf([["An echo comes back upside down. What's at the end?", ["More than Z₀", "Less than Z₀"], 1, "Γ is negative."], ["Someone cuts 10 m off a matched cable. What changes for the transmitter?", ["Nothing", "It sees another load"], 0, "A matched cable looks like Z₀ at any length."], ["Why do network cables have 100 Ω at each end?", ["To save power", "To swallow the wave, so nothing comes back"], 1, "Termination."]])
    ] });

  // ---------- Unit 7 ----------
  G.add("emf", 7, {
    icon: "📶", summary: "Let the two wires of an open line spread apart, and the wave leaves them. That's an antenna.",
    formulas: [
      { f: "λ = c ÷ f", says: "Wavelength. 300 ÷ MHz gives metres.", ex: "2,442 MHz: 12.3 cm" },
      { f: "E ÷ H = 377 Ω", says: "The Z₀ of empty space.", ex: "√(µ₀ ÷ ε₀)" },
      { f: "δ = √(ρ ÷ (π f µ))", says: "How deep a wave gets into metal.", ex: "Copper at 2.4 GHz: 1.3 µm" },
      { f: "loss = 20 log(4πd ÷ λ)", says: "Free space, in dB. Doubling the distance costs 6 dB.", ex: "1 m at 2.4 GHz: 40 dB" }],
    steps: [
      card("A plane wave", `<p>Far from its source, a wave has E and B at right angles to each other and to the way it goes. They rise and fall together. The direction of E is its <b>polarisation</b>.</p><p>If your antenna stands up and the other one lies down, they hardly hear each other.</p>`,
        choice("Sender upright, receiver lying across, in an open field. What arrives?", ["Half of the power", "Almost nothing"], 1, "Indoors it's less strict: each bounce turns the wave a little.")),
      card("Waves and metal", `<p>A wave shakes the electrons in metal, and they send it back. It gets only a <b>skin depth</b> deep. So:</p><ul><li>thin foil shields as well as a thick plate at radio frequencies</li><li>at high frequencies, current flows only in a wire's skin. A thick wire is wasted</li></ul>`,
        plain("Copper's skin depth is 66 µm at 1 MHz. It falls with the root of the frequency. How many µm is it at 100 MHz?", 6.6, "", "√100 = 10 times less: <b>6.6</b>.")),
      card("Waveguides", `<p>Above some GHz, cables lose too much. A hollow metal pipe carries the wave better, if it's wide enough: more than <b>half a wavelength</b>. Below that, nothing gets through at all.</p><p>The grid in a microwave oven's door uses the same fact: its holes are far smaller than half of 12 cm.</p>`,
        plain("A pipe is 72 mm wide. What's the lowest frequency that gets through, in GHz? (c ÷ (2 × width).)", 2.08, "", "300 ÷ 144 mm = <b>2.08 GHz</b>.")),
      worked("a quarter-wave antenna for LoRa", [
        ["868 MHz", sheet], ["λ = 300 ÷ 868 = 34.5 cm", sum], ["A quarter: 8.64 cm", sum], ["A real wire acts about 5% longer than it is, so cut <b>8.2 cm</b>", sum], ["It needs a counterpart: the ground of your board, about as large as the wire is long", ""], ["Cut a bit too long at first. You can shorten it, but not lengthen it", ""]]),
      ask(plain("How long is a quarter-wave wire for 2,442 MHz, with the 5% taken off, in mm?", 29.2, "", "300 ÷ 2,442 ÷ 4 × 0.95 = <b>29 mm</b>.", { tol: 0.03 })),
      card("Gain is only direction", `<p>An antenna can't make power. It can only send it in <b>some directions more</b> than others, as a reflector does with a lamp. A gain of 6 dBi means 4 times as strong in its best direction, and weaker elsewhere.</p>`,
        choice("A watch turns with your arm all the time. Which antenna suits it?", ["One with much gain", "One that hears about equally in all directions"], 1, "Gain helps only if you can point it.")),
      card("Fault finding: great on the desk, deaf in the case", `<p>Your badge reaches 40 m on the bench. In its handsome metal frame it reaches 3 m.</p>`,
        choice("What do you try first?", ["More transmit power", "Get metal and battery away from the antenna, or use an antenna outside the frame"], 1, "Metal nearby detunes and shields it. Module datasheets show a “keep-out” zone: no copper, no screws.")),
      lab("deg-p3", "make an antenna", `<p>Cut 29 mm of wire, compare it with the antenna that you bought, and draw a map of your home's Wi-Fi.</p>`),
      reading("p", "In Python: what arrives at 4 m, in dBm? (Leave out the minus.)", "", 30, 34),
      compare("p", "level at 4 m (without the minus)", 32.2, "", "−32.2 dBm in free space. In your home, walls and your body take 10 to 40 dB more."),
      practice],
    gens: [
      () => { const f = M.pick([100, 433, 868, 1575, 2442, 5500]); return plain(`How long is one wave at ${f} MHz, in cm?`, 30000 / f, "", `30,000 ÷ ${f} = <b>${r3(30000 / f)}</b>.`); },
      () => { const f = M.pick([145, 433, 868, 915, 2442]); return plain(`How long do you cut a quarter-wave wire for ${f} MHz (5% short), in mm?`, 300000 / f / 4 * 0.95, "", `300,000 ÷ ${f} ÷ 4 × 0.95 = <b>${r3(300000 / f / 4 * 0.95)}</b>.`); },
      () => { const k = M.pick([1, 2, 3, 4]), p = M.pick([40, 45, 50]); return whole(`You get −${p} dBm at 5 m in the open. What do you get at ${5 * 2 ** k} m? (Leave out the minus.)`, p + 6 * k, `${k} doublings: ${p} + ${6 * k} = <b>${p + 6 * k}</b>.`); },
      () => { const k = M.pick([4, 9, 16, 25, 100]); return plain(`The skin depth in copper is 66 µm at 1 MHz. How many µm at ${k} MHz?`, 66 / Math.sqrt(k), "", `66 ÷ √${k} = <b>${r3(66 / Math.sqrt(k))}</b>.`); },
      () => { const w = M.pick([10, 15, 23, 43, 86]); return plain(`A hollow metal pipe is ${w} mm wide. What's the lowest frequency that gets through, in GHz?`, 150 / w, "", `300 ÷ (2 × ${w}) = <b>${r3(150 / w)}</b>.`); },
      () => oneOf([["Where does a rod antenna hear least?", ["Beside it", "Along its own axis"], 1, "It has a blind spot at its tip."], ["Light and Wi-Fi: what's the difference?", ["Their speed", "Their frequency"], 1, "Both are waves of E and B."], ["Which wall costs Wi-Fi the most?", ["Plasterboard", "Reinforced concrete", "Wood"], 1, "Steel in it, and water too."]])
    ] });

  // ---------- Unit 8 ----------
  G.add("emf", 8, {
    icon: "🦇", summary: "Shout and listen. The time of the echo says how far, and its pitch says how fast.",
    formulas: [
      { f: "Friis: Pr = Pt × Gt × Gr × (λ ÷ 4πd)²", says: "What one antenna gets from another.", ex: "In dB you only add" },
      { f: "radar echo ∝ 1 ÷ d⁴", says: "It thins out on the way there, and again on the way back.", ex: "Twice as far: a sixteenth" },
      { f: "d = c × t ÷ 2", says: "There and back.", ex: "10 ns: 1.5 m" },
      { f: "detail = c ÷ (2 × bandwidth)", says: "How close two things may be.", ex: "250 MHz: 0.6 m" },
      { f: "Doppler: Δf = 2 v ÷ λ", says: "Moving things change the tone.", ex: "1 m/s at 24 GHz: 160 Hz" }],
    steps: [
      card("The link, once more", `<p>In Communications you added up a link budget in dB. Here's where it comes from: the power spreads over a ball of 4πd², and the antenna catches a part of it. A shorter wave has a smaller antenna, which catches less. That's the (λ ÷ 4πd)².</p>`,
        choice("The same power and the same kind of small antenna: which reaches further in the open?", ["868 MHz", "2.4 GHz"], 0, "Its antenna is larger, so it catches more. That's 9 dB.")),
      card("Radar: to the power of four", `<p>On the way out, the wave thins with d². It hits you, you scatter a little of it, and that thins with d² <b>again</b>. So the echo falls with the <b>fourth</b> power.</p>`,
        whole("To see twice as far, how many times more power does a radar need?", 16, "2⁴ = <b>16</b>.")),
      card("Chirp: turn time into pitch", `<p>An echo from 2 m comes back after 13 ns. It's hard to time that. So let the tone <b>climb</b> steadily. When the echo returns, you're already at a higher tone, and the <b>difference</b> tells the distance. A slow converter can measure that difference.</p><p>This is FMCW radar. It's in cars, in your £4 module, and in some phones.</p>`,
        plain("The tone climbs by 250 MHz in 1 ms. An echo comes after 12 ns. How many kHz is the difference?", 3, "", "250 MHz × 12 ns ÷ 1 ms = <b>3 kHz</b>.")),
      worked("two people in a room", [
        ["Sweep 250 MHz: one line is 3 × 10⁸ ÷ (2 × 250 × 10⁶) = <b>0.6 m</b>", sum], ["The FFT shows bumps at 3 and at 7", meas], ["So they stand at <b>1.8 m and 4.2 m</b>", sum], ["From one chirp to the next (2 ms), the second bump's angle turns by 54°", meas], ["54 ÷ 360 × 12.5 mm ÷ 2 = 0.94 mm nearer in 2 ms: <b>0.47 m/s</b>", sum], ["The first one doesn't turn: standing still", ""]]),
      ask(plain("A radar sweeps over 1 GHz. How close may two things be, in cm?", 15, "", "3 × 10⁸ ÷ 2 × 10⁹ = 0.15 m: <b>15 cm</b>.")),
      card("Doppler", `<p>An ambulance sounds higher as it comes and lower as it goes. Radio does the same, twice: on the way to you and back. At 24 GHz, walking gives about 200 Hz. Even your <b>chest</b> moves when you breathe, and turns the angle.</p>`,
        plain("You walk at 1.5 m/s towards a 24 GHz radar (λ = 12.5 mm). How many Hz is the shift?", 240, "", "2 × 1.5 ÷ 0.0125 = <b>240</b>.")),
      card("Fault finding: somebody's always there", `<p>Your presence sensor in the hall says “moving” all night. Nobody's there. The fan heater's on.</p>`,
        choice("What's a good first step?", ["Lower its power supply", "Look at the distance it reports, and ignore that distance"], 1, "The module tells you where. Most let you set a sensitivity for each 75 cm.")),
      lab("deg-f8", "a radar that knows you're there", `<p>Find two people in a noisy echo with an FFT. Then decode the reports of a real module, and catch the one that lies.</p>`),
      reading("k", "In Python: the speed of the second echo, in m/s?", "", 0.4, 0.55),
      compare("k", "speed of the one who walks", 0.47, "", "0.47 m/s, from an angle alone. The true speed in the program is 0.5."),
      practice],
    gens: [
      () => { const b = M.pick([100, 150, 250, 500, 1000, 4000]); return plain(`A radar sweeps over ${b} MHz. How close may two things be, in cm?`, 15000 / b, "", `c ÷ (2 × ${b} MHz) = <b>${r3(15000 / b)}</b>.`); },
      () => { const t = M.pick([4, 10, 20, 40, 100]); return plain(`An echo comes back after ${t} ns. How far away is it, in m?`, t * 0.15, "", `0.3 × ${t} ÷ 2 = <b>${r3(t * 0.15)}</b>.`); },
      () => { const v = M.pick([0.5, 1, 2, 5, 10, 30]); return plain(`Something comes towards a 24 GHz radar (λ = 12.5 mm) at ${v} m/s. How many Hz is the shift?`, 160 * v, "", `2 × ${v} ÷ 0.0125 = <b>${r3(160 * v)}</b>.`); },
      () => { const k = M.int(2, 5); return whole(`Someone walks ${k} times as far away from a radar. How many times weaker is the echo?`, k ** 4, `${k}⁴ = <b>${k ** 4}</b>.`); },
      () => { const f = M.pick([100, 250, 500]), t = M.pick([10, 20, 40]); return plain(`The tone climbs by ${f} MHz in 1 ms. An echo comes after ${t} ns. How many kHz is the difference?`, f * t / 1000, "", `${f} × ${t} ÷ 1,000 = <b>${r3(f * t / 1000)}</b>.`); },
      () => oneOf([["What makes a radar see finer detail?", ["More power", "More bandwidth"], 1, "Power gives range."], ["Why does radar see you sitting still, and a PIR sensor doesn't?", ["It sees your breathing", "It sees your warmth"], 0, "A few millimetres are a large part of a 12.5 mm wave."], ["Can you hide a radar behind a metal plate?", ["Yes", "No"], 1, "Plastic and wood are fine."]])
    ] });
})();
