# Scene Changer Status Band: the exact build page (scene-colour.html).
# Steveland's spec (21 Dec 2026): pendant and bracelet versions of one board, one
# long-press button per colour, steady colours only, 12 hours per charge,
# fabric or leather strap. General-audience wording, so the app can show it too.
from lib import *
S = Steps(); st = S.step

WHY = [
("The settings block", "const int BUTTON_PIN[NUM_COLOURS] = { 0, 1, 2 };\nconst int LED_PIN[NUM_COLOURS]    = { 3, 6, 7 };\nconst unsigned long HOLD_MS = 600;",
 "Everything you might change sits at the top. The pins are in <strong>arrays</strong>: numbered lists, where entry 0 is green, 1 is yellow and 2 is red. Keeping each colour's name, button and LED at the same position means one loop handles all three. The pins are GPIO 0 to 7, the chip's low-power pins: they can stay set, and wake the chip, while it sleeps. GPIO 4 and 5 are left out because the chip reads them as it starts up."),
("Why a long press?", "if (!acted[b] && now - downSince[b] >= HOLD_MS) { acted[b] = true; holdDone(b); }",
 "In a crowd, a bag or an arm can bump a button. A status that changes by accident is worse than none, so a colour only changes after a deliberate 0.6-second hold. The code notes the moment each button went down, and acts once when the hold reaches 600 ms, while your finger is still on it, so you see the change straight away. <code>acted</code> stops one long hold acting again and again."),
("No debounce timer needed", "if (!down) { downSince[b] = 0; continue; }",
 "Button contacts bounce for a few milliseconds. Here that doesn't matter: a bounce resets the timer, and a 600 ms hold is far longer than any bounce. That's why this code is simpler than a short-press button."),
("One colour at a time", "for (int i = 0; i < NUM_COLOURS; i++) digitalWrite(LED_PIN[i], i == c ? HIGH : LOW);",
 "<code>show()</code> sets every LED: on if it's the chosen one, off if not. So a new colour always replaces the old one, and the band can never show two colours at once. <code>-1</code> means none, so <code>show(-1)</code> switches them all off."),
("Hold the lit colour to switch off", "show(lit == b ? -1 : b);",
 "This is the conditional operator: <em>condition ? if-true : if-false</em>. If you hold the colour that's already lit, the band goes dark; any other colour, and it changes to that one. One line, two behaviours, and no extra button."),
("Start dark", "show(-1);   // always start dark",
 "When it's switched on, the band shows nothing until you choose. A status should only ever be one you picked."),
("Sleeping between presses", "gpio_hold_en((gpio_num_t)LED_PIN[i]);\ngpio_wakeup_enable((gpio_num_t)BUTTON_PIN[b], GPIO_INTR_LOW_LEVEL);\nesp_light_sleep_start();",
 "Awake, the ESP32-C6 uses about 20 mA, four times more than the LED. So between presses it goes into <strong>light sleep</strong>, using a fraction of a milliamp. <code>gpio_hold_en</code> freezes the LED pins as they are, so the light stays on while the chip sleeps. Any button pulling its pin to GND wakes it, and the code carries on timing the hold. That's what makes 12 hours on a small battery possible."),
("ONLINE_PROTOTYPE", "#define ONLINE_PROTOTYPE 1",
 "Wokwi can't simulate sleep, so the online version skips it. Set it to 0 for the real band. The <code>#if</code> lines include or leave out the sleep code before compiling."),
]

PARTS = [
("🧠 ESP32-C6 Super Mini (the brain)", "A tiny computer on a chip, about 23 × 18 mm. It runs your program, reads the buttons and switches the LEDs.", "Small enough for jewellery, cheap, and you already own one. Its 5V pin accepts 3.7–5 V from a battery and makes the 3.3 V the chip needs. It can sleep while holding the LED on."),
("💡 Three 3 mm LEDs: green, yellow, red (frosted)", "Light-emitting diodes. The long leg is the anode (+), the short leg the cathode (−).", "One per colour. Frosted (diffused) LEDs glow evenly instead of showing a bright dot. Choose a <em>yellow-green</em> (about 570 nm, 2.1 V) green: a true green or blue LED needs about 3 V, which a 3.3 V pin can't light properly through a resistor."),
("〰️ Three resistors, one per LED", "They limit each LED's current. You work out the values in Step 6.", "Each colour has its own forward voltage, so each needs its own resistor. About 270 Ω for green and yellow and 330 Ω for red gives about 4–5 mA: bright enough indoors, gentle on the battery."),
("🔘 Three 6 mm tactile buttons", "Small push switches that connect while pressed. The four legs are joined in pairs: use two legs on opposite corners.", "One per colour, on the side of the pod. Colour-matched caps, or a dot of paint, let you find the right one by feel."),
("🔋 3.7 V LiPo with protection", "A flat rechargeable lithium cell, size 402030 (4 × 20 × 30 mm, about 150–180 mAh).", "Buy one with a <strong>protection circuit</strong> (a small board under the tape at the wire end). It cuts the power if the battery is shorted, over-charged or drained too far. Check its maximum charge current is 100 mA or more, to suit the charger below."),
("🔌 100 mA USB-C LiPo charger board (MCP73831 type)", "Charges the LiPo from any USB charger and stops at 4.2 V. The battery plugs in or solders to its battery pads, marked BAT or VBAT, and GND.", "The charge current matters. A cell should charge at no more than its capacity: 150 mAh means 150 mA at most, and gentler is better. The <a href=\"https://www.adafruit.com/products/4410\" target=\"_blank\" rel=\"noopener\">Adafruit Micro-Lipo USB-C</a> is 100 mA as sold: leave its 500 mA jumper open. <strong>Don't use a standard TP4056 module here.</strong> It charges at 1 A, about six times too fast, which can overheat the cell."),
("🎚️ Mini slide switch", "Connects its middle pin to one side or the other.", "Turns the band fully off, so it doesn't drain in a drawer."),
("🧵 30 AWG silicone wire, heat-shrink, Kapton tape", "Very thin, soft wire; shrink tube; heat-proof tape.", "Thin silicone wire survives bending on a wrist. Kapton stops bare joints touching the battery."),
("🪡 Strap or cord", "Bracelet: a 20–25 mm fabric or leather strap with a buckle or press studs. Pendant: a cord or chain with a breakaway clasp.", "The pod carries the electronics; the strap is whatever you like wearing."),
]

A = [
st("Open an ESP32-C6 project in Wokwi", '<p>Go to <a href="https://wokwi.com/projects/new/esp32-c6" target="_blank" rel="noopener">wokwi.com/projects/new/esp32-c6</a>. You\'ll see <code>sketch.ino</code> and <code>diagram.json</code>. Sign in (free) so you can save.</p>'),
st("Paste the circuit", '<p>Open <code>diagram.json</code>, select everything, delete it, and paste this:</p>' + code("🔌 diagram.json", "scene-band.json") + '<p class="check"><strong>✅ Done when:</strong> You see the board, three LEDs (green, yellow, red), each with its own resistor, and three matching buttons.</p>'),
st("Paste the code", '<p>Open <code>sketch.ino</code>, delete everything and paste this. Leave <code>ONLINE_PROTOTYPE</code> at 1 for now.</p>' + code("⌨️ sketch.ino", "scene-band.ino")),
st("Run it and choose a colour", '<p>Press ▶. Then press and <em>hold</em> the green button for about a second.</p><p class="check"><strong>✅ Done when:</strong> The Serial Monitor says <code>Ready</code>, all LEDs start off, and green lights after about 0.6 s of holding (<code>GREEN ON</code>). A quick click does nothing.</p>'),
st("Change and switch off", '<p>Hold yellow, then red. Then hold red again.</p><p class="check"><strong>✅ Done when:</strong> Only one colour is ever lit. Holding the lit colour switches the band off (<code>OFF</code>).</p>'),
st("Work out the resistors", '''<p>The pin gives 3.3 V. Each LED takes its forward voltage (Vf), and the resistor takes the rest. Aim for about 5 mA.</p>
<p><strong>R = (3.3 − Vf) ÷ 0.005</strong>, then round <strong>up</strong> to a standard value so the current comes out a little under.</p>
''' + table(["LED", "Vf (typical)", "Your R", "Round up to", "Current"], [["Green (yellow-green)", "2.1 V", "?", "?", "?"], ["Yellow", "2.0 V", "?", "?", "?"], ["Red", "1.9 V", "?", "?", "?"]]) + '''
<details class="sc-why"><summary>Check your answers</summary><p>Green: 1.2 ÷ 0.005 = 240 Ω → 270 Ω → 1.2 ÷ 270 = 4.4 mA. Yellow: 1.3 ÷ 0.005 = 260 Ω → 270 Ω → 4.8 mA. Red: 1.4 ÷ 0.005 = 280 Ω → 330 Ω → 4.2 mA. Those are the values in the Wokwi circuit.</p></details>
<p class="check"><strong>✅ Done when:</strong> Your three values match, and you can say why red gets the biggest resistor (it has the lowest Vf, so the most voltage is left over).</p>'''),
st("Understand the code (the why)", whys(WHY, '<p>Tap each part to see what it does and why it\'s written that way.</p>') + '<p class="check"><strong>✅ Done when:</strong> Test yourself: change <code>HOLD_MS</code> to 2000. Predict what changes, try it, then put it back.</p>'),
]

B = [
st("Know your parts", parts(PARTS, '<p>What each part is, what it does in the band and what to look for.</p>')),
st("Get the parts", table(["Part", "Bracelet", "Pendant", "About"], [
  ["ESP32-C6 Super Mini", "1", "1", "You have one (£4–6)"],
  ["3 mm frosted LEDs: yellow-green, yellow, red", "1 each", "1 each", "pennies"],
  ["Resistors: 270 Ω ×2, 330 Ω ×1", "3", "3", "pennies"],
  ["6 mm tactile buttons", "3", "3", "pennies"],
  ["3.7 V LiPo with protection", "402030 (~150–180 mAh)", "402030 (~150–180 mAh)", "£3–4"],
  ["100 mA USB-C LiPo charger board (MCP73831 type), <strong>not</strong> a standard 1 A TP4056", "1", "1", "£5–8"],
  ["Mini slide switch (SS12D00)", "1", "1", "pennies"],
  ["30 AWG silicone wire, heat-shrink, Kapton tape", "some", "some", "£5 (shared)"],
  ["Wear it", "20–25 mm fabric or leather strap, press studs or a buckle", "Cord or chain, 50 cm+, with a breakaway clasp", "£3–8"],
  ["Filament", "PETG or PLA for the pod, white or clear PETG for the light window", "Same", "—"]]) +
  '<p class="muted">About £20–25 per band.</p>'),
st("Set up the Arduino IDE", '''<ol>
<li>Install the <a href="https://www.arduino.cc/en/software" target="_blank" rel="noopener">Arduino IDE 2</a>.</li>
<li><strong>File → Preferences → Additional boards manager URLs</strong>: paste <code>https://espressif.github.io/arduino-esp32/package_esp32_index.json</code>.</li>
<li><strong>Tools → Board → Boards Manager</strong>: search <strong>esp32</strong> (Espressif Systems) and install version 3.x.</li>
<li>Plug in the C6 by USB-C. Choose <strong>Tools → Board → ESP32C6 Dev Module</strong> and its port, and set <strong>USB CDC On Boot → Enabled</strong>.</li></ol>'''),
st("Upload the real code", '<p>Paste the same code from Part A, change <code>#define ONLINE_PROTOTYPE 1</code> to <strong>0</strong>, and click Upload. If it won\'t connect: hold BOOT, tap RESET, let go of BOOT, and upload again.</p><p class="check"><strong>✅ Done when:</strong> The Serial Monitor (115200) says <code>Ready</code>.</p><p class="hint">💡 While the chip sleeps, the USB serial port can drop out. That\'s normal: press a button to wake it, or hold BOOT and tap RESET to upload again.</p>'),
st("Wire it on a breadboard", table(["From", "To"], [
  ["C6 <strong>GPIO 3</strong>", "270 Ω → green LED long leg; short leg → GND"],
  ["C6 <strong>GPIO 6</strong>", "270 Ω → yellow LED long leg; short leg → GND"],
  ["C6 <strong>GPIO 7</strong>", "330 Ω → red LED long leg; short leg → GND"],
  ["C6 <strong>GPIO 0</strong>", "green button → GND"],
  ["C6 <strong>GPIO 1</strong>", "yellow button → GND"],
  ["C6 <strong>GPIO 2</strong>", "red button → GND"]]) +
  '<p class="check"><strong>✅ Done when:</strong> On USB power it behaves exactly like the simulation.</p><p class="why">🤔 <strong>Why no resistors on the buttons?</strong> <code>INPUT_PULLUP</code> switches on a resistor inside the chip that holds each pin HIGH. Pressing connects it to GND, so pressed reads LOW.</p>'),
st("Add the battery", '''<ol>
<li>Check the charger board says <strong>100 mA</strong>, and its 500 mA jumper (if it has one) is open.</li>
<li>LiPo red → the charger's <strong>battery +</strong> (BAT or VBAT), black → <strong>GND</strong>. Check the plug's polarity with a multimeter first: some batteries have the wires swapped.</li>
<li>The charger's <strong>battery +</strong> pad → slide switch middle pin; switch side pin → C6 <strong>5V</strong>.</li>
<li>Charger <strong>GND</strong> → C6 <strong>GND</strong>.</li>
<li>Charge through the <strong>charger board's</strong> USB-C socket, with the band switched <strong>off</strong> so it can tell when the battery is full.</li></ol>
<p class="warn">⚠️ <strong>Never charge this battery with a standard TP4056 module.</strong> Those charge at 1 A. This cell should have 150 mA at most.</p>
<p class="warn">⚠️ <strong>Switch the band OFF before plugging USB into the C6 itself</strong> (to reprogram it). Otherwise USB and the battery are joined, which can damage both.</p>'''),
st("Measure it: will it last 12 hours?", '''<p>Put your multimeter on <strong>mA</strong>, in series between the switch and the C6's 5V pin. Light one colour and wait 2 seconds for the chip to fall asleep.</p>
<p><strong>Hours ≈ battery mAh × 0.8 ÷ your mA</strong> (use 80% of the label: batteries age, and cold reduces them).</p>
<details class="sc-why"><summary>What to expect</summary><p>About 4–5 mA for the LED, plus well under 1 mA for the sleeping chip and the board's regulator: roughly 5–6 mA in all. 150 mAh × 0.8 ÷ 6 = 20 hours. If you measure 20 mA or more, the chip isn't sleeping: check <code>ONLINE_PROTOTYPE</code> is 0.</p></details>
<p class="check"><strong>✅ Done when:</strong> Your sum gives 12 hours or more. If not, use a bigger battery or the next resistor up.</p>'''),
st("Safety check", '''<ul>
<li>Use a battery <strong>with protection</strong>, and a charger set to 100 mA. Never puncture, bend or crush it, and pad it with foam.</li>
<li>Don't charge it while you're wearing it, and don't leave it charging unattended.</li>
<li>No bare metal or solder should touch skin. Line the back with fabric or felt.</li>
<li>A pendant cord needs a <strong>breakaway clasp</strong>, so it can't pull tight if it gets caught.</li></ul>'''),
]

BR = [
st("Plan the strap and pod", '''<ol>
<li>Measure round your wrist with a strip of paper and add 15–20 mm.</li>
<li>The pod sits on the outside of the wrist, LEDs facing out. Inside, it needs about 36 × 24 × 16 mm for the C6, charger, battery and switch, stacked. Stack your real parts and measure before you print.</li>
<li>Draw it full size on paper and lay the parts on it, with the three buttons along one long side, the switch and USB-C on the short ends.</li></ol>
<p class="check"><strong>✅ Done when:</strong> A paper plan with every part placed and nothing overlapping.</p>'''),
st("Design the pod in Fusion", '''<ol>
<li>New design. <strong>Create Sketch</strong> on the XY plane: a <strong>Center Rectangle</strong> 40 × 28 mm with 4 mm corner <strong>Fillets</strong>. <strong>Extrude</strong> it 18 mm.</li>
<li><strong>Shell</strong> it: select the top face, thickness 2 mm. You now have an open box.</li>
<li>On one long side, sketch three 6.5 mm squares 9 mm apart and <strong>Extrude → Cut</strong> them through the wall for the buttons. Cut a 9 × 4 mm slot for the switch and a 10 × 4 mm slot for the USB-C port on the ends.</li>
<li>Under the base, add two <strong>strap loops</strong>: 26 mm wide (for a 25 mm strap), 2 mm thick, with a 3 mm gap.</li>
<li>Lid: a 40 × 28 × 1.2 mm plate with three 3.2 mm holes for the LEDs, 9 mm apart, and a 1 mm locating lip.</li>
<li><strong>File → Export → STL</strong> for each body. Print the pod in PETG or PLA, and the lid in white or clear PETG so the LEDs glow through.</li></ol>
<p class="why">🤔 <strong>Why Shell?</strong> One command turns a solid block into a box with even walls, so changing the size later means editing one sketch, not rebuilding the box.</p>'''),
st("Wire the pod", '''<ol>
<li>Battery to the charger (red to battery +, black to GND). Charger battery + to the switch middle pin, switch side pin to the C6 5V. Charger GND to C6 GND.</li>
<li>Each LED with its resistor on the long leg, through the lid's holes, short legs joined to GND.</li>
<li>Buttons pushed into their holes from inside and glued, each wired to its GPIO and to GND.</li>
<li>Test <strong>everything</strong> before closing: all three colours, switching off, and that the battery runs it.</li>
<li>Battery flat at the bottom, Kapton over it, boards on top with a dot of hot glue each. Hot glue where wires meet solder joints (strain relief).</li></ol>'''),
st("Fit the strap", '''<ul>
<li><strong>Fabric strap:</strong> thread it through the pod's loops, or stitch the pod on through two small holes in the base with strong thread.</li>
<li><strong>Leather strap:</strong> thread it through the loops, or fix the pod with two small rivets through the base.</li>
<li>Line the underside of the pod with felt so nothing hard presses on your wrist.</li></ul>
<p class="check"><strong>✅ Done when:</strong> You can find each button by feel without looking, and from two metres away the colour is easy to read.</p>'''),
]

PD = [
st("Design the pendant in Fusion", '''<ol>
<li>New design. Sketch a 42 mm <strong>circle</strong> and <strong>Extrude</strong> 18 mm. <strong>Shell</strong> it from the top face, 2 mm.</li>
<li>Bail (the loop for the cord): sketch a 10 mm circle with a 5 mm hole on the top edge, extrude it 3 mm, centred.</li>
<li>Cut three 6.5 mm button holes round the edge (green, yellow, red, left to right), plus slots for the switch and USB-C at the bottom.</li>
<li>Lid: a 41.6 mm disc, 1.2 mm thick, with the three LEDs in a row through 3.2 mm holes. Print it in white or clear PETG.</li></ol>'''),
st("Pack the pendant", '''<ol>
<li>Battery flat on the back, on double-sided foam tape, with Kapton over it.</li>
<li>Charger lined up with its USB-C slot, the C6 beside it, a dot of hot glue each.</li>
<li>Buttons glued into their holes from inside, LEDs through the lid.</li>
<li>Fold the wires in gently and press the lid on.</li></ol>
<p class="check"><strong>✅ Done when:</strong> Nothing rattles, and every button clicks cleanly from outside.</p>'''),
st("Make it a necklace", '''<ol>
<li>Open a 6–8 mm jump ring sideways with two pairs of pliers, thread it through the bail and the cord, and close it.</li>
<li>Use a cord at least 50 cm long, so the pendant sits on the chest.</li>
<li><strong>Use a breakaway clasp.</strong> It pops open if the cord is caught or pulled.</li></ol>'''),
]

HOWTO = '''<h2>How it works</h2>
<ul>
<li><strong>Green</strong>: happy to chat. <strong>Yellow</strong>: ask me first. <strong>Red</strong>: not now, please.</li>
<li>One button per colour. <strong>Hold it for about half a second</strong> to show that colour, so a bump can't change it.</li>
<li>Hold the lit colour's button again to switch the light off. It always starts dark.</li>
<li>Steady colours only. The chip sleeps between presses, so it runs 12 hours or more per charge.</li>
<li>One circuit, two ways to wear it: a bracelet pod on a fabric or leather strap, or a round pendant.</li>
</ul>
<p class="muted">Time: one evening online, then a weekend to build. Cost: about £20–25.</p>'''

MORE = '''<h2>💡 What else you can do with it</h2>
<ul>
<li><strong>Talk to the team badges:</strong> the C6 has ESP-NOW. Send your colour as a HELLO, and it appears on every <a href="team-communicator.html">Team Communicator</a> ring.</li>
<li><strong>Colour-blind friendly:</strong> give each colour its own blink pattern (steady, slow pulse, double blink) so everyone can read it.</li>
<li><strong>Buzz on change:</strong> a tiny vibration motor (through a transistor) gives a short buzz when the colour changes, so you know without looking.</li>
<li><strong>Ask "are you OK?"</strong> The <a href="build-status-checkin.html">scene jewels</a> are a round bracelet and a droplet necklace that show your colour and check in on each other.</li>
<li><strong>Phone control:</strong> change the colour from your phone over Bluetooth, with a PIN.</li>
<li><strong>Low-battery warning:</strong> read the battery through a 100 kΩ + 100 kΩ divider and flash briefly when it's low.</li>
<li><strong>Design its circuit board:</strong> take on the <a href="status-band-pcb.html">Status Band PCB challenge</a>. You get a brief and a reviewer, and the design is yours.</li>
</ul>'''

page("scene-colour.html", "Scene Changer Status Band", "guide.html?p=status-band", "Status band guide",
     "Exact build · ⌚ Wearables",
     "A bracelet or pendant with three lights that tells people how you're feeling about company: green for happy to chat, yellow for ask me first, red for not now. Prototype it online first, then build it for real. Every step is spelled out, with the why behind the code.",
     HOWTO,
     [("💻 Part A: Prototype it online (free, no parts)", "", A),
      ("🔧 Part B: Build the circuit for real", "", B),
      ("⌚ Part C: Make the bracelet", "", BR),
      ("📿 Part D: Or make the pendant", "Same circuit, different case. Do Part C, Part D, or both with two boards.", PD)],
     MORE, "scene-colour")
print("steps", S.n)
