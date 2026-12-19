from b.common import *

BUILDS = []

M = '📡 Sci-fi · side quest after Step '
TFT = [('tft:VCC', 'xiao:3V3', 'red'), ('tft:GND', 'xiao:GND', 'black'), ('tft:CS', 'xiao:D3', 'orange'), ('tft:D/C', 'xiao:D2', 'purple'), ('tft:MOSI', 'xiao:D10', 'green'), ('tft:SCK', 'xiao:D8', 'yellow'), ('tft:LED', 'xiao:3V3', 'red')]
PROP_SAFETY = ['Never carry a realistic-looking blaster or prop weapon in public outside an event: in the UK it can be treated as an imitation firearm. Use bright colours and keep it in a bag between photos.', 'Check each convention\'s prop rules before you go.']

DF_HOW = ('Send a DFPlayer a command', 'uint8_t f[10] = { 0x7E, 0xFF, 0x06, 0x03, 0x00, 0x00, (uint8_t)track, 0, 0, 0xEF };\nint16_t sum = 0; for (int i = 1; i < 7; i++) sum -= f[i];', 'Every DFPlayer command is 10 bytes: start (7E), version, length, the command (03 = play track N), whether to reply, the track number (2 bytes), a 2-byte checksum and end (EF). The checksum is minus the sum of bytes 1 to 6, so the player can spot a garbled message. No library needed.')

ESPNOW_WHY = ('ESP-NOW: radio with no router', 'esp_now_send(BROADCAST, (uint8_t *)&p, sizeof(p));', 'ESP-NOW sends small packets (up to 250 bytes) straight from one ESP32 to another, with no Wi-Fi network. Sending to FF:FF:FF:FF:FF:FF reaches every ESP32 on the same channel in range, so you never need to type in addresses. Range is 50–100 m in the open.')

AUDIO_WHY = [
 ('Voice as small packets', 'const int RATE = 8000, SAMPLES = 200;', 'Voice is sampled 8,000 times a second (phone quality: plenty to understand speech). 200 samples is 25 ms of sound, small enough for one ESP-NOW packet, so 40 packets a second carry your voice.'),
 ('16 bits down to 8', 'p.audio[i] = constrain(s >> 8, -128, 127);', 'The microphone gives 16-bit samples. Shifting right by 8 keeps the loudest 8 bits, halving the data. You lose some quality, but voice stays clear.'),
 ('Removing the offset', 'dc += (s - dc) / 64; s = (s - dc) * 4;', 'MEMS microphones add a constant offset. <code>dc</code> slowly follows the average, and subtracting it leaves just the sound, which is then made 4 times louder.'),
 ('A queue between radio and speaker', 'xQueueSend(rx, data, 0);', 'Packets arrive in the radio\'s own task at any moment. The queue holds up to 12 of them (0.3 s) so the speaker plays smoothly even when packets bunch up.'),
]

COMM_PARTS = [('🧠 XIAO ESP32-S3 Sense', 'Its expansion board has a digital (PDM) microphone.', 'Voice in with no extra parts.', '1', 'you have one'),
 ('🔊 MAX98357A I²S amplifier + 28–40 mm 8 Ω speaker', 'Turns the digital audio into sound, loud enough to hear across a room.', '', '1', '£5'),
 ('🌈 3 small WS2812 LEDs (or a 3-LED strip offcut)', '', '', '3', '£1'),
 ('🔋 400–600 mAh LiPo + small slide switch', '', '', '1', '£6')]

COMM_REAL = [('Wire the speaker', table(['MAX98357A', 'XIAO'], [['VIN / GND', '5V / GND'], ['LRC', '<strong>D4</strong>'], ['BCLK', '<strong>D5</strong>'], ['DIN', '<strong>D6</strong>'], ['SD', '<strong>D7</strong> (on = playing, off = silent, saving power)'], ['+ / −', 'the speaker']]) + '<p>The microphone is already on the Sense board. Leave the buzzer out.</p><p class="check"><strong>✅ Done when:</strong> Open it: a real two-tone chirp from the speaker.</p>'),
 ('Make a second one and talk', '<p>Build two (or more), all with the same <code>CHANNEL</code>. Stand in different rooms. Hold TALK on one and speak.</p><p class="check"><strong>✅ Done when:</strong> Your voice comes out of the other one, a fraction of a second late, a little crunchy like a real radio. If it\'s too quiet, raise <code>* 64</code> in <code>play()</code>; if it distorts, lower <code>* 4</code> in <code>sendVoice()</code>.</p>')]

# ---------------------------------------------------------------- flip-communicator
BUILDS.append(dict(
id='flip-communicator', title='Flip-open communicator (classic style)', meta=M + '11',
lede='A handheld communicator you flip open to talk: the lid opens the channel with the signature chirp, you hold TALK and speak, and your voice comes out of every other communicator in range. Closing the lid ends the call. Get the states and chirps right in Wokwi, then add the real microphone and speaker.',
does=['Flip open: rising chirp, channel open, dim blue lights.', 'Hold TALK: your voice goes to every other communicator over ESP-NOW (no Wi-Fi or phone needed).', 'Someone else talks: green pulsing lights and their voice from the speaker.', 'Flip shut: falling chirp, channel closed.', 'Says hello to the home hub (if you build one) when opened.'],
howto_note='Time: an evening online, 2–3 weekends with parts and a case. Cost: £20–30 each (you need two).',
sim=dict(board='xiao', libs=['Adafruit NeoPixel'], code='voice-comm.ino',
 parts=[('talk', 'wokwi-pushbutton', {'color': 'red', 'label': 'TALK'}, 'TALK button'), ('lid', 'wokwi-slide-switch', {}, 'Slide switch (stands in for the lid\'s reed switch)'), ('ring', 'wokwi-led-ring', {'pixels': '3'}, '3 status LEDs'), ('bz', 'wokwi-buzzer', {}, 'Buzzer (the chirps online)')],
 wires=[('talk:1.l', 'xiao:D0', 'blue'), ('talk:2.l', 'xiao:GND', 'black'), ('lid:2', 'xiao:D1', 'orange'), ('lid:1', 'xiao:GND', 'black'), ('ring:DIN', 'xiao:D2', 'green'), ('ring:VCC', 'xiao:3V3', 'red'), ('ring:GND', 'xiao:GND', 'black'), ('bz:1', 'xiao:D3', 'purple'), ('bz:2', 'xiao:GND', 'black')],
 names={'lid': 'Slide switch (online only)', 'bz': 'Buzzer (online only)'},
 see='The XIAO, a TALK button, a slide switch (the lid), three LEDs and a buzzer.',
 tests=[('Open and close the lid', '<p>Press ▶. Slide the switch one way, then the other.</p><p class="check"><strong>✅ Done when:</strong> One way: "State: closed", LEDs off. The other: a rising chirp, "State: open (listening for calls)" and dim blue LEDs. Back again: a falling chirp and closed.</p>'),
  ('Talk', '<p>With the lid open, hold TALK for a few seconds, then let go.</p><p class="check"><strong>✅ Done when:</strong> A chirp, "State: TALKING", bright blue LEDs and "...sending voice packets" every second. Let go: a falling chirp and back to open. Press TALK with the lid shut: nothing happens.</p>')]),
why=[('One program, two props', '#define STYLE_FLIP 1', 'The flip communicator and the tap badge share everything except how you start talking. One line picks which. Keeping one program means a fix in one is a fix in both.'),
 ('The lid is a magnet and a reed switch', 'return digitalRead(LID_PIN) == HIGH;', 'A reed switch is two thin metal strips in a glass tube that touch when a magnet is near. With the magnet in the lid, a shut lid closes the switch and pulls the pin LOW. Opening it lets the pull-up resistor take the pin HIGH. No mechanical switch to wear out or line up.'),
 ('A state machine', 'enum State { CLOSED, OPEN, TALKING, LISTENING };', 'The communicator is always in exactly one state, and each state decides what the lights and speaker do. Changes only happen in one place (<code>go()</code>), which also prints them, so you can always see what it thinks it\'s doing.'),
 ESPNOW_WHY] + AUDIO_WHY[:2],
predict='what happens if two people hold TALK at the same time? (Both send, neither listens: each only hears silence. Real radios have the same problem; that\'s why people say "over".)',
parts=COMM_PARTS + [('🧲 Reed switch + small magnet', 'Detects the lid being open.', 'Hidden, silent and never wears out.', '1', '£1'), ('🔘 TALK button (a 12 mm tactile or a nice metal one)', '', '', '1', '£1'), ('📦 A printed flip case with a hinge (your own design)', '', '', '1', 'filament')],
upload_check='Set <code>ONLINE_PROTOTYPE</code> to 0, board <strong>XIAO_ESP32S3</strong>, upload to both communicators.',
wire_note='<p class="hint">💡 The real lid: the reed switch goes in place of the slide switch (between D1 and GND), in the body under where the magnet sits when the lid is shut.</p>',
real=COMM_REAL,
build=[('Build the case', '<ol><li>Design a two-part case with a hinge in Fusion. The lid holds the magnet (and a grille for the speaker in classic style); the body holds the board, battery, button and LEDs.</li><li>Glue the reed switch in the body just under where the magnet lands. Test it opens and closes the channel before gluing.</li><li>Put the microphone (the Sense board\'s end) behind a small hole facing your mouth.</li></ol><p class="check"><strong>✅ Done when:</strong> Flip it open one-handed: chirp. Speak, flip shut: chirp, and your friend heard you.</p>')],
safety=LIPO[:2],
more=['Build the <strong>home hub</strong> to see who\'s online and send announcements.', 'Add <strong>channels</strong>: a dial that changes <code>CHANNEL</code> so groups can talk privately.', 'Add a <strong>vibration motor</strong> for silent calls.', 'Make the lid flip open with a spring when you press a catch.'],
challenges=['Add a "roger beep": a short tone at the end of every message.', 'Show who is talking: put the sender\'s ID on a tiny OLED inside the lid.'],
))

# ---------------------------------------------------------------- tap-badge
BUILDS.append(dict(
id='tap-badge', title='Tap badge communicator (modern style)', meta=M + '11',
lede='A chest badge you tap to talk: tap, chirp, speak, tap again, and your voice comes out of all the other badges. The badge itself is the touch sensor (the ESP32-S3 can feel a finger through metal or copper tape). It uses the same program as the flip communicator, with one line changed.',
does=['Tap the badge: chirp, and it sends your voice until you tap again.', 'Other badges play your voice with a green glow.', 'Works anywhere: no Wi-Fi, no phone.', 'Says hello to the home hub when it starts.'],
howto_note='Time: an evening online, 2 weekends with parts. Cost: £20–30 each (you need two).',
sim=dict(board='xiao', libs=['Adafruit NeoPixel'], code='voice-comm.ino',
 parts=[('tap', 'wokwi-pushbutton', {'color': 'yellow', 'label': 'TAP'}, 'TAP button (stands in for the touch badge)'), ('ring', 'wokwi-led-ring', {'pixels': '3'}, '3 status LEDs'), ('bz', 'wokwi-buzzer', {}, 'Buzzer (the chirps online)')],
 wires=[('tap:1.l', 'xiao:D0', 'blue'), ('tap:2.l', 'xiao:GND', 'black'), ('ring:DIN', 'xiao:D2', 'green'), ('ring:VCC', 'xiao:3V3', 'red'), ('ring:GND', 'xiao:GND', 'black'), ('bz:1', 'xiao:D3', 'purple'), ('bz:2', 'xiao:GND', 'black')],
 names={'tap': 'TAP button (online only)', 'bz': 'Buzzer (online only)'},
 see='The XIAO, a TAP button, three LEDs and a buzzer.',
 tests=[('Switch to badge style', '<p>Before you press ▶, change line 7 to <code>#define STYLE_FLIP 0</code>. Then press ▶.</p><p class="check"><strong>✅ Done when:</strong> "State: open (listening for calls)" straight away and dim blue LEDs: a badge is always ready.</p>'),
  ('Tap to talk, tap to stop', '<p>Click TAP once (don\'t hold it). Wait, then click it again.</p><p class="check"><strong>✅ Done when:</strong> First tap: chirp, "TALKING", bright blue, voice packets being sent. Second tap: falling chirp and back to open.</p>')]),
why=[('Tap to toggle', 'if (t && !talkWas) talking = !talking;', 'We only act at the moment the finger arrives (now touched, not touched last time). Each tap flips <code>talking</code>. Holding a finger there does nothing more.'),
 ('Touch sensing', 'return touchRead(TALK_PIN) > 60000;', 'The ESP32-S3 measures how much electric charge a pin can hold. Your body adds a lot, so touching a metal badge wired to the pin makes the reading jump. Print <code>touchRead(D0)</code> in a loop and pick a number halfway between touched and not touched for your badge.'),
 ESPNOW_WHY] + AUDIO_WHY,
predict='why does the badge state start as OPEN but the flip one starts CLOSED? (<code>lidOpen()</code> always returns true for a badge.)',
parts=COMM_PARTS + [('✨ The badge: a printed emblem covered in copper tape, or a metal badge', 'The touch sensor itself.', 'No button to find: tap anywhere on it.', '1', '£2'), ('🧲 Strong magnets or a pin clasp to fix it to clothes', '', 'Magnets through the fabric avoid holes.', '1', '£2')],
upload_check='Set <code>ONLINE_PROTOTYPE</code> to 0 and <code>STYLE_FLIP</code> to 0, upload to both badges.',
wire_note='<p class="hint">💡 Real touch: solder a thin wire from <strong>D0</strong> to the copper tape or metal badge. No button and no GND wire: the badge itself is the sensor.</p>',
real=[('Calibrate the touch', '<p>Temporarily add <code>Serial.println(touchRead(D0));</code> to <code>loop()</code>. Note the number with and without a finger on the badge, and set the threshold halfway.</p><p class="check"><strong>✅ Done when:</strong> One tap starts talking, one tap stops, and brushing past it with your sleeve doesn\'t.</p>')] + COMM_REAL,
build=[('Make the badge', '<ol><li>Print your own emblem (not an official logo) and cover the front in copper tape, or paint it with conductive paint, then a coat of clear varnish.</li><li>The board, amp and battery go in a thin printed case behind it, the speaker facing out through a grille at the bottom edge.</li><li>Fix it to clothing with strong magnets through the fabric.</li></ol><p class="check"><strong>✅ Done when:</strong> Tap, speak, tap: your friend across the house hears you.</p>')],
safety=LIPO[:2] + WEARABLE[:1],
more=['Build the <strong>home hub</strong> to broadcast announcements to every badge.', 'Make a <strong>team version</strong> with talk groups (the team communicator page).', 'Add a <strong>double-tap</strong> to call the hub for help.'],
challenges=['Make a long press (1 second) send a "help" ping to the hub instead of talking.', 'Dim the LEDs automatically in a dark room.'],
))

# ---------------------------------------------------------------- comm-hub
BUILDS.append(dict(
id='comm-hub', title='Communicator home hub', meta=M + '11',
lede='A base station for your communicators and badges. It shows who has come online on a small screen, forwards every call for help to Home Assistant (so your phone gets a notification), and lets Home Assistant or you send a spoken-style announcement out to every badge. Voice still goes straight from badge to badge; the hub keeps track of the network.',
does=['Logs who comes online and who needs help, on an OLED.', 'Forwards each event to a Home Assistant webhook.', 'Sends announcements to every badge (from a web address or typed in).', 'Works alongside your Wi-Fi on the same radio.'],
howto_note='Time: an evening online, an evening to set up for real. Cost: £10–15.',
sim=dict(board='xiao', libs=['Adafruit SSD1306', 'Adafruit GFX Library'], code='comm-hub.ino',
 parts=[('oled', 'board-ssd1306', {}, 'OLED screen'), ('ping', 'wokwi-pushbutton', {'color': 'green', 'label': 'PING'}, 'PING button (pretend badge)'), ('led', 'wokwi-led', {'color': 'yellow'}, 'Alert LED'), ('r1', 'wokwi-resistor', {'value': '220'}, '220 Ω resistor')],
 wires=[('oled:VCC', 'xiao:3V3', 'red'), ('oled:GND', 'xiao:GND', 'black'), ('oled:SDA', 'xiao:D4', 'blue'), ('oled:SCL', 'xiao:D5', 'yellow'), ('ping:1.l', 'xiao:D0', 'green'), ('ping:2.l', 'xiao:GND', 'black'), ('xiao:D1', 'r1:1', 'orange'), ('r1:2', 'led:A', 'orange'), ('led:C', 'xiao:GND', 'black')],
 names={'ping': 'PING button (online only)'},
 see='The XIAO, an OLED, a PING button and an LED.',
 tests=[('A badge checks in', '<p>Press ▶. Click PING a few times.</p><p class="check"><strong>✅ Done when:</strong> "COMM HUB" with the newest event at the top: "Badge 7 says hi" (short LED blink) or "Badge 7 NEEDS HELP" (long blink). Only the last three show.</p>'),
  ('Send an announcement', '<p>Click in the Serial Monitor\'s input box, type <code>Dinner is ready</code> and press Enter.</p><p class="check"><strong>✅ Done when:</strong> "&gt; Dinner is ready" appears on the screen: it has been broadcast to every badge.</p>')]),
why=[('Wi-Fi and ESP-NOW together', 'Serial.printf("... on Wi-Fi channel %d", WiFi.channel());', 'The ESP32 has one radio. Once it joins your router it must stay on the router\'s channel, so ESP-NOW packets also go out on that channel. Every badge must use the same <code>CHANNEL</code> number, or they\'ll never hear the hub.'),
 ('Tiny messages with a magic byte', 'struct __attribute__((packed)) Ping { uint8_t magic; uint8_t sender; uint8_t kind; };', 'Each kind of message starts with its own "magic" number (C0 voice, C1 ping, C2 announcement), so every device can tell instantly what it has received and ignore the rest. <code>packed</code> stops the compiler adding padding, so both ends agree on every byte.'),
 ('Don\'t do slow work in the radio\'s callback', 'memcpy((void *)&lastPing, data, sizeof(Ping)); newPing = true;', 'The receive function runs inside the radio\'s own task and must return quickly. It just copies the message and raises a flag; the slow parts (screen, web request) happen in <code>loop()</code>.'),
 ('A webhook', 'http.POST("{\\"badge\\":7,\\"kind\\":\\"help\\"}");', 'A Home Assistant webhook is a secret web address that triggers an automation when something posts to it. No password needed, which is why the ID should be long and random.')],
predict='what would happen if a badge used CHANNEL 1 and your router uses channel 6? (The hub never hears it.)',
parts=[('🧠 XIAO ESP32-S3 or ESP32-C6', '', '', '1', 'you have one'), ('🖥️ 0.96" SSD1306 OLED (I²C)', '', '', '1', '£3'), ('💡 LED + 220 Ω', '', '', '1', '20p'), ('🔌 USB power supply', 'It stays plugged in.', '', '1', '£5')],
upload_check='Fill in your Wi-Fi and webhook address, set <code>ONLINE_PROTOTYPE</code> to 0, upload. Note the channel it prints and set every badge\'s <code>CHANNEL</code> to it.',
wire_note='<p class="hint">💡 The PING button is only for testing; you can leave it fitted.</p>',
real=[('Make the Home Assistant automation', '<p>In Home Assistant: <strong>Settings → Automations → Create → Add trigger → Webhook</strong>. Copy its ID into <code>HA_WEBHOOK</code>. Add a condition "template: <code>{{ trigger.json.kind == \'help\' }}</code>" and an action that sends a notification to your phone.</p><p class="check"><strong>✅ Done when:</strong> A badge sends help: your phone buzzes within a second.</p>'),
 ('Announce from Home Assistant', '<p>Add a <strong>RESTful command</strong> to <code>configuration.yaml</code> that calls <code>http://HUB-IP/announce?text={{ text }}</code>, then use it in any automation (doorbell, dinner time, washing done).</p><p class="check"><strong>✅ Done when:</strong> The doorbell rings and every badge chirps twice and shows "Someone at the door".</p>')],
build=[('Give it a home', '<p>A small stand-up case with the OLED at the front, near the middle of the house for the best range. Leave the USB socket reachable.</p><p class="check"><strong>✅ Done when:</strong> Badges in every room check in when opened.</p>')],
safety=['USB-powered; nothing touches mains.', 'Keep the webhook ID secret: anyone who knows it can trigger the automation.'],
more=['Keep a <strong>"who\'s online"</strong> list by having badges ping every minute.', 'Relay voice between floors when badges are out of range of each other.', 'Speak announcements with text-to-speech on a smart speaker at the same time.'],
challenges=['Show how long ago each badge was last heard from.', 'Add a button on the hub that sends "Everyone to the kitchen".'],
))

# ---------------------------------------------------------------- optic-visor
BUILDS.append(dict(
id='optic-visor', title='Ruby-lens "optic blast" visor', meta=M + '8',
lede='A wraparound visor with a ruby lens. Hold a hidden button and it charges with a rising hum and a building glow; let go and it fires a shimmering full-power blast while a shutter snaps open. A knob sets the power. Get the timing feeling right in Wokwi, then build it with a bright LED bar and real sound.',
does=['Faint red idle glow behind the lens.', 'Hold FIRE to charge (up to 1.5 s): glow and pitch rise.', 'Release: a blast whose length depends on the charge, with a shimmer and a shutter that opens.', 'Too short a charge fizzles.', 'Power knob from 30 % to 100 %.'],
howto_note='Time: an evening online, 2–3 weekends with parts. Cost: £25–40.',
sim=dict(board='xiao', libs=['ESP32Servo'], code='optic-visor.ino',
 parts=[('fire', 'wokwi-pushbutton', {'color': 'red', 'label': 'FIRE'}, 'FIRE button'), ('beam', 'wokwi-led', {'color': 'red'}, 'Red LED (stands in for the LED bar)'), ('r1', 'wokwi-resistor', {'value': '220'}, '220 Ω resistor'), ('knob', 'wokwi-potentiometer', {}, 'Power knob'), ('shutter', 'wokwi-servo', {}, 'Shutter servo'), ('bz', 'wokwi-buzzer', {}, 'Buzzer (stands in for the DFPlayer)')],
 wires=[('fire:1.l', 'xiao:D0', 'blue'), ('fire:2.l', 'xiao:GND', 'black'), ('xiao:D1', 'r1:1', 'red'), ('r1:2', 'beam:A', 'red'), ('beam:C', 'xiao:GND', 'black'), ('knob:SIG', 'xiao:D2', 'orange'), ('knob:VCC', 'xiao:3V3', 'red'), ('knob:GND', 'xiao:GND', 'black'), ('shutter:PWM', 'xiao:D3', 'orange'), ('shutter:V+', 'xiao:5V', 'red'), ('shutter:GND', 'xiao:GND', 'black'), ('bz:1', 'xiao:D6', 'purple'), ('bz:2', 'xiao:GND', 'black')],
 names={'bz': 'Buzzer (online only)'},
 see='The XIAO, a FIRE button, a red LED, a knob, a servo and a buzzer.',
 tests=[('Charge and fire', '<p>Press ▶. Hold FIRE for 2 seconds, then let go.</p><p class="check"><strong>✅ Done when:</strong> "Charging...", the LED brightens and the pitch rises. On release: "BLAST at ..%", the servo swings open, the LED shimmers at full brightness with a falling tone for about a second, fades, and the servo closes.</p>'),
  ('Fizzle and power', '<p>Tap FIRE very briefly. Then turn the knob down and fire again.</p><p class="check"><strong>✅ Done when:</strong> The quick tap: "Fizzle (charge longer)". With the knob low, the blast is dimmer and the percentage lower.</p>')]),
why=[('Charge decides the blast', 'unsigned long blast = 300 + 900 * charge;', 'The charge (0 to 1) is how long you held the button, up to 1.5 s. A full charge gives a 1.2 s blast; a half charge 0.75 s. Linking cause and effect like this makes a prop feel real.'),
 ('A shimmer, not a flat light', 'ledcWrite(BEAM, 1023 * power * (0.85 + 0.15 * (random(100) / 100.0)));', 'Each 8 ms the brightness jumps randomly between 85 % and 100 %. Your eye sees energy, not a torch.'),
 ('PWM above camera speed', 'ledcAttach(BEAM, 20000, 10);', 'At 20,000 flashes a second, phone cameras don\'t pick up the stripes they show with slow PWM. 10 bits gives 1,024 brightness steps, so the slow fade-in looks smooth.'),
 DF_HOW],
predict='what would make the charge take 3 seconds instead of 1.5? (Change both <code>1500.0</code>s to <code>3000.0</code>.)',
parts=[('🧠 XIAO ESP32-S3 or C6', '', '', '1', 'you have one'),
 ('🔴 Bright red LED bar: a 10–15 cm strip of red 5050 LEDs (12 V) or a row of 1 W red LEDs', 'The beam. Behind the lens it lights the whole visor.', '', '1', '£4–8'),
 ('⚡ Logic-level N-MOSFET (AO3400 or IRLZ44N) + 1 kΩ + 100 kΩ', 'The board\'s pin can\'t power the LED bar; the MOSFET switches the bar\'s current.', '', '1', '£1'),
 ('🎚️ 10 kΩ knob, hidden button (on a glove or in your hand)', '', '', '1', '£1'), ('🦾 SG90 or MG90S servo for the shutter', '', '', '1', '£3'), DF_PART,
 ('🔋 2S LiPo (7.4 V) or 12 V pack for the bar + 5 V UBEC for the board', '', '', '1', '£12'),
 ('🕶️ Red acrylic or ruby-tinted PETG lens, a wraparound visor frame (your own design)', '', '', '1', '£8')],
upload_check='Set <code>ONLINE_PROTOTYPE</code> to 0, upload.',
wire_note='<p class="hint">💡 The LED bar doesn\'t go on the pin directly: D1 → 1 kΩ → MOSFET gate (100 kΩ gate to GND). Bar + to the battery +, bar − to the MOSFET drain, source to GND. DFPlayer on <strong>D7</strong> (its TX) and <strong>D8</strong> (its RX through 1 kΩ).</p>',
real=[df_step([(1, 'charging hum (2 s)'), (2, 'blast')])],
build=[('Build the visor', '<ol><li>Design the frame in Fusion round a scan or measurements of your head; leave a channel behind the lens for the LED bar and a diffuser (frosted acrylic or baking paper).</li><li>The shutter is a thin printed slat on the servo horn that sits over the lens and swings up.</li><li>Board, MOSFET and DFPlayer in a pouch at the back of your head; battery in a pocket; button on a wire down your sleeve.</li></ol><p class="check"><strong>✅ Done when:</strong> From the front: a dark ruby lens with a faint glow, then a blinding red blast you can see in daylight.</p>')],
safety=['The LED bar can get bright enough to dazzle: never fire it in someone\'s face from close up, and keep the lens between your eyes and the LEDs (they face outward).', 'Leave yourself enough vision to walk safely; take it off on stairs.'] + LIPO[:1],
more=['Add a <strong>head-tilt trigger</strong> with an MPU6050.', 'Sync a friend\'s visor to blast at the same time over ESP-NOW.', 'Add a scanning mode: a slow red sweep across the bar (use a NeoPixel strip).'],
challenges=['Make it overheat if fired three times in 10 seconds.', 'Add a "charge ready" pulse when fully charged so you know when to release.'],
))

# ---------------------------------------------------------------- robot-skull
BUILDS.append(dict(
id='robot-skull', title='Animatronic robot skull with roving eyes', meta=M + '12',
lede='A metal-look robot skull whose glowing red eyes rove round the room on their own, then lock on to whoever walks in, follow them, and every so often the jaw chatters as it says something. Three servos (eyes left-right, eyes up-down, jaw), a radar and an MP3 player. Everything you\'ve learnt so far, in one build.',
does=['Eyes rove randomly when nobody is there, dim red.', 'Locks on and follows the nearest person, eyes bright.', 'Talks every 20 seconds while someone is there (or on a button), jaw chattering in time.', 'Smooth, lifelike eye movement.'],
howto_note='Time: an evening online, 3–4 weekends for the skull. Cost: £35–60.',
sim=dict(board='xiao', libs=['ESP32Servo'], code='robot-skull.ino',
 parts=[('ex', 'wokwi-servo', {}, 'Eyes left-right servo'), ('ey', 'wokwi-servo', {}, 'Eyes up-down servo'), ('jaw', 'wokwi-servo', {}, 'Jaw servo'), ('eyes', 'wokwi-led', {'color': 'red'}, 'Red eye LED'), ('r1', 'wokwi-resistor', {'value': '220'}, '220 Ω resistor'), ('talk', 'wokwi-pushbutton', {'color': 'black', 'label': 'TALK'}, 'TALK button'), ('kx', 'wokwi-potentiometer', {}, 'Knob: where you stand, left to right'), ('ky', 'wokwi-potentiometer', {}, 'Knob: how tall you are')],
 wires=[('ex:PWM', 'xiao:D0', 'orange'), ('ex:V+', 'xiao:5V', 'red'), ('ex:GND', 'xiao:GND', 'black'), ('ey:PWM', 'xiao:D1', 'orange'), ('ey:V+', 'xiao:5V', 'red'), ('ey:GND', 'xiao:GND', 'black'), ('jaw:PWM', 'xiao:D2', 'orange'), ('jaw:V+', 'xiao:5V', 'red'), ('jaw:GND', 'xiao:GND', 'black'), ('xiao:D3', 'r1:1', 'red'), ('r1:2', 'eyes:A', 'red'), ('eyes:C', 'xiao:GND', 'black'), ('talk:1.l', 'xiao:D6', 'blue'), ('talk:2.l', 'xiao:GND', 'black'), ('kx:SIG', 'xiao:D9', 'green'), ('kx:VCC', 'xiao:3V3', 'red'), ('kx:GND', 'xiao:GND', 'black'), ('ky:SIG', 'xiao:D10', 'blue'), ('ky:VCC', 'xiao:3V3', 'red'), ('ky:GND', 'xiao:GND', 'black')],
 names={'kx': 'Knob X (online only)', 'ky': 'Knob Y (online only)'},
 see='The XIAO, three servos, a red LED, a TALK button and two knobs.',
 tests=[('Nobody home', '<p>Press ▶. Turn the X knob fully to one end.</p><p class="check"><strong>✅ Done when:</strong> The LED is dim and the two eye servos jump to a new random spot every 1–2 seconds, gliding there quickly.</p>'),
  ('Someone walks in', '<p>Turn the X knob to the middle, then slowly left and right. Move the Y knob too.</p><p class="check"><strong>✅ Done when:</strong> The LED goes bright and the eye servos follow the knobs. Within 20 s (or when you click TALK) "Skull says: ..." and the jaw servo chatters for about 2 seconds.</p>')]),
why=[('Easing towards a target', 'cx += (wantX - cx) * 0.25;', 'Every 20 ms the eyes move a quarter of the way to where they want to be. Fast at first, then settling: real eyes dart and settle like this. Jumping straight there looks robotic in the wrong way.'),
 ('Roving needs randomness in time too', 'nextRove = millis() + random(700, 2500);', 'Random places at a steady beat still look mechanical. Random gaps between glances make it look like it\'s thinking.'),
 ('Fake lip sync', 'jaw.write(90 + random(0, 35)); delay(random(80, 160));', 'Speech opens and closes the mouth 6–12 times a second by different amounts. Random openings at that speed read as talking. (For true sync, measure the loudness of the audio and open the jaw by that much.)'),
 ('From radar to an eye angle', 'lastX = constrain(atan2(tx, ty) / 0.8, -1, 1);', 'The radar gives each person\'s x (sideways) and y (distance) in millimetres. <code>atan2</code> turns that into an angle; dividing by 0.8 radians (about 45°) scales it to the eyes\' −1 to 1 range.'),
 DF_HOW],
predict='how would you make the eyes slower and more sinister? (Lower 0.25 to 0.08.)',
parts=[('🧠 XIAO ESP32-S3 or C6', '', '', '1', 'you have one'), ('🦾 3 × MG90S metal-gear micro servos', '', 'Metal gears survive being knocked.', '3', '£10'),
 ('📡 HLK-LD2450 radar', 'Tracks up to three people\'s positions.', '', '1', '£10–15'), ('🔴 2 red 5 mm LEDs + 100 Ω', '', '', '2', '50p'), DF_PART,
 ('🔌 5 V 3 A supply (or a UBEC from a battery)', '', '', '1', '£8'), ('💀 Printed skull, eye mechanism and jaw hinge (your own design or a free model)', '', '', '1', 'filament + metallic paint')],
upload_check='Set <code>ONLINE_PROTOTYPE</code> to 0, upload.',
wire_note='<p class="hint">💡 The knobs come out; the radar takes their pins: LD2450 <strong>5V</strong>, <strong>GND</strong>, its <strong>TX → D9</strong>, its <strong>RX → D10</strong>. DFPlayer on <strong>D7</strong>/<strong>D8</strong>.</p>',
real=[SERVO_POWER, df_step([(1, '"I see you."'), (2, '"Come closer, human."'), (3, '"Scanning... threat level: adorable."')])],
build=[('Build the skull', '<ol><li>Both eyes on one frame: a left-right servo turns a bar linking both eyeballs, and an up-down servo tilts the frame (search "3D printed eye mechanism" for designs to learn from).</li><li>The jaw on a hinge pin each side, pulled by the jaw servo with a short pushrod.</li><li>LEDs inside translucent red eyeballs.</li><li>Radar in the base, facing the room, nothing metal in front of it.</li></ol><p class="check"><strong>✅ Done when:</strong> Walk across the room: the eyes lock on and follow you, and it greets you.</p>')],
safety=['Keep fingers out of the jaw when it\'s powered: even small servos pinch.', 'USB or low-voltage supply only.'],
more=['Add a <strong>neck</strong> servo so the head turns as well.', 'Give it a real voice with the <strong>local AI assistant</strong>.', 'Make it recognise faces with the <strong>vision</strong> build.'],
challenges=['Make the jaw follow the real loudness of the sound (measure the DFPlayer\'s speaker output with an analog pin).', 'Blink: dim the eyes for 100 ms at random moments.'],
))

# ---------------------------------------------------------------- flight-goggles
BUILDS.append(dict(
id='flight-goggles', title='Winged flight goggles with a mode-switching HUD', meta=M + '28',
lede='Red-lens flight goggles with a tiny head-up display. One button cycles four modes: an artificial horizon that tilts with your head, a heading tape, a G-meter and a stopwatch. A motion sensor does it all; prototype every screen in Wokwi, then fit it in goggles with the HUD optics from Step 28.',
does=['Artificial horizon with pitch and roll numbers.', 'A scrolling compass-style heading tape.', 'G-meter with peak hold.', 'Stopwatch.', 'Mode button (or swap for a head nod).'],
howto_note='Time: an evening online, 2–3 weekends with parts. Cost: £15–30 plus goggles.',
sim=dict(board='xiao', libs=['Adafruit MPU6050', 'Adafruit SSD1306', 'Adafruit GFX Library'], code='flight-goggles.ino',
 parts=[('imu', 'wokwi-mpu6050', {}, 'MPU6050 motion sensor'), ('oled', 'board-ssd1306', {}, 'OLED (the HUD)'), ('mode', 'wokwi-pushbutton', {'color': 'red', 'label': 'MODE'}, 'MODE button')],
 wires=[('imu:VCC', 'xiao:3V3', 'red'), ('imu:GND', 'xiao:GND', 'black'), ('imu:SDA', 'xiao:D4', 'blue'), ('imu:SCL', 'xiao:D5', 'yellow'), ('oled:VCC', 'xiao:3V3', 'red'), ('oled:GND', 'xiao:GND', 'black'), ('oled:SDA', 'xiao:D4', 'blue'), ('oled:SCL', 'xiao:D5', 'yellow'), ('mode:1.l', 'xiao:D0', 'green'), ('mode:2.l', 'xiao:GND', 'black')],
 see='The XIAO, an MPU6050, an OLED and a MODE button.',
 tests=[('The horizon', '<p>Press ▶. Click the MPU6050 and drag <strong>acceleration Y</strong> to about 0.5 g, then <strong>acceleration X</strong>.</p><p class="check"><strong>✅ Done when:</strong> "HORIZON": a line across the screen that tilts as you change Y (roll) and moves up or down with X (pitch), with the numbers at the top.</p>'),
  ('The other modes', '<p>Click MODE three times, pausing on each. On HEADING, set <strong>rotation Z</strong> to 30 °/s. On G-METER, push an acceleration slider up.</p><p class="check"><strong>✅ Done when:</strong> HEADING: the letters scroll and the number counts round. G-METER: the reading and peak go up. TIMER: counts from 00:00.</p>')]),
why=[('Two sensors, one answer', 'pitch = 0.98 * (pitch + g.gyro.y * 57.3 * dt) + 0.02 * accPitch;', 'A <strong>complementary filter</strong>. The gyro measures how fast you turn: add that up and you get a smooth angle that slowly drifts. The accelerometer knows which way is down, but every bump shakes it. Trusting the gyro 98 % and the accelerometer 2 % gives the best of both.'),
 ('Angles from gravity', 'atan2(a.acceleration.y, a.acceleration.z) * 57.3', 'At rest the only acceleration is gravity. How it splits between the sensor\'s axes tells you the tilt; <code>atan2</code> turns the two numbers into an angle, and 57.3 turns radians into degrees.'),
 ('A tape that scrolls', 'oled.setCursor(cx + i * 16 - (int)(fmod(heading, 22.5) / 22.5 * 16) - 3, 28);', 'Each letter or dot is 22.5° apart and 16 pixels apart. The fraction of the way to the next mark slides everything left smoothly, instead of jumping a whole mark at a time.'),
 ('Why heading drifts', 'heading = fmod(heading - g.gyro.z * 57.3 * dt + 360, 360);', 'Gravity can\'t tell you which way you face, so heading only comes from the gyro and slowly wanders. A magnetometer (or a BNO085, which mixes all three) fixes it.')],
predict='why does the horizon move the opposite way to your head? (It shows where the real horizon is, which stays still while you tilt.)',
parts=[('🧠 XIAO ESP32-S3', '', '', '1', 'you have one'), ('🧭 MPU6050 (or BNO085 for a true heading)', '', '', '1', '£2–20'),
 ('🖥️ Your HUD: 0.96" OLED + optics from Step 28 (or a 0.49" micro OLED)', '', '', '1', 'you have them'), ('🔘 Button, 250 mAh LiPo', '', '', '1', '£5'),
 ('🥽 Steampunk/flight goggles with red lenses (or your own printed frame)', '', '', '1', '£10–15')],
upload_check='Upload and tilt the board on your desk.',
wire_note='<p class="hint">💡 Mount the MPU6050 flat, with its X arrow pointing forwards and Y to your left, or swap the axes in the code.</p>',
build=[('Build the goggles', '<ol><li>The OLED and its optics go above one lens (Step 28): you glance up to read it.</li><li>The motion sensor goes on the goggle frame, not the strap, so it moves with your head.</li><li>Board and battery in a pouch on the strap at the back. Printed "wings" on the sides hold the button.</li></ol><p class="check"><strong>✅ Done when:</strong> Tilt your head: the horizon stays level with the real one.</p>')],
safety=['Never wear a HUD while driving or cycling.'] + LIPO[:1],
more=['Show the <strong>scout drone\'s</strong> camera as a fifth mode.', 'Add a <strong>people radar</strong> mode with an LD2450 (the radar screen build).', 'Switch modes with a <strong>head nod</strong> instead of a button.', 'Add GPS for real speed and altitude.'],
challenges=['Add an "artificial horizon ladder": lines every 10° of pitch.', 'Make the G-meter beep above 2 G.'],
))
