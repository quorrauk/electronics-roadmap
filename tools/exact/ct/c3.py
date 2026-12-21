# Level C3: Talking to parts. Libraries, servos, NeoPixels, I2C, an OLED, a motion sensor, an SPI colour screen.
from ct.common import L, Boss, join, led, button, pot, buzzer, servo, ring, oled, mpu, tft

LEVEL = dict(
    id='c3', title='C3 · Talking to parts', icon='🧩',
    blurb='Use libraries to drive servos, NeoPixels, screens and sensors, and learn the buses they talk over: I²C and SPI. After this, most parts in your projects are a library and a few lines away.',
    lessons=[
L('c3-1', 'Libraries and servos',
  idea='''<p>A <strong>library</strong> is code someone else wrote so you don't have to: <code>#include &lt;Servo.h&gt;</code> brings in everything needed to drive a hobby servo. You make an <strong>object</strong> (<code>Servo eye;</code>), connect it to a pin (<code>eye.attach(9)</code>) and tell it what to do (<code>eye.write(90)</code> = turn to 90°).</p>
<p>A servo has a motor, gears and a position sensor inside. It reads a pulse 50 times a second: about 1 ms wide means 0°, 2 ms means 180°. The library makes those pulses for you, in the background.</p>
<p>In Wokwi, libraries are added in the <strong>Library Manager</strong> tab. Servo is built in, so this one needs nothing added.</p>''',
  why='Eyes that look around, jaws that talk, faceplates that open, tails that wag: every moving prop part you\'ve planned is a servo or a motor.',
  predict=('''#include <Servo.h>
Servo s;
void setup() { s.attach(9); }
void loop() {
  s.write(0);   delay(1000);
  s.write(180); delay(1000);
  s.write(90);
}''', 'What does the servo do?', ['0°, 180°, then straight on to 0° again: 90° flashes by too fast to reach', '0°, 180°, 90°, each held for a second', 'Sweeps smoothly', 'Nothing until 90°'], 0,
     'write() only sets the target. The servo needs time to get there, and the next loop sets 0° again a microsecond later. A servo moves about 60° in 0.1–0.2 s.'),
  sketch='''// Lesson C3-1: a knob points a servo, and a second mode sweeps it smoothly
// Board: Arduino Uno

#include <Servo.h>

const int KNOB = A0, SERVO_PIN = 9, BUTTON = 2;
Servo eye;
bool sweeping = false, wasPressed = false;
int angle = 90, step = 1;
unsigned long lastMove = 0;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  eye.attach(SERVO_PIN);
}

void loop() {
  unsigned long now = millis();
  bool pressed = digitalRead(BUTTON) == LOW;
  if (pressed && !wasPressed) sweeping = !sweeping;   // the button swaps modes
  wasPressed = pressed;

  if (!sweeping) {
    //@TODO map the knob (0..1023) to an angle (0..180) and send it to the servo
    angle = map(analogRead(KNOB), 0, 1023, 0, 180);
    eye.write(angle);
    //@END
  } else if (now - lastMove >= 15) {                 // one degree every 15 ms: a smooth, non-blocking sweep
    lastMove = now;
    //@TODO move angle by step; at 0 or 180 turn round (step = -step); write it to the servo
    angle += step;
    if (angle <= 0 || angle >= 180) step = -step;
    eye.write(angle);
    //@END
  }
  delay(5);
}''',
  circuit=join(servo('eye', 9, 'Servo (eye)'), pot('knob', 'A0', 'Knob'), button('btn', 2, 'blue', 'MODE')),
  explain=[('#include <Servo.h>', 'Bring in the Servo library. Angle brackets mean "an installed library".'),
           ('Servo eye;', 'Make a Servo object called eye. One object per servo.'),
           ('eye.attach(SERVO_PIN);', 'Start making pulses on that pin. The dot means "this object\'s attach function".'),
           ('eye.write(angle);', 'Set the target angle, 0–180. The servo gets there on its own.'),
           ('now - lastMove >= 15', 'Lesson C2-2 again: one small move per tick gives a smooth sweep without delay().')],
  done='Turning the knob points the servo; pressing MODE makes it sweep smoothly back and forth, and pressing again hands control back to the knob.',
  challenges=[dict(t='Make the sweep go only between {a}° and {b}°.', v=dict(a=[20, 60], b=[120, 160]), done='The servo never goes outside {a}–{b}°.'),
              dict(t='Ease in and out: slow near the ends, fast in the middle of the sweep.', v={}, done='It looks like a natural head turn, not a robot. Hint: vary the 15 ms.'),
              dict(t='Add a second servo on pin {p} that mirrors the first (180 − angle).', v=dict(p=[10, 11]), done='The two move like a pair of eyes going cross-eyed and back.')],
  bug=('''#include <Servo.h>
Servo jaw;

void setup() {
  jaw.attach(9);
}

void loop() {
  jaw.write(20);
  delay(400);
  jaw.write(70);
  delay(400);
}''', '  jaw.attach(9);\n', '',
       'The jaw servo never moves at all.',
       'Without attach() the library doesn\'t know which pin to pulse, so write() changes a number that nothing uses. Every Servo object needs attach() once in setup().'),
  quiz=[('What does servo.write(90) do?', ['Sets the target angle to 90°; the servo moves there itself', 'Turns the servo 90° more', 'Spins it at 90 rpm', 'Waits 90 ms'], 0, 'It\'s a position, not a movement.'),
        ('Roughly what pulse width means 180°?', ['2 ms', '20 ms', '180 µs', '1 s'], 0, '1 ms ≈ 0°, 1.5 ms ≈ 90°, 2 ms ≈ 180°, repeated every 20 ms. Check your servo\'s datasheet: some go 0.5–2.5 ms.'),
        ('Why must a real servo NOT be powered from the Uno\'s 5V pin in a big prop?', ['Servos can pull 1 A or more when they start, which resets the board', 'Servos need 12 V', 'The pin is an input', 'It\'s fine'], 0, 'Give servos their own 5–6 V supply and join the grounds. See "Power the servos properly" on the robot skull build.')],
  look='Find the datasheet for the SG90 micro servo. What pulse widths and what stall current does it list?'),

L('c3-2', 'NeoPixels: colour on every LED',
  idea='''<p>A <strong>NeoPixel</strong> (WS2812) is an RGB LED with a tiny chip inside. They chain together: one data wire runs through all of them, and each LED takes its own colour from the stream and passes the rest on. One pin can drive hundreds.</p>
<p>The Adafruit_NeoPixel library keeps a colour for each pixel in memory. You change them with <code>setPixelColor(i, r, g, b)</code>, and nothing happens until you call <code>show()</code>, which sends them all at once.</p>
<p>Each pixel can draw up to 60 mA at full white. 16 pixels × 60 mA ≈ 1 A: more than USB should give. That's why everyone sets the brightness down.</p>''',
  why='Reactor rings, chest lights, wings, eyes, the arc of a blade: nearly every glowing prop uses addressable LEDs.',
  predict=('''strip.setPixelColor(0, 255, 0, 0);
strip.setPixelColor(1, 0, 0, 255);
delay(1000);''', 'The ring was off. What do you see after these lines?', ['Still off', 'Pixel 0 red, pixel 1 blue', 'All red', 'Purple'], 0,
     'Nothing has been sent until show() is called. setPixelColor only changes the colours in memory.'),
  sketch='''// Lesson C3-2: a spinning "reactor" ring
// Board: Arduino Uno

#include <Adafruit_NeoPixel.h>

const int RING_PIN = 6, PIXELS = 16;
Adafruit_NeoPixel ring(PIXELS, RING_PIN, NEO_GRB + NEO_KHZ800);
int head = 0;
unsigned long lastStep = 0;

void setup() {
  ring.begin();
  ring.setBrightness(60);      // out of 255: saves power and your eyes
  ring.show();                 // all off to start
}

void loop() {
  if (millis() - lastStep < 60) return;   // nothing to do yet
  lastStep = millis();

  ring.clear();
  //@TODO light the head pixel bright cyan, and the two pixels behind it dimmer, as a fading tail
  ring.setPixelColor(head, 0, 255, 255);
  ring.setPixelColor((head + PIXELS - 1) % PIXELS, 0, 80, 80);
  ring.setPixelColor((head + PIXELS - 2) % PIXELS, 0, 20, 20);
  //@END
  ring.show();
  head = (head + 1) % PIXELS;
}''',
  circuit=ring('ring', 6),
  libs=['Adafruit NeoPixel'],
  explain=[('Adafruit_NeoPixel ring(PIXELS, RING_PIN, NEO_GRB + NEO_KHZ800);', 'Make the strip object: how many pixels, which pin, and the colour order and speed most WS2812s use.'),
           ('ring.setPixelColor(i, r, g, b);', 'Set pixel i in memory. Pixels count from 0.'),
           ('ring.show();', 'Send every pixel\'s colour down the wire. Takes about 30 µs per pixel.'),
           ('(head + PIXELS - 1) % PIXELS', 'The pixel behind head, wrapping from 0 back to 15. Adding PIXELS first stops it going negative.'),
           ('if (... < 60) return;', 'Leave loop() early if it isn\'t time yet. Same idea as C2, written another way.')],
  done='A bright cyan dot with a fading tail spins round the ring, about one lap a second.',
  challenges=[dict(t='Make the tail {n} pixels long, each half as bright as the one in front.', v=dict(n=[3, 6]), done='A smooth comet with {n} pixels.'),
              dict(t='Use a knob on A0 to set the spin speed from {lo} to {hi} ms per step.', v=dict(lo=[10, 30], hi=[150, 300]), done='Turning the knob speeds the comet up and slows it down.'),
              dict(t='Make the whole ring breathe {c} instead of spinning (all pixels fade up and down together).', v=dict(c=['red', 'purple', 'amber']), done='The ring pulses {c} with no flicker.')],
  bug=('''#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel ring(16, 6, NEO_GRB + NEO_KHZ800);

void setup() {
  ring.begin();
}

void loop() {
  for (int i = 0; i < 16; i++) {
    ring.setPixelColor(i, 255, 0, 0);
    ring.show();
    delay(50);
  }
  ring.clear();
  ring.show();
}''', 'for (int i = 0; i < 16; i++) {', 'for (int i = 1; i <= 16; i++) {',
       'The wipe never lights the first pixel, and on real hardware memory gets corrupted.',
       'Pixels count from 0 to 15. Starting at 1 skips pixel 0, and pixel 16 doesn\'t exist: the library ignores it, but the same mistake with your own arrays writes past the end.'),
  quiz=[('What does show() do?', ['Sends every pixel\'s stored colour to the LEDs', 'Turns the strip on', 'Sets one pixel', 'Clears the strip'], 0, 'Change as many as you like, then one show().'),
        ('About how much current can 30 pixels draw at full white?', ['1.8 A', '60 mA', '18 mA', '30 A'], 0, '30 × 60 mA = 1.8 A. Plan the power supply from this sum.'),
        ('Why put a 300–500 Ω resistor in the data line and a big capacitor across the power on real strips?', ['To protect the first pixel from spikes', 'To make them brighter', 'The library needs it', 'To slow the data'], 0, 'Adafruit\'s "NeoPixel Überguide" explains both. Wokwi doesn\'t need them; real strips do.')],
  look='Read the "Best practices" section of Adafruit\'s NeoPixel Überguide. Note the three rules for powering a long strip.'),

L('c3-3', 'I²C: many chips on two wires',
  idea='''<p><strong>I²C</strong> (say "I squared C") is a bus: many chips share two wires, <strong>SDA</strong> (data) and <strong>SCL</strong> (clock). On the Uno they're A4 and A5. Each chip has an <strong>address</strong>, a number from 0x08 to 0x77, and only answers when called by its address.</p>
<p>Your board starts every conversation: "chip 0x3C, are you there?" A chip that hears its address pulls the line to say yes (an <strong>ACK</strong>). That lets you <strong>scan</strong> the bus and list everything connected.</p>
<p>Two chips with the <strong>same</strong> address on one bus will clash. Many chips have an address pin to pick a second address.</p>''',
  why='Screens, motion sensors, clocks, temperature sensors, servo drivers: most small modules in your builds are I²C. The scanner is the first thing to run when one "doesn\'t work".',
  predict=('''// An OLED (address 0x3C) and an MPU6050 motion sensor (0x68) on the bus.
for (byte a = 1; a < 127; a++) {
  Wire.beginTransmission(a);
  if (Wire.endTransmission() == 0) { Serial.print("0x"); Serial.println(a, HEX); }
}''', 'What does the scanner print?', ['0x3C and 0x68', '0x3C only', 'Every address from 1 to 126', '60 and 104'], 0,
     'Only addresses that answer (endTransmission returns 0) print, in hex. (60 and 104 are the same numbers in decimal.)'),
  sketch='''// Lesson C3-3: an I2C scanner
// Board: Arduino Uno. SDA = A4, SCL = A5.

#include <Wire.h>

void setup() {
  Serial.begin(9600);
  Wire.begin();                     // join the bus as the controller
  Serial.println("Scanning I2C...");
  int found = 0;
  for (byte address = 1; address < 127; address++) {
    Wire.beginTransmission(address);
    byte result = Wire.endTransmission();   // 0 means a chip said yes
    //@TODO when result is 0, print the address in hex (0x3C style) and count it
    if (result == 0) {
      Serial.print("Found a chip at 0x");
      if (address < 16) Serial.print("0");
      Serial.println(address, HEX);
      found++;
    }
    //@END
  }
  Serial.print(found);
  Serial.println(" device(s) found.");
}

void loop() {}''',
  circuit=join(oled(), mpu()),
  explain=[('#include <Wire.h>', 'The I²C library. Built into every Arduino board package.'),
           ('Wire.begin();', 'Start the I²C hardware. On the Uno it takes over A4 and A5.'),
           ('Wire.beginTransmission(address);', 'Get ready to talk to one address. Nothing is sent yet.'),
           ('Wire.endTransmission()', 'Send it, and report: 0 = acknowledged, 2 = nobody at that address, others = bus errors.'),
           ('Serial.println(address, HEX);', 'Print the number in base 16, the way datasheets write addresses.')],
  done='The monitor prints "Found a chip at 0x3C" and "Found a chip at 0x68", then "2 device(s) found."',
  challenges=[dict(t='Look up which address the MPU6050 moves to when its AD0 pin is HIGH. Wire AD0 to 5V and check your scanner agrees.', v={}, done='The scanner now shows 0x69 instead of 0x68.'),
              dict(t='Print a friendly name next to known addresses (0x3C = "OLED", 0x68 = "MPU6050 or RTC").', v={}, done='Each found chip has a name.'),
              dict(t='Rescan every {s} seconds and print only when the list changes.', v=dict(s=[2, 5]), done='Unplug the OLED\'s SDA wire in Wokwi (or edit diagram.json) and the change is reported.')],
  bug=('''#include <Wire.h>

void setup() {
  Serial.begin(9600);
  Wire.begin();
  for (byte a = 1; a < 127; a++) {
    Wire.beginTransmission(a);
    if (Wire.endTransmission() == 0) {
      Serial.print("Found 0x");
      Serial.println(a, HEX);
    }
  }
}
void loop() {}''', '  Wire.begin();\n', '',
       'The scanner finds nothing, even with both chips wired correctly.',
       'Without Wire.begin() the I²C hardware is never switched on, so no call ever reaches the bus. Every Wire sketch needs it once in setup().'),
  quiz=[('Which Uno pins are I²C?', ['A4 (SDA) and A5 (SCL)', '0 and 1', '11 and 13', 'Any two pins'], 0, 'They are also on the two pins by AREF on newer Unos.'),
        ('Two identical sensors both at 0x68 on one bus. What can you do?', ['Use the address pin to move one to 0x69', 'Nothing, they work fine', 'Swap SDA and SCL on one', 'Lower the clock speed'], 0, 'Or use a multiplexer chip like the TCA9548A, or a second bus on an ESP32.'),
        ('Why do I²C lines need pull-up resistors?', ['Chips only ever pull the lines LOW; resistors pull them back HIGH', 'To limit current to the chips', 'To make them faster', 'They don\'t'], 0, 'Most breakout boards have 4.7–10 kΩ pull-ups fitted already.')],
  look='Find the I²C address table in the SSD1306 datasheet. Which pin chooses between 0x3C and 0x3D?'),

L('c3-4', 'An OLED screen',
  idea='''<p>The common 0.96" OLED is 128 × 64 pixels, each on or off, driven by an SSD1306 chip over I²C. The Adafruit_SSD1306 library keeps a copy of the whole screen in the Uno's memory (a <strong>frame buffer</strong>: 128 × 64 ÷ 8 = 1024 bytes, half of the Uno's RAM!).</p>
<p>You draw into the buffer (<code>print</code>, <code>drawRect</code>, <code>fillCircle</code>…) and then call <code>display()</code> to send it all to the screen, the same pattern as NeoPixels' show().</p>
<p>Coordinates start at the <strong>top-left</strong>: x goes right, y goes <strong>down</strong>.</p>''',
  why='An ammo counter, a status HUD, a gauge, a menu: a small screen turns a prop from a light into a gadget.',
  predict=('''display.clearDisplay();
display.setCursor(0, 0);
display.print("AMMO 12");
display.drawRect(0, 20, 128, 10, SSD1306_WHITE);''', 'What is on the screen after these lines?', ['Whatever was there before', 'AMMO 12 and an empty box', 'A blank screen', 'Only the box'], 0,
     'Everything went into the buffer. Nothing reaches the screen until display.display().'),
  sketch='''// Lesson C3-4: a charge gauge on an OLED
// Board: Arduino Uno. OLED on I2C (A4, A5), knob on A0.

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);   // width, height, bus, no reset pin
const int KNOB = A0;

void setup() {
  Serial.begin(9600);
  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println("OLED not found: check wiring and address");
    while (true) {}                              // stop here
  }
  display.setTextColor(SSD1306_WHITE);
}

void loop() {
  int pct = map(analogRead(KNOB), 0, 1023, 0, 100);
  display.clearDisplay();
  display.setTextSize(2);
  display.setCursor(0, 0);
  display.print("CHARGE");
  //@TODO draw a box 128 wide and 16 high at y = 30, then fill it to pct percent of its width
  display.drawRect(0, 30, 128, 16, SSD1306_WHITE);
  display.fillRect(2, 32, map(pct, 0, 100, 0, 124), 12, SSD1306_WHITE);
  //@END
  display.setTextSize(1);
  display.setCursor(0, 54);
  display.print(pct);
  display.print(" %");
  display.display();
  delay(50);
}''',
  circuit=join(oled(), pot('knob', 'A0', 'Knob')),
  libs=['Adafruit SSD1306', 'Adafruit GFX Library'],
  explain=[('Adafruit_SSD1306 display(128, 64, &Wire, -1);', 'The screen object: size, which I²C bus (&Wire means "the Wire bus itself"), and -1 for "no reset pin".'),
           ('display.begin(SSD1306_SWITCHCAPVCC, 0x3C)', 'Start the screen at address 0x3C. It returns false if there\'s no answer, which is why we check it.'),
           ('while (true) {}', 'Stop forever. Better than carrying on and drawing to a screen that isn\'t there.'),
           ('display.fillRect(x, y, w, h, colour);', 'A filled rectangle. The width comes from map(), so the bar follows the knob.'),
           ('display.display();', 'Send the 1024-byte buffer to the screen.')],
  done='CHARGE is shown in big letters, and a bar under it fills and empties as you turn the knob, with the percentage below.',
  challenges=[dict(t='Make the bar flash when the charge is below {p} %.', v=dict(p=[10, 25]), done='Under {p} % the bar blinks; above it the bar is steady.'),
              dict(t='Show an ammo counter: {a} shots, a button on pin 2 fires one, drawn as {a} small rectangles.', v=dict(a=[6, 12]), done='Each press removes one rectangle.'),
              dict(t='Draw a round gauge needle with drawLine and sin/cos, pointing from -90° to +90°.', v={}, done='The needle sweeps across a half circle with the knob.')],
  bug=('''#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 display(128, 64, &Wire, -1);

void setup() {
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.setTextColor(SSD1306_WHITE);
}

void loop() {
  display.clearDisplay();
  display.setCursor(0, 0);
  display.print(millis() / 1000);
  display.display();
}''', '  display.clearDisplay();\n  display.setCursor', '  display.setCursor',
       'The seconds counter turns into a solid smudge of white after a few seconds.',
       'Without clearDisplay() each new number is drawn on top of the old ones in the buffer. Clear, draw, display: every frame.'),
  quiz=[('Where is (0, 0) on the OLED?', ['Top-left', 'Bottom-left', 'Centre', 'Top-right'], 0, 'y increases downwards on almost every screen.'),
        ('Why does the SSD1306 library use so much of the Uno\'s memory?', ['It keeps a 1 KB copy of the whole screen', 'Fonts are big', 'I²C needs buffers', 'It doesn\'t'], 0, 'On the Uno\'s 2 KB that matters. The ESP32 has hundreds of KB.'),
        ('display.begin() returns false. First thing to check?', ['Wiring and the I²C address (run the scanner)', 'The font size', 'The baud rate', 'The knob'], 0, 'The scanner from lesson C3-3 answers it in seconds.')],
  look='Open the Adafruit GFX library guide (search "Adafruit GFX graphics library"). Find drawBitmap, and the tool it links to for turning an image into a bitmap.'),

L('c3-5', 'A motion sensor',
  idea='''<p>The <strong>MPU6050</strong> measures <strong>acceleration</strong> (including gravity) and <strong>rotation</strong> on three axes, X, Y and Z. Lying flat and still, it feels gravity straight down: about 9.8 m/s² on Z and 0 on X and Y.</p>
<p>Tilt it and gravity shares itself between the axes. From two of them you can work out the tilt angle: <code>atan2(x, z)</code> gives the angle in radians; × 180 ÷ π turns it into degrees.</p>
<p>The Adafruit_MPU6050 library hides the chip's registers. In level C4 you'll talk to the same chip without it.</p>''',
  why='Swing sounds on a blade, gesture spells, step counters, a helmet that knows where you\'re looking: all from this one chip.',
  predict=('''// Sensor lying flat, still. Readings in m/s².
Serial.println(a.acceleration.z);''', 'Roughly what prints?', ['9.8', '0', '-9.8 or 9.8, depending on which way up it is', '1'], 2,
     'It feels gravity along Z: positive one way up, negative upside down. That sign tells you which way up the prop is.'),
  sketch='''// Lesson C3-5: tilt angle from an MPU6050, shown on a servo
// Board: Arduino Uno. MPU6050 on I2C (A4, A5), servo on pin 9.

#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
#include <Servo.h>

Adafruit_MPU6050 imu;
Servo needle;

void setup() {
  Serial.begin(9600);
  if (!imu.begin()) {
    Serial.println("MPU6050 not found");
    while (true) {}
  }
  needle.attach(9);
}

void loop() {
  sensors_event_t a, g, temp;
  imu.getEvent(&a, &g, &temp);              // fills in all three readings
  float tilt = 0;
  //@TODO work out the tilt in degrees from acceleration x and z
  tilt = atan2(a.acceleration.x, a.acceleration.z) * 180.0 / PI;
  //@END
  Serial.print("tilt ");
  Serial.println(tilt, 1);
  //@TODO point the servo: tilt -90..90 becomes angle 0..180 (use constrain too)
  needle.write(constrain((int)tilt + 90, 0, 180));
  //@END
  delay(50);
}''',
  circuit=join(mpu(), servo('needle', 9, 'Servo (needle)')),
  libs=['Adafruit MPU6050', 'Adafruit Unified Sensor', 'Adafruit BusIO'],
  explain=[('sensors_event_t a, g, temp;', 'Three boxes for the readings: acceleration, gyro (rotation) and temperature.'),
           ('imu.getEvent(&a, &g, &temp);', 'The & passes where the boxes are, so the library can fill them in.'),
           ('atan2(x, z)', 'The angle of the point (z, x) from the axis, in radians, the right way round in all four quarters.'),
           ('* 180.0 / PI', 'Radians to degrees. A full circle is 2π radians = 360°.')],
  done='In Wokwi, click the MPU6050 and drag its X acceleration slider: the tilt prints in degrees and the servo needle follows it.',
  challenges=[dict(t='Detect a "swing": print SWING when the gyro\'s z rotation goes over {r} rad/s.', v=dict(r=[2, 5]), done='Dragging the gyro Z slider past {r} prints SWING once per swing.'),
              dict(t='Smooth the tilt: new = old × 0.9 + reading × 0.1 each loop. Compare the jitter.', v={}, done='The needle moves smoothly instead of twitching.'),
              dict(t='Sound a buzzer on pin 8 when tilted more than {d}° either way.', v=dict(d=[30, 60]), done='A beep starts beyond ±{d}°.')],
  bug=('''#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
Adafruit_MPU6050 imu;

void setup() {
  Serial.begin(9600);
  imu.begin();
}

void loop() {
  sensors_event_t a, g, t;
  imu.getEvent(&a, &g, &t);
  float tilt = atan2(a.acceleration.x, a.acceleration.z) * 180.0 / PI;
  Serial.println(tilt);
  delay(100);
}''', '* 180.0 / PI', '* PI / 180.0',
       'Tilting the sensor a long way only ever prints tiny numbers like 0.02.',
       'The conversion is upside down: radians × π ÷ 180 makes them smaller still. Degrees = radians × 180 ÷ π.'),
  quiz=[('A still sensor lying flat reads about 9.8 m/s² on Z. Why isn\'t it 0?', ['It always feels gravity', 'It needs calibrating', 'It\'s moving', 'A bug'], 0, 'An accelerometer can\'t tell gravity from accelerating upwards.'),
        ('What does the gyroscope measure?', ['How fast it\'s rotating', 'Its angle', 'Its height', 'Magnetic north'], 0, 'Rotation speed, in rad/s or °/s. Angle comes from adding it up over time.'),
        ('Which maths function gives a tilt angle from two axes, the right way round in every direction?', ['atan2', 'sin', 'sqrt', 'map'], 0, 'atan alone gets the quarter wrong when x or z is negative.')],
  look='Search "MPU6050 register map pdf" (it\'s a separate document from the datasheet). Find register 0x75. You\'ll use it in level C4.'),

L('c3-6', 'SPI: a fast colour screen',
  idea='''<p><strong>SPI</strong> is another bus, much faster than I²C, used for colour screens and SD cards. It uses separate wires: <strong>MOSI</strong> (data out), <strong>MISO</strong> (data in), <strong>SCK</strong> (clock), plus one <strong>CS</strong> (chip select) wire per device. Instead of addresses, the board pulls a device's CS LOW to talk to it.</p>
<p>On the Uno, MOSI, MISO and SCK are pins 11, 12 and 13. A 320 × 240 colour screen has 76,800 pixels × 2 bytes = 150 KB: far more than the Uno's memory, so these libraries draw straight to the screen instead of keeping a buffer.</p>
<p>Redrawing the whole screen is slow and flickers. Redraw only what changed.</p>''',
  why='Radar screens, smartwatch faces, thermal cameras, wrist computers: anything in full colour is SPI.',
  predict=('''// tft.fillScreen() on a 320x240 screen over SPI at 8 MHz
// sends 320 * 240 * 2 bytes = 153,600 bytes = 1,228,800 bits''', 'Roughly how long does one fillScreen take?', ['About 0.15 s', 'About 1 ms', 'About 10 s', 'Instant'], 0,
     '1.2 million bits ÷ 8 million bits a second ≈ 0.15 s, plus overhead. Do it every loop and you get flicker and a slow prop.'),
  sketch='''// Lesson C3-6: a colour status screen that only redraws what changes
// Board: Arduino Uno. ILI9341 on SPI: CS 10, DC 9, RST 8, MOSI 11, SCK 13, MISO 12.

#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>

Adafruit_ILI9341 tft(10, 9, 8);          // CS, DC, RST
const int KNOB = A0;
int lastLevel = -1;

void setup() {
  tft.begin();
  tft.setRotation(1);                     // landscape: 320 wide, 240 high
  tft.fillScreen(ILI9341_BLACK);          // the slow full clear, once only
  tft.setTextColor(ILI9341_CYAN);
  tft.setTextSize(3);
  tft.setCursor(20, 20);
  tft.print("SHIELD");
  tft.drawRect(18, 80, 284, 44, ILI9341_WHITE);
}

void loop() {
  int level = map(analogRead(KNOB), 0, 1023, 0, 280);
  if (level == lastLevel) return;         // nothing changed: draw nothing
  //@TODO fill the bar up to level in green (red below 70), and black out the rest so the old bar disappears
  uint16_t colour = level < 70 ? ILI9341_RED : ILI9341_GREEN;
  tft.fillRect(20, 82, level, 40, colour);
  tft.fillRect(20 + level, 82, 280 - level, 40, ILI9341_BLACK);
  //@END
  lastLevel = level;
}''',
  circuit=join(tft(), pot('knob', 'A0', 'Knob')),
  libs=['Adafruit ILI9341', 'Adafruit GFX Library', 'Adafruit BusIO'],
  explain=[('Adafruit_ILI9341 tft(10, 9, 8);', 'The screen on SPI: chip select 10, data/command 9, reset 8. MOSI and SCK are fixed by the hardware.'),
           ('tft.setRotation(1);', 'Turn the coordinate system to landscape. 0–3 are the four ways round.'),
           ('if (level == lastLevel) return;', 'The key speed trick: skip drawing when nothing changed.'),
           ('ILI9341_GREEN', 'A 16-bit colour (5 bits red, 6 green, 5 blue). tft.color565(r, g, b) makes any colour.')],
  done='SHIELD is shown in cyan with a bar under it that grows and shrinks smoothly with the knob, turning red below a quarter, with no flicker.',
  challenges=[dict(t='Show the level as a number too, redrawing only the number area.', v={}, done='The number changes without flicker. Hint: print with a background colour, setTextColor(fg, bg).'),
              dict(t='Add a {n}-segment "battery" icon instead of a smooth bar.', v=dict(n=[4, 8]), done='Segments appear and disappear one at a time.'),
              dict(t='Draw a radar sweep: a line from the centre that turns {d}° per frame, rubbing out the previous line.', v=dict(d=[2, 6]), done='A smooth rotating line like a radar screen.')],
  bug=('''#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
Adafruit_ILI9341 tft(10, 9, 8);

void setup() {
  tft.begin();
  tft.fillScreen(ILI9341_BLACK);
  tft.setTextColor(ILI9341_WHITE, ILI9341_BLACK);
  tft.setTextSize(3);
}

void loop() {
  tft.setCursor(10, 10);
  tft.print(millis() / 100);
}''', 'void loop() {\n  tft.setCursor(10, 10);', 'void loop() {\n  tft.fillScreen(ILI9341_BLACK);\n  tft.setCursor(10, 10);',
       'The counter flickers badly and the prop feels sluggish.',
       'fillScreen() in loop() sends 150 KB every frame, so the text vanishes and reappears. Clear once in setup(), then overwrite just the text: setTextColor with a background colour paints over the old digits.'),
  quiz=[('How does SPI pick which device to talk to?', ['Its chip select (CS) pin is pulled LOW', 'An address on the data line', 'By the clock speed', 'Only one device is allowed'], 0, 'One CS pin per device; MOSI, MISO and SCK are shared.'),
        ('Why is SPI used for colour screens rather than I²C?', ['It\'s much faster', 'It uses fewer wires', 'It needs no library', 'I²C can\'t do colour'], 0, 'SPI runs at tens of MHz; I²C usually at 0.1–0.4 MHz.'),
        ('Real ILI9341 modules run at 3.3 V. On a real 5 V Uno you need…', ['Level shifting on the signal lines', 'Nothing', 'A bigger resistor on VCC', 'To use I²C instead'], 0, 'Many modules have a regulator for VCC but not for the signals. Your 3.3 V ESP32 boards avoid this.')],
  look='Find the "Serial Interface" timing diagram in the ILI9341 datasheet. Which pin tells the screen whether a byte is a command or data?'),
    ],
    boss=Boss('robot-skull', 'Boss build: Roving robot eyes',
  brief='''<p>Write the brain of the animatronic robot skull. Two servos: eyes left and right (pin 9) and jaw (pin 10). A 16-pixel NeoPixel ring (pin 6) is the eye glow. A button (pin 2) makes it "talk".</p>
<ul><li>The eyes pick a random target every 1–3 seconds and glide there smoothly, never jumping.</li>
<li>The eye glow breathes slowly; it flashes brighter when the eyes reach a target, as if focusing.</li>
<li>Holding the button flaps the jaw open and shut (about 4 times a second) while held.</li>
<li>No delay() anywhere: eyes, glow and jaw all run at once.</li>
<li>Remember from C3-1: on the Uno, the Servo library takes over the timer behind pins 9 and 10, so don\'t try PWM on them.</li></ul>''',
  hints=['Keep current and target angles for the eyes, and move current one degree towards target every 20 ms.', 'random(30, 151) picks the next target; random(1000, 3001) the next wait.', 'The breathing glow is lesson C2-6\'s t % period trick with setBrightness or scaled colours.'],
  circuit=join(servo('eyes', 9, 'Servo (eyes)'), servo('jaw', 10, 'Servo (jaw)'), ring('glow', 6), button('talk', 2, 'red', 'TALK')),
  libs=['Adafruit NeoPixel'],
  starter='''// Boss C3: roving robot eyes. Eyes servo 9, jaw servo 10, NeoPixel ring 6, TALK button 2.
// Board: Arduino Uno

#include <Servo.h>
#include <Adafruit_NeoPixel.h>

Servo eyes, jaw;
Adafruit_NeoPixel glow(16, 6, NEO_GRB + NEO_KHZ800);
const int TALK = 2;

void setup() {
  pinMode(TALK, INPUT_PULLUP);
  eyes.attach(9);
  jaw.attach(10);
  glow.begin();
  randomSeed(analogRead(A3));   // an unconnected pin gives a different random start each time
}

void loop() {
  // TODO: eyes roam, glow breathes and flashes, jaw talks, all at once
}''',
  solution='''// Board: Arduino Uno
#include <Servo.h>
#include <Adafruit_NeoPixel.h>
Servo eyes, jaw;
Adafruit_NeoPixel glow(16, 6, NEO_GRB + NEO_KHZ800);
const int TALK = 2;
int eyeNow = 90, eyeTarget = 90;
unsigned long lastEye = 0, nextPick = 0, flashAt = 0, lastJaw = 0;
bool jawOpen = false;
void setup() { pinMode(TALK, INPUT_PULLUP); eyes.attach(9); jaw.attach(10); glow.begin(); randomSeed(analogRead(A3)); }
void loop() {
  unsigned long now = millis();
  if (now >= nextPick) { eyeTarget = random(30, 151); nextPick = now + random(1000, 3001); }
  if (now - lastEye >= 20 && eyeNow != eyeTarget) {
    lastEye = now; eyeNow += eyeNow < eyeTarget ? 1 : -1; eyes.write(eyeNow);
    if (eyeNow == eyeTarget) flashAt = now;
  }
  unsigned long p = now % 3000;
  int b = p < 1500 ? map(p, 0, 1499, 20, 120) : map(p, 1500, 2999, 120, 20);
  if (now - flashAt < 150) b = 255;
  for (int i = 0; i < 16; i++) glow.setPixelColor(i, b, 0, 0);
  glow.show();
  if (digitalRead(TALK) == LOW) {
    if (now - lastJaw >= 125) { lastJaw = now; jawOpen = !jawOpen; jaw.write(jawOpen ? 60 : 10); }
  } else if (jawOpen) { jawOpen = false; jaw.write(10); }
}''',
  done='In Wokwi the eye servo glides to a new position every few seconds, the ring breathes red and flashes on each stop, and holding TALK flaps the jaw. Nothing stutters when you press the button.',
  real='The build page puts this in a skull with real eye mechanisms, a separate servo supply and sound.'),
)
