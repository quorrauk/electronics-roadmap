// Learning helpers used across the guide: a tap-to-explain glossary, "Stuck?" help for each
// step, the parts box, and the photo check for builds.
(function () {
  const { esc } = EB;

  // ---------- Glossary ----------
  // [term, plain-English meaning, lesson to learn more]. Matching ignores case and plurals.
  const GLOSSARY = [
    ["voltage", "The push that makes current flow, measured in volts (V). A battery's voltage is how hard it pushes.", "z-charge"],
    ["current", "How much electricity is flowing, measured in amps (A) or milliamps (mA).", "z-charge"],
    ["resistance", "How much something slows current down, measured in ohms (Ω).", "b-ohm"],
    ["Ohm's law", "Voltage = current × resistance (V = I × R). The most-used formula in electronics.", "b-ohm"],
    ["resistor", "A part that limits current. Its value is shown by coloured bands.", "b-colours"],
    ["LED", "Light-emitting diode: a light that only works one way round and needs a resistor.", "b-led"],
    ["anode", "The + leg of an LED or diode. On an LED it's the longer leg.", "b-led"],
    ["cathode", "The − leg of an LED or diode. On an LED it's the shorter leg, by the flat edge.", "b-led"],
    ["forward voltage", "The voltage an LED or diode needs before current flows: about 2 V for red LEDs, 3 V for blue and white.", "b-led"],
    ["breadboard", "A board for building circuits without soldering. Holes in the same short row are joined inside.", "z-circuits"],
    ["multimeter", "A meter that measures volts, amps and ohms, and beeps when two points are connected.", "z-safety"],
    ["short circuit", "A path with almost no resistance, so a huge current flows. It can melt wires and damage batteries.", "z-safety"],
    ["ground", "The 0 V reference point of a circuit, usually the battery's − side. Everything measures against it.", "z-circuits"],
    ["GND", "Short for ground: the 0 V side of the circuit.", "z-circuits"],
    ["series", "Parts in a line, one after another: the same current flows through each.", "b-series"],
    ["parallel", "Parts side by side across the same two points: they share the same voltage.", "b-parallel"],
    ["polarity", "Which way round a part goes. LEDs, diodes, electrolytic capacitors and batteries all have a + and −.", "b-led"],
    ["capacitor", "A part that stores a little charge, like a tiny fast battery. Used to smooth power and time things.", "c-cap"],
    ["electrolytic", "A type of capacitor with a + and −. Fit it backwards and it can burst.", "c-cap"],
    ["diode", "A one-way valve for current.", "c-diode"],
    ["transistor", "An electronic switch: a small current controls a bigger one.", "c-bjt"],
    ["MOSFET", "A transistor switched by voltage. Used to let a board control motors and bright lights.", "c-mosfet"],
    ["regulator", "A part that turns a higher voltage into a steady lower one, like 5 V into 3.3 V.", "c-zener"],
    ["potentiometer", "A knob that's a variable resistor. Its middle pin gives a voltage that changes as you turn it.", "b-divider"],
    ["voltage divider", "Two resistors that turn a voltage into a smaller one at their middle point.", "b-divider"],
    ["tolerance", "How far a part's real value may be from its label, like ±5%.", "b-colours"],
    ["mAh", "Milliamp-hours: how much charge a battery holds. 1000 mAh gives 100 mA for about 10 hours.", "b-battery"],
    ["LiPo", "Lithium polymer battery: light and powerful, 3.7 V per cell. Treat with care: never short or puncture one.", "b-battery"],
    ["microcontroller", "A tiny computer on one chip that runs your code and controls pins, like the chip on an Arduino or ESP32.", "m-binary"],
    ["Arduino", "A popular beginner microcontroller board and the software you program it with.", "m-binary"],
    ["ESP32", "A low-cost microcontroller with built-in Wi-Fi and Bluetooth.", "m-binary"],
    ["GPIO", "General-purpose input/output: a pin your code can switch on and off, or read.", "m-pull"],
    ["sketch", "An Arduino program.", null],
    ["Serial Monitor", "A window that shows messages your board sends to the computer. Great for finding problems.", "m-serial"],
    ["baud", "How fast serial data is sent, in bits per second. Both ends must use the same number.", "m-serial"],
    ["PWM", "Pulse-width modulation: switching a pin on and off very fast to dim LEDs or slow motors.", "m-pwm"],
    ["duty cycle", "The share of time a PWM signal is on, as a percentage.", "m-pwm"],
    ["ADC", "Analogue-to-digital converter: turns a voltage into a number your code can use.", "m-adc"],
    ["pull-up", "A resistor that holds an input HIGH until something pulls it LOW, so it never reads random values.", "m-pull"],
    ["debounce", "Ignoring the quick on-off flicker when a button's metal contacts bounce.", "m-pull"],
    ["I²C", "A two-wire way (SDA and SCL) for a board to talk to many sensors and screens.", "m-serial"],
    ["SPI", "A fast four-wire way for a board to talk to screens, SD cards and sensors.", "m-serial"],
    ["library", "Ready-made code you add to a project so you don't write everything yourself.", null],
    ["servo", "A motor that turns to an exact angle you choose, usually 0–180°.", null],
    ["datasheet", "The maker's document for a part: its pins, limits and how to use it.", "p-datasheet"],
    ["schematic", "A circuit drawing using symbols instead of pictures of parts.", "z-circuits"],
    ["solder", "Metal you melt with a soldering iron to join parts permanently.", null],
    ["flyback diode", "A diode across a motor or relay coil that soaks up the voltage spike when it switches off.", "c-ind"],
    ["frequency", "How many times something repeats each second, in hertz (Hz).", "d-trig"],
    ["firmware", "The program that lives on a device's chip.", null],
  ];
  const byTerm = new Map(GLOSSARY.map((g) => [g[0].toLowerCase(), g]));
  const terms = GLOSSARY.map((g) => g[0]).sort((a, b) => b.length - a.length);
  const re = new RegExp(`(?<![\\w-])(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(s|es)?(?![\\w-])`, "i");
  const SKIP = new Set(["CODE", "PRE", "A", "BUTTON", "H1", "H2", "SUMMARY", "INPUT", "TEXTAREA", "SELECT", "LABEL"]);

  // Mark the first use of each glossary word in an element, so it can be tapped.
  EB.gloss = function (el) {
    if (!el) return;
    const seen = new Set();
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        for (let p = n.parentElement; p && p !== el; p = p.parentElement) if (SKIP.has(p.tagName) || p.classList.contains("gl")) return NodeFilter.FILTER_REJECT;
        return re.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      let text = n.nodeValue, m; const frag = document.createDocumentFragment(); let changed = false;
      while ((m = re.exec(text))) {
        const key = m[1].toLowerCase();
        if (seen.has(key)) { frag.appendChild(document.createTextNode(text.slice(0, m.index + m[0].length))); text = text.slice(m.index + m[0].length); continue; }
        seen.add(key); changed = true;
        frag.appendChild(document.createTextNode(text.slice(0, m.index)));
        const b = document.createElement("span");
        b.className = "gl"; b.tabIndex = 0; b.setAttribute("role", "button"); b.dataset.t = key; b.textContent = m[0];
        frag.appendChild(b);
        text = text.slice(m.index + m[0].length);
      }
      if (!changed) return;
      frag.appendChild(document.createTextNode(text));
      n.parentNode.replaceChild(frag, n);
    });
  };
  function showTerm(el) {
    const g = byTerm.get(el.dataset.t); if (!g) return;
    let pop = document.getElementById("gl-pop");
    if (!pop) { pop = document.createElement("div"); pop.id = "gl-pop"; pop.className = "card"; document.body.appendChild(pop); }
    pop.innerHTML = `<b>${esc(g[0])}</b><p>${esc(g[1])}</p>${g[2] ? `<a href="#learn/${g[2]}" class="small">📖 Learn more</a>` : ""} <button class="btn small ghost" id="gl-x">Got it</button>`;
    pop.hidden = false;
    const r = el.getBoundingClientRect();
    pop.style.left = Math.max(8, Math.min(window.innerWidth - 300, r.left)) + "px";
    pop.style.top = (r.bottom + 6 + 160 > window.innerHeight ? Math.max(8, r.top - 150) : r.bottom + 6) + "px";
    document.getElementById("gl-x").onclick = () => { pop.hidden = true; };
    EB.bump("glossary");
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest(".gl");
    const pop = document.getElementById("gl-pop");
    if (t) { e.preventDefault(); showTerm(t); }
    else if (pop && !pop.hidden && !e.target.closest("#gl-pop")) pop.hidden = true;
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.classList && e.target.classList.contains("gl")) showTerm(e.target); });
  window.addEventListener("hashchange", () => { const p = document.getElementById("gl-pop"); if (p) p.hidden = true; });
  EB.GLOSSARY = GLOSSARY;

  // ---------- Stuck? ----------
  // Each tip: [when this happens, try this]. Course tips are picked by words in the step.
  const STUCK_LESSON = [
    ["My answer was marked wrong but it looks right", "Check the units. Answers in mA need × 1000 from amps; you can type prefixes like 20m or 4.7k."],
    ["I don't know where to start", "Write down what you know and what you want, then find the formula that links them in ✏️ Whiteboard → Formulas."],
    ["I keep getting it wrong", "Skip once and read the worked answer slowly, then try the next question. The numbers change each time, the method doesn't."],
    ["A word doesn't make sense", "Tap any underlined word for a plain explanation."]
  ];
  const STUCK_COURSE = {
    tinkercad: [
      [/./, "Nothing happens when I press Start Simulation", "Check every wire end lands on a terminal or a hole: hover over it and the connected holes glow green."],
      [/LED/i, "The LED doesn't light", "It might be backwards. The bent leg is the anode (+) and goes towards the battery's +."],
      [/LED/i, "The LED shows a little explosion", "Too much current: add a resistor (220 Ω to 1 kΩ) in series with it."],
      [/breadboard/i, "Parts on the breadboard don't connect", "The long rails run along the edges; the short rows of five holes are joined across, but not across the middle gap."],
      [/multimeter|meter/i, "The meter reads 0 or shorts the circuit", "For current (A) the meter goes in the loop; for voltage (V) it goes across a part."],
      [/code|Arduino|program|Serial|function/i, "The code shows a red error", "Read the first error only. Usually a missing ; or } on the line above the one it names."],
      [/Serial/i, "The Serial Monitor is empty", "You need Serial.begin(9600); in setup(), and the simulation must be running."],
      [/button|Input/i, "The button reads the wrong way round", "With INPUT_PULLUP, pressed reads LOW (0) and released reads HIGH (1). That's normal."],
      [/3D|hole|shape|workplane|lid|case|Import/i, "A hole won't cut into my shape", "Select both the hole and the solid, then Group (Ctrl+G). Holes only cut once grouped."],
      [/3D|workplane/i, "I can't see my shape properly", "Use the view cube in the top left, or press F to zoom to the selected shape."]
    ],
    wokwi: [
      [/./, "The simulation won't start", "Look at the red error underneath the code: usually a missing ; or bracket. Fix the first one first."],
      [/diagram|pins|part/i, "A wire won't connect", "Click exactly on the pin until it highlights. Check diagram.json: each connection names a part id and a pin."],
      [/Librar/i, "\"No such file\" for a library", "Open the Library Manager tab and add it there, then run again."],
      [/Serial/i, "Nothing in the Serial Monitor", "Check Serial.begin(115200); matches, and that you print inside loop() or setup()."],
      [/delay|Timing|millis/i, "Everything else freezes while it waits", "That's delay(). Use millis(): note the time, and check in loop() whether enough has passed."],
      [/I²C|screen|Sensor/i, "The screen or sensor shows nothing", "Check SDA and SCL aren't swapped, and the address (often 0x3C for OLEDs) matches your code."],
      [/Wi-Fi|internet/i, "Wi-Fi won't connect", "In Wokwi the network is called Wokwi-GUEST with no password."],
      [/Debug/i, "I don't know where it goes wrong", "Print a message at each stage with Serial.println(). The last one you see is just before the problem."]
    ]
  };
  const STUCK_BUILD = [
    ["Nothing happens at all", "Measure the supply with a multimeter first: power and ground are the cause of most faults."],
    ["It works on the computer but not the real parts", "Check every ground is joined, and every LED, diode and capacitor is the right way round."],
    ["It works sometimes", "Loose jumper wires: press each one in, or swap them. Breadboard contacts wear out."],
    ["The code won't upload", "Pick the right board and port, try another USB cable (some only charge), and hold BOOT while it connects on ESP32s."],
    ["Something got hot", "Unplug it straight away. Check for a short and that each part is within its ratings."],
    ["I'm still stuck", "Prototype just this part online first, then add pieces back one at a time until it breaks."]
  ];
  EB.stuckHtml = function (st, howtos) {
    let tips = [];
    if (st.kind === "lesson") tips = STUCK_LESSON;
    else if (st.kind === "course") {
      const text = st.st.t + " " + st.st.html.replace(/<[^>]+>/g, " ");
      tips = (STUCK_COURSE[st.course.id] || []).filter(([r]) => r.test(text)).map(([, a, b]) => [a, b]).slice(0, 6);
    } else tips = STUCK_BUILD;
    return `<details class="card stuck"><summary>😕 Stuck? Common problems on this step</summary>
      <dl>${tips.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>
      <div class="row">${(howtos || []).map((h) => `<a class="btn small ghost" href="#howto/${h.id}">🛟 ${esc(h.title)}</a>`).join("")}
      ${st.kind === "build" ? `<a class="btn small ghost" href="#clinic">🩺 Practise fault-finding</a>` : ""}<button class="btn small ghost" data-stuck-wb>✏️ Work it out</button></div></details>`;
  };
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("[data-stuck-wb]")) EB.Board.open(); });

  // ---------- Parts box ----------
  // The same categories as the website's Player HQ, matched against each build's parts list.
  const RD = window.ROADMAP || {};
  const CATS = (RD.partCats || []).map(([id, icon, name, hint, src, flags]) => ({ id, icon, name, hint, re: new RegExp(src, flags) }));
  EB.PART_CATS = CATS;
  EB.partsBox = () => new Set(EB.get("parts", []));
  EB.setPart = (id, on) => { const s = EB.partsBox(); if (on) s.add(id); else s.delete(id); EB.set("parts", [...s]); };
  // For each line of a parts list: which categories it needs, and whether you have them.
  EB.partsCheck = function (parts) {
    const box = EB.partsBox();
    const rows = (parts || []).map((line) => {
      const cats = CATS.filter((c) => c.re.test(line));
      return { line, cats, have: cats.length > 0 && cats.some((c) => box.has(c.id)) };
    });
    return { rows, have: rows.filter((r) => r.have).length, total: rows.length };
  };
  // Pass the project too to get a button that puts its missing parts on the wishlist.
  EB.partsHtml = function (parts, p) {
    const pc = EB.partsCheck(parts);
    if (!pc.total) return "";
    return `<div class="card partsbox"><h3>🧰 Parts <small>${pc.have}/${pc.total} in your parts box</small></h3>
      <ul>${pc.rows.map((r) => `<li class="${r.have ? "have" : ""}"><span>${r.have ? "✅" : "▫️"}</span> ${esc(r.line)}${(EB.myPartsFor ? EB.myPartsFor(r.line) : []).map((m) => ` <a class="mp-link" href="#myparts/${encodeURIComponent(m.id)}">📦 ${esc(m.name)}</a>`).join("")}
        ${r.cats.length ? `<span class="pcats">${r.cats.map((c) => `<label class="pchip"><input type="checkbox" data-cat="${c.id}"${EB.partsBox().has(c.id) ? " checked" : ""}> I have: ${c.icon} ${esc(c.name)}</label>`).join("")}</span>` : ""}</li>`).join("")}</ul>
      <p class="hint">${pc.have === pc.total ? "🎉 You have everything for this build." : "Tick what you own. It's saved in your parts box and used for every build."} <a href="#paths">See your whole parts box</a></p>
      ${p && pc.have < pc.total ? `<div class="row"><button class="btn small ghost" data-wish-proj="${p.id}">🛒 Add the missing parts to my wishlist</button><a class="btn small ghost" href="#wishlist">Open wishlist</a></div>` : ""}</div>`;
  };
  EB.partsBoxHtml = function () {
    const box = EB.partsBox();
    return `<details class="card partsbox"><summary>🧰 My parts box <small>${box.size}/${CATS.length}</small></summary>
      <p class="hint">Tick the kinds of parts you own. Each build then shows what you already have. See each part with its picture in <a href="#myparts">📦 My parts</a>. Need to buy some? <a href="#wishlist">🛒 Open your wishlist</a></p>
      <div class="pcats">${CATS.map((c) => `<label class="pchip"><input type="checkbox" data-cat="${c.id}"${box.has(c.id) ? " checked" : ""}> ${c.icon} ${esc(c.name)}${c.hint ? ` <small>${esc(c.hint)}</small>` : ""}</label>`).join("")}</div></details>`;
  };
  // Builds you can make with what's in your parts box (and haven't built yet).
  EB.canBuild = function (p) { const pc = EB.partsCheck(p.parts); return pc.total > 0 && pc.have === pc.total; };

  // ---------- Photo check ----------
  // A photo of your build (or a simulator screenshot) next to what this step should do.
  // With AI available it also gets a second opinion; without, it's a side-by-side self-check.
  EB.photoCheckHtml = function (expectList) {
    return `<details class="card photocheck"><summary>📷 Check my build with a photo</summary>
      <p class="hint">Take a photo of your breadboard (or a screenshot of Tinkercad or Wokwi), then compare it with what this step should look like.</p>
      <input type="file" accept="image/*" capture="environment" class="pc-file">
      <div class="pc-grid"><img class="pc-img" alt="Your build" hidden><div><b>It should:</b><ul>${expectList.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></div>
      <div class="row"><button class="btn small pc-ai" disabled>🤖 Ask AI to check it</button></div>
      <div class="pc-out"></div>
      <p class="hint">${EB.AI.available() ? "The AI looks at the photo you send and nothing else." : "AI check needs the AI turned on (scanner → AI identify). The side-by-side check works without it."}</p></details>`;
  };
  EB.wirePhotoCheck = function (root, context) {
    const box = root.querySelector(".photocheck"); if (!box) return;
    let photo = null;
    const ai = box.querySelector(".pc-ai");
    box.querySelector(".pc-file").onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const p = await EB.AI.shrink(f); photo = p.b64;
        const img = box.querySelector(".pc-img"); img.src = p.url; img.hidden = false;
        ai.disabled = !EB.AI.available();
        EB.bump("photoChecks");
      } catch (err) { EB.toast(esc(err.message)); }
    };
    ai.onclick = async () => {
      const out = box.querySelector(".pc-out");
      ai.disabled = true; out.innerHTML = `<p class="hint">Looking at your build…</p>`;
      try { out.innerHTML = `<div class="ai">${EB.AI.md(await EB.AI.ask(photo, context.slice(0, 1500), "check"))}</div>`; EB.addXP(10, "Build checked"); }
      catch (err) { out.innerHTML = `<p class="warn">${EB.AI.errorText(err)}</p>`; }
      finally { ai.disabled = false; }
    };
  };
})();
