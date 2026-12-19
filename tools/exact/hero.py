from lib import *
S = Steps(); st = S.step

T1 = [
st("Tier 1 · Zero: learn the simulators", '''<p>Everything below assumes you can build and run a circuit online. If you haven't yet:</p>
<ul><li><a href="tinkercad.html">Learn Tinkercad</a>: LEDs, resistors, meters, Arduino code, 3D design.</li>
<li><a href="wokwi.html">Learn Wokwi</a>: ESP32 boards, diagram.json, libraries, timing without <code>delay()</code>, serial commands.</li></ul>
<p class="check"><strong>✅ Done when:</strong> you've worked through the Tinkercad course and the Wokwi course up to Level 11 (rebuilding the scene colour band without copying). Not there yet? That's fine: start with Tinkercad Level 0.</p>
<p class="why">🤔 <strong>Why insist on this?</strong> Every hero project is just the basics combined: a sensor, some logic, an output. If those are solid, big projects stop being scary.</p>'''),
]

T2 = [
st("Tier 2 · Motion 1: servos (exact angles)", '''<p>In Wokwi (ESP32 DevKit), add a <code>wokwi-servo</code>: <strong>PWM</strong> → pin 13, <strong>V+</strong> → 5V, <strong>GND</strong> → GND. Add the <strong>ESP32Servo</strong> library.</p>''' + snip("Servo follows a potentiometer", '''
#include <ESP32Servo.h>

Servo eye;

void setup() {
  eye.attach(13);
}

void loop() {
  int reading = analogRead(34);              // pot on pin 34: 0 to 4095
  int angle = map(reading, 0, 4095, 0, 180);
  eye.write(angle);
  delay(15);
}''') + explain([
  ("Servo eye;", "A servo object. A servo is a motor, gearbox and position sensor in one: you tell it an angle and it goes there and holds it."),
  ("eye.attach(13);", "Send the servo's control pulses on pin 13. The pulse width (1–2 ms, 50 times a second) sets the angle."),
  ("analogRead(34)", "The ESP32's ADC is 12-bit: 0 to 4095, not 0 to 1023 like the Uno."),
  ("eye.write(angle)", "Move to 0–180 degrees.")]) +
  '<p class="check"><strong>✅ Done when:</strong> Add a <code>wokwi-potentiometer</code> (SIG → 34) and the servo follows the knob. Then make it move by itself like a looking-around eye, using <code>random()</code> and <code>millis()</code> timing.</p><p class="why">🤔 <strong>Real servos</strong> draw big current spikes. Power them from a separate 5 V supply (share GND with the board), or the ESP32 will reset when they move.</p>'),
st("Tier 2 · Motion 2: DC motors and transistors", '''<p>A DC motor needs far more current than a pin can give, so a transistor switches it. Build this in <strong>Tinkercad</strong> (it has a DC motor and MOSFET): Arduino pin 9 → 220 Ω → MOSFET gate; 10 kΩ from gate to GND; motor between 9 V + and the MOSFET drain; source to GND; a <strong>diode</strong> across the motor, stripe towards +.</p>''' + snip("Motor speed from PWM", '''
void setup() { pinMode(9, OUTPUT); }

void loop() {
  for (int speed = 0; speed <= 255; speed += 5) { analogWrite(9, speed); delay(50); }
  for (int speed = 255; speed >= 0; speed -= 5) { analogWrite(9, speed); delay(50); }
}''') + explain([
  ("MOSFET", "An electronic switch. A small voltage on the gate lets a big current flow from drain to source."),
  ("10 kΩ gate to GND", "Holds the MOSFET off while the board starts up, so the motor doesn't twitch."),
  ("diode across the motor", "A spinning motor makes a voltage spike when switched off. The diode gives it a safe path so it doesn't destroy the transistor."),
  ("analogWrite(9, speed)", "PWM: the motor sees an average voltage, so it runs slower or faster.")]) +
  '<p class="check"><strong>✅ Done when:</strong> The motor speeds up and slows down. Take the diode out: Tinkercad may not show the spike, but in real life that\'s how transistors die. Put it back. For forwards and backwards, see <a href="guide.html?p=deg-p1">Power and RF 1: H-bridges</a>.</p>'),
st("Tier 2 · Motion 3: stepper motors (precise turning)", '''<p>Steppers move in exact steps (200 per turn), perfect for turntables, sand tables and split-flap displays. In Wokwi add a <code>wokwi-a4988</code> driver and a <code>wokwi-stepper-motor</code>.</p>''' + table(["From", "To"], [
  ["ESP32 <strong>26</strong>", "A4988 <strong>STEP</strong>"], ["ESP32 <strong>27</strong>", "A4988 <strong>DIR</strong>"],
  ["A4988 <strong>RESET</strong>", "A4988 <strong>SLEEP</strong> (keeps it awake)"],
  ["A4988 <strong>1A, 1B</strong>", "motor <strong>A+, A−</strong>"], ["A4988 <strong>2A, 2B</strong>", "motor <strong>B+, B−</strong>"],
  ["A4988 <strong>VDD</strong>, <strong>GND</strong>", "ESP32 3V3, GND"]]) + snip("One turn each way", '''
const int STEP_PIN = 26, DIR_PIN = 27;

void turn(int steps, bool clockwise, int usPerStep) {
  digitalWrite(DIR_PIN, clockwise);
  for (int i = 0; i < steps; i++) {
    digitalWrite(STEP_PIN, HIGH);
    delayMicroseconds(5);
    digitalWrite(STEP_PIN, LOW);
    delayMicroseconds(usPerStep);
  }
}

void setup() { pinMode(STEP_PIN, OUTPUT); pinMode(DIR_PIN, OUTPUT); }

void loop() {
  turn(200, true, 2000);   delay(500);
  turn(200, false, 800);   delay(500);
}''') + explain([
  ("A4988", "A stepper driver. It does the hard work of switching the motor's two coils in the right order; you just send pulses."),
  ("STEP pulse", "Each HIGH-LOW pulse moves the motor one step (1.8°)."),
  ("DIR", "HIGH or LOW chooses the direction."),
  ("usPerStep", "Time between steps. Shorter = faster, but too short and a real motor stalls and just buzzes.")]) +
  '<p class="check"><strong>✅ Done when:</strong> The motor turns exactly one revolution each way, slowly then quickly. Then make it accelerate smoothly (start slow, shorten the gap each step): that\'s how 3D printers avoid skipping.</p>'),
]

T3 = [
st("Tier 3 · Light 1: animations on an LED ring", '''<p>Wokwi: a 16-pixel <code>wokwi-led-ring</code> on pin 5. A "comet" is the base of loading spinners, arc reactors and portals.</p>''' + snip("Comet with a fading tail", '''
#include <Adafruit_NeoPixel.h>
const int N = 16;
Adafruit_NeoPixel ring(N, 5, NEO_GRB + NEO_KHZ800);
uint8_t level[N];                       // brightness of each LED

void setup() { ring.begin(); }

void loop() {
  static int head = 0;
  for (int i = 0; i < N; i++) level[i] = level[i] * 0.75;   // everything fades a bit
  level[head] = 255;                                          // the head is full brightness
  head = (head + 1) % N;
  for (int i = 0; i < N; i++) ring.setPixelColor(i, ring.Color(0, level[i] / 2, level[i]));
  ring.show();
  delay(50);
}''') + explain([
  ("uint8_t level[N];", "An array: one brightness number per LED, remembered between loops."),
  ("level[i] * 0.75", "Each loop every LED keeps 75% of its brightness, so old positions fade into a tail."),
  ("head = (head + 1) % N", "Move the head on one place, wrapping from 15 back to 0.")]) +
  '<p class="check"><strong>✅ Done when:</strong> A cyan comet circles the ring. Change 0.75 to 0.9 (longer tail) and 0.5 (shorter), then add a second comet going the other way.</p>'),
st("Tier 3 · Light 2: a colour screen", '''<p>Wokwi: add a <code>wokwi-ili9341</code> 240 × 320 colour screen, wired exactly as in the <code>diagram.json</code> of the vinyl display below, and the <strong>Adafruit ILI9341</strong> and <strong>Adafruit GFX Library</strong> libraries.</p>''' + snip("Shapes and text", '''
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
Adafruit_ILI9341 tft(5, 2, 4);   // CS, D/C, RST

void setup() {
  tft.begin();
  tft.fillScreen(ILI9341_BLACK);
  tft.fillCircle(120, 120, 60, tft.color565(0, 120, 255));
  tft.drawCircle(120, 120, 70, ILI9341_WHITE);
  tft.setTextSize(2);
  tft.setCursor(40, 230);
  tft.print("Hello, hero");
}

void loop() {}''') + explain([
  ("SPI", "The screen uses SPI: a fast 4-wire link (clock, data in, data out, chip select). Fast enough to redraw a whole screen many times a second."),
  ("tft.color565(r, g, b)", "Screens store colour in 16 bits: 5 for red, 6 for green, 5 for blue. This squeezes normal 0–255 colours into that."),
  ("(120, 120)", "Screen coordinates: x across from the left, y <em>down</em> from the top.")]) +
  '<p class="check"><strong>✅ Done when:</strong> A glowing blue circle and your text. Make the circle pulse in size using <code>sin(millis() / 300.0)</code>.</p>'),
]

T4 = [
st("Tier 4 · Senses 1: distance and motion", '''<p>Two sensors that make props feel alive. Both are in Wokwi, with sliders to fake the real world.</p>
<ul><li><strong>HC-SR04 ultrasonic</strong> (<code>wokwi-hc-sr04</code>): TRIG → 12, ECHO → 14, VCC → 5V. It sends a click and times the echo, like a bat.</li>
<li><strong>MPU6050 motion sensor</strong> (<code>wokwi-mpu6050</code>): SDA → 21, SCL → 22, VCC → 3V3. It measures tilt and turning, like a phone.</li></ul>''' + snip("Distance in centimetres", '''
const int TRIG = 12, ECHO = 14;

void setup() { Serial.begin(115200); pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT); }

void loop() {
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 30000);   // how long the echo took
  float cm = us / 58.0;
  Serial.println(cm);
  delay(100);
}''') + explain([
  ("10 µs pulse on TRIG", "Tells the sensor to send one burst of 40 kHz sound."),
  ("pulseIn(ECHO, HIGH, 30000)", "Measure how long ECHO stays HIGH: the time for the sound to get there and back. Give up after 30 ms."),
  ("us / 58.0", "Sound travels about 1 cm every 29 µs, and it goes there and back, so 58 µs per centimetre of distance.")]) +
  '<p class="check"><strong>✅ Done when:</strong> Click the sensor in the simulation and drag its distance: the readings follow. Then make an LED ring show "closer = more LEDs lit": the start of a proximity-sensing prop.</p>'),
st("Tier 4 · Senses 2: build a repulsor in Wokwi", '''<p>A signature build: tilt your palm forward to arm it, hold FIRE to charge (the ring fills and the pitch rises), and it blasts. Wokwi has every part.</p>''' + code("🔌 diagram.json (repulsor)", "repulsor-diagram.json", False) + code("⌨️ sketch.ino (repulsor)", "repulsor.ino", False) +
  '<p>Libraries: <strong>Adafruit MPU6050</strong> and <strong>Adafruit NeoPixel</strong>. To "tilt your hand" in Wokwi, click the MPU6050 while it runs and drag its <strong>acceleration X</strong> slider up towards 1 g.</p>' +
  whys([
  ("A state machine again", "enum State { IDLE, ARMED, CHARGING, FIRING, COOLDOWN };", "Five moods, one at a time. <code>go()</code> changes mood and remembers when it happened, so each state can say 'after 300 ms, move on'. The <code>switch</code> runs only the code for the current mood. This is the same idea as the main path's Step 16 repulsor, and the structure of almost every prop."),
  ("Tilt from gravity", "atan2(x, sqrt(y*y + z*z)) * 180 / PI", "When still, the only force the accelerometer feels is gravity pulling down. How that 9.8 m/s² is shared between its x, y and z axes tells you how it's tilted. <code>atan2</code> turns it into an angle (in radians), and × 180 ÷ π makes it degrees."),
  ("Two angles, not one", "ARM_ANGLE = 60, DISARM_ANGLE = 40", "Arm at 60° but only disarm below 40°. With one threshold, a hand wobbling around 60° would flicker between armed and idle. The gap is called <strong>hysteresis</strong>, the same trick as a thermostat."),
  ("Charge feedback", "tone(BUZZER_PIN, 300 + t);", "The pitch rises with time held, so you can <em>hear</em> it charging. Letting go early cancels. Good props give feedback through light and sound together.")]) +
  '<p class="check"><strong>✅ Done when:</strong> Slide X up: blue glow (ARMED). Hold FIRE: the ring fills with a rising whine, then a white blast and an orange cooldown. Let go halfway: it cancels. The Serial Monitor names each state.</p><p class="hint">💡 Real build: the same code runs on your XIAO boards (change the pins), with a 16-LED ring in a 3D-printed palm disc and a small speaker. Main-path <a href="guide.html?p=repulsor">Step 16</a> covers the glove.</p>'),
st("Tier 4 · Senses 3: sound that's more than beeps", '''<ul><li><strong>Online:</strong> a buzzer can play melodies with <code>tone(pin, frequency, duration)</code>. Play a 4-note "power up" sequence (look up note frequencies: A4 = 440 Hz, and each octave doubles).</li>
<li><strong>Real:</strong> for proper sound effects (a recorded blast, a voice), use a <strong>DFPlayer Mini</strong> (plays MP3s from a microSD card, controlled over serial; about £3) or an I²S amplifier like the communicator's MAX98357A.</li></ul>
<p class="check"><strong>✅ Done when:</strong> Your repulsor plays a rising 4-note power-up when it arms.</p>
<p class="why">🤔 <strong>Why a separate sound chip?</strong> Decoding an MP3 while also animating LEDs and reading sensors is a lot of work. The DFPlayer does the sound by itself, so your ESP32 just says "play track 3".</p>'''),
]

T5 = [
st("Tier 5 · Repair 1: safety first, and what never to open", '''<ul>
<li>Only repair <strong>battery-powered and low-voltage</strong> things to start with: toys, torches, headphones, game controllers, USB gadgets, LED lights with a plug-in adaptor.</li>
<li><strong>Never open:</strong> microwaves, old CRT TVs and monitors, mains power supplies and phone chargers, camera flashes, or anything with a big capacitor and a mains plug. They can hold a dangerous charge after being unplugged.</li>
<li>Unplug and remove batteries before opening anything. Damaged, swollen or punctured lithium batteries: don't charge, don't puncture, take them to a battery recycling point.</li>
<li>Find a <strong>Repair Café</strong> near you (there are hundreds in the UK): volunteers help you fix things and you learn fast.</li></ul>
<p class="check"><strong>✅ Done when:</strong> You can name 3 things you'd happily open and 3 you never would.</p>'''),
st("Tier 5 · Repair 2: the multimeter as a detective", '''<p>Practise in Tinkercad, then on real things.</p>
<ul>
<li><strong>Continuity</strong> (the beep): is there an unbroken path? Use it on cables, switches and fuses, with the power <strong>off</strong>.</li>
<li><strong>Voltage (V)</strong>: is power arriving? Probe across a part with the power on. Black probe on ground, red where you're checking.</li>
<li><strong>Resistance (Ω)</strong>: is a resistor the value it says? Power off, and ideally lift one leg out of the circuit.</li>
<li><strong>Diode test</strong>: diodes and LEDs read about 0.6–2 V one way and nothing the other.</li></ul>
<p>Tinkercad exercise: build the night-light from the Tinkercad course, then ask a friend (or yourself, eyes closed) to change one thing: a wrong resistor, a wire moved one hole along, a reversed LED. Find it using only the multimeter.</p>
<p class="check"><strong>✅ Done when:</strong> You found the fault by measuring, not by looking.</p>'''),
st("Tier 5 · Repair 3: the fault-finding method", '''<ol>
<li><strong>Ask and observe:</strong> what exactly doesn't work? Did anything happen first (dropped, wet, new batteries)? Smell, look for burn marks, bulging capacitors, broken or green-corroded contacts.</li>
<li><strong>Check the easy things:</strong> batteries (measure them, don't trust "new"), the power switch, the fuse, the cable.</li>
<li><strong>Follow the power:</strong> from the battery or plug, measure the voltage at each stage. Where it disappears, the fault is between the last good point and that one.</li>
<li><strong>Half-split:</strong> in a long chain, test the middle first. Good there? The fault is in the second half. Bad? The first half. Repeat. Ten tests can find one fault in a thousand.</li>
<li><strong>Fix, then test it fully</strong> before closing it up.</li></ol>
<p>Common faults you'll fix most: a broken wire where a cable bends, a cracked ("dry") solder joint, dirty or corroded battery contacts (clean with vinegar on a cotton bud, then dry), a dead switch, a blown fuse.</p>
<p class="check"><strong>✅ Done when:</strong> Fix something real: a toy with corroded battery contacts, headphones that cut out (resolder or replace the plug), or a USB cable that only charges at an angle.</p>'''),
]

POVWHY = [
("Persistence of vision", "", "Your eye holds onto light for about a tenth of a second. Spin a line of LEDs 20 times a second and, at each angle, light them with that angle's part of the picture: your brain blends all the lines into one complete, floating, round image. Bicycle wheel lights and 'holographic' advertising fans work the same way."),
("Slices", "const int SLICES = 120;", "A turn is split into 120 slices (every 3°). For each slice, the code decides the colour of all 24 LEDs: that's one 'column' of the round picture. 120 × 24 = 2,880 'pixels' in polar form (angle and distance) rather than rows and columns."),
("Drawing a record from maths", "int groove = (led % 2) ? 28 : 12;\nfloat sheen = pow(fabs(cos(angle - PI / 4)), 16);", "Alternating dark rings look like grooves. The sheen uses cosine: it's 1 at 45° and 225° and drops away elsewhere; raising it to the power 16 makes that peak narrow and sharp, like light catching the grooves. The label is red with a cream rim, and a cream 'logo' wedge that rotates a little each turn (<code>spin</code>), so the record looks like it's actually spinning."),
("The online version: a screen as your eye", "float r = 6 + led * 4.4;\nint x = 120 + r * cos(angle), y = 160 + r * sin(angle);", "Wokwi can't spin anything, but it can show what your eye would see. For each slice, every LED's position is worked out with trigonometry (distance × cos and sin of the angle) and drawn on the screen. The screen keeps what was drawn, just like your eye does, so the picture builds up as the 'arm' sweeps round."),
("Knowing where the arm is: the hall sensor", "void IRAM_ATTR onHall() {\n  period = now - lastIndex;\n  lastIndex = now;\n}", "A small magnet is fixed to the base and a hall-effect sensor rides on the arm. Each time it passes the magnet, an interrupt records the time. The gap since the last pass is how long one turn takes (<code>period</code>), and the time since the last pass tells you where the arm is now. <code>IRAM_ATTR</code> keeps the interrupt code in fast memory so it runs instantly. <code>volatile</code> tells the compiler these values change behind its back."),
("Which slice is it now?", "int slice = (t * SLICES / period) % SLICES;", "If a turn takes 50,000 µs and 12,500 µs have passed, the arm is a quarter of the way round, so slice 30 of 120. Working it out fresh every loop means the picture stays still even if the motor speeds up or slows down. If the arm stops (no pulse for two turns' worth), the LEDs go dark."),
("Why DotStar (APA102) LEDs", "Adafruit_DotStar strip(LEDS, DOTSTAR_BGR);", "NeoPixels use one wire with strict timing and update slowly; at 2,400 slices a second they can't keep up and the picture smears. DotStars have a separate clock wire and can be driven by the chip's hardware SPI at several MHz, so a full update takes around a tenth of a millisecond."),
("Loading any image", "#define USE_IMAGE 1\n#include \"image.h\"", "The converter script reads any picture and samples it along each of the 120 angles at 24 distances, writing the colours into <code>image.h</code>. With <code>USE_IMAGE 1</code> the display shows your picture instead of the record. Round pictures work best (album covers, logos, planets, eyes)."),
]

POV = [
st("Signature build: what it is and how it works", '''<p>A single arm of LEDs spins fast, and your eye sees a full round picture floating in the air: here, a <strong>spinning vinyl record</strong> with grooves, shine and a turning label. It can load <strong>any image</strong>: an album cover, a portal, a planet, an eye.</p>
<p><img src="assets/img/pov-vinyl-preview.png" alt="Preview of the vinyl record image the display draws" style="max-width:240px;width:100%;border-radius:8px"></p>''' + whys(POVWHY[:1])),
st("Prototype it in Wokwi", '''<ol><li>New <strong>ESP32</strong> project. Libraries: <strong>Adafruit ILI9341</strong>, <strong>Adafruit GFX Library</strong>.</li>
<li>Paste the circuit and the code. Keep <code>ONLINE_PROTOTYPE 1</code>.</li>
<li>Press ▶ and watch the record draw itself as the virtual arm sweeps round. The label's cream wedge moves round a little each turn.</li></ol>''' + code("🔌 diagram.json", "pov-diagram.json", False) + code("⌨️ sketch.ino (online and real)", "pov.ino", False) +
  '<p class="check"><strong>✅ Done when:</strong> A spinning vinyl record appears, like the preview above. Change <code>SLICES</code> to 36: the picture gets blocky round the edge. That\'s angular resolution.</p>'),
st("Understand the code (the why)", whys(POVWHY[1:])),
st("Load your own image", '''<ol><li>On your computer, install Python 3 and Pillow (<code>pip install pillow</code>).</li>
<li>Save the converter below as <code>pov-convert.py</code>, then run <code>python pov-convert.py my-picture.png</code>. It writes <code>image.h</code>.</li>
<li>In Wokwi, add a new file tab called <code>image.h</code> and paste its contents. Set <code>USE_IMAGE 1</code> and run.</li></ol>''' + code("🐍 pov-convert.py", "pov-convert.py", False) +
  explain([("(led + 0.5) / LEDS * 127", "How far from the centre this LED is, in picture pixels (the picture is resized to 256 × 256, so 127 is its edge)."),
           ("128 + r * cos(angle)", "The same polar-to-x,y maths as the display, run the other way: 'which pixel of the picture sits under this LED at this angle?'"),
           ("{%d,%d,%d}", "Writes each colour as C code, so the sketch can include it directly.")]) +
  '<p class="check"><strong>✅ Done when:</strong> Your picture appears on the Wokwi screen, round and complete.</p>'),
st("Build it for real", table(["Part", "Notes"], [
  ["Seeed XIAO ESP32-S3 (on the arm)", "Light and small. Uses its hardware SPI pins: MOSI <strong>D10</strong>, SCK <strong>D8</strong>."],
  ["24 × APA102 / SK9822 LEDs (144/m strip)", "About 17 cm of strip = an arm about 34 cm across when spinning."],
  ["A3144 hall-effect sensor + small magnet", "Sensor on the arm to <strong>D0</strong> (pull-up on), magnet fixed to the base."],
  ["Small 3.7 V LiPo on the arm, opposite the LEDs", "Acts as the counterweight. A slide switch to turn it on."],
  ["DC motor 6–12 V with its own supply, or a PC fan motor", "Around 1,200 rpm (20 turns a second). A PWM speed control from Tier 2 helps."],
  ["3D-printed or laser-cut arm and hub, clear acrylic guard", "A safety enclosure is not optional."]]) +
  '''<ol><li>Set <code>ONLINE_PROTOTYPE 0</code>, upload with the arm off the motor, and check the LEDs light when you wave the magnet past the sensor.</li>
<li>Mount everything, then <strong>balance</strong> the arm: spin it gently by hand; if it always stops with the same side down, add weight to the other side.</li>
<li>Put the clear guard on, then bring the motor up to speed slowly.</li></ol>
<p class="warn">⚠️ A spinning arm can hit hard and throw loose parts. Always run it inside a clear guard, glue and screw everything down, tie back hair and keep fingers away. Start slow. Spinning LED patterns can affect people with photosensitive epilepsy: avoid strobing images and fast flashing.</p>
<p class="check"><strong>✅ Done when:</strong> A stable, floating vinyl record in the air. If it drifts round, check the hall sensor gives exactly one clean pulse per turn.</p>'''),
]

HEROES = [
("🪄 Fantasy", [
  ("Spell wand that controls your home", "Flick and twirl gestures (MPU6050) turn lights on, change colours or play music through Home Assistant. Gesture recognition with Edge Impulse.", "Tiers 3–4 + Step 19", "Gestures online in Wokwi"),
  ("Glowing rune sword", "Runes light up along the blade; swinging it plays whooshes and clashes (motion sensor + DFPlayer).", "Tiers 3–4", "Light and motion online"),
  ("Animatronic dragon eye", "An eye that blinks, looks around and follows people (servos + ultrasonic or radar).", "Tiers 2, 4", "Servos online"),
  ("Weather crystal ball", "A frosted globe that glows and swirls in tomorrow's weather colours, fetched over Wi-Fi.", "Tiers 3 + Wokwi Level 10", "Fully online"),
  ("Portal infinity mirror", "A mirror that looks like a tunnel into another world, swirling when someone walks past.", "Tier 3", "Animation online"),
  ("Haunted portrait", "Eyes on a painting that follow you across the room (servos + distance sensor).", "Tiers 2, 4", "Servos online")]),
("🔬 Real tech", [
  ("Acoustic levitator", "Floats tiny polystyrene balls in mid-air on standing sound waves from 40 kHz ultrasonic transducers. Real lab physics, safe low voltage.", "Tier 2 + Signals", "Timing online"),
  ("Magnetic levitation display", "An object floats under an electromagnet, held steady by a hall sensor and PID control.", "Tier 2 + Degree: Signals 4", "PID online"),
  ("Self-balancing robot", "Two wheels, a motion sensor and steppers, balancing like a Segway.", "Tiers 2, 4 + PID", "Partly online"),
  ("Kinetic sand table", "A hidden magnet dragged by steppers draws patterns in sand under glass.", "Tier 2 (steppers)", "Steppers online"),
  ("Split-flap display", "Clacking letters like an old train station board, one stepper per character.", "Tier 2", "Steppers online"),
  ("Theremin", "Play music by waving your hands near two distance sensors: one sets pitch, one volume.", "Tiers 4 + Signals", "Fully online"),
  ("Holographic fan", "The vinyl display, scaled up with more LEDs and animated images.", "Signature build", "Online first")]),
("🚀 Sci-fi", [
  ("Mechanical iris door or box", "Blades spiral open like a sci-fi airlock, driven by one servo.", "Tier 2 + 3D design", "Servo online"),
  ("Arc reactor chest piece", "Breathing, spinning comet light with a charge-up when you press it.", "Tier 3", "Fully online"),
  ("Laser harp", "Beams of light you 'pluck' to play notes (only use class 1 or 2 lasers, under 1 mW; never point at eyes).", "Tiers 3–4", "Logic online"),
  ("Gesture robot arm", "A robot arm that copies your hand's movement from a motion-sensor glove.", "Tiers 2, 4", "Servos and sensor online"),
  ("Repulsor gauntlet, full version", "The Tier 4 repulsor plus haptics, sound effects and a matching chest reactor over ESP-NOW.", "Tier 4 + communicator", "Online first"),
  ("Smart visor and team badges", "Your exact builds, linked: the visor shows your team's locations.", "Exact builds", "Online first")]),
]

def hero_table():
    out = ''
    for cat, items in HEROES:
        out += f'<h3>{cat}</h3>' + ''.join(f'<div class="hero-item"><strong>{a}</strong><p>{b}</p><p class="muted">🧩 {c} · 💻 {d}</p></div>' for a, b, c, d in items)
    return out

HERO = [
st("Mega hero projects: pick one and design it yourself", '''<p>These have no step-by-step guide on purpose. You now have every skill they need. For the one you choose:</p>
<ol><li>Write down what it must do (3–5 sentences).</li><li>Draw a block diagram: power → brain → sensors → outputs.</li><li>List the tiers it uses, and prototype each block online first.</li><li>Then build it one block at a time on a breadboard, and finally make it wearable or displayable.</li></ol>
<p class="muted">Ask for any of these and it can become an exact build.</p>''' + '<div class="unlockable" data-unlock="6" data-unlock-name="Mega hero builds">' + hero_table() + '</div>'),
]

HOWTO = '''<h2>How the ladder works</h2>
<ul><li><strong>Tier 1 · Zero:</strong> the Tinkercad and Wokwi courses.</li>
<li><strong>Tier 2 · Motion:</strong> servos, DC motors, steppers.</li>
<li><strong>Tier 3 · Light:</strong> LED animations and colour screens.</li>
<li><strong>Tier 4 · Senses:</strong> distance, motion, sound, and a repulsor you can run online.</li>
<li><strong>Tier 5 · Repair:</strong> safety, the multimeter as a detective, and fault-finding on real things.</li>
<li><strong>Signature build:</strong> a spinning LED display that shows a vinyl record, or any image you load.</li>
<li><strong>Mega hero:</strong> fantasy, real-tech and sci-fi projects you design yourself.</li></ul>
<p class="muted">Every level explains what each piece means and ends with a ✅ check that makes you change something. Most of it runs online for free.</p>'''

page("hero.html", "Zero to mega hero", "index.html#learn-tools", "Learn the tools",
     "Skills ladder · 🦸 Zero to mega hero",
     "A ladder from your first simulation to building motorised props, spinning image displays, repulsors and your own fantasy, real-tech and sci-fi inventions, with repair skills along the way.",
     HOWTO,
     [("🟢 Tier 1: Zero", "", T1), ("⚙️ Tier 2: Motion", "", T2), ("💡 Tier 3: Light", "", T3), ("🖐️ Tier 4: Senses and the repulsor", "", T4),
      ("🔧 Tier 5: Repair and fault-finding", "", T5), ("💿 Signature build: the spinning vinyl LED display", "", POV), ("🦸 Mega hero", "", HERO)],
     "", "hero")
print("steps", S.n)
