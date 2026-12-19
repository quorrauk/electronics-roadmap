from lib import *
S = Steps(); st = S.step

WHY = [
("Asking a website for the weather", 'snprintf(url, ..., "https://api.open-meteo.com/v1/forecast?latitude=%.2f&longitude=%.2f&hourly=weather_code&forecast_hours=%d", ...);',
 "An API is a web address made for programs instead of people. Everything after the <code>?</code> is your question: where you are, what you want (the hourly weather code), and for how many hours. <code>snprintf</code> fills your numbers into the <code>%.2f</code> and <code>%d</code> gaps. Paste a finished address into your browser and you'll see exactly what the cloud sees."),
("Reading the answer (JSON)", 'deserializeJson(doc, body);\ndoc["hourly"]["weather_code"][i].as<int>()',
 "The answer is JSON: text laid out as named boxes inside boxes. ArduinoJson turns it into something you can look things up in, like folders: the <code>hourly</code> box, then its <code>weather_code</code> list, then item <code>i</code>. <code>.as&lt;int&gt;()</code> says 'give it to me as a whole number'. Almost every online service answers in JSON, so this skill carries to bus times, space weather or sports scores."),
("The worst weather wins", "for (...) worst = max(worst, code);",
 "Open-Meteo's weather codes get bigger as the weather gets worse: 0 is clear sky, 61 is rain, 95 is a thunderstorm. So the biggest code in the next 6 hours is the most dramatic weather coming, which is the one worth knowing about. <code>fromCode()</code> then sorts the codes into your five moods."),
("Falling rain", "drop[s] += 0.15 + s * 0.03;\nfloat dist = drop[s] - d;   // how far behind the drop this LED is",
 "Each strand has one raindrop whose position is a number that grows a little every frame, so it moves down. LEDs just behind it glow, fading over 3 LEDs, which makes a tail. Each strand falls at a slightly different speed (the <code>s * 0.03</code>) and restarts after a random pause, so the rain never looks like it's marching in step. Snow uses the same code, much slower and white."),
("Lightning that feels real", "nextBolt = now + (random(0, 3) ? random(100, 250) : random(3000, 8000));",
 "Two times out of three, the next flash comes very soon (0.1–0.25 s), making a quick burst; one time in three there's a long pause (3–8 s). That gives clusters of flashes with quiet gaps, which is how real storms look."),
("Knowing the time", 'configTzTime("GMT0BST,M3.5.0/1,M10.5.0", "pool.ntp.org");',
 "The board has no clock battery, so it asks an internet time server (NTP) for the time. The odd-looking text is the UK's time zone rule: GMT normally, BST (one hour ahead) from the last Sunday in March to the last Sunday in October. <code>getLocalTime</code> then gives you the hour, so the cloud can go dim and silent at night."),
("Be kind to free services", "if (... now - lastFetch > 30UL * 60 * 1000) fetchForecast();",
 "The forecast changes slowly, so the cloud only asks every 30 minutes, not every second. That's polite to a free service, saves power, and means a short Wi-Fi drop doesn't matter: the cloud keeps showing the last forecast. The <code>UL</code> makes the maths use big numbers, because 30 × 60 × 1000 is too big for a small int on some boards."),
]

PARTS = [
("🧠 ESP32-C6 Super Mini (you have one) or a XIAO ESP32-S3", "Any ESP32 with Wi-Fi.", "Fetches the forecast and draws the weather. If you use the Super Mini, change the pin numbers to its GPIO numbers."),
("💡 WS2812B strip, 60 LEDs/m (about 40 LEDs)", "Addressable RGB LEDs.", "16 go inside the cloud; the rest are cut into 3 strands of 8 hanging below for rain."),
("🏮 A round paper lantern (30–40 cm) + a bag of pillow fibre fill", "The cloud's body.", "The fibre spreads the light so the whole cloud glows softly."),
("🧵 Clear tube or fishing line + hot glue", "For the hanging strands.", "Put each 8-LED strand in a clear tube so the rain looks like it's falling from the cloud."),
("🔘 A button and a piezo (or DFPlayer + speaker)", "Try-each-weather button, and thunder.", "The DFPlayer plays a real thunder recording; the piezo is a simple stand-in."),
("🔌 5 V 2 A USB supply", "Power.", "40 LEDs at the brightness used here need about 1 A at most."),
]

simsec = [
st("Open a XIAO ESP32-S3 in Wokwi", '<p>Go to <a href="https://wokwi.com/projects/new/esp32-s3" target="_blank" rel="noopener">wokwi.com/projects/new/esp32-s3</a> and add <strong>Adafruit NeoPixel</strong> and <strong>ArduinoJson</strong>.</p>'),
st("Paste the circuit", code("🔌 diagram.json", "cloud-diagram.json") + '<p class="check"><strong>✅ Done when:</strong> A 16-LED ring (the cloud), three columns of 8 LEDs (the rain strands), a WEATHER button and a buzzer.</p>'),
st("Look up where you are", '<p>Find your town\'s latitude and longitude (search for "your town latitude longitude"). Put them in <code>LATITUDE</code> and <code>LONGITUDE</code>, rounded to 2 decimal places.</p><p class="why">🤔 <strong>Why only 2 decimal places?</strong> 0.01° is about 1 km: plenty for weather, and it doesn\'t pinpoint your house.</p>'),
st("Paste the code and run", code("⌨️ sketch.ino (online and real cloud)", "cloud.ino") + '<p class="check"><strong>✅ Done when:</strong> "Connecting to Wi-Fi....", then <code>Worst code in the next 6 hours: 3 -> CLOUDY</code> (or whatever your real weather is), and the LEDs show it.</p><p class="hint">💡 "Weather error -1": Wi-Fi isn\'t connected yet. Wokwi\'s simulated internet can take a few seconds.</p>'),
st("Try every weather", '<p>Press WEATHER a few times, watching for 10 seconds each.</p><p class="check"><strong>✅ Done when:</strong> SUN (warm gold glow), CLOUDY (patches drifting), RAIN (blue drops running down each strand), SNOW (slow white flakes), STORM (rain, plus bursts of white flashes with a rumble). After 30 seconds it goes back to the live forecast.</p>'),
st("Understand the code (the why)", whys(WHY, '<p>Every part of the program, and why it\'s written that way.</p>') + '<p class="check"><strong>✅ Done when:</strong> Test yourself: paste the forecast address (with your numbers) into a browser. Find the weather codes in the answer.</p>'),
st("Make it yours", '<p>Add a sixth weather, FOG (codes 45 and 48), as a slow, dim white breathing. Then make the sun colour depend on the time of day: orange in the morning, yellow at midday.</p><p class="check"><strong>✅ Done when:</strong> Both work.</p>'),
]

realsec = [
st("Know your parts", parts(PARTS, '<p>What each part is and why it\'s here.</p>')),
st("Get the parts", table(["Part", "About"], [
  ["1 m WS2812B strip, 60 LEDs/m", "£6–10"],
  ["Paper lantern + pillow fibre fill", "£5–8"],
  ["Clear tube or fishing line, hot glue", "£3"],
  ["Button, piezo (or DFPlayer, microSD, speaker)", "£2 (£8)"],
  ["5 V 2 A USB supply, 1000 µF capacitor, 330 Ω resistor", "£6"]]) + '<p class="muted">About £20–30 with a board you have.</p>'),
st("Cut and chain the LEDs", '<p>Cut the strip into one piece of 16 and three pieces of 8, cutting on the copper pads. Join them with short wires, DOUT of each piece to DIN of the next: cloud first, then strand 1, 2 and 3. Join every piece\'s 5V and GND too.</p><p class="check"><strong>✅ Done when:</strong> The arrows printed on the strip all point away from the board, along the whole chain.</p>'),
st("Wire it", table(["From", "To"], [
  ["Board pin for LEDs (D2 on the XIAO)", "330 Ω → strip <strong>DIN</strong>"],
  ["USB 5V / GND", "strip <strong>5V</strong> / <strong>GND</strong> (1000 µF capacitor across them)"],
  ["Board pin for the button (D1)", "button → GND"],
  ["Board pin for the buzzer (D3)", "piezo + ; piezo − → GND"]]) +
  '<p>Put your home Wi-Fi name and password in the code, and upload.</p><p class="check"><strong>✅ Done when:</strong> The same weather as online, from your real forecast.</p><p class="hint">💡 Using the C6 Super Mini? Replace <code>D2</code>, <code>D1</code>, <code>D3</code> with the GPIO numbers you used (e.g. 4, 5, 6).</p>'),
]

buildsec = [
st("Make the cloud", '<ol><li>Coil the 16-LED piece inside the paper lantern, around the middle.</li><li>Glue tufts of fibre fill all over the lantern. Pull it thin in places and thick in others, so the light has depth.</li><li>Hang the three strands below in clear tubes, at slightly different lengths.</li></ol><p class="check"><strong>✅ Done when:</strong> It looks like a cloud with the lights on, and the rain seems to fall from it.</p>'),
st("Hang it up", '<p>Hang it from a ceiling hook with fishing line, with the board in a small box on top and the USB lead running to the wall.</p><p class="warn">⚠️ Keep the LEDs at low brightness inside the fibre, and use a proper USB supply, not a bare battery. Check it doesn\'t get warm after an hour.</p><p class="check"><strong>✅ Done when:</strong> After an hour it shows the right weather and nothing is warm.</p>'),
]

MORE = '''<h2>💡 What else you can do with it</h2>
<ul>
<li><strong>Temperature tint:</strong> the cloud's base colour shifts from blue (cold) to orange (hot) with tomorrow's top temperature (add <code>daily=temperature_2m_max</code>).</li>
<li><strong>Rain alarm:</strong> flash the cloud when rain is due in the next hour, so you take the washing in.</li>
<li><strong>Home Assistant:</strong> make it an ESPHome light so it can also be a normal lamp or a notification light.</li>
<li><strong>Pocket aurora:</strong> the same idea with space weather: fetch the Kp index and show green and purple aurora waves when the northern lights are likely.</li>
<li><strong>Music:</strong> soft rain sounds when it's raining, through a DFPlayer.</li>
</ul>
<section class="challenge"><h2>🏆 Challenges (no hints)</h2><ul>
<li>Show the next 6 hours as a timeline: each strand shows a different 2-hour block.</li>
<li>Add a sunrise glow at your real sunrise time (Open-Meteo has <code>daily=sunrise</code>).</li>
<li>Show wind: make the cloud's light drift faster on windy days.</li></ul></section>'''

HOWTO = '''<h2>What it does</h2>
<ul>
<li>Every 30 minutes, it asks a free weather service for the next 6 hours' forecast where you live.</li>
<li>Sun: a warm glow. Cloud: drifting grey light. Rain: blue drops falling down the strands. Snow: slow white flakes. Storm: lightning flashes and a rumble.</li>
<li>At night it goes dim and silent. A button lets you try every weather.</li>
</ul>
<p class="muted">Time: an evening online, then 1–2 weekends. Cost: about £20–30.</p>'''

page("weather-cloud.html", "Mood weather cloud", "guide.html?p=weather-cloud", "Weather cloud guide",
     "Exact build · ✨ Fun builds",
     "A cloud lamp that shows the real forecast with light: sun, cloud, rain, snow and thunderstorms. Prototype it in Wokwi, which has real internet, then build the cloud.",
     HOWTO,
     [("💻 Part A: Prototype it online (free, no parts)", "", simsec),
      ("🔧 Part B: Make the electronics", "", realsec),
      ("☁️ Part C: Build the cloud", "", buildsec)],
     MORE, "weather-cloud")
print("steps", S.n)
