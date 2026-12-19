from lib import *
S = Steps(); st = S.step

SIM_WHY = [
("Why fake the radio and the voice?", "void radioSend() { ... }\nvoid onPacket(int group) { ... }",
 "Wokwi can only run one board at a time, and it can't simulate the microphone, speaker or ESP-NOW radio. So the online version keeps the real badge's <em>logic</em> (states, groups, buttons, lights, beeps) and swaps the radio for two stand-in functions. <code>radioSend()</code> just prints, and typing a group number pretends a teammate is talking. The real code keeps the same function names and fills them in. That's a professional habit: build and test the logic first, then plug in the hardware."),
("The three states", "enum State { IDLE, TALKING, LISTENING };",
 "At any moment the badge is doing exactly one thing: waiting, talking or listening. This is a <strong>state machine</strong>, like the repulsor in Step 16. Every button press and every incoming packet asks 'what state am I in?' first. That one rule prevents a whole class of bugs, like playing a teammate's voice while you're talking."),
("Groups", 'Group GROUPS[] = {\n  { "Everyone", 255, 255, 255 },\n  { "Red team", 255, 0, 0 },\n  ...',
 "Each group has a name and a colour, so the emblem's glow shows which group you're in at a glance. Group 0, 'Everyone', is special: every badge hears it, whatever group it's set to. It's your all-call for 'meet at the entrance'. Add or remove groups by adding or removing lines; <code>NUM_GROUPS</code> counts them for you."),
("Who hears what", "if (group != myGroup && group != 0) return;",
 "Every badge in range receives every packet. This one line is the filter: ignore it unless it's for my group or for everyone. Filtering at the receiver means a talking badge never needs to know who's listening, so teammates can join or leave without setting anything up."),
("Hold to talk, with no false releases", "if (digitalRead(TALK_PIN) == LOW) lastTalkDown = now;\nbool talkHeld = now - lastTalkDown < 60;",
 "The button counts as held until it has been released for a full 60 ms. Contacts bounce, and a thumb wobbles, so without this a single press could stutter between talking and not talking, sending beeps and cut-off words. The code remembers the last moment it saw the button down instead of trusting one reading."),
("Busy: one person at a time", "else if (state == LISTENING) busy();",
 "Like a real walkie-talkie, the channel is <strong>half duplex</strong>: one person talks, everyone else listens. If you press while a teammate is speaking you get a red flash and a low buzz instead. Two people talking at once would both send, and neither would hear the other. You have to press again after they finish, on purpose, so you don't accidentally cut in the instant they stop."),
("How the badge knows the teammate let go", "if (state == LISTENING && now - lastRx > 300) stopListening();",
 "There's no 'I've finished' message. Packets arrive every 25 ms while someone talks, so 300 ms with none means they've let go (or walked out of range). A timeout like this works even if a final message gets lost, which a 'finished' message wouldn't."),
("Beeps", "tone(BUZZER_PIN, 1200, 60);  // start\ntone(BUZZER_PIN, 800, 60);   // over",
 "A high beep when you start and a lower one at the end (the 'roger beep') tell everyone when a message starts and stops, which matters in a noisy room. The group button beeps once per group number so you can change group without looking."),
]

REAL_WHY = [
("Same skeleton, real parts", "", "Compare it with the online code: the buttons, states, groups, beeps and lights are the same. What's new is the radio (ESP-NOW), the microphone and the speaker. That's why you prototyped online first: if something goes wrong now, it's almost certainly in the new parts."),
("ESP-NOW and broadcast", "const uint8_t BROADCAST[6] = { 0xFF, ... };\nesp_now_send(BROADCAST, (uint8_t *)&p, sizeof(p));",
 "ESP-NOW lets ESP32 boards send short messages straight to each other, with no router, no Wi-Fi network and no internet. Sending to the address FF:FF:FF:FF:FF:FF is a <strong>broadcast</strong>: every ESP-NOW device on the same channel in range receives it. Range is about 30–80 m indoors and more outside with the antenna fitted. The catch: broadcast can't be encrypted, so anyone running this code nearby could listen in. Fine for fun and events; don't use it for anything private."),
("The voice packet", "struct __attribute__((packed)) VoicePacket {\n  uint8_t magic, group, sender, seq;\n  int8_t audio[SAMPLES];\n};",
 "Each packet is a 4-byte label followed by 200 bytes of sound: 204 bytes, just under ESP-NOW's 250-byte limit. <strong>magic</strong> marks it as one of ours (other ESP-NOW gadgets nearby are ignored). <strong>group</strong> says who it's for. <strong>sender</strong> stops your badge playing your own voice back. <strong>seq</strong> counts up, so you could spot lost packets. <code>packed</code> stops the compiler adding hidden padding bytes, so every badge agrees on exactly where each field is."),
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
("Channels and badge IDs", "esp_wifi_set_channel(RADIO_CHANNEL, WIFI_SECOND_CHAN_NONE);\nmyId = mac[5];",
 "ESP-NOW talks on one Wi-Fi channel, so every badge must be on the same one or they'll never hear each other. If a venue's Wi-Fi is crowded, try 6 or 11 on all badges. Every ESP32 has a unique 6-byte MAC address; its last byte is a handy badge number. With fewer than about 20 badges, two matching is very unlikely, and the Serial Monitor shows each badge's number so you can check."),
("Remembering the group", 'prefs.putInt("group", myGroup);',
 "Like the scene colour band, the group is saved in flash, so the badge wakes up in the same group after a battery change."),
]

PARTS = [
("🧠 Seeed XIAO ESP32-S3 Sense (the brain, mic and radio)", "A thumbnail-sized ESP32-S3 board. The 'Sense' version adds a small expansion board with a digital (PDM) microphone, a camera socket and a microSD slot. It has a battery charger built in and a connector for an external antenna.", "One board gives you the processor, the radio for ESP-NOW and the microphone. The built-in charger means no separate charger module. You have one; you need one per badge, so at least two."),
("📶 The antenna (supplied with the XIAO)", "A small flexible stick-on antenna with a tiny u.FL plug.", "The S3 Sense has <strong>no</strong> antenna on the board itself, so it must be plugged in or the range is a few metres at best. Press the plug straight down onto the socket until it clicks."),
("🔊 MAX98357A I²S amplifier", "A tiny board that receives sound as a digital stream (I²S: bit clock, word clock and data) and drives a speaker directly, up to about 3 W.", "Digital in, speaker out: no noisy analogue wiring. Its SD pin lets the code switch it fully off. It runs straight from the battery (2.5–5.5 V)."),
("🔈 Small speaker, 8 Ω, 0.5–1 W, 20–28 mm", "A flat micro speaker, like the ones in tablets.", "Small enough to fit in a badge. Smaller means quieter and less bass, but voices are mostly mid frequencies, so it's clear enough near your ear."),
("💡 WS2812 7-LED jewel or 5–7 LEDs cut from a strip", "Addressable RGB LEDs, the same type as the scene colour band.", "They light the emblem in your group's colour, and pulse when someone's talking. The jewel suits a round emblem; strip pieces suit a long or shaped one."),
("🔘 12 mm tactile button (talk)", "A bigger push switch with a firm click.", "Sits right behind the emblem, so pressing the emblem itself presses the button. The click lets you feel that you've pressed it, even through gloves or a costume."),
("🔘 6 mm tactile button (group)", "A small push switch.", "Changes group. Mounted on the side so you don't press it by accident."),
("〰️ 330 Ω resistor", "Orange-orange-brown.", "Protects the first LED's data input, as in the scene colour build."),
("🔋 3.7 V LiPo, 500–1000 mAh, with protection", "A flat rechargeable lithium cell, around 503035 or 603040 size.", "Listening keeps the radio on all the time: the badge draws about 80–120 mA, more when talking. 500 mAh gives roughly 4–5 hours; 1000 mAh a full day at an event."),
("🎚️ Slide switch", "Fully disconnects the battery.", "So the badge doesn't drain in a bag. Note: the switch must be on for the battery to charge, because it sits between the battery and the board."),
("🧲 Badge mount", "Neodymium badge magnets (two-part, 'magnetic name badge' style), a brooch pin, or a clip.", "Magnets don't make holes in costumes. Keep strong magnets away from bank cards and pacemakers."),
]

simsec = [
st("Open the XIAO ESP32-S3 in Wokwi", '<p>Go to <a href="https://wokwi.com/projects/new/esp32-s3" target="_blank" rel="noopener">wokwi.com/projects/new/esp32-s3</a> and sign in (free) so you can save. The circuit you paste next swaps the board for the XIAO ESP32-S3, the same board you\'ll build with.</p>'),
st("Add the LED library", '<p>Library Manager (the books icon) → search <strong>Adafruit NeoPixel</strong> → add it.</p>'),
st("Paste the circuit", '<p>Open <code>diagram.json</code>, delete everything, paste this:</p>' + code("🔌 diagram.json", "comm-diagram.json") + '<p class="check"><strong>✅ Done when:</strong> You see the XIAO, a blue TALK button, a black GROUP button, a 330 Ω resistor, a 7-LED ring (your emblem) and a buzzer (your speaker).</p>'),
st("Paste the online code", '<p>Open <code>sketch.ino</code>, delete everything, paste this, then press ▶.</p>' + code("⌨️ sketch.ino (online prototype)", "comm-sim.ino") + '<p class="check"><strong>✅ Done when:</strong> The ring glows dim red (you start in Red team) and the Serial Monitor says <code>Badge ready</code>.</p>'),
st("Talk", '<p>Press and hold the TALK button for a few seconds, then let go.</p><p class="check"><strong>✅ Done when:</strong> High beep, ring goes bright, the monitor prints <code>TX: voice packet 20 to Red team</code>, <code>40</code>… Let go: a lower beep and <code>Over.</code></p>'),
st("Change group", '<p>Click GROUP a few times.</p><p class="check"><strong>✅ Done when:</strong> The colour changes (blue, gold, green, white, red), and it beeps once more for each group number. White is "Everyone".</p>'),
st("Hear a teammate", '<p>Set your group to Red team. Click in the Serial Monitor input box, type <code>1</code> and press Enter. Then try <code>2</code>, then <code>0</code>.</p><p class="check"><strong>✅ Done when:</strong> <code>1</code> (Red) and <code>0</code> (Everyone): the ring pulses for 2 seconds, then the "over" beep. <code>2</code> (Blue): nothing happens, because it isn\'t for your group.</p>'),
st("Test busy", '<p>Type <code>1</code>, and while the ring is pulsing, press TALK.</p><p class="check"><strong>✅ Done when:</strong> A red flash and a low buzz: you can\'t talk over a teammate.</p>'),
st("Understand the online code (the why)", whys(SIM_WHY, '<p>Tap each part to see what it does and why it\'s written that way.</p>') + '<p class="check"><strong>✅ Done when:</strong> Test yourself: what would happen if you deleted <code>&amp;&amp; group != 0</code>? Predict, try it, then put it back.</p>'),
]

realsec = [
st("Know your parts", parts(PARTS, '<p>What each part is, what it does in the badge and what to look for.</p>')),
st("Get the parts (per badge)", table(["Part", "Qty", "About"], [
  ["Seeed XIAO ESP32-S3 Sense (with antenna)", "1", "£13–16"],
  ["MAX98357A I²S amplifier breakout", "1", "£3–5"],
  ["8 Ω micro speaker, 20–28 mm", "1", "£2"],
  ["WS2812 7-LED jewel (or 5–7 LEDs from a strip)", "1", "£3"],
  ["12 mm tactile button + 6 mm tactile button", "1 each", "pennies"],
  ["330 Ω resistor", "1", "pennies"],
  ["3.7 V LiPo with protection, 500–1000 mAh, JST lead", "1", "£5–7"],
  ["Mini slide switch", "1", "pennies"],
  ["30 AWG silicone wire, heat-shrink, Kapton tape", "some", "£5 (shared)"],
  ["Badge magnets or a brooch pin", "1 set", "£2"],
  ["Translucent and opaque PETG or PLA filament", "a little", "—"]]) +
  '<p class="muted">About £30–40 per badge. You need at least two badges to talk.</p>'),
st("Install the software", '''<ol>
<li>Arduino IDE 2 with the ESP32 boards (version 3.x) and the Adafruit NeoPixel library, as in the scene colour build.</li>
<li><strong>Tools → Board → esp32 → XIAO_ESP32S3</strong>. Set <strong>USB CDC On Boot → Enabled</strong>.</li>
<li>Plug in the antenna now, before you ever power the board.</li></ol>'''),
st("Paste the real code", code("⌨️ Real badge code", "comm-real.ino") + '<p>Upload it to <strong>every</strong> badge. Open the Serial Monitor at 115200.</p><p class="check"><strong>✅ Done when:</strong> It prints <code>Badge 123 ready, group: Red team</code> (with its own number). If it says <code>Mic failed</code> or <code>Speaker failed</code>, check the board setting and that the camera/mic expansion board is pressed firmly on.</p>'),
st("Wire it on a breadboard", table(["From", "To"], [
  ["XIAO <strong>D0</strong>", "12 mm TALK button → GND"],
  ["XIAO <strong>D1</strong>", "6 mm GROUP button → GND"],
  ["XIAO <strong>D2</strong>", "330 Ω → LED <strong>DIN</strong>"],
  ["XIAO <strong>D4</strong>", "amp <strong>LRC</strong>"],
  ["XIAO <strong>D5</strong>", "amp <strong>BCLK</strong>"],
  ["XIAO <strong>D6</strong>", "amp <strong>DIN</strong>"],
  ["XIAO <strong>D7</strong>", "amp <strong>SD</strong>"],
  ["XIAO <strong>5V</strong> (for now, on USB)", "amp <strong>VIN</strong> and LED <strong>5V</strong>"],
  ["XIAO <strong>GND</strong>", "amp <strong>GND</strong>, LED <strong>GND</strong>"],
  ["amp <strong>+</strong> and <strong>−</strong>", "speaker (either way round)"]]) +
  '<p class="why">🤔 <strong>Why these pins?</strong> D8, D9 and D10 are shared with the Sense board\'s microSD slot, so they\'re avoided. The microphone is already wired inside the Sense board (pins 41 and 42), so it needs no wires at all.</p><p class="check"><strong>✅ Done when:</strong> It powers up with a beep from the speaker, and the LEDs glow dim red.</p>'),
st("First call between two badges", '<ol><li>Build the second badge the same way (or wire it on a second breadboard).</li><li>Put them in different rooms, so the speaker of one doesn\'t feed back into the other\'s mic.</li><li>Hold TALK on one and speak; listen on the other. Then swap.</li><li>Put them in different groups and check they don\'t hear each other; set one to Everyone and check the other hears it.</li></ol><p class="check"><strong>✅ Done when:</strong> Clear voice with less than a quarter-second delay.</p><p class="hint">💡 Too quiet: raise <code>MIC_GAIN</code> (try 8) or <code>VOLUME</code>. Crackly or distorted: lower <code>MIC_GAIN</code>. Choppy: move the badges closer and check both antennas are plugged in. Nothing at all: are both on the same <code>RADIO_CHANNEL</code>?</p>'),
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
<li><strong>Back shell:</strong> a cylinder (or your emblem's outline) 58 mm wide, 18 mm tall, hollowed 2 mm walls, 1.5 mm back. Add: a slot for USB-C, a hole for the slide switch, a 6 mm hole for the GROUP button, and a pocket for the magnets or pin.</li>
<li><strong>Speaker grille:</strong> a grid of 1.5 mm holes in the back or the lower front where the speaker will sit.</li>
<li><strong>Mic hole:</strong> a 2 mm hole lined up with the microphone on the Sense board (the tiny metal can marked MIC). Without it, your voice is muffled.</li>
<li><strong>Front plate:</strong> opaque, with a cut-out in the shape of your emblem. The translucent emblem sits in the cut-out.</li>
<li><strong>Floating emblem:</strong> give the emblem a 1 mm lip so it can't fall out, and a little post on the back that presses the 12 mm TALK button.</li></ol>
<p class="why">🤔 <strong>Why a floating emblem?</strong> Pressing anywhere on the emblem pushes the post onto the button. It's the most natural way to "press the badge to talk", and the click tells you it worked.</p>'''),
st("Pack it", '''<p>Stack from back to front:</p>
<ol><li>Magnets or pin glued into their pocket. Battery flat on the back, on double-sided foam tape. Kapton tape over it.</li>
<li>Speaker facing its grille, ringed with a little hot glue (a seal makes it louder).</li>
<li>XIAO with its mic over the mic hole and USB-C in its slot. Amp next to it. Antenna stuck flat to the inside wall, as far from the battery as possible.</li>
<li>TALK button glued to a small platform so its top sits just under the emblem's post. LEDs facing forward behind the emblem.</li>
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
<li><strong>Location ping:</strong> each badge quietly sends 'I'm here' every few seconds, so a short press on GROUP shows how many teammates are nearby (one LED each) and which are closest.</li>
<li><strong>Silent buzz codes:</strong> add a tiny vibration motor and send short codes without speaking: one buzz "on my way", two "come here", three "need help". Each badge buzzes the pattern it receives.</li>
<li><strong>Doorbell and smart-home alerts:</strong> the home <a href="guide.html?p=comm-hub">comm hub</a> relays your doorbell, washing machine or Home Assistant alerts to every badge as a chime and a colour.</li>
<li><strong>Caller colour:</strong> each badge has its own colour, sent in the packet, and your emblem glows in the colour of whoever is talking, so you know who it is before they speak.</li>
<li><strong>Outdoor walkie mode:</strong> where Wi-Fi is crowded or you need more range, add a LoRa module. Voice is too much data for LoRa, but pings, buzz codes and SOS travel a kilometre or more (Power and RF 4).</li>
<li><strong>Call one person:</strong> long-press GROUP to scroll through badges you've heard from (their sender numbers), and talk to just that one. Uses ESP-NOW's direct addressing, which also allows encryption.</li>
<li><strong>Silent buzz:</strong> add a tiny vibration motor and a "page" button that makes your group's badges buzz, without any sound. Good for "meet back at the car".</li>
<li><strong>SOS button / emergency all-call:</strong> hold both buttons for 3 seconds to send an SOS that makes <em>every</em> badge flash red and beep, whatever group it's in. Great for safety at busy events.</li>
<li><strong>Find a teammate:</strong> using the location pings, the emblem glows brighter as you get closer to a chosen teammate (signal strength, from Power and RF 3).</li>
<li><strong>Visor team overlay:</strong> the <a href="smart-visor.html">smart sensor visor</a> listens for the location pings and shows your communicator group on its HUD.</li>
<li><strong>Synchronised lights:</strong> one badge sends a colour and every team badge changes at once. Brilliant for group photos or a stage entrance.</li>
<li><strong>Home intercom:</strong> a desk base station (an ESP32 with a bigger speaker) joins the "Everyone" group, so the badges become a house intercom. It pairs with the <a href="guide.html?p=comm-hub">comm hub</a> side quest.</li>
<li><strong>Voice messages:</strong> if nobody's listening, record your message to the Sense board's microSD card and play it later.</li>
<li><strong>Talk to your smart home:</strong> the base station passes "lights off" style phrases to Home Assistant's voice assistant.</li>
<li><strong>Better sound:</strong> encode with μ-law instead of plain 8-bit, for clearer voice in the same packet size. Look up 'mu-law encoding'.</li>
<li><strong>Games:</strong> team badges for laser tag, hide and seek or escape rooms, with the game master on "Everyone".</li>
<li><strong>Use the camera:</strong> the Sense board has a camera socket. Press GROUP twice to snap a photo to the SD card, like a body cam for cosplay events (ask before photographing people).</li>
</ul>
<section class="challenge"><h2>🏆 Challenges (no hints)</h2><ul>
<li>Show how many teammates are in range by lighting one LED per badge heard in the last 10 seconds.</li>
<li>Add a low-battery warning: measure the battery through a 100 kΩ + 100 kΩ divider and flash amber.</li>
<li>Design a custom round PCB in KiCad with the ESP32-S3 module, amp, mic, LEDs and charger on one board.</li></ul></section>'''

HOWTO = '''<h2>How it works</h2>
<ul>
<li><strong>Hold the emblem to talk</strong>: everyone in your group hears you through their badge. Let go to listen.</li>
<li><strong>Groups</strong>: the small button changes group, and the emblem glows your group's colour. "Everyone" (white) reaches every badge.</li>
<li>The emblem pulses when a teammate is talking. Press while they're talking and you get a "busy" flash.</li>
<li>No phone, Wi-Fi network or internet needed: the badges talk straight to each other with ESP-NOW, typically 30–80 m.</li>
</ul>
<p class="muted">Time: an evening online, then two or three weekends to build. Cost: about £30–40 per badge. Use your own emblem design.</p>'''

page("team-communicator.html", "Team emblem communicator", "guide.html?p=team-badge", "Team emblem communicator guide",
     "Exact build · 📡 Sci-fi props",
     "A badge with your team's emblem. Press the emblem to talk to your whole group, like a walkie-talkie you wear. Prototype the buttons, groups and lights online first, then build the real thing with voice. Every step is spelled out, with the why behind the code.",
     HOWTO,
     [("💻 Part A: Prototype it online (free, no parts)", "", simsec),
      ("🔧 Part B: Make it talk (real parts)", "", realsec),
      ("🛡️ Part C: Build the badge", "", buildsec)],
     MORE, "team-communicator")
print("steps", S.n)
