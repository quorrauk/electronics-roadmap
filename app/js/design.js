// "Here's my design. What do you think?" for the early stages. You draw a circuit in the sandbox from a
// brief, then ask for a review: what works, and a question about anything that doesn't. A hint, then the
// answer, only appear when asked for. The checks simulate the learner's own circuit. No AI needed.
// The first tasks come with questions to get you started; later ones are only a brief.
(function () {
  const { esc } = EB, S = EB.Sim;
  const mA = (x) => (Math.abs(x) * 1000).toFixed(1) + " mA";
  const copy = (c) => JSON.parse(JSON.stringify(c));
  // Solve a fresh copy with every burnt part replaced. sw(i, n) says whether switch number n is closed.
  function sim(comps, sw, change) {
    const c = copy(comps); let n = 0;
    c.forEach((x, i) => { delete x.blown; if (x.t === "sw") x.on = sw ? !!sw(n++, i) : true; });
    if (change) change(c);
    const r = S.solve(c);
    return { c, r, I: (i) => Math.abs(r.cur[i]), bat: () => c.reduce((s, x, i) => s + (x.t === "bat" ? Math.abs(r.cur[i]) : 0), 0) };
  }
  const where = (comps, t) => comps.map((c, i) => (c.t === t ? i : -1)).filter((i) => i >= 0);
  const Q = (id, title, saw, q, hint, answer, s) => ({ s: s || "ask", id, title, saw, q, hint, answer });
  const good = (title, saw) => ({ s: "good", title, saw });

  // Questions that suit any circuit: the right battery, a complete loop, nothing shorted.
  function basics(comps, volts) {
    const out = [], bat = where(comps, "bat");
    if (!bat.length) return [Q("nobat", "There's no battery yet", "Nothing is pushing current round.", "Where will the energy come from?", "It's one of the parts in the toolbar.", `Add a battery, tap it with Select, and set it to ${volts} V.`)];
    if (bat.length > 1) out.push(Q("bats", "There's more than one battery", `I count ${bat.length}.`, "What does the brief say you have?", "Two batteries can add up, or fight each other.", `Use one ${volts} V battery.`));
    else if (comps[bat[0]].v !== volts) out.push(Q("volts", "Your battery isn't the one in the brief", `Yours is ${comps[bat[0]].v} V.`, "What voltage did the brief give you?", "Tap the battery with Select to change it.", `Set it to ${volts} V. Then check your other values, because the currents will change.`));
    if (sim(comps).bat() > 1) out.push(Q("short", "The battery is shorted when everything is switched on", `About ${sim(comps).bat().toFixed(0)} A is flowing.`, "Can you trace a path from + to − that meets no light, lamp or resistor?", "Follow the wires with a finger, starting at +.", "Find the wire or switch that joins + straight to −, and remove it or move it in line with the load."));
    return out;
  }
  // What each light does with every switch on.
  function lights(comps, min, max) {
    const on = sim(comps), out = [];
    where(comps, "led").forEach((i, k) => {
      const I = on.I(i), name = `${comps[i].col} light${where(comps, "led").length > 1 ? " " + (k + 1) : ""}`;
      if (I > max) out.push(Q("hot" + k, `The ${name} gets too much current`, `${mA(I)}${I > 0.03 ? ", enough to burn it out" : ""}.`, "Once an LED is on, what decides how much current flows through it?", "Which part in that loop turns spare voltage into heat? Is it there, and is it big enough?",
        "Put a resistor in series. R = (battery voltage − LED voltage) ÷ the current you want, rounded up."));
      else if (I < 1e-5) {
        const flipped = sim(comps, null, (c) => { [c[i].a, c[i].b] = [c[i].b, c[i].a]; }).I(i) > 1e-4;
        out.push(flipped ? Q("rev" + k, `The ${name} stays dark`, "Its loop is complete, but no current flows.", "Does it matter which way round an LED goes?", "Current goes in at the arrow's flat side and out at its point.", "Turn the LED round: tap it with Select, then Turn round.")
          : Q("open" + k, `The ${name} stays dark`, "No current reaches it, even with every switch on.", "Can you trace one unbroken loop from + through this light and back to −? Is there enough voltage left for it?", "Look for a gap of one dot. If there's no gap, add up the LED voltages in that loop.", "Join the gap with a wire. If several LEDs are in one line, their voltages add up, so you need fewer in that line."));
      } else if (I < min) out.push(Q("dim" + k, `The ${name} is dimmer than the brief wants`, `${mA(I)}, and the brief asks for at least ${mA(min)}.`, "Which way should the resistor change to let more current through?", "Ohm's law: I = V ÷ R, where V is what the LED leaves over.", "Use a smaller resistor. Work it out from the voltage left after the LED."));
    });
    return out;
  }
  const allOk = (n) => good(n === 1 ? "The light runs at a safe, bright current" : `All ${n} lights run at a safe, bright current`, "Nothing burns out.");

  const D = [
    { id: "torch", tier: "zero", icon: "🔦", title: "A torch you'd trust", brief: "A 3 V battery, one red light and a switch. On means bright (5 to 20 mA). Off means completely off.",
      start: ["What has to be true for current to flow at all?", "Where in the loop could a switch go?", "What stops the light taking too much current?"], sum: "A red LED uses about 1.9 V. How much of the 3 V is left, and which part should have it?",
      review(c) {
        const out = basics(c, 3), led = where(c, "led"), sw = where(c, "sw");
        if (!led.length) out.push(Q("noled", "There's no light yet", "I can't find an LED.", "What will shine?", "It's in the toolbar.", "Add a red LED in the loop."));
        const L = lights(c, 0.005, 0.02); out.push(...L);
        if (led.length && !L.length) out.push(allOk(led.length));
        if (!sw.length) out.push(Q("nosw", "It can't be switched off", "There's no switch.", "How do you save the battery when you put it down?", "A switch is a gap you can close.", "Take out one piece of the loop and put a switch there."));
        else if (sim(c, () => false).bat() > 1e-5) out.push(Q("leak", "It still uses the battery when it's off", `${mA(sim(c, () => false).bat())} flows with the switch open.`, "Is there a second way round, past the switch?", "Open the switch and trace every path from +.", "The switch must be in the only path. Remove the wire that goes round it."));
        else if (led.length) out.push(good("Off is really off", "No current flows with the switch open."));
        return out;
      } },
    { id: "pair", tier: "zero", icon: "💡", title: "If one light dies", brief: "A 5 V battery and two red lights, both at 5 to 20 mA. If one light breaks, the other must stay on.",
      start: ["What happens to a loop when any part of it breaks?", "How many separate loops could you draw from one battery?"], sum: "Each loop has the full 5 V. Work out one resistor, then ask whether the second light needs its own.",
      review(c) {
        const out = basics(c, 5), led = where(c, "led");
        if (led.length < 2) out.push(Q("two", "I need two lights to look at", `I can see ${led.length}.`, "What does the brief ask for?", "Both should be red.", "Add another LED."));
        const L = lights(c, 0.005, 0.02); out.push(...L);
        if (led.length >= 2 && !L.length) out.push(allOk(led.length));
        if (led.length >= 2) {
          const dies = led.filter((i) => { const s = sim(c, null, (x) => { x[i].open = true; }); return led.some((j) => j !== i && s.I(j) < 0.002); });
          if (dies.length) out.push(Q("chain", "One broken light takes the other with it", "I broke each light in turn, and the other went dark.", "How many paths are there from + to −?", "In a series loop, every part is a link in one chain.", "Give each light its own path from + to −: put them in parallel, each with its own resistor."));
          else out.push(good("One light can break without the other noticing", "I broke each one in turn to check."));
          const hurt = led.some((i) => { const s = sim(c, null, (x) => { x[i].open = true; }); return led.some((j) => j !== i && s.I(j) > 0.02); });
          if (hurt) out.push(Q("shared", "When one light breaks, the other is overloaded", "The survivor's current goes over 20 mA.", "What are the two lights sharing?", "Look at which resistor each light's current goes through.", "Give each light its own resistor, so neither depends on the other."));
        }
        return out;
      } },
    { id: "signal", tier: "basics", icon: "🚦", title: "Three-colour signal", brief: "A 3.3 V supply, and one green, one yellow and one red light, each with its own switch. Each light runs at 3 to 6 mA when it's on. This is the Status Band before it had a chip.",
      start: ["Do the three colours need the same resistor?"],
      review(c) {
        const out = basics(c, 3.3), led = where(c, "led"), sw = where(c, "sw"), miss = ["green", "yellow", "red"].filter((k) => !led.some((i) => c[i].col === k));
        if (miss.length) out.push(Q("cols", "A colour is missing", `I can't see: ${miss.join(", ")}.`, "Which three colours does the band show?", "Tap an LED with Select to change its colour.", "You need one green, one yellow and one red LED."));
        const L = lights(c, 0.003, 0.006); out.push(...L);
        if (led.length >= 3 && !L.length) out.push(allOk(led.length));
        if (sw.length < 3) out.push(Q("sw3", "There aren't enough switches", `I count ${sw.length}.`, "How will you show only yellow?", "One decision for each light.", "Give each light its own switch, in that light's branch."));
        else if (led.length >= 3) {
          const alone = sw.map((_, k) => { const s = sim(c, (n) => n === k); return led.filter((i) => s.I(i) > 0.001); });
          if (alone.every((a) => a.length === 1) && new Set(alone.map((a) => a[0])).size >= 3) out.push(good("Each switch controls exactly one light", "I tried them one at a time."));
          else out.push(Q("mix", "A switch doesn't control just one light", `With one switch on at a time, I see ${alone.map((a) => a.length).join(", ")} lights.`, "What else is in the same path as that switch?", "Try each switch on its own and watch.", "Draw three separate branches between + and −. Each has one switch, one resistor and one light."));
        }
        return out;
      } },
    { id: "allnight", tier: "basics", icon: "🌙", title: "All-night glow", brief: "A 9 V battery that holds 500 mAh. At least three red lights, each at 5 mA or more, running for at least 60 hours.",
      start: ["What's the most current the battery can give if it must last 60 hours?"],
      review(c) {
        const out = basics(c, 9), led = where(c, "led");
        if (led.length < 3) out.push(Q("three", "You need more lights", `I can see ${led.length}.`, "How many does the brief want?", "At least three.", "Add more red LEDs."));
        const L = lights(c, 0.005, 0.02); out.push(...L);
        if (led.length >= 3 && !L.length) out.push(allOk(led.length));
        const I = sim(c).bat(), h = I > 1e-5 ? 0.5 / I : 0;
        if (h && h < 60) out.push(Q("hours", "The battery won't last the brief", `It draws ${mA(I)}, so about ${h.toFixed(0)} hours.`, "Can the same current light more than one LED before it goes back to the battery?", "How many volts do three red LEDs use between them, and how many do you have?", "Put the three LEDs in series with one resistor. The same few milliamps light all three. R = (9 − 3 × 1.9) ÷ the current."));
        else if (h && led.length >= 3 && !L.length) out.push(good("It lasts long enough", `It draws ${mA(I)}, so about ${h.toFixed(0)} hours.`));
        return out;
      } },
    { id: "fused", tier: "parts", icon: "🧯", title: "A lamp that fails safely", brief: "Run a 6 V, 0.5 W lamp from a 5 V battery through a switch. It will be a little dim, and that's fine. If the lamp ever shorts, a fuse must blow. The fuse must not blow in normal use.",
      review(c) {
        const out = basics(c, 5), lamp = where(c, "lamp"), fuse = where(c, "fuse"), sw = where(c, "sw");
        if (!lamp.length) out.push(Q("nolamp", "There's no lamp yet", "I can't find one.", "What is the circuit for?", "It's in the toolbar.", "Add a lamp and set it to 6 V."));
        if (!fuse.length) out.push(Q("nofuse", "Nothing protects the wires", "There's no fuse.", "If the lamp became a plain piece of wire, what would limit the current?", "It has to be in the path of all the current.", "Put a fuse in series, next to the battery."));
        if (!sw.length) out.push(Q("nosw", "It can't be switched off", "There's no switch.", "Where does the brief want one?", "It goes in series.", "Add a switch in the loop."));
        if (lamp.length) {
          const on = sim(c), I = on.I(lamp[0]);
          if (I < 0.05) out.push(Q("dark", "The lamp isn't properly lit", `It gets ${mA(I)} with the switch on.`, "What else in the loop is using up the voltage?", "Does a filament lamp need a resistor?", "Wire battery, fuse, switch and a 6 V lamp in one loop, with nothing else in it."));
          else out.push(good("The lamp lights", `${mA(I)} with the switch on.`));
          if (fuse.length) {
            const f = fuse[0], If = on.I(f), sh = sim(c, null, (x) => { x[lamp[0]].t = "wire"; });
            if (If > c[f].v) out.push(Q("early", "The fuse blows in normal use", `It's rated ${S.fmtI(c[f].v)} and normally carries ${mA(If)}.`, "What current does the lamp need?", "P = V × I, or look at the lamp's current here.", "Choose the next rating above the lamp's normal current, with some room to spare."));
            else if (If > 0.8 * c[f].v) out.push(Q("tight", "The fuse is close to its limit in normal use", `${mA(If)} through a ${S.fmtI(c[f].v)} fuse.`, "What happens on a cold morning, when the filament takes more current at switch-on?", "A cold filament has a much lower resistance than a hot one.", "Go up one rating.", "look"));
            if (sh.I(f) <= c[f].v) out.push(Q("around", "The fuse survives a shorted lamp", "I shorted the lamp, and the fuse didn't carry enough to blow.", "Does the lamp's current go through the fuse?", "Trace the path from + to the lamp.", "Move the fuse into the lamp's own path."));
            else if (c[f].v > 0.5) out.push(Q("big", "The fuse is much bigger than it needs to be", `It lets ${S.fmtI(c[f].v)} through.`, "What could that much current do to a thin wire before the fuse acts?", "Compare it with the lamp's normal current.", "Pick a rating just above normal use.", "look"));
            else if (If <= c[f].v) out.push(good("The fuse blows if the lamp shorts, and holds in normal use", "I tried both."));
          }
        }
        if (sw.length && sim(c, () => false).bat() > 1e-5) out.push(Q("leak", "Off isn't fully off", "Current still flows with the switch open.", "Is there a path round the switch?", "Open it and trace from +.", "Put the switch in the only path."));
        return out;
      } },
    { id: "half", tier: "parts", icon: "⚖️", title: "Exactly half", brief: "From a 9 V battery, make a point that sits at 4.5 V (within 0.1 V), without drawing more than 0.5 mA.",
      review(c) {
        const out = basics(c, 9), res = where(c, "res"), on = sim(c), I = on.bat(), pts = new Map();
        c.forEach((x) => [x.a, x.b].forEach((p) => pts.set(p.join(), on.r.v(p))));
        const best = [...pts.values()].filter((v) => v > 0.3 && v < 8.7).sort((a, b) => Math.abs(a - 4.5) - Math.abs(b - 4.5))[0];
        if (best == null) out.push(Q("none", "There's no in-between voltage yet", "Every point is at 0 V or 9 V, or isn't connected.", "How can two parts share 9 V between them?", "Parts in series share the voltage.", "Put two resistors in series across the battery and use the point between them."));
        else if (Math.abs(best - 4.5) > 0.1) out.push(Q("off", "The voltage isn't half", `The nearest point is at ${best.toFixed(2)} V.`, "If two resistors carry the same current, when do they share the voltage equally?", "V = I × R, and I is the same in both.", "Use two resistors of equal value."));
        else out.push(good("You have a 4.5 V point", `It measures ${best.toFixed(2)} V.`));
        if (I > 0.0005) out.push(Q("waste", "It uses more current than the brief allows", `${mA(I)}, all the time.`, "What sets the current through two resistors in series?", "What stays the same if you make both ten times bigger?", "Keep them equal and make both bigger. Their total must be at least 9 V ÷ 0.5 mA = 18 kΩ."));
        else if (best != null && res.length) out.push(good("It sips from the battery", `${mA(I)}.`));
        return out;
      } }
  ];
  EB.DESIGNS = D;

  const back = "#briefs";
  function startDesign(d) {
    EB.ensure("sandbox");
    const mine = (EB.get("designWork", {}))[d.id];
    EB.startMission({ kind: "Your design", title: `${d.icon} ${d.title}`, goal: d.brief, comps: mine || [], design: d, back, check: () => false,
      intro: (d.start ? `<p><b>To get started, ask yourself:</b></p><ul>${d.start.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : "") + (d.sum ? `<p class="tip">${esc(d.sum)}</p>` : ""),
      onSave: (comps) => { const w = EB.get("designWork", {}); w[d.id] = comps; EB.set("designWork", w); },
      onReview: (items) => {
        if (items.some((x) => x.s === "ask")) return;
        const done = EB.get("designs", {});
        if (!done[d.id]) { done[d.id] = new Date().toISOString().slice(0, 10); EB.set("designs", done); EB.addXP(40, "Design reviewed"); }
      } });
  }
  EB.designList = function () {
    const max = EB.guideTierIndex ? EB.guideTierIndex() : 1, order = EB.COURSE.map((t) => t.id), done = EB.get("designs", {}), work = EB.get("designWork", {});
    return `<div class="card"><h2>🔍 Design it, then show me</h2><p>Draw your own circuit in the sandbox, as rough as you like. Ask for a review at any point. You'll hear what works and get a question about what doesn't. No answers unless you ask for one.</p>
      ${D.filter((d) => order.indexOf(d.tier) <= max).map((d) => `<div class="row"><button class="btn small${done[d.id] ? " ghost" : ""}" data-design="${d.id}">${done[d.id] ? "✅" : d.icon} ${esc(d.title)}</button>${!done[d.id] && work[d.id] && work[d.id].length ? `<span class="hint">Started</span>` : ""}</div>`).join("")}
      <p class="hint">Ready for a real board? Take on <a href="#build/status-band-pcb">the Status Band PCB</a>, which is reviewed the same way.</p></div>`;
  };
  EB.bindDesigns = (root) => root.querySelectorAll("[data-design]").forEach((b) => { b.onclick = () => startDesign(D.find((d) => d.id === b.dataset.design)); });
})();
