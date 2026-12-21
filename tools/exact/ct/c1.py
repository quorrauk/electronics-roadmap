# Level C1: Pins in and out. Real parts on the virtual Uno: LEDs, buttons, knobs, a buzzer.
from ct.common import L, Boss, join, led, button, pot, buzzer

LEVEL = dict(
    id='c1', title='C1 · Pins in and out', icon='🔌',
    blurb='Drive LEDs, read buttons properly, read knobs, fade with PWM and scale numbers with map(). The skills behind every switch and dial on a prop.',
    lessons=[
L('c1-1', 'Outputs: your own LEDs',
  idea='''<p>Every numbered pin on the Uno can be an <strong>output</strong>: <code>pinMode(pin, OUTPUT)</code>, then <code>digitalWrite(pin, HIGH)</code> puts 5 V on it.</p>
<p>An LED always needs a <strong>resistor</strong> in series (220 Ω here) to limit the current. Without it the LED, or the pin, can burn out on real hardware. Wokwi won't smoke, but it's the habit that saves real parts.</p>
<p>Give pins <strong>names</strong> with <code>const int</code>, so you can move a wire and change one line.</p>''',
  why='When you build the real prop, the wiring may change. Named pins mean the code follows with one edit.',
  predict=('''const int RED = 9, GREEN = 10;
void setup() { pinMode(RED, OUTPUT); pinMode(GREEN, OUTPUT); }
void loop() {
  digitalWrite(RED, HIGH);
  digitalWrite(GREEN, LOW);
  delay(1000);
  digitalWrite(GREEN, HIGH);
  delay(1000);
}''', 'What do you see?', ['Red on all the time; green blinks every other second', 'They take turns', 'Both blink together', 'Only red lights'], 0,
     'Nothing ever turns red off. Green goes off, then on a second later, and the pattern repeats.'),
  sketch='''// Lesson C1-1: a UK traffic light
// Board: Arduino Uno

const int RED = 9, AMBER = 10, GREEN = 11;

void lights(bool r, bool a, bool g) {
  digitalWrite(RED, r);
  digitalWrite(AMBER, a);
  digitalWrite(GREEN, g);
}

void setup() {
  pinMode(RED, OUTPUT);
  pinMode(AMBER, OUTPUT);
  pinMode(GREEN, OUTPUT);
}

void loop() {
  lights(1, 0, 0); delay(3000);    // red
  //@TODO red and amber together for 1 s, then green for 3 s, then amber alone for 1 s
  lights(1, 1, 0); delay(1000);
  lights(0, 0, 1); delay(3000);
  lights(0, 1, 0); delay(1000);
  //@END
}''',
  circuit=join(led('red', 9, 'red'), led('amber', 10, 'orange'), led('green', 11, 'green')),
  explain=[('const int RED = 9, AMBER = 10, GREEN = 11;', 'Three named pins. const means the value can\'t change by accident.'),
           ('void lights(bool r, bool a, bool g)', 'One function sets all three, so each step of the sequence is one line.'),
           ('digitalWrite(RED, r);', 'true/1 is the same as HIGH, false/0 is LOW.')],
  done='The lights go red, red + amber, green, amber, and round again, like a UK junction.',
  challenges=[dict(t='Add a pedestrian phase: all lights off for {s} s after red, with the amber flashing {n} times.', v=dict(s=[2, 4], n=[3, 6]), done='The amber flashes {n} times between red and red + amber.'),
              dict(t='Make a "knight rider" chaser: light 9, 10, 11, 10, 9… one at a time, {ms} ms each.', v=dict(ms=[80, 250]), done='One light sweeps back and forth.'),
              dict(t='Count from 0 to 7 in binary on the three LEDs (green = 1s, amber = 2s, red = 4s).', v={}, done='The pattern goes 000, 001, 010 … 111. Hint: bitRead(n, 0).')],
  bug=('''const int LED_PIN = 9;

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  delay(500);
  digitalWrite(LED_PIN, LOW);
  delay(500);
}''', '  pinMode(LED_PIN, OUTPUT);\n', '',
       'The LED glows very dimly instead of blinking brightly.',
       'Without pinMode OUTPUT the pin is still an input. digitalWrite HIGH on an input just turns on a weak internal pull-up resistor, which lets a trickle through: a dim glow. A classic real-hardware mystery.'),
  quiz=[('Why does an LED need a series resistor?', ['To limit the current so the LED and pin survive', 'To make it brighter', 'To make it blink', 'It doesn\'t, in code'], 0, 'An LED has almost no resistance once it turns on. The resistor sets the current: (5 − 2) V ÷ 220 Ω ≈ 14 mA.'),
        ('About how much current can one Uno pin safely give?', ['20 mA (40 mA absolute max)', '2 A', '500 mA', '1 mA'], 0, 'Check the ATmega328P datasheet: 40 mA is the absolute maximum, 20 mA is comfortable. Motors and strips need a transistor or driver.'),
        ('Why name pins with const int?', ['So moving a wire means changing one line', 'It makes the pin faster', 'Wokwi needs it', 'It saves power'], 0, 'One place to change, and the code reads as RED instead of 9.')],
  look='Open the ATmega328P datasheet (search "ATmega328P datasheet pdf") and find the table "Absolute Maximum Ratings". What is the max current per I/O pin?'),

L('c1-2', 'Inputs: reading a button',
  idea='''<p>A pin set as an <strong>input</strong> reads whether it sees HIGH (near 5 V) or LOW (near 0 V). A button just joins two wires.</p>
<p>Problem: when the button isn't pressed, the pin is joined to nothing. It <strong>floats</strong>, and picks up random noise. Fix: <code>INPUT_PULLUP</code> turns on a resistor inside the chip that gently pulls the pin up to HIGH. Wire the button from the pin to GND, and pressing it pulls the pin LOW.</p>
<p>So with a pull-up: <strong>pressed = LOW</strong>. It feels backwards at first.</p>''',
  why='Every trigger, mode switch and touch pad on your props is read this way. The pull-up saves a resistor on every button.',
  predict=('''pinMode(2, INPUT_PULLUP);
// button between pin 2 and GND
Serial.println(digitalRead(2));''', 'What prints while you are NOT pressing the button?', ['1', '0', 'A random 0 or 1', 'Nothing'], 0,
     'The pull-up holds the pin HIGH (1) until the button connects it to GND.'),
  sketch='''// Lesson C1-2: reading a button
// Board: Arduino Uno

const int BUTTON = 2, LED_PIN = 9;

void setup() {
  Serial.begin(9600);
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  bool pressed = digitalRead(BUTTON) == LOW;    // LOW means pressed, because of the pull-up
  //@TODO light the LED while the button is held, and print pressed or released
  digitalWrite(LED_PIN, pressed);
  Serial.println(pressed ? "pressed" : "released");
  //@END
  delay(100);
}''',
  circuit=join(button('btn', 2, 'blue', 'BUTTON'), led('led', 9, 'red')),
  explain=[('pinMode(BUTTON, INPUT_PULLUP);', 'Input, with the chip\'s internal pull-up resistor (about 30–50 kΩ) switched on.'),
           ('digitalRead(BUTTON) == LOW', 'True while pressed. Storing it in a bool called pressed means the rest of the code reads naturally.'),
           ('pressed ? "pressed" : "released"', 'Pick one of two texts.')],
  done='The LED lights only while you hold the button, and the monitor says pressed or released.',
  challenges=[dict(t='Invert it: the LED is on until you press, like a "dead man\'s switch".', v={}, done='Pressing turns the LED off.'),
              dict(t='Add a second button on pin {p}. Light the LED only when BOTH are held.', v=dict(p=[3, 4]), done='One button alone does nothing.'),
              dict(t='Count how many loops the button has been held, and print it. Hold for about {s} s: what number do you expect?', v=dict(s=[2, 5]), done='About {s} × 10, because each loop takes about 100 ms.')],
  bug=('''const int BUTTON = 2, LED_PIN = 9;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, digitalRead(BUTTON) == LOW);
}''', 'pinMode(BUTTON, INPUT_PULLUP);', 'pinMode(BUTTON, INPUT);',
       'On the real board the LED flickers randomly when nobody touches the button. (Wokwi may hide this one: real pins float, simulated ones often don\'t.)',
       'Plain INPUT has no pull-up, so with the button open the pin floats and reads noise. Use INPUT_PULLUP, or add an external 10 kΩ resistor to 5 V.'),
  quiz=[('With INPUT_PULLUP and the button to GND, pressed reads…', ['LOW', 'HIGH', 'Random', 'Depends on the button'], 0, 'The button connects the pin to GND: LOW.'),
        ('What does a "floating" input do?', ['Reads random noise', 'Always reads LOW', 'Always reads HIGH', 'Damages the pin'], 0, 'It\'s connected to nothing, so tiny stray charges decide what it reads.'),
        ('Why wire buttons to GND rather than to 5 V?', ['The internal resistor is a pull-UP, so the button must pull down', 'GND is safer', 'It uses less power', 'No reason'], 0, 'The chip only has pull-ups built in. (ESP32s have pull-downs too.)')],
  look='Find "pull-up resistor" in the ATmega328P datasheet\'s electrical characteristics. What range of resistance is the internal pull-up?'),

L('c1-3', 'Presses, not holds: edges and bounce',
  idea='''<p>Often you want to react <strong>once per press</strong> (fire one shot, change mode once), not the whole time it's held. That means spotting the moment it <strong>changes</strong>: it was released last time and is pressed now. That's called an <strong>edge</strong>.</p>
<p>Real buttons <strong>bounce</strong>: the metal contacts chatter for a few milliseconds, so one press can look like five. The fix: after a change, ignore the button for about 20–50 ms.</p>''',
  why='Without this, a mode button skips modes and an ammo counter drops 3 shots per pull. Bounce is the most common "my button is haunted" problem.',
  predict=('''bool was = false; int count = 0;
void loop() {
  bool now = digitalRead(2) == LOW;
  if (now && !was) count++;
  was = now;
}''', 'You hold the button down for 3 seconds (no bounce). What is count?', ['1', 'Thousands', '3', '0'], 0,
     'count only goes up when now is true and was is false: the instant it goes down. Holding doesn\'t add more.'),
  sketch='''// Lesson C1-3: one action per press, with debouncing
// Board: Arduino Uno

const int BUTTON = 2, LED_PIN = 9;
bool wasPressed = false;
bool ledOn = false;
int presses = 0;

void setup() {
  Serial.begin(9600);
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  bool pressed = digitalRead(BUTTON) == LOW;
  if (pressed && !wasPressed) {        // it has just gone down: a new press
    presses++;
    Serial.print("Press ");
    Serial.println(presses);
    //@TODO flip the LED: on if it was off, off if it was on
    ledOn = !ledOn;
    digitalWrite(LED_PIN, ledOn);
    //@END
    delay(30);                         // ignore the bounce
  }
  if (!pressed && wasPressed) delay(30); // bounce on release too
  wasPressed = pressed;
}''',
  circuit=join(button('btn', 2, 'green', 'TOGGLE'), led('led', 9, 'yellow')),
  explain=[('pressed && !wasPressed', 'Pressed now, but not last time round: the button has just gone down.'),
           ('wasPressed = pressed;', 'Remember this reading for next time. This line is what makes edge detection work.'),
           ('ledOn = !ledOn;', '! flips a bool: true becomes false and false becomes true.'),
           ('delay(30);', 'A crude debounce: 30 ms of not looking. Level C2 does it without stopping the board.')],
  done='Each click toggles the LED once, and the count goes up by exactly one per click.',
  challenges=[dict(t='Cycle through {n} modes on each press (print "Mode 1", "Mode 2"… then back to 1).', v=dict(n=[3, 5]), done='After mode {n} it wraps to 1. Hint: % again.'),
              dict(t='Make it react on RELEASE instead of press.', v={}, done='The LED changes when you let go.'),
              dict(t='Ammo counter: start with {a} shots, each press fires one, print "click" when empty.', v=dict(a=[5, 12]), done='After {a} presses it prints click.')],
  bug=('''const int BUTTON = 2;
bool wasPressed = false;
int presses = 0;

void setup() {
  Serial.begin(9600);
  pinMode(BUTTON, INPUT_PULLUP);
}

void loop() {
  bool pressed = digitalRead(BUTTON) == LOW;
  if (pressed && !wasPressed) {
    presses++;
    Serial.println(presses);
  }
  wasPressed = pressed;
}''', '  wasPressed = pressed;\n}', '}',
       'The count goes up the whole time the button is held, not once per press.',
       'wasPressed never gets updated, so it\'s always false and every loop looks like a fresh press. Remembering the last reading is half of edge detection.'),
  quiz=[('What is "bounce"?', ['Contacts chattering on and off for a few ms', 'The button springing back', 'A software bug', 'Noise from the USB cable'], 0, 'Mechanical contacts physically bounce. A scope shows it as a burst of pulses.'),
        ('An edge is…', ['The moment a signal changes', 'A pin on the side of the board', 'A long press', 'A HIGH signal'], 0, 'Rising edge: LOW to HIGH. Falling edge: HIGH to LOW.'),
        ('How long does bounce usually last?', ['A few to 20 ms', '1 second', 'Microseconds only', 'It never stops'], 0, 'That\'s why 20–50 ms of ignoring works.')],
  look='Search "Jack Ganssle debouncing guide". Read the part where he measured real switches. What was the worst bounce time he saw?'),

L('c1-4', 'Analog in: reading a knob',
  idea='''<p>Pins A0 to A5 can measure a <strong>voltage</strong>, not just HIGH or LOW. <code>analogRead(A0)</code> gives a number from <strong>0</strong> (0 V) to <strong>1023</strong> (5 V). The part of the chip that does this is the <strong>ADC</strong> (analog-to-digital converter): it has 10 bits, so 2<sup>10</sup> = 1024 steps.</p>
<p>A <strong>potentiometer</strong> (knob) is a resistor with a slider: its middle pin gives any voltage between its two ends. Light sensors, temperature sensors and joysticks all give a voltage like this.</p>
<p>To turn the reading back into volts: <code>volts = reading × 5.0 ÷ 1023</code>.</p>''',
  why='Dials for brightness, speed or volume, and most simple sensors, are analog. This is how the prop "feels" how far something is turned.',
  predict=('''int r = analogRead(A0);   // knob exactly in the middle
Serial.println(r * 5.0 / 1023);''', 'Roughly what prints?', ['2.50', '512', '511.5', '1.00'], 0,
     'Middle of the knob is half of 5 V. The reading is about 512, and 512 × 5 ÷ 1023 ≈ 2.50.'),
  sketch='''// Lesson C1-4: reading a knob
// Board: Arduino Uno

const int KNOB = A0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int reading = analogRead(KNOB);          // 0..1023
  //@TODO work out the voltage on the pin as a float
  float volts = reading * 5.0 / 1023;
  //@END
  Serial.print(reading);
  Serial.print("  =  ");
  //@TODO print volts with 2 decimal places, then a V
  Serial.print(volts, 2);
  Serial.println(" V");
  //@END
  delay(250);
}''',
  circuit=pot('knob', 'A0', 'Knob'),
  explain=[('analogRead(KNOB)', 'Measure the voltage on A0 and give a number 0–1023. Takes about 0.1 ms.'),
           ('reading * 5.0 / 1023', 'Scale 0–1023 back to 0–5 V. The 5.0 (not 5) forces decimal maths.'),
           ('Serial.print(volts, 2);', 'Print a float with 2 decimal places.')],
  done='Turning the knob changes the reading smoothly from 0 to 1023 and the voltage from 0.00 to 5.00 V.',
  challenges=[dict(t='Print a bar of # characters whose length follows the knob (0 to {n} characters).', v=dict(n=[20, 40]), done='Turning the knob grows and shrinks the bar.'),
              dict(t='Light an LED on pin 9 when the voltage goes above {v} V.', v=dict(v=['1.5', '2.5', '3.3', '4.0']), done='The LED turns on at {v} V, not at a raw number you guessed.'),
              dict(t='Print the knob as a percentage, 0 to 100 %.', v={}, done='Fully left is 0 %, fully right 100 %.')],
  bug=('''void setup() { Serial.begin(9600); }

void loop() {
  int reading = analogRead(A0);
  float volts = reading * 5.0 / 1023;
  Serial.println(volts);
  delay(250);
}''', 'reading * 5.0 / 1023', 'reading * 5 / 1023',
       'The voltage only ever shows 0.00, 1.00, 2.00, 3.00, 4.00 or 5.00.',
       'With no decimal point anywhere, the sum is done in whole numbers first and the fraction is thrown away before it reaches the float. One 5.0 makes the whole sum decimal.'),
  quiz=[('What does analogRead give for 5 V?', ['1023', '1024', '255', '5'], 0, '10 bits: 0 to 1023.'),
        ('analogRead gives 205. About what voltage?', ['1 V', '2 V', '0.2 V', '205 V'], 0, '205 × 5 ÷ 1023 ≈ 1.0 V.'),
        ('What does ADC stand for?', ['Analog-to-digital converter', 'Automatic data controller', 'Analog direct current', 'Arduino digital chip'], 0, 'It turns a voltage into a number. The ESP32\'s ADC has 12 bits: 0 to 4095.')],
  look='In the ATmega328P datasheet, find the ADC section. How long does one conversion take? Then find the ESP32-S3 ADC range, and note it isn\'t 0 to 5 V.'),

L('c1-5', 'PWM: fading and dimming',
  idea='''<p>A digital pin can only be fully on or fully off. To look <strong>half-bright</strong>, it switches on and off very fast: about 490 times a second. If it's on half the time, it looks half as bright. The fraction of on-time is the <strong>duty cycle</strong>; the trick is <strong>PWM</strong> (pulse-width modulation).</p>
<p><code>analogWrite(pin, 0..255)</code> sets it: 0 = off, 127 ≈ half, 255 = fully on. Only pins marked <strong>~</strong> can do it on the Uno: 3, 5, 6, 9, 10, 11.</p>''',
  why='Glowing reactors, breathing eyes, motor speed and servo signals are all PWM. It\'s the most-used trick in prop code.',
  predict=('''for (int b = 0; b <= 255; b += 51) {
  analogWrite(9, b);
  delay(500);
}''', 'How many different brightness levels do you see?', ['6', '5', '255', '51'], 0,
     'b goes 0, 51, 102, 153, 204, 255: six values. Then 306 fails the test.'),
  sketch='''// Lesson C1-5: breathing light with PWM
// Board: Arduino Uno

const int GLOW = 9;      // must be a ~ pin

void setup() {
  pinMode(GLOW, OUTPUT);
}

void loop() {
  for (int b = 0; b <= 255; b++) {   // fade up
    analogWrite(GLOW, b);
    delay(4);
  }
  //@TODO fade back down from 255 to 0 at the same speed
  for (int b = 255; b >= 0; b--) {
    analogWrite(GLOW, b);
    delay(4);
  }
  //@END
  delay(300);
}''',
  circuit=led('glow', 9, 'blue'),
  explain=[('analogWrite(GLOW, b);', 'Switch the pin on for b/255 of each cycle. Despite the name, it isn\'t a real analog voltage.'),
           ('delay(4);', '256 steps × 4 ms ≈ 1 second per fade.'),
           ('~ pins', 'Only pins wired to the chip\'s hardware timers can do PWM by themselves.')],
  done='The blue LED breathes smoothly up and down, about one breath every 2.3 seconds.',
  challenges=[dict(t='Make the fade up take {u} s and the fade down {d} s. Work out the delay per step first.', v=dict(u=[1, 3], d=[1, 4]), done='Time it with the board\'s clock: print millis() at each end.'),
              dict(t='Make a "reactor flicker": random brightness between {lo} and 255 every 30 ms. Look up random().', v=dict(lo=[80, 180]), done='The LED flickers but never drops below about {lo}.'),
              dict(t='Fade two LEDs in opposite directions (one up while the other goes down).', v={}, done='When one is brightest the other is off.')],
  bug=('''const int GLOW = 9;

void setup() { pinMode(GLOW, OUTPUT); }

void loop() {
  for (int b = 0; b <= 255; b++) {
    analogWrite(GLOW, b);
    delay(4);
  }
}''', 'const int GLOW = 9;', 'const int GLOW = 8;',
       'Someone moved the LED to another pin. Now it doesn\'t fade: it snaps from off to fully on half-way through.',
       'Pin 8 has no ~, so it can\'t do PWM. analogWrite on a non-PWM pin just turns it off below 128 and on from 128. Use 3, 5, 6, 9, 10 or 11.'),
  quiz=[('analogWrite(9, 64) gives a duty cycle of about…', ['25 %', '64 %', '50 %', '6.4 %'], 0, '64 ÷ 255 ≈ 0.25.'),
        ('Which Uno pin can NOT do PWM?', ['7', '9', '6', '3'], 0, 'Only 3, 5, 6, 9, 10, 11 have the ~.'),
        ('Why does a fast-switched LED look dim rather than flickering?', ['Your eye averages anything faster than about 60 Hz', 'The LED can\'t switch that fast', 'The resistor smooths it', 'It does flicker visibly'], 0, 'Persistence of vision. Phone cameras sometimes catch the flicker though.')],
  look='Search "secrets of Arduino PWM". Find out which two Uno pins run at about 980 Hz instead of 490 Hz, and why.'),

L('c1-6', 'map() and constrain(): knob to anything',
  idea='''<p>Inputs and outputs use different ranges: a knob gives 0–1023, PWM wants 0–255, a buzzer pitch might be 200–2000 Hz. <code>map(value, inLow, inHigh, outLow, outHigh)</code> rescales one range to another in a straight line.</p>
<p><code>constrain(x, lo, hi)</code> keeps a number inside limits, in case a sensor reads slightly outside what you expected.</p>
<p>map() uses whole numbers only, and doesn't clamp: always ask "what if the input is out of range?"</p>''',
  why='This is how one knob becomes eye brightness, servo angle or engine sound pitch. You\'ll use map() in nearly every prop.',
  predict=('''int x = map(300, 0, 1000, 0, 10);
int y = map(1023, 0, 1023, 255, 0);
Serial.println(x); Serial.println(y);''', 'What prints?', ['3 then 0', '30 then 255', '3 then 255', '0.3 then 0'], 0,
     '300 is 30 % of 1000, so 3. The second one maps backwards: the top of the input gives the bottom of the output, 0.'),
  sketch='''// Lesson C1-6: one knob drives brightness and pitch
// Board: Arduino Uno

const int KNOB = A0, GLOW = 9, BUZZER = 8;

void setup() {
  pinMode(GLOW, OUTPUT);
}

void loop() {
  int k = analogRead(KNOB);
  //@TODO map the knob to brightness 0..255 and set the LED
  int brightness = map(k, 0, 1023, 0, 255);
  analogWrite(GLOW, brightness);
  //@END
  //@TODO map the knob to a pitch of 200..2000 Hz and play it on the buzzer
  int pitch = map(k, 0, 1023, 200, 2000);
  tone(BUZZER, pitch);
  //@END
  delay(20);
}''',
  circuit=join(pot('knob', 'A0', 'Knob'), led('glow', 9, 'green'), buzzer('bz', 8)),
  explain=[('map(k, 0, 1023, 0, 255)', 'k is somewhere in 0..1023: put it at the same place in 0..255.'),
           ('tone(BUZZER, pitch);', 'Play a square wave at pitch Hz until noTone() or another tone().'),
           ('delay(20);', 'Update 50 times a second: smooth enough for a knob.')],
  done='Turning the knob brightens the LED and raises the buzzer pitch together, from a low hum to a high whine.',
  challenges=[dict(t='Make the pitch go DOWN as the brightness goes UP.', v={}, done='Fully bright = lowest note.'),
              dict(t='Only let the knob use brightness {lo} to {hi}, with constrain() as a safety net.', v=dict(lo=[10, 60], hi=[150, 230]), done='The LED never goes fully off or fully on.'),
              dict(t='Add a silent zone: below {p} % of the knob, no sound at all (noTone).', v=dict(p=[10, 30]), done='The first {p} % of the turn is silent.')],
  bug=('''const int KNOB = A0, GLOW = 9;

void setup() { pinMode(GLOW, OUTPUT); }

void loop() {
  int b = map(analogRead(KNOB), 0, 1023, 0, 255);
  analogWrite(GLOW, b);
}''', 'map(analogRead(KNOB), 0, 1023, 0, 255)', 'map(analogRead(KNOB), 0, 255, 0, 1023)',
       'The LED goes through full brightness several times in the first quarter-turn of the knob.',
       'The ranges are swapped: map() now thinks the input runs 0..255 and stretches it to 0..1023. analogWrite then wraps values over 255. The order is always value, from-range, to-range.'),
  quiz=[('map(512, 0, 1023, 0, 100) is about…', ['50', '512', '5', '100'], 0, 'Half-way in gives half-way out.'),
        ('Does map() keep the result inside the output range?', ['No: use constrain() for that', 'Yes, always', 'Only for PWM', 'Only on the Uno'], 0, 'map(1100, 0, 1023, 0, 255) gives 274. Clamp it.'),
        ('What does map() do with decimals?', ['Drops them: it works in whole numbers', 'Rounds up', 'Keeps 2 places', 'Errors'], 0, 'For decimal scaling, write the sum yourself with floats.')],
  look='Find the source of map() (search "Arduino WMath.cpp map"). It\'s one line of maths: write it out and check it with the numbers from the predict question.'),
    ],
    boss=Boss('rgb-mixer', 'Boss build: RGB mood mixer',
  brief='''<p>Three knobs (A0, A1, A2) set the red, green and blue of one RGB LED (pins 9, 10, 11). Write it yourself:</p>
<ul><li>Each knob controls one colour from fully off to fully on.</li>
<li>Print the colour as a web colour code like <code>#FF8800</code>, but only when it changes, so the monitor isn\'t flooded.</li>
<li>A button on pin 2 (optional extra) saves the current colour; a long hold of it recalls it. (Skip if you like: you\'ll do it properly in C2.)</li></ul>''',
  hints=['analogRead ÷ 4 gives 0..255 too (why?).', 'Keep the last values in globals and compare with abs(new − old) > 3 to ignore jitter.', 'Look up sprintf and "%02X" to make the hex code.'],
  circuit=join(([('led', 'wokwi-rgb-led', {'common': 'cathode'}, 'RGB LED'), ('r1', 'wokwi-resistor', {'value': '220'}, '220 Ω (red)'), ('r2', 'wokwi-resistor', {'value': '220'}, '220 Ω (green)'), ('r3', 'wokwi-resistor', {'value': '220'}, '220 Ω (blue)')],
                [('uno:9', 'r1:1', 'red'), ('r1:2', 'led:R', 'red'), ('uno:10', 'r2:1', 'green'), ('r2:2', 'led:G', 'green'), ('uno:11', 'r3:1', 'blue'), ('r3:2', 'led:B', 'blue'), ('led:COM', 'uno:GND.1', 'black')]),
               pot('pr', 'A0', 'Red knob'), pot('pg', 'A1', 'Green knob'), pot('pb', 'A2', 'Blue knob')),
  starter='''// Boss C1: RGB mood mixer. Knobs on A0, A1, A2; RGB LED on 9, 10, 11.
// Board: Arduino Uno

const int RED_PIN = 9, GREEN_PIN = 10, BLUE_PIN = 11;
const int RED_KNOB = A0, GREEN_KNOB = A1, BLUE_KNOB = A2;

void setup() {
  Serial.begin(9600);
  // TODO: set up the three LED pins
}

void loop() {
  // TODO: read the knobs, set the colour, print the #RRGGBB code when it changes
}''',
  solution='''// Board: Arduino Uno
const int RED_PIN = 9, GREEN_PIN = 10, BLUE_PIN = 11;
const int RED_KNOB = A0, GREEN_KNOB = A1, BLUE_KNOB = A2;
int lastR = -1, lastG = -1, lastB = -1;
int level(int pin) { return analogRead(pin) / 4; }
void setup() { Serial.begin(9600); pinMode(RED_PIN, OUTPUT); pinMode(GREEN_PIN, OUTPUT); pinMode(BLUE_PIN, OUTPUT); }
void loop() {
  int r = level(RED_KNOB), g = level(GREEN_KNOB), b = level(BLUE_KNOB);
  analogWrite(RED_PIN, r); analogWrite(GREEN_PIN, g); analogWrite(BLUE_PIN, b);
  if (abs(r - lastR) > 3 || abs(g - lastG) > 3 || abs(b - lastB) > 3) {
    char hex[8];
    sprintf(hex, "#%02X%02X%02X", r, g, b);
    Serial.println(hex);
    lastR = r; lastG = g; lastB = b;
  }
  delay(20);
}''',
  done='Every colour you mix shows on the LED, and the monitor prints a matching #RRGGBB code only when you move a knob. Paste a code into a web colour picker: it should look the same.',
  real='The build page shows a no-code version first (knobs straight to the LED), then this same Uno wiring on a breadboard and in a frosted case.'),
)
