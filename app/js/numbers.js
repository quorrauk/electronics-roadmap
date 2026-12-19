// "Where the numbers come from": for Tinkercad steps with a real circuit, each part's
// numbers (what they are, where you find them, how to measure them), then questions you
// answer while you play in Tinkercad: measure it, work it out, predict, then check.
// Answers can use your own measurements, so the maths always matches what you see.
(function () {
  const { $, $$, esc } = EB;

  // ---------- Part facts (reused by several steps) ----------
  const P = {
    coin: { icon: "🪙", name: "Coin cell (CR2032)", num: "3 V", from: "Printed on it. That's its voltage when it isn't working hard.",
      hidden: "A hidden resistance inside it, roughly 10 to 40 Ω when new (more as it runs down). It's why a coin cell can light an LED without a resistor: the battery itself limits the current.",
      look: "Search “CR2032 datasheet”, then look for “internal resistance” or “pulse current”." },
    nine: { icon: "🔋", name: "9 V battery", num: "9 V", from: "Printed on it.",
      hidden: "Its internal resistance is only about 1 to 2 Ω, tiny next to a 470 Ω resistor, so you can usually ignore it.",
      look: "Search “9V alkaline battery datasheet internal resistance”." },
    led: { icon: "💡", name: "LED", num: "Forward voltage (Vf) and max current", from: "The datasheet, or measure it. Vf is the voltage the LED “uses up” when it's lit. It's roughly fixed, whatever the current.",
      hidden: "Typical Vf by colour: red about 1.8 to 2.2 V, yellow and orange about 2 V, green about 2 to 3.2 V (it depends on the type), blue and white about 2.8 to 3.4 V. A standard 5 mm LED wants 20 mA or less: that's why Tinkercad warns you above 20 mA.",
      look: "Datasheet words: “Forward Voltage (VF)” and “Forward Current (IF)”. To measure Vf: multimeter on V, one probe on each leg, while it's lit." },
    res: { icon: "〰️", name: "Resistor", num: "Its resistance, in ohms (Ω)", from: "The colour bands on a real one; the little box when you click it in Tinkercad.",
      hidden: "It turns the voltage it gets into a current: I = V ÷ R. In an LED circuit it gets whatever voltage the LED doesn't use.",
      look: "The 🔍 Scan tab reads colour bands. Real resistors are within 5% (gold band) or 1% (brown band) of their value." },
    meter: { icon: "📟", name: "Multimeter", num: "Whatever you set it to: V, A or Ω", from: "You choose the mode.",
      hidden: "On A (current) it must be in the loop, so the current flows through it. On V (voltage) it goes across a part, one probe each side.",
      look: "In Tinkercad, click the meter and pick the mode. Hovering over a lit LED also shows its current." },
    uno: { icon: "🧠", name: "Arduino Uno pin", num: "5 V when HIGH, 0 V when LOW", from: "The board runs at 5 V, so a HIGH pin gives about 5 V.",
      hidden: "Each pin can safely give about 20 mA (40 mA is the absolute limit). The INPUT_PULLUP resistor inside the chip is about 20 to 50 kΩ.",
      look: "Search “ATmega328P datasheet”: “DC Current per I/O Pin” and “Pull-up resistor”." },
    pot: { icon: "🎛️", name: "Potentiometer", num: "Its total resistance (often 10 kΩ)", from: "Printed on it, or set in Tinkercad.",
      hidden: "With the outer legs on 5 V and GND, the middle leg gives any voltage from 0 to 5 V, depending on the knob. That's a voltage divider.",
      look: "Measure with a multimeter on V between the middle leg and GND while you turn it." },
    button: { icon: "🔘", name: "Push button", num: "About 0 Ω when pressed, open when not", from: "It's just a switch.",
      hidden: "Pressing it connects the pin to GND, so the only thing between 5 V and GND is the pull-up resistor inside the chip.",
      look: "Multimeter on V between pin 2 and GND: about 5 V released, 0 V pressed." },
  };

  // ---------- Questions per step ----------
  // choice: pick one. measure: type what Tinkercad shows (saved as v.id). calc: work it out; answer may use your measurements.
  const r1 = (x) => Math.round(x * 10) / 10, r0 = Math.round;
  const STEPS = {
    "c:tinkercad:2": {
      parts: ["coin", "led"],
      intro: "No resistor in this circuit, so where does the current come from? V = I × R with R = 0 would mean endless current. There is a resistor: it's hiding inside the battery. Let's find it.",
      qs: [
        { type: "choice", id: "limit", ask: "With no resistor, what stops the current being huge?", options: ["The LED", "The battery's own internal resistance", "The wires", "Nothing, it is huge"], answer: 1,
          why: "Wires are almost 0 Ω, and an LED isn't a resistor: it just uses up about the same voltage whatever the current. So what's left is the battery's own internal resistance." },
        { type: "measure", id: "vf", ask: "Run the simulation. Put a Multimeter on V across the LED (one probe on each leg). What voltage does the LED use (Vf)?", unit: "V", min: 1, max: 2.95 },
        { type: "measure", id: "i", ask: "Hover over the LED (or put a meter on A in the loop). What current does it show?", unit: "mA", min: 0.1, max: 200 },
        { type: "calc", id: "left", ask: "The battery gives 3 V and the LED uses Vf. How many volts are left for the battery's hidden resistance?", unit: "V", needs: ["vf"], f: (v) => 3 - v.vf,
          hints: ["Voltages around a loop add up: battery = LED + hidden resistor.", "Left over = 3 − Vf."], working: (v) => `3 − ${v.vf} = <b>${+(3 - v.vf).toFixed(2)} V</b>` },
        { type: "calc", id: "rint", ask: "Now Ohm's law on that hidden resistor, R = V ÷ I. What's the battery's internal resistance?", unit: "Ω", needs: ["vf", "i"], f: (v) => (3 - v.vf) / (v.i / 1000), tol: 0.06,
          hints: ["Use the left-over voltage and the current you measured.", "Change mA to A first: divide by 1000.", "R = (3 − Vf) ÷ (I ÷ 1000)."], working: (v) => `R = (3 − ${v.vf}) ÷ (${v.i} ÷ 1000) = ${+(3 - v.vf).toFixed(2)} ÷ ${v.i / 1000} = <b>${r1((3 - v.vf) / (v.i / 1000))} Ω</b>. That's the coin cell's internal resistance. Real CR2032s are roughly 10 to 40 Ω.` },
        { type: "calc", id: "pred100", ask: "Predict: add a 100 Ω resistor in series with the LED. What will the current be now?", unit: "mA", needs: ["vf", "i"], f: (v) => (3 - v.vf) / ((3 - v.vf) / (v.i / 1000) + 100) * 1000, tol: 0.2,
          hints: ["The resistances add up: hidden one + 100 Ω.", "Voltage for them is still about 3 − Vf.", "I = (3 − Vf) ÷ (R_internal + 100), then × 1000 for mA."],
          working: (v) => { const R = (3 - v.vf) / (v.i / 1000); return `I = ${+(3 - v.vf).toFixed(2)} ÷ (${r1(R)} + 100) = <b>${r1((3 - v.vf) / (R + 100) * 1000)} mA</b>. Now add the resistor in Tinkercad and compare. It'll be close, a bit higher, because Vf drops a little at low current.`; } },
      ],
    },
    "c:tinkercad:3": {
      parts: ["nine", "res", "led", "meter"],
      intro: "Predict first, then measure. The resistor gets whatever voltage the LED doesn't use, and Ohm's law turns that into the current.",
      qs: [
        { type: "calc", id: "pred", ask: "Before you run it: assume the LED uses about 2 V. Predict the current with 470 Ω.", unit: "mA", f: () => (9 - 2) / 470 * 1000, tol: 0.08,
          hints: ["The resistor gets 9 − 2 = 7 V.", "I = V ÷ R = 7 ÷ 470 amps.", "× 1000 to get mA."], working: () => `(9 − 2) ÷ 470 = 0.0149 A = <b>14.9 mA</b>` },
        { type: "measure", id: "i", ask: "Run it. What does the meter (on A, in the loop) show?", unit: "mA", min: 0.1, max: 200 },
        { type: "measure", id: "vf", ask: "Add a second meter on V across the LED. What's Vf?", unit: "V", min: 1, max: 4 },
        { type: "calc", id: "check", ask: "Use your measured Vf instead of 2 V. What current does Ohm's law give now?", unit: "mA", needs: ["vf"], f: (v) => (9 - v.vf) / 470 * 1000, tol: 0.05,
          hints: ["Resistor voltage = 9 − Vf.", "I = (9 − Vf) ÷ 470, × 1000 for mA."], working: (v) => `(9 − ${v.vf}) ÷ 470 × 1000 = <b>${r1((9 - v.vf) / 470 * 1000)} mA</b>. Compare it with the meter: they should be within a mA or so.` },
        { type: "calc", id: "design", ask: "Design it: what resistor gives exactly 10 mA?", unit: "Ω", needs: ["vf"], f: (v) => (9 - v.vf) / 0.01, tol: 0.06,
          hints: ["Flip Ohm's law: R = V ÷ I.", "V is still 9 − Vf. I is 10 mA = 0.01 A."], working: (v) => `R = (9 − ${v.vf}) ÷ 0.01 = <b>${r0((9 - v.vf) / 0.01)} Ω</b>. Shops sell set values, so you'd pick the nearest: 680 Ω or 820 Ω. Set it in Tinkercad and check the meter.` },
        { type: "calc", id: "k1", ask: "Predict the current with 1 kΩ (1000 Ω).", unit: "mA", needs: ["vf"], f: (v) => (9 - v.vf) / 1000 * 1000, tol: 0.08,
          hints: ["Same as before with R = 1000."], working: (v) => `(9 − ${v.vf}) ÷ 1000 × 1000 = <b>${r1(9 - v.vf)} mA</b>. Change it in Tinkercad and see.` },
      ],
    },
    "c:tinkercad:4": {
      parts: ["uno", "res", "led"],
      intro: "The Arduino pin is your battery now: 5 V when HIGH. Same maths as before.",
      qs: [
        { type: "calc", id: "pred", ask: "Pin 13 gives 5 V, the resistor is 220 Ω, and say the LED uses 2 V. Predict the current.", unit: "mA", f: () => (5 - 2) / 220 * 1000, tol: 0.08,
          hints: ["Resistor voltage = 5 − 2 = 3 V.", "I = 3 ÷ 220 amps, × 1000 for mA."], working: () => `(5 − 2) ÷ 220 × 1000 = <b>13.6 mA</b>` },
        { type: "choice", id: "safe", ask: "Is that safe for the pin and the LED?", options: ["Yes: under 20 mA for both", "No: pins only give 5 mA", "No: LEDs need 50 mA"], answer: 0,
          why: "An Uno pin is happy up to about 20 mA, and so is a standard LED. 13.6 mA is fine." },
        { type: "measure", id: "vf", ask: "Pause the code with the LED on (or set the wait long). Meter on V across the LED: what's Vf?", unit: "V", min: 1, max: 4 },
        { type: "calc", id: "min", ask: "What's the smallest resistor that keeps the current at 20 mA or less?", unit: "Ω", needs: ["vf"], f: (v) => (5 - v.vf) / 0.02, tol: 0.06,
          hints: ["R = V ÷ I, with I = 20 mA = 0.02 A.", "V = 5 − Vf."], working: (v) => `R = (5 − ${v.vf}) ÷ 0.02 = <b>${r0((5 - v.vf) / 0.02)} Ω</b>. Anything bigger is safer (and dimmer). That's why 220 Ω is the usual choice.` },
      ],
    },
    "c:tinkercad:6": {
      parts: ["uno", "button"],
      intro: "Pressing the button joins pin 2 straight to GND. So why doesn't that short out the 5 V? There's a resistor inside the chip.",
      qs: [
        { type: "choice", id: "why", ask: "What limits the current when you press the button?", options: ["The button", "The pull-up resistor inside the chip", "The Serial Monitor", "Nothing flows"], answer: 1,
          why: "INPUT_PULLUP switches on a resistor inside the chip between 5 V and the pin. Pressed, that resistor is the only thing between 5 V and GND." },
        { type: "calc", id: "i", ask: "The Uno's pull-up is about 35 kΩ (35,000 Ω). How much current flows when pressed?", unit: "mA", f: () => 5 / 35000 * 1000, tol: 0.1,
          hints: ["I = V ÷ R = 5 ÷ 35000 amps.", "× 1000 for mA."], working: () => `5 ÷ 35000 × 1000 = <b>0.14 mA</b>. Tiny, so the button and pin are perfectly safe.` },
        { type: "measure", id: "vup", ask: "Meter on V between pin 2 and GND, button not pressed. What does it read?", unit: "V", min: 0, max: 6 },
      ],
    },
    "c:tinkercad:7": {
      parts: ["pot", "uno", "meter"],
      intro: "analogRead turns a voltage into a number. Once you know the rule, you can predict the number from the meter, and the brightness from the number.",
      qs: [
        { type: "measure", id: "v", ask: "Turn the knob somewhere in the middle. Meter on V from the middle leg to GND: what does it read?", unit: "V", min: 0, max: 5 },
        { type: "calc", id: "reading", ask: "analogRead turns 0–5 V into 0–1023. Predict the number the Serial Monitor shows.", unit: "", needs: ["v"], f: (v) => v.v / 5 * 1023, tol: 0.03, abs: 3,
          hints: ["What fraction of 5 V is it?", "reading = V ÷ 5 × 1023."], working: (v) => `${v.v} ÷ 5 × 1023 = <b>${r0(v.v / 5 * 1023)}</b>. Check the Serial Monitor.` },
        { type: "calc", id: "bright", ask: "map() turns that into 0–255 for analogWrite. What brightness number does pin 9 get?", unit: "", needs: ["v"], f: (v) => Math.floor(Math.round(v.v / 5 * 1023) * 255 / 1023), tol: 0.03, abs: 3,
          hints: ["Same fraction, new range.", "brightness = reading × 255 ÷ 1023."], working: (v) => { const rd = r0(v.v / 5 * 1023); return `${rd} × 255 ÷ 1023 = <b>${Math.floor(rd * 255 / 1023)}</b> out of 255, so the LED is on about ${r0(rd / 1023 * 100)}% of the time.`; } },
      ],
    },
  };

  EB.numbersFor = (key) => STEPS[key] || null;

  const state = (key) => (EB.get("numbers", {})[key] || { v: {}, ok: {} });
  const save = (key, s) => { const all = EB.get("numbers", {}); all[key] = s; EB.set("numbers", all); };
  const num = (s) => { const x = parseFloat(String(s).replace(/,/g, "").replace(/[^\d.\-eE]/g, (c) => (c === " " ? "" : " ")).trim()); return isFinite(x) ? x : NaN; };
  const close = (got, want, q) => Math.abs(got - want) <= Math.max(Math.abs(want) * (q.tol || 0.05), q.abs || 0);

  function partHtml(id) {
    const p = P[id];
    return `<details class="nm-part"><summary>${p.icon} <b>${esc(p.name)}</b> <small>${esc(p.num)}</small></summary>
      <p><b>Where the number comes from:</b> ${esc(p.from)}</p><p><b>The bit people miss:</b> ${esc(p.hidden)}</p><p class="hint">🔎 ${esc(p.look)}</p></details>`;
  }
  function qHtml(key, q, i, s) {
    const done = s.ok[q.id], ready = !(q.needs || []).some((n) => s.v[n] === undefined);
    const head = `<p class="nm-ask"><b>${i + 1}.</b> ${q.type === "measure" ? "📏 " : q.type === "calc" ? "🧮 " : "🤔 "}${esc(q.ask)}</p>`;
    if (q.type === "choice") return `<div class="nm-q" data-q="${q.id}">${head}<div class="opts">${q.options.map((o, j) => `<button class="btn ghost opt${done && j === q.answer ? " right" : ""}" data-pick="${j}"${done ? " disabled" : ""}>${esc(o)}</button>`).join("")}</div><p class="nm-out">${done ? esc(q.why) : ""}</p></div>`;
    const val = q.type === "measure" ? (s.v[q.id] ?? "") : (s.ans && s.ans[q.id] !== undefined ? s.ans[q.id] : "");
    return `<div class="nm-q${ready ? "" : " nm-wait"}" data-q="${q.id}">${head}
      ${ready ? `<div class="row nm-in"><input inputmode="decimal" aria-label="${esc(q.ask)}" value="${esc(String(val))}" placeholder="${q.type === "measure" ? "What Tinkercad shows" : "Your answer"}"><span class="nm-unit">${esc(q.unit)}</span><button class="btn small" data-go>${q.type === "measure" ? "Save" : "Check"}</button>${q.type === "calc" && !done ? `<button class="btn small ghost" data-hint>💡 Hint</button>` : ""}</div>`
        : `<p class="hint">Fill in the 📏 measurement${(q.needs || []).length > 1 ? "s" : ""} above first, so the answer matches your circuit.</p>`}
      <p class="nm-out">${done && q.type === "calc" ? `✅ ${q.working(s.v)}` : done && q.type === "measure" ? "✅ Saved. The questions below use it." : ""}</p></div>`;
  }
  EB.numbersHtml = function (key) {
    const d = STEPS[key]; if (!d) return "";
    const s = state(key), total = d.qs.length, got = d.qs.filter((q) => s.ok[q.id]).length;
    return `<details class="card numbers" id="nm"${got < total ? " open" : ""}><summary>🔢 Where the numbers come from <small>${got} of ${total}</small></summary>
      <p>${esc(d.intro)}</p>
      <h3>The parts and their numbers</h3>${d.parts.map(partHtml).join("")}
      <h3>Work it out as you build</h3><p class="hint">Keep Tinkercad open next to this. Measure, work it out, then check. Use ✏️ Whiteboard for the sums.</p>
      <div class="nm-qs">${d.qs.map((q, i) => qHtml(key, q, i, s)).join("")}</div></details>`;
  };
  EB.wireNumbers = function (root, key) {
    const d = STEPS[key], box = $("#nm", root); if (!d || !box) return;
    const redraw = () => { const w = document.createElement("div"); w.innerHTML = EB.numbersHtml(key); const nb = w.firstElementChild; nb.open = true; box.replaceWith(nb); EB.wireNumbers(root, key); };
    $$(".nm-q", box).forEach((el) => {
      const q = d.qs.find((x) => x.id === el.dataset.q), out = $(".nm-out", el);
      if (q.type === "choice") {
        $$("[data-pick]", el).forEach((b) => b.onclick = () => {
          const s = state(key);
          if (+b.dataset.pick === q.answer) { s.ok[q.id] = true; save(key, s); EB.addXP(3, "Worked it out"); redraw(); }
          else { b.classList.add("wrong"); out.textContent = "Not quite. Open the part cards above for a clue, then try again."; }
        });
        return;
      }
      const inp = $("input", el), go = $("[data-go]", el), hb = $("[data-hint]", el); if (!inp) return;
      let hints = 0;
      inp.onkeydown = (e) => { if (e.key === "Enter") go.click(); };
      if (hb) hb.onclick = () => { const s = state(key); const h = q.hints[Math.min(hints, q.hints.length - 1)]; hints++; out.innerHTML = `💡 ${esc(h)}${hints >= q.hints.length ? ` <button class="btn small ghost" data-show>Show the working</button>` : ""}`; const sw = $("[data-show]", out); if (sw) sw.onclick = () => { out.innerHTML = `📝 ${q.working(s.v)}`; }; };
      go.onclick = () => {
        const x = num(inp.value), s = state(key);
        if (isNaN(x)) { out.textContent = "Type a number (just the number, the unit's already there)."; return; }
        if (q.type === "measure") {
          if (x < q.min || x > q.max) { out.textContent = `That looks off for this (expect ${q.min} to ${q.max} ${q.unit}). Check the meter's mode and where the probes are.`; return; }
          s.v[q.id] = x; d.qs.forEach((o) => { if ((o.needs || []).includes(q.id)) delete s.ok[o.id]; });
          s.ok[q.id] = true; save(key, s); redraw(); return;
        }
        const want = q.f(s.v);
        s.ans = s.ans || {}; s.ans[q.id] = inp.value;
        if (close(x, want, q)) { s.ok[q.id] = true; save(key, s); EB.addXP(hints ? 3 : 5, "Worked it out"); EB.bump("numbers"); redraw(); }
        else { save(key, s); out.innerHTML = `Not quite${x > want * 10 || x < want / 10 ? `: you're out by about ×${x > want ? r0(x / want) : r0(want / x)}. Check your units (mA vs A, kΩ vs Ω)` : ""}. Try again, or press 💡 Hint.`; }
      };
    });
  };
})();
