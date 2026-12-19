from lib import *
S = Steps(); st = S.step

WHY = [
("One program, two worlds", "#define ONLINE_PROTOTYPE 1\n#if ONLINE_PROTOTYPE\n  ...pretend sensors...\n#else\n  ...real sensors...\n#endif",
 "Wokwi can't simulate a thermal camera, a radar or a camera, so the same program has two versions of each sensor function. <code>#if</code> is checked by the compiler <em>before</em> the program is built: with 1, only the pretend code is compiled; with 0, only the real code. Everything else (the HUD, the buttons, the AI) is identical, so whatever you get working online carries straight over. Engineers call this a 'hardware abstraction': the rest of the code doesn't care where the numbers come from."),
("The thermal data", "float thermal[32 * 24];",
 "The MLX90640 is a grid of 32 × 24 = 768 tiny heat sensors. Each gives a temperature in °C. The array stores them row by row, so the reading at column x, row y is <code>thermal[y * 32 + x]</code>. The pretend version makes a warm 35 °C blob drift around a 21 °C room using a 'Gaussian' bump (<code>exp(-distance²)</code>): hottest in the middle, fading smoothly outwards, just like a person's heat."),
("Drawing heat on a black-and-white screen", "int level = (thermal[i] - lo) / range * 4.99;\n// then light 0 to 4 pixels of a 2x2 block",
 "The HUD can only show white or black pixels. So each reading becomes a 2 × 2 block, and the hotter it is, the more of its 4 pixels are lit. From a distance your eye blends them into shades of grey (newspapers print photos the same way; it's called dithering). The scale stretches from the coldest to the hottest thing in view, so you always see detail, whether you're looking at a person or a cup of tea. The 'hot: LEFT/AHEAD/RIGHT' label splits the 32 columns into thirds."),
("Reading the radar", "if (n < 4 && b != HEAD[n]) { n = ...; continue; }\n...\nif (buf[28] != 0x55 || buf[29] != 0xCC) continue;",
 "The LD2450 radar sends a 30-byte message about 10 times a second: a 4-byte header (AA FF 03 00), 8 bytes for each of up to 3 people, and a 2-byte ending (55 CC). Bytes arrive one at a time and the visor can start listening halfway through a message, so the code waits until it sees the exact header, collects 30 bytes, and only trusts them if the ending is right too. This 'find the frame' pattern is how almost every sensor that talks over a serial line is read."),
("Decoding positions", "int v = raw & 0x7FFF;\nreturn (raw & 0x8000) ? v : -v;",
 "Each position is two bytes, sent least significant first, so <code>p[0] | (p[1] &lt;&lt; 8)</code> joins them into one number. The radar uses its own sign rule: the top bit (0x8000) set means positive, clear means negative, and the other 15 bits are the size in millimetres. <code>&amp; 0x7FFF</code> keeps those 15 bits. (These are the bit masks from Embedded systems pro 1.) If people appear on the wrong side of your HUD, your radar is mounted the other way round: put a minus sign in front of x."),
("The radar view", "const float scale = 56.0 / 6000;\nhud.fillCircle(cx + p.x * scale, cy - p.y * scale, 3, ...);",
 "You're at the bottom centre of the screen, looking up. The radar reaches about 6 m, which is 56 pixels, so each millimetre is 56/6000 of a pixel. Subtracting y moves dots <em>up</em> the screen as people get further away, because screen y counts downwards. Rings are drawn at 2, 4 and 6 m so you can judge distance at a glance."),
("Asking the AI", 'req["model"] = MODEL;\nreq["output_config"]["effort"] = "low";\n...\nhttp.addHeader("x-api-key", API_KEY);',
 "The visor sends one message to Claude's Messages API: a photo from the camera, a text summary of the sensors, and your question. That's what makes it 'intelligent': the AI sees the picture <em>and</em> knows there's a 35 °C object on your left and a person 2.5 m ahead, so it can join the clues up. The request is JSON (a structured text format), built with the ArduinoJson library so quotes and special characters are always escaped correctly. Low effort keeps answers quick, which matters more on a HUD than deep reasoning. The system prompt keeps replies short and plain, because the screen is tiny and you can't type a follow-up."),
("Sending the photo", 'img["source"]["media_type"] = "image/jpeg";\nimg["source"]["data"] = base64::encode(fb->buf, fb->len);',
 "The camera already gives a compressed JPEG (about 20–40 KB at 640 × 480). JSON can only carry text, so the photo is converted to base64: every 3 bytes become 4 safe text characters. That makes it about a third bigger, which is why the code needs the S3's extra memory (PSRAM) switched on. The first photo is thrown away because the camera may still hold an old frame."),
("Reading the answer safely", 'if (res["stop_reason"] == "refusal") ...\nfor (JsonObject block : res["content"]...)\n  if (block["type"] == "text") ...',
 "The answer comes back as a list of 'content blocks'. The model may include a thinking block before its text, so the code looks for the first block whose type is text instead of assuming it's first. It also checks <code>stop_reason</code>: if the AI declines a request, it says so instead of showing nothing. <code>fallbacks: \"default\"</code> lets the service retry a declined request on a suitable fallback model automatically."),
("Security", "tls.setInsecure();",
 "The connection is encrypted (HTTPS), but <code>setInsecure()</code> skips checking the server's certificate, to keep this first version simple. That means a fake Wi-Fi network could pretend to be the AI service and steal your API key. So: only connect through your own phone hotspot, give the key a monthly spending limit, and never save or share a Wokwi project or code file that contains your key. Fixing this properly (loading the right root certificate) is one of the challenges."),
("Word-wrapping the answer", "if (line.length() + word.length() + 1 > W && line.length()) { lines[n++] = line; ... }",
 "The HUD fits 21 characters across. The code builds up words letter by letter, and when the next word won't fit on the current line, it starts a new one, so words are never split. If there are more than 6 lines, it scrolls every 2.5 seconds."),
("Mirroring for a beam-splitter", "if (MIRROR_FOR_REFLECTION) hud.ssd1306_command(0xA0);",
 "In the real visor you see the HUD reflected in a sheet of clear acrylic, and reflections are back to front. Command 0xA0 tells the display chip to draw its columns in reverse order, so the reflection reads correctly. One command, no extra maths."),
("The main loop", "readRadar();\nif (mode == THERMAL && now - lastThermal > 250) readThermal();\n...\ndrawHud();\ndelay(20);",
 "Radar bytes arrive constantly, so they're read every loop or the buffer would overflow. The thermal camera is slow (4 frames a second) and blocks while it reads, so it's only read in thermal view, at most every 250 ms. The HUD redraws about 30 times a second. The ASK button uses the short/long press trick from the scene colour build: short asks what you're looking at, a long press (over 0.8 s) asks it to read text."),
]

PARTS = [
("🧠 Seeed XIAO ESP32-S3 Sense", "The same board as your communicator: an ESP32-S3 with a camera socket, a microphone and 8 MB of PSRAM (extra memory).", "The camera handles object recognition, the PSRAM holds photos, and the Wi-Fi reaches the AI through your phone. Use the camera that comes with it (OV2640 or OV3660)."),
("🌡️ MLX90640 thermal camera (110° or 55°)", "A 32 × 24 grid of infrared sensors that measures the temperature of whatever it points at, from −40 to 300 °C. Talks over I²C at address 0x33.", "This is the 'thermal vision'. Buy a breakout board with a 3.3 V regulator and a STEMMA QT/Qwiic socket (like Adafruit 4407 or 4469). The 55° lens sees further; the 110° wide lens sees more of the room."),
("📡 HLK-LD2450 24 GHz mmWave radar", "A small radar that tracks up to 3 people at once and reports where each one is (left/right and distance) up to about 6 m. Talks over UART (serial) at 256,000 baud.", "This is your 'where is everyone' sensor. Radar senses through thin plastic and fabric, works in the dark, and only detects people moving or breathing, not furniture. True lidar (laser) maps walls instead of people; see the ideas list."),
("🖥️ 0.96\" SSD1306 OLED, 128 × 64, I²C", "A small, bright black-and-white screen. Address 0x3C.", "Your HUD, the same one as Step 28. Bright enough to read in a beam-splitter. A colour screen is an upgrade challenge."),
("🪞 Beam-splitter", "A piece of clear acrylic or glass (or a 30/70 'teleprompter' mirror film on acrylic), set at 45° in front of one eye.", "You see the world through it and the HUD reflected in it at the same time. That's how real heads-up displays work."),
("🔘 Two 6 mm tactile buttons", "MODE and ASK.", "Mount them on the side of the visor where your fingers fall naturally."),
("🔋 USB power bank (5,000 mAh+) and a long USB-C cable", "A normal phone power bank.", "Camera, Wi-Fi and sensors together draw 250–400 mA, too much for a tiny cell to last. A power bank in a pocket or on the back strap lasts all day and keeps the lithium battery away from your face."),
("📱 Your phone's hotspot", "The visor joins your phone's Wi-Fi hotspot to reach the internet.", "Wherever you go, the AI goes with you, without relying on venue Wi-Fi."),
("🔑 A Claude API key", "A key from the Claude Console (console.anthropic.com), separate from a claude.ai account. Pay-as-you-go.", "Each question costs a fraction of a penny to a few pence, depending on the photo and the model. Set a monthly spending limit in the Console so a bug can never run up a big bill."),
]

simsec = [
st("Open the XIAO ESP32-S3 in Wokwi", '<p>Go to <a href="https://wokwi.com/projects/new/esp32-s3" target="_blank" rel="noopener">wokwi.com/projects/new/esp32-s3</a> and sign in.</p>'),
st("Add three libraries", '<p>In the Library Manager add <strong>Adafruit SSD1306</strong>, <strong>Adafruit GFX Library</strong> and <strong>ArduinoJson</strong>.</p><p class="check"><strong>✅ Done when:</strong> <code>libraries.txt</code> lists all three.</p>'),
st("Paste the circuit", code("🔌 diagram.json", "visor-diagram.json") + '<p class="check"><strong>✅ Done when:</strong> The XIAO, a small OLED screen (your HUD), a blue MODE button and a green ASK button.</p>'),
st("Paste the code", '<p>Paste this into <code>sketch.ino</code>. Leave <code>ONLINE_PROTOTYPE</code> at 1 and <code>API_KEY</code> empty for now. Press ▶.</p>' + code("⌨️ sketch.ino (online and real visor)", "visor.ino")),
st("Thermal view", '<p>Watch the HUD.</p><p class="check"><strong>✅ Done when:</strong> "THERMAL" at the top, a speckled blob drifting around a 64 × 48 picture, and the max/min temperatures (about 35 °C and 21 °C) with which side the heat is on.</p>'),
st("Radar view", '<p>Press MODE.</p><p class="check"><strong>✅ Done when:</strong> "RADAR", "2 near", range rings, a sweeping line, and two dots moving: one swinging left and right 2.5 m ahead, one walking towards you and away on your left.</p>'),
st("Ask the AI (pretend)", '<p>Press MODE again for the AI view, then press ASK. Then hold ASK for over a second and let go.</p><p class="check"><strong>✅ Done when:</strong> "Thinking..." then the pretend answer, wrapped neatly into lines.</p>'),
st("Ask the real AI (optional)", '''<ol><li>Create an API key in the <a href="https://console.anthropic.com/" target="_blank" rel="noopener">Claude Console</a> and set a small monthly spending limit.</li>
<li>Paste it into <code>API_KEY</code> and run. Wokwi has simulated internet through <code>Wokwi-GUEST</code>.</li>
<li>Press ASK.</li></ol>
<p class="check"><strong>✅ Done when:</strong> After a few seconds, a real answer based on the sensor summary, like "Two people ahead, one close on your right; something warm on your left." There's no photo online, so it only knows what the sensors say.</p>
<p class="warn">⚠️ <strong>Delete your key from the code before you save the Wokwi project.</strong> Saved Wokwi projects can be seen by others, and anyone with your key can spend your money.</p>'''),
st("Understand the code (the why)", whys(WHY, '<p>Every part of the program, and why it\'s written that way.</p>') + '<p class="check"><strong>✅ Done when:</strong> Test yourself: change <code>6000</code> in the radar scale to <code>3000</code>. Predict what happens to the dots, then check.</p>'),
]

realsec = [
st("Know your parts", parts(PARTS, '<p>What each part is, what it does in the visor, and what to look for.</p>')),
st("Get the parts", table(["Part", "About"], [
  ["Seeed XIAO ESP32-S3 Sense (you have one; a second keeps your communicator separate)", "£13–16"],
  ["MLX90640 thermal camera breakout, 55° or 110°, with STEMMA QT", "£50–75"],
  ["HLK-LD2450 24 GHz radar", "£10–15"],
  ["0.96\" SSD1306 OLED, I²C, 128 × 64", "£4"],
  ["Clear 2–3 mm acrylic offcut (or teleprompter film) for the beam-splitter", "£3"],
  ["Two 6 mm tactile buttons, STEMMA QT/Qwiic cables, 30 AWG wire", "£5"],
  ["USB power bank and a 1 m USB-C cable", "you may have one"],
  ["Visor base: safety glasses, a headband, or a 3D-printed visor frame", "£5–10"]]) +
  '<p class="muted">About £90–125, most of it the thermal camera. You could start without it and add it later: everything else still works.</p>'),
st("Set up the Arduino IDE", '''<ol><li>As in the other builds: ESP32 boards 3.x, board <strong>XIAO_ESP32S3</strong>, <strong>USB CDC On Boot: Enabled</strong>.</li>
<li>Set <strong>Tools → PSRAM → OPI PSRAM</strong>. Without it, the camera has nowhere to store photos.</li>
<li>Install libraries: Adafruit SSD1306, Adafruit GFX Library, ArduinoJson, Adafruit MLX90640.</li>
<li>Plug the camera into the Sense board's connector (lift the latch, slide the ribbon in, press the latch down).</li></ol>'''),
st("Wire the HUD and thermal camera (I²C)", table(["From", "To"], [
  ["XIAO <strong>3V3</strong>", "OLED <strong>VCC</strong>, MLX90640 <strong>VIN</strong>"],
  ["XIAO <strong>GND</strong>", "OLED <strong>GND</strong>, MLX90640 <strong>GND</strong>"],
  ["XIAO <strong>D4</strong> (SDA)", "OLED <strong>SDA</strong>, MLX90640 <strong>SDA</strong>"],
  ["XIAO <strong>D5</strong> (SCL)", "OLED <strong>SCL</strong>, MLX90640 <strong>SCL</strong>"]]) +
  '<p>Upload the I²C scanner from Stage 2 first.</p><p class="check"><strong>✅ Done when:</strong> It finds <code>0x3C</code> (HUD) and <code>0x33</code> (thermal camera).</p><p class="why">🤔 <strong>Why can two devices share two wires?</strong> I²C gives every device an address. The XIAO calls out an address and only that device answers, like calling a name in a room.</p>'),
st("Wire the radar and buttons", table(["From", "To"], [
  ["XIAO <strong>5V</strong>", "LD2450 <strong>5V</strong>"],
  ["XIAO <strong>GND</strong>", "LD2450 <strong>GND</strong>"],
  ["XIAO <strong>D7</strong>", "LD2450 <strong>TX</strong>"],
  ["XIAO <strong>D6</strong>", "LD2450 <strong>RX</strong>"],
  ["XIAO <strong>D0</strong>", "MODE button → GND"],
  ["XIAO <strong>D1</strong>", "ASK button → GND"]]) +
  '<p class="why">🤔 <strong>Why TX to RX?</strong> Serial is a conversation: one side\'s <em>transmit</em> must go into the other side\'s <em>receive</em>, like a phone\'s mouthpiece into the other phone\'s earpiece. The radar needs 5 V power, but its signals are 3.3 V, so it\'s safe on the XIAO\'s pins.</p>'),
st("Go real", '''<ol><li>Set <code>#define ONLINE_PROTOTYPE 0</code>.</li>
<li>Put your phone hotspot's name and password in <code>WIFI_NAME</code> and <code>WIFI_PASS</code>, and your API key in <code>API_KEY</code>. Turn the hotspot on.</li>
<li>Upload, and open the Serial Monitor.</li></ol>
<p class="check"><strong>✅ Done when:</strong> No "not found" or "failed" messages. Thermal view shows your hand as a bright patch. Radar view shows a dot that moves as you walk around the room. "AI" appears at the top right once Wi-Fi connects.</p>
<p class="hint">💡 Thermal image upside down or mirrored? Flip the sensor, or swap <code>x</code> for <code>31 - x</code> in <code>drawThermal</code>. Radar dot on the wrong side? Put a minus in front of x. "Camera failed"? Check PSRAM is set to OPI and the ribbon is fully in.</p>'''),
st("Ask the AI with a photo", '<p>Point the camera at something (a mug, a plant, a bookshelf) and press ASK. Then point it at a sign or a book cover and hold ASK for a second.</p><p class="check"><strong>✅ Done when:</strong> About 3–8 seconds later, an answer about what\'s actually in the photo, or the text read out.</p><p class="hint">💡 "AI error 401": the key is wrong. "AI error 400": open the Serial Monitor to see the message. Very slow: your phone signal may be weak.</p>'),
]

buildsec = [
st("Plan the visor", '''<p>Pick a base that fits your style: a pair of safety glasses (easiest), a headband, or a 3D-printed slatted visor like the <a href="guide.html?p=engineer-visor">engineer visor</a> side quest. Decide:</p>
<ul><li><strong>Sensor pod</strong> at the front centre, above your nose: camera, thermal camera and radar all facing forwards, side by side, so they see the same scene.</li>
<li><strong>HUD</strong> to one side: the OLED faces down (or sideways) and the beam-splitter sits at 45° in front of one eye, a little below your line of sight.</li>
<li><strong>Electronics</strong> (XIAO) at the temple or the back strap, with the USB-C cable running down to the power bank.</li></ul>'''),
st("Make the sensor pod", '''<ol><li>In Tinkercad, make a box about 60 × 30 × 22 mm with a curved back that sits on the visor's brow.</li>
<li>Cut a hole for the camera lens, a hole for the MLX90640's sensor (it must have <strong>nothing</strong> in front of it: ordinary plastic and glass block infrared heat), and a pocket for the radar.</li>
<li>The radar can sit behind 1–2 mm of plastic, because radio passes through it. Keep metal and the OLED away from its front.</li>
<li>Print in PETG or PLA. Mount the boards with M2 screws or hot glue, all pointing straight ahead.</li></ol>
<p class="why">🤔 <strong>Why can't the thermal camera see through glass?</strong> Glass and most clear plastics block the long-wave infrared that heat gives off. That's also why a thermal camera can't see you through a window.</p>'''),
st("Build the HUD optics", '''<ol><li>Cut a 30 × 25 mm piece of clear acrylic (score it with a knife and snap it).</li>
<li>Make a small arm that holds the OLED facing down and the acrylic at 45° beneath it, about 2–3 cm in front of your eye.</li>
<li>Set <code>MIRROR_FOR_REFLECTION = true</code> and upload, so the reflection reads the right way round.</li>
<li>Adjust the angle until the HUD floats over the world without blocking your view.</li></ol>
<p class="check"><strong>✅ Done when:</strong> You can read the HUD and see the room through it at the same time.</p>
<p class="hint">💡 Text blurry? The screen is too close for your eye to focus. Move it further away, or add a cheap +4 to +6 reading lens between the screen and the acrylic (Step 28 explains why).</p>'''),
st("Cables, power and weight", '''<ol><li>Run the I²C, radar and button wires along the frame in braided sleeving, held with small cable clips.</li>
<li>Put the XIAO in a small case at your temple or on the back strap, close to the sensors to keep I²C wires short (under 30 cm).</li>
<li>Run the USB-C cable from the XIAO down your back to the power bank in a pocket, with a loop of slack and a clip on your collar, so a tug doesn't pull the visor off.</li>
<li>Balance the weight: if it's front-heavy, add the XIAO case at the back.</li></ol>
<p class="check"><strong>✅ Done when:</strong> Wear it for 20 minutes. It stays put, nothing is hot to the touch, and the power bank's charge has only dropped a little.</p>'''),
st("Safety and privacy", '''<ul><li>Never wear it while driving or cycling, and take it off on stairs until you're used to it: a HUD splits your attention.</li>
<li>The AI can be wrong. Never rely on it, or the thermal readings, for safety, medical or electrical decisions.</li>
<li>Photos are sent to the AI service. Tell people when you're using the camera, don't use it where photos aren't allowed, and don't point it at screens with private information.</li>
<li>The 24 GHz radar is very low power and legal to use in the UK. The thermal camera only receives heat; it gives nothing off.</li>
<li>Keep the power bank in a pocket, not on your head.</li></ul>'''),
]

MORE = '''<h2>💡 What else you can do with it</h2>
<p class="muted">Each of these builds on the same visor. Most are code changes; a few add a part.</p>
<ul>
<li><strong>Read text aloud and translate signs:</strong> add the MAX98357A amplifier and a small speaker from the communicator, and ask the AI to translate as well as read. For speech, a Raspberry Pi Zero 2 W running the free Piper text-to-speech on your belt can speak the AI's answers through an earpiece.</li>
<li><strong>Face reminders:</strong> with permission from your friends, store a name and a short note for each person, and when the AI recognises someone, whisper "That's Sam, you met at the con". Ask people first: recognising faces without consent isn't OK, and in the UK their face counts as personal data.</li>
<li><strong>Navigation arrows:</strong> a small phone web page (or Home Assistant's companion app) sends the next turn from your maps to the visor over Wi-Fi, and the HUD shows a big arrow and the distance.</li>
<li><strong>Night vision:</strong> swap the camera for an IR-sensitive "night vision" OV2640 module and add an 850 nm infrared LED next to it. You see in the dark on the HUD, and the AI can still describe the scene.</li>
<li><strong>Heat-leak finder:</strong> a "home survey" mode that shows the temperature at the centre crosshair, to find draughts round windows, missing loft insulation or a hot plug or cable (if a plug or socket is hot, switch it off and get it checked by an electrician).</li>
<li><strong>Record and replay:</strong> save a photo every few seconds, plus the sensor readings, to the Sense board's microSD card, like a dashcam. Replay it on your computer afterwards. Same privacy rules as the camera.</li>
<li><strong>Team overlay:</strong> the visor listens for location pings from your <a href="team-communicator.html">team emblem communicators</a> and shows teammates on the radar view, using signal strength for distance.</li>
<li><strong>Real lidar mapping:</strong> add an LD06 or RPLIDAR 360° laser scanner on a backpack to map walls and doorways around you, not just people.</li>
<li><strong>Ask with your voice:</strong> record a few seconds from the Sense board's microphone and send it to a speech-to-text service, so you can ask any question, not just the two built-in ones.</li>
<li><strong>Colour HUD:</strong> swap the OLED for a small colour TFT and show the thermal image in "iron" colours (black, purple, red, yellow, white).</li>
<li><strong>On-device object recognition:</strong> train a small model with Edge Impulse (FOMO) to spot a few objects you care about (people, cats, your keys) without the internet, then only ask the cloud AI when you want detail.</li>
<li><strong>Smart-home control:</strong> look at a lamp and press ASK twice to toggle it through Home Assistant.</li>
</ul>
<section class="challenge"><h2>🏆 Challenges (no hints)</h2><ul>
<li>Replace <code>setInsecure()</code> with proper certificate checking, so your key is safe on any Wi-Fi.</li>
<li>Add a "combined" view: the thermal image with radar dots drawn on top in the right places.</li>
<li>Add a battery and charge gauge to the header, reading the power bank's voltage through a divider.</li>
<li>Design a custom PCB in KiCad that holds the XIAO, the radar and the sensor connectors in one sensor pod.</li></ul></section>'''

HOWTO = '''<h2>What it does</h2>
<ul>
<li><strong>Thermal view:</strong> see heat: people, pets, hot drinks, warm pipes, cold draughts.</li>
<li><strong>Radar view:</strong> a map of where up to 3 people are around you (up to about 6 m), even in the dark or through a thin wall.</li>
<li><strong>AI view:</strong> press ASK and an AI looks through the camera, combines it with the heat and radar readings, and tells you what you're looking at on the HUD. Hold ASK to have it read text.</li>
</ul>
<p class="muted">Time: an evening online, then 3–6 weekends for the real visor. Cost: about £90–125. This is an advanced build: doing Step 24 (object-detecting camera) and Step 28 (clip-on HUD) of the main path first helps a lot.</p>'''

page("smart-visor.html", "Smart sensor visor", "guide.html?p=engineer-visor", "Engineer visor guide",
     "Exact build · 📡 Sci-fi props",
     "A visor with a heads-up display that shows thermal vision, a radar of where everyone is around you, and an AI that tells you what it sees. Prototype the whole HUD online first, with pretend sensors and even the real AI, then build it for real.",
     HOWTO,
     [("💻 Part A: Prototype it online (free, no parts)", "", simsec),
      ("🔧 Part B: Make it real", "", realsec),
      ("🥽 Part C: Build the visor", "", buildsec)],
     MORE, "smart-visor")
print("steps", S.n)
