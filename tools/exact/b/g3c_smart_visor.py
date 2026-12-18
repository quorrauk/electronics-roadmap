from b.common import *

BUILDS = []

# ---------------------------------------------------------------- smart-visor
BUILDS.append(dict(
id='smart-visor', no_upload=True, title='Smart helmet visor', meta='🦾 Armour & props · side quest after Step 29',
lede='Upgrade your helmet HUD (Step 29) into a smart visor: a rear-view camera in the corner of your view, voice commands that work with no internet, and live battery readouts from every part of your suit. It\'s one Python program on the helmet\'s Raspberry Pi. Build and test all of it on your computer first with a webcam and your voice.',
does=['Everything the helmet HUD does (reticle, night mode).', 'Rear view: a mirrored picture-in-picture from a small camera on the back of the helmet.', 'Offline voice commands: "rear view", "night mode", "status", "clear".', 'A suit panel with every limb\'s battery, turning red when low or lost.'],
howto_note='Time: a weekend on your computer, 2–4 weekends in the helmet. Cost: £15–30 on top of the helmet HUD.',
sim=dict(kind='steps', steps=[
 ('Install the tools', '<p>You need Python 3 and the HUD from Step 29 working. Then:</p>' + snip('Terminal', 'pip install opencv-python numpy pyserial vosk sounddevice') + '<p>Download the small British English Vosk model (<code>vosk-model-small-en-gb-0.15</code>, about 40 MB) from the Vosk website\'s models page and unzip it next to your program.</p><p class="check">✅ A folder called <code>vosk-model-small-en-gb-0.15</code> sits next to where you\'ll save the program.</p>'),
 ('Run it with your webcam', '<p>Save this as <code>visor.py</code> and run <code>python visor.py</code>.</p>' + codebox('⌨️ visor.py', src('smart-visor.py')) + '<p class="check">✅ Your webcam full screen with the reticle, and "SUIT / no suit link" bottom left (nothing is plugged in yet). Press <strong>r</strong>: a "REAR: NO SIGNAL" box top right. Press <strong>n</strong> for night mode, <strong>q</strong> to quit.</p>'),
 ('Talk to it', '<p>Say clearly: "rear view", then "night mode", then "clear".</p><p class="check">✅ Each command appears in green at the bottom for 2 seconds and does its job. If nothing happens, check your microphone is the default one; if it mishears, speak a little slower.</p>'),
 ('Add a rear camera', '<p>Flash the <strong>scout drone camera</strong> program onto a spare XIAO ESP32-S3 Sense (change the hotspot name to <code>Rear-Cam</code>). Join that Wi-Fi from your computer and check <code>REAR_URL</code> matches the address it prints.</p><p class="check">✅ Say "rear view": a live, mirrored picture in the corner, like a car mirror.</p>'),
 ('Add the suit', '<p>Plug the <strong>suit network</strong> brain board into a USB port and set <code>SUIT_PORT</code> (Windows: the COM port from the Arduino IDE; Linux and the Pi: usually <code>/dev/ttyACM0</code>).</p><p class="check">✅ The panel lists each limb with its battery %. Switch a limb off: after a few seconds it shows LOST in red.</p>'),
 ('Understand it', whys([
   ('Threads: doing several things at once', 'for job in (rear_camera, suit_status, voice):\n    threading.Thread(target=job, daemon=True).start()', 'Reading a network camera, a serial port and a microphone all involve waiting. Each gets its own thread so the HUD keeps drawing smoothly while they wait. <code>daemon=True</code> means they stop when the program does.'),
   ('A lock round shared data', 'with lock:\n    rear_frame = frame', 'The camera thread writes the picture while the drawing loop reads it. The lock makes sure the drawing never gets half of an old picture and half of a new one.'),
   ('Voice with a short list', 'KaldiRecognizer(Model(...), 16000, json.dumps(COMMANDS + ["[unk]"]))', 'Giving the recogniser only our four phrases (and "[unk]" for anything else) makes it fast enough for a Pi and much less likely to mishear. It runs entirely offline: nothing you say leaves the helmet.'),
   ('Reading the suit\'s messages', 'ok_line = re.compile(r"limb (\\d+) ok, battery ([\\d.]+) V")', 'The brain already prints a line for each limb. A regular expression picks the numbers out of the text, so the two programs work together without changing the suit\'s code.'),
   ('Mirrored rear view', 'cv2.flip(cv2.resize(rear_frame, (200, 150)), 1)', 'A rear camera sees the world the right way round, but we expect a mirror. Flipping it left to right makes "something on my left" appear on the left.')], ''))]),
partA='💻 Part A: Build it on your computer',
parts=[('🍓 Your helmet HUD (Step 29): Raspberry Pi Zero 2 W, camera and screen', '', '', '1', 'you have it'),
 ('📷 XIAO ESP32-S3 Sense for the rear camera', 'Streams over Wi-Fi.', '', '1', '£14'),
 ('🎙️ USB microphone (a small lavalier or "mini USB mic")', 'For voice commands inside the helmet.', 'Close to your mouth, so it hears you over fans.', '1', '£5–10'),
 ('🔌 USB OTG hub for the Pi Zero (mic + suit brain)', '', '', '1', '£6'),
 ('🔋 Power for the rear camera (from the helmet\'s 5 V supply)', '', '', '1', '£2')],
real=[('Move it to the Pi', '<p>On the Pi: <code>sudo apt install python3-opencv python3-picamera2 python3-serial</code> and <code>pip install vosk sounddevice --break-system-packages</code>. Copy <code>visor.py</code> and the model folder across.</p><p class="check">✅ <code>python3 visor.py</code> shows the Pi camera with the HUD on the helmet screen.</p>'),
 ('Connect the rear camera', '<p>Have the Pi join the <strong>Rear-Cam</strong> Wi-Fi (or put both on your phone\'s hotspot and set <code>REAR_URL</code> to the camera\'s address there).</p><p class="check">✅ "Rear view" shows the camera on the back of the helmet.</p>'),
 ('Start it with the helmet', '<p>Make it run at start-up (for example a systemd service or an autostart entry), so switching the helmet on brings up the visor.</p><p class="check">✅ Power on, wait about 30 s: the smart visor is running and listening.</p>')],
build=[('Fit it', '<ol><li>The rear camera in a small pod on the back of the helmet, facing backwards, powered from the helmet\'s 5 V.</li><li>The microphone near your mouth, away from any fan.</li><li>The suit brain\'s USB cable runs to the Pi through the neck seal.</li><li>Leave air gaps and a fan: the Pi, camera and screen together get warm in a sealed helmet.</li></ol><p class="check">✅ Walking around, you can check behind you and your suit\'s batteries just by asking.</p>')],
safety=['Keep enough real vision to move safely; never wear a camera-only view on stairs, in traffic or in crowds.', 'Heat builds up fast in a sealed helmet: add ventilation and take breaks.', 'Tell people nearby that the helmet has cameras.'],
more=['Add the <strong>thermal camera</strong> as a voice-selected view.', 'Add the <strong>people radar</strong> (LD2450) as blips at the edge of the view.', 'Ask the <strong>AI server</strong> about what you\'re looking at by voice.', 'Use a wake word so it only listens after "visor".'],
challenges=['Add a "battery" command that reads out the lowest limb with text-to-speech.', 'Make the rear view pop up by itself when the rear camera sees movement.'],
))
