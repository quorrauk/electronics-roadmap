from lib import *
S = Steps(); st = S.step

WHY = [
("Lightning is random, on purpose", "flashEnd = now + random(30, 90);\nnextFlash = flashEnd + random(40, 130);",
 "Real lightning is a few very short flashes in quick succession, never the same twice. A bolt here is 2–5 flashes; each lasts a random 30–90 ms with a random 40–130 ms gap, and lights a random patch of LEDs. Your eye can't find a pattern, so it reads as a storm, not an animation. A strike lights the whole head."),
("Timing without delay()", "if (flashesLeft && now >= nextFlash) { ... }\nif (now < flashEnd) { ...draw the flash... }",
 "Rather than 'flash, wait, flash', the code stores <em>when</em> the current flash ends and when the next starts, and every 15 ms it just asks 'should a flash be showing right now?'. That keeps the motion sensor read every loop, so a strike is never missed in the middle of a bolt."),
("Which way is up?", "float along = a.acceleration.x / 9.81;   // g along the handle",
 "Standing still, an accelerometer only feels gravity, 1 g (9.81 m/s²) pointing down. With the sensor's x arrow pointing along the handle towards the head, holding the hammer straight up makes x read about +1 g; held level it's about 0; pointing down, −1. So 'raised' is simply x above 0.8 g, held for half a second (<code>raisedSince</code>) so a swing through upright doesn't count."),
("Feeling a strike", "float total = sqrt(x*x + y*y + z*z) / 9.81;\nbool struck = total > STRIKE_G;",
 "When the hammer hits something, it stops very suddenly, and the sensor feels a big jolt in some direction. Adding up all three axes with Pythagoras gives the total, whichever way the hammer was facing. Normally it's about 1 g; a strike is more than 3 g. <code>setAccelerometerRange(8 G)</code> lets the sensor measure up to 8 g instead of stopping at 2."),
("Moods: calm, raised, strike", "case RAISED: ... nextBolt = now + random(500, 1500);",
 "The mood only changes how often bolts come and how big they are. Calm: a bolt every 4–9 seconds. Raised: every 0.5–1.5 seconds, with a rumble, so the storm builds while you hold it up. Strike: one giant bolt across the whole head and a thunder crack, then back to calm."),
("Sound files by number", "player.play(2);   // 0002.mp3, the thunder crack",
 "The DFPlayer Mini plays MP3s from a microSD card. It finds them by number, so name them <code>0001.mp3</code>, <code>0002.mp3</code>, <code>0003.mp3</code> in the root of the card and copy them on in that order. Online, the buzzer plays a tone instead, so you can test the timing."),
("The 'worthy' lock", "digitalWrite(MAGNET_PIN, LOW);   // release\n...fingerFastSearch() == FINGERPRINT_OK",
 "An electromagnet only holds while current flows. The XIAO switches it through a MOSFET; a diode across the coil soaks up the voltage spike when it switches off. The fingerprint sensor stores your fingerprint inside itself and answers 'match' or 'no match', so the XIAO never handles your fingerprint data. A match releases the magnet for 5 seconds. If the power fails, the magnet lets go, so it can never trap anything."),
]

PARTS = [
("🧠 Seeed XIAO ESP32-S3 (or XIAO ESP32-C6)", "Either of your boards.", "Reads the motion sensor, draws the lightning and tells the sound player what to play."),
("🌩️ 16 NeoPixels (a short strip, or a 16-LED ring)", "Addressable RGB LEDs.", "Lines the inside of a translucent head. White with a touch of blue looks most like lightning."),
("📐 MPU6050 motion sensor", "An accelerometer and gyroscope on one small board, I²C address 0x68.", "Tells which way the hammer points and feels strikes."),
("🔊 DFPlayer Mini + microSD + 3 W 4–8 Ω speaker", "A tiny MP3 player board with a built-in amplifier.", "Plays your own rumble, thunder and power-up sounds. Find free thunder recordings on a sound effects site, or record a sheet of thin metal being shaken."),
("🔋 2 × 18650 Li-ion in a holder with a protection board, or a slim USB power bank", "Your power, in the handle.", "The flashes and speaker draw bursts of current. A power bank is the easy, safe option."),
("🧲 (Optional) 12 V electromagnet (about 25 kg hold), logic-level MOSFET (IRLZ44N), 1N4007 diode, 12 V boost board or supply, steel plate", "A coil that grips a steel plate while powered.", "For the 'only you can lift it' trick. Keep it low voltage and switched by a MOSFET."),
("👆 (Optional) R503 fingerprint sensor", "A round sensor that stores fingerprints inside itself and reports a match over serial.", "Releases the magnet only for your finger."),
]

simsec = [
st("Open a XIAO ESP32-S3 in Wokwi", '<p>Go to <a href="https://wokwi.com/projects/new/esp32-s3" target="_blank" rel="noopener">wokwi.com/projects/new/esp32-s3</a> and add <strong>Adafruit NeoPixel</strong> and <strong>Adafruit MPU6050</strong>.</p>'),
st("Paste the circuit", code("🔌 diagram.json", "hammer-diagram.json") + '<p class="check"><strong>✅ Done when:</strong> A 16-LED ring (the hammer head), an MPU6050, a STRIKE button and a buzzer.</p>'),
st("Paste the code and run", code("⌨️ sketch.ino (online and real hammer)", "hammer.ino") + '<p class="check"><strong>✅ Done when:</strong> A power-up tone, a quick bolt, then a dark blue flicker with a random bolt every few seconds. The Serial Monitor says <code>CALM</code>.</p>'),
st("Raise it", '<p>Click the MPU6050 and drag its <strong>X acceleration</strong> slider to about +1 g (9.8 m/s²), then leave it.</p><p class="check"><strong>✅ Done when:</strong> Half a second later: <code>RAISED</code>, a low rumble tone, and bolts every second or so. Drag X back to 0 and it calms down.</p>'),
st("Strike", '<p>Press STRIKE.</p><p class="check"><strong>✅ Done when:</strong> <code>STRIKE</code>, a thunder tone, and the whole head flashes 4 times. After 1.5 seconds it\'s calm again.</p><p class="why">🤔 <strong>Why a button online?</strong> A real strike is a jolt that lasts a few milliseconds. Sliders can\'t make one, so the button pretends to.</p>'),
st("Understand the code (the why)", whys(WHY, '<p>Every part of the program, and why it\'s written that way.</p>') + '<p class="check"><strong>✅ Done when:</strong> Test yourself: what would make the storm wilder while raised? Find the two numbers to change.</p>'),
st("Make it yours", '<p>Make the lightning purple-white, and make a strike while raised set off a bigger, longer bolt than a strike while calm.</p><p class="check"><strong>✅ Done when:</strong> Both work.</p>'),
]

realsec = [
st("Know your parts", parts(PARTS, '<p>What each part is and why it\'s here.</p>')),
st("Get the parts", table(["Part", "About"], [
  ["16 NeoPixels (strip or ring)", "£4–8"],
  ["MPU6050 breakout", "£3–5"],
  ["DFPlayer Mini, microSD card, 3 W speaker", "£6–10"],
  ["Slim USB power bank (or 18650s + protected holder)", "£10–15"],
  ["Translucent PETG / white filament, PVC pipe or dowel for the handle", "£10–15"],
  ["Optional lock: electromagnet, MOSFET, diode, 12 V supply, steel plate, R503 sensor", "£25–35"]]) + '<p class="muted">About £35–55 without the lock, £60–90 with it.</p>'),
st("Wire the head, sensor and sound", table(["From", "To"], [
  ["NeoPixels DIN", "330 Ω → <strong>D2</strong>"],
  ["NeoPixels + / −", "<strong>5V</strong> / <strong>GND</strong> (with a 1000 µF capacitor across them)"],
  ["MPU6050 VCC / GND / SDA / SCL", "<strong>3V3</strong> / <strong>GND</strong> / <strong>D4</strong> / <strong>D5</strong>"],
  ["DFPlayer VCC / GND", "<strong>5V</strong> / <strong>GND</strong>"],
  ["DFPlayer TX", "<strong>D7</strong>"],
  ["DFPlayer RX", "1 kΩ → <strong>D6</strong>"],
  ["DFPlayer SPK1 / SPK2", "speaker"]]) +
  '<p>Copy your three MP3s to the SD card as 0001.mp3 (rumble), 0002.mp3 (crack), 0003.mp3 (power-up). Install <strong>DFRobotDFPlayerMini</strong>, set <code>ONLINE_PROTOTYPE</code> to 0 and upload.</p><p class="check"><strong>✅ Done when:</strong> The power-up sound plays and the head flickers. Point the MPU6050\'s x arrow up for a second: rumble and a building storm. Tap the sensor board firmly on the table: thunder.</p><p class="hint">💡 Strikes trigger too easily or never? Change <code>STRIKE_G</code>. Raised the wrong way round? The x arrow on the board must point towards the head.</p>'),
st("The 'worthy' lock (optional)", table(["From", "To"], [
  ["12 V +", "electromagnet +"],
  ["Electromagnet −", "MOSFET <strong>drain</strong>"],
  ["MOSFET <strong>source</strong>", "12 V − and XIAO <strong>GND</strong> (join the grounds)"],
  ["XIAO <strong>D9</strong>", "100 Ω → MOSFET <strong>gate</strong>, plus 10 kΩ gate → GND"],
  ["1N4007 diode", "across the magnet, stripe to 12 V +"],
  ["R503 TX / RX", "<strong>D0</strong> / <strong>D1</strong> (and 3V3, GND)"]]) +
  '<p>Enrol your fingerprint with the Adafruit Fingerprint library\'s "enroll" example first. Then install the library, set <code>HAS_LOCK 1</code> and upload.</p><p class="check"><strong>✅ Done when:</strong> The magnet grips the plate; anyone else\'s finger does nothing; yours releases it for 5 seconds with a burst of lightning.</p><p class="warn">⚠️ Keep fingers out from between the magnet and the plate, and keep strong magnets away from anyone with a pacemaker. Unplugging the power always releases it.</p>'),
]

buildsec = [
st("Design the hammer", '<p>Design your own hammer in Fusion: a hollow head (about 20 × 12 × 12 cm) with translucent panels or a translucent shell, a handle 30–40 cm long, and a removable pommel for the switch and charging. Put the speaker behind a grille in one face of the head.</p>'),
st("Print and assemble", '<p>Print the head in parts with thin walls (2–3 perimeters), in translucent PETG or white PLA so the lightning shows through. Run the LEDs around the inside, the MPU6050 flat in the handle with its x arrow pointing to the head, and the power bank in the handle.</p><p class="check"><strong>✅ Done when:</strong> The lightning shows through the head, and the whole hammer is light enough to hold up for a minute.</p>'),
st("Finish and safety", '<p>Paint the non-glowing parts a dark metal (black base, silver dry-brushed), and wrap the handle in faux leather or grip tape.</p><p class="warn">⚠️ It\'s a prop: never swing it at or near people, and only "strike" soft things like your palm or a cushion. A strike on a hard surface can crack the print.</p><p class="check"><strong>✅ Done when:</strong> It survives an evening of being raised and gently struck.</p>'),
]

MORE = '''<h2>💡 What else you can do with it</h2>
<ul>
<li><strong>Summon:</strong> press a button on your wrist and the hammer's storm builds faster and faster, as if it's coming to you.</li>
<li><strong>Room storm:</strong> raising the hammer sends a message to Home Assistant, which flashes your smart bulbs in time with the lightning.</li>
<li><strong>Spin it:</strong> use the gyroscope to detect the hammer spinning in your hand and play a whirling wind sound.</li>
<li><strong>Linked armour:</strong> a strike sends a flash over ESP-NOW to your <a href="reactor.html">chest reactor</a> and <a href="gem-gauntlet.html">gauntlet</a>.</li>
</ul>
<section class="challenge"><h2>🏆 Challenges (no hints)</h2><ul>
<li>Make bigger strikes make brighter, longer flashes.</li>
<li>Let a second enrolled fingerprint (a friend's) release it too, with a different sound.</li>
<li>Add a battery-low warning: the lightning turns red now and then.</li></ul></section>'''

HOWTO = '''<h2>What it does</h2>
<ul>
<li>The head flickers with a dark storm and random lightning bolts.</li>
<li>Raise it overhead: a rumble, and the storm builds with bolts every second.</li>
<li>Strike: a thunder crack and lightning across the whole head.</li>
<li>Optional: an electromagnet holds it to a steel plate, and only your fingerprint releases it.</li>
</ul>
<p class="muted">Time: an evening online, then 3–5 weekends. Cost: about £35–90.</p>'''

page("storm-hammer.html", "Storm hammer", "guide.html?p=storm-hammer", "Storm hammer guide",
     "Exact build · 🦾 Armour & props",
     "A war hammer prop that crackles with lightning and rumbles with thunder when you raise it or strike, with an optional fingerprint lock. Prototype it in Wokwi first, then build it.",
     HOWTO,
     [("💻 Part A: Prototype it online (free, no parts)", "", simsec),
      ("🔧 Part B: Make the electronics", "", realsec),
      ("🔨 Part C: Build the hammer", "", buildsec)],
     MORE, "storm-hammer")
print("steps", S.n)
