from lib import *
S = Steps(); st = S.step

WHY = [
("Six colours in one table", "const uint8_t COLOURS[GEMS][3] = { {140, 0, 255}, ... };",
 "A two-dimensional array: six rows (one per gem), three numbers each (red, green, blue). <code>COLOURS[2][0]</code> is gem 3's red. Gem numbers match LED numbers in the chain, so lighting gem <code>i</code> is just <code>setGem(i, level)</code>. <code>CHIME</code> works the same way: a rising note per gem, so collecting all six plays a little fanfare."),
("Tap to collect, hold to reset", "if (!down && wasDown) {\n  if (now - downAt > 1000) ... reset\n  else ... collect\n}",
 "The code acts when you <em>let go</em>, because only then does it know how long you held the button. Under a second is a tap (collect the next gem); over a second is a reset. <code>downAt</code> remembers when you pressed, and comparing <code>down</code> with <code>wasDown</code> finds the moments of pressing and releasing."),
("Hearing a snap", "if (!spikeAt && peak > SNAP_LEVEL) { spikeAt = now; ... }\nbool quiet = peak < spikePeak / 4;",
 "The microphone gives 16,000 numbers a second; each 10 ms chunk's loudest number is its 'peak'. A snap is a sudden, very loud peak that dies away within about 50 ms. So when a peak crosses <code>SNAP_LEVEL</code>, the code remembers it, waits 30 ms, and checks: has it gone quiet (under a quarter of the spike)? Yes = snap. Still loud after 80 ms = speech, music or a door: ignore it. Looking at how a sound <em>changes</em>, not only how loud it is, is the trick behind clap switches and glass-break alarms."),
("The fist clench, with hysteresis", "if (v > CLENCH_ON) closed = true;\nif (v < CLENCH_OFF) closed = false;\nreturn closed && !was;",
 "A flex sensor's resistance rises as it bends, so the reading rises as you make a fist. Two thresholds (2600 to count as clenched, 2200 to count as open again) stop a half-closed hand flickering between the two. It returns true only at the moment you clench, so holding a fist fires once."),
("Waves of light", "setGem(i, 0.45 + 0.35 * sin(now / 300.0 - i * 0.8));",
 "Every gem follows the same slow sine wave, but each is shifted by 0.8 (in radians) from the one before. So the brightest point moves along the hand from gem to gem, like energy flowing. Change the 0.8 to make the wave longer or shorter, and the 300 to make it faster or slower."),
("Talking to Home Assistant", "http.begin(WEBHOOK);\nint code = http.POST(\"{\\\"gems\\\":6}\");",
 "A Home Assistant webhook is a web address that starts an automation when anything sends it a message. The gauntlet sends a small JSON message there. The answer code tells you what happened: 200 means it worked. The long random ID in the address is the only thing protecting it, so treat the address like a password and never share or publish your code with it in."),
("Both triggers checked every loop", "bool trigger = snapped() | clenched();",
 "A single <code>|</code> (not <code>||</code>) makes sure both functions run every time, even if the first is true. That matters because each one keeps track of what happened last time (the spike timer, the fist state). With <code>||</code>, a snap would skip the flex check for that loop and it could miss your clench."),
]

PARTS = [
("🧠 Seeed XIAO ESP32-S3 Sense", "Your S3 board with the camera and microphone daughterboard.", "Its built-in microphone hears the snap, and its Wi-Fi talks to Home Assistant."),
("💎 6 NeoPixels (individual 5 mm or 8 mm 'through-hole' NeoPixels, or a strip cut into 6)", "Addressable RGB LEDs, chained.", "One under each gem, so each can glow its own colour."),
("🔮 6 translucent gems", "Cast in resin, printed in clear PETG and sanded, or bought as cabochons (about 15–25 mm).", "Sand the back and add a white dot behind each so the light fills the whole gem."),
("🖐️ Flex sensor (2.2\" or 4.5\") + 22 kΩ resistor", "A strip whose resistance goes up as it bends.", "The backup trigger in noisy places: clench your fist."),
("🔘 Button + piezo buzzer", "COLLECT button on the side of the wrist, buzzer for the chimes.", "Tap to collect the gems; hold to reset."),
("🔋 500 mAh LiPo", "Plugs into the XIAO's battery pads.", "The XIAO charges it over USB-C."),
("🧤 A glove and a printed or foam gauntlet shell of your own design", "The body of the gauntlet.", "Design your own shapes and gem settings rather than copying a film prop."),
]

simsec = [
st("Open a XIAO ESP32-S3 in Wokwi", '<p>Go to <a href="https://wokwi.com/projects/new/esp32-s3" target="_blank" rel="noopener">wokwi.com/projects/new/esp32-s3</a> and add the <strong>Adafruit NeoPixel</strong> library.</p>'),
st("Paste the circuit", code("🔌 diagram.json", "gauntlet-diagram.json") + '<p class="check"><strong>✅ Done when:</strong> A 6-LED ring (your gems), COLLECT and SNAP buttons, a FIST knob (the flex sensor) and a buzzer.</p>'),
st("Paste the code and collect the gems", code("⌨️ sketch.ino (online and real gauntlet)", "gauntlet.ino") + '<p>Press ▶, then tap COLLECT six times.</p><p class="check"><strong>✅ Done when:</strong> Each tap lights the next gem in its own colour with a rising chime. After the sixth, the gems flare and flicker with a rising hum, then a wave runs across them.</p>'),
st("Snap", '<p>Press SNAP.</p><p class="check"><strong>✅ Done when:</strong> A white flash, the Serial Monitor says "SNAP! (no webhook set...)", and every other gem fades out. Three seconds later it\'s ready again.</p>'),
st("Clench", '<p>Turn the FIST knob past about two-thirds, then back below half, then past two-thirds again.</p><p class="check"><strong>✅ Done when:</strong> Each time it goes past two-thirds, it fires (once), just like a snap.</p>'),
st("Reset", '<p>Hold COLLECT for over a second and let go.</p><p class="check"><strong>✅ Done when:</strong> "Gems reset" and the gems go dark, ready to collect again.</p>'),
st("Understand the code (the why)", whys(WHY, '<p>Every part of the program, and why it\'s written that way.</p>') + '<p class="check"><strong>✅ Done when:</strong> Test yourself: what happens to the wave if you change <code>i * 0.8</code> to <code>i * 0.2</code>?</p>'),
st("Make it yours", '<p>Change the colours and chimes to your own. Then make the snap fade out a <em>random</em> three gems instead of every other one.</p><p class="check"><strong>✅ Done when:</strong> Both work.</p>'),
]

realsec = [
st("Know your parts", parts(PARTS, '<p>What each part is and why it\'s here.</p>')),
st("Get the parts", table(["Part", "About"], [
  ["6 through-hole or strip NeoPixels", "£3–6"],
  ["Gems: resin kit or clear PETG, or cabochons", "£5–10"],
  ["Flex sensor + 22 kΩ resistor", "£6–10"],
  ["Button, piezo, 500 mAh LiPo, wire", "£7"],
  ["Glove and EVA foam or filament for the shell", "£5–10"]]) + '<p class="muted">About £25–45 with your XIAO S3 Sense.</p>'),
st("Wire it", table(["From", "To"], [
  ["NeoPixel 1 DIN", "330 Ω → <strong>D2</strong>; then DOUT → next DIN, 6 times"],
  ["NeoPixels + / −", "<strong>BAT+</strong> (or 5V on USB) / <strong>GND</strong>"],
  ["<strong>D1</strong>", "COLLECT button → GND"],
  ["<strong>D3</strong>", "100 Ω → piezo + ; piezo − → GND"],
  ["<strong>3V3</strong>", "flex sensor → <strong>D0</strong>; D0 → 22 kΩ → GND"]]) +
  '<p>Set <code>ONLINE_PROTOTYPE</code> to 0 and upload.</p><p class="check"><strong>✅ Done when:</strong> Collecting, surge and waves all work as online.</p>'),
st("Tune the flex sensor", '<p>Temporarily add <code>Serial.println(analogRead(FLEX_PIN));</code> to <code>loop()</code>. Note the reading with your hand open and in a fist. Set <code>CLENCH_ON</code> a little below the fist reading and <code>CLENCH_OFF</code> a little above the open reading.</p><p class="check"><strong>✅ Done when:</strong> Clenching fires it once; opening and closing your hand gently doesn\'t.</p>'),
st("Hear a snap", '<p>Temporarily print the <code>peak</code> in <code>snapped()</code>. Talk, clap, and snap near the board, and note the numbers. Set <code>SNAP_LEVEL</code> between your talking and your snaps.</p><p class="check"><strong>✅ Done when:</strong> Snaps fire it; talking doesn\'t. Clapping might: that\'s fine, it\'s a magic glove.</p>'),
st("Connect Home Assistant", '''<ol><li>In Home Assistant, go to Settings → Automations → Create, choose the trigger <strong>Webhook</strong>, and copy its ID (a long random string).</li>
<li>Add an action: for example, turn off every other light, play a sound on a speaker, or activate a scene.</li>
<li>Put your Wi-Fi details and <code>http://homeassistant.local:8123/api/webhook/</code> + your ID into the code. Upload.</li></ol>
<p class="check"><strong>✅ Done when:</strong> Collect all six, snap, and half your lights go off. The Serial Monitor shows "Home Assistant answered 200".</p>
<p class="warn">⚠️ Use it only for fun things like lights and sounds, never heating, locks or anything safety-related. Don't share your code with the webhook ID in it.</p>'''),
]

buildsec = [
st("Design the gauntlet", '<p>Sketch your own gauntlet: where the six gems sit (knuckles and the back of the hand), where the board and battery go (back of the hand or wrist), and where the COLLECT button falls under your thumb.</p>'),
st("Make the shell", '<p>Make the shell from EVA foam (heat-formed, glued with contact cement) or print it in sections, and fix it over a glove. Leave a small hole near the board for the microphone, or the snap will sound muffled.</p><p class="check"><strong>✅ Done when:</strong> You can make a fist and snap while wearing it.</p>'),
st("Set the gems", '<p>Glue each NeoPixel into a socket under its gem, with a white dot or paper disc behind the gem. Run the chain wire between them in a channel, with slack at each knuckle so bending doesn\'t pull on solder joints.</p><p class="check"><strong>✅ Done when:</strong> All six glow evenly and survive 50 fist clenches.</p>'),
st("Charge and wear", '<p>Put the LiPo in a pocket at the wrist, with the USB-C port reachable for charging. Wear it for an hour.</p><p class="check"><strong>✅ Done when:</strong> Nothing comes loose, it isn\'t hot, and it still hears your snap.</p>'),
]

MORE = '''<h2>💡 What else you can do with it</h2>
<ul>
<li><strong>A power per gem:</strong> touch a gem (capacitive touch) to choose what the snap does: lights, music, a scene or a phone notification.</li>
<li><strong>Gesture powers:</strong> add an MPU6050 so pointing, raising your fist or a palm push each trigger something different.</li>
<li><strong>A matching reactor:</strong> send the surge over ESP-NOW so your <a href="reactor.html">chest reactor</a> flares when the gauntlet powers up.</li>
<li><strong>Voice:</strong> a DFPlayer plays your own recorded line when all six are collected.</li>
<li><strong>Undo snap:</strong> snap twice to bring everything back.</li>
</ul>
<section class="challenge"><h2>🏆 Challenges (no hints)</h2><ul>
<li>Make collecting a gem require holding your hand still for 2 seconds while touching its button.</li>
<li>Save how many gems you've collected so it survives a power cut.</li>
<li>Make the surge brightness follow the loudness of the room.</li></ul></section>'''

HOWTO = '''<h2>What it does</h2>
<ul>
<li>Tap the hidden button to "collect" gems: each lights up in its own colour with a chime.</li>
<li>All six collected: a flickering power surge, then waves of light across your hand.</li>
<li>Snap your fingers (or clench your fist): a flash, and Home Assistant dims half your lights or starts a scene.</li>
</ul>
<p class="muted">Time: an evening online, then 3–4 weekends. Cost: about £25–45.</p>'''

page("gem-gauntlet.html", "Six-gem power gauntlet", "guide.html?p=gem-gauntlet", "Gem gauntlet guide",
     "Exact build · 🦾 Armour & props",
     "A gauntlet whose six gems light up as you collect them, then surge with power. Snap and your smart home answers. Prototype it in Wokwi first, then build and wear it.",
     HOWTO,
     [("💻 Part A: Prototype it online (free, no parts)", "", simsec),
      ("🔧 Part B: Make the electronics", "", realsec),
      ("🧤 Part C: Build and wear it", "", buildsec)],
     MORE, "gem-gauntlet")
print("steps", S.n)
