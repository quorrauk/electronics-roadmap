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
    clock: { icon: "⏱️", name: "Time in code", num: "Milliseconds (ms)", from: "delay() and millis() count in ms: 1,000 ms = 1 second.",
      hidden: "A blink is on-time plus off-time. How many per second = 1 ÷ (one blink in seconds).",
      look: "Arduino reference: search “Arduino delay()” and “Arduino millis()”." },
    servo: { icon: "🦾", name: "Micro servo", num: "An angle from 0° to 180°", from: "servo.write(angle) sets it.",
      hidden: "Moving 1° at a time with a pause between each, the time for a sweep is (number of steps) × (pause). A real micro servo draws roughly 100 to 250 mA while it moves, far more than a pin can give, so it gets power from 5 V, not a pin.",
      look: "Search “SG90 servo datasheet”: operating speed and current." },
    ldr: { icon: "🌗", name: "Photoresistor (LDR)", num: "Its resistance: low in bright light, high in the dark", from: "Changes with light. Datasheets give it at set light levels (lux), e.g. about 1 kΩ bright to over 100 kΩ dark.",
      hidden: "A board can't read resistance, only voltage. So you pair the LDR with a fixed resistor (10 kΩ here) to make a voltage divider: the voltage in the middle changes with light.",
      look: "Divider rule: Vout = Vin × R_bottom ÷ (R_top + R_bottom). Measure A0's voltage in bright and dark." },
    esp: { icon: "📶", name: "ESP32 pin", num: "3.3 V when HIGH", from: "ESP32 chips run at 3.3 V, not 5 V like an Uno.",
      hidden: "Less voltage left for the resistor means less current with the same resistor, so a dimmer LED. Keep each pin to about 20 mA (40 mA is the limit). The internal pull-up is about 45 kΩ.",
      look: "Search “ESP32 datasheet”: “IOH” (current out of a pin) and “pull-up resistor”." },
  };

  // ---------- Questions per step ----------
  // choice: pick one. measure: type what Tinkercad shows (saved as v.id). calc: work it out; answer may use your measurements.
  const r1 = (x) => Math.round(x * 10) / 10, r0 = Math.round;
  const STEPS = {
    "c:tinkercad:2": {
      parts: ["coin", "led"],
      intro: "No resistor in this circuit, so where does the current come from? V = I × R with R = 0 would mean endless current. There is a resistor: it's hiding inside the battery. Let's find it.",
      qs: [
        { type: "choice", id: "push", ask: "What does the “3V” on the coin cell tell you?", options: ["How hard it pushes current round the loop", "How long it lasts", "How bright the LED will be"], answer: 0,
          why: "Voltage is the push. How long a battery lasts is a different number, its capacity (mAh)." },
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
    "c:tinkercad:5": {
      parts: ["clock", "uno"], warm: true,
      intro: "Code has numbers too. delay() counts in milliseconds, so turning ms into seconds is the first sum every program needs.",
      qs: [
        { type: "calc", id: "s", ask: "delay(200) waits 200 ms. How many seconds is that?", unit: "s", f: () => 0.2, tol: 0.01,
          hints: ["milli means a thousandth: ÷ 1,000.", "200 ÷ 1,000."], working: () => `200 ÷ 1,000 = <b>0.2 s</b>` },
        { type: "calc", id: "period", ask: "One full blink is ON for 200 ms then OFF for 200 ms. How long is one blink?", unit: "ms", f: () => 400, tol: 0.01,
          hints: ["Add the on-time and the off-time."], working: () => `200 + 200 = <b>400 ms</b>` },
        { type: "calc", id: "rate", ask: "How many blinks happen each second?", unit: "", f: () => 2.5, tol: 0.03,
          hints: ["One blink takes 400 ms = 0.4 s.", "Blinks per second = 1 ÷ 0.4."], working: () => `1 ÷ 0.4 = <b>2.5 blinks a second</b>. Count them in Tinkercad: about 5 blinks in 2 seconds.` },
        { type: "calc", id: "ten", ask: "You want exactly 10 blinks a second, with on and off the same length. What number goes in each delay()?", unit: "ms", f: () => 50, tol: 0.03,
          hints: ["One blink must take 1 ÷ 10 = 0.1 s = 100 ms.", "Split that between on and off."], working: () => `100 ms per blink ÷ 2 = <b>delay(50)</b> for on and for off.` },
      ],
    },
    "c:tinkercad:8": {
      parts: ["servo", "clock"],
      intro: "The sweep's speed comes straight from the code: how many steps, times how long each step waits.",
      qs: [
        { type: "calc", id: "sweep", ask: "moveSlowly goes 0° to 180° one degree at a time with delay(10) each step. How long is one sweep?", unit: "s", f: () => 1.8, tol: 0.03,
          hints: ["180 steps × 10 ms.", "Then ÷ 1,000 to get seconds."], working: () => `180 × 10 = 1,800 ms = <b>1.8 s</b>` },
        { type: "measure", id: "t", ask: "Time it in Tinkercad: count seconds for one sweep (roughly is fine). What did you get?", unit: "s", min: 0.5, max: 10 },
        { type: "calc", id: "three", ask: "Make one sweep take 3 seconds. What delay() should each step have?", unit: "ms", f: () => 3000 / 180, tol: 0.06,
          hints: ["3 s = 3,000 ms, shared across 180 steps.", "3,000 ÷ 180."], working: () => `3,000 ÷ 180 = <b>16.7 ms</b>, so delay(17) is close.` },
        { type: "choice", id: "power", ask: "Why does the servo's red wire go to 5V and not to a pin?", options: ["A moving servo needs far more current than a pin can give", "Pins are only for LEDs", "The servo needs exactly 9 V", "It doesn't matter"], answer: 0,
          why: "A micro servo can draw a few hundred mA while it moves; a pin gives about 20 mA. The pin only sends the signal; power comes from 5V." },
      ],
    },
    "c:tinkercad:9": {
      parts: ["ldr", "res", "uno"],
      intro: "The night light needs a number that means “dark”. Measure the two extremes, then pick the threshold yourself, rather than guessing one.",
      qs: [
        { type: "calc", id: "div", ask: "Say the LDR is on top and the 10 kΩ resistor below it (to GND). In bright light the LDR is 1 kΩ. What voltage is at A0?", unit: "V", f: () => 5 * 10 / 11, tol: 0.03,
          hints: ["Vout = Vin × R_bottom ÷ (R_top + R_bottom).", "5 × 10 ÷ (1 + 10). Keep both in kΩ; they cancel."], working: () => `5 × 10 ÷ (1 + 10) = <b>4.55 V</b>. Bright light: high voltage. In the dark the LDR's resistance shoots up, so the voltage falls.` },
        { type: "measure", id: "rb", ask: "Run it with the light slider bright. What number does the Serial Monitor print?", unit: "", min: 0, max: 1023 },
        { type: "measure", id: "rd", ask: "Now slide it to dark. What number now?", unit: "", min: 0, max: 1023 },
        { type: "calc", id: "thr", ask: "Pick the DARK threshold halfway between your two readings. What number?", unit: "", needs: ["rb", "rd"], f: (v) => (v.rb + v.rd) / 2, tol: 0.05, abs: 10,
          hints: ["Halfway = add them and ÷ 2."], working: (v) => `(${v.rb} + ${v.rd}) ÷ 2 = <b>${r0((v.rb + v.rd) / 2)}</b>. Use it in your if: ${v.rb > v.rd ? "below" : "above"} it means DARK.` },
        { type: "calc", id: "volts", ask: "What voltage was at A0 for your dark reading?", unit: "V", needs: ["rd"], f: (v) => v.rd * 5 / 1023, tol: 0.04, abs: 0.02,
          hints: ["Undo analogRead: V = reading × 5 ÷ 1023."], working: (v) => `${v.rd} × 5 ÷ 1023 = <b>${+(v.rd * 5 / 1023).toFixed(2)} V</b>` },
      ],
    },
    "c:wokwi:2": {
      parts: ["esp", "res", "led", "clock"], warm: true,
      intro: "Same LED maths as Tinkercad, with one change: an ESP32 pin gives 3.3 V, not 5 V.",
      qs: [
        { type: "calc", id: "ms", ask: "The number in the Serial Monitor goes up by about 1,000 each second. How many would it go up in a minute?", unit: "ms", f: () => 60000, tol: 0.01,
          hints: ["millis() counts milliseconds.", "60 seconds × 1,000."], working: () => `60 × 1,000 = <b>60,000 ms</b>` },
        { type: "measure", id: "r", ask: "Click your resistor in Wokwi. What resistance is it set to?", unit: "Ω", min: 10, max: 1000000 },
        { type: "calc", id: "i", ask: "The pin gives 3.3 V and a red LED uses about 2 V. What current flows with your resistor?", unit: "mA", needs: ["r"], f: (v) => (3.3 - 2) / v.r * 1000, tol: 0.06,
          hints: ["Resistor voltage = 3.3 − 2 = 1.3 V.", "I = 1.3 ÷ R amps, × 1000 for mA."], working: (v) => `(3.3 − 2) ÷ ${v.r} × 1000 = <b>${+((3.3 - 2) / v.r * 1000).toFixed(2)} mA</b>${(3.3 - 2) / v.r * 1000 < 3 ? ". That's quite dim: try 220 Ω." : "."}` },
        { type: "calc", id: "r220", ask: "Which resistor gives about 6 mA on this 3.3 V pin?", unit: "Ω", f: () => 1.3 / 0.006, tol: 0.08,
          hints: ["R = V ÷ I.", "V = 1.3 V, I = 6 mA = 0.006 A."], working: () => `1.3 ÷ 0.006 = <b>217 Ω</b>, so a 220 Ω resistor.` },
        { type: "choice", id: "dim", ask: "Same LED, same 220 Ω, Uno (5 V) or ESP32 (3.3 V). Which is brighter?", options: ["The Uno: more voltage left for the resistor, so more current", "The ESP32: it's newer", "They're the same: the resistor's the same"], answer: 0,
          why: "Uno: (5 − 2) ÷ 220 = 13.6 mA. ESP32: (3.3 − 2) ÷ 220 = 5.9 mA. Same resistor, less voltage across it, less current." },
      ],
    },
    "c:wokwi:4": {
      parts: ["esp", "button"],
      intro: "The button test uses INPUT_PULLUP, just like Tinkercad, with the ESP32's 3.3 V.",
      qs: [
        { type: "calc", id: "i", ask: "The ESP32's pull-up is about 45 kΩ. How much current flows when you press the button?", unit: "mA", f: () => 3.3 / 45000 * 1000, tol: 0.1,
          hints: ["I = V ÷ R = 3.3 ÷ 45,000 amps.", "× 1000 for mA."], working: () => `3.3 ÷ 45,000 × 1000 = <b>0.073 mA</b> (73 µA). Tiny, so it's safe.` },
        { type: "choice", id: "read", ask: "With INPUT_PULLUP, what does digitalRead give while the button is pressed?", options: ["LOW", "HIGH", "It flickers"], answer: 0,
          why: "The pull-up holds the pin HIGH; pressing joins it to GND, so it reads LOW. That's why the code checks == LOW for “pressed”." },
      ],
    },
  };

  EB.numbersFor = (key) => STEPS[key] || null;
  // The early circuit steps get the units warm-up too.
  ["c:tinkercad:2", "c:tinkercad:3", "c:tinkercad:4"].forEach((k) => { STEPS[k].warm = true; });

  // ---------- Units warm-up: the "simple stuff" everyone forgets ----------
  const WARM = [
    () => { const x = pick([5, 20, 35.9, 150, 470]); return { ask: `${x} mA in amps`, unit: "A", want: x / 1000, how: `milli = thousandths, so ÷ 1,000 (move the point 3 places left): ${x} mA = <b>${x / 1000} A</b>` }; },
    () => { const x = pick([0.02, 0.0359, 0.005, 0.15]); return { ask: `${x} A in milliamps`, unit: "mA", want: x * 1000, how: `A to mA is × 1,000 (point 3 places right): ${x} A = <b>${+(x * 1000).toFixed(3)} mA</b>` }; },
    () => { const x = pick([1, 2.2, 4.7, 10, 47]); return { ask: `${x} kΩ in ohms`, unit: "Ω", want: x * 1000, how: `kilo = thousands, so × 1,000: ${x} kΩ = <b>${x * 1000} Ω</b>` }; },
    () => { const x = pick([220, 470, 1500, 10000]); return { ask: `${x} Ω in kΩ`, unit: "kΩ", want: x / 1000, how: `÷ 1,000: ${x} Ω = <b>${x / 1000} kΩ</b>` }; },
    () => { const x = pick([200, 500, 1500, 2500]); return { ask: `${x} ms in seconds`, unit: "s", want: x / 1000, how: `÷ 1,000: ${x} ms = <b>${x / 1000} s</b>` }; },
    () => { const v = pick([3, 5, 9]), r = pick([1, 2.2, 4.7]); return { ask: `${v} V across ${r} kΩ: current in mA`, unit: "mA", want: v / r, how: `Change to ohms first: ${r} kΩ = ${r * 1000} Ω. I = ${v} ÷ ${r * 1000} = ${+(v / (r * 1000)).toFixed(5)} A = <b>${+(v / r).toFixed(2)} mA</b>. (Shortcut: V ÷ kΩ gives mA directly.)` }; },
  ];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function warmHtml() {
    return `<details class="nm-warm"><summary>🧮 <b>Maths warm-up: units</b> <small>forgotten mA, kΩ and ms? Start here</small></summary>
      <table class="nm-tab"><tr><th>Prefix</th><th>Means</th><th>Example</th></tr>
        <tr><td>m (milli)</td><td>÷ 1,000</td><td>20 mA = 0.02 A</td></tr>
        <tr><td>µ (micro)</td><td>÷ 1,000,000</td><td>100 µA = 0.0001 A</td></tr>
        <tr><td>k (kilo)</td><td>× 1,000</td><td>4.7 kΩ = 4,700 Ω</td></tr>
        <tr><td>M (mega)</td><td>× 1,000,000</td><td>1 MΩ = 1,000,000 Ω</td></tr></table>
      <p><b>The one rule:</b> before V = I × R, change everything to plain volts, amps and ohms. × 1,000 or ÷ 1,000 just moves the decimal point 3 places.</p>
      <p><b>Sense check:</b> small unit, bigger number. 0.02 A is 20 mA, not 0.00002.</p>
      <div class="nm-practice"></div>
      <p class="hint">More practice: <a href="#howto/units">📏 How do I turn mA, kΩ and µF into plain numbers?</a> · <a href="https://learn.sparkfun.com/tutorials/metric-prefixes-and-si-units/conversion" data-ext>SparkFun: metric prefixes ↗</a> · <a href="https://learn.parallax.com/courses/electrical-measurements/lessons/metric-prefixes/" data-ext>Parallax: metric prefixes ↗</a></p></details>`;
  }
  function wireWarm(box) {
    const w = $(".nm-practice", box); if (!w) return;
    const next = () => {
      const q = pick(WARM)();
      w.innerHTML = `<p class="nm-ask">Quick one: <b>${esc(q.ask)}</b></p><div class="row nm-in"><input inputmode="decimal" aria-label="${esc(q.ask)}"><span class="nm-unit">${esc(q.unit)}</span><button class="btn small" data-wgo>Check</button><button class="btn small ghost" data-wnew>Another</button></div><p class="nm-out"></p>`;
      const inp = $("input", w), out = $(".nm-out", w);
      $("[data-wnew]", w).onclick = next;
      inp.onkeydown = (e) => { if (e.key === "Enter") $("[data-wgo]", w).click(); };
      $("[data-wgo]", w).onclick = () => {
        const x = num(inp.value);
        if (isNaN(x)) { out.textContent = "Type a number."; return; }
        const ok = Math.abs(x - q.want) <= Math.abs(q.want) * 0.01 + 1e-9;
        out.innerHTML = (ok ? "✅ " : "Not quite. ") + q.how;
        if (ok) { EB.bump("units"); EB.addXP(1, "Units"); }
      };
    };
    next();
  }

  const state = (key) => Object.assign({ v: {}, ok: {}, ans: {}, pos: 0, pr: {}, cd: {}, chs: {} }, EB.get("numbers", {})[key] || {});
  const save = (key, s) => { const all = EB.get("numbers", {}); all[key] = s; EB.set("numbers", all); };
  const num = (s) => (EB.M && EB.M.answer ? EB.M.answer(s, true) : parseFloat(s));
  const close = (got, want, q) => Math.abs(got - want) <= Math.max(Math.abs(want) * (q.tol || 0.05), q.abs || 0);
  const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const f2 = (x) => +(+x).toFixed(2), f3 = (x) => +(+x).toPrecision(3);

  // ---------- Practice: fresh numbers every time ----------
  const COLOURS = [["red", 2], ["yellow", 2.1], ["green", 2.2], ["blue", 3.1], ["white", 3.2]];
  const RS = [100, 150, 220, 330, 470, 680, 1000, 1500, 2200, 3300, 4700, 10000];
  const PRACTICE = {
    units: () => pick(WARM)(),
    internal: () => { const vf = f2(1.8 + Math.random() * 0.6), r = rint(10, 40), i = f2((3 - vf) / r * 1000);
      return { ask: `A 3 V coin cell lights an LED with Vf = ${vf} V, and the meter says ${i} mA. What's the battery's hidden resistance?`, unit: "Ω", want: (3 - vf) / (i / 1000), tol: 0.04,
        how: `Left over = 3 − ${vf} = ${f2(3 - vf)} V. R = ${f2(3 - vf)} ÷ (${i} ÷ 1000) = <b>${f3((3 - vf) / (i / 1000))} Ω</b>` }; },
    loop: () => { const v = pick([3.3, 5, 9, 12]), [c, vf] = pick(COLOURS.filter((x) => x[1] < v - 0.5));
      return { ask: `A ${v} V supply, a resistor and a ${c} LED (Vf ≈ ${vf} V) in one loop. How many volts does the resistor get?`, unit: "V", want: v - vf, tol: 0.02,
        how: `The voltages round a loop add up to the supply: ${v} − ${vf} = <b>${f2(v - vf)} V</b> for the resistor.` }; },
    ohmI: () => { const v = pick([3, 5, 6, 9, 12]), r = pick(RS);
      return { ask: `${v} V across ${r >= 1000 ? r / 1000 + " kΩ" : r + " Ω"}. What current flows, in mA?`, unit: "mA", want: v / r * 1000, tol: 0.03,
        how: `I = V ÷ R = ${v} ÷ ${r} = ${+(v / r).toPrecision(3)} A = <b>${f3(v / r * 1000)} mA</b>` }; },
    ohmR: () => { const v = pick([3, 5, 9, 12]), i = pick([2, 5, 10, 15, 20, 25]);
      return { ask: `You want ${i} mA to flow with ${v} V across a resistor. What resistance?`, unit: "Ω", want: v / (i / 1000), tol: 0.03,
        how: `R = V ÷ I = ${v} ÷ ${i / 1000} = <b>${f3(v / (i / 1000))} Ω</b>` }; },
    ohmV: () => { const i = pick([2, 5, 10, 20]), r = pick(RS);
      return { ask: `${i} mA flows through ${r >= 1000 ? r / 1000 + " kΩ" : r + " Ω"}. How many volts across it?`, unit: "V", want: i / 1000 * r, tol: 0.03,
        how: `V = I × R = ${i / 1000} × ${r} = <b>${f3(i / 1000 * r)} V</b>` }; },
    led: () => { const v = pick([3.3, 5, 9, 12]), [c, vf] = pick(COLOURS.filter((x) => x[1] < v - 0.5)), i = pick([5, 10, 15, 20]);
      return { ask: `${v} V supply, a ${c} LED (Vf ≈ ${vf} V), and you want ${i} mA. What resistor?`, unit: "Ω", want: (v - vf) / (i / 1000), tol: 0.04,
        how: `R = (${v} − ${vf}) ÷ ${i / 1000} = ${f2(v - vf)} ÷ ${i / 1000} = <b>${f3((v - vf) / (i / 1000))} Ω</b>. Pick the next size up you can buy.` }; },
    esp: () => { const r = pick([100, 150, 220, 330, 470, 1000]);
      return { ask: `ESP32 pin (3.3 V), red LED (Vf ≈ 2 V), ${r} Ω. Current in mA?`, unit: "mA", want: 1.3 / r * 1000, tol: 0.04,
        how: `(3.3 − 2) ÷ ${r} × 1000 = <b>${f3(1.3 / r * 1000)} mA</b>` }; },
    blink: () => { if (Math.random() < 0.5) { const on = pick([50, 100, 125, 200, 250, 500]), off = pick([50, 100, 250, 500]);
        return { ask: `delay(${on}) on, then delay(${off}) off. How many blinks a second?`, unit: "", want: 1000 / (on + off), tol: 0.03,
          how: `One blink = ${on} + ${off} = ${on + off} ms = ${(on + off) / 1000} s. Blinks a second = 1 ÷ ${(on + off) / 1000} = <b>${f3(1000 / (on + off))}</b>` }; }
      const n = rint(3, 12), on = pick([100, 200, 300, 500]);
      return { ask: `Flash ${n} times with delay(${on}) on and delay(${on}) off. How long does it take, in seconds?`, unit: "s", want: n * 2 * on / 1000, tol: 0.02,
        how: `Each flash = ${on} + ${on} = ${2 * on} ms. ${n} × ${2 * on} = ${n * 2 * on} ms = <b>${n * 2 * on / 1000} s</b>` }; },
    sweep: () => { const a = pick([45, 90, 120, 180]), d = pick([5, 10, 15, 20, 30]);
      return { ask: `A servo moves 1° at a time from 0° to ${a}°, with delay(${d}) each step. How long, in seconds?`, unit: "s", want: a * d / 1000, tol: 0.03,
        how: `${a} steps × ${d} ms = ${a * d} ms = <b>${a * d / 1000} s</b>` }; },
    divider: () => { const vin = pick([3.3, 5, 9]), r1 = pick([1, 2.2, 4.7, 10, 22]), r2 = pick([1, 2.2, 4.7, 10, 22]);
      return { ask: `Divider: ${vin} V in, ${r1} kΩ on top, ${r2} kΩ on the bottom (to GND). Voltage in the middle?`, unit: "V", want: vin * r2 / (r1 + r2), tol: 0.03,
        how: `Vout = ${vin} × ${r2} ÷ (${r1} + ${r2}) = <b>${f3(vin * r2 / (r1 + r2))} V</b>` }; },
    adc: () => { if (Math.random() < 0.5) { const v = f2(Math.random() * 5);
        return { ask: `${v} V on A0 (Uno, 5 V). What does analogRead give?`, unit: "", want: v / 5 * 1023, tol: 0.02, abs: 3, how: `${v} ÷ 5 × 1023 = <b>${Math.round(v / 5 * 1023)}</b>` }; }
      const r = rint(0, 1023);
      return { ask: `analogRead gives ${r}. What voltage is on the pin (Uno, 5 V)?`, unit: "V", want: r * 5 / 1023, tol: 0.02, abs: 0.02, how: `${r} × 5 ÷ 1023 = <b>${f2(r * 5 / 1023)} V</b>` }; },
    pullup: () => { const v = pick([3.3, 5]), k = pick([10, 20, 35, 45, 50]);
      return { ask: `Button pressed: ${v} V across a ${k} kΩ pull-up. Current in mA?`, unit: "mA", want: v / k, tol: 0.04, how: `${v} ÷ ${k * 1000} = ${+(v / (k * 1000)).toPrecision(3)} A = <b>${f3(v / k)} mA</b> (shortcut: V ÷ kΩ = mA)` }; },
  };

  // ---------- Challenges: build it yourself (numbers change each time) ----------
  const CH = {
    underN: () => { const n = rint(5, 15); return { title: `Keep it under ${n} mA`, task: `Add a resistor so the LED current is under ${n} mA. Work out the value first, then build it and check with the meter.`, done: `the meter shows less than ${n} mA and the LED still glows.`, hints: [`Total resistance needed ≈ (3 − Vf) ÷ (${n} ÷ 1000).`, "Take away the battery's hidden resistance you found.", "Use the next value up."] }; },
    twoLeds: () => ({ title: "Two LEDs in a row", task: "Add a second LED in series (one after the other) on the coin cell. Predict first: will they light? Write your guess in your notes, then try it.", done: "you can explain what happened using Vf. (Two LEDs need about 2 × Vf. Is 3 V enough?)", hints: ["Add the two forward voltages.", "Compare with 3 V."] }),
    exactN: () => { const n = rint(5, 12); return { title: `Exactly ${n} mA`, task: `Make the meter read ${n} mA (give or take 1). If no single resistor fits, put two in series: their values add.`, done: `the meter reads between ${n - 1} and ${n + 1} mA.`, hints: [`R = (9 − Vf) ÷ ${n / 1000}.`, "Tinkercad lets you type any value, but real shops sell set sizes: try making it from two."] }; },
    colour: () => { const [c, vf] = pick(COLOURS.slice(1)); return { title: `Swap to a ${c} LED`, task: `Change the LED's colour to ${c}. Predict: will the current go up or down? Then measure it.`, done: "your prediction and your measurement agree, or you can say why they don't.", hints: [`A ${c} LED has Vf ≈ ${vf} V.`, "More Vf leaves less voltage for the resistor, so less current."] }; },
    flashN: () => { const n = rint(3, 10); return { title: `Flash ${n} times, then stop`, task: `Make the LED flash exactly ${n} times, then stay off.`, done: `you count ${n} flashes and then nothing.`, hints: ["Look for a “repeat” block (blocks) or a for loop (code).", `repeat ${n} times: on, wait, off, wait.`, "After it, add a very long wait so it doesn't start again."] }; },
    heartbeat: () => { const a = pick([100, 120, 150]), b = pick([600, 800, 1000]); return { title: "Heartbeat", task: `Make it beat like a heart: two quick flashes (${a} ms on, ${a} ms off), then a ${b} ms pause, forever.`, done: "it looks like a heartbeat monitor.", hints: ["Write out the order: on, wait, off, wait, on, wait, off, then the long wait."] }; },
    blinkRate: () => { const n = pick([2, 4, 5, 8, 10]); return { title: `${n} blinks a second`, task: `Change the code so it blinks exactly ${n} times a second, with on and off the same length.`, done: `you count about ${n * 5} blinks in 5 seconds.`, hints: [`One blink = 1000 ÷ ${n} = ${1000 / n} ms.`, "Half of that on, half off."] }; },
    countdown: () => { const n = rint(3, 6); return { title: "Countdown", task: `Flash ${n} slow flashes, then ${n} fast ones, then stay on.`, done: "you can see the change of speed and it ends lit.", hints: ["Two for loops, one after the other.", "Use a different delay in each."] }; },
    holdOn: () => { const t = rint(2, 6); return { title: `Stay on for ${t} seconds`, task: `One press of the button turns the LED on for ${t} seconds, then it goes off by itself.`, done: `a quick press gives ${t} s of light.`, hints: ["When the button reads pressed: LED on, then delay.", `delay(${t * 1000}).`] }; },
    countPress: () => ({ title: "Count the presses", task: "Print how many times the button has been pressed. Each press must count once, however long you hold it.", done: "the number goes up by exactly 1 per press.", hints: ["Keep a variable: int count = 0;", "Remember the last reading. Count only when it changes from not pressed to pressed."] }),
    potPct: () => { const p = pick([25, 40, 50, 60, 75]); return { title: `Only above ${p}%`, task: `Keep the LED off until the knob is more than ${p}% of the way round. Work out the analogRead number for ${p}% first.`, done: `the LED stays off below ${p}% and lights above it.`, hints: [`${p}% of 1023 = ${Math.round(1023 * p / 100)}.`, `if (reading > ${Math.round(1023 * p / 100)}) …`] }; },
    potVolts: () => ({ title: "Print volts", task: "Print the pot's voltage (like 2.47) instead of 0–1023.", done: "the Serial Monitor matches a meter on the middle leg.", hints: ["float volts = reading * 5.0 / 1023;", "Serial.println(volts, 2); prints 2 decimal places."] }),
    sweepT: () => { const a = pick([90, 120, 180]), t = pick([2, 3, 4, 5]); return { title: `0° to ${a}° in ${t} s`, task: `Make the servo sweep from 0° to ${a}° in ${t} seconds.`, done: `you time about ${t} s.`, hints: [`${t * 1000} ms ÷ ${a} steps = ${f3(t * 1000 / a)} ms each.`] }; },
    wiggle: () => { const a = pick([60, 70, 80]), b = pick([100, 110, 120]), n = rint(3, 6); return { title: "Wiggle", task: `Move between ${a}° and ${b}° ${n} times, then stop in the middle.`, done: `you count ${n} wiggles.`, hints: ["A for loop around two writes and two delays.", `Finish with arm.write(${(a + b) / 2}).`] }; },
    beepDark: () => { const n = rint(2, 5); return { title: `${n} beeps at dusk`, task: `Beep ${n} times the moment it gets dark, once only (not over and over while it stays dark).`, done: `sliding to dark gives exactly ${n} beeps.`, hints: ["Remember whether it was dark last time round the loop.", "Beep only when it changes from light to dark."] }; },
    fadeT: () => { const t = pick([2, 3, 5]); return { title: `Fade in over ${t} s`, task: `When it gets dark, fade the LED from off to full over ${t} seconds.`, done: `it takes about ${t} s to reach full.`, hints: [`256 steps in ${t * 1000} ms ≈ ${f3(t * 1000 / 256)} ms per step.`, "for (int b = 0; b <= 255; b++) { analogWrite(9, b); delay(…); }"] }; },
    secs: () => ({ title: "Print seconds", task: "Print the time since start in seconds with one decimal place (like 12.3), not milliseconds.", done: "it goes up by 1.0 each second.", hints: ["millis() / 1000.0 gives seconds as a decimal.", "Serial.println(x, 1);"] }),
    blinkPrint: () => { const n = rint(3, 8); return { title: `${n} blinks, then “done”`, task: `Blink ${n} times, print “done” once, then stop.`, done: `${n} blinks and one “done”.`, hints: ["Do it in setup(), not loop(), so it only happens once."] }; },
    toggle: () => ({ title: "Toggle", task: "Each press switches the LED: on, off, on…", done: "one press = one change, however long you hold it.", hints: ["Keep a variable for the LED's state.", "Only flip it when the button changes from not pressed to pressed."] }),
  };

  // ---------- The step-by-step flow for each step ----------
  // idea: a small new idea (and "how would you know?"). A string: a question id from STEPS. practice: fresh-number practice. challenge: something to build.
  const idea = (title, say, know) => ({ idea: title, say, know });
  const FLOW = {
    "c:tinkercad:2": [
      idea("A battery is a push", "The “3V” printed on the coin cell is its <b>voltage</b>: how hard it pushes current round the loop. More volts, more push.", "It's printed on it. You can also put a multimeter on V across it."),
      "push",
      idea("An LED uses up some of the push", "When it's lit, an LED takes a fairly fixed voltage, its <b>forward voltage (Vf)</b>: about 2 V for red or green. It doesn't behave like a resistor.", "You can't see it. You measure it (meter on V, one probe on each leg, while it's lit), or read it in the LED's datasheet."),
      "vf",
      idea("Current: how much flows", "Current is measured in amps (A). LEDs use thousandths of an amp: <b>milliamps (mA)</b>. 20 mA = 0.02 A. A normal LED is happy up to about 20 mA.", "Hover over the lit LED in Tinkercad, or put a meter on A in the loop."),
      "i",
      idea("A mystery", (v) => `Ohm's law says I = V ÷ R. There's no resistor, so R = 0 and the current should be endless. But your meter says <b>${v.i ?? "a few tens of"} mA</b>. Something is resisting.`, "This is the clue engineers look for: when the maths and the meter disagree, something is missing from your picture."),
      "limit",
      idea("Voltages share out round a loop", "Go round the loop: the battery's 3 V is shared between the LED (Vf) and the battery's own hidden resistance. So the hidden part gets 3 − Vf."),
      "left",
      idea("Ohm's law finds it", "You now know the voltage across the hidden resistance and the current through it. <b>R = V ÷ I</b> (in volts and amps)."),
      "rint",
      idea("Is it real?", "A CR2032 datasheet says roughly 10 to 40 Ω inside. If yours is in that range, you've just measured something you can't see.", "Search “CR2032 datasheet internal resistance”."),
      { practice: "internal", n: 2 },
      "pred100",
      { challenge: "underN" }, { challenge: "twoLeds" },
    ],
    "c:tinkercad:3": [
      idea("Why a resistor now?", "A 9 V battery has almost no hidden resistance. Without a resistor the current would be huge and the LED would pop. The resistor <b>sets the current</b>.", "Tinkercad shows a little explosion without it. A real LED just dies."),
      idea("Share the voltage", "Round the loop: 9 V = LED (about 2 V) + resistor. So the resistor gets 9 − 2 = 7 V, and Ohm's law turns that into a current."),
      "pred",
      { practice: "loop", n: 2 },
      idea("Measure to check", "Your prediction used a guess (2 V). Measuring tells you the truth, and the two should be close."),
      "i", "vf", "check",
      idea("Turn it round: design", "Ohm's law works backwards too: <b>R = V ÷ I</b>. Choose the current you want, then work out the resistor."),
      "design",
      { practice: "led", n: 3 },
      "k1",
      { challenge: "exactN" }, { challenge: "colour" },
    ],
    "c:tinkercad:4": [
      idea("The pin is your battery now", "When the code sets pin 13 HIGH, the pin gives 5 V. LOW gives 0 V. So it's the same LED maths as before, with 5 V.", "The Uno runs at 5 V, so HIGH ≈ 5 V. A meter on V from the pin to GND shows it."),
      "pred", "safe",
      { practice: "ohmI", n: 2 },
      "vf", "min",
      { challenge: "flashN" }, { challenge: "heartbeat" },
    ],
    "c:tinkercad:5": [
      idea("Code counts in milliseconds", "delay() and millis() use <b>ms</b>: 1,000 ms = 1 second. Turning ms into seconds is the first sum every program needs."),
      "s", "period", "rate",
      { practice: "blink", n: 3 },
      "ten",
      { challenge: "blinkRate" }, { challenge: "countdown" },
    ],
    "c:tinkercad:6": [
      idea("A pin can read, too", "With INPUT_PULLUP the pin reads HIGH on its own. The button joins it to GND, so pressed = LOW."),
      idea("Why doesn't it short out?", "There's a resistor inside the chip, the <b>pull-up</b>, between 5 V and the pin. Pressed, it's the only thing between 5 V and GND.", "You can't see it; it's inside the chip. The ATmega328P datasheet lists it (about 20 to 50 kΩ)."),
      "why", "i",
      { practice: "pullup", n: 2 },
      "vup",
      { challenge: "holdOn" }, { challenge: "countPress" },
    ],
    "c:tinkercad:7": [
      idea("A knob that makes any voltage", "With its outer legs on 5 V and GND, a pot's middle leg gives anything from 0 to 5 V as you turn it."),
      "v",
      idea("analogRead turns volts into a number", "0 V reads 0 and 5 V reads 1023. In between it's in proportion: <b>reading = V ÷ 5 × 1023</b>."),
      "reading",
      { practice: "adc", n: 3 },
      "bright",
      { challenge: "potPct" }, { challenge: "potVolts" },
    ],
    "c:tinkercad:8": [
      idea("Speed comes from the code", "A sweep's time is just the number of steps times the pause in each step."),
      "sweep", "t", "three",
      { practice: "sweep", n: 2 },
      "power",
      { challenge: "sweepT" }, { challenge: "wiggle" },
    ],
    "c:tinkercad:9": [
      idea("Boards read voltage, not resistance", "An LDR changes resistance with light, but a pin can only measure voltage. Pair it with a fixed resistor and you get a <b>voltage divider</b>: the middle voltage changes with light.", "Divider rule: Vout = Vin × R_bottom ÷ (R_top + R_bottom)."),
      "div",
      { practice: "divider", n: 2 },
      idea("Let your circuit choose the number", "Don't guess what “dark” means. Measure bright and dark, then pick a number between them."),
      "rb", "rd", "thr", "volts",
      { challenge: "beepDark" }, { challenge: "fadeT" },
    ],
    "c:wokwi:2": [
      idea("Same maths, new board", "An ESP32 pin gives <b>3.3 V</b>, not 5 V. Less voltage for the resistor means less current, so a dimmer LED with the same resistor.", "ESP32 chips run at 3.3 V: it's in their datasheet."),
      "ms",
      "r", "i", "r220",
      { practice: "esp", n: 2 },
      "dim",
      { challenge: "secs" }, { challenge: "blinkPrint" },
    ],
    "c:wokwi:4": [
      idea("Pull-ups again", "The ESP32 has its own pull-up inside (about 45 kΩ). Same idea as the Uno, at 3.3 V."),
      "i", "read",
      { practice: "pullup", n: 1 },
      { challenge: "toggle" }, { challenge: "countPress" },
    ],
  };
  EB.numbersFlow = (key) => FLOW[key] || null;
  EB.numbersPractice = PRACTICE;
  EB.numbersChallenges = CH;

  function partHtml(id) {
    const p = P[id];
    return `<details class="nm-part"><summary>${p.icon} <b>${esc(p.name)}</b> <small>${esc(p.num)}</small></summary>
      <p><b>Where the number comes from:</b> ${esc(p.from)}</p><p><b>The bit people miss:</b> ${esc(p.hidden)}</p><p class="hint">🔎 ${esc(p.look)}</p></details>`;
  }
  const isDone = (it, s, i) => typeof it === "string" ? !!s.ok[it] : it.idea ? s.pos > i : it.practice ? (s.pr[i] || 0) >= it.n || s.pos > i : it.challenge ? !!s.cd[i] || s.pos > i : true;
  const scored = (flow) => flow.filter((it) => typeof it === "string" || it.challenge);

  function qHtml(q, s, current) {
    const done = s.ok[q.id], ready = !(q.needs || []).some((n) => s.v[n] === undefined);
    const head = `<p class="nm-ask">${q.type === "measure" ? "📏 Measure: " : q.type === "calc" ? "🧮 Work it out: " : "🤔 Think: "}${esc(q.ask)}</p>`;
    if (q.type === "choice") return `<div class="nm-q" data-q="${q.id}">${head}<div class="opts">${q.options.map((o, j) => `<button class="btn ghost opt${done && j === q.answer ? " right" : ""}" data-pick="${j}"${done ? " disabled" : ""}>${esc(o)}</button>`).join("")}</div><p class="nm-out">${done ? esc(q.why) : ""}</p></div>`;
    const val = q.type === "measure" ? (s.v[q.id] ?? "") : (s.ans[q.id] ?? "");
    return `<div class="nm-q" data-q="${q.id}">${head}
      ${ready ? `<div class="row nm-in"><input inputmode="text" autocomplete="off" aria-label="${esc(q.ask)}" value="${esc(String(val))}" placeholder="${q.type === "measure" ? "What it shows" : "A number or a sum"}"><span class="nm-unit">${esc(q.unit)}</span><button class="btn small" data-go>${q.type === "measure" ? "Save" : "Check"}</button>${q.type === "calc" && !done ? `<button class="btn small ghost" data-hint>💡 Hint</button>` : ""}</div>`
        : `<p class="hint">Do the 📏 measurement first, so this matches your circuit.</p>`}
      <p class="nm-out">${done && q.type === "calc" ? `✅ ${q.working(s.v)}` : done && q.type === "measure" ? "✅ Saved." : ""}</p></div>`;
  }
  function itemHtml(key, d, it, i, s) {
    const cur = i === s.pos;
    if (typeof it === "string") { const q = d.qs.find((x) => x.id === it); return q ? `<div class="nm-item${cur ? " nm-cur" : ""}" data-i="${i}">${qHtml(q, s, cur)}</div>` : ""; }
    if (it.idea) {
      const say = typeof it.say === "function" ? it.say(s.v) : it.say;
      return `<div class="nm-item nm-idea${cur ? " nm-cur" : ""}" data-i="${i}"><p class="nm-ihead">💡 <b>New idea: ${esc(it.idea)}</b></p><p>${say}</p>
        ${it.know ? `<p class="nm-know">🕵️ <b>How would you know?</b> ${esc(it.know)}</p>` : ""}${cur ? `<button class="btn small" data-next>Got it →</button>` : ""}</div>`;
    }
    if (it.practice) {
      const got = s.pr[i] || 0;
      return `<div class="nm-item nm-prac${cur ? " nm-cur" : ""}" data-i="${i}"><p class="nm-ihead">🏋️ <b>Practice</b> <small>${Math.min(got, it.n)} of ${it.n} right · new numbers every time</small></p><div class="nm-pq"></div>
        ${cur && got >= it.n ? `<button class="btn small" data-next>Next →</button>` : ""}</div>`;
    }
    if (it.challenge) {
      s.chs = s.chs || {}; if (!s.chs[i]) s.chs[i] = CH[it.challenge]();
      const c = s.chs[i], done = !!s.cd[i];
      return `<div class="nm-item nm-ch${cur ? " nm-cur" : ""}" data-i="${i}"><p class="nm-ihead">🎯 <b>Challenge: ${esc(c.title)}</b>${done ? " ✅" : ""}</p><p>${esc(c.task)}</p><p class="hint"><b>Done when:</b> ${esc(c.done)}</p>
        <div class="row"><button class="btn small" data-chdone>${done ? "Done ✓" : "✔ I did it"}</button><button class="btn small ghost" data-chhint>💡 Hint</button><button class="btn small ghost" data-chnew>🔀 Another one</button></div><p class="nm-out"></p></div>`;
    }
    return "";
  }
  EB.numbersHtml = function (key) {
    const d = STEPS[key], flow = FLOW[key]; if (!d || !flow) return "";
    const s = state(key);
    while (s.pos < flow.length && isDone(flow[s.pos], s, s.pos) && typeof flow[s.pos] === "string") s.pos++;
    const total = scored(flow).length, got = flow.filter((it, i) => (typeof it === "string" || it.challenge) && isDone(it, s, i)).length;
    const shown = flow.slice(0, Math.min(s.pos + 1, flow.length));
    save(key, s);
    return `<details class="card numbers" id="nm"${got < total ? " open" : ""}><summary>🔢 Where the numbers come from <small>${got} of ${total}</small></summary>
      <p class="hint">One small idea at a time. Keep ${key.includes("wokwi") ? "Wokwi" : "Tinkercad"} open next to this, and answer with a number or a sum, like (9-2)/470.</p>
      ${d.warm ? warmHtml() : ""}
      <div class="nm-flow">${shown.map((it, i) => itemHtml(key, d, it, i, s)).join("")}</div>
      ${s.pos >= flow.length ? `<p class="nm-end">🏁 You've done every step here. <button class="btn small ghost" data-restart>Start again with new numbers</button></p>` : ""}
      <details class="nm-cards"><summary>📇 Part cards: where each number comes from</summary>${d.parts.map(partHtml).join("")}</details></details>`;
  };
  EB.wireNumbers = function (root, key) {
    const d = STEPS[key], flow = FLOW[key], box = $("#nm", root); if (!d || !flow || !box) return;
    wireWarm(box);
    const redraw = (scroll) => { const w = document.createElement("div"); w.innerHTML = EB.numbersHtml(key); const nb = w.firstElementChild; nb.open = true; box.replaceWith(nb); EB.wireNumbers(root, key); if (scroll) { const c = $("#nm .nm-cur", root); if (c && c.scrollIntoView) c.scrollIntoView({ behavior: "smooth", block: "center" }); } };
    const advance = (i) => { const s = state(key); if (s.pos === i) s.pos = i + 1; save(key, s); redraw(true); };
    $$("[data-next]", box).forEach((b) => b.onclick = () => advance(+b.closest(".nm-item").dataset.i));
    const rs = $("[data-restart]", box); if (rs) rs.onclick = () => { save(key, { v: {}, ok: {}, ans: {}, pos: 0, pr: {}, cd: {}, chs: {} }); redraw(true); };
    // Questions
    $$(".nm-q", box).forEach((el) => {
      const i = +el.closest(".nm-item").dataset.i, q = d.qs.find((x) => x.id === el.dataset.q), out = $(".nm-out", el);
      const passed = () => { const s = state(key); s.ok[q.id] = true; if (s.pos === i) s.pos = i + 1; save(key, s); redraw(true); };
      if (q.type === "choice") {
        $$("[data-pick]", el).forEach((b) => b.onclick = () => {
          if (+b.dataset.pick === q.answer) { EB.addXP(3, "Worked it out"); passed(); }
          else { b.classList.add("wrong"); out.textContent = "Not quite. Read the idea above again, then try another."; }
        });
        return;
      }
      const inp = $("input", el), go = $("[data-go]", el), hb = $("[data-hint]", el); if (!inp) return;
      let hints = 0;
      inp.onkeydown = (e) => { if (e.key === "Enter") go.click(); };
      if (hb) hb.onclick = () => { const s = state(key); const h = q.hints[Math.min(hints, q.hints.length - 1)]; hints++; out.innerHTML = `💡 ${esc(h)}${hints >= q.hints.length ? ` <button class="btn small ghost" data-show>Show the working</button>` : ""}`; const sw = $("[data-show]", out); if (sw) sw.onclick = () => { out.innerHTML = `📝 ${q.working(s.v)} <button class="btn small ghost" data-move>Got it, move on →</button>`; $("[data-move]", out).onclick = passed; }; };
      go.onclick = () => {
        const x = num(inp.value), s = state(key);
        if (isNaN(x)) { out.textContent = "Type a number or a sum, like 14.9 or (9-2)/470."; return; }
        if (q.type === "measure") {
          if (x < q.min || x > q.max) { out.textContent = `That looks off for this (expect ${q.min} to ${q.max} ${q.unit}). Check the meter's mode and where the probes are.`; return; }
          s.v[q.id] = x; d.qs.forEach((o) => { if ((o.needs || []).includes(q.id)) delete s.ok[o.id]; });
          save(key, s); passed(); return;
        }
        const want = q.f(s.v);
        s.ans[q.id] = inp.value; save(key, s);
        if (close(x, want, q)) { EB.addXP(hints ? 3 : 5, "Worked it out"); EB.bump("numbers"); passed(); }
        else out.innerHTML = `Not quite${x > want * 10 || x < want / 10 ? `: you're out by about ×${x > want ? r0(x / want) : r0(want / x)}. Check your units (mA vs A, kΩ vs Ω)` : ""}. Try again, or press 💡 Hint.`;
      };
    });
    // Practice: a fresh question each time
    $$(".nm-prac", box).forEach((el) => {
      const i = +el.dataset.i, it = flow[i], w = $(".nm-pq", el);
      const next = () => {
        const q = PRACTICE[it.practice]();
        w.innerHTML = `<p class="nm-ask">${esc(q.ask)}</p><div class="row nm-in"><input inputmode="text" autocomplete="off" aria-label="${esc(q.ask)}" placeholder="A number or a sum"><span class="nm-unit">${esc(q.unit)}</span><button class="btn small" data-pgo>Check</button><button class="btn small ghost" data-pshow>Show me</button></div><p class="nm-out"></p>`;
        const inp = $("input", w), out = $(".nm-out", w);
        inp.onkeydown = (e) => { if (e.key === "Enter") $("[data-pgo]", w).click(); };
        $("[data-pshow]", w).onclick = () => { out.innerHTML = `📝 ${q.how} <button class="btn small ghost" data-pnew>Another →</button>`; $("[data-pnew]", out).onclick = next; };
        $("[data-pgo]", w).onclick = () => {
          const x = num(inp.value); if (isNaN(x)) { out.textContent = "Type a number or a sum."; return; }
          if (close(x, q.want, q)) {
            const s = state(key); s.pr[i] = (s.pr[i] || 0) + 1; save(key, s); EB.addXP(2, "Practice");
            if (s.pr[i] === it.n && s.pos === i) { redraw(); return; }
            out.innerHTML = `✅ ${q.how} <button class="btn small ghost" data-pnew>Another →</button>`; $("[data-pnew]", out).onclick = next;
            const c = $(".nm-ihead small", el); if (c) c.textContent = `${Math.min(s.pr[i], it.n)} of ${it.n} right · new numbers every time`;
          } else out.innerHTML = `Not quite${x > q.want * 10 || x < q.want / 10 ? ": check your units" : ""}. Try again, or press Show me.`;
        };
      };
      next();
    });
    // Challenges
    $$(".nm-ch", box).forEach((el) => {
      const i = +el.dataset.i, out = $(".nm-out", el); let h = 0;
      $("[data-chdone]", el).onclick = () => { const s = state(key); if (!s.cd[i]) { s.cd[i] = true; EB.addXP(10, "Challenge done"); EB.bump("challenges"); } if (s.pos === i) s.pos = i + 1; save(key, s); redraw(true); };
      $("[data-chhint]", el).onclick = () => { const c = state(key).chs[i]; out.textContent = "💡 " + c.hints[Math.min(h, c.hints.length - 1)]; h++; };
      $("[data-chnew]", el).onclick = () => { const s = state(key); s.chs[i] = CH[flow[i].challenge](); delete s.cd[i]; save(key, s); redraw(); };
    });
  };
})();
