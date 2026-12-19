import html, os
HERE=os.path.dirname(os.path.abspath(__file__))
E=lambda f: html.escape(open(os.path.join(HERE,'code','scene-'+f)).read().rstrip())
def code(label, f): return f'<details class="g-code" open><summary>{label}</summary><button type="button" class="copy">Copy</button><pre><code>{E(f)}</code></pre></details>'
n=[0]
def step(title, body):
    n[0]+=1; i=n[0]
    return f'<li class="g-step" data-n="{i}"><label class="tick"><input type="checkbox" data-step="{i}"> <strong>{title}</strong></label><div class="sc-body">{body}</div></li>'


WALK = [
("The settings block", 'const int LED_PIN    = 2;\nconst int BUTTON_PIN = 1;\nconst int NUM_LEDS   = 3;\nconst uint8_t BRIGHTNESS[] = { 8, 25, 60 };',
 "Everything you might change sits at the top, so you never have to dig through the program. <code>const</code> means the value can't change while the program runs; if you accidentally write to it, the compiler stops you. Pin 2 and pin 1 are 'safe' pins on the C6: they aren't used when the chip starts up (pins 4, 5, 8, 9 and 15 are, so wiring things to them can stop it booting). <code>uint8_t</code> is a whole number from 0 to 255, exactly the range an LED brightness uses. Brightness tops out at 60 out of 255 on purpose: that's plenty in a dark room, it saves battery and it doesn't dazzle people."),
("Patterns and signals", 'enum Pattern { SOLID, PULSE, DOUBLE_BLINK };\nstruct Signal { const char *name; uint8_t r, g, b; Pattern pattern; };',
 "An <code>enum</code> gives names to a small set of choices, so the code says <code>PULSE</code> instead of a mystery number like 1. A <code>struct</code> bundles everything about one signal together: its name, its red, green and blue amounts, and its pattern. Keeping them together means adding a new signal is one new line, and the name, colour and pattern can never get out of step."),
("The signal list", 'Signal SIGNALS[] = {\n  { "Off", 0, 0, 0, SOLID },\n  { "Come say hi", 0, 255, 0, SOLID },\n  ...\n};\nconst int NUM_SIGNALS = sizeof(SIGNALS) / sizeof(SIGNALS[0]);',
 "This is an array: a numbered list starting at 0. \"Off\" comes first, so a fresh band never lights up unexpectedly. Colours mix like light, not paint: red 255 + green 120 makes amber, red + blue makes purple. The <code>sizeof</code> line works out how many signals there are by dividing the size of the whole list by the size of one entry. That's why you can add or remove signals without changing any other code."),
("The objects", 'Adafruit_NeoPixel leds(NUM_LEDS, LED_PIN, NEO_GRB + NEO_KHZ800);\nPreferences prefs;',
 "<code>leds</code> is a helper from the Adafruit library that knows how to talk to WS2812 LEDs. You tell it how many there are, which pin, and the LED type. <code>NEO_GRB</code> is because these LEDs expect colours in the order green, red, blue (get it wrong and red shows as green). <code>NEO_KHZ800</code> is their data speed, 800,000 bits a second. <code>prefs</code> stores small values in the chip's flash memory, which keeps them with the power off, like a tiny hard drive."),
("Remembering your choice", 'void save() {\n  prefs.putInt("signal", current);\n  prefs.putInt("level", level);\n}',
 "Every time the signal or brightness changes, it's written to flash. So if the battery runs out or you switch off between venues, it comes back on showing the same signal rather than surprising you with a different one. Flash wears out after roughly 100,000 writes, but saving only when you press the button means that would take years."),
("Cycling through the list", 'void nextSignal() { current = (current + 1) % NUM_SIGNALS; save(); }',
 "<code>%</code> is the remainder after dividing. With 6 signals: 4 → 5, then 5 + 1 = 6, and 6 % 6 = 0, so it wraps back to the start. It's a neat way to go round in a circle without an <code>if</code> statement."),
("Reading the button", 'bool down = digitalRead(BUTTON_PIN) == LOW;\nif (down && !wasDown) pressStart = now;\nif (!down && wasDown) { ... }',
 "<code>INPUT_PULLUP</code> (in setup) turns on a resistor inside the chip that holds the pin at 3.3 V (HIGH). Pressing the button connects the pin to GND, so pressed = LOW. That's why the button only needs two wires and no extra resistor.<br><br>The code doesn't act when the button goes down. It notes the time, then acts when you <em>let go</em>, because only then does it know how long you held it. Short means next colour, long means brightness: two functions from one button.<br><br>Anything under 30 ms is ignored, because metal contacts physically bounce for a few milliseconds when pressed. Without this, one press could count as several (that's called debouncing)."),
("Why millis() and not delay()", 'unsigned long now = millis();',
 "<code>millis()</code> is the number of milliseconds since the board started. By comparing times instead of pausing with <code>delay()</code>, the program can do several things at once: animate the LEDs smoothly <em>and</em> watch the button. A long <code>delay()</code> would freeze everything, and button presses during it would be missed."),
("Making the patterns", 'if (p == PULSE)\n  return 0.3 + 0.7 * (0.5 + 0.5 * sin(t * 2 * PI / 2000.0));\nif (p == DOUBLE_BLINK) {\n  unsigned long phase = t % 1500;\n  ...',
 "Each pattern returns a number from 0.0 (dark) to 1.0 (full). <strong>Pulse:</strong> a sine wave goes smoothly from −1 to 1. Adding 1 and halving turns that into 0 to 1. Dividing time by 2000 ms makes one full breath every 2 seconds, and the 0.3 + 0.7 part means it never goes fully dark, so the colour is always visible.<br><br><strong>Double blink:</strong> <code>t % 1500</code> turns time into a repeating 0–1499 ms cycle. It's bright from 0–150 ms and 300–450 ms (two quick flashes) and dim for the rest. It dims to 15% rather than off so people can still read the colour between blinks."),
("Showing the colour", 'float k = patternLevel(...) * BRIGHTNESS[level] / 255.0;\nleds.fill(leds.Color(s.r * k, s.g * k, s.b * k));\nleds.show();',
 "<code>k</code> is the final dimming factor: pattern × brightness setting. Multiplying each of red, green and blue by the same factor makes it dimmer without changing the colour. <code>fill</code> sets every LED to that colour, and <code>show</code> actually sends the data down the wire. Nothing changes on the LEDs until <code>show()</code> is called."),
("setup() and loop()", 'void setup() { ... }\nvoid loop() { handleButton(); showSignal(); delay(10); }',
 "<code>setup()</code> runs once when the power comes on: start the serial monitor, set up the button pin, start the LEDs, then load the saved signal. The <code>% NUM_SIGNALS</code> there is a safety net: if you deleted signals since last time, an out-of-range saved number wraps back into the list instead of crashing.<br><br><code>loop()</code> then runs forever, about 100 times a second: check the button, update the LEDs, rest 10 ms. That's fast enough for smooth animation and instant-feeling button presses, while still giving the chip short rests."),
]
def walkstep():
    body = '<p>You don\'t need to understand this to make it work, but this is where the learning is. Each part of the program, and <strong>why</strong> it\'s written that way:</p>'
    for t, snip, why in WALK:
        body += f'<details class="sc-why"><summary>{t}</summary><pre class="snip"><code>{html.escape(snip)}</code></pre><p>{why}</p></details>'
    body += '<p class="check"><strong>✅ Done when:</strong> Test yourself: change <code>2000.0</code> in the pulse line to <code>500.0</code>. Before running it, predict what happens. Then check in Wokwi.</p>'
    return step("Understand the code (the why)", body)

PARTS = [
("🧠 ESP32-C6 Super Mini (the brain)", "A tiny computer on a chip, about 23 × 18 mm. It runs your program, reads the button and tells the LEDs what to show. It also has Wi-Fi and Bluetooth built in, which is what makes phone control possible.", "It's small enough for jewellery, cheap, and you already own one. The 5V pin accepts 3.7–5 V and turns it into the 3.3 V the chip needs."),
("💡 WS2812B LEDs (the light)", "Each one is really three tiny LEDs (red, green and blue) plus a little chip in one package. They're called 'addressable' or 'NeoPixels'. You send colour data down one wire; the first LED keeps its own colour and passes the rest on to the next, and so on along the chain.", "Any colour from one data wire, no matter how many LEDs. Each has an arrow or DIN/DOUT labels: data must go in at DIN. Strips are cut on the copper pads between LEDs. A 'jewel' is 7 of them on a small round board, ideal for a pendant."),
("🔘 6 mm tactile button (the control)", "A small push switch that connects its two sides while you press it.", "One button gives you two controls (short press and long press), so you don't need more holes in the case. Its four legs are joined in pairs: wire to two legs on opposite corners and it will always work."),
("〰️ 330 Ω resistor (the protector)", "Limits current. Ω (ohm) is the unit of resistance. 330 Ω has orange-orange-brown bands.", "Goes in the data wire, right next to the first LED. It softens sharp spikes on the wire that can damage or confuse the first LED's input."),
("🔋 3.7 V LiPo battery with protection (the power)", "A flat, rechargeable lithium-polymer cell. '402030' is its size: 4 mm thick, 20 mm wide, 30 mm long. mAh (milliamp-hours) is how much charge it holds: 200 mAh can supply 200 mA for one hour, or 35 mA for nearly 6 hours.", "Flat and light enough to wear. Buy one with a <strong>protection circuit</strong> (a small board under the tape at the wire end). It cuts the power if the battery is shorted, over-charged or drained too far. That's the main thing that keeps lithium batteries safe."),
("🔌 TP4056 charger module (the charger)", "A small board that charges the LiPo safely from any USB charger: a gentle constant current, then it stops at exactly 4.2 V. Its pads: IN+/IN− (USB power in, already joined to the socket), B+/B− (to the battery), OUT+/OUT− (to your circuit).", "Get the version with 6 pads and two extra chips: it adds a second layer of battery protection. The LEDs show red while charging and blue or green when full."),
("🎚️ Slide switch (the on/off)", "A tiny switch with three pins: the middle one connects to either the left or right one depending on the slider's position.", "Lets you turn it fully off, so the battery doesn't drain in a drawer. Use the middle pin and one side pin."),
("🧵 30 AWG silicone wire and heat-shrink (the connections)", "AWG is wire thickness; bigger number = thinner. 30 AWG is very thin, and silicone insulation stays soft and doesn't melt when soldering. Heat-shrink is plastic tube that shrinks tight when heated, insulating joints.", "Thin, floppy wire survives being bent on a wrist far better than stiff wire. Slide heat-shrink on <em>before</em> soldering, or you can't get it on afterwards."),
("🌫️ Diffuser (the glow)", "Anything translucent that spreads light: frosted heat-shrink, diffuser film, white PETG, even paper.", "Bare LEDs look like harsh dots. Diffused, they become a soft, even glow that's easier to read across a room and more stylish."),
("🟧 Kapton tape (the insulator)", "Thin orange heat-proof tape.", "Wrap any bare joints, and the back of the LED board, so nothing metal can touch the battery or another wire and short out."),
]
def partsstep():
    body = '<p>Before you buy or wire anything, here is what each part is, what it does in this build, and what to look for.</p>'
    for t, what, why in PARTS:
        body += f'<details class="sc-why"><summary>{t}</summary><p><strong>What it is:</strong> {what}</p><p><strong>Why it\'s here:</strong> {why}</p></details>'
    return step("Know your parts", body)

A = [
step("Open a new ESP32-C6 project in Wokwi", '<p>Go to <a href="https://wokwi.com/projects/new/esp32-c6" target="_blank" rel="noopener">wokwi.com/projects/new/esp32-c6</a>. You\'ll see <code>sketch.ino</code> and <code>diagram.json</code> tabs. Sign in (free) so you can save.</p>'),
step("Add the LED library", '<p>Click the <strong>Library Manager</strong> tab (the books icon, or the <code>+</code> next to the file tabs), search for <strong>Adafruit NeoPixel</strong> and add it.</p><p class="check"><strong>✅ Done when:</strong> A <code>libraries.txt</code> file appears containing <code>Adafruit NeoPixel</code>.</p>'),
step("Paste the circuit", '<p>Open <code>diagram.json</code>, select everything, delete it, and paste one of these. Use the bracelet (3 LEDs in a row) or the pendant (a 7-LED round "jewel").</p>'+code("📿 Bracelet diagram.json","bracelet.json")+code("🔮 Pendant diagram.json","pendant.json")+'<p class="check"><strong>✅ Done when:</strong> You see the board, a 330 Ω resistor, the LEDs and a black button. Drag parts around if they overlap; the wires follow.</p>'),
step("Paste the code", '<p>Open <code>sketch.ino</code>, delete everything and paste this. <strong>For the pendant, change <code>NUM_LEDS</code> to 7.</strong></p>'+code("⌨️ sketch.ino (full program)","main.ino")),
step("Run it", '<p>Press the green ▶ button.</p><p class="check"><strong>✅ Done when:</strong> The LEDs are off (signal 0 is "Off"), and the Serial Monitor says <code>Ready. Signal: Off</code>.</p>'),
step("Test the button", '<p>Click the button quickly: the colour changes each click (green, pulsing amber, double-blinking red, purple, pulsing blue, off). Hold it for over a second, then let go: the brightness changes.</p><p class="check"><strong>✅ Done when:</strong> The Serial Monitor prints each change, like <code>Signal: Ask first, brightness 2</code>.</p><p class="hint">💡 Nothing happens? Check the button\'s wires go to pin 1 and GND, and that <code>BUTTON_PIN</code> is 1.</p>'),
walkstep(),
step("Make it yours", '<p>In the <code>SIGNALS</code> list, change the names and colours to your event\'s or community\'s colour code. Each line is <code>{ "name", red, green, blue, pattern }</code> with colours from 0 to 255. Patterns are <code>SOLID</code>, <code>PULSE</code> or <code>DOUBLE_BLINK</code>. Add or remove lines as you like.</p><p class="check"><strong>✅ Done when:</strong> Your own colours cycle in the right order. Save the project (Ctrl+S or the Save button).</p><p class="why">🤔 <strong>Why patterns as well as colours?</strong> About 1 in 12 men can\'t easily tell red from green. A pattern makes your signal readable by everyone, and in dim, coloured club lighting too.</p>'),
]
B = [
partsstep(),
step("Get the parts", '''<table class="sc-table"><tr><th>Part</th><th>Bracelet</th><th>Pendant</th><th>About</th></tr>
<tr><td>ESP32-C6 Super Mini</td><td>1</td><td>1</td><td>You have one</td></tr>
<tr><td>WS2812B LEDs</td><td>3 cut from a 5 V WS2812B strip, 60 or 144 per metre</td><td>1 × 7-LED WS2812 "jewel" round board (~23 mm)</td><td>£3–6</td></tr>
<tr><td>6 mm tactile button</td><td>1</td><td>1</td><td>pennies</td></tr>
<tr><td>330 Ω resistor</td><td>1</td><td>1</td><td>pennies</td></tr>
<tr><td>3.7 V LiPo with protection circuit and JST lead</td><td>402030 (~200 mAh)</td><td>402030 (~200 mAh)</td><td>£4</td></tr>
<tr><td>TP4056 USB-C charger module, the type <em>with</em> protection (6 pads: IN+, IN−, B+, B−, OUT+, OUT−)</td><td>1</td><td>1</td><td>£1–2</td></tr>
<tr><td>Mini slide switch (SS12D00)</td><td>1</td><td>1</td><td>pennies</td></tr>
<tr><td>Thin silicone wire (30 AWG), heat-shrink</td><td colspan="2">A little of each</td><td>£5</td></tr>
<tr><td>Wear it</td><td>20–25 mm leather or silicone cuff, or a printed TPU band, plus frosted heat-shrink or diffuser film over the LEDs</td><td>3D-printed locket (Part D), white or translucent PETG, and a chain or cord</td><td>£3–8</td></tr></table>
<p class="hint">💡 Want it smaller? A <strong>Seeed XIAO ESP32-C6</strong> (~£5) has a battery charger built in, so you can skip the TP4056. Use its pin labels instead (D-numbers); the code is the same apart from the pin numbers.</p>'''),
step("Upload the code from your computer", '''<ol>
<li>Install the <a href="https://www.arduino.cc/en/software" target="_blank" rel="noopener">Arduino IDE 2</a>.</li>
<li><strong>File → Preferences → Additional boards manager URLs</strong>, paste <code>https://espressif.github.io/arduino-esp32/package_esp32_index.json</code>.</li>
<li><strong>Tools → Board → Boards Manager</strong>, search <strong>esp32</strong> (by Espressif Systems) and install version 3.x.</li>
<li><strong>Tools → Manage Libraries</strong>, install <strong>Adafruit NeoPixel</strong>.</li>
<li>Paste the same code from Part A into a new sketch.</li>
<li>For a first test with <em>nothing wired</em>, set <code>LED_PIN = 8</code>, <code>BUTTON_PIN = 9</code> and <code>NUM_LEDS = 1</code>. That uses the board's own RGB LED and its BOOT button.</li>
<li>Plug the C6 in by USB-C. Choose <strong>Tools → Board → ESP32C6 Dev Module</strong>, pick its port, and set <strong>Tools → USB CDC On Boot → Enabled</strong> (so the Serial Monitor works).</li>
<li>Click Upload (→). If it won't connect: hold BOOT, tap RESET, let go of BOOT, then upload again.</li></ol>
<p class="check"><strong>✅ Done when:</strong> Tapping BOOT changes the colour of the little LED on the board. Set the pins back to <code>LED_PIN = 2</code>, <code>BUTTON_PIN = 1</code> and your <code>NUM_LEDS</code>, then upload again.</p>'''),
step("Wire it on a breadboard first", '''<p>Make these connections. They match the Wokwi circuit exactly.</p>
<table class="sc-table"><tr><th>From</th><th>To</th></tr>
<tr><td>C6 pin <strong>2</strong></td><td>330 Ω resistor → LED <strong>DIN</strong> (the arrow on a strip points away from DIN)</td></tr>
<tr><td>C6 <strong>5V</strong></td><td>LED <strong>5V / VCC</strong></td></tr>
<tr><td>C6 <strong>GND</strong></td><td>LED <strong>GND</strong></td></tr>
<tr><td>C6 pin <strong>1</strong></td><td>One leg of the button</td></tr>
<tr><td>C6 <strong>GND</strong></td><td>The opposite leg of the button</td></tr></table>
<p class="check"><strong>✅ Done when:</strong> Powered by USB, it behaves exactly like the simulation.</p>
<p class="why">🤔 <strong>Why the 330 Ω resistor?</strong> It protects the first LED's data input from spikes on the wire. It's a habit from every LED strip guide, and it costs nothing.</p>'''),
step("Add the battery", '''<ol>
<li>Solder the LiPo's red wire to TP4056 <strong>B+</strong> and black to <strong>B−</strong>.</li>
<li>TP4056 <strong>OUT+</strong> → slide switch middle pin. Switch side pin → C6 <strong>5V</strong> (and the LED's 5V).</li>
<li>TP4056 <strong>OUT−</strong> → C6 <strong>GND</strong> (and the LED's GND).</li>
<li>Charge through the <strong>TP4056's</strong> USB-C socket. Its red light means charging, blue or green means full.</li></ol>
<p class="warn">⚠️ <strong>Always slide the switch OFF before plugging USB into the C6 itself</strong> (for reprogramming). Otherwise USB 5 V and the battery are joined, which can damage the battery or the board.</p>
<p class="check"><strong>✅ Done when:</strong> Switch on: it lights up with no USB attached.</p>
<p class="why">🤔 <strong>How long will it last?</strong> The C6 uses about 25 mA and three LEDs at "normal" brightness about 10 mA on average, so 35 mA in total. A 200 mAh battery ÷ 35 mA ≈ 5–6 hours. Use "dim" or a 500 mAh cell for a longer night. A pendant with 7 LEDs uses a bit more.</p>'''),
step("Safety and privacy check", '''<ul>
<li>Use a battery <strong>with protection</strong>. Never puncture, bend or crush it, and pad it with foam.</li>
<li>Don't charge it while you're wearing it, and don't leave it charging unattended.</li>
<li>No bare metal or solder should touch skin. Line the back with fabric or felt.</li>
<li>Keep brightness low: it's a signal, not a torch. "Dim" is plenty in a dark room.</li>
<li>Your signal is your choice, and you can change it at any time. Always ask in person as well. A colour is an invitation to talk, never consent.</li></ul>'''),
]
BR = [
step("Plan the layout", """<ol>
<li>Measure round your wrist with a strip of paper. Add 15–20 mm so the band isn't tight.</li>
<li>Decide where the LEDs go: on the <strong>outside</strong> of the wrist, where people can see them. Space the 3 LEDs about 15 mm apart, centred.</li>
<li>The pod (electronics box) goes on the <strong>inside</strong> of the wrist or next to the LEDs. Inside the wrist is more comfortable and hides the button, but you need longer wires round the band.</li>
<li>Draw it all full size on paper and lay the parts on it.</li></ol>
<p class="check"><strong>✅ Done when:</strong> A paper plan showing LEDs, pod, button and switch positions, and how long each wire needs to be (add 20 mm slack to each).</p>"""),
step("Prepare the LEDs", """<ol>
<li>Cut 3 LEDs from the strip, cutting through the middle of the copper pads.</li>
<li>Put a small blob of solder on each pad (called 'tinning'). It makes attaching wires much easier.</li>
<li>Cut wires to the lengths on your plan: red for 5V, black for GND, a third colour for data. Strip 2 mm, tin the ends.</li>
<li>Solder LED 1 DOUT → LED 2 DIN, LED 2 DOUT → LED 3 DIN, and join all 5V pads and all GND pads.</li>
<li>Solder the 330 Ω resistor to LED 1's DIN, then a data wire from the other end of the resistor. Cover the resistor with heat-shrink.</li></ol>
<p class="check"><strong>✅ Done when:</strong> Connect it to your breadboard circuit: all three LEDs light. Do this <em>before</em> attaching anything to the band.</p>
<p class="hint">💡 Only the first LED lights? Check the DOUT → DIN joint after it, and that the arrows point away from the board.</p>"""),
step("Make the pod", """<ol>
<li>Inside, the pod needs about 40 × 28 × 14 mm. In Tinkercad: drag a <strong>Box</strong>, set it to 44 × 32 × 16 mm, then add a second <strong>Hole</strong> box 40 × 28 × 14 mm raised 2 mm up, and group them. That's an open box with 2 mm walls.</li>
<li>Add holes in the side walls: a 7 mm square for the button, a 9 × 4 mm slot for the switch, a 10 × 4 mm slot for the TP4056's USB-C port.</li>
<li>Make a 44 × 32 × 1.5 mm lid. Add two slots in the base (12 × 3 mm) so you can thread the band through, or flatten the base to glue onto it.</li>
<li>Print in PETG or PLA. No 3D printer? A small plastic project box or a mint tin lined with Kapton tape works too.</li></ol>
<p class="check"><strong>✅ Done when:</strong> All the parts fit in the pod with the lid closed, and you can reach the button, switch and USB-C port.</p>"""),
step("Wire the pod", """<ol>
<li>Solder the battery to the TP4056 (red to B+, black to B−).</li>
<li>Solder OUT+ to the switch's middle pin, and the switch's side pin to the C6's 5V pin.</li>
<li>Solder OUT− to a C6 GND pin.</li>
<li>Solder the button: one leg to pin 1, the opposite-corner leg to GND.</li>
<li>Solder the LED wires: data (with the resistor) to pin 2, red to the C6's 5V pin, black to GND.</li>
<li>Switch on and test <strong>everything</strong> before fitting it in the pod: colours, long press, and that it remembers after switching off and on.</li>
<li>Fit the parts: battery flat on the bottom, Kapton tape over it, then the C6 and TP4056 on top. A dot of hot glue holds each board and stops wires pulling on solder joints.</li></ol>
<p class="why">🤔 <strong>Why hot glue on the wires?</strong> Movement makes solder joints crack where the wire enters them. Gluing the wire down near the joint (called 'strain relief') means the glue takes the bending, not the solder.</p>"""),
step("Fix it to the band", """<p>Pick the method for your band:</p>
<ul>
<li><strong>Leather cuff:</strong> stick the LEDs on with their own adhesive plus a thin line of E6000 or silicone glue round the edges. Thread the band through the pod's slots, or stitch the pod on through small holes in its base.</li>
<li><strong>Silicone band:</strong> use silicone glue (ordinary superglue won't stick to silicone).</li>
<li><strong>3D-printed TPU band:</strong> design a band 22 mm wide, 3 mm thick, with a channel 12 mm wide and 2 mm deep along the outside for the LEDs and wires. TPU is flexible and comfortable.</li></ul>
<p>Run the wires along the band in a gentle zig-zag (not tight and straight), so they can stretch a little as it bends.</p>
<p class="check"><strong>✅ Done when:</strong> Put it on, bend your wrist both ways and twist it while it's running. It keeps working, and no wire is tight.</p>"""),
step("Diffuse and finish", """<ol>
<li>Cover the LEDs with frosted heat-shrink (shrink it with a hairdryer on hot, gently) or a strip of diffuser film glued over them.</li>
<li>Line the inside of the band with felt or fabric, so no wires or solder touch skin.</li>
<li>Label the button and switch if you like (small dot of paint).</li></ol>
<p class="check"><strong>✅ Done when:</strong> From a couple of metres away, you see a soft glow rather than three dots, and the colour is easy to read.</p>"""),
]

NK = [
step("Design the locket", """<p>In Tinkercad (free, in the browser):</p>
<ol>
<li>Drag a <strong>Cylinder</strong>, set it to 42 mm wide, 42 mm deep and 17 mm tall.</li>
<li>Drag another cylinder, make it a <strong>Hole</strong>, 38 × 38 mm and 16 mm tall, raise it 1 mm, and centre both (Align tool). Group them. You now have a round cup with 2 mm walls and a 1 mm back.</li>
<li>For the chain loop (called a 'bail'): drag a <strong>Torus</strong>, set it to 10 mm wide and 3 mm thick, stand it upright and push it half into the top edge of the cup. Group it.</li>
<li>Add side holes: 7 mm square for the button, 9 × 4 mm for the switch, 10 × 4 mm for the USB-C port.</li>
<li>Make the lid: a cylinder 41.6 mm wide and 1.2 mm thick (slightly smaller so it press-fits), plus a ring 37.6 mm wide and 2 mm tall underneath to locate it.</li>
<li>Export both as STL. Print the cup in any colour (black looks good) and the lid in <strong>white or translucent PETG</strong>.</li></ol>
<p class="why">🤔 <strong>Why 1.2 mm for the lid?</strong> Thin enough to let the light through, thick enough to blur 7 separate LEDs into one even glow. Thicker is softer but dimmer.</p>"""),
step("Wire the jewel", """<ol>
<li>Tin the jewel's pads: <strong>DIN</strong> (data in), <strong>5V</strong> (or PWR/VCC), <strong>GND</strong>. Ignore DOUT.</li>
<li>Solder the 330 Ω resistor to DIN, with a data wire from its other end. Heat-shrink it.</li>
<li>Solder red to 5V and black to GND. Keep all three wires about 60 mm long.</li>
<li>Then wire the battery, TP4056, switch, button and C6 exactly as in <em>Wire the pod</em> (step 18, same connections), with <code>NUM_LEDS = 7</code> in the code.</li></ol>
<p class="check"><strong>✅ Done when:</strong> All 7 LEDs light on the bench before anything goes into the locket.</p>"""),
step("Pack the locket", """<p>Fit the parts in layers, from the back (against your chest) to the front:</p>
<ol>
<li>Battery flat on the back wall, held with a small piece of double-sided foam tape.</li>
<li>A layer of Kapton tape over the battery.</li>
<li>TP4056 with its USB-C port lined up with its slot. The C6 next to it or on top, with a dot of hot glue each. Button and switch pushed into their holes and glued from inside.</li>
<li>The jewel, face out, glued to the <strong>underside of the lid</strong> with a dot of hot glue in the centre.</li>
<li>Fold the wires gently into the gaps and press the lid on.</li></ol>
<p class="check"><strong>✅ Done when:</strong> The lid sits flat, the glow is even, and nothing rattles when you shake it. If you can see 7 dots, add a layer of tracing paper inside the lid.</p>"""),
step("Make it a necklace", """<ol>
<li>Open a 6–8 mm jump ring with two pairs of pliers (twist the ends sideways; never pull them apart).</li>
<li>Thread it through the bail, then through your chain or cord, and twist it closed.</li>
<li>Use a chain or cord at least 50 cm long, so the pendant sits on the chest rather than the throat.</li>
<li><strong>Use a breakaway (safety) clasp.</strong> It pops open if the necklace gets caught or pulled. That matters at busy events and during play.</li></ol>
<p class="check"><strong>✅ Done when:</strong> It hangs face-forward (if it twists, move the bail slightly off-centre toward the heavier side), it's comfortable, and the button and switch are easy to find by touch.</p>"""),
]

C = [
step("Add the Bluetooth code", '<p>This lets you change the signal from your phone, discreetly. It works on the real board only (Wokwi can\'t simulate Bluetooth on the C6). Add the pieces below to your sketch where the comments say, change <code>PIN_CODE</code>, and upload.</p>'+code("⌨️ Bluetooth add-on","ble.ino")+'<details class="sc-why"><summary>How the Bluetooth code works (the why)</summary><p><strong>Service and characteristic:</strong> Bluetooth Low Energy organises data like folders and files. A <em>service</em> is a folder (your band’s service), and a <em>characteristic</em> is a file inside it that the phone can write to. The long UUIDs are their unique addresses; any random UUID works, as long as the phone and band use the same one.</p><p><strong>onWrite:</strong> a ‘callback’ the Bluetooth library calls by itself whenever the phone writes. The code splits the text at the colon, checks the PIN, turns the rest into a number with <code>toInt()</code>, and checks it’s a real signal number before using it. Never trust data from outside without checking it.</p><p><strong>Reconnect:</strong> when a phone connects, the band stops advertising (announcing itself). Restarting advertising on disconnect means you can connect again later.</p><p><strong>Why the button still works:</strong> Bluetooth runs in its own background task, so <code>loop()</code> carries on handling the button and LEDs as before.</p></details><p class="why">🤔 <strong>Why a PIN?</strong> Without it, anyone nearby with a Bluetooth app could change your signal. The generic name "Band" also means it doesn\'t reveal who you are.</p>'),
step("Control it from your phone", '<ol><li>Install <a href="https://www.nordicsemi.com/Products/Development-tools/nRF-Connect-for-mobile" target="_blank" rel="noopener">nRF Connect</a> (free, iPhone and Android).</li><li>Scan, find <strong>Band</strong> and tap <strong>Connect</strong>.</li><li>Open the service starting <code>8f1d0001</code>, tap the up-arrow (write) on the characteristic starting <code>8f1d0002</code>.</li><li>Choose <strong>Text (UTF-8)</strong>, type your PIN, a colon and the signal number, like <code>2580:1</code>, and send.</li></ol><p class="check"><strong>✅ Done when:</strong> The colour changes. A wrong PIN prints "Wrong PIN, ignored" in the Serial Monitor.</p>'),
]
CH = '''<ul>
<li><strong>Party mode:</strong> add a signal that slowly cycles the rainbow. Hint: look up <code>leds.ColorHSV</code>.</li>
<li><strong>Matching pair:</strong> make two bands that show the same signal, using ESP-NOW (no phone or Wi-Fi needed).</li>
<li><strong>Battery warning:</strong> read the battery voltage through a 100 kΩ + 100 kΩ divider into an analogue pin, and flash white briefly when it's low.</li>
<li><strong>Your own app:</strong> make a phone web page with Web Bluetooth that shows big colour buttons instead of typing numbers.</li>
<li><strong>Custom PCB:</strong> put the C6 module, charger and LEDs on one round 35 mm board in KiCad (Step 13 onwards).</li></ul>'''

page = f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Scene colour bracelet and pendant · Electronics Roadmap</title>
  <meta name="theme-color" content="#0b0f17">
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="icon" href="assets/icons/icon-192.png">
  <link rel="apple-touch-icon" href="assets/icons/icon-192.png">
  <link rel="stylesheet" href="assets/style.css">
</head>
<body class="guide-page">
  <header class="guide-head">
    <a class="back" href="guide.html?p=signal-band">← Signal-colour wristbands guide</a>
    <div class="meta"><span class="tag">Exact build · 🖤 Adult lifestyle</span></div>
    <h1>Scene colour bracelet and pendant</h1>
    <p class="lede-left">A bracelet or pendant that glows in the colour you choose, to show your status or preferences at a scene or event. One button changes the colour. Prototype it online first, then build it for real. Every step is spelled out: wire this, paste that, check this.</p>
    <div class="progress-wrap left" aria-live="polite"><div class="progress-bar"><div id="g-fill"></div></div><span id="g-progress"></span></div>
  </header>
  <main class="guide-main">
    <section class="card howto">
      <h2>How it works</h2>
      <ul>
        <li><strong>Short press</strong> on the button: next colour. <strong>Long press</strong> (over half a second): dimmer or brighter.</li>
        <li>Each colour has its own pattern (steady, pulsing, double blink), so it's readable by everyone.</li>
        <li>It remembers your last colour when switched off.</li>
        <li>Optional: change it from your phone over Bluetooth, protected by a PIN.</li>
      </ul>
      <p class="muted">Time: one evening online, then a weekend for the real build. Cost: about £15–25.</p>
    </section>
    <h2>💻 Part A: Prototype it online (free, no parts)</h2>
    <ol class="sc-steps">{"".join(A)}</ol>
    <h2>🔧 Part B: Build it for real</h2>
    <ol class="sc-steps" start="{len(A)+1}">{"".join(B)}</ol>
    <h2>📿 Part C: Put it in a bracelet</h2>
    <ol class="sc-steps" start="{len(A)+len(B)+1}">{"".join(BR)}</ol>
    <h2>🔮 Part D: Or put it in a necklace</h2>
    <p class="muted">Do Part C <em>or</em> Part D (or both, with two boards).</p>
    <ol class="sc-steps" start="{len(A)+len(B)+len(BR)+1}">{"".join(NK)}</ol>
    <h2>📱 Part E (optional): Change it from your phone</h2>
    <ol class="sc-steps" start="{len(A)+len(B)+len(BR)+len(NK)+1}">{"".join(C)}</ol>
    <section class="challenge"><h2>🏆 Next challenges (no hints)</h2>{CH}</section>
    <nav class="g-nav"><a class="btn ghost" href="guide.html?p=signal-band">← Signal-colour wristbands</a><a class="btn" href="index.html#side-quests">More side quests →</a></nav>
  </main>
  <script>
  (function () {{
    var KEY = "electronics-roadmap-steps-scene-colour";
    var done = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
    var boxes = document.querySelectorAll("input[data-step]");
    function upd() {{
      document.getElementById("g-fill").style.width = (100 * done.size / boxes.length) + "%";
      document.getElementById("g-progress").textContent = done.size + " of " + boxes.length + " steps done";
    }}
    boxes.forEach(function (b) {{
      b.checked = done.has(b.dataset.step);
      b.closest("li").classList.toggle("done", b.checked);
      b.addEventListener("change", function () {{
        b.checked ? done.add(b.dataset.step) : done.delete(b.dataset.step);
        b.closest("li").classList.toggle("done", b.checked);
        localStorage.setItem(KEY, JSON.stringify(Array.from(done)));
        upd();
      }});
    }});
    upd();
    document.addEventListener("click", function (e) {{
      var c = e.target.closest(".copy");
      if (!c) return;
      navigator.clipboard.writeText(c.parentElement.querySelector("code").textContent).then(function () {{
        c.textContent = "Copied!"; setTimeout(function () {{ c.textContent = "Copy"; }}, 1500);
      }});
    }});
  }})();
  </script>
  <script src="assets/game.js"></script>
</body>
</html>
'''
open(os.path.join(HERE,'..','..','scene-colour.html'),'w').write(page)
