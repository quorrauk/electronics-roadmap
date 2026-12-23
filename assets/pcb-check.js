// Design review for the Status Band PCB challenge (status-band-pcb.html and Sparkbench).
// Copied to app/js/pcb-check.js by tools/app/build-data.mjs: edit this copy, not that one.
//
// It reads the learner's own KiCad files in the browser (nothing is uploaded) and answers like a
// reviewer: what works, then a question about what doesn't. A hint, and then the answer, only
// appear when asked for. Plain rules, no AI.
//
//   PCBCheck.net(text, opts)  reviews a schematic netlist (File > Export > Netlist, KiCad format)
//   PCBCheck.pcb(text, opts)  reviews a .kicad_pcb file
//   PCBCheck.mount(root, store)  turns <div data-pcb="..."> placeholders into widgets
(function () {
  "use strict";

  // ---------- KiCad's file format: nested lists in brackets ----------
  function parse(text) {
    const src = String(text), re = /\s*(?:(\()|(\))|"((?:[^"\\]|\\.)*)"|([^\s()"]+))/y;
    const root = []; const stack = [root];
    while (re.lastIndex < src.length) {
      const m = re.exec(src);
      if (!m) break;
      const top = stack[stack.length - 1];
      if (m[1]) { const l = []; top.push(l); stack.push(l); }
      else if (m[2]) { if (stack.length > 1) stack.pop(); }
      else top.push(m[3] !== undefined ? m[3].replace(/\\(.)/g, "$1") : m[4]);
    }
    if (stack.length > 1) throw new Error("cut off");
    return root[0];
  }
  const kids = (n, k) => (n || []).filter((x) => Array.isArray(x) && x[0] === k);
  const kid = (n, k) => kids(n, k)[0];
  const val = (n, k) => { const x = kid(n, k); return x && typeof x[1] === "string" ? x[1] : ""; };
  const num = (n, k) => parseFloat(val(n, k));

  // "270", "270R", "4k7", "5.1k", "10 kΩ", "4.7uF", "100n"
  function value(s) {
    const t = String(s).replace(/,/g, ".").replace(/[Ωω]|ohms?/gi, "R").replace(/µ|μ/g, "u").trim();
    const mul = { R: 1, r: 1, k: 1e3, K: 1e3, M: 1e6, m: 1e-3, u: 1e-6, n: 1e-9, p: 1e-12 };
    let m = /^(\d+)([RrkKMunp])(\d+)/.exec(t);
    if (m) return parseFloat(m[1] + "." + m[3]) * mul[m[2]];
    m = /^(\d*\.?\d+)\s*([RrkKMmunp])?/.exec(t);
    return m ? parseFloat(m[1]) * (mul[m[2]] || 1) : NaN;
  }

  const GND = /(^|\/)(GND\w*|VSS|0V)$/i;
  const V33 = /(^|\/)\+?(3V3|3\.3V|VDD_?3V3|VCC_?3V3|VDD33|3V3_\w+)$/i;
  const USBNET = /(^|\/)(VBUS|\+?5V|USB_?5V|VUSB|\+5V_USB)$/i;
  const BATNET = /(^|\/)\+?(V?BATT?\+?|BATTERY\+?|LIPO\+?)$/i;
  const STRAP = [4, 5, 8, 9, 15], FLASH = [24, 25, 26, 27, 28, 29, 30];
  const list = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

  function gpio(fn) {
    const f = String(fn || "").toUpperCase();
    const m = /(?:GPIO|IO)_?(\d+)/.exec(f) || /^D?(\d+)$/.exec(f);
    if (m) return +m[1];
    if (/MTMS/.test(f)) return 4;
    if (/MTDI/.test(f)) return 5;
    if (/TXD0|U0TXD/.test(f)) return 16;
    if (/RXD0|U0RXD/.test(f)) return 17;
    if (/USB_?D-|USB_?DN|USB_?DM/.test(f)) return 12;
    if (/USB_?D\+|USB_?DP/.test(f)) return 13;
    return null;
  }

  // ---------- Schematic review ----------
  function model(text) {
    const t = parse(text);
    if (!t || t[0] !== "export") {
      const e = new Error("wrong file"); e.kind = t && t[0]; throw e;
    }
    const comps = {}, nets = [];
    kids(kid(t, "components"), "comp").forEach((c) => {
      const lib = kid(c, "libsource"), ref = val(c, "ref");
      const o = { ref, value: val(c, "value"), foot: val(c, "footprint"), part: val(lib, "part"), desc: val(lib, "description") || val(c, "description"), pins: {} };
      o.text = [o.value, o.part, o.desc, o.foot].join(" ");
      comps[ref] = o;
    });
    kids(kid(t, "nets"), "net").forEach((n) => {
      const name = val(n, "name");
      const net = { name, nodes: kids(n, "node").map((x) => ({ ref: val(x, "ref"), pin: val(x, "pin"), fn: val(x, "pinfunction") })) };
      nets.push(net);
      net.nodes.forEach((x) => { if (comps[x.ref]) comps[x.ref].pins[x.pin] = { net, fn: x.fn }; });
    });
    return { comps, nets, all: Object.values(comps) };
  }
  const pinsOf = (c) => Object.entries(c.pins).map(([pin, p]) => ({ pin, fn: p.fn, net: p.net }));
  const netsOf = (c) => [...new Set(pinsOf(c).map((p) => p.net))];
  const other = (c, net) => netsOf(c).find((n) => n !== net);
  const pinFn = (c, re) => pinsOf(c).filter((p) => re.test(p.fn));

  function net(text, opts) {
    opts = opts || {};
    let M;
    try { M = model(text); } catch (e) { return { error: fileError(e, "net") }; }
    const out = [];
    const good = (title, saw) => out.push({ s: "good", title, saw });
    const ask = (id, title, saw, q, hint, answer, s) => out.push({ s: s || "ask", id, title, saw, q, hint, answer });
    const on = (n, re) => M.all.filter((c) => re.test(c.ref) && netsOf(c).includes(n));
    const isRes = (c) => /^R\d/i.test(c.ref) && netsOf(c).length <= 2;

    const mcu = M.all.find((c) => /ESP32|SUPER.?MINI|XIAO/i.test(c.text) && Object.keys(c.pins).length >= 6);
    if (!mcu) {
      ask("mcu", "I can't find the brain", "No part here mentions ESP32 or Super Mini in its value, name or description.",
        "Which symbol is your ESP32-C6, and what is its Value field set to?", "Click the symbol and press E. The Value field is what I read.",
        "Set the symbol's Value to ESP32-C6-SuperMini or ESP32-C6-MINI-1, and name its pins GPIO0, GPIO1 and so on. Then export again.");
      return { items: out };
    }
    const carrier = /SUPER.?MINI|XIAO|DEV.?KIT|DEV.?BOARD/i.test(mcu.text);
    const mcuNet = new Map();
    pinsOf(mcu).forEach((p) => { const g = gpio(p.fn); if (g !== null) mcuNet.set(p.net, g); });
    if (!mcuNet.size) ask("pins", "Your ESP32 pins have no GPIO names", `${mcu.ref}'s pins don't say which GPIO they are, so I can't follow the lights and buttons.`,
      "If you came back to this symbol in six months, how would you know which pin is GPIO 3?", "Pin names are set in the Symbol Editor, one per pin.",
      "Open the symbol in the Symbol Editor and set each Pin name to GPIO0, GPIO1 and so on, matching the board's printed labels.");
    else good(`${carrier ? "Carrier design" : "Bare module design"}, built round ${mcu.value || mcu.ref}`, `I can read ${mcuNet.size} connected GPIO pins.`);

    // Lights
    const leds = M.all.filter((c) => /^(D|LED)\d/i.test(c.ref) && /LED/i.test(c.text) && !/WS28|SK68|NEOPIXEL/i.test(c.text) && Object.keys(c.pins).length >= 2 && Object.keys(c.pins).length <= 3);
    const usedR = {}, ledPins = [];
    const follow = (n, skip) => { // what a net reaches, straight or through one resistor
      const kind = (x) => mcuNet.has(x) ? { k: "gpio", g: mcuNet.get(x) } : GND.test(x.name) ? { k: "gnd" } : V33.test(x.name) ? { k: "3v3" } : USBNET.test(x.name) || BATNET.test(x.name) ? { k: "raw", name: x.name } : null;
      const d = kind(n); if (d) return d;
      for (const r of on(n, /^R\d/i).filter((c) => isRes(c) && c !== skip)) { const o = other(r, n), k = o && kind(o); if (k) return Object.assign(k, { r }); }
      return { k: "?" };
    };
    let goodLeds = 0, statusLeds = 0;
    leds.forEach((d) => {
      const A = pinFn(d, /^A(node)?$/i)[0] || pinsOf(d).find((p) => p.pin === "2"), K = pinFn(d, /^(K|C|cathode)$/i)[0] || pinsOf(d).find((p) => p.pin === "1");
      if (!A || !K) return;
      const a = follow(A.net), k = follow(K.net);
      const name = `${d.ref}${d.value ? ` (${d.value})` : ""}`;
      if (a.k !== "gpio" && k.k !== "gpio") {
        statusLeds++;
        return;
      }
      const g = a.k === "gpio" ? a.g : k.g;
      ledPins.push({ ref: d.ref, g });
      if ((a.k === "gpio" && k.k !== "gnd") || (k.k === "gpio" && a.k !== "3v3")) {
        if (k.k === "gpio" && a.k === "gnd") ask("led-rev-" + d.ref, `${name} can never light`, `Its anode goes to ground and its cathode goes to GPIO ${g}.`,
          "Which way does current flow through an LED, and which end of this one is ever at the higher voltage?", "Find the bar on the symbol. That side has to be the lower voltage.",
          "The LED is backwards. Swap it round: anode towards the GPIO, cathode towards ground.");
        else ask("led-path-" + d.ref, `I can't trace a full loop for ${name}`, `One side reaches GPIO ${g}. The other side doesn't reach ground or 3.3 V through a single resistor.`,
          "Put a finger on the GPIO pin and trace the current. Where does it get back to the battery?", "Look for a wire that stops just short of a pin, or a label spelt two ways.",
          "Each light needs one loop: GPIO, resistor, LED, ground. The resistor can sit on either side of the LED.");
        return;
      }
      const rs = [a.r, k.r].filter(Boolean);
      if (!rs.length) {
        ask("led-nor-" + d.ref, `Nothing limits the current in ${name}`, `It runs straight from GPIO ${g} with no resistor in the loop.`,
          "What decides how much current flows once the LED is past its forward voltage?", "You worked this out in Step 6 of the band build.",
          "Add a series resistor. For about 5 mA from 3.3 V: R = (3.3 − Vf) ÷ 0.005, rounded up to a standard value.");
        return;
      }
      rs.forEach((r) => { (usedR[r.ref] = usedR[r.ref] || []).push(d.ref); });
      const R = rs.reduce((s, r) => s + value(r.value), 0), Vf = /blue|white|true.?green|520 ?nm|525 ?nm/i.test(d.value) ? 3.0 : 2.0;
      if (!(R > 0)) {
        ask("led-val-" + d.ref, `${rs[0].ref} has no value yet`, `Its Value field says "${rs[0].value}".`, `What did you work out for ${name}?`, "R = (supply − forward voltage) ÷ current.",
          "Use the LED sums step: put your LED's forward voltage in and round the result up to a standard value.");
        return;
      }
      const mA = (3.3 - Vf) / R * 1000;
      if (mA > 12) ask("led-hot-" + d.ref, `${name} runs hard`, `${rs.map((r) => r.ref).join(" + ")} is ${rs.map((r) => r.value).join(" + ")}, so about ${mA.toFixed(0)} mA.`,
        "What does that current do to your 12-hour target?", "The LED is the biggest thing on the battery once the chip is asleep.", "Aim for about 5 mA. That needs a few hundred ohms at 3.3 V for red, yellow or yellow-green.");
      else if (mA < 1.5) ask("led-dim-" + d.ref, `${name} may be too dim to read across a room`, `${rs.map((r) => r.ref).join(" + ")} is ${rs.map((r) => r.value).join(" + ")}, so roughly ${mA.toFixed(1)} mA.`,
        "How bright does it need to be outdoors, and have you tried this value on a breadboard?", Vf > 2.5 ? "Blue, white and true green LEDs need about 3 V, which leaves very little for the resistor at 3.3 V." : "Try it on a breadboard in daylight.",
        Vf > 2.5 ? "Choose a yellow-green LED (about 2.1 V), or run this one from a higher voltage through a transistor." : "Lower the resistor towards the value that gives about 5 mA.", "look");
      else goodLeds++;
    });
    Object.entries(usedR).filter(([, d]) => d.length > 1).forEach(([r, d]) => ask("led-share", `${list(d)} share ${r}`, "They all run through the same resistor.",
      "Your three colours have different forward voltages. What happens to the current when the colour changes?", "The brief asks for one resistor per light.",
      "Give each LED its own resistor, sized for its own forward voltage.", "look"));
    if (goodLeds >= 3) good("Three lights, each with a complete loop and a sensible current", "Every one goes from a GPIO, through a resistor and the LED, and back.");
    else if (ledPins.length < 3) ask("led-count", `I found ${ledPins.length} of 3 lights on GPIO pins`, `${leds.length} LED symbol${leds.length === 1 ? "" : "s"} in total${statusLeds ? `, ${statusLeds} of them not on a GPIO` : ""}.`,
      "Which of green, yellow and red can your code not reach yet?", "I look for references starting D or LED, with LED in the name.", "Each light needs its own GPIO, resistor and LED. Check for LEDs that aren't wired yet and for labels spelt two ways.");

    // Buttons
    const sw = M.all.filter((c) => /^(SW|S|BTN|B)\d/i.test(c.ref) || /SW_Push|TACT|PUSH.?BUTTON/i.test(c.text));
    const slides = sw.filter((c) => /SPDT|DPDT|SLIDE|SPST(?!.*PUSH)/i.test(c.text) && !/PUSH|TACT/i.test(c.text));
    const btnPins = []; let bootBtn = false;
    sw.filter((c) => !slides.includes(c)).forEach((b) => {
      const ns = netsOf(b).filter((n) => !/^unconnected-/i.test(n.name)), hit = ns.map((n) => follow(n)).filter((x) => x.k === "gpio");
      const en = ns.some((n) => n.nodes.some((x) => x.ref === mcu.ref && /^(EN|CHIP_?(PU|EN)|RST|RESET)/i.test(x.fn)));
      if (en) return;
      if (ns.length === 1 && Object.keys(b.pins).length > 1) {
        ask("btn-short-" + b.ref, `Pressing ${b.ref} changes nothing`, "Both of its sides are on the same net.", "What is different on the board when this button is down?",
          "Four-legged buttons have two pairs of legs that are always joined.", "Put the GPIO on one pair and ground on the other pair. Check the footprint's pad numbers against the datasheet drawing.");
        return;
      }
      if (!hit.length) return;
      const g = hit[0].g;
      if (g === 9) { bootBtn = true; return; }
      if (!ns.some((n) => GND.test(n.name))) ask("btn-gnd-" + b.ref, `${b.ref} doesn't pull its pin to ground`, `It reaches GPIO ${g}, but its other side isn't GND.`,
        "Your code uses INPUT_PULLUP. What does the pin read when the button is up, and what must it read when it's down?", "The chip holds the pin HIGH by itself. The button's job is the opposite.",
        "Connect the button's other side to GND.");
      else btnPins.push({ ref: b.ref, g });
    });
    if (btnPins.length >= 3) good("Three buttons, each pulling its own pin to ground", "That matches INPUT_PULLUP in the band's code.");
    else ask("btn-count", `I found ${btnPins.length} of 3 working colour buttons`, "A working one joins its own GPIO to GND when pressed. BOOT and RESET don't count.",
      "Which colour can't be chosen yet?", "I look for references starting SW, or push buttons.", "Each colour button goes between its own GPIO and GND, with no resistor needed.");

    // Pin choices
    const used = [...ledPins, ...btnPins], strap = used.filter((x) => STRAP.includes(x.g)), usbp = used.filter((x) => x.g === 12 || x.g === 13), fl = used.filter((x) => FLASH.includes(x.g)), ser = used.filter((x) => x.g === 16 || x.g === 17);
    const dup = used.filter((x, i) => used.findIndex((y) => y.g === x.g) !== i);
    if (dup.length) ask("pin-dup", `GPIO ${dup[0].g} has two jobs`, `${list(used.filter((x) => x.g === dup[0].g).map((x) => x.ref))} are on the same pin.`, "What would the code see?", "Count your six signals, then count your pins.", "Give each light and each button its own GPIO.");
    if (strap.length) ask("pin-strap", "A light or button is on a pin the chip reads at start-up", list(strap.map((x) => `${x.ref} on GPIO ${x.g}`)) + ".",
      "What happens if someone is holding that button, or that LED is pulling the pin, while the chip wakes up?", "Look up 'strapping pins' in the ESP32-C6 datasheet.",
      "The strapping pins are GPIO 4, 5, 8, 9 and 15. Move these signals to other pins, then change the pin numbers at the top of the code.");
    if (usbp.length) ask("pin-usb", "You've used a USB pin", list(usbp.map((x) => `${x.ref} on GPIO ${x.g}`)) + ".", "How will you upload code to this board?", "Two pins carry the chip's built-in USB.", "GPIO 12 and 13 are USB D− and D+. Keep them free for uploading.");
    if (fl.length) ask("pin-flash", "You've used a flash memory pin", list(fl.map((x) => `${x.ref} on GPIO ${x.g}`)) + ".", "Where does the chip keep your program?", "Check the pin table for pins used by SPI flash.", "GPIO 24 to 30 belong to the flash. Pick others.");
    if (ser.length) ask("pin-ser", "You've used the serial port's pins", list(ser.map((x) => `${x.ref} on GPIO ${x.g}`)) + ".", "What does the chip print on GPIO 16 while it starts, and what would that LED do?", "It's allowed. Just decide it on purpose.", "GPIO 16 is the chip's serial output and flickers at start-up. GPIO 17 is serial input. Move them if you have spare pins.", "look");
    if (used.length >= 6 && !dup.length && !strap.length && !usbp.length && !fl.length) good("Safe pin choices", `GPIO ${list(used.map((x) => x.g).sort((x, y) => x - y))}: none are start-up, USB or flash pins.`);

    // Battery, charger and USB
    const bat = M.all.find((c) => /^BT\d/i.test(c.ref)) || M.all.find((c) => /^(J|P|CN|BAT)\d/i.test(c.ref) && /BAT|LIPO|LI-?ION/i.test(c.value + " " + c.part) && !/USB/i.test(c.text));
    const batNet = (bat && netsOf(bat).find((n) => !GND.test(n.name) && !/^unconnected-/i.test(n.name))) || M.nets.find((n) => BATNET.test(n.name));
    const chg = M.all.find((c) => /MCP7383|TP405\d|LTC?4054|BQ2\d{4}|MCP73871|CHARGER/i.test(c.value + " " + c.part));
    const usb = M.all.filter((c) => /USB_?C|USB.?TYPE.?C|TYPE-?C/i.test(c.text) && !/ESP32/i.test(c.value + c.part));
    if (!batNet) ask("bat", "I can't find the battery", "No BT symbol, no connector with BAT or LIPO in its value, and no net called VBAT.", "Where does the battery's red wire go?", "Name the connector's value LiPo, or label the net VBAT.",
      "Add a 2-pin battery connector with the value LiPo. Label its + net VBAT and wire its − to GND.");
    if (!chg) ask("chg", "I can't find a charger", "Nothing here looks like a lithium charger chip.", "How does the battery get full again, and what stops it at 4.2 V?", "The brief wants one USB-C socket that charges safely.",
      "Add a single-cell charger chip such as the MCP73831, with its input from USB and its output to VBAT.");
    const usbNets = new Set(M.nets.filter((n) => USBNET.test(n.name)));
    usb.forEach((u) => pinFn(u, /VBUS|^V\+?$/i).forEach((p) => usbNets.add(p.net)));
    if (chg) pinFn(chg, /^(VDD|VCC|VIN|IN|V\+)$/i).forEach((p) => usbNets.add(p.net));
    if (carrier) pinFn(mcu, /^(5V|\+5V|VBUS|VIN)$/i).forEach((p) => usbNets.add(p.net));
    if (batNet) {
      if (usbNets.has(batNet)) ask("bat-usb", "The battery is wired straight to USB power", `They are both on the net "${batNet.name}".`, "What voltage is on that net when USB is plugged in, and what is the most a lithium cell may ever see?",
        "A full cell is 4.2 V. USB is 5 V.", "Never join them. USB feeds the charger's input. Only the charger's output touches the battery.");
      else {
        const reach = new Set([batNet]);
        for (let grew = true; grew;) { grew = false; slides.forEach((s) => { const ns = netsOf(s); if (ns.some((n) => reach.has(n))) ns.forEach((n) => { if (!reach.has(n)) { reach.add(n); grew = true; } }); }); }
        const joined = [...reach].find((n) => usbNets.has(n));
        if (joined) ask("bat-sw", "One switch is all that keeps 5 V off the battery", `With the switch on, VBAT joins "${joined.name}", which USB also feeds.`,
          "The hand-wired band has a warning about this. What happens on your board if someone forgets it?", "Look up 'load sharing' or 'power path' for single-cell chargers. A P-channel MOSFET and a Schottky diode are the usual parts.",
          "Add a power path: USB feeds the board through a Schottky diode, and the battery feeds it through a P-channel MOSFET whose gate is held high by USB, so it turns off when USB is plugged in. Then the board can never push 5 V into the cell.");
        else if (chg) good("USB and the battery only meet at the charger", "Plugging in can't push 5 V into the cell.");
      }
      if (slides.some((s) => netsOf(s).some((n) => n === batNet || /SYS|BAT/i.test(n.name)))) good("There's a real off switch in the battery's path", "It won't go flat in a drawer.");
      else ask("off", "I can't see an off switch on the battery", "No slide switch touches the battery net.", "How long would the band last in a drawer with everything asleep?", "The brief asks for fully off.", "Put a small slide switch between the battery side and the rest of the board, where it can't stop the charger reaching the cell.", "look");
    }
    if (chg) {
      const prog = pinFn(chg, /PROG|ISET/i)[0], cell = +opts.mAh || 0, max = +opts.maxmA || cell;
      const r = prog && on(prog.net, /^R\d/i).find((x) => netsOf(x).some((n) => GND.test(n.name)));
      if (prog && !r) ask("prog", "The charger doesn't know how fast to charge", `${chg.ref}'s ${prog.fn} pin has no resistor to ground.`, "What does the datasheet say this pin is for?", "Search the datasheet for PROG.", "Fit a resistor from PROG to GND. On an MCP73831, the current in mA is 1000 ÷ the resistor in kΩ.");
      else if (r) {
        const R = value(r.value) / 1000, k = /TP4056/i.test(chg.text) ? 1200 : /MCP7383|4054/i.test(chg.text) ? 1000 : 0, mA = k && R > 0 ? k / R : NaN;
        if (!(mA > 0)) ask("prog-man", "Check the charge current yourself", `${r.ref} is ${r.value}. I don't have the formula for ${chg.value}.`, "What current does the datasheet give for that value?", "Look for a table or formula beside the PROG or ISET pin.", "Work it out from the datasheet, and keep it at or below the cell's maximum charge current.", "look");
        else if (!cell) ask("prog-cell", `The charger is set to about ${mA.toFixed(0)} mA`, `${r.ref} is ${r.value}.`, "Is that right for your cell?", "Fill in the battery size above and check again.", "Charge current in mA should be no more than the cell's mAh, or its datasheet limit if that's lower.", "look");
        else if (mA > max * 1.02) ask("prog-fast", "The charger is too fast for this cell", `${r.ref} is ${r.value}, which gives about ${mA.toFixed(0)} mA. Your limit is ${max} mA.`, "Which way does the current go when the resistor gets bigger?", "Use the formula beside the PROG pin in the datasheet.",
          `You need at least ${(k / max).toFixed(1)} kΩ. Round up to a standard value.`);
        else good("The charge current suits the cell", `About ${mA.toFixed(0)} mA, within your ${max} mA limit.`);
      }
      const capOn = (n) => n && M.all.some((c) => /^C\d/i.test(c.ref) && netsOf(c).includes(n) && netsOf(c).some((x) => GND.test(x.name)) && value(c.value) >= 0.9e-6);
      const vin = pinFn(chg, /^(VDD|VCC|VIN|IN|V\+)$/i)[0];
      if ((vin && !capOn(vin.net)) || (batNet && !capOn(batNet))) ask("chg-cap", "The charger is missing a capacitor", `I can't see one of about 1 µF or more to ground on ${vin && !capOn(vin.net) ? "its input" : "the battery side"}.`, "What does its 'typical application' drawing show on the input and the output?", "It's usually on the first or second page.",
        "The MCP73831 datasheet asks for at least 4.7 µF on both the input and the battery pins, close to the chip.");
    }

    // USB-C
    usb.forEach((u) => {
      const cc = [/^CC1/i, /^CC2/i].map((re) => pinFn(u, re)[0]);
      if (!cc[0] || !cc[1]) return;
      const rr = cc.map((p) => on(p.net, /^R\d/i).find((r) => netsOf(r).some((n) => GND.test(n.name))));
      if (cc[0].net === cc[1].net) ask("cc-join", "CC1 and CC2 are joined", "They share one net.", "A USB-C plug goes in either way up. How does the charger tell?", "Look up the USB-C sink circuit.", "Keep them separate. Each needs its own 5.1 kΩ resistor to GND.");
      else if (!rr[0] || !rr[1]) ask("cc-r", "Some chargers will ignore this socket", `${list(["CC1", "CC2"].filter((_, i) => !rr[i]))} has no resistor to ground.`, "How does a USB-C charger know something wants 5 V?", "Search 'USB-C sink CC resistor'.", "Put a 5.1 kΩ resistor from CC1 to GND and another from CC2 to GND.");
      else if (rr.some((r) => Math.abs(value(r.value) - 5100) > 300)) ask("cc-v", "A CC resistor has an odd value", `They are ${rr.map((r) => r.value).join(" and ")}.`, "What value tells the charger you're a device?", "It's fixed by the USB-C standard.", "Both should be 5.1 kΩ.");
      else good("The USB-C socket asks for power properly", "CC1 and CC2 each have their own 5.1 kΩ to ground.");
    });
    if (!usb.length && !carrier) ask("usb", "I can't find a USB-C socket", "No connector here mentions USB-C.", "How will you charge it and upload code?", "The brief wants both through one socket.", "Add a USB-C socket: VBUS to the charger, D− and D+ to GPIO 12 and 13, and 5.1 kΩ from each CC pin to GND.");

    // Only for a bare module: what the dev board used to do for you
    if (!carrier) {
      const v3 = M.nets.filter((n) => V33.test(n.name)), caps = M.all.filter((c) => /^C\d/i.test(c.ref) && netsOf(c).some((n) => v3.includes(n)) && netsOf(c).some((n) => GND.test(n.name))).map((c) => value(c.value));
      if (caps.some((c) => c >= 9e-6) && caps.some((c) => c > 5e-8 && c < 3e-7)) good("The 3.3 V supply has a big and a small capacitor", "One for bursts, one for fast noise.");
      else ask("decap", "The module's 3.3 V supply isn't ready for radio bursts", `I found ${caps.length} capacitor${caps.length === 1 ? "" : "s"} from 3.3 V to ground.`, "What supplies the first microsecond of a sudden 300 mA pull?", "Read 'power supply' in Espressif's ESP32-C6 schematic checklist.", "Fit 10 µF and 100 nF from 3.3 V to GND, right beside the module's power pin.");
      const en = pinFn(mcu, /^(EN|CHIP_?(PU|EN))/i)[0];
      if (en) {
        const r = on(en.net, /^R\d/i).some((x) => netsOf(x).some((n) => V33.test(n.name))), c = on(en.net, /^C\d/i).some((x) => netsOf(x).some((n) => GND.test(n.name)));
        if (r && c) good("The enable pin waits for the power", "It has its pull-up and its capacitor.");
        else ask("en", "The enable pin isn't finished", `Pull-up to 3.3 V: ${r ? "yes" : "no"}. Capacitor to ground: ${c ? "yes" : "no"}.`, "The chip must stay off until 3.3 V is steady. What makes it wait?", "You met this in the 555 lessons: a resistor and a capacitor make a delay.", "Espressif suggests 10 kΩ from EN to 3.3 V and 1 µF from EN to GND.");
      }
      const boot = [...mcuNet.entries()].find(([, g]) => g === 9);
      if (bootBtn || (boot && M.all.some((c) => /^(TP|J|JP)\d/i.test(c.ref) && netsOf(c).includes(boot[0])))) good("You can get into download mode", "GPIO 9 has a button or a test point.");
      else ask("boot", "There's no way into download mode", "GPIO 9 has no button and no test point.", "If a bad upload crashes at start-up, how do you get back in?", "On the Super Mini, this is what the BOOT button does.", "Give GPIO 9 a button or a test pad to GND. Espressif also shows a pull-up on it.");
      const reg = M.all.find((c) => /1117/.test(c.value + c.part));
      if (reg) ask("ldo", `${reg.value} is an awkward choice for a battery`, "It's a common 3.3 V regulator, made for higher input voltages.", "How many volts above 3.3 V does it need at its input, and what does it use while doing nothing?", "Find 'dropout voltage' and 'quiescent current' in its datasheet, then compare them with a cell at 3.6 V.",
        "The 1117 family needs about a volt of headroom and uses milliamps by itself. Choose a low-dropout regulator with a dropout of a few hundred millivolts, an idle current in microamps and at least 500 mA of output.");
    }

    // Tidy-up
    const blank = M.all.filter((c) => /^[RC]\d/i.test(c.ref) && !(value(c.value) >= 0)), nofoot = M.all.filter((c) => !c.foot && !/^(#|TP|H|FID|LOGO)/i.test(c.ref));
    if (blank.length) ask("vals", "Some parts have no value", list(blank.slice(0, 8).map((c) => c.ref)) + ".", "What would you type into the parts order?", "Select one and press V.", "Give every resistor and capacitor its real value.");
    if (nofoot.length) ask("foot", "Some parts have no footprint", list(nofoot.slice(0, 10).map((c) => c.ref)) + ".", "Which exact part will you buy, and how far apart are its pads?", "Tools → Assign Footprints.", "Choose a footprint for each from the datasheet of the part you'll order.", "look");
    return { items: out };
  }

  // ---------- Board review ----------
  const LIMIT = { bracelet: { w: 45, h: 26, name: "45 × 26 mm" }, pendant: { w: 42, h: 42, name: "42 mm across" } };
  function arcBox(s, m, e) { // true extent of an arc through three points
    const [ax, ay] = s, [bx, by] = m, [cx, cy] = e, d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
    if (Math.abs(d) < 1e-9) return [s, e];
    const q = (x, y) => x * x + y * y;
    const ux = (q(ax, ay) * (by - cy) + q(bx, by) * (cy - ay) + q(cx, cy) * (ay - by)) / d, uy = (q(ax, ay) * (cx - bx) + q(bx, by) * (ax - cx) + q(cx, cy) * (bx - ax)) / d, r = Math.hypot(ax - ux, ay - uy);
    const T = Math.PI * 2, an = (p) => Math.atan2(p[1] - uy, p[0] - ux), norm = (x) => ((x % T) + T) % T, a0 = an(s), mid = norm(an(m) - a0), end = norm(an(e) - a0), ccw = mid <= end;
    const pts = [s, e];
    for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2, k = norm(t - a0); if (ccw ? k <= end : k >= end) pts.push([ux + r * Math.cos(t), uy + r * Math.sin(t)]); }
    return pts;
  }
  function pcb(text, opts) {
    opts = opts || {};
    let t;
    try { t = parse(text); if (!t || t[0] !== "kicad_pcb") { const e = new Error("wrong file"); e.kind = t && t[0]; throw e; } } catch (e) { return { error: fileError(e, "pcb") }; }
    const out = [];
    const good = (title, saw) => out.push({ s: "good", title, saw });
    const ask = (id, title, saw, q, hint, answer, s) => out.push({ s: s || "ask", id, title, saw, q, hint, answer });
    const pt = (n, k) => { const x = kid(n, k); return x ? [parseFloat(x[1]), parseFloat(x[2])] : null; };
    const names = {}; kids(t, "net").forEach((n) => { names[n[1]] = n[2]; });
    const netName = (n) => { const x = kid(n, "net"); return x ? (x[2] !== undefined ? x[2] : names[x[1]] !== undefined ? names[x[1]] : x[1]) : val(n, "net_name"); };
    const onLayer = (n, l) => val(n, "layer") === l;

    // Outline
    const ends = [], pts = []; let closed = 0, open = 0;
    const g = (k) => kids(t, k).filter((n) => onLayer(n, "Edge.Cuts"));
    g("gr_line").forEach((n) => { const a = pt(n, "start"), b = pt(n, "end"); ends.push(a, b); pts.push(a, b); });
    g("gr_arc").forEach((n) => { const a = pt(n, "start"), m = pt(n, "mid"), b = pt(n, "end"); ends.push(a, b); pts.push(...(m ? arcBox(a, m, b) : [a, b])); });
    g("gr_rect").forEach((n) => { closed++; pts.push(pt(n, "start"), pt(n, "end")); });
    g("gr_circle").forEach((n) => { closed++; const c = pt(n, "center"), e = pt(n, "end"), r = Math.hypot(e[0] - c[0], e[1] - c[1]); pts.push([c[0] - r, c[1] - r], [c[0] + r, c[1] + r]); });
    g("gr_poly").forEach((n) => { closed++; kids(kid(n, "pts"), "xy").forEach((p) => pts.push([+p[1], +p[2]])); });
    ends.forEach((p, i) => { if (!ends.some((q, j) => j !== i && Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.02)) open++; });
    let box = null;
    if (!pts.length) ask("edge", "The board has no edge", "There is nothing on the Edge.Cuts layer.", "How does the factory know where to cut?", "Pick the Edge.Cuts layer before you draw.", "Draw one closed outline on Edge.Cuts, the shape of your pod or pendant.");
    else {
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      box = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
      const w = box.x1 - box.x0, h = box.y1 - box.y0, L = LIMIT[opts.form] || LIMIT.bracelet;
      if (open) ask("edge-open", "The outline has a gap", `${open} end${open === 1 ? " doesn't" : "s don't"} meet another line.`, "Zoom right in on each corner. Do the lines really touch?", "Turn on snapping to the grid or to object ends.", "Drag the loose ends together until they snap, then run DRC again.");
      else good("The outline is closed", `The board is ${w.toFixed(1)} × ${h.toFixed(1)} mm.`);
      const fits = Math.max(w, h) <= L.w + 0.05 && Math.min(w, h) <= L.h + 0.05;
      if (fits) good(`It fits the ${opts.form === "pendant" ? "pendant" : "bracelet"} limit`, `The limit is ${L.name}.`);
      else ask("size", "It's bigger than the brief allows", `${w.toFixed(1)} × ${h.toFixed(1)} mm. The limit is ${L.name}.`, "Which part is taking the most room for the least use?", "Both sides of the board can hold parts, and small passives can go under the battery.", "Move resistors, capacitors and the charger to the back, or choose smaller packages. 0603 parts can still be soldered by hand.");
    }

    // Parts
    const feet = kids(t, "footprint").concat(kids(t, "module"));
    if (box) {
      const off = feet.filter((f) => { const p = pt(f, "at"); return p && (p[0] < box.x0 - 3 || p[0] > box.x1 + 3 || p[1] < box.y0 - 3 || p[1] > box.y1 + 3); })
        .map((f) => { const p = kids(f, "property").find((x) => x[1] === "Reference"), q = kids(f, "fp_text").find((x) => x[1] === "reference"); return (p && p[2]) || (q && q[2]) || "?"; });
      if (off.length) ask("parked", "Some parts are still parked off the board", list(off.slice(0, 10)) + ".", "Do they belong on this board?", "They land beside the outline when you press F8.", "Move them inside the outline, or delete them from the schematic and update the board.");
      else if (feet.length) good(`All ${feet.length} parts are on the board`, "Nothing is left beside it.");
    }

    // Copper
    const segs = kids(t, "segment").concat(kids(t, "arc")), vias = kids(t, "via"), zones = kids(t, "zone");
    if (!segs.length) ask("tracks", "Nothing is routed yet", "I found no tracks.", "Which connection would you route first, and why?", "Power and the USB pair are hard to move later. Buttons are easy.", "Route short and wide power tracks first, then USB, then the lights and buttons. Let the ground fill do the ground.");
    else {
      const thin = segs.filter((s) => num(s, "width") < 0.149);
      if (thin.length) ask("thin", "Some tracks are very thin", `${thin.length} are under 0.15 mm. The thinnest is ${Math.min(...thin.map((s) => num(s, "width"))).toFixed(2)} mm.`, "What do you gain from going that thin here?", "Factories can go lower, but a first board doesn't need to.", "Use 0.2 mm or more for signals.");
      const pw = segs.filter((s) => { const n = netName(s) || ""; return V33.test(n) || USBNET.test(n) || BATNET.test(n) || /VSYS/i.test(n); }), slim = pw.filter((s) => num(s, "width") < 0.39);
      if (slim.length) ask("power", "Some power tracks are as thin as signal tracks", `${list([...new Set(slim.map(netName))])}: ${slim.length} piece${slim.length === 1 ? "" : "s"} under 0.4 mm.`, "What does the radio's current burst do to the voltage at the far end of a thin track?", "Espressif's layout guide gives a width for the main 3.3 V track.", "Espressif recommends at least 25 mil (0.64 mm) for the main 3.3 V track. Use 0.5 mm or more where it fits, and neck down only at the pads.", "look");
      else if (pw.length) good("Power tracks are wider than signal tracks", `The narrowest is ${Math.min(...pw.map((s) => num(s, "width"))).toFixed(2)} mm.`);
    }
    const tiny = vias.filter((v) => num(v, "drill") < 0.299 || (num(v, "size") - num(v, "drill")) / 2 < 0.125);
    if (tiny.length) ask("via", "Some vias are smaller than they need to be", `${tiny.length} have a hole under 0.3 mm or a very thin ring.`, "What does your factory charge for small holes?", "Board Setup → Design Rules has your via sizes.", "Use a 0.3 mm hole in a 0.6 mm via.");
    const copper = (kid(t, "layers") || []).filter((x) => Array.isArray(x) && /\.Cu$/.test(x[1])).length;
    if (copper > 2) ask("layers", `This is a ${copper}-layer board`, "The brief says 2 layers.", "Which connection forced you to add layers?", "Four layers do make a bare module easier. They cost more.", "Two layers are enough for the carrier version. For the bare module, four is a fair choice if you can say why.", "look");

    // Ground and antenna
    const isKeep = (z) => !!kid(z, "keepout");
    const gz = zones.filter((z) => !isKeep(z) && GND.test(netName(z) || val(z, "net_name")));
    if (!gz.length) ask("gnd", "There's no ground fill", "I can't find a filled zone on GND.", "Every current has to get back to the battery. What path does it take on your board?", "Add a filled zone and give it the GND net.", "Draw a zone over the whole board on the back layer, set its net to GND, and press B to fill it. Then do the front.");
    else good("You have a ground fill", `${gz.length} GND zone${gz.length === 1 ? "" : "s"}.`);
    if (zones.some(isKeep) || feet.some((f) => kids(f, "zone").some(isKeep))) good("There's a keep-out area", "Check that it covers the antenna on both layers and sits at the board's edge.");
    else ask("ant", "Nothing protects the antenna", "There's no keep-out area on the board or inside a footprint.", "What does copper under an antenna do to its signal?", "Find 'module placement' in Espressif's ESP32-C6 PCB layout guide.", "Put the antenna end at the board's edge, or past it, and draw a rule area under it that keeps out tracks, vias and fills on every layer.");

    // Future you
    const silk = kids(t, "gr_text").filter((x) => /SilkS|Silkscreen/i.test(val(x, "layer"))).map((x) => x[1]).join(" ");
    if (/rev|v\d|\d{4}/i.test(silk)) good("The board says which version it is", "You'll be glad of that when rev B arrives.");
    else ask("rev", "The board doesn't say which version it is", "I can't see a revision or date in the silkscreen text.", "When rev B arrives, how will you tell them apart?", "Add text on F.Silkscreen.", "Add a name, a revision and a date, such as 'Status Band rev A 2027-01'.", "look");
    return { items: out, box };
  }

  function fileError(e, want) {
    const k = e.kind;
    if (want === "net") {
      if (k === "kicad_sch") return "That's the schematic itself. I need its netlist: in the Schematic Editor choose File → Export → Netlist, pick the KiCad format, and give me the .net file.";
      if (k === "kicad_pcb") return "That's the board file. Use the board review further down for that one. Here I need the netlist from the Schematic Editor.";
      return "I can't read that as a KiCad netlist. In the Schematic Editor choose File → Export → Netlist, pick the KiCad format, and use the whole .net file.";
    }
    return k === "export" ? "That's a netlist. Here I need the board file that ends in .kicad_pcb." : "I can't read that as a KiCad board. Use the file that ends in .kicad_pcb, from your project folder.";
  }

  // ---------- Drawing a review (also used by Sparkbench's design reviews) ----------
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function html(res) {
    if (res.error) return `<p class="dr-err">${esc(res.error)}</p>`;
    const g = res.items.filter((x) => x.s === "good"), a = res.items.filter((x) => x.s === "ask"), l = res.items.filter((x) => x.s === "look");
    const q = (x) => `<li class="dr-item dr-${x.s}"><b>${esc(x.title)}</b><p>${esc(x.saw)}</p><p class="dr-q">${esc(x.q)}</p>
      <div class="dr-more" hidden data-k="hint"><p><b>Hint:</b> ${esc(x.hint)}</p></div><div class="dr-more" hidden data-k="answer"><p><b>Answer:</b> ${esc(x.answer)}</p></div>
      <button type="button" class="dr-btn" data-dr="hint">Give me a hint</button></li>`;
    return `<div class="dr-out">
      <p class="dr-sum">${a.length ? `${a.length} thing${a.length === 1 ? "" : "s"} to think about${l.length ? `, and ${l.length} to look at` : ""}.` : l.length ? `Nothing wrong that I can see. ${l.length} thing${l.length === 1 ? "" : "s"} worth a look.` : "I can't find anything to question. Now do the checks only you can do."}</p>
      ${g.length ? `<h4>What works</h4><ul>${g.map((x) => `<li class="dr-item dr-good"><b>${esc(x.title)}</b><p>${esc(x.saw)}</p></li>`).join("")}</ul>` : ""}
      ${a.length ? `<h4>Questions for you</h4><ul>${a.map(q).join("")}</ul>` : ""}
      ${l.length ? `<h4>Worth a look</h4><ul>${l.map(q).join("")}</ul>` : ""}</div>`;
  }
  // One tap shows the hint. Only a second, separate tap shows the answer.
  function onTap(e) {
    const b = e.target.closest && e.target.closest("[data-dr]"); if (!b) return;
    const li = b.closest(".dr-item"), k = b.dataset.dr;
    li.querySelector(`[data-k="${k}"]`).hidden = false;
    if (k === "hint") { b.dataset.dr = "answer"; b.textContent = "Show me the answer"; } else b.remove();
  }

  // ---------- The number checks ----------
  const f = (el, k) => parseFloat(String((el.querySelector(`[name="${k}"]`) || {}).value || "").replace(",", "."));
  const say = (ok, t) => `<p class="${ok ? "dr-ok" : "dr-no"}">${t}</p>`;
  const SUMS = {
    led: { title: "Check my LED resistor", in: [["vf", "Forward voltage, from its datasheet (V)"], ["ma", "Current I want (mA)"], ["r", "Resistor I chose (Ω)"]], go(el) {
      const vf = f(el, "vf"), ma = f(el, "ma"), r = f(el, "r");
      if (!(vf > 0 && ma > 0 && r > 0)) return say(0, "Fill in all three boxes.");
      if (vf >= 3.2) return say(0, `A ${vf} V LED on a 3.3 V pin leaves ${(3.3 - vf).toFixed(1)} V for the resistor. What does a small change in either voltage do to the current?`);
      const i = (3.3 - vf) / r * 1000;
      if (i > ma * 1.05) return say(0, `That gives more current than you wanted. When you round to a standard value, which way is safe?`);
      if (i < ma * 0.7) return say(0, `That gives a lot less current than you wanted. Is there a standard value closer to your sum?`);
      return say(1, `That works: about ${i.toFixed(1)} mA. Do it again for the other two colours.`); } },
    charge: { title: "Check my charge current", in: [["mah", "Battery capacity (mAh)"], ["max", "Its maximum charge current, from its datasheet (mA)"], ["set", "Charge current my resistor gives, worked out from the charger's datasheet (mA)"]], go(el) {
      const c = f(el, "mah"), m = f(el, "max"), s = f(el, "set");
      if (!(c > 0 && s > 0)) return say(0, "Fill in the capacity and your charge current.");
      const lim = m > 0 ? Math.min(m, c) : c;
      if (s > lim) return say(0, `Too fast. ${s} mA into this cell is ${(s / c).toFixed(1)}C. Which limit have you gone past, and does the resistor need to be bigger or smaller?`);
      return say(1, `Safe: ${(s / c).toFixed(2)}C, so a full charge takes a bit over ${(c / s).toFixed(1)} hours.${m > 0 ? "" : " Find the datasheet limit too. Some small cells want less than 1C."}`); } },
    run: { title: "Check my battery life", in: [["mah", "Battery capacity (mAh)"], ["led", "LED current (mA)"], ["rest", "Everything else, asleep (mA)"], ["h", "Hours I worked out"]], go(el) {
      const c = f(el, "mah"), l = f(el, "led"), r = f(el, "rest"), h = f(el, "h");
      if (!(c > 0 && l > 0 && r >= 0 && h > 0)) return say(0, "Fill in all four boxes. 'Everything else' includes the regulator and the sleeping chip.");
      const t = c * 0.8 / (l + r);
      if (Math.abs(h - t) > t * 0.08) return say(0, Math.abs(h - c / (l + r)) < t * 0.1 ? "You've used the whole capacity. What did the band build say to multiply by, and why?" : "I get a different number. Did you add both currents, and allow for the usable part of the battery?");
      return t >= 12 ? say(1, `Right: ${t.toFixed(0)} hours. That meets the brief.`) : say(0, `Your sum is right, but ${t.toFixed(0)} hours misses the 12-hour target. What is the easiest thing to change?`); } },
    ldo: { title: "Check my regulator", in: [["drop", "Dropout voltage at a few hundred mA (V)"], ["iq", "Quiescent (idle) current (µA)"], ["imax", "Maximum output current (mA)"], ["vb", "Battery voltage when I call it empty (V)"]], go(el) {
      const d = f(el, "drop"), q = f(el, "iq"), i = f(el, "imax"), v = f(el, "vb");
      if (!(d > 0 && q >= 0 && i > 0 && v > 0)) return say(0, "Find all four numbers first. The first three are in the regulator's datasheet.");
      const bad = [];
      if (i < 500) bad.push("Espressif asks for at least 500 mA. What needs that much, even for a moment?");
      if (v - d < 3.0) bad.push(`At ${v} V, only ${(v - d).toFixed(2)} V comes out. The chip needs at least 3.0 V. Which of your two numbers can you change?`);
      if (q > 200) bad.push(`It uses ${(q / 1000).toFixed(1)} mA doing nothing, all day. How does that compare with the sleeping chip?`);
      return bad.length ? bad.map((b) => say(0, b)).join("") : say(1, "Good choice: enough current, low dropout and a small idle current."); } },
    pins: { title: "Check my six pins", in: [["g", "Green light GPIO"], ["y", "Yellow light GPIO"], ["r", "Red light GPIO"], ["bg", "Green button GPIO"], ["by", "Yellow button GPIO"], ["br", "Red button GPIO"]], go(el) {
      const p = ["g", "y", "r", "bg", "by", "br"].map((k) => f(el, k));
      if (p.some((x) => !(x >= 0 && x <= 30) || x % 1)) return say(0, "Fill in six whole numbers from 0 to 30.");
      const bad = [], hit = (a) => p.filter((x) => a.includes(x));
      if (new Set(p).size < 6) bad.push("Two signals share a pin. How would the code tell them apart?");
      if (hit(STRAP).length) bad.push(`GPIO ${list([...new Set(hit(STRAP))])}: what does the chip use this for in its first milliseconds? Look up 'strapping pins'.`);
      if (hit([12, 13]).length) bad.push(`GPIO ${list([...new Set(hit([12, 13]))])}: how will you upload code?`);
      if (hit(FLASH).length) bad.push(`GPIO ${list([...new Set(hit(FLASH))])}: where does the chip keep your program?`);
      if (bad.length) return bad.map((b) => say(0, b)).join("");
      return say(1, `Those six are safe.${hit([16, 17]).length ? " GPIO 16 and 17 are the serial port, so a light there will flicker at start-up." : ""} Check they're really brought out on your board or module.`); } }
  };

  const CSS = `.dr{border:1px solid rgba(140,160,190,.35);border-radius:10px;padding:.8rem;margin:.8rem 0}.dr h3{margin:0 0 .4rem;font-size:1rem}.dr h4{margin:.9rem 0 .3rem;font-size:.95rem}
.dr label{display:block;margin:.45rem 0;font-size:.9rem}.dr input:not([type=file]),.dr select,.dr textarea{display:block;width:100%;max-width:22rem;box-sizing:border-box;margin-top:.2rem;padding:.5rem;font:inherit;font-size:16px;border:1px solid rgba(140,160,190,.5);border-radius:8px;background:rgba(0,0,0,.18);color:inherit}
.dr textarea{max-width:100%;font-family:monospace;font-size:.85rem}.dr input[type=file]{display:block;max-width:100%;margin-top:.3rem}.dr-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr));gap:0 .8rem}
.dr-btn{min-height:44px;padding:.45rem .9rem;margin:.4rem .4rem 0 0;border:1px solid currentColor;border-radius:8px;background:transparent;color:inherit;font:inherit;font-weight:600;cursor:pointer}.dr-btn:focus-visible{outline:3px solid #7ec8ea;outline-offset:2px}
.dr-out ul{list-style:none;margin:0;padding:0}.dr-item{border-left:4px solid #f0b429;padding:.4rem .7rem;margin:.5rem 0;overflow-wrap:anywhere}.dr-item p{margin:.25rem 0}.dr-good{border-color:#3fae78}.dr-look{border-color:#7ec8ea}.dr-q{font-style:italic}.dr-sum{font-weight:700}
.dr-ok{border-left:4px solid #3fae78;padding-left:.6rem}.dr-no,.dr-err{border-left:4px solid #f0b429;padding-left:.6rem}`;
  function style() { if (!document.getElementById("dr-css")) { const s = document.createElement("style"); s.id = "dr-css"; s.textContent = CSS; document.head.appendChild(s); } }

  const reviewBox = (kind) => kind === "net"
    ? `<h3>🔍 Here's my schematic. What do you think?</h3><p>In the Schematic Editor choose <b>File → Export → Netlist</b>, KiCad format. Then choose that <code>.net</code> file here. It's read on this device and isn't sent anywhere.</p>
      <div class="dr-row"><label>Battery size (mAh)<input name="mAh" inputmode="decimal"></label><label>Its maximum charge current (mA)<input name="maxmA" inputmode="decimal"></label></div>`
    : `<h3>🔍 Here's my board. What do you think?</h3><p>Choose the <code>.kicad_pcb</code> file from your project folder. It's read on this device and isn't sent anywhere.</p>
      <label>I'm making<select name="form"><option value="bracelet">the bracelet (45 × 26 mm or smaller)</option><option value="pendant">the pendant (42 mm across or smaller)</option></select></label>`;

  function mount(root, store) {
    const spots = [...root.querySelectorAll("[data-pcb]")].filter((el) => !el.dataset.on);
    if (!spots.length) return;
    style();
    const all = store.get() || {};
    spots.forEach((el) => {
      const kind = el.dataset.pcb, sum = SUMS[kind], mine = all[kind] || {};
      el.dataset.on = "1"; el.className = "dr";
      if (sum) el.innerHTML = `<h3>🧮 ${sum.title}</h3><div class="dr-row">${sum.in.map(([k, l]) => `<label>${l}<input name="${k}" inputmode="decimal" autocomplete="off"></label>`).join("")}</div><button type="button" class="dr-btn" data-go="1">Check it</button><div class="dr-res" aria-live="polite"></div>`;
      else el.innerHTML = reviewBox(kind) + `<label>My file<input type="file"></label><details><summary>Or paste the file's text</summary><textarea rows="5" spellcheck="false" aria-label="File text"></textarea></details><button type="button" class="dr-btn" data-go="1">Review my design</button><div class="dr-res" aria-live="polite"></div>`;
      el.querySelectorAll("[name]").forEach((i) => { if (mine[i.name]) i.value = mine[i.name]; });
      const res = el.querySelector(".dr-res"), area = el.querySelector("textarea"), file = el.querySelector("input[type=file]");
      const go = () => {
        const v = {}; el.querySelectorAll("[name]").forEach((i) => { v[i.name] = i.value; });
        const now = store.get() || {}; now[kind] = v; store.set(now);
        if (sum) { res.innerHTML = sum.go(el); return; }
        if (!area.value.trim()) { res.innerHTML = `<p class="dr-err">Choose your file first, or paste its text.</p>`; return; }
        res.innerHTML = html(kind === "net" ? net(area.value, v) : pcb(area.value, v));
      };
      el.addEventListener("click", (e) => { if (e.target.closest("[data-go]")) go(); else onTap(e); });
      if (file) file.addEventListener("change", async () => { if (file.files[0]) { area.value = await file.files[0].text(); go(); } });
    });
  }

  window.PCBCheck = { net, pcb, parse, value, html, onTap, style, mount };
  if (typeof document !== "undefined" && document.body && document.body.classList.contains("guide-page")) {
    const KEY = "electronics-roadmap-band-pcb";
    mount(document, { get: () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }, set: (v) => localStorage.setItem(KEY, JSON.stringify(v)) });
  }
})();
