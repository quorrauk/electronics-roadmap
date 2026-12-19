from lib import *
S = Steps(); st = S.step

WHY = [
("One program, two worlds", "#define ONLINE_PROTOTYPE 1\n#if ONLINE_PROTOTYPE\n  ...knobs...\n#else\n  ...radio, GPS, compass...\n#endif",
 "Wokwi can't simulate a second board's radio, a GPS or a compass, so the online version reads three knobs instead: how far the pet is, which direction it's in, and which way you're facing. Everything else (the alert rules, the marker, the radar) is the same code that runs in your real glasses, so whatever you get working online carries straight over."),
("What the HUD knows about your pet", "struct Pet { float distance; float bearing; bool fromGps; int rssi, batteryMv; unsigned long lastSeen; };",
 "A <code>struct</code> groups everything about the pet in one place. <code>bearing</code> is the compass direction from you to your pet (0 = north, 90 = east). It's −1 when unknown, because up close only the radio signal is available, and a signal strength tells you <em>how far</em> but not <em>which way</em>. <code>lastSeen</code> is when the tag last spoke: if that gets old, the pet is out of range."),
("Turning signal strength into metres", "float guess = pow(10, (RSSI_AT_1M - lastRssi) / (10 * PATH_LOSS));",
 "Radio gets weaker with distance in a predictable way: every time the distance multiplies by 10, the signal drops by <code>10 × PATH_LOSS</code> dB. RSSI (received signal strength) is measured in dBm; −45 at 1 m is typical. Rearranging that rule gives this formula. It's only a guess: your body, your pet lying on the tag, walls and trees all weaken the signal. That's why the HUD shows a <strong>~</strong> in front of a radio guess, and why the reading is smoothed (70% old, 30% new)."),
("GPS for direction and longer range", "double dx = (lon2 - lon1) * M_PER_DEG * cos(lat1 * PI / 180);\nbearing = atan2(dx, dy) * 180 / PI;",
 "When both you and the tag have a GPS fix, the difference in their positions gives the distance and direction. One degree of latitude is about 111 km everywhere; one degree of longitude shrinks towards the poles, which is what <code>cos(latitude)</code> corrects (in the UK it's about 0.6). Over a few hundred metres the Earth is flat enough for Pythagoras. GPS is only accurate to about 3–5 m, so under 15 m the code trusts the radio instead."),
("The compass", "heading = atan2(y, x) * 180 / PI;\nminX = min(minX, mx); ...  x = mx - (minX + maxX) / 2.0;",
 "A magnetometer measures the Earth's magnetic field in x and y. <code>atan2</code> turns the two numbers into an angle. But metal and magnets nearby (including the board's own parts) add a fixed offset, so the circle of readings isn't centred on zero. Tracking the smallest and largest reading on each axis while you turn round finds the middle, and subtracting it fixes the offset. That's what 'calibrating' a compass by turning it in a figure of eight does."),
("Where is it compared with where I'm looking?", "float r = fmod(pet.bearing - heading + 540, 360) - 180;",
 "If your pet is at 100° and you face 80°, it's 20° to your right. Subtracting works, except across north: pet at 10°, you facing 350° should be +20°, not −340°. Adding 540, wrapping with <code>fmod</code> 360, then subtracting 180 always gives an answer between −180 (directly behind, turning left) and +180. This one line is the heart of every 'see it through walls' marker in games and real AR glasses."),
("Drawing the marker", "int x = 64 + r * 64 / (FIELD_OF_VIEW / 2);",
 "The HUD covers 60° of the world, 30° each side of centre. An angle of 0 is the middle of the screen (x = 64), and 30° right is the right edge (x = 128). If the pet is outside that, there's no point drawing it where you can't see it, so an arrow tells you which way to turn. Nearer pets are drawn lower, closer to the horizon line, like objects in real life."),
("The alert rules", "if (far && !tooFar) { tooFar = true; farSince = now; }\nif (back) { tooFar = false; alerting = false; }\nif (tooFar && now - farSince > ALERT_AFTER) alerting = true;",
 "Two ideas stop false alarms. <strong>Hysteresis:</strong> it goes 'too far' at 20 m but only 'back' under 15 m, so a pet sitting at 19–21 m doesn't flip the alarm on and off. <strong>A delay:</strong> it must stay too far for 5 seconds, so a quick dash and return doesn't set it off. 'Signal lost' (no message for 10 seconds) counts as too far, because a pet you can't hear is the one you most need to know about."),
("Talking over ESP-NOW", "esp_now_send(BROADCAST, (uint8_t *)&m, sizeof(m));\nif (len != sizeof(TagMsg) || memcmp(data, \"PETT\", 4) != 0) return;",
 "ESP-NOW sends small packets straight between ESP32 boards without a Wi-Fi router, and the receiver gets the signal strength of every packet for free. The tag sends a message starting with <code>PETT</code> once a second; the owner's unit answers with <code>PETO</code> and a too-far flag. Checking the four magic letters and the size means other ESP-NOW gadgets (like your communicators) are ignored. Range is roughly 50–200 m outdoors, less through walls."),
("The tag stays gentle", "if (far && !wasFar) { digitalWrite(MOTOR_PIN, HIGH); delay(BUZZ_MS); ... }",
 "The tag buzzes once, for 0.2 s, at the moment it goes out of range, never continuously. That's a cue your pet can learn ('time to come back', ideally rewarded with a treat when it does), not a punishment. The LED blinks the whole time it's too far, so you can spot your pet in the dark. Shock collars are banned in England and Wales, and this build never goes near that idea."),
]

PARTS = [
("🐾 Seeed XIAO ESP32-C6 (the tag)", "A thumb-sized ESP32-C6 with a built-in LiPo charger. About 1 g.", "Small and light enough for a collar, and it can charge its own battery from USB-C. Your ESP32-C6 Super Mini is perfect for testing on USB; switch to the XIAO for the real tag because it has the charger."),
("🔋 Tiny LiPo, 100–250 mAh, with protection", "A small flat lithium cell, 3–6 g.", "Pick the biggest that keeps the whole tag light: under about 15 g in total for a cat, and under 3% of your pet's weight for any pet."),
("💡 One bright LED + 100 Ω resistor", "A 3 mm or 5 mm LED in a bright colour.", "Blinks while your pet is out of range, so you can spot it at night."),
("📳 Coin vibration motor (8–10 mm) + NPN transistor (2N2222 or S8050) + 1 kΩ + diode (1N4148)", "A tiny flat motor that buzzes, the same as in a phone.", "The one-off gentle buzz. The transistor switches the motor's current (too much for a pin) and the diode soaks up the motor's voltage kick when it stops."),
("🛰️ Small GPS module, e.g. ATGM336H or a mini u-blox board (one for the tag, one for you)", "Receives satellite signals and works out its position. Talks over serial at 9600 baud.", "Optional, for direction and range beyond the radio. It's the hungriest part, so it's a later upgrade."),
("🧭 QMC5883L (often sold as 'HMC5883L') compass module", "A magnetometer: measures the Earth's magnetic field on 3 axes. I²C address 0x0D.", "Tells the glasses which way you're facing, so the pet marker can be put in the right place."),
("🥽 Your HUD: XIAO ESP32-S3 + 0.96\" SSD1306 OLED + beam-splitter", "The same HUD as the smart visor build.", "If you've built the <a href=\"smart-visor.html\">smart visor</a>, add a third view to it. Otherwise any OLED you can see works (even on your wrist)."),
("🔘 Button and a small piezo buzzer", "VIEW switches between the marker and the radar; the buzzer is your alert.", "You hear the alert even when you're not looking at the HUD."),
]

simsec = [
st("Open a XIAO ESP32-S3 in Wokwi", '<p>Go to <a href="https://wokwi.com/projects/new/esp32-s3" target="_blank" rel="noopener">wokwi.com/projects/new/esp32-s3</a> and sign in.</p>'),
st("Add the libraries", '<p>In the Library Manager add <strong>Adafruit SSD1306</strong> and <strong>Adafruit GFX Library</strong>.</p>'),
st("Paste the circuit", code("🔌 diagram.json", "collar-diagram.json") + '<p class="check"><strong>✅ Done when:</strong> A XIAO, a small OLED (your HUD), three knobs labelled PET DISTANCE, PET DIRECTION and YOU FACE, a VIEW button and a buzzer.</p>'),
st("Paste the code and run", '<p>Paste this into <code>sketch.ino</code>, leave <code>ONLINE_PROTOTYPE</code> at 1, and press ▶.</p>' + code("⌨️ sketch.ino (the owner's HUD, online and real)", "collar-hud.ino") + '<p class="check"><strong>✅ Done when:</strong> The HUD shows <code>SEEK</code>, a distance, a horizon line with tick marks, and a paw marker (or a "turn left/right" arrow).</p>'),
st("Find your pet with the marker", '<p>Turn PET DIRECTION and YOU FACE until they match. Then turn YOU FACE a little each way.</p><p class="check"><strong>✅ Done when:</strong> When you "face" the pet, the paw sits in the middle of the HUD. Turn away and it slides to the side, then becomes an arrow telling you which way to turn. Under 15 m the distance has a ~ (a radio guess); over 15 m it doesn\'t (GPS).</p>'),
st("Switch to the radar", '<p>Press VIEW.</p><p class="check"><strong>✅ Done when:</strong> "RADAR": you are the triangle in the middle (always facing up), with rings at 10 m, 25 m and your 20 m limit. The paw moves round you as you turn the knobs.</p><p class="why">🤔 <strong>Why does the paw move when you only turn YOU FACE?</strong> The radar is drawn from your point of view. Turn right and the world, including your pet, swings left.</p>'),
st("Trigger the alert", '<p>Turn PET DISTANCE past about a third (20 m), wait, then bring it back below 15 m.</p><p class="check"><strong>✅ Done when:</strong> About 5 seconds after passing 20 m, the HUD frame flashes and the buzzer beeps every 2 seconds. It stops only when the pet comes back under 15 m, not at 19 m.</p>'),
st("Understand the code (the why)", whys(WHY, '<p>Every part of the program, and why it\'s written that way.</p>') + '<p class="check"><strong>✅ Done when:</strong> Test yourself: what happens to the marker if you change <code>FIELD_OF_VIEW</code> to 30? Predict, then try it.</p>'),
st("Make it yours", '<p>Without copying anything:</p><ol><li>Change the limit to 30 m and the "back" distance to 25 m.</li><li>Draw your pet\'s name above the paw.</li><li>Make the radar zoom out to 80 m when the pet is further than 40 m.</li></ol><p class="check"><strong>✅ Done when:</strong> All three work, and you can explain why.</p>'),
]

realsec = [
st("Know your parts", parts(PARTS, '<p>What each part is and why it\'s here.</p>')),
st("Get the parts", table(["Part", "About"], [
  ["Seeed XIAO ESP32-C6 (tag)", "£5–7"],
  ["100–250 mAh 1S LiPo with protection, JST lead", "£4–6"],
  ["Coin vibration motor, 2N2222/S8050, 1N4148, resistors, bright LED", "£3"],
  ["QMC5883L compass module", "£3–5"],
  ["2 × small GPS modules (ATGM336H or similar) (optional, for far mode)", "£8–12 each"],
  ["Your HUD from the smart visor, or a XIAO ESP32-S3 + SSD1306 OLED + button + piezo", "£0–20"],
  ["Break-away pet collar, printed or bought tag case, clear epoxy or silicone", "£5–8"]]) + '<p class="muted">About £20–30 for radio-only, £40–55 with GPS on both ends.</p>'),
st("Build the tag on the bench", table(["From", "To"], [
  ["XIAO C6 <strong>D2</strong>", "100 Ω → LED long leg; LED short leg → <strong>GND</strong>"],
  ["XIAO C6 <strong>D3</strong>", "1 kΩ → transistor <strong>base</strong>"],
  ["Transistor <strong>emitter</strong>", "<strong>GND</strong>"],
  ["Transistor <strong>collector</strong>", "motor −, and diode anode"],
  ["Motor + and diode cathode (stripe)", "<strong>3V3</strong>"],
  ["Battery + (later)", "100 kΩ → <strong>D0</strong>, and D0 → 100 kΩ → GND"]]) +
  '<p>Install the esp32 boards (3.x), choose <strong>XIAO_ESP32C6</strong> (or ESP32C6 Dev Module for the Super Mini), and upload the tag code with <code>HAS_GPS</code> at 0.</p>' + code("⌨️ collar-tag.ino", "collar-tag.ino") +
  '<p class="check"><strong>✅ Done when:</strong> About 10 seconds after power-up, the motor buzzes once and the LED starts blinking: it can\'t hear an owner yet, so it counts as "too far".</p><p class="why">🤔 <strong>Why a transistor for the motor?</strong> A pin can safely give about 20 mA; even a tiny motor wants 60–80 mA. The pin just tells the transistor to let the motor\'s current through.</p>'),
st("Wire the owner's side", table(["From", "To"], [
  ["XIAO S3 <strong>3V3 / GND</strong>", "OLED and compass <strong>VCC / GND</strong>"],
  ["XIAO S3 <strong>D4</strong> (SDA)", "OLED <strong>SDA</strong>, compass <strong>SDA</strong>"],
  ["XIAO S3 <strong>D5</strong> (SCL)", "OLED <strong>SCL</strong>, compass <strong>SCL</strong>"],
  ["XIAO S3 <strong>D3</strong>", "VIEW button → GND"],
  ["XIAO S3 <strong>D10</strong>", "piezo + ; piezo − → GND"],
  ["XIAO S3 <strong>D7</strong> / <strong>D6</strong>", "your GPS <strong>TX</strong> / <strong>RX</strong> (optional)"]]) +
  '<p>Install <strong>TinyGPSPlus</strong>. Set <code>ONLINE_PROTOTYPE</code> to 0 and upload to the S3.</p><p class="check"><strong>✅ Done when:</strong> With the tag switched on nearby, the HUD shows a distance with a ~, the tag\'s battery voltage, and a signal around −40 to −55 dBm. Turn round slowly: the "face" number at the bottom changes. The tag\'s LED stops blinking.</p><p class="hint">💡 Compass number stuck or jumping? Turn round twice in a figure of eight to calibrate it. Keep it away from the speaker, battery and screws.</p>'),
st("Calibrate the signal", '''<ol><li>In an open space, put the tag on the ground and stand 1 m away. Note the dBm at the bottom of the HUD: that's your <code>RSSI_AT_1M</code>.</li>
<li>Walk to 10 m (count big steps). Note the dBm again.</li>
<li>Work out <code>PATH_LOSS = (RSSI_AT_1M − RSSI_at_10m) ÷ 10</code>. Outdoors it's usually 2–3.</li>
<li>Put both numbers in the code and upload again.</li></ol>
<p class="check"><strong>✅ Done when:</strong> At 5 m and 15 m the HUD's ~ distance is within a few metres of the real distance.</p>'''),
st("Test the alert", '<p>Ask someone to walk away with the tag (or leave it and walk away yourself).</p><p class="check"><strong>✅ Done when:</strong> Past your limit for 5 seconds: your buzzer beeps, the HUD flashes, and the tag buzzes once and blinks. Come back inside 15 m: everything stops.</p>'),
st("Add GPS for direction (optional)", '<p>Fit a GPS to the tag (<code>HAS_GPS 1</code>, its TX to the C6\'s D7) and to your side. Test outside with a clear view of the sky: the first fix can take a few minutes.</p><p class="check"><strong>✅ Done when:</strong> Past 15 m, the ~ disappears, and the paw marker appears over where the tag really is. Turn your head and it stays put.</p><p class="hint">💡 Marker on the wrong side? Your compass is mounted at a different angle: add or subtract 90 or 180 to <code>heading</code>, or put a minus sign in front of <code>y</code>.</p>'),
]

buildsec = [
st("Weigh everything first", '<p>Weigh the tag board, battery, motor, LED and case on kitchen scales before you build. Aim for under 3% of your pet\'s weight, and under about 15 g for a cat. Leave the GPS off a cat\'s tag unless it\'s tiny.</p><p class="check"><strong>✅ Done when:</strong> You have a total weight, and it\'s under your target.</p>'),
st("Make the tag case", '''<ol><li>Design a rounded, pebble-shaped case in Tinkercad or Fusion with no sharp corners, about 35 × 25 × 12 mm, with two slots for the collar.</li>
<li>Leave a window for the LED and a gap for USB-C charging (or a removable lid).</li>
<li>Print in PETG. Seal the seam with a thin bead of silicone so rain and puddles can't get in.</li></ol>
<p class="check"><strong>✅ Done when:</strong> It survives a splash under the tap and the LED is easy to see.</p>'''),
st("Fit it to a break-away collar", '<p>Use a collar with a break-away (safety) buckle, so it snaps open if it ever catches on a branch or fence. Put the tag at the back or side of the neck, not under the chin.</p><p class="warn">⚠️ Introduce it slowly: let your pet sniff it, then wear it for a few minutes with treats, building up over days. Turn the buzz off (<code>BUZZ_MS = 0</code>) if your pet seems worried by it. Check the neck for rubbing every few days.</p>'),
st("Mount the owner's side", '<p>Add it to your visor or glasses (the smart visor build shows how), or put the OLED on a wristband. Mount the compass flat and away from metal, pointing the same way as your face.</p><p class="check"><strong>✅ Done when:</strong> The marker stays over your pet as you turn your head.</p>'),
st("Battery life and charging", '<p>Charge the tag fully, then leave it running and note how long it lasts. With radio only it should manage about a day on 150 mAh. Charge it every night, like a phone.</p><p class="check"><strong>✅ Done when:</strong> You know the run time, and the HUD\'s battery voltage drops slowly over the day (4.2 V full, about 3.5 V nearly empty).</p>'),
]

MORE = '''<h2>💡 What else you can do with it</h2>
<ul>
<li><strong>Days, not hours:</strong> make the tag sleep between messages (ESP32-C6 light sleep, or move to an nRF52840) and only turn on the GPS when it's out of range.</li>
<li><strong>Centimetre accuracy:</strong> swap signal strength for a pair of UWB boards (Qorvo DW3000). They time the radio's flight, so distance is right to about 10 cm, and boards with two antennas give direction without GPS.</li>
<li><strong>Kilometres of range:</strong> add a LoRa radio to the tag and a LoRa receiver at home, and plot its position on a map in Home Assistant.</li>
<li><strong>Home zones:</strong> no alert inside the garden, an alert as soon as it leaves (a list of 'safe' GPS points).</li>
<li><strong>Phone alerts:</strong> forward the alert to your phone through Home Assistant's companion app.</li>
<li><strong>Several pets:</strong> give each tag an ID and a different marker shape on the HUD.</li>
<li><strong>Night mode:</strong> the tag's LED switches to a steady soft glow after dark, so cars can see your dog.</li>
<li><strong>Activity log:</strong> combine it with the <a href="guide.html?p=pet-translator">pet translator</a>'s motion sensing to see how far your pet roamed each day.</li>
</ul>
<section class="challenge"><h2>🏆 Challenges (no hints)</h2><ul>
<li>Add a "home" marker to the HUD that always points back to where you switched it on.</li>
<li>Make the beep get faster the further past the limit your pet goes.</li>
<li>Make the tag send its battery percentage instead of millivolts.</li>
<li>Design a single custom PCB for the tag in KiCad, as small as you can make it.</li></ul></section>'''

HOWTO = '''<h2>What it does</h2>
<ul>
<li><strong>The tag</strong> on your pet's collar says "I'm here" (and where, with GPS) once a second over ESP-NOW radio.</li>
<li><strong>Your HUD</strong> works out how far away it is from the signal strength (and GPS), and which way it is with a compass.</li>
<li><strong>Seek view:</strong> a paw marker floats over where your pet is, even behind a hedge or a wall, with an arrow if it's behind you.</li>
<li><strong>Radar view:</strong> a top-down map with you in the middle and your pet as a dot.</li>
<li><strong>Too far:</strong> your HUD beeps and flashes, and the tag blinks its light and gives one gentle buzz. Never a shock.</li>
</ul>
<p class="muted">Time: an evening online, then 3–5 weekends. Cost: about £20–55. Pet first: keep it light, comfortable, on a break-away collar, and introduce it slowly.</p>'''

page("pet-collar.html", "Pet distance collar", "guide.html?p=pet-tether", "Pet collar guide",
     "Exact build · 🐾 Pet tech",
     "A light collar tag that knows how far your pet is from you, alerts you both when it wanders past a distance you set, and shows up as a marker in your glasses, so you can 'see' your pet through walls. Build the HUD online first, then the real tag.",
     HOWTO,
     [("💻 Part A: Prototype the HUD online (free, no parts)", "", simsec),
      ("🔧 Part B: Make the tag and the HUD", "", realsec),
      ("🐾 Part C: Make it pet-ready", "", buildsec)],
     MORE, "pet-collar")
print("steps", S.n)
