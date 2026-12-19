from lib import *
S = Steps(); st = S.step

WHY = [
("One sketch, many boards", 'const char *NAME = "hall";\nconst bool HAS_SENSOR = true, HAS_KNOCKER = true, ...;\nconst char *LISTEN_TO[] = { "hall" };',
 "Every board in the house runs the same program. You only change the settings at the top: the board's name, what's plugged into it, and which sensors its effects answer. A sensor-only board in the hall and an effect-only board in a cupboard become a team: when the hall sensor sees someone, the cupboard knocks. Changing who answers whom is just editing a list."),
("Telling every board", 'Msg m = { { \'G\', \'H\', \'S\', \'T\' }, "" };\nesp_now_send(BROADCAST, (uint8_t *)&m, sizeof(m));',
 "When a sensor board sees someone arrive, it broadcasts a tiny message over ESP-NOW: four magic letters and its name. Every board hears it; each checks whether that name is in its <code>LISTEN_TO</code> list. ESP-NOW needs no Wi-Fi router, so the ghost works anywhere, and the magic letters mean other ESP-NOW gadgets in the house are ignored."),
("Only the moment someone arrives", "if (seen && !wasSeen) { ... }",
 "A PIR sensor stays HIGH the whole time someone is moving in front of it. Reacting every loop would send hundreds of messages. Comparing with last time (<code>wasSeen</code>) catches just the moment it changes from nobody to somebody: an 'edge'."),
("Rarely is scarier", "pending = roll < 40 ? 0 : roll < 80 ? 1 : roll < 95 ? 2 : 3;",
 "A dice roll from 0 to 99 decides: 40% nothing at all, 40% a knock, 15% a whisper, 5% both. People quickly learn a pattern ('it knocks when I walk past'), and then it's not scary. Doing nothing most of the time, plus a random 1–4 second delay before answering, keeps them guessing. The cooldown (3 minutes) stops it becoming annoying."),
("Effects as bits", "if (pending & 1) knock(...);\nif (pending & 2) whisper();",
 "<code>pending</code> is 1 for a knock, 2 for a whisper and 3 for both. In binary those are 01, 10 and 11, so <code>&amp; 1</code> asks 'is the knock bit on?' and <code>&amp; 2</code> asks about the whisper bit. 3 has both bits on, so both happen. It's a compact way to store several yes/no choices in one number."),
("Short pulses for the solenoid", "digitalWrite(KNOCK_PIN, HIGH); delay(30); digitalWrite(KNOCK_PIN, LOW);",
 "A push-pull solenoid is a coil that snaps a metal plunger out when powered. 30 ms is enough for a sharp knock. Holding it on longer does nothing useful and makes the coil hot. The MOSFET does the heavy switching; the diode across the coil soaks up the voltage spike when it turns off."),
("A true random start", "randomSeed(esp_random());",
 "<code>random()</code> isn't really random: it follows a long sequence that starts in the same place every power-up unless you 'seed' it. <code>esp_random()</code> uses the radio's background noise, which is genuinely unpredictable, so every boot behaves differently."),
]

PARTS = [
("🧠 2–4 ESP32-C6 boards (your Super Mini, plus cheap extras) or XIAOs", "One per hiding place.", "ESP-NOW links them without a router. Any ESP32 with ESP-NOW works."),
("👀 PIR motion sensor (HC-SR501 or AM312) or LD2410 radar", "Notices people moving nearby. Output goes HIGH when someone's there.", "PIR is cheap and easy. The LD2410 radar also notices people standing still and can hide behind thin wood."),
("🚪 Push-pull solenoid, 5 V or 12 V (small, about 10 mm stroke)", "A coil that snaps a plunger out when powered.", "Taps the inside of a door, cupboard or panel: the knock."),
("⚡ Logic-level MOSFET (IRLZ44N or AO3400) + 1N4007 diode + 10 kΩ", "A switch the board's 3.3 V pin can turn on.", "The solenoid needs far more current than a pin can give."),
("🔊 DFPlayer Mini + microSD + small speaker", "Plays MP3s.", "Your whispers, sighs and creaks. Record them yourself on your phone."),
("🌬️ (Optional) small 5 V blower fan", "Puffs air.", "A sudden cool breath on someone's neck, from a vent near the sensor."),
("🔋 USB power banks or USB chargers", "Power for each hidden board.", "Lets you hide boards anywhere there's no socket."),
]

simsec = [
st("Open a XIAO ESP32-S3 in Wokwi", '<p>Go to <a href="https://wokwi.com/projects/new/esp32-s3" target="_blank" rel="noopener">wokwi.com/projects/new/esp32-s3</a>. No libraries needed online.</p>'),
st("Paste the circuit", code("🔌 diagram.json", "ghost-diagram.json") + '<p class="check"><strong>✅ Done when:</strong> A PIR motion sensor, an orange KNOCK LED and a cyan BREATH LED (standing in for the solenoid and fan), a SLEEP button and a buzzer (whispers).</p>'),
st("Paste the code and run", code("⌨️ sketch.ino (online and every real board)", "ghost.ino") + '<p class="check"><strong>✅ Done when:</strong> <code>Ghost \'hall\' is awake</code>.</p>'),
st("Walk past", '<p>Click the PIR sensor and press its motion button (it simulates someone walking past). Watch the Serial Monitor. Do it several times, waiting 15 seconds between.</p><p class="check"><strong>✅ Done when:</strong> Each time, the ghost chooses: sometimes nothing, often a knock (the orange LED flickers with low clicks), sometimes a whisper (a hiss, then the cyan "breath" LED for 1.5 s). It never answers straight away.</p><p class="why">🤔 <strong>Why does it sometimes ignore you completely?</strong> Find the dice roll in <code>consider()</code>.</p>'),
st("Send the ghost to sleep", '<p>Press SLEEP, then trigger the PIR.</p><p class="check"><strong>✅ Done when:</strong> "The ghost sleeps", and nothing happens until you press SLEEP again.</p>'),
st("Understand the code (the why)", whys(WHY, '<p>Every part of the program, and why it\'s written that way.</p>') + '<p class="check"><strong>✅ Done when:</strong> Test yourself: change the odds so it knocks every time. Which numbers do you change?</p>'),
st("Make it yours", '<p>Add a "creak" effect (a slow falling tone online) with 10% odds, and make the ghost twice as likely to act after dark (pretend with a button for now).</p><p class="check"><strong>✅ Done when:</strong> Both work.</p>'),
]

realsec = [
st("Know your parts", parts(PARTS, '<p>What each part is and why it\'s here.</p>')),
st("Get the parts", table(["Part", "About"], [
  ["2–3 extra ESP32-C6 Super Mini boards", "£4–6 each"],
  ["2 × PIR sensors (AM312 is tiny)", "£2–4 each"],
  ["Small push-pull solenoid + MOSFET + diode + resistors", "£5–8"],
  ["DFPlayer Mini, microSD, small speaker", "£6–8"],
  ["Small 5 V blower fan (optional)", "£3–5"],
  ["USB power banks or chargers, cables", "£5–15"]]) + '<p class="muted">About £25–50.</p>'),
st("Plan your haunting", '<p>Draw a plan of the room or hall. Mark where people walk (sensor boards) and where the effects should come from: <em>somewhere else</em>, ideally behind them or in the next room. Give each board a name. For each effect board, write which sensors it answers.</p><p class="check"><strong>✅ Done when:</strong> A plan like: "hall" (sensor) → "cupboard" knocks; "stairs" (sensor) → "landing" whispers.</p>'),
st("Build a sensor board", table(["From", "To"], [
  ["PIR VCC / GND", "<strong>5V</strong> / <strong>GND</strong>"],
  ["PIR OUT", "<strong>D0</strong> (or your board\'s GPIO)"]]) +
  '<p>Set <code>ONLINE_PROTOTYPE 0</code>, <code>NAME</code> to the sensor\'s name, <code>HAS_SENSOR</code> true and the others false. Upload.</p>'),
st("Build an effect board", table(["From", "To"], [
  ["Solenoid +", "solenoid supply + (5 V or 12 V)"],
  ["Solenoid −", "MOSFET <strong>drain</strong>"],
  ["MOSFET <strong>source</strong>", "GND (shared with the board)"],
  ["<strong>D1</strong>", "100 Ω → MOSFET gate, 10 kΩ gate → GND"],
  ["1N4007", "across the solenoid, stripe to +"],
  ["DFPlayer TX / RX", "<strong>D7</strong> / 1 kΩ → <strong>D6</strong>"],
  ["Fan (optional)", "through a second MOSFET on <strong>D2</strong>"]]) +
  '<p>Put your whisper MP3s on the SD card as 0001.mp3, 0002.mp3 and so on, and set <code>WHISPERS</code>. Set <code>NAME</code>, the <code>HAS_</code> settings and <code>LISTEN_TO</code>. Install DFRobotDFPlayerMini and upload.</p><p class="check"><strong>✅ Done when:</strong> Walk past the sensor board: a few seconds later (sometimes), the effect board knocks or whispers.</p><p class="hint">💡 Nothing at all? Open both Serial Monitors. The effect board should print "Someone near hall..." when the sensor fires. If not, check <code>LISTEN_TO</code> spells the name exactly the same.</p>'),
]

buildsec = [
st("Hide everything", '<p>Hide the boards in boxes, behind books or skirting, or inside an old USB charger case. Mount the solenoid so its plunger taps the inside of a cupboard door or a hollow panel: test a few spots for the deepest knock. Point PIR sensors along the path people walk.</p><p class="check"><strong>✅ Done when:</strong> Nobody can spot any of it from where they walk.</p>'),
st("Tune it", '<p>Watch people (with their permission) or walk through yourself. If it\'s too frequent, raise the "nothing" odds or the cooldown. If people miss it, put effects closer to the path.</p><p class="check"><strong>✅ Done when:</strong> It surprises people, but doesn\'t get annoying.</p>'),
st("Haunt kindly", '<ul><li>Only haunt people who enjoy it. Never use it on anyone who might be genuinely frightened, or with a heart condition.</li><li>Keep cables and boxes out of walkways so nobody trips in the dark.</li><li>Tell people afterwards: the reveal is half the fun.</li><li>Keep the SLEEP button (or unplug) for when the fun is over.</li></ul>'),
]

MORE = '''<h2>💡 What else you can do with it</h2>
<ul>
<li><strong>Follow them:</strong> if people trigger sensors in order down a hall, the effects get closer and more frequent.</li>
<li><strong>Phone control:</strong> one board serves a web page with a sleep switch and buttons to trigger each effect by hand.</li>
<li><strong>Flicker the lights:</strong> send a message to Home Assistant to flicker a smart bulb when the ghost knocks.</li>
<li><strong>Link the portrait:</strong> the <a href="haunted-portrait.html">haunted portrait</a> stares while the ghost whispers.</li>
<li><strong>Footsteps:</strong> a vibration motor under a floorboard or stair, pulsing like slow footsteps.</li>
</ul>
<section class="challenge"><h2>🏆 Challenges (no hints)</h2><ul>
<li>Make the ghost more active between 9 pm and midnight (get the time from the internet).</li>
<li>Count how many people each sensor has seen today and print it on a web page.</li>
<li>Make two effect boards answer the same sensor, one after the other, so the sound "moves".</li></ul></section>'''

HOWTO = '''<h2>What it does</h2>
<ul>
<li>Hidden sensors notice people walking past.</li>
<li>Somewhere else (behind them, in a cupboard, in the next room) a knock, a whisper or a cold breath answers.</li>
<li>It's random and rare, so nobody can work out the pattern.</li>
</ul>
<p class="muted">Time: an evening online, then 2–3 weekends. Cost: about £25–50.</p>'''

page("wall-ghost.html", "Ghost in the walls", "guide.html?p=wall-ghost", "Ghost in the walls guide",
     "Exact build · 🦇 Goth",
     "Hidden sensors notice people, and knocks, whispers and cold breaths answer from somewhere else. Prototype the ghost's brain in Wokwi, then hide boards around the house.",
     HOWTO,
     [("💻 Part A: Prototype it online (free, no parts)", "", simsec),
      ("🔧 Part B: Make the boards", "", realsec),
      ("👻 Part C: Haunt the house", "", buildsec)],
     MORE, "wall-ghost")
print("steps", S.n)
