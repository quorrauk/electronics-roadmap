from lib import *
S = Steps(); st = S.step

WHY = [
("Two seconds at a time", "const int RATE = 50, WINDOW = 100;   // 50 readings a second, judged every 2 seconds",
 "One reading tells you nothing: a single number can't show walking or scratching. So the tag collects 100 readings (2 seconds at 50 a second) into a 'window', then looks at the whole window at once. Two seconds is long enough to see a rhythm, and short enough to catch a quick shake."),
("Total movement, whichever way it points", "g = sqrt(x*x + y*y + z*z) / 9.81;",
 "A collar twists round your pet's neck, so you never know which way the sensor faces. Pythagoras on all three axes gives the total acceleration, which doesn't care about direction. Sitting still it's 1 g (just gravity); moving makes it swing above and below 1."),
("How much it wobbles", "float wobble = sqrt(var / WINDOW);   // standard deviation",
 "The standard deviation measures how far the readings spread from their average. Asleep: almost none (under 0.05 g). Walking: a gentle 0.2 g. Zoomies: well over 0.5 g. It's the single most useful number in activity tracking, and fitness bands use the same idea to count your steps."),
("How fast it wiggles", "if ((mag[i] - mean) * (mag[i - 1] - mean) < 0) crossings++;\nfloat hz = crossings / 2.0 / seconds;",
 "Each time the signal crosses its average line, the two readings either side are on opposite sides, so their product is negative. Two crossings make one full wiggle, so crossings ÷ 2 ÷ seconds is the frequency in hertz. Walking is about 2 Hz; scratching with a back leg is a fast 6–10 Hz with small movements. That's how the code tells scratching from walking, even though both wobble about the same."),
("Spinning for shakes", "degPerSec = sqrt(gx*gx + gy*gy + gz*gz) * 180 / PI;\nif (peakSpin > 400) return SHAKE;",
 "The gyroscope measures how fast the sensor rotates. A wet-dog shake twists the whole body back and forth at over 400° a second; nothing else a pet does comes close. The order of the rules matters: shake is checked before zoomies, because a shake also wobbles a lot."),
("Only believe it twice", "if (now == candidate && now != last) { ... }",
 "A single window can be a fluke: a stumble looks like zoomies for a moment. So the tag only speaks when two windows in a row agree, and only when the activity has changed. That stops the base saying 'I HAVE NO BRAKES' every two seconds during a run."),
("The pretend pet", "float wave[] = { 0, 0.3f * sinf(2 * PI * 2 * t), 1.1f * sinf(2 * PI * 3 * t), ... };",
 "Wokwi's motion sensor only has sliders, which can't move at 8 Hz. So online, the knob picks an activity and the code makes up movement that looks like it: a sine wave with the right size and speed for each, plus a little random noise. The real classifier then judges it, so you're testing the same rules that will run on the collar."),
]

PARTS = [
("🐾 Seeed XIAO ESP32-C6 (the tag)", "A tiny ESP32 with a battery charger.", "Reads the motion sensor, guesses the activity, and radios it to the base."),
("📐 MPU6050 (the smallest breakout you can find) or an LSM6DS3", "An accelerometer and gyroscope.", "Feels every move your pet makes. A XIAO nRF52840 Sense has one built in, but needs different code."),
("🔋 100–150 mAh LiPo", "A tiny cell.", "Keep the whole tag under about 3% of your pet's weight, and under 15 g for a cat."),
("🔊 The base: any ESP32 + DFPlayer Mini + microSD + speaker", "Sits near you, on a shelf.", "The voice lives here, not on the collar, so your pet isn't startled by a voice right by its ear."),
("🎙️ Your recorded lines", "MP3s you record on your phone, in silly voices.", "Name them by activity: <code>/mp3/0011.mp3</code> to <code>0013.mp3</code> for resting, <code>0021</code>–<code>0023</code> walking, <code>0031</code>–<code>0033</code> zoomies, <code>0041</code>–<code>0043</code> shake, <code>0051</code>–<code>0053</code> scratch."),
]

simsec = [
st("Open a XIAO ESP32-S3 in Wokwi", '<p>Go to <a href="https://wokwi.com/projects/new/esp32-s3" target="_blank" rel="noopener">wokwi.com/projects/new/esp32-s3</a> and add <strong>Adafruit MPU6050</strong>, <strong>Adafruit SSD1306</strong> and <strong>Adafruit GFX Library</strong>.</p>'),
st("Paste the circuit", code("🔌 diagram.json", "translator-diagram.json") + '<p class="check"><strong>✅ Done when:</strong> A small screen (standing in for the base\'s voice), a PET IS... knob and a buzzer.</p>'),
st("Paste the code and run", code("⌨️ sketch.ino (online, the tag and the base)", "translator.ino") + '<p class="check"><strong>✅ Done when:</strong> Every 2 seconds the Serial Monitor prints a line like <code>wobble 0.01 g, 11.2 Hz, spin 6 deg/s -> RESTING</code>. After two agreeing windows, the screen shows RESTING and a silly line.</p>'),
st("Make your pet do things", '<p>Turn the knob slowly through its five zones, waiting about 5 seconds in each.</p><p class="check"><strong>✅ Done when:</strong> WALKING (about 0.2 g at 2 Hz), ZOOMIES (big wobble), SHAKE (spin over 400°/s), SCRATCH (small and fast, about 8 Hz). Each gets its own line on the screen.</p>'),
st("Understand the code (the why)", whys(WHY, '<p>Every part of the program, and why it\'s written that way.</p>') + '<p class="check"><strong>✅ Done when:</strong> Test yourself: walking is 0.21 g. What would happen if you changed the zoomies rule to <code>wobble &gt; 0.2</code>? Predict, then try.</p>'),
st("Make it yours", '<p>Write your own three lines for each activity. Then add a sixth activity, DIGGING (medium wobble at about 4 Hz), with its own pretend wave and rule.</p><p class="check"><strong>✅ Done when:</strong> Your pretend pet digs, and the classifier recognises it.</p>'),
]

realsec = [
st("Know your parts", parts(PARTS, '<p>What each part is and why it\'s here.</p>')),
st("Get the parts", table(["Part", "About"], [
  ["Seeed XIAO ESP32-C6", "£5–7"],
  ["Small MPU6050 or LSM6DS3 breakout", "£3–6"],
  ["100–150 mAh LiPo", "£4"],
  ["DFPlayer Mini, microSD, small speaker (base)", "£6–8"],
  ["Any ESP32 for the base (your C6 Super Mini)", "you have one"],
  ["Tag case, break-away collar", "£5"]]) + '<p class="muted">About £20–35.</p>'),
st("Build the tag", table(["From", "To"], [
  ["MPU6050 VCC / GND", "XIAO C6 <strong>3V3</strong> / <strong>GND</strong>"],
  ["MPU6050 SDA / SCL", "XIAO C6 <strong>D4</strong> / <strong>D5</strong>"],
  ["LiPo", "the XIAO\'s BAT+ / BAT− pads (check polarity three times)"]]) +
  '<p>Set <code>ONLINE_PROTOTYPE 0</code> and <code>ROLE_TAG 1</code>. Upload with the Serial Monitor open.</p><p class="check"><strong>✅ Done when:</strong> Hold it still: RESTING. Walk with it in your hand: WALKING. Shake it hard: SHAKE.</p>'),
st("Build the base", table(["From", "To"], [
  ["DFPlayer VCC / GND", "<strong>5V</strong> / <strong>GND</strong>"],
  ["DFPlayer TX", "<strong>D7</strong> (or your board\'s RX GPIO)"],
  ["DFPlayer RX", "1 kΩ → <strong>D6</strong>"],
  ["DFPlayer SPK1 / SPK2", "speaker"]]) +
  '<p>Record your lines and copy them into a folder called <code>mp3</code> on the SD card with the numbered names above. Set <code>ROLE_TAG 0</code> and upload to the base.</p><p class="check"><strong>✅ Done when:</strong> Shake the tag: a few seconds later the base says one of your shake lines.</p>'),
st("Tune it on your pet", '<p>Fit the tag, plug the tag into a laptop on a long cable (or log to the Serial Monitor over a short walk), and watch the wobble, Hz and spin numbers while your pet naps, walks, runs and scratches. Adjust the thresholds in <code>classify()</code> to fit your pet.</p><p class="check"><strong>✅ Done when:</strong> At least four activities are right most of the time.</p><p class="hint">💡 Small pets move faster and smaller than big dogs, so their numbers differ. That\'s normal: every pet needs its own tuning.</p>'),
]

buildsec = [
st("Make the tag pet-ready", '<p>Fit the tag in a small, rounded, splash-proof case on a break-away collar. Weigh it: under about 3% of your pet\'s weight, and under 15 g for a cat. Introduce it slowly with treats, and check the neck for rubbing every few days.</p><p class="check"><strong>✅ Done when:</strong> Your pet ignores it after a day or two.</p>'),
st("Place the base", '<p>Put the base where you\'ll hear it but your pet won\'t be startled: on a shelf in the living room, not by its bed or bowl. Keep the volume low.</p><p class="check"><strong>✅ Done when:</strong> It makes you laugh, and your pet doesn\'t react to it.</p>'),
]

MORE = '''<h2>💡 What else you can do with it</h2>
<ul>
<li><strong>Teach a real model:</strong> record labelled data, train a small motion model with Edge Impulse (like Step 19's gesture build) and replace the rules.</li>
<li><strong>Daily report:</strong> count minutes of each activity and show a chart on a web page: "Today: 9 h napping, 3 zoomies".</li>
<li><strong>Your phone as the base:</strong> send the activity to Home Assistant and have your phone speak the line.</li>
<li><strong>Combine with the distance collar:</strong> one tag for both, the <a href="pet-collar.html">pet distance collar</a>.</li>
<li><strong>Bark detector:</strong> add a tiny microphone and give barks their own lines.</li>
</ul>
<section class="challenge"><h2>🏆 Challenges (no hints)</h2><ul>
<li>Never say the same line twice in a row.</li>
<li>Make the tag sleep between windows to make the battery last twice as long.</li>
<li>Add a 'quiet hours' setting when the base stays silent.</li></ul></section>'''

HOWTO = '''<h2>What it does</h2>
<ul>
<li>A tiny tag on the collar feels how your pet moves and guesses: resting, walking, zoomies, shaking or scratching.</li>
<li>It radios the guess to a base near you, which plays a silly line in a voice you recorded.</li>
<li>Just for fun: it reads movement, not thoughts.</li>
</ul>
<p class="muted">Time: an evening online, then 2 weekends. Cost: about £20–35.</p>'''

page("pet-translator.html", "Pet 'translator' collar", "guide.html?p=pet-translator", "Pet translator guide",
     "Exact build · 🐾 Pet tech",
     "A collar tag that recognises what your pet is up to from how it moves, and a base that says something silly about it. Prototype the activity recogniser in Wokwi with a pretend pet, then build the tag and the base.",
     HOWTO,
     [("💻 Part A: Prototype it online (free, no parts)", "", simsec),
      ("🔧 Part B: Make the tag and the base", "", realsec),
      ("🐾 Part C: Make it pet-ready", "", buildsec)],
     MORE, "pet-translator")
print("steps", S.n)
