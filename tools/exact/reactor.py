from lib import *
S = Steps(); st = S.step

WHY = [
("Two rings on one wire", "Adafruit_NeoPixel px(RING + CORE, LED_PIN, ...);\n// ring DOUT -> core DIN",
 "Every NeoPixel passes the data it doesn't need out of its DOUT pin to the next one. So when the 24-LED ring's DOUT feeds the 7-LED jewel's DIN, the code sees one chain of 31 LEDs: numbers 0–23 are the ring, 24–30 are the core. One data pin drives both, and <code>fillRing()</code> and <code>fillCore()</code> just loop over their own part of the chain."),
("Colours as a level from 0 to 1", "uint32_t shade(Colour c, float level) {\n  return px.Color(c.r * level, c.g * level, c.b * level);\n}",
 "Each core colour is stored once at full strength (for example classic blue is red 40, green 170, blue 255). Every animation then just asks for a <em>level</em>: 0.35 is a dim glow, 1 is full. Multiplying all three channels by the same number keeps the colour the same while it gets brighter or dimmer. <code>constrain()</code> stops a maths slip from asking for more than full."),
("Modes are a state machine", "enum Mode { BOOT, GLOW, HEARTBEAT, SPIN, CHARGE, BLAST, SHUTDOWN };\nvoid go(Mode m) { mode = m; modeStart = millis(); ... }",
 "The reactor is always in exactly one mode, and each mode knows how to draw itself. <code>go()</code> switches mode and remembers <em>when</em> it switched, so every animation can work out <code>t</code>, the time since it started. That's the same pattern as your repulsor (Step 16). <code>look</code> remembers your everyday mode (glow, heartbeat or spin), so after a blast the reactor goes back to whatever it was doing."),
("Never delay() for animation", "unsigned long t = now - modeStart;\nif (t < 1200) { int lit = t * RING / 1200; ... }",
 "The power-up doesn't say 'light LED 1, wait, light LED 2'. Instead, 60 times a second it asks 'how long since boot started?' and draws what should be showing at that moment. After 600 ms, <code>600 × 24 ÷ 1200 = 12</code>, so half the ring is lit. Because nothing waits, the button and battery are checked every frame, even mid-animation."),
("Tap, double tap and hold from one button", "if (heldFor < HOLD_TO_CHARGE) { taps++; releasedAt = now; }\n...\nif (taps && !held && now - releasedAt > DOUBLE_GAP) ...",
 "When you let go quickly, the code doesn't act straight away: it counts a tap and waits 350 ms to see if a second tap comes. One tap changes the mode; two taps change the core colour. If you're still holding after 0.5 s, it's not a tap, so it starts charging. Holding past 4 s means 'power down'. The 30 ms check (<code>now - lastEdge &gt; 30</code>) ignores 'bounce': a real button's metal contacts rattle for a few milliseconds and would otherwise look like several presses."),
("The heartbeat shape", "float beat = spike(p) + 0.6 * spike(p - 250);\nfloat spike(float ms) { return exp(-ms / 90.0); }",
 "A real heartbeat is two thumps close together ('lub-dub'), then a rest. <code>p</code> counts 0 to 999 ms and repeats, so one beat a second (60 bpm). <code>exp(-ms/90)</code> jumps to 1 and dies away quickly, like a thump. The second, softer thump starts 250 ms later. Change 1000 to 750 and it beats at 80 bpm. The <a href=\"guide.html?p=heartbeat-reactor\">heartbeat reactor</a> side quest swaps this pretend beat for your real one."),
("The spinning comet", "int behind = (head - i + RING) % RING;\nshade(c, 0.25 + 0.75 * max(0.0f, 1 - behind / 8.0f));",
 "<code>head</code> is the brightest LED and moves one place every 40 ms. For every other LED, <code>behind</code> is how many places it trails the head. <code>% RING</code> wraps round, so LED 23 is right behind LED 0. LEDs up to 8 places behind fade from full to the 0.25 background glow, which makes a tail."),
("Charge and blast", "if (mode == CHARGE) go(heldFor >= HOLD_TO_CHARGE + FULL_CHARGE ? BLAST : look);",
 "While you hold, the ring fills and the pitch rises. Letting go before it's full 'fizzles' back to normal; letting go when it's full fires: 150 ms of pure white (every channel at 255, the most current the reactor ever draws), then a fade back to the core colour. The fade blends each channel from 255 towards the core value: at <code>k = 0.5</code> it's halfway between white and blue."),
("Reading the battery", "float v = analogReadMilliVolts(BATTERY_PIN) * 2 / 1000.0;",
 "A full LiPo is 4.2 V, but the XIAO's pins must never see more than 3.3 V. Two equal 100 kΩ resistors make a voltage divider that halves it (to 2.1 V), and <code>× 2</code> in code undoes that. <code>analogReadMilliVolts</code> uses the chip's factory calibration, which is more accurate than <code>analogRead</code>. Big resistors waste almost nothing: 4.2 V ÷ 200 kΩ = 0.021 mA. Readings jump a little, so each new reading only counts for 20% (<code>battery * 0.8 + v * 0.2</code>): a simple smoothing filter. Below 2.5 V means nothing's connected, so it assumes USB power and ignores the battery."),
("Protecting the battery", "if (battery < EMPTY_BATTERY ...) go(SHUTDOWN);\nuint8_t b = lowBattery ? MAX_BRIGHTNESS / 2 : MAX_BRIGHTNESS;",
 "Draining a LiPo too far damages it. Below 3.5 V the reactor halves its brightness (so it lasts longer) and flickers now and then, so you know it's time to charge, and it looks like a failing reactor. Below 3.3 V it powers down by itself. The battery's own protection board would cut off at about 3.0 V anyway; this just stops well before that."),
("Brightness and current", "const uint8_t MAX_BRIGHTNESS = 60;\nreturn sum * 20 / 255 * px.getBrightness() / 255 + ...;",
 "Each LED has red, green and blue parts that draw about 20 mA each at full, so one LED at full white is 60 mA and all 31 would be about 1.9 A: far too much for a small battery. <code>setBrightness(60)</code> scales everything to 60/255 (about a quarter). The Serial Monitor prints an estimate every 2 seconds, so you can see how each mode and colour changes the current, then check it with a USB meter. Blue and white cores cost more than red, because they use more channels."),
("Deep sleep", "esp_sleep_enable_ext0_wakeup((gpio_num_t)BUTTON_PIN, 0);\nesp_deep_sleep_start();",
 "Deep sleep switches off almost the whole chip, dropping its current from about 40 mA to a tiny fraction of a milliamp. <code>ext0</code> wakes it when one pin (the button) goes LOW. Waking is like pressing reset, so the code starts from <code>setup()</code> and the power-up plays again. The NeoPixels still sip about 1 mA each even when dark (31 mA in all), so for storage, use the real power switch."),
]

PARTS = [
("🧠 Seeed XIAO ESP32-S3 (you have the Sense version)", "A thumb-sized ESP32-S3 board with USB-C and a built-in LiPo charger. The battery pads are on the underside.", "It's small enough to hide behind the ring, and it charges the battery when you plug in USB. The camera on your Sense board isn't needed here, so you can leave it off. The ESP32-C6 Super Mini works too, but it has no charger, so you'd add a TP4056 board (its usual 1 A setting suits this 1000 mAh cell, but not a smaller one)."),
("⭕ 24-LED NeoPixel ring (WS2812B, about 66 mm across)", "24 addressable RGB LEDs on a circle of PCB. Each LED has a tiny chip that reads its colour from the data line and passes the rest on.", "The outer glowing ring. Rings are sold as '24 bit' or '24 x WS2812 5050'. Check the outside diameter before you design the housing."),
("✳️ 7-LED NeoPixel jewel (about 23 mm across)", "A small disc with one LED in the middle and six round it.", "The bright core in the centre. It chains off the ring's data out pin."),
("🔋 1S LiPo, 1000 mAh, with a protection circuit and a JST-PH lead", "A flat lithium-polymer cell, 3.7 V nominal (4.2 V full, about 3.0 V empty).", "Thin enough to sit behind the ring. At about 200 mA it lasts around 4 hours. The XIAO charges at about 100 mA, so a full charge takes most of a night. Always buy cells with a built-in protection board."),
("🔘 12 mm tactile button and a small slide switch", "The button does everything (tap, double tap, hold). The switch cuts the battery completely.", "Put the button where you can reach it through your shirt or on the housing's edge."),
("🔊 Passive piezo buzzer (12 mm) and a 100 Ω resistor", "A buzzer that makes whatever pitch you send it. 'Passive' matters: an 'active' buzzer only makes one beep.", "Makes the power-up whine and the blast. The resistor limits current from the pin. Optional: set <code>SOUND = false</code> to go silent."),
("➗ Two 100 kΩ resistors (+ an optional 100 nF capacitor)", "A voltage divider that halves the battery voltage.", "Lets the XIAO measure its own battery safely. The capacitor across the lower resistor steadies the reading."),
("🧪 330 Ω resistor and a 470–1000 µF capacitor", "The resistor goes in the data line; the capacitor goes across the LED power.", "The resistor stops ringing on the data wire that can corrupt colours. The capacitor feeds the sudden current spike of a blast so the board doesn't brown out and reset."),
("🌫️ Diffuser: frosted acrylic disc or white PETG printed 0.6–0.8 mm thin", "A layer that spreads each LED's dot into a smooth glow.", "Without it you see 31 harsh dots. With it, you get the soft, solid ring of light that makes the prop."),
]

simsec = [
st("Open a XIAO ESP32-S3 in Wokwi", '<p>Go to <a href="https://wokwi.com/projects/new/esp32-s3" target="_blank" rel="noopener">wokwi.com/projects/new/esp32-s3</a> and sign in, so you can save your project.</p>'),
st("Add the library", '<p>Open the Library Manager (the books icon), search for <strong>Adafruit NeoPixel</strong> and add it.</p><p class="check"><strong>✅ Done when:</strong> <code>libraries.txt</code> lists Adafruit NeoPixel.</p>'),
st("Paste the circuit", '<p>Open <code>diagram.json</code>, select everything, and replace it with this.</p>' + code("🔌 diagram.json", "reactor-diagram.json") + '<p class="check"><strong>✅ Done when:</strong> You see the XIAO, a big 24-LED ring, a small 7-LED ring (the core), a blue button, a buzzer and a knob. The knob pretends to be the battery.</p>'),
st("Paste the code and press play", '<p>Replace everything in <code>sketch.ino</code> with this, then press ▶.</p>' + code("⌨️ sketch.ino (online and real reactor)", "reactor.ino") + '<p class="check"><strong>✅ Done when:</strong> The ring lights one LED at a time with a rising whine, the core sputters, everything surges up, and it settles into a slow breathing glow. The Serial Monitor says <code>Mode: BOOT</code> then <code>Mode: GLOW</code>.</p><p class="hint">💡 No sound? Click the browser tab once: browsers only play sound after you\'ve clicked the page.</p>'),
st("Change mode with a tap", '<p>Tap the button once (press and let go quickly). Wait a moment, then tap again.</p><p class="check"><strong>✅ Done when:</strong> GLOW → HEARTBEAT (a lub-dub pulse, once a second) → SPIN (a comet chasing round) → back to GLOW.</p><p class="why">🤔 <strong>Why the short pause before it changes?</strong> The code waits 350 ms to see if you\'re going to tap twice. Find <code>DOUBLE_GAP</code> in the code.</p>'),
st("Change the core with a double tap", '<p>Tap twice quickly.</p><p class="check"><strong>✅ Done when:</strong> The Serial Monitor says <code>Core: new-core white</code> and the colour changes. Keep double tapping: red, gold, violet, back to classic blue.</p>'),
st("Charge and fire the chest blast", '<p>Hold the button down. Watch the ring fill up and listen to the pitch rise. When the whole ring is lit and the core shimmers, let go.</p><p class="check"><strong>✅ Done when:</strong> A white flash with a crackle, then a fade back to your colour. Try letting go halfway: it fizzles back to normal instead.</p>'),
st("Test the battery guard", '<p>The knob is the battery: the voltage the reactor reads is the knob\'s voltage × 2. Turn it slowly down while watching the Serial Monitor.</p><p class="check"><strong>✅ Done when:</strong> Below 3.5 V, <code>LOW</code> appears, the reactor dims and flickers now and then. Below 3.3 V it says "Battery empty", plays the power-down and goes to sleep. Turn the knob all the way down and it shows "none (USB power)" instead, because it thinks no battery is connected.</p><p class="hint">💡 It takes a few seconds to react, because the reading is smoothed. Wokwi may restart the sketch after sleep; on the real board, a button press wakes it.</p>'),
st("Power down by hand", '<p>Restart the simulation, then hold the button for more than 4 seconds.</p><p class="check"><strong>✅ Done when:</strong> It charges, then gives up: the reactor flickers out with a falling tone and sleeps.</p>'),
st("Understand the code (the why)", whys(WHY, '<p>Open each part to see what the code does and why it\'s written that way.</p>') + '<p class="check"><strong>✅ Done when:</strong> Test yourself: predict what changing <code>t / 40</code> to <code>t / 20</code> in SPIN does, and what changing <code>MAX_BRIGHTNESS</code> to 120 does to the current in the Serial Monitor. Then try both.</p>'),
st("Make it yours", '<p>Without copying anything, change three things:</p><ol><li>Add your own core colour to <code>CORES</code> and <code>CORE_NAMES</code> (and change <code>NUM_CORES</code>).</li><li>Make the heartbeat beat at 80 bpm.</li><li>Make the spin go the other way round.</li></ol><p class="check"><strong>✅ Done when:</strong> All three work, and you can explain why each change worked.</p><p class="hint">💡 For the spin: what happens if <code>head</code> counts down instead of up?</p>'),
]

realsec = [
st("Know your parts", parts(PARTS, '<p>What each part is and why it\'s in the reactor.</p>')),
st("Get the parts", table(["Part", "About"], [
  ["Seeed XIAO ESP32-S3 (you have the Sense; a plain XIAO S3 is cheaper if you want a spare)", "£7–14"],
  ["24-LED WS2812B ring, about 66 mm", "£4–8"],
  ["7-LED WS2812B jewel", "£2–5"],
  ["1S 1000 mAh LiPo with protection, JST-PH 2.0 lead (e.g. a '103040' or '603450' cell)", "£6–9"],
  ["12 mm tactile button, mini slide switch, passive 12 mm piezo buzzer", "£3"],
  ["2 × 100 kΩ, 330 Ω, 100 Ω resistors, 470–1000 µF 6.3 V capacitor, 100 nF capacitor", "£2 (or from your kit)"],
  ["Silicone wire (26–28 AWG) in red, black and a colour, heat-shrink", "£4"],
  ["Frosted acrylic disc 75–80 mm, 3 mm (or print your own), PLA/PETG for the housing", "£3–6"],
  ["Elastic strap or a harness, Velcro", "£4"]]) + '<p class="muted">About £30–45 if you already have the XIAO.</p>'),
st("Set up the Arduino IDE", '''<ol><li>Install the <strong>esp32</strong> boards package (version 3.x) by Espressif.</li>
<li>Choose board <strong>XIAO_ESP32S3</strong>, and set <strong>Tools → USB CDC On Boot → Enabled</strong> so the Serial Monitor works.</li>
<li>Install the <strong>Adafruit NeoPixel</strong> library.</li>
<li>Upload a blank sketch first, to check the board and cable work.</li></ol>'''),
st("Chain the ring and the core", table(["From", "To"], [
  ["Ring <strong>DOUT</strong> (data out)", "Jewel <strong>DIN</strong> (data in)"],
  ["Ring <strong>5V</strong> (or PWR)", "Jewel <strong>5V</strong>"],
  ["Ring <strong>GND</strong>", "Jewel <strong>GND</strong>"]]) +
  '<p>Use 3 short wires (about 2–3 cm) so the jewel sits in the middle of the ring.</p><p class="why">🤔 <strong>Why DOUT to DIN?</strong> Data flows one way along the chain: in, through every LED, then out. If the core stays dark later, this joint is the first thing to check.</p>'),
st("Bench test on USB", table(["From", "To"], [
  ["XIAO <strong>D2</strong>", "330 Ω resistor → ring <strong>DIN</strong>"],
  ["XIAO <strong>5V</strong>", "ring <strong>5V</strong> (for now)"],
  ["XIAO <strong>GND</strong>", "ring <strong>GND</strong>"],
  ["470–1000 µF capacitor", "across ring 5V and GND (stripe = −, to GND)"],
  ["XIAO <strong>D1</strong>", "button → <strong>GND</strong>"],
  ["XIAO <strong>D3</strong>", "100 Ω → buzzer + ; buzzer − → <strong>GND</strong>"]]) +
  '<p>Upload the same sketch you used in Wokwi.</p><p class="check"><strong>✅ Done when:</strong> The same power-up, modes, colours and blast as online. The Serial Monitor says "Battery: none (USB power)".</p><p class="hint">💡 A random battery voltage, or a surprise power-down? D0 is "floating" (connected to nothing), so it picks up noise. Join D0 to GND with a wire until the next step.</p><p class="warn">⚠️ The XIAO\'s 5V pin only has power when USB is plugged in. That\'s fine for testing; the next steps move the LEDs onto the battery.</p>'),
st("Add the battery sensor", table(["From", "To"], [
  ["XIAO <strong>BAT+</strong> pad (underside)", "100 kΩ → <strong>D0</strong>"],
  ["XIAO <strong>D0</strong>", "100 kΩ → <strong>GND</strong> (+ 100 nF across it, optional)"]]) +
  '<p>Look up the pad positions on the <a href="https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/" target="_blank" rel="noopener">Seeed XIAO ESP32-S3 wiki</a> (BAT+ and BAT− on the back). Tin the pads with a little solder first, then solder the wires on quickly.</p><p class="why">🤔 <strong>Why measure it at all?</strong> The board has no way to know how full the battery is. Halving the voltage keeps the pin under its 3.3 V limit.</p>'),
st("Run it from the LiPo", table(["From", "To"], [
  ["LiPo <strong>+</strong> (red)", "slide switch → XIAO <strong>BAT+</strong> pad"],
  ["LiPo <strong>−</strong> (black)", "XIAO <strong>BAT−</strong> pad"],
  ["XIAO <strong>BAT+</strong>", "ring <strong>5V</strong> (move it off the 5V pin)"],
  ["XIAO <strong>BAT−</strong>", "ring <strong>GND</strong>"]]) +
  '''<p class="warn">⚠️ <strong>Check polarity three times before connecting the LiPo.</strong> Red to BAT+, black to BAT−. Cheap leads sometimes have the colours swapped, so check against the + marking on the cell. Reversing it can destroy the board instantly. Never short the leads, and never let the cell get punctured or squashed.</p>
<p class="check"><strong>✅ Done when:</strong> With USB unplugged and the switch on, the reactor powers up and the Serial Monitor (with USB plugged back in) shows the battery voltage, 3.7–4.2 V. With USB plugged in and the switch on, the XIAO's little charge LED lights.</p>
<p class="why">🤔 <strong>Why power the LEDs from the battery, not the 3V3 pin?</strong> The board's regulator can only supply a few hundred milliamps and the blast needs more. WS2812Bs run happily from 3.7–4.2 V, and a 3.3 V data signal is still read as 'high' at that voltage.</p>
<p class="hint">💡 To charge, leave the switch <strong>on</strong> and plug in USB: the switch sits between the cell and the charger.</p>'''),
st("Measure the current and work out run time", '''<ol><li>Put a USB power meter between the charger and the reactor, or a multimeter on its 10 A range in series with the battery.</li>
<li>Measure GLOW, HEARTBEAT, SPIN and a blast, in classic blue and in red.</li>
<li>Run time (hours) = battery mAh ÷ average mA, × 0.8 (you never use the last 20%).</li></ol>
<p class="check"><strong>✅ Done when:</strong> You've written down the current for each mode and your run time, and compared it with the code's estimate. Example: 1000 mAh ÷ 200 mA × 0.8 = 4 hours.</p>
<p class="hint">💡 Want a whole convention day? Lower <code>MAX_BRIGHTNESS</code>, choose red (one channel is cheaper), or use a bigger cell. A ring that looks bright in a hall is often only a quarter of full brightness.</p>'''),
]

buildsec = [
st("Plan the housing", '''<p>Before CAD, sketch your design from the front and the side. Design your own look: the classic style is a circle of 8–10 "coils" around a bright core, but anything round with a glowing centre works. Plan these layers, from back to front:</p>
<ol><li><strong>Back shell:</strong> holds the battery, the XIAO with its USB-C port reachable from the edge, the switch and the button.</li>
<li><strong>LED plate:</strong> the ring and jewel facing forwards, held flat.</li>
<li><strong>Light gap:</strong> 6–10 mm of empty space between the LEDs and the diffuser.</li>
<li><strong>Diffuser:</strong> frosted acrylic or thin white print.</li>
<li><strong>Front bezel:</strong> your coils, rings or panel lines, printed in a dark colour so it doesn't glow itself.</li></ol>
<p class="muted">Typical sizes: about 80–90 mm across and 25–30 mm deep.</p>'''),
st("Design it in Fusion", '''<ol><li>Measure your ring (outside and inside diameter), jewel, XIAO (about 21 × 17.5 mm) and battery with calipers.</li>
<li>Start a sketch with circles for each layer. Extrude the back shell, then <strong>Shell</strong> it to 2 mm walls.</li>
<li>Add a pocket for the battery, a slot for USB-C, and holes for the switch and button.</li>
<li>Model the LED plate with a 1 mm lip that the ring sits in, and a hole in the middle for the core.</li>
<li>Make the front bezel with a <strong>Circular Pattern</strong> for your coils.</li>
<li>Add 0.3 mm clearance to everything that fits into something else.</li></ol>
<p class="check"><strong>✅ Done when:</strong> In Fusion, the layers stack up with no overlaps (use <strong>Inspect → Interference</strong>).</p>
<p class="hint">💡 Paul McWhorter's Fusion lessons are a good start. Print one thin slice of the LED plate first to test the fit before printing the whole thing.</p>'''),
st("Print and get the glow right", '''<ol><li>Print the back shell and LED plate in PLA or PETG, any colour. Paint the inside of the light gap white or line it with foil to bounce light forwards.</li>
<li>Try diffusers: frosted acrylic, 0.6 mm white PETG, baking paper, or sanded clear plastic.</li>
<li>Try different light-gap depths with spacers.</li></ol>
<p class="check"><strong>✅ Done when:</strong> You see a smooth glowing ring and core with no individual dots, in a normal room.</p>
<p class="why">🤔 <strong>Why does the gap matter?</strong> Each LED shines in a cone. Further away, the cones overlap and blend, so the dots disappear, but the light is spread over a larger area, so it looks dimmer. You're finding the balance.</p>'''),
st("Assemble", '''<ol><li>Hot-glue the ring and jewel to the LED plate, LEDs facing forwards.</li>
<li>Mount the XIAO in the back shell so USB-C lines up with its slot. Stick the battery in its pocket with double-sided foam tape, not glue.</li>
<li>Put a dab of hot glue where every wire leaves a solder joint (strain relief).</li>
<li>Close it up with M2 screws or magnets, so you can open it again.</li></ol>
<p class="check"><strong>✅ Done when:</strong> It powers up, every mode works, it charges through the slot, and nothing rattles when you shake it gently.</p>'''),
st("Make it wearable", '''<p>Choose one:</p><ul>
<li><strong>Harness:</strong> two slots in the back shell for a 25 mm elastic strap round your chest, or a simple over-the-shoulder harness. Easiest and most secure.</li>
<li><strong>Under a T-shirt:</strong> cut a round hole in an old T-shirt slightly smaller than the bezel, so the reactor shows through, held by the harness.</li>
<li><strong>Magnets through fabric:</strong> strong neodymium magnets in the back shell and a backing plate inside your shirt.</li></ul>
<p class="warn">⚠️ Don't use strong magnets near your chest if you, or someone hugging you, has a pacemaker or another medical implant: use the strap instead.</p>
<p class="check"><strong>✅ Done when:</strong> Wear it for an hour, moving around. It stays put, you can reach the button, and it's barely warm.</p>'''),
st("Safety check", '''<ul><li>The battery must never be crushed, bent or punctured. The back shell protects it: don't skip it.</li>
<li>Feel the back after an hour at full brightness. Warm is fine; hot means lower <code>MAX_BRIGHTNESS</code>.</li>
<li>Charge on a hard surface where you can see it, not under clothes or overnight in a bag.</li>
<li>Switch it off and unplug USB before taking it apart.</li>
<li>Check the LED flash isn't uncomfortable for people around you. Some people are sensitive to flashing light, so keep blasts occasional, not strobing.</li></ul>'''),
]

MORE = '''<h2>💡 What else you can do with it</h2>
<p class="muted">Each of these builds on the reactor you've made. Most are code changes; a few add a part.</p>
<ul>
<li><strong>Your real heartbeat:</strong> the <a href="guide.html?p=heartbeat-reactor">heartbeat reactor</a> side quest adds a MAX30102 sensor so the reactor beats with you, from calm blue to red as your heart rate rises.</li>
<li><strong>Phone control:</strong> serve a small web page from the XIAO (Step 7 skills) with buttons for mode, colour, brightness and blast, and use it from your phone's browser.</li>
<li><strong>Linked to the suit:</strong> send the mode over ESP-NOW so your <a href="guide.html?p=repulsor">repulsor glove</a> and <a href="guide.html?p=servo-helmet">helmet</a> eyes change colour with the reactor, and a palm blast makes the reactor flash too.</li>
<li><strong>Voice commands:</strong> "Power up" and "power down" with the Sense board's microphone and the wake word from Step 22.</li>
<li><strong>Real sound:</strong> swap the buzzer for a MAX98357A amplifier and a small speaker, and play your own recorded hum and blast sounds.</li>
<li><strong>Motion reactive:</strong> add an MPU6050 so the glow surges when you move fast or strike a pose.</li>
<li><strong>A custom PCB:</strong> design a round board in KiCad (Step 11 skills) with the 24 LEDs, the core and the XIAO footprint all on one board, shaped like your reactor.</li>
<li><strong>A real off switch for the LEDs:</strong> a P-channel MOSFET (Step 3) on the LED power, so deep sleep really is almost zero current and you can skip the slide switch.</li>
</ul>
<section class="challenge"><h2>🏆 Challenges (no hints)</h2><ul>
<li>Add a fourth everyday mode of your own design, and make one tap cycle through all four.</li>
<li>Show the battery level as a ring gauge for 2 seconds after a triple tap.</li>
<li>Save the chosen mode and core colour so they come back after sleep (look up <code>Preferences</code>).</li>
<li>Make the blast stronger the longer you've charged, up to 3 seconds.</li></ul></section>'''

HOWTO = '''<h2>What it does</h2>
<ul>
<li><strong>Power-up:</strong> the ring lights one LED at a time, the core sputters into life, and everything surges into a glow, with a rising whine.</li>
<li><strong>Three everyday modes</strong> (tap): a slow breathing glow, a lub-dub heartbeat, and a spinning comet.</li>
<li><strong>Five core colours</strong> (double tap): classic blue, new-core white, red, gold and violet.</li>
<li><strong>Chest blast</strong> (hold, then let go): the ring charges up and fires a white flash.</li>
<li><strong>Battery guard:</strong> it dims and flickers when low, powers itself down before the battery is damaged, and sleeps until you press the button.</li>
</ul>
<p class="muted">Time: an evening online, then 2–3 weekends for the real reactor. Cost: about £30–45 with the XIAO you have. It's Step 10 of the main path: Step 4 (power) and Step 7 (LED strips) help a lot.</p>'''

page("reactor.html", "Chest reactor", "guide.html?p=arc-reactor", "Arc-reactor guide",
     "Exact build · 🦾 Armour & props",
     "A glowing chest reactor you can wear: a power-up sequence, heartbeat and spin modes, swappable core colours, a charge-and-release chest blast, and a battery guard. Prototype the whole thing in Wokwi first, then build it for real and wear it.",
     HOWTO,
     [("💻 Part A: Prototype it online (free, no parts)", "", simsec),
      ("🔧 Part B: Make the electronics", "", realsec),
      ("🦾 Part C: Build and wear it", "", buildsec)],
     MORE, "reactor")
print("steps", S.n)
