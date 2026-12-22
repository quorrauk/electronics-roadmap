from lib import *
S = Steps(); st = S.step

SIM_WHY = [
("Why fake the radio and the voice?", "void radioSend(const char *what, uint8_t to) { ... }\nvoid fakeIncoming(String cmd) { ... }",
 "Wokwi can only run one board at a time, and it can't simulate the microphone, speaker or ESP-NOW radio. So the online version keeps the real badge's <em>logic</em> (states, buttons, the ring, status colours, SOS) and swaps the radio for two stand-ins. <code>radioSend()</code> just prints what would be sent, and typing in the Serial Monitor plays the part of your teammates. When the logic works here, the real badge only adds the radio and the sound."),
("The three states", "enum State { IDLE, TALKING, LISTENING };",
 "At any moment the badge is doing exactly one thing: waiting, talking or listening. This is a <strong>state machine</strong>. Every button press and every incoming packet asks 'what state am I in?' first. That one rule prevents a whole class of bugs, like playing a teammate's voice through your speaker while your own microphone is live."),
("Badges, colours and who you talk to", "const Colour BADGE_COLOUR[MAX_BADGES + 1] = { {255,255,255}, {255,0,0}, ... };\nuint8_t target = 0;   // 0 = everyone",
 "Each badge has a number from 1 to 4 and a colour. Number 0 means <em>everyone</em>, shown in white. <code>target</code> is who your next words go to. Select moves it on: everyone, then each badge you've heard from recently, then everyone again. Badges you haven't heard from for 15 seconds are skipped, so you can't call someone who's out of range."),
("Long press for status", "if (!statusActed && now - statusDown >= HOLD_MS) { statusActed = true; nextStatus(); }",
 "Same long-press idea as the Status Band: the status only changes once the button has been held for 0.6 s, so brushing past something can't change it. <code>statusActed</code> makes sure one long hold changes it once, not once every loop."),
("The ring shows everyone at once", "for (int n = 1; n <= MAX_BADGES; n++) segment(n, STATUS_COLOUR[...], 0.25);",
 "Twelve LEDs, four badges: three LEDs each. At rest, each badge's three LEDs show that person's status (green, yellow, red, or dark if you haven't heard from them). Glance down and you know who's around and who wants to be left alone."),
("SOS needs two buttons and three seconds", "if (talkDown && selectDown) { ... if (now - bothDown > SOS_MS) sosSending = true; }",
 "An SOS must never go off by accident, and it must be easy to do in a panic. Two buttons held together for 3 seconds does both. It keeps repeating every second until someone answers, so one lost radio packet can't lose an emergency."),
("Answering an SOS", "if (sosFrom) { ... if (talkDown && !selectDown) { radioSend(\"ACK\", sosFrom); sosFrom = 0; } }",
 "While a teammate's SOS is active, everything else waits: the badge flashes and beeps until you press the emblem. That sends an ACK back, so the person in trouble knows someone's coming. The <code>while</code> loop waits for you to let go, so the same press doesn't start you talking."),
]

REAL_WHY = [
("Same skeleton, real parts", "", "Compare it with the online code: the buttons, states, ring, status colours and SOS are the same. What's new is the radio (ESP-NOW), the microphone and the speaker. That's why you prototyped online first: if something goes wrong now, it's almost certainly in the new parts."),
("ESP-NOW: no hub needed", "esp_now_init();",
 "ESP-NOW lets ESP32 boards send short messages straight to each other, with no router, no Wi-Fi network, no hub and no internet. That's why the badges work anywhere: at home, in a park or at an event, as long as they're within about 30–80 m of each other (more outdoors with the antenna fitted). It can't reach across town: for that, see \"What else you can do\"."),
("The voice packet", "struct Header { uint8_t magic, kind, from, to, seq; };\nstruct Voice { Header h; int8_t audio[SAMPLES]; };",
 "Each packet is a 5-byte header followed by 200 bytes of sound: 205 bytes, just under ESP-NOW's 250-byte limit. <strong>magic</strong> marks it as one of ours. <strong>kind</strong> says what it is (HELLO, VOICE, SOS or ACK). <strong>from</strong> is the sender's badge number, and <strong>to</strong> is 0 for everyone or one badge's number. <strong>seq</strong> counts up, so you could spot lost packets. <code>packed</code> stops the compiler adding hidden padding bytes, so every badge agrees on exactly where each field is."),
("Sound as numbers", "const int SAMPLE_RATE = 8000;\nconst int SAMPLES = 200;",
 "Sound is air pressure going up and down. The microphone measures it thousands of times a second; each measurement is a <strong>sample</strong>. Voice only needs frequencies up to about 3.4 kHz (that's what phone calls use), and Nyquist says you must sample at more than twice that, so 8,000 samples a second is enough (Signals and control 1 in the Degree path). 200 samples = 25 ms, so a badge sends 40 packets a second while you talk."),
("Microphone: from 16 bits to 8", "int32_t s = (raw[2*i] + raw[2*i+1]) / 2;\ndc += (s - dc) / 64;\ns = (s - dc) * MIC_GAIN;\np.audio[i] = constrain(s >> 8, -128, 127);",
 "Four jobs in four lines. <strong>1.</strong> The mic runs at 16 kHz, so averaging each pair halves it to 8 kHz (and the averaging gently filters out the highest frequencies, helping prevent aliasing). <strong>2–3.</strong> Microphones often add a small steady offset. <code>dc</code> slowly tracks it, and subtracting it leaves just the sound. This is the exponential filter from Signals and control 3, used as a high-pass. Then <code>MIC_GAIN</code> makes quiet voices louder. <strong>4.</strong> Each sample is 16 bits, but only 8 bits fit in the packet. Shifting right by 8 keeps the top 8 bits, and <code>constrain</code> clips anything too loud instead of letting it wrap round into a horrible crackle. Half the data, still clear speech."),
("The microphone sets the pace", "mic.readBytes((char *)raw, sizeof(raw));   // waits ~25 ms",
 "<code>readBytes</code> waits until 25 ms of sound has been recorded. So the loop naturally sends exactly one packet per 25 ms while you talk, with no timers needed. The microphone's own clock keeps the timing perfect."),
("Receiving in the background", "void onReceive(...) {\n  ...\n  xQueueSend(rxQueue, p, 0);\n}",
 "<code>onReceive</code> is a <strong>callback</strong>: the Wi-Fi system calls it, from its own task, the moment a packet arrives. Callbacks must be quick, so it only checks the packet and drops it in a <strong>queue</strong> (a FreeRTOS waiting line, from Embedded systems pro 3). <code>loop()</code> picks packets up from the queue when it's ready. The <code>0</code> means never wait: if the queue is full, the packet is dropped rather than freezing the radio."),
("The jitter buffer", "else if (state == IDLE && uxQueueMessagesWaiting(rxQueue) >= 3) startListening();",
 "Radio packets don't arrive perfectly every 25 ms; some come early, some late (that variation is called <strong>jitter</strong>). If the badge played each packet the instant it arrived, a late one would leave a gap and the voice would stutter. Waiting until 3 packets (75 ms) are queued gives a small cushion, so late packets have time to catch up. Phones and video calls do the same thing, just with bigger buffers."),
("Speaker: the amplifier and its mute pin", "void speakerOn(bool on) { digitalWrite(AMP_SD_PIN, on ? HIGH : LOW); }",
 "The MAX98357A amplifier turns the digital sound stream (I²S) into power for the speaker. Its SD pin switches it off completely. The badge keeps it off unless it's playing something, which stops hiss and pops when idle, saves battery, and, most importantly, keeps your speaker silent while you talk. A speaker next to a live microphone causes that howling feedback you hear at gigs."),
("Volume and the speaker", "out[i] = p.audio[i] * VOLUME;",
 "The 8-bit sample (−128 to 127) is scaled back up to 16 bits for the amplifier. VOLUME 256 would be full scale; 64 is a quarter, which is plenty for a badge near your ear and keeps the battery happy."),
("Finding teammates: HELLO", "struct Hello { Header h; uint8_t team[4], status; };\nesp_now_send(BROADCAST, (uint8_t *)&p, sizeof(p));",
 "Every 4 seconds each badge broadcasts a small HELLO: its number, its status colour and a 4-byte <strong>team tag</strong>. A badge that hears a HELLO with the same tag adds the sender as a teammate. HELLO is the only message that goes out unencrypted, and it carries no voice and no PIN."),
("The PIN becomes keys", "mbedtls_sha256((const uint8_t *)a.c_str(), a.length(), out, 0);\nmemcpy(teamTag, out, 4);",
 "SHA-256 is a <strong>hash</strong>: it turns any text into 32 bytes that look random, and the same text always gives the same bytes. Each badge hashes the PIN twice, with different labels, to get the team tag and the encryption keys. Every badge with the same PIN gets the same keys, and the PIN itself never goes over the air."),
("Encrypted teammates", "peer.encrypt = true;\nmemcpy(peer.lmk, lmk, 16);",
 "ESP-NOW can encrypt messages to a named badge (a <strong>peer</strong>) with a 16-byte key. Voice, SOS and ACK all go peer to peer, encrypted, so a badge without the PIN hears nothing. <code>fromMate()</code> also throws away any message that doesn't come from a paired badge's address."),
("Calling one badge", "void sendTo(uint8_t to, const void *data, size_t len) { ... if (to == 0 || to == n) esp_now_send(mates[n].mac, ...); }",
 "To talk to everyone, the badge sends each packet to every teammate in turn. To call one badge, it sends only to that badge's address, so nobody else even receives it. With 4 badges that's up to 120 packets a second, well within what ESP-NOW handles."),
("Channels", "esp_wifi_set_channel(RADIO_CHANNEL, WIFI_SECOND_CHAN_NONE);",
 "ESP-NOW talks on one Wi-Fi channel, so every badge must be on the same one or they'll never hear each other. If a venue's Wi-Fi is crowded, try 6 or 11 on all badges."),
("Pairing is remembered", 'prefs.putString("pin", pin);\nprefs.putUChar("me", n);',
 "The PIN, the badge number and your status are saved in flash, so a badge only needs pairing once. Hold Select while switching on to pair it again, for example to change the team PIN."),
]

PARTS = [
("🧠 Seeed XIAO ESP32-S3 Sense (the brain, mic and radio)", "A thumbnail-sized ESP32-S3 board. The 'Sense' version adds a small expansion board with a digital (PDM) microphone, a camera socket and a microSD slot. It has a battery charger built in and a connector for an external antenna.", "One board gives you the processor, the radio for ESP-NOW and the microphone. The built-in charger means no separate charger module. You have one; you need one per badge, so at least two."),
("📶 The antenna (supplied with the XIAO)", "A small flexible stick-on antenna with a tiny u.FL plug.", "The S3 Sense has <strong>no</strong> antenna on the board itself, so it must be plugged in or the range is a few metres at best. Press the plug straight down onto the socket until it clicks."),
("🔊 MAX98357A I²S amplifier", "A tiny board that receives sound as a digital stream (I²S: bit clock, word clock and data) and drives a speaker directly, up to about 3 W.", "Digital in, speaker out: no noisy analogue wiring. Its SD pin lets the code switch it fully off. It runs straight from the battery (2.5–5.5 V)."),
("🔈 Small speaker, 8 Ω, 0.5–1 W, 20–28 mm", "A flat micro speaker, like the ones in tablets.", "Small enough to fit in a badge. Smaller means quieter and less bass, but voices are mostly mid frequencies, so it's clear enough near your ear."),
("💡 WS2812 12-LED ring", "Twelve addressable RGB LEDs on a round board, about 37 mm across.", "It goes round the emblem. Three LEDs per badge show everyone's status, the whole ring shows who you're talking to, and it pulses in the caller's colour or flashes for an SOS."),
("🔘 12 mm tactile button (talk)", "A bigger push switch with a firm click.", "Sits right behind the emblem, so pressing the emblem itself presses the button. The click lets you feel that you've pressed it, even through gloves or a costume."),
("🔘 Two 6 mm tactile buttons (select and status)", "Small push switches.", "SELECT chooses who you talk to; STATUS sets your colour with a long press. Mount them on the side, apart, so you can tell them apart by feel."),
("〰️ 330 Ω resistor", "Orange-orange-brown.", "Protects the first LED's data input, as in the scene colour build."),
("🔋 3.7 V LiPo, about 1200 mAh, with protection", "A flat rechargeable lithium cell, 603450 size (6 × 34 × 50 mm).", "Listening keeps the radio on all the time: the badge draws about 80–110 mA, and up to about 250 mA in bursts while the speaker plays. 1200 mAh gives roughly 8–10 hours. Measure yours (Part B) and adjust."),
("🎚️ Slide switch", "Fully disconnects the battery.", "So the badge doesn't drain in a bag. Note: the switch must be on for the battery to charge, because it sits between the battery and the board."),
("🧲 Badge mount", "Neodymium badge magnets (two-part, 'magnetic name badge' style), a brooch pin, or a clip.", "Magnets don't make holes in costumes. Keep strong magnets away from bank cards and pacemakers."),
]

simsec = [
st("Open the XIAO ESP32-S3 in Wokwi", '<p>Go to <a href="https://wokwi.com/projects/new/esp32-s3" target="_blank" rel="noopener">wokwi.com/projects/new/esp32-s3</a> and sign in (free) so you can save. The circuit you paste next swaps the board for the XIAO ESP32-S3, the same board you\'ll build with.</p>'),
st("Add the LED library", '<p>Library Manager (the books icon) → search <strong>Adafruit NeoPixel</strong> → add it.</p>'),
st("Paste the circuit", '<p>Open <code>diagram.json</code>, delete everything, paste this:</p>' + code("🔌 diagram.json", "comm-diagram.json") + '<p class="check"><strong>✅ Done when:</strong> You see the XIAO, a blue TALK button (the emblem), a black SELECT button, a green STATUS button, a 330 Ω resistor, a 12-LED ring and a buzzer (standing in for the speaker).</p>'),
st("Paste the online code", '<p>Open <code>sketch.ino</code>, delete everything, paste this, then press ▶. You are badge 1.</p>' + code("⌨️ sketch.ino (online prototype)", "comm-sim.ino") + '<p class="check"><strong>✅ Done when:</strong> The Serial Monitor says <code>Badge 1 ready</code> and the ring is dark (no status set yet).</p>'),
st("Set your status", '<p>Hold STATUS for about a second, let go, and repeat.</p><p class="check"><strong>✅ Done when:</strong> The first three LEDs (your segment) go green, then yellow, then red, then dark, and the monitor prints <code>Status: green</code> and <code>TX status to everyone</code>. A quick tap does nothing.</p>'),
st("Meet your teammates", '<p>In the Serial Monitor input box, type <code>s2g</code> and press Enter, then <code>s3r</code>.</p><p class="check"><strong>✅ Done when:</strong> Badge 2\'s three LEDs go green and badge 3\'s go red. Wait 15 seconds without typing: they go dark, because they haven\'t been heard from.</p>'),
st("Talk to everyone, then to one badge", '<p>Type <code>s2g</code> again. Hold TALK for two seconds and let go. Then tap SELECT once and talk again.</p><p class="check"><strong>✅ Done when:</strong> The first time the ring is white and the monitor says <code>Talking to everyone</code>. After SELECT it shows badge 2\'s blue, beeps twice, and says <code>Talking to badge 2</code>. Tap SELECT again to go back to everyone.</p>'),
st("Hear a teammate", '<p>Type <code>v2</code> (badge 2 talks to everyone), then <code>d3</code> (badge 3 calls you directly).</p><p class="check"><strong>✅ Done when:</strong> The ring pulses in the caller\'s colour for 2 seconds, then the "over" beep.</p>'),
st("Test SOS", '<p>Hold TALK and SELECT together for 3 seconds. Then type <code>a2</code> to answer it as badge 2. Next, type <code>o3</code> (badge 3 sends an SOS) and press TALK to answer.</p><p class="check"><strong>✅ Done when:</strong> Your SOS flashes red and repeats every second until <code>SOS answered</code>. Badge 3\'s SOS flashes red and gold with an alarm beep until you press TALK, and the monitor prints <code>Answered SOS from badge 3</code>.</p>'),
st("Understand the online code (the why)", whys(SIM_WHY, '<p>Tap each part to see what it does and why it\'s written that way.</p>') + '<p class="check"><strong>✅ Done when:</strong> Test yourself: what would happen if <code>SOS_MS</code> were 300? Predict it, try it, then put it back.</p>'),
]

realsec = [
st("Know your parts", parts(PARTS, '<p>What each part is, what it does in the badge and what to look for.</p>')),
st("Get the parts (per badge)", table(["Part", "Qty", "About"], [
  ["Seeed XIAO ESP32-S3 Sense (with antenna)", "1", "£13–16"],
  ["MAX98357A I²S amplifier breakout", "1", "£3–5"],
  ["8 Ω micro speaker, 20–28 mm", "1", "£2"],
  ["WS2812 12-LED ring (about 37 mm)", "1", "£3–4"],
  ["12 mm tactile button (talk) + two 6 mm tactile buttons", "3", "pennies"],
  ["330 Ω resistor", "1", "pennies"],
  ["3.7 V LiPo with protection, about 1200 mAh (603450), JST lead", "1", "£6–8"],
  ["Mini slide switch", "1", "pennies"],
  ["30 AWG silicone wire, heat-shrink, Kapton tape", "some", "£5 (shared)"],
  ["Badge magnets or a brooch pin", "1 set", "£2"],
  ["Translucent and opaque PETG or PLA filament", "a little", "—"]]) +
  '<p class="muted">About £35–45 per badge. Build two first, then badges 3 and 4.</p>'),
st("Install the software", '''<ol>
<li>Arduino IDE 2 with the ESP32 boards (version 3.x) (set up as in the Status Band build), plus the <strong>Adafruit NeoPixel</strong> library (Tools → Manage Libraries).</li>
<li><strong>Tools → Board → esp32 → XIAO_ESP32S3</strong>. Set <strong>USB CDC On Boot → Enabled</strong>.</li>
<li>Plug in the antenna now, before you ever power the board.</li></ol>'''),
st("Paste the real code", code("⌨️ Real badge code", "comm-real.ino") + '<p>Upload it to <strong>every</strong> badge. Open the Serial Monitor at 115200.</p><p class="check"><strong>✅ Done when:</strong> A new badge goes straight into pairing mode (dim blue ring) and asks for the team PIN. Pair it in the next step, or type any 6 digits and 1 to test it alone: it then prints <code>Badge 1 ready</code>. If it says <code>Mic failed</code> or <code>Speaker failed</code>, check the board setting and that the camera/mic expansion board is pressed firmly on.</p>'),
st("Wire it on a breadboard", table(["From", "To"], [
  ["XIAO <strong>D0</strong>", "12 mm TALK button → GND"],
  ["XIAO <strong>D1</strong>", "6 mm SELECT button → GND"],
  ["XIAO <strong>D2</strong>", "330 Ω → ring <strong>DIN</strong>"],
  ["XIAO <strong>D3</strong>", "6 mm STATUS button → GND"],
  ["XIAO <strong>D4</strong>", "amp <strong>LRC</strong>"],
  ["XIAO <strong>D5</strong>", "amp <strong>BCLK</strong>"],
  ["XIAO <strong>D6</strong>", "amp <strong>DIN</strong>"],
  ["XIAO <strong>D7</strong>", "amp <strong>SD</strong>"],
  ["XIAO <strong>5V</strong> (for now, on USB)", "amp <strong>VIN</strong> and LED <strong>5V</strong>"],
  ["XIAO <strong>GND</strong>", "amp <strong>GND</strong>, LED <strong>GND</strong>"],
  ["amp <strong>+</strong> and <strong>−</strong>", "speaker (either way round)"]]) +
  '<p class="why">🤔 <strong>Why these pins?</strong> D8, D9 and D10 are shared with the Sense board\'s microSD slot, so they\'re avoided. The microphone is already wired inside the Sense board (pins 41 and 42), so it needs no wires at all.</p><p class="check"><strong>✅ Done when:</strong> It powers up with a beep from the speaker, and the LEDs glow dim red.</p>'),
st("Pair each badge", '<ol><li>Pick a 6-digit team PIN. Every badge in the team uses the same one.</li><li>Plug a badge in by USB, open the Serial Monitor at 115200, then hold <strong>SELECT</strong> and press the XIAO\'s reset button (or switch it on) while still holding it.</li><li>The ring goes dim blue. Type the PIN, press Enter, then the badge\'s number (1 to 4) and Enter.</li><li>It restarts and prints <code>Badge 2 ready</code>. Repeat for each badge, giving each its own number.</li></ol><p class="check"><strong>✅ Done when:</strong> Within 4 seconds of switching two badges on, each prints <code>Found badge …</code> for the other.</p><p class="why">🤔 <strong>Why type the PIN over USB?</strong> The badge has no screen or keypad. Pairing happens once, at home, and the PIN is stored in the badge\'s flash, never sent over the air.</p>'),
st("First call between two badges", '<ol><li>Put the badges in different rooms, so the speaker of one doesn\'t feed back into the other\'s mic.</li><li>Hold the emblem on one and speak; listen on the other. Then swap.</li><li>Tap SELECT until the ring shows the other badge\'s colour, and call it directly.</li><li>Set your status with a long press on STATUS, and watch it appear on the other badge\'s ring within 4 seconds.</li><li>Try an SOS (emblem and SELECT for 3 seconds) and answer it on the other badge.</li></ol><p class="check"><strong>✅ Done when:</strong> Clear voice with less than a quarter-second delay, the direct call, the status colour and the SOS all work.</p><p class="hint">💡 Too quiet: raise <code>MIC_GAIN</code> (try 8) or <code>VOLUME</code>. Crackly: lower <code>MIC_GAIN</code>. Choppy: move closer and check both antennas are plugged in. They never find each other: same PIN? Same <code>RADIO_CHANNEL</code>?</p>'),
st("Understand the real code (the why)", whys(REAL_WHY, '<p>Everything new compared with the online version, and why it\'s done this way.</p>')),
st("Add the battery", '''<ol>
<li>On the back of the XIAO are two pads marked <strong>BAT+</strong> and <strong>BAT−</strong>.</li>
<li>Battery red → slide switch middle pin. Switch side pin → <strong>BAT+</strong>.</li>
<li>Battery black → <strong>BAT−</strong>.</li>
<li>Move the amp VIN and LED power wires from the 5V pin to the <strong>switched battery line</strong> (the BAT+ side of the switch), and their grounds to BAT−.</li>
<li>Charge by plugging USB-C into the XIAO with the switch <strong>on</strong>. The small charge light goes off when it\'s full.</li></ol>
<p class="why">🤔 <strong>Why move the amp and LEDs to the battery?</strong> The XIAO\'s 5V pin only has power when USB is plugged in. The amp and LEDs are happy on the battery\'s 3.7–4.2 V.</p>
<p class="warn">⚠️ Check polarity three times before connecting a battery: reversed, it can destroy the board instantly. Never let BAT+ and BAT− touch.</p>
<p class="check"><strong>✅ Done when:</strong> It works with USB unplugged, and talks to the other badge.</p>'''),
]

buildsec = [
st("Design your own emblem", '''<p>Use <strong>your own design</strong>: your team's initial, a symbol, a shape that means something to your group. (Copying an official logo onto something you sell or post online can get you into trouble.)</p>
<ol><li>Draw it in black and white, simple and bold, about 40–50 mm across. Thin lines won't light evenly.</li>
<li>In Tinkercad: <strong>Import</strong> an SVG of your drawing (draw it in Inkscape or any app that exports SVG), or build it from shapes.</li>
<li>Make the emblem 2 mm thick for printing in <strong>translucent</strong> PETG, so it glows.</li></ol>'''),
st("Design the badge case", '''<p>A two-part case, about 55 mm across and 16 mm deep inside:</p>
<ol>
<li><strong>Back shell:</strong> a cylinder (or your emblem's outline) 58 mm wide, 18 mm tall, hollowed 2 mm walls, 1.5 mm back. Add: a slot for USB-C, a hole for the slide switch, two 6 mm holes for SELECT and STATUS (on opposite sides, so you can tell them apart by feel), and a pocket for the magnets or pin.</li>
<li><strong>Speaker grille:</strong> a grid of 1.5 mm holes in the back or the lower front where the speaker will sit.</li>
<li><strong>Mic hole:</strong> a 2 mm hole lined up with the microphone on the Sense board (the tiny metal can marked MIC). Without it, your voice is muffled.</li>
<li><strong>Front plate:</strong> opaque, with a cut-out in the shape of your emblem. The translucent emblem sits in the cut-out.</li>
<li><strong>Floating emblem:</strong> give the emblem a 1 mm lip so it can't fall out, and a little post on the back that presses the 12 mm TALK button.</li></ol>
<p class="why">🤔 <strong>Why a floating emblem?</strong> Pressing anywhere on the emblem pushes the post onto the button. It's the most natural way to "press the badge to talk", and the click tells you it worked.</p>'''),
st("Pack it", '''<p>Stack from back to front:</p>
<ol><li>Magnets or pin glued into their pocket. Battery flat on the back, on double-sided foam tape. Kapton tape over it.</li>
<li>Speaker facing its grille, ringed with a little hot glue (a seal makes it louder).</li>
<li>XIAO with its mic over the mic hole and USB-C in its slot. Amp next to it. Antenna stuck flat to the inside wall, as far from the battery as possible.</li>
<li>TALK button glued to a small platform so its top sits just under the emblem's post. The LED ring facing forward round the emblem.</li>
<li>Fold the wires in, snap or glue on the front plate.</li></ol>
<p class="check"><strong>✅ Done when:</strong> Press the emblem: click and beep. The glow is even. Shake it: nothing rattles.</p>'''),
st("Wear it", '''<ul><li><strong>Chest or shoulder:</strong> magnets through fabric. Mic about 15–25 cm from your mouth works well.</li>
<li><strong>On a strap or harness:</strong> add a clip or belt loop to the back shell.</li>
<li><strong>Talking:</strong> press, wait for the beep, then speak. Let go when finished. Everyone hears the "over" beep.</li></ul>
<p class="check"><strong>✅ Done when:</strong> Walk to the far end of the house or garden while a friend talks. Note where it starts to break up: that's your range.</p>'''),
]

MORE = '''<h2>💡 What else you can do with it</h2>
<p class="muted">Each of these builds on the same badge. Most are just code changes.</p>
<ul>
<li><strong>Across town (stage 2):</strong> ESP-NOW reaches 30–80 m. For further, either add a LoRa module (status, SOS and short messages travel a kilometre or more, but voice is too much data for LoRa), or relay through a phone app over Bluetooth and the internet, which can carry voice but needs phone signal.</li>
<li><strong>Status Band link:</strong> the <a href="scene-colour.html">Scene Changer Status Band</a> runs on an ESP32-C6, which has ESP-NOW too. Let it send its colour as a HELLO, and your band's colour shows on every badge.</li>
<li><strong>Silent buzz codes:</strong> add a tiny vibration motor and send codes without speaking: one buzz "on my way", two "come here".</li>
<li><strong>Find a teammate:</strong> the emblem glows brighter as you get closer to a chosen badge, using received signal strength (Power and RF 3).</li>
<li><strong>Doorbell and smart-home alerts:</strong> the home <a href="guide.html?p=comm-hub">comm hub</a> relays your doorbell or Home Assistant alerts to every badge as a chime and a colour.</li>
<li><strong>Home intercom:</strong> a desk base station with a bigger speaker joins as badge 4.</li>
<li><strong>Voice messages:</strong> if nobody answers a direct call, record it to the Sense board's microSD card and play it later.</li>
<li><strong>Better sound:</strong> encode with μ-law instead of plain 8-bit, for clearer voice in the same packet size.</li>
<li><strong>Visor team overlay:</strong> the <a href="smart-visor.html">smart sensor visor</a> listens for HELLOs and shows the team's status on its HUD.</li>
<li><strong>Games:</strong> team badges for laser tag, hide and seek or escape rooms.</li>
</ul>
<section class="challenge"><h2>🏆 Challenges (no hints)</h2><ul>
<li>Add a low-battery warning: measure the battery through a 100 kΩ + 100 kΩ divider and send it in the HELLO, so teammates see who's running low.</li>
<li>Show signal strength for each teammate by dimming their segment of the ring as they walk away.</li>
<li>Design a custom round PCB in KiCad with the ESP32-S3 module, amp, mic, ring and charger on one board.</li></ul></section>'''

HOWTO = '''<h2>How it works</h2>
<ul>
<li><strong>Hold the emblem to talk.</strong> Let go to listen. Talking is like a walkie-talkie: one person at a time.</li>
<li><strong>Talk to everyone, or call one badge:</strong> tap SELECT to choose. The ring shows white for everyone, or that badge's colour.</li>
<li><strong>Status colours:</strong> hold STATUS to set green (happy to chat), yellow (ask first) or red (not now). Everyone's status shows round your ring.</li>
<li><strong>SOS:</strong> hold the emblem and SELECT for 3 seconds. Every badge flashes and beeps until someone answers.</li>
<li><strong>Team PIN:</strong> badges pair once with a 6-digit PIN, and everything but a small "I'm here" message is encrypted.</li>
<li><strong>No hub, no Wi-Fi, no phone:</strong> badges talk straight to each other with ESP-NOW, at home or away, within about 30–80 m.</li>
</ul>
<p class="muted">Time: an evening online, then two or three weekends to build. Cost: about £35–45 per badge, for 3 or 4 badges. Use your own emblem design.</p>'''

page("team-communicator.html", "Team emblem communicator", "guide.html?p=team-badge", "Team emblem communicator guide",
     "Exact build · 📡 Sci-fi props",
     "A badge with your team's emblem. Press the emblem to talk to your whole team or to one teammate, see everyone's status round the ring, and send an SOS. Prototype the buttons, ring and SOS online first, then build the real thing with voice. Every step is spelled out, with the why behind the code.",
     HOWTO,
     [("💻 Part A: Prototype it online (free, no parts)", "", simsec),
      ("🔧 Part B: Make it talk (real parts)", "", realsec),
      ("🛡️ Part C: Build the badge", "", buildsec)],
     MORE, "team-communicator")
print("steps", S.n)
