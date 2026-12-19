from lib import *
S = Steps(); st = S.step

WHY = [
("Moods are a state machine", "enum Mood { IDLE, FOLLOWING, STARING };",
 "The portrait is always in one mood, and each mood decides where the eyes look and how bright they glow. IDLE wanders when nobody's there, FOLLOWING tracks a person, STARING blinks and glows when someone stands still. The arrows between moods are simple questions: is someone there? Have they moved in the last 4 seconds?"),
("Finding the angle to a person", "float personAngle = atan2(px, py) * 180 / PI;",
 "The radar gives each person's position in millimetres: <code>x</code> left or right, <code>y</code> straight out from the wall. <code>atan2(x, y)</code> turns that into the angle between 'straight ahead' and the person, in radians; × 180 ÷ π converts to degrees. A person 1 m to the side and 1 m away is at 45°."),
("Gliding instead of jumping", "eyeAngle += (target - eyeAngle) * 0.12;",
 "Each frame the eyes move 12% of the remaining distance to where they should be. Far away, that's a quick move; close, it's tiny, so they ease in and settle, like real eyes. When nobody's there it's only 3%, a slow, lazy drift. This one line is called 'exponential smoothing', and it also hides the radar's small jitters."),
("Noticing someone stand still", "if (fabs(personAngle - stillAngle) > 6) { stillAngle = personAngle; stillSince = now; }",
 "<code>stillAngle</code> remembers where the person was last time they moved noticeably. If they drift more than 6°, that's movement: reset the clock. If the clock reaches 4 seconds, they've been standing and looking, and that's when the portrait reacts. In STARING, they need to move 10° to break the spell: a bigger gap (hysteresis) so it doesn't flick between moods."),
("The blink and the glow", "lid.write(t > 200 && t < 350 ? LID_SHUT : LID_OPEN);\nglow = t < 400 ? 0 : min(255, (int)(40 + (t - 400) / 4));",
 "<code>t</code> is how long the portrait has been staring. From 0.2 to 0.35 s the lid is shut: one slow blink. The glow goes dark for the blink, then climbs from 40 to full brightness over about a second. <code>analogWrite</code> sets the LED's brightness with PWM (switching it on and off very fast)."),
("Nearest person wins", "long d = (long)x * x + (long)y * y;\nif (d < best) { best = d; px = x; py = y; }",
 "The radar can see up to 3 people. The portrait picks the closest, using distance squared (x² + y²): you don't need the square root just to find which is smallest, and skipping it is faster. <code>long</code> is needed because 5000² is too big for a small int on some boards."),
]

PARTS = [
("🧠 Seeed XIAO ESP32-S3 or XIAO ESP32-C6", "Either of your boards.", "Reads the radar, moves two servos and dims the LEDs."),
("📡 HLK-LD2450 24 GHz radar", "Tracks up to 3 people and reports where each one is, up to about 6 m. Talks over serial at 256,000 baud.", "It can hide completely behind the frame's wood, works in the dark, and sees people standing still."),
("⚙️ 2 × micro servos (SG90 or MG90S)", "Small motors that turn to an angle you choose.", "One turns both eyes; one drops the eyelids."),
("👁️ Eyeballs and a linkage", "Two ping-pong balls or printed spheres, painted, on a printed bar so they turn together.", "Linking them means they always look the same way, with one servo."),
("🔴 2 red LEDs + 100 Ω resistors", "Glow behind the pupils.", "Drill a small hole through each pupil and paint it with translucent red."),
("🖼️ A deep frame and a printed portrait", "An old frame at least 6 cm deep (or add a box behind it).", "Use a portrait you made, or a very old painting that's out of copyright, printed on canvas or thick paper."),
("🔌 5 V 2 A USB supply", "Powers the board and the servos.", "Servos draw bursts of current that a computer's USB port can't always supply."),
]

simsec = [
st("Open a XIAO ESP32-S3 in Wokwi", '<p>Go to <a href="https://wokwi.com/projects/new/esp32-s3" target="_blank" rel="noopener">wokwi.com/projects/new/esp32-s3</a> and add the <strong>ESP32Servo</strong> library.</p>'),
st("Paste the circuit", code("🔌 diagram.json", "portrait-diagram.json") + '<p class="check"><strong>✅ Done when:</strong> Two servos (eyes and lid), a red LED, and two knobs: WHERE (left to right) and HOW FAR. HOW FAR turned all the way down means nobody is there.</p>'),
st("Paste the code and run", code("⌨️ sketch.ino (online and real portrait)", "portrait.ino") + '<p class="check"><strong>✅ Done when:</strong> <code>Mood: IDLE</code>, and every few seconds the eyes servo drifts slowly to a new angle.</p>'),
st("Walk past", '<p>Turn HOW FAR up to about halfway (someone 2.5 m away). Then sweep WHERE from left to right.</p><p class="check"><strong>✅ Done when:</strong> <code>Mood: FOLLOWING</code>; the eyes servo follows the knob smoothly, and the LED glows a little.</p>'),
st("Stop and stare", '<p>Stop turning the knobs and wait.</p><p class="check"><strong>✅ Done when:</strong> After 4 seconds, <code>Mood: STARING</code>: the lid servo snaps shut and opens (a blink) and the LED fades up to full. Move WHERE a lot and it goes back to following.</p>'),
st("Understand the code (the why)", whys(WHY, '<p>Every part of the program, and why it\'s written that way.</p>') + '<p class="check"><strong>✅ Done when:</strong> Test yourself: what does changing 0.12 to 0.5 do? Predict, then try it.</p>'),
st("Make it yours", '<p>Add a second blink 1.5 seconds into staring, and make the eyes glance away quickly then back if someone stares for over 10 seconds.</p><p class="check"><strong>✅ Done when:</strong> Both work.</p>'),
]

realsec = [
st("Know your parts", parts(PARTS, '<p>What each part is and why it\'s here.</p>')),
st("Get the parts", table(["Part", "About"], [
  ["HLK-LD2450 radar", "£10–15"],
  ["2 × SG90/MG90S servos", "£4–8"],
  ["2 red LEDs, resistors, wires", "£1"],
  ["Ping-pong balls or printed eyes, printed linkage", "£2"],
  ["Deep picture frame, portrait print", "£5–15"],
  ["5 V 2 A USB power supply", "£5"]]) + '<p class="muted">About £25–45 with a board you have.</p>'),
st("Wire it", table(["From", "To"], [
  ["Servo red / brown", "<strong>5V</strong> / <strong>GND</strong> (both servos)"],
  ["Eyes servo orange", "<strong>D0</strong>"],
  ["Lid servo orange", "<strong>D1</strong>"],
  ["<strong>D2</strong>", "100 Ω → LED + ; LED − → GND (one resistor per LED)"],
  ["Radar 5V / GND", "<strong>5V</strong> / <strong>GND</strong>"],
  ["Radar TX / RX", "<strong>D7</strong> / <strong>D6</strong>"],
  ["A 470 µF capacitor", "across 5V and GND near the servos"]]) +
  '<p>Set <code>ONLINE_PROTOTYPE</code> to 0 and upload.</p><p class="check"><strong>✅ Done when:</strong> Walk across the room in front of the radar: the eyes servo follows you.</p><p class="hint">💡 Eyes go the wrong way? Put a minus sign in front of <code>px</code> in the angle line. Board resets when the servos move? Use a stronger USB supply and the capacitor.</p>'),
st("Find the servo limits", '<p>Before fitting anything, temporarily set the target to fixed values (try 0, then ±20, ±35) and watch where the eyes point. Do the same for <code>LID_OPEN</code> and <code>LID_SHUT</code> once the lids are fitted.</p><p class="check"><strong>✅ Done when:</strong> The eyes never hit the frame and the lids close fully without the servo buzzing (a buzzing servo is straining).</p>'),
]

buildsec = [
st("Make the eyes", '<ol><li>Paint two ping-pong balls (or printed spheres) with irises and pupils. Drill a 3 mm hole through each pupil for the LED.</li><li>Fix each eye on a small pivot, and link them with a bar so they turn together. The eyes servo pushes the bar.</li><li>Make a curved eyelid that the lid servo can swing down over both eyes.</li></ol><p class="check"><strong>✅ Done when:</strong> Moving the bar by hand turns both eyes smoothly, together.</p>'),
st("Make the portrait", '<p>Print your portrait so the eyes are a little bigger than your eyeballs. Cut out the eyes carefully. Mount the print in the frame and fit the eye mechanism behind the holes, so the eyeballs fill them.</p><p class="check"><strong>✅ Done when:</strong> From a few metres away, the eyes look painted until they move.</p>'),
st("Hide the radar", '<p>Mount the radar behind the bottom of the frame, facing the room. Radar passes through thin wood, card and fabric, so it can be completely hidden. Keep metal away from its front.</p><p class="check"><strong>✅ Done when:</strong> The eyes still follow you with the radar hidden.</p>'),
st("Hang it and haunt", '<p>Hang it where people walk past at a few metres (a hallway is perfect), with the USB cable down the wall.</p><p class="check"><strong>✅ Done when:</strong> Someone notices the eyes following them, and jumps when it blinks.</p>'),
]

MORE = '''<h2>💡 What else you can do with it</h2>
<ul>
<li><strong>Up and down too:</strong> add a third servo to tilt the eyes, using the person's distance to look down at near people.</li>
<li><strong>A voice:</strong> a DFPlayer whispers "I see you" when it starts staring.</li>
<li><strong>Use a camera instead:</strong> the XIAO S3 Sense camera with face detection can look at people's faces, not just where they stand.</li>
<li><strong>A whole gallery:</strong> several portraits linked by ESP-NOW all turn to look at the same person.</li>
<li><strong>Link to the ghost in the walls:</strong> when the portrait stares, the ghost knocks somewhere else in the room.</li>
</ul>
<section class="challenge"><h2>🏆 Challenges (no hints)</h2><ul>
<li>When two people are in the room, look from one to the other as if listening to their conversation.</li>
<li>Add a 'sleep' time at night when the eyes close and stay shut.</li>
<li>Make it only stare at people who've walked past three times.</li></ul></section>'''

HOWTO = '''<h2>What it does</h2>
<ul>
<li>A hidden radar finds where people are in the room.</li>
<li>The portrait's eyes glide to follow the nearest person, and wander lazily when nobody's there.</li>
<li>If someone stops and stares for 4 seconds, it blinks slowly and its eyes glow red.</li>
</ul>
<p class="muted">Time: an evening online, then 2–3 weekends. Cost: about £25–45.</p>'''

page("haunted-portrait.html", "Haunted portrait", "guide.html?p=haunted-portrait", "Haunted portrait guide",
     "Exact build · 🦇 Goth",
     "A portrait whose eyes follow you across the room, then blink and glow if you stare back. Prototype the whole thing in Wokwi with two knobs as the person, then hide a radar in the frame.",
     HOWTO,
     [("💻 Part A: Prototype it online (free, no parts)", "", simsec),
      ("🔧 Part B: Make the electronics", "", realsec),
      ("🖼️ Part C: Build the portrait", "", buildsec)],
     MORE, "haunted-portrait")
print("steps", S.n)
