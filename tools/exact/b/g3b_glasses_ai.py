from b.common import *

BUILDS = []

CONSOLE = '<a href="https://platform.claude.com/" target="_blank" rel="noopener">Claude Console</a>'

AI_SERVER = [
 ('Sign in to the Claude API', f'<p>The AI runs on Anthropic\'s servers and is paid per question (a fraction of a penny to a few pence each). It needs a <strong>Claude Console</strong> account, which is separate from a claude.ai account.</p><ol><li>Install Python 3 and then the SDK: <code>pip install anthropic</code>.</li><li>Easiest: install the <code>ant</code> command-line tool and run <code>ant auth login</code>: it signs you in through your browser and the program finds it by itself. Or create an API key in the {CONSOLE} and set it as <code>ANTHROPIC_API_KEY</code>.</li><li>In the Console, set a <strong>monthly spending limit</strong> (for example £5), so a bug can never run up a big bill.</li></ol><p class="check"><strong>✅ Done when:</strong> <code>python -c "import anthropic; print(anthropic.Anthropic().models.list().data[0].id)"</code> prints a model name.</p>'),
 ('Run your home AI server', '<p>Save this as <code>ai-server.py</code> and run <code>python ai-server.py</code>. Your gadgets send it a photo; it asks Claude and sends back a short answer. The key stays on your computer, never on the gadget (anyone who has the gadget could read a key off it).</p>' + codebox('⌨️ ai-server.py', src('ai-server.py')) + '<p>Test it with any photo: <code>curl --data-binary @desk.jpg "http://localhost:8000/ask?mode=describe"</code></p><p class="check"><strong>✅ Done when:</strong> A one-sentence description of your photo. Try <code>mode=objects</code> and <code>mode=read</code> (with a photo of some text).</p>'),
 ('Understand the server', whys([
   ('A server in the middle', 'http.server.ThreadingHTTPServer(("0.0.0.0", 8000), Handler)', 'A tiny web server on your computer. "0.0.0.0" means other devices on your home network can reach it. Find your computer\'s IP address (ipconfig / ifconfig) for the gadget.'),
   ('Sending a photo to Claude', '{"type": "image", "source": {"type": "base64", ...}}', 'Images travel as base64 text inside the request, followed by the question. The model looks at both together.'),
   ('Short answers for a tiny screen', 'SYSTEM = ("... Plain text only, no markdown, as short as possible.")\noutput_config={"effort": "low"}', 'The system prompt sets the style for every answer. Low effort makes it answer quickly, which matters on a gadget.'),
   ('When it says no', 'if response.stop_reason == "refusal": ...\nfallbacks="default"', 'Occasionally a request is declined. <code>fallbacks</code> lets the service retry on a suitable fallback model by itself; if it\'s still declined, the gadget gets a polite message instead of nothing.'),
   ('Errors are normal', 'except anthropic.RateLimitError: ...', 'No internet, too many questions, a server problem: each gets a short message the gadget can show, instead of crashing.')], '<p>What each part does:</p>')),
]

HUD_OPTICS = ('Make the optics', '<ol><li>Cut a 20 × 25 mm piece of <strong>beam-splitter glass</strong> (or clear acrylic: a weaker but usable reflection).</li><li>Mount the OLED above or beside your eye, facing the glass, with the glass at 45° in front of your eye.</li><li>Add a small lens (+5 to +8 dioptre) between the OLED and the glass so the text looks further away and you can focus on it.</li></ol><p class="check"><strong>✅ Done when:</strong> You see the text floating in front of the world, the right way round, and in focus.</p><p class="why">🤔 The glass reflects some light from the screen into your eye and lets most light from the world through. A reflection flips left and right, which is why the code mirrors the screen.</p>')

# ---------------------------------------------------------------- notify-glasses
BUILDS.append(dict(
id='notify-glasses', title='LED notification glasses', meta='🕶️ Smart glasses · Step 23',
lede='Glasses with a tiny LED in the frame that blinks a colour code when your phone gets a notification: green twice for messages, blue for email, red and fast for a call. Home Assistant passes the notification to the glasses over Wi-Fi. Try the blink patterns in Wokwi, then hide the LEDs in a frame.',
does=['Blinks a different colour and pattern for each app.', 'Urgent things (calls) blink both sides, fast.', 'Gets notifications from Home Assistant, which reads them from your phone.', 'Dim enough to notice without dazzling.'],
howto_note='Time: an evening online, 2–3 weekends with parts. Cost: £20–35.',
sim=dict(board='xiao', libs=['Adafruit NeoPixel'], code='notify-glasses.ino',
 parts=[('ring', 'wokwi-led-ring', {'pixels': '2'}, '2 tiny RGB LEDs (one per arm)')],
 wires=[('ring:DIN', 'xiao:D1', 'green'), ('ring:VCC', 'xiao:3V3', 'red'), ('ring:GND', 'xiao:GND', 'black')],
 see='The XIAO and two RGB LEDs.',
 tests=[('Send a notification', '<p>Press ▶. In the Serial Monitor type <code>whatsapp</code> and press Enter. Then try <code>email</code>, <code>calendar</code>, <code>call</code> and <code>banana</code>.</p><p class="check"><strong>✅ Done when:</strong> WhatsApp: the first LED blinks green twice. Email: one blue. Calendar: three amber. Call: both LEDs red, six fast blinks. Anything else: one white blink.</p>')]),
why=[('A table of apps', 'const App APPS[] = { { "whatsapp", 0x00FF30, 2, false }, ... };', 'Every app\'s look is one line of data. Adding an app means adding a line, not writing new code. This "data, not code" habit makes programs much easier to change.'),
 ('Peripheral vision', 'eyes.setPixelColor(0, a.colour);\nif (a.urgent) eyes.setPixelColor(1, a.colour);', 'Your eye notices movement and colour at the edge of your vision well, but not detail. A blink pattern in the corner is easy to notice and doesn\'t block your view. Both sides means "look now".'),
 ('A tiny web server', 'server.on("/notify", ...)  // http://192.168.1.50/notify?app=whatsapp', 'The glasses listen on your Wi-Fi. Visiting that address (which is what Home Assistant does) runs the function with the app name. The same trick controls any ESP32 gadget from anything that can open a web address.'),
 ('Saving battery', 'WiFi.setSleep(true);', 'Modem sleep switches the radio off between Wi-Fi beacons, cutting average current from about 100 mA to about 20–30 mA. That\'s the difference between 1 hour and 5 hours on a tiny battery.')],
predict='add Instagram as three purple blinks. What do you add? (One line in APPS, and change NUM_APPS to 5.)',
parts=[('🧠 XIAO ESP32-C6 or ESP32-S3', 'The smallest boards with Wi-Fi.', 'A XIAO nRF52840 uses far less power, but needs Bluetooth instead of Wi-Fi.', '1', '£5–8'),
 ('🌈 2× tiny WS2812 LEDs (2020 size or "WS2812 2020" breakouts) on thin wire', 'Full-colour LEDs just 2 mm across.', '', '2', '£3'),
 ('🔋 100–150 mAh LiPo', '', '', '1', '£4'),
 ('🕶️ Glasses frame (an old frame, or print one with thick arms)', '', '', '1', '£5')],
upload_check='Fill in your Wi-Fi, set <code>ONLINE_PROTOTYPE</code> to 0. Open <code>http://&lt;glasses IP&gt;/notify?app=email</code> in a browser: one blue blink.',
wire_note='<p class="hint">💡 Run the LEDs\' three wires (5V/VCC, data, GND) along the arm with 0.1 mm enamelled or 36 AWG wire. On battery, VCC from the XIAO\'s 3V3 is enough for two dim LEDs.</p>',
real=[('Connect Home Assistant', '<p>Turn on the companion app\'s <strong>Last notification</strong> sensor on your Android phone (app Settings → Companion app → Manage sensors). Then add to <code>configuration.yaml</code> and restart:</p>' + snip('configuration.yaml', 'rest_command:\n  glasses_notify:\n    url: "http://192.168.1.50/notify?app={{ app }}"   # your glasses\' IP') + '<p>Make an automation: <strong>Trigger:</strong> the Last notification sensor changes. <strong>Action:</strong> <code>rest_command.glasses_notify</code> with <code>app: "{{ \'whatsapp\' if \'whatsapp\' in trigger.to_state.attributes.package else \'other\' }}"</code> (add more apps the same way).</p><p class="check"><strong>✅ Done when:</strong> Send yourself a WhatsApp: the glasses blink green twice within a couple of seconds.</p>')],
build=[('Hide it in the frame', '<p>Glue one LED on the inside of each hinge, pointing towards the lens edge (not into your eye: you\'ll see the glow on the lens). Board and battery in a small printed pod on one arm, near your ear, for balance.</p><p class="check"><strong>✅ Done when:</strong> You notice the blink while reading, but people opposite you barely see it.</p>')],
safety=LIPO + ['Keep the LEDs dim and out of your direct line of sight.'],
more=['Show <strong>who</strong> is calling with a colour per person.', 'Blink when your <strong>timer</strong> ends or the <strong>washing</strong> is done.', 'Add a <strong>tiny buzzer</strong> in the arm.', 'Upgrade to the <strong>HUD glasses</strong> to read the message.'],
challenges=['Make a "do not disturb" mode that only lets calls through.', 'Show a reminder by slowly breathing the LED until you tap the arm (a touch pad).'],
))

# ---------------------------------------------------------------- hud-glasses
BUILDS.append(dict(
id='hud-glasses', title='Clip-on HUD display', meta='🕶️ Smart glasses · Step 28',
lede='A clip-on display for your glasses: a tiny OLED reflected in a piece of glass, so text floats in front of your eye. It shows the time and any message your phone sends over Bluetooth. Write the screen in Wokwi, then build the optics.',
does=['Shows the time in big digits.', 'Shows messages from your phone (Bluetooth LE), word-wrapped, for 15 seconds.', 'Draws itself mirrored so the reflection reads the right way round.', 'Uses the standard "Nordic UART" Bluetooth service, so many apps can send to it.'],
howto_note='Time: an evening online, about a month to build. Cost: £30–60.',
sim=dict(board='xiao', libs=['Adafruit SSD1306', 'Adafruit GFX Library'], code='hud-glasses.ino',
 parts=[('oled', 'board-ssd1306', {}, '0.96" OLED')],
 wires=[('oled:VCC', 'xiao:3V3', 'red'), ('oled:GND', 'xiao:GND', 'black'), ('oled:SDA', 'xiao:D4', 'blue'), ('oled:SCL', 'xiao:D5', 'yellow')],
 see='The XIAO and an OLED.',
 tests=[('Clock and messages', '<p>Press ▶. Type <code>Bus in 4 minutes, stop B, platform 2</code> into the Serial Monitor.</p><p class="check"><strong>✅ Done when:</strong> The time (starting 09:00) at the top, and your message word-wrapped underneath. After 15 seconds the message disappears.</p>')]),
why=[('Mirroring in hardware', 'oled.ssd1306_command(on ? 0xA0 : 0xA1);', 'The SSD1306 chip can scan its columns from either end. Command 0xA0 flips it left-to-right for free: no extra drawing code. Every graphic and font comes out mirrored, then the glass flips it back.'),
 ('Bluetooth "UART"', '#define SERVICE_UUID "6e400001-b5a3-f393-e0a9-e50e24dcca9e"', 'This service ID is the Nordic UART service, which many apps (nRF Connect, Bluefruit Connect, our subtitle page) know how to send text to. Using a standard saves writing your own app.'),
 ('Callbacks run at odd times', 'incoming = ...; fresh = true;   // in onWrite\nif (fresh) { ... }               // in loop', 'Bluetooth calls <code>onWrite</code> from its own task, at any moment. Drawing on the screen there could clash with the loop. So the callback just stores the text and sets a flag; the loop does the real work.'),
 ('Word wrap', 'if (line.length() + word.length() + 1 > 21) { ... new line ... }', 'Size-1 text is 6 pixels wide, so 21 characters fit on 128 pixels. Words are added to the line until the next one wouldn\'t fit, so words are never cut in half.')],
predict='messages should stay for 30 seconds. What do you change? (<code>15000</code> to <code>30000</code>.)',
parts=[('🧠 XIAO ESP32-C6 or ESP32-S3', '', 'Bluetooth LE built in.', '1', 'you have one'),
 ('🖥️ 0.96" SSD1306 OLED (or a 0.49"/0.66" micro OLED)', 'OLED: each pixel makes its own light, so black is truly off: perfect for a HUD.', 'Smaller is lighter, but harder to read.', '1', '£3–8'),
 ('🪞 Beam-splitter glass (30/70 or 50/50), small piece', 'Glass with a partly reflective coating.', '', '1', '£5–10'),
 ('🔍 Small lens (+5 to +8 dioptre, 15–20 mm)', '', 'So your eye can focus on a screen only centimetres away.', '1', '£3'),
 ('🔋 150–250 mAh LiPo, printed clip-on housing', '', '', '1', '£6')],
upload_check='Upload. On your phone open <strong>nRF Connect</strong>, connect to <strong>Spark HUD</strong>, find the service starting 6e400001, and write text (UTF-8) to the 6e400002 characteristic.',
wire_note='<p class="hint">💡 The real OLED is wired exactly the same. The text will look backwards when you look at the screen directly: that\'s correct.</p>',
real=[HUD_OPTICS],
build=[('Build the clip-on', '<p>Print a housing that holds the OLED, lens and glass at fixed positions, with a spring clip or magnets for your glasses\' arm. Board and battery in a pod further back on the arm.</p><p class="check"><strong>✅ Done when:</strong> It clips on and off in seconds and the text is readable indoors. (Outdoors in sun, a darker tinted lens behind the glass helps.)</p>')],
safety=LIPO + ['Don\'t read the HUD while crossing roads or driving.'],
more=['Add <strong>live subtitles</strong> (next side quest).', 'Add the <strong>camera</strong> for AI glasses.', 'Show <strong>navigation arrows</strong> from your phone.', 'Get the real time from your phone or NTP.'],
challenges=['Scroll messages longer than 4 lines.', 'Send a reply back to the phone with a button press (add a notify characteristic).'],
))

# ---------------------------------------------------------------- subtitle-glasses
BUILDS.append(dict(
id='subtitle-glasses', title='Live subtitle glasses', meta='🕶️ Smart glasses · side quest after Step 28',
lede='Your phone listens to people talking, turns their speech into text, and sends it to your HUD glasses, so you can read what people say. A small web page does it all with Chrome\'s built-in speech recognition and Web Bluetooth. Try it on your computer, then connect your glasses.',
does=['Live captions on the page and on your HUD glasses.', 'Shows words as they\'re heard, then sends each finished sentence to the glasses.', 'Restarts itself when Chrome pauses listening.'],
howto_note='Time: an evening on your computer, 2–3 weekends to perfect. Cost: £0–10 extra (needs your HUD glasses).',
sim=dict(kind='steps', steps=[
 ('Make the page', '<p>Save this as <code>subtitles.html</code>:</p>' + codebox('⌨️ subtitles.html', src('subtitle-glasses.html'))),
 ('Try the captions on your computer', '<p>Open the file in <strong>Chrome</strong> (or Edge). Click <strong>Start listening</strong> and allow the microphone. Talk.</p><p class="check"><strong>✅ Done when:</strong> Grey words appear as you speak, then each sentence turns cyan when you pause. Play a podcast or video near the microphone: it captions that too.</p>'),
 ('Understand it', whys([
   ('Speech recognition built into Chrome', 'const rec = new (window.SpeechRecognition || window.webkitSpeechRecognition)();\nrec.continuous = true;\nrec.interimResults = true;', 'Chrome can turn speech into text. <code>continuous</code> keeps listening; <code>interimResults</code> gives the words as they\'re heard, so captions feel live. Most browsers send the audio to Google\'s servers to do this, so don\'t use it for private conversations without telling people.'),
   ('Final vs interim', 'if (e.results[i].isFinal) { ... send(text); }', 'Interim words change as it hears more ("ice cream" might start as "I scream"). Only finished sentences go to the glasses, so they don\'t flicker.'),
   ('Bluetooth from a web page', 'navigator.bluetooth.requestDevice({ filters: [{ services: [UART] }] })', 'Web Bluetooth lets a page talk to BLE gadgets after you pick one from a list. It only works on secure (https or local file) pages in Chrome-based browsers, and not on iPhones.'),
   ('Keeping messages small', 'text.slice(-120)', 'A BLE write has a size limit. Sending the last 120 characters keeps it safe and is all the HUD can show anyway.')], '<p>What each part does:</p>'))]),
partA='💻 Part A: Captions on your computer (free)',
parts=[('🕶️ Your HUD glasses (Step 28)', '', '', '1', 'you have them'), ('📱 An Android phone with Chrome (or a laptop)', 'Web Bluetooth doesn\'t work on iPhone browsers.', '', '1', 'you have one'), ('🎙️ Optional: a clip-on microphone for the phone', 'Picks up the person you\'re talking to better than the phone in your pocket.', '', '1', '£10')],
real=[('Put the page on your phone', '<p>Web Bluetooth needs <strong>https</strong>. Easiest: put <code>subtitles.html</code> in a GitHub repository with GitHub Pages turned on (or in your roadmap site\'s repo) and open its https address in Chrome on your phone.</p><p class="check"><strong>✅ Done when:</strong> The page loads on your phone and captions work.</p>'),
 ('Connect the glasses', '<p>Switch on the HUD glasses. Tap <strong>Connect glasses</strong>, pick <strong>Spark HUD</strong>, then <strong>Start listening</strong>.</p><p class="check"><strong>✅ Done when:</strong> Each sentence appears on the HUD a moment after it\'s spoken. Keep the phone screen on (Chrome stops listening in the background).</p>')],
partB='🔧 Part B: Use it with your glasses',
build=[('Make it practical', '<p>Clip a microphone near your collar pointing outwards, set the phone screen to stay on, and use the HUD clip-on. Practise in a quiet café first.</p><p class="check"><strong>✅ Done when:</strong> You can follow a one-to-one conversation from the HUD alone.</p>')],
safety=['Tell people when you\'re captioning them; the audio goes to a cloud service. For private use, run Whisper on your own computer instead (see below).', 'Don\'t rely on it where mishearing could be dangerous.'],
more=['Run <strong>Whisper</strong> (faster-whisper) on a laptop for private, offline captions.', '<strong>Translate</strong> as you go: send each sentence to a translation service.', 'Show who\'s speaking with a colour (needs two microphones or a smarter model).'],
challenges=['Add a "pause" button on the glasses that stops captions without touching the phone.', 'Save a transcript of the conversation with timestamps.'],
))

# ---------------------------------------------------------------- ai-glasses
BUILDS.append(dict(
id='ai-glasses', no_upload=True, title='AI camera glasses', meta='🕶️ Smart glasses · Step 31',
lede='Glasses with a camera: press a button and they take a photo, ask an AI what you\'re looking at, and show the answer on your HUD. Hold the button and they read text out to the HUD instead. Build and test the AI server on your computer first, then the glasses.',
does=['Press: "what am I looking at?" in one short sentence.', 'Long press: reads any text in view.', 'Answer appears on the HUD in a few seconds.', 'Your API key stays safely on your home computer.'],
howto_note='Time: an evening for the server, 2–3 months for the glasses. Cost: £40–90 plus a few pence per question.',
sim=dict(kind='steps', steps=AI_SERVER),
partA='💻 Part A: Build the AI server on your computer',
parts=[('🧠 XIAO ESP32-S3 Sense', 'Its expansion board has an OV2640/OV3660 camera and a microphone.', '', '1', 'you have one'),
 ('🖥️ Your HUD optics and OLED (Step 28)', '', '', '1', 'you have them'),
 ('🔘 A small button on the arm', '', '', '1', '50p'), ('🔋 250–400 mAh LiPo', 'The camera and Wi-Fi need more than the LED glasses.', '', '1', '£5'),
 ('🔑 Claude Console account', 'Pay as you go; set a spending limit.', '', '1', 'pennies per question')],
real=[('Upload the glasses program', '<p>Arduino IDE: board <strong>XIAO_ESP32S3</strong>, and <strong>Tools → PSRAM → OPI PSRAM</strong> (the camera needs it). Fill in your Wi-Fi and your computer\'s IP in <code>SERVER</code>, then upload.</p>' + codebox('⌨️ ai-glasses.ino', src('ai-glasses.ino')) + table(['From', 'To'], [['OLED SDA / SCL', 'XIAO <strong>D4</strong> / <strong>D5</strong>'], ['OLED VCC / GND', '3V3 / GND'], ['Button', '<strong>D1</strong> and GND']]) + '<p class="check"><strong>✅ Done when:</strong> "Camera OK", then "Ready". Press the button facing your desk: "Thinking..." then a sentence about your desk.</p>'),
 ('Understand the glasses code', whys([
   ('Camera settings', 'c.frame_size = FRAMESIZE_SVGA;\nc.jpeg_quality = 12;', 'A bigger picture has more detail but takes longer to send over Wi-Fi and costs more to analyse. 800 × 600 at quality 12 is about 30–60 KB: a good balance.'),
   ('Give memory back', 'esp_camera_fb_return(fb);', 'The photo lives in a frame buffer. Returning it as soon as it\'s sent lets the camera use that memory for the next one.'),
   ('Long and short press', 'millis() - down > 800 ? "read" : "describe"', 'Timing how long the button is held gives two commands from one button.')], ''))],
build=[HUD_OPTICS, ('Mount the camera', '<p>The Sense camera board on the front of the frame, next to the hinge, looking where you look. Run its flex cable round the hinge with slack. Board, button and battery on the arm.</p><p class="check"><strong>✅ Done when:</strong> Point at a sign and long-press: the HUD shows what it says.</p>')],
safety=['Tell people when you\'re taking photos of them, and don\'t use it where cameras aren\'t allowed.', 'Photos are sent to an AI service: don\'t photograph private documents or other people\'s screens.', 'Set a spending limit on your API account.'] + LIPO[:1],
more=['Speak the answer through a <strong>bone-conduction</strong> speaker.', 'Ask a <strong>question with your voice</strong> (record with the Sense microphone, transcribe on the server).', 'Translate signs and menus (<code>?q=translate this into English</code>).', 'Spot your <strong>parts</strong>: "which resistor is this?"'],
challenges=['Show a progress spinner while waiting.', 'Keep the last five answers and scroll through them with the button.'],
))

# ---------------------------------------------------------------- object-hud
BUILDS.append(dict(
id='object-hud', no_upload=True, title='Object-recognising HUD glasses', meta='🕶️ Smart glasses · side quest after Step 28',
lede='Your HUD names the main things in front of you every few seconds, as a short list. It uses the same home AI server as the AI glasses, in "objects" mode, and the XIAO Sense camera. Build the server on your computer first.',
does=['Every 5 seconds: a list of up to 4 objects in view.', 'Button pauses it (saving battery and API cost).', 'Swap in a free local object detector on your computer if you prefer.'],
howto_note='Time: an evening for the server, a month for the glasses. Cost: £10–20 extra plus a few pence per minute while running.',
sim=dict(kind='steps', steps=AI_SERVER + [('Try objects mode', '<p>Take a photo of your desk with your phone and run <code>curl --data-binary @desk.jpg "http://localhost:8000/ask?mode=objects"</code>.</p><p class="check"><strong>✅ Done when:</strong> Something like <code>laptop, mug, soldering iron, notebook</code>.</p>')]),
partA='💻 Part A: Build the AI server on your computer',
parts=[('🧠 XIAO ESP32-S3 Sense', '', '', '1', 'you have one'), ('🖥️ Your HUD optics and OLED (Step 28)', '', '', '1', 'you have them'), ('🔘 Button, 250–400 mAh LiPo', '', '', '1', '£5')],
real=[('Upload the HUD program', '<p>Board <strong>XIAO_ESP32S3</strong>, <strong>PSRAM → OPI PSRAM</strong>. Fill in Wi-Fi and your server\'s IP.</p>' + codebox('⌨️ object-hud.ino', src('object-hud.ino')) + '<p>Wiring is the same as the AI glasses: OLED on D4/D5, button on D1.</p><p class="check"><strong>✅ Done when:</strong> Every 5 seconds the list updates with bullet points. Press the button: PAUSED.</p>'),
 ('Run it for free, locally (optional)', '<p>To avoid API costs, run a local detector instead: <code>pip install ultralytics</code> and change the server\'s <code>ask()</code> to run YOLO on the photo and return the names it finds (see the <strong>object-detecting camera</strong> build for the code).</p><p class="check"><strong>✅ Done when:</strong> The same list, with no internet needed (but only for the 80 everyday object types YOLO knows).</p>')],
build=[('Build it into the glasses', '<p>Same as the AI glasses: camera at the hinge, OLED and optics in the clip-on, board and battery on the arm.</p><p class="check"><strong>✅ Done when:</strong> Walking round your kitchen, the list keeps up with what you look at.</p>')],
safety=['Pause it when you don\'t need it: it sends a photo every 5 seconds.', 'Tell people nearby that it has a camera.'] + LIPO[:1],
more=['Highlight one thing you\'re <strong>looking for</strong> ("keys") and buzz when it\'s seen.', 'Count <strong>people</strong> in a room.', 'Combine with the <strong>thermal camera</strong>.'],
challenges=['Only update the screen when the list actually changes.', 'Lower the cost: send a smaller photo and see how small it can be before answers get worse.'],
))

# ---------------------------------------------------------------- gesture-ml
BUILDS.append(dict(
id='gesture-ml', title='Gesture recognition on a microcontroller', meta='🤖 AI & edge ML · Step 19',
lede='Teach a board to recognise your gestures by showing it examples, the way machine learning works. The board records one second of movement, turns it into 12 numbers, and finds the most similar examples (k-nearest neighbours). It all runs on the board, in Wokwi too. Then level up with Edge Impulse and a neural network.',
does=['Learns three gestures (punch, wave, circle) from about 10 examples each.', 'Recognises them and says how sure it is.', 'Runs entirely on the microcontroller: no internet, no computer.'],
howto_note='Time: an evening online, 2 weekends with Edge Impulse. Cost: £15–35.',
sim=dict(board='xiao', libs=['Adafruit MPU6050'], code='gesture-ml.ino',
 parts=[('imu', 'wokwi-mpu6050', {}, 'MPU6050 motion sensor'), ('teach', 'wokwi-pushbutton', {'color': 'blue', 'label': 'TEACH'}, 'TEACH button'), ('rec', 'wokwi-pushbutton', {'color': 'red', 'label': 'RECORD'}, 'RECORD button'), ('led', 'wokwi-led', {'color': 'red'}, 'Recording LED'), ('r1', 'wokwi-resistor', {'value': '220'}, '220 Ω resistor')],
 wires=[('imu:VCC', 'xiao:3V3', 'red'), ('imu:GND', 'xiao:GND', 'black'), ('imu:SDA', 'xiao:D4', 'blue'), ('imu:SCL', 'xiao:D5', 'yellow'), ('teach:1.l', 'xiao:D0', 'blue'), ('teach:2.l', 'xiao:GND', 'black'), ('rec:1.l', 'xiao:D1', 'red'), ('rec:2.l', 'xiao:GND', 'black'), ('xiao:D2', 'r1:1', 'red'), ('r1:2', 'led:A', 'red'), ('led:C', 'xiao:GND', 'black')],
 see='The XIAO, an MPU6050, TEACH and RECORD buttons and a red LED.',
 tests=[('Teach two "gestures"', '<p>Press ▶. Click TEACH once (A). Set the MPU6050\'s <strong>acceleration X</strong> to 2 g, click RECORD; do that 3 times. Click TEACH again (B). Set acceleration X back to 0 and <strong>rotation Z</strong> to 300 °/s, click RECORD 3 times.</p><p class="check"><strong>✅ Done when:</strong> "Learned example 1 of A: punch" ... "Learned example 6 of B: wave".</p>'),
  ('Recognise', '<p>Click TEACH twice more to get back to "(recognise)". Set the sliders like A, click RECORD; then like B, click RECORD.</p><p class="check"><strong>✅ Done when:</strong> "I think that was A: punch (100% sure)", then B. You just trained and used a classifier.</p>')]),
why=[('Features: squashing a second into 12 numbers', 'f[k * 2] = mean;\nf[k * 2 + 1] = sqrt(sq / n - mean * mean);', '50 readings × 6 axes is 300 numbers: too many to compare directly, and a gesture done slightly faster would look different. The average and spread (standard deviation) of each axis describe the movement\'s "shape" in 12 numbers. Choosing good features is half of machine learning.'),
 ('Distance between gestures', 'd += (f[k] - examples[i][k]) * (f[k] - examples[i][k]);', 'Treat each gesture as a point in 12-dimensional space. Similar gestures are close together. This is Pythagoras with 12 sides instead of 2 (without the square root, which doesn\'t change which is nearest).'),
 ('k-nearest neighbours', 'const int K = 3; ... votes[bestL[j]]++;', 'Find the 3 closest examples and let them vote. Using 3, not 1, means one badly recorded example can\'t fool it. Confidence is how many agreed.'),
 ('Training = remembering', 'memcpy(examples[count], f, sizeof(f)); labels[count] = teaching;', 'k-NN\'s "training" is just storing labelled examples. A neural network (Edge Impulse) instead learns a compact formula from them, which is faster and smaller when you have thousands of examples.')],
predict='you record all your examples standing still and then try it while walking. What goes wrong? (Walking adds movement the examples never had: collect examples in the conditions you\'ll use it in.)',
parts=[('🧠 XIAO ESP32-S3 + MPU6050, or a XIAO nRF52840 Sense / Arduino Nano 33 BLE Sense (IMU built in)', '', '', '1', '£15–35'), ('🔘 2 buttons, LED, USB cable', '', '', '1', '£1')],
upload_check='Upload and do real gestures holding the board: 10 examples of each, then test.',
wire_note='<p class="hint">💡 Hold the breadboard (or tape the board to a glove) the same way every time.</p>',
real=[('Level up: a neural network with Edge Impulse', ol(['Make a free account at <strong>edgeimpulse.com</strong> and a new project.', 'Install the Edge Impulse CLI (needs Node.js): <code>npm install -g edge-impulse-cli</code>.', 'Upload a sketch that prints the six IMU values separated by commas, 100 times a second, then run <code>edge-impulse-data-forwarder</code> and pick your project.', 'In <strong>Data acquisition</strong>, record 2-second samples: 30 each of punch, wave, circle and "idle".', 'In <strong>Impulse design</strong>: Time series → Spectral analysis → Classification. Train it.', '<strong>Deployment → Arduino library</strong>, add the .zip in the Arduino IDE, and open its example for your board.']) + '<p class="check"><strong>✅ Done when:</strong> The example prints a score for each gesture several times a second, with over 90 % accuracy on the test set (Model testing tab).</p>')],
build=[('Make it a wearable', '<p>Put the board on a wristband with a small LiPo. Send each recognised gesture to Home Assistant (see the gesture-controlled home build).</p><p class="check"><strong>✅ Done when:</strong> A gesture you invented controls something real.</p>')],
safety=LIPO[:1],
more=['Recognise <strong>spells</strong> for the spell gloves.', 'Detect <strong>falls</strong> or <strong>exercise reps</strong>.', 'Try <strong>keyword spotting</strong> with Edge Impulse and a microphone.', 'Save the learned examples to flash so they survive a reset.'],
challenges=['Add a fourth "nothing" class so random movement isn\'t forced into a gesture.', 'Measure accuracy: test 20 times per gesture and make a confusion table.'],
))

# ---------------------------------------------------------------- wake-word
BUILDS.append(dict(
id='wake-word', title='Offline wake word & voice commands', meta='🤖 AI & edge ML · Step 22',
lede='Build a voice satellite for Home Assistant: say "Okay Nabu" and it lights up, listens, and does what you say ("turn on the desk lamp"), replying through its speaker. The wake word is detected on the ESP32-S3 itself, so nothing is sent anywhere until you say it.',
does=['Hears the wake word on the board itself (microWakeWord).', 'Sends your command to Home Assistant\'s Assist.', 'Speaks the reply.', 'An LED ring shows listening, replying and errors.'],
howto_note='Time: an evening in Home Assistant, 2–3 weekends with parts. Cost: £15–30.',
sim=dict(kind='steps', steps=[
 ('Try Assist by typing', '<p>In Home Assistant, click the <strong>Assist</strong> icon (top right of the Overview, a speech bubble) and type <code>turn on the kitchen light</code> or <code>what is the temperature in the living room</code>.</p><p class="check"><strong>✅ Done when:</strong> It does it or answers. This is the "brain" your voice satellite will talk to. If it can\'t find a device, check its name and that it\'s <strong>exposed</strong> (Settings → Voice assistants → Expose).</p>'),
 ('Add speech-to-text and text-to-speech', '<p><strong>Settings → Voice assistants → Add assistant</strong>. For local, private voice: install the <strong>Whisper</strong> (speech-to-text) and <strong>Piper</strong> (text-to-speech) add-ons, or use Home Assistant Cloud. Select them in your assistant.</p><p class="check"><strong>✅ Done when:</strong> The Assist dialog has a microphone button; on your phone, saying "turn on the kitchen light" works.</p>'),
 ('Understand the satellite file', '<p>Read the ESPHome file below before you build it.</p>' + codebox('⌨️ voice-satellite.yaml', src('wake-word.yaml')) + whys([
   ('Wake word on the chip', 'micro_wake_word:\n  models:\n    - model: okay_nabu', 'A tiny neural network listens to the microphone all the time, on the ESP32-S3, looking only for that phrase. Nothing leaves the device until it hears it. That\'s why it needs PSRAM and the ESP-IDF framework.'),
   ('Two I²S buses', 'i2s_audio: - id: mic_bus ... - id: spk_bus ...', 'I²S is a 3-wire digital audio connection. The INMP441 microphone and the MAX98357A amplifier each get their own, so it can listen and talk without them fighting.'),
   ('A pipeline', 'voice_assistant: on_listening ... on_tts_start ... on_end', 'After the wake word, audio streams to Home Assistant, which turns it into text, works out the action, and sends back speech. The LED ring follows each stage, so you know what it\'s doing.')], ''))]),
partA='💻 Part A: Set up Assist in Home Assistant',
parts=[('🧠 ESP32-S3 board with PSRAM (e.g. ESP32-S3-DevKitC-1 N16R8)', '', 'microWakeWord needs the S3\'s vector instructions and PSRAM. Your XIAO S3 Sense works too if you adapt the pins.', '1', '£8–12'),
 ('🎙️ INMP441 I²S microphone', 'A digital microphone: no noisy analogue wiring.', '', '1', '£3'),
 ('🔊 MAX98357A I²S amplifier + 3 W 4 Ω speaker', 'Turns digital audio straight into speaker power.', '', '1', '£5'),
 ('🌈 12-LED WS2812 ring', '', 'Shows what it\'s doing.', '1', '£3')],
real=[('Wire it', table(['From', 'To'], [['INMP441 VDD / GND', '3V3 / GND'], ['INMP441 SCK', 'GPIO5'], ['INMP441 WS', 'GPIO4'], ['INMP441 SD', 'GPIO8'], ['INMP441 L/R', 'GND (left channel)'], ['MAX98357A VIN / GND', '5V / GND'], ['MAX98357A BCLK', 'GPIO7'], ['MAX98357A LRC', 'GPIO6'], ['MAX98357A DIN', 'GPIO9'], ['Ring DIN / 5V / GND', 'GPIO10 / 5V / GND']]) + '<p class="check"><strong>✅ Done when:</strong> Double-checked: the microphone runs from 3.3 V, the amplifier from 5 V.</p>'),
 ('Install it with ESPHome', '<p>In ESPHome Device Builder: <strong>+ New device</strong>, paste the file, first install over USB (Install → Plug into this computer, or via web.esphome.io), then adopt it in Home Assistant. In its device page, pick your assistant pipeline.</p><p class="check"><strong>✅ Done when:</strong> Say "Okay Nabu": the ring pulses blue. "Turn on the desk lamp": it does, and says "Turned on the light".</p>')],
build=[('Box it', '<p>Print a puck-shaped case: microphone near a small hole at the top (away from the speaker), speaker facing down or sideways with holes, ring under a diffuser.</p><p class="check"><strong>✅ Done when:</strong> It hears you from across the room, and doesn\'t wake itself up when it talks.</p>')],
safety=['It only sends audio after the wake word, but tell visitors it\'s there.', 'USB-powered; nothing touches mains.'],
more=['Add a <strong>local AI brain</strong> (Step 30) so you can talk naturally.', 'Put one in the <strong>helmet</strong> for voice-controlled armour.', 'Train your <strong>own wake word</strong> with the microWakeWord training notebook.', 'Add a mute button with a red LED.'],
challenges=['Make it announce when the washing machine finishes (the energy monitor).', 'Add a timer: "set a timer for 5 minutes" and the ring counts down.'],
))

# ---------------------------------------------------------------- vision-pi
BUILDS.append(dict(
id='vision-pi', title='Object-detecting camera', meta='🤖 AI & edge ML · Step 24',
lede='A camera that knows what it\'s looking at: people, cats, dogs, cups, cars, 80 everyday things, with boxes drawn round them. Run a YOLO model on your own computer first with your webcam, then move it to a Raspberry Pi 5 with the AI Camera, where the camera itself does the detecting.',
does=['Live boxes and labels round everything it recognises.', 'Tells you (or Home Assistant) when a person, cat or dog appears.', 'Runs locally: no cloud, no subscription.'],
howto_note='Time: an evening on your computer, 2–3 weekends with the Pi. Cost: £110–170.',
sim=dict(kind='steps', steps=[
 ('Install the tools', '<p>Python 3, then:</p>' + snip('Terminal', 'pip install ultralytics opencv-python requests') + '<p class="check"><strong>✅ Done when:</strong> No errors (the download is big: it includes PyTorch).</p>'),
 ('Run the detector with your webcam', '<p>Save as <code>vision.py</code> and run <code>python vision.py</code>:</p>' + codebox('⌨️ vision.py', src('vision-pi.py')) + '<p class="check"><strong>✅ Done when:</strong> A window with your webcam view, a green box round you labelled "person 9x%", grey boxes round other things (cup, laptop, chair). The terminal prints "person appeared" when you walk into view.</p>'),
 ('Understand it', whys([
   ('A pre-trained model', 'MODEL = YOLO("yolo11n.pt")', 'YOLO ("you only look once") was trained on hundreds of thousands of labelled photos (the COCO dataset, 80 kinds of object). You use what it learned without training anything. "n" is the nano size: less accurate, much faster.'),
   ('Confidence', 'MODEL(frame, conf=0.5)', 'Every box comes with how sure the model is. Below 0.5 it\'s often wrong. Raise it to get fewer, surer boxes.'),
   ('Reporting changes, not every frame', 'for name in seen_now - seen_before:', 'Set difference: things seen now that weren\'t seen last frame. Without it, you\'d get 20 "person" messages a second.')], ''))]),
partA='💻 Part A: Run it on your computer (free)',
parts=[('🍓 Raspberry Pi 5 (4 or 8 GB), official 27 W PSU, active cooler', '', 'The cooler matters: AI work makes it hot.', '1', '£65–90'),
 ('📷 Raspberry Pi AI Camera (Sony IMX500)', 'A camera with an AI chip inside: it runs the detection itself and sends the Pi the results.', 'The Pi\'s CPU is then free. (Or the AI HAT+ with a normal camera, for bigger models.)', '1', '£60–70'),
 ('💾 32 GB+ microSD', '', '', '1', '£8')],
real=[('Run detection on the AI Camera', ol(['Install Raspberry Pi OS (64-bit) on the Pi 5, connect the AI Camera, boot.', '<code>sudo apt update &amp;&amp; sudo apt install -y imx500-all</code> then reboot. This installs the camera\'s firmware and models.', 'Get the examples: <code>git clone https://github.com/raspberrypi/picamera2</code>.', 'Run <code>python picamera2/examples/imx500/imx500_object_detection_demo.py --model /usr/share/imx500-models/imx500_network_ssd_mobilenetv2_fpnlite_320x320_pp.rpk</code>.']) + '<p class="check"><strong>✅ Done when:</strong> A preview window with boxes and labels at 25–30 FPS, while the Pi\'s CPU sits almost idle.</p>'),
 ('Or run vision.py on the Pi', '<p>The same script also runs on the Pi 5\'s CPU with a USB webcam: <code>pip install ultralytics --break-system-packages</code> (or in a virtual environment). Expect 2–5 FPS.</p><p class="check"><strong>✅ Done when:</strong> It works, slowly: which shows exactly why the AI Camera exists.</p>'),
 ('Tell Home Assistant', '<p>Make a webhook automation in Home Assistant (like the gesture build), put its address in <code>HA_WEBHOOK</code>, and turn on a light or send a notification when a person appears.</p><p class="check"><strong>✅ Done when:</strong> Walk into view: your phone gets "Person at the camera".</p>')],
build=[('Mount it', '<p>Put the Pi in a case with its cooler, camera on a small arm or the official case lid, pointing at a doorway or desk. Use the official power supply.</p><p class="check"><strong>✅ Done when:</strong> It runs for a day without overheating (check with <code>vcgencmd measure_temp</code>: under 75 °C).</p>')],
safety=['Cameras that watch people are personal data: don\'t point them at neighbours or public places, and tell people in your home.', 'Use the official power supply; the Pi 5 is fussy about power.'],
more=['Train it on <strong>your own objects</strong> (Ultralytics or Edge Impulse).', 'Count <strong>cars</strong> past the window or <strong>birds</strong> at a feeder.', 'Put boxes in the <strong>helmet HUD</strong>.', 'Use <strong>pose</strong> models to detect a wave or a fall.'],
challenges=['Only alert for people between 11 pm and 6 am.', 'Measure how much faster the AI Camera is than the CPU, frame for frame.'],
))

# ---------------------------------------------------------------- local-assistant
BUILDS.append(dict(
id='local-assistant', title='Local AI home assistant', meta='🤖 AI & edge ML · Step 30',
lede='Give Home Assistant a brain that runs entirely in your house: a local language model (through Ollama) that understands natural speech, plus local speech-to-text and text-to-speech. Say "it\'s a bit dark in here" and it turns the lights up. Try the model on your computer first, then wire it into your voice satellites.',
does=['Understands natural requests, not just fixed commands.', 'Controls the devices you expose to it.', 'Answers questions about your home ("is the back door open?").', 'Nothing leaves your home.'],
howto_note='Time: a weekend to set up, a month to tune. Cost: £80–300 depending on the computer.',
sim=dict(kind='steps', steps=[
 ('Run a language model on your computer', '<ol><li>Install <strong>Ollama</strong> from ollama.com.</li><li>In a terminal: <code>ollama run llama3.2</code> (3B, needs about 4 GB of memory) or <code>ollama run qwen2.5:7b</code> (better at controlling devices, needs about 8 GB).</li><li>Chat with it.</li></ol><p class="check"><strong>✅ Done when:</strong> It answers in a few seconds. Ask it "what\'s 17 times 23?" and "write a haiku about soldering": notice it\'s good at language, less good at maths.</p><p class="why">🤔 The model is a big file of numbers. Bigger models are smarter but need more memory and are slower. A graphics card with 8 GB+ makes them much faster.</p>'),
 ('Let other devices use it', '<p>Ollama listens on port 11434. To let Home Assistant reach it, set the environment variable <code>OLLAMA_HOST=0.0.0.0</code> and restart Ollama (on Windows: System settings → Environment variables).</p><p class="check"><strong>✅ Done when:</strong> From another device, <code>http://&lt;your PC IP&gt;:11434</code> says "Ollama is running".</p>')]),
partA='💻 Part A: Run a local model (free)',
parts=[('🖥️ A computer for the model: a mini PC with 16 GB+ RAM, or a PC with a graphics card (8 GB+ VRAM), or a Pi 5 8 GB (slow, small models only)', '', 'The model needs to stay loaded in memory to answer quickly.', '1', '£0–300'),
 ('🎙️ Your voice satellite (Step 22)', '', '', '1', 'you have it')],
real=[('Connect Ollama to Home Assistant', ol(['<strong>Settings → Devices &amp; services → Add integration → Ollama</strong>, enter <code>http://&lt;PC IP&gt;:11434</code> and pick the model.', 'In its options, tick <strong>Control Home Assistant</strong> (Assist) and set the context window to about 8000.', '<strong>Settings → Voice assistants</strong>: edit your assistant, set <strong>Conversation agent</strong> to the Ollama one, and tick <strong>Prefer handling commands locally</strong> (simple commands stay fast, the model handles the rest).']) + '<p class="check"><strong>✅ Done when:</strong> Type in Assist: "it\'s a bit dark in the living room". The living room lights come on.</p>'),
 ('Give it a personality and rules', '<p>In the Ollama integration options, edit the <strong>instructions</strong>:</p>' + snip('Instructions', 'You are Spark, the voice of this house. Answer in one or two short sentences, in British English.\nOnly control devices when asked. Never unlock doors or disarm alarms.\nIf you are not sure which device the person means, ask.') + '<p class="check"><strong>✅ Done when:</strong> "Unlock the front door" gets a polite refusal (and don\'t expose locks to it at all, to be sure).</p>'),
 ('Use it by voice', '<p>Make sure your assistant uses local <strong>Whisper</strong> and <strong>Piper</strong>, then talk to your satellite.</p><p class="check"><strong>✅ Done when:</strong> "Okay Nabu, I\'m off to bed" turns things off and says goodnight, with no internet (unplug your router to prove it).</p>')],
partB='🔧 Part B: Connect it to your home',
build=[('Run it all day', '<p>Set Ollama to start with the computer and keep the model loaded (<code>OLLAMA_KEEP_ALIVE=-1</code>). Put the computer somewhere ventilated; a GPU under load is warm and can be noisy.</p><p class="check"><strong>✅ Done when:</strong> Replies arrive in 1–3 seconds, any time of day.</p>')],
safety=['Only expose devices that are safe to control by voice: no locks, alarms, ovens or heaters.', 'Language models can misunderstand: keep important things on buttons and automations too.'],
more=['Let it read your <strong>calendar</strong> and the <strong>weather</strong>.', 'Give the <strong>desk companion</strong> a local brain.', 'Try a vision model (<code>llava</code>) for local image questions.', 'Make different personalities for different rooms.'],
challenges=['Measure how fast different models answer on your computer and pick the best trade-off.', 'Make an automation that asks the model to summarise the day\'s events at 9 pm.'],
))

# ---------------------------------------------------------------- desk-companion
BUILDS.append(dict(
id='desk-companion', title='Desk AI companion', meta='🤖 AI & edge ML · side quest after Step 22',
lede='A little round-faced robot that sits on your desk, blinks, looks around, and every so often takes a photo of your desk and makes a friendly comment ("that mug looks empty: tea break?"), with a chirp. Design the face and behaviour in Wokwi, then give it a camera and your home AI server.',
does=['An animated face: random blinks and glances, so it feels alive.', 'A comment every 10 minutes, or when you press its button.', 'Uses your home AI server, so the API key stays off the gadget.'],
howto_note='Time: an evening online, about a month to finish. Cost: £20–35 plus a small API cost.',
sim=dict(board='xiao', libs=['Adafruit GFX Library', 'Adafruit ILI9341'], code='desk-companion.ino',
 parts=[('tft', 'wokwi-ili9341', {}, 'Screen (stands in for the 1.28" round GC9A01)'), ('btn', 'wokwi-pushbutton', {'color': 'green', 'label': 'TALK'}, 'Button'), ('bz', 'wokwi-buzzer', {}, 'Buzzer (chirps)')],
 wires=[('tft:VCC', 'xiao:3V3', 'red'), ('tft:GND', 'xiao:GND', 'black'), ('tft:CS', 'xiao:D3', 'orange'), ('tft:D/C', 'xiao:D2', 'purple'), ('tft:RST', 'xiao:D1', 'gray'), ('tft:MOSI', 'xiao:D10', 'green'), ('tft:SCK', 'xiao:D8', 'yellow'), ('tft:LED', 'xiao:3V3', 'red'), ('btn:1.l', 'xiao:D0', 'blue'), ('btn:2.l', 'xiao:GND', 'black'), ('bz:1', 'xiao:D6', 'purple'), ('bz:2', 'xiao:GND', 'black')],
 see='The XIAO, a screen, a green button and a buzzer.',
 tests=[('Say hello', '<p>Press ▶.</p><p class="check"><strong>✅ Done when:</strong> Two rounded cyan eyes that blink at random and glance about, and a speech bubble "Hello! I\'m watching your desk." with a chirp.</p>'),
  ('Ask for a comment', '<p>Click TALK.</p><p class="check"><strong>✅ Done when:</strong> The eyes look up ("thinking"), then a new comment in the bubble. After 12 seconds the bubble disappears.</p>')]),
why=[('Random timing looks alive', 'nextBlink = now + random(2000, 6000);', 'Blinking exactly every 3 seconds looks robotic. Random gaps between 2 and 6 seconds look natural. The same goes for glances.'),
 ('Drawing only what changes', 'tft.fillRect(40, 60, 160, 70, BG);', 'Only the eye area is cleared and redrawn, not the whole screen, so there\'s no flicker and the speech bubble stays.'),
 ('Eyes as rounded rectangles', 'tft.fillRoundRect(cx - 22, cy - 28, 44, 56, 18, FACE);', 'Simple shapes make expressive faces. A tall rounded rectangle is an open eye, a thin one is a blink, and moving them a few pixels is "looking".'),
 ('The brain lives elsewhere', 'http.begin(SERVER); ... http.POST(fb->buf, fb->len);', 'The companion only takes a photo and shows text. The thinking happens on your home AI server ("companion" mode), which keeps the gadget simple and the key safe.')],
predict='how would you make it comment every 30 minutes? (<code>COMMENT_EVERY</code> to <code>30UL * 60 * 1000</code>.)',
parts=[('🧠 XIAO ESP32-S3 Sense (camera + mic)', '', '', '1', 'you have one'), ('🟢 1.28" GC9A01 round display', '', '', '1', '£6'),
 ('🔊 MAX98357A amp + small speaker (or a buzzer to start)', '', '', '1', '£5'),
 ('💻 A computer running ai-server.py', 'From the AI glasses build.', '', '1', 'you have one'), ('🤖 Printed robot body', '', '', '1', 'filament')],
upload_check='Install <strong>Adafruit GC9A01A</strong>, turn on <strong>PSRAM → OPI PSRAM</strong>, fill in Wi-Fi and the server IP, set <code>ONLINE_PROTOTYPE</code> to 0.',
wire_note='<p class="hint">💡 The round GC9A01 uses the same pins (its BL pin to 3V3; no MISO). The camera is on the Sense board already. Run <code>ai-server.py</code> on your computer: it has a "companion" mode.</p>',
real=AI_SERVER[:2] + [('Watch it comment', '<p>Press its button with your desk in view.</p><p class="check"><strong>✅ Done when:</strong> A short, specific comment about something actually on your desk.</p>')],
build=[('Give it a body', '<p>Print a little robot head on a stand: the round screen is the face, the camera looks out from the "forehead", the speaker in the base. Tilt it slightly towards your desk.</p><p class="check"><strong>✅ Done when:</strong> It looks at your work area, not the ceiling.</p>')],
safety=['It photographs your desk: keep private papers out of view, and set an API spending limit.', 'USB-powered.'],
more=['Let it <strong>hear you</strong>: record with the Sense mic and transcribe on the server.', 'Make it <strong>speak</strong> with Piper text-to-speech on the server.', 'Give it a <strong>local brain</strong> (Step 30).', 'Remind you to <strong>take breaks</strong> when it sees you at the desk for an hour.'],
challenges=['Give it moods: the eye shape changes with the kind of comment.', 'Make it fall asleep (closed eyes, no photos) when the room is dark.'],
))
