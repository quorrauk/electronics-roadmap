# Level C6: bigger code, on the XIAO ESP32-S3. Functions and structs, classes, base classes with virtual,
# files/namespaces/PlatformIO, debugging (logs, reset reasons, git) and testing logic on the chip.
# Sketches are raw strings (r'''...''') so C escapes like \n stay as written.
from ct.common import L, Boss, join, xled, xbutton, xpot, xring

LEVEL = dict(
    id='c6', title='C6 · Bigger code', icon='🏗️', board='xiao',
    blurb='Your sketches are getting long. Learn the tools that keep big firmware readable and fixable: functions and structs, classes like a Button that debounces itself, prop modes as objects, splitting code into files with PlatformIO, logs that tell you why it broke, git, and tests that run on the chip.',
    lessons=[
L('c6-1', 'Tidy the loop: functions and structs',
  idea='''<p>By now a prop's <code>loop()</code> can run to a hundred lines. Two tools tame it:</p>
<ul><li><strong>A function per job.</strong> <code>updateBlinker()</code>, <code>readKnob()</code>, <code>drawRing()</code>. The loop becomes a short list of jobs you can read in one glance.</li>
<li><strong>A struct per thing.</strong> A blinker has a pin, a speed, a "last time" and an on/off state. Put them together in a <code>struct Blinker</code> and you can make as many as you like.</li></ul>
<p>To let a function <em>change</em> a struct, pass it <strong>by reference</strong> with <code>&amp;</code>: <code>void updateBlinker(Blinker &amp;b)</code>. Without the <code>&amp;</code> the function gets a copy, changes the copy, and the copy is thrown away when it returns.</p>''',
  why='Every bigger build (wings, jacket, suit) has several of the same thing: LEDs, servos, zones. A struct and one function for all of them means you fix a bug once, not five times.',
  predict=('''void addOne(int n) { n = n + 1; }

int x = 5;
addOne(x);
Serial.println(x);''', 'What prints?', ['5', '6', '0', 'It won\'t compile'], 0,
     'addOne() gets a copy of x. It adds one to the copy, then the copy disappears. To change x itself, write void addOne(int &n).'),
  sketch=r'''// Lesson C6-1: one struct per thing, one function per job
// Board: XIAO ESP32-S3. Two LEDs blink at their own speeds, and the knob speeds up the second one.

struct Blinker {
  int pin;
  unsigned long interval;   // ms between flips
  unsigned long last;       // when it last flipped
  bool on;
};

Blinker left  = { D0, 500, 0, false };
Blinker right = { D1, 300, 0, false };
const int KNOB = D2;

void startBlinker(Blinker &b) {
  pinMode(b.pin, OUTPUT);
  digitalWrite(b.pin, LOW);
}

void updateBlinker(Blinker &b, unsigned long now) {
  //@TODO if b.interval has passed since b.last: remember now, flip b.on and write it to b.pin
  if (now - b.last >= b.interval) {
    b.last = now;
    b.on = !b.on;
    digitalWrite(b.pin, b.on);
  }
  //@END
}

void readKnob(Blinker &b) {
  b.interval = map(analogRead(KNOB), 0, 4095, 50, 1000);
}

void setup() {
  Serial.begin(115200);
  startBlinker(left);
  startBlinker(right);
}

void loop() {
  unsigned long now = millis();
  readKnob(right);
  updateBlinker(left, now);
  updateBlinker(right, now);
}''',
  circuit=join(xled('l1', 'D0', 'red'), xled('l2', 'D1', 'green'), xpot('knob', 'D2')),
  explain=[('struct Blinker { ... };', 'A new type made of four values that belong together. Left and right are two Blinkers, each with its own copy of all four.'),
           ('Blinker left = { D0, 500, 0, false };', 'Make one and fill its values in order: pin, interval, last, on.'),
           ('void updateBlinker(Blinker &b, unsigned long now)', 'The & means "the real one, not a copy", so the changes to b.last and b.on stick.'),
           ('b.interval', 'The dot reaches inside a struct for one of its values.'),
           ('loop()', 'Now four short lines that say what happens. The details live in the functions.')],
  done='The red LED blinks twice a second, the green one at a speed the knob sets, and neither one waits for the other.',
  challenges=[dict(t='Add a third Blinker on D3 that blinks every {ms} ms. You should only need two new lines.', v=dict(ms=[150, 800]), done='Three LEDs blink at their own speeds and the loop is still short.'),
              dict(t='Put all the Blinkers in an array and update them with a for loop.', v={}, done='Adding another blinker means adding one entry to the array, nothing else.'),
              dict(t='Give Blinker an "enabled" flag and let a button on D3 switch the left one on and off.', v={}, done='The left LED stops dead when disabled and carries on when enabled.')],
  bug=(r'''struct Blinker { int pin; unsigned long interval, last; bool on; };
Blinker led = { D0, 500, 0, false };

void updateBlinker(Blinker &b, unsigned long now) {
  if (now - b.last >= b.interval) {
    b.last = now;
    b.on = !b.on;
    digitalWrite(b.pin, b.on);
  }
}

void setup() { pinMode(led.pin, OUTPUT); }
void loop() { updateBlinker(led, millis()); }''', 'void updateBlinker(Blinker &b, unsigned long now)', 'void updateBlinker(Blinker b, unsigned long now)',
       'The LED never blinks. It just glows at half brightness from the first half second on.',
       'Without the & the function changes a copy. The real led.last stays at 0, so after the first 500 ms "time is up" on every loop and the LED flips thousands of times a second, which looks like a dim glow.'),
  quiz=[('What does the & in "void grow(Blinker &b)" do?', ['Passes the real Blinker so changes stick', 'Makes b read-only', 'Makes a copy of b', 'Takes the address of a pin'], 0, 'A reference parameter is another name for the caller\'s variable, so the function can change it.'),
        ('You need five servos, each with a pin, a target angle and a speed. What\'s the tidiest start?', ['A struct Servo with those three values, and an array of five', 'Fifteen separate variables', 'One long function with five copies of the code', 'A String for each servo'], 0, 'A struct groups one servo\'s values, and an array lets one loop handle them all.'),
        ('Why keep loop() short?', ['So you can see what the prop does at a glance and find bugs faster', 'Short loops use less battery', 'The ESP32 limits loop() to 10 lines', 'It compiles faster'], 0, 'The work still happens, but in named functions. loop() becomes a table of contents.')],
  look='Look up "C++ pass by value vs pass by reference" and find out what a const reference (const Blinker &b) is for.',
  libs=[]),

L('c6-2', 'Classes: a Button that knows itself',
  idea='''<p>A <strong>class</strong> is a struct that also carries its own functions (called <em>methods</em>). Instead of a debounce timer, a "was pressed" flag and a long-press timer scattered around your sketch for every button, a <code>Button</code> object keeps all of that inside itself.</p>
<ul><li><strong>Constructor:</strong> a method with the class's own name that runs when you make one: <code>Button fire(D1);</code></li>
<li><strong>public:</strong> what the rest of the sketch may use: <code>begin()</code>, <code>update()</code>, <code>pressed()</code>, <code>longPressed()</code>.</li>
<li><strong>private:</strong> the inner workings. Nobody outside can mess with them by accident.</li></ul>
<p>Call <code>update()</code> once per loop. <code>pressed()</code> then says "yes" exactly once per press, after the bounce has settled (lesson C1-4), and <code>longPressed()</code> once when the button has been held for 800 ms.</p>''',
  why='Nearly every build has buttons, and every one needs debouncing and short/long presses. Write the Button class once, test it once, and reuse it in every prop from now on.',
  predict=('''class Counter {
public:
  void add() { count++; }
private:
  int count = 0;
};

Counter c;
c.add();
Serial.println(c.count);''', 'What happens?', ['It won\'t compile: count is private', '1', '0', 'It prints garbage'], 0,
     'count is private, so only Counter\'s own methods may touch it. To read it from outside, give the class a public method such as int value() { return count; }.'),
  sketch=r'''// Lesson C6-2: a Button class with debouncing, short presses and long presses
// Board: XIAO ESP32-S3. FIRE toggles the LED; holding MODE for 0.8 s switches blink mode.

class Button {
public:
  Button(int pin) : pin_(pin) {}

  void begin() { pinMode(pin_, INPUT_PULLUP); }

  void update() {
    bool raw = digitalRead(pin_) == LOW;
    unsigned long now = millis();
    if (raw != lastRaw_) { lastRaw_ = raw; changedAt_ = now; }   // still bouncing: restart the settle timer
    //@TODO once raw has been steady for 30 ms and differs from down_: update down_; on a new press set pressedFlag_ and remember downAt_, and clear longDone_
    if (now - changedAt_ >= 30 && raw != down_) {
      down_ = raw;
      if (down_) { pressedFlag_ = true; downAt_ = now; longDone_ = false; }
    }
    //@END
    if (down_ && !longDone_ && now - downAt_ >= 800) { longDone_ = true; longFlag_ = true; }
  }

  bool pressed()     { bool p = pressedFlag_; pressedFlag_ = false; return p; }   // true once per press
  bool longPressed() { bool p = longFlag_;    longFlag_ = false;    return p; }   // true once per long hold
  bool isDown()      { return down_; }

private:
  int pin_;
  bool lastRaw_ = false, down_ = false, pressedFlag_ = false, longFlag_ = false, longDone_ = false;
  unsigned long changedAt_ = 0, downAt_ = 0;
};

Button fire(D1), mode(D2);
const int LED = D0;
bool ledOn = false, blinking = false;

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  fire.begin();
  mode.begin();
}

void loop() {
  fire.update();
  mode.update();
  if (fire.pressed()) { ledOn = !ledOn; Serial.println(ledOn ? "LED on" : "LED off"); }
  if (mode.longPressed()) { blinking = !blinking; Serial.println(blinking ? "Blink mode" : "Steady mode"); }
  bool show = ledOn && (!blinking || millis() % 400 < 200);
  digitalWrite(LED, show);
}''',
  circuit=join(xled('led', 'D0', 'red'), xbutton('fire', 'D1', 'red', 'FIRE'), xbutton('mode', 'D2', 'blue', 'MODE (hold)')),
  explain=[('Button(int pin) : pin_(pin) {}', 'The constructor. ": pin_(pin)" copies the pin number into the object as it\'s made.'),
           ('public: / private:', 'The public methods are the buttons on the outside of the box; the private variables are the wiring inside.'),
           ('pin_, down_, ...', 'A trailing underscore is a common way to mark "this belongs to the object", so you can tell it from local variables.'),
           ('bool pressed() { bool p = pressedFlag_; pressedFlag_ = false; return p; }', 'Read the flag and clear it in one go, so each press is reported exactly once.'),
           ('Button fire(D1), mode(D2);', 'Two independent Button objects. Each has its own timers and flags; the code is written once.')],
  done='Each tap of FIRE toggles the LED exactly once (no double toggles), and only holding MODE for most of a second switches between steady and blinking.',
  challenges=[dict(t='Add a method released() that is true once when the button is let go.', v={}, done='Serial prints "released" once, at the moment you let go.'),
              dict(t='Add a third Button on D3 that dims the LED, with only {n} new lines in loop().', v=dict(n=[2, 4]), done='The third button works with no new timing code.'),
              dict(t='Make the long-press time a constructor setting: Button mode(D2, {ms});', v=dict(ms=[500, 1500]), done='MODE needs exactly that long a hold; FIRE is unchanged.')],
  bug=(r'''class Button {
public:
  Button(int pin) : pin_(pin) {}
  void begin() { pinMode(pin_, INPUT_PULLUP); }
  bool down() { return digitalRead(pin_) == LOW; }
private:
  int pin_;
};

Button fire(D1);

void setup() { pinMode(D0, OUTPUT); fire.begin(); }
void loop() { digitalWrite(D0, fire.down()); }''', 'void begin() { pinMode(pin_, INPUT_PULLUP); }', 'void begin() { pinMode(pin_, INPUT); }',
       'On the real board the LED flickers on by itself, and touching the wire makes it worse.',
       'Without the pull-up, an unpressed button leaves the pin floating, so it reads random HIGHs and LOWs. INPUT_PULLUP holds it HIGH until the button pulls it to ground.'),
  quiz=[('What runs when you write "Button fire(D1);"?', ['The constructor, with pin D1', 'update()', 'begin()', 'Nothing until loop()'], 0, 'Making an object calls its constructor. Hardware setup like pinMode goes in begin(), called from setup().'),
        ('Why is pinMode in begin() and not in the constructor?', ['Global objects are made before the board is ready, so hardware setup waits for setup()', 'Constructors can\'t call functions', 'It saves memory', 'pinMode only works in loop()'], 0, 'Global objects are built very early, before Arduino has set up the chip. begin() runs when you call it from setup().'),
        ('What is private for?', ['Stopping other code from changing an object\'s insides by accident', 'Making the code run faster', 'Hiding the code from Wokwi', 'Saving power'], 0, 'Keeping the internals private means the only way in is through methods you designed and tested.')],
  look='Look up the Bounce2 or OneButton Arduino libraries. They are Button classes like this one. Compare their method names with yours.',
  libs=[]),

L('c6-3', 'Prop modes as objects: base classes and virtual',
  idea='''<p>Your LED ring has modes: solid, breathe, chase, sparkle. Each one draws differently, but loop() only wants to say "draw the current mode". That's what a <strong>base class</strong> is for:</p>
<ul><li><code>class Effect</code> says what every mode can do: <code>virtual void draw(unsigned long now)</code>.</li>
<li><code>class Breathe : public Effect</code> is <em>a kind of</em> Effect, with its own <code>draw()</code> marked <code>override</code>.</li>
<li>An array of <code>Effect*</code> (pointers to Effects) holds one of each. <code>modes[current]-&gt;draw(now)</code> runs whichever mode is current.</li></ul>
<p><code>virtual</code> is the magic word: it makes the call find the <em>real</em> type's draw(), even through a pointer to the base class.</p>''',
  why='Adding a new mode to a jacket, wings or a visor becomes "write one small class and add it to the list". Nothing else in the sketch changes, so nothing else breaks.',
  predict=('''Effect *modes[] = { &solid, &breathe, &chase };
const int COUNT = 3;
int current = 2;
current = (current + 1) % COUNT;
Serial.println(current);''', 'What prints?', ['0', '3', '2', '1'], 0,
     '% COUNT wraps round: (2 + 1) % 3 = 0, back to the first mode. Without it, current would be 3, past the end of the array.'),
  sketch=r'''// Lesson C6-3: prop modes as classes. The button steps through them.
// Board: XIAO ESP32-S3. 12-LED ring on D0, MODE button on D1.

#include <Adafruit_NeoPixel.h>

Adafruit_NeoPixel ring(12, D0, NEO_GRB + NEO_KHZ800);
const int BUTTON = D1;

class Effect {
public:
  virtual const char *name() = 0;              // = 0: every mode must have its own
  virtual void draw(unsigned long now) = 0;
};

class Solid : public Effect {
public:
  const char *name() override { return "solid"; }
  void draw(unsigned long now) override {
    for (int i = 0; i < 12; i++) ring.setPixelColor(i, 0, 80, 255);
  }
};

class Breathe : public Effect {
public:
  const char *name() override { return "breathe"; }
  void draw(unsigned long now) override {
    int level = (now / 8) % 512;                // 0..511
    if (level > 255) level = 511 - level;       // up then down
    for (int i = 0; i < 12; i++) ring.setPixelColor(i, 0, level / 3, level);
  }
};

class Chase : public Effect {
public:
  const char *name() override { return "chase"; }
  void draw(unsigned long now) override {
    //@TODO light one pixel (pick which from now / 80, wrapped to 0..11) bright cyan and clear all the others
    int head = (now / 80) % 12;
    for (int i = 0; i < 12; i++) ring.setPixelColor(i, i == head ? ring.Color(0, 255, 255) : 0);
    //@END
  }
};

Solid solid; Breathe breathe; Chase chase;
Effect *modes[] = { &solid, &breathe, &chase };
const int COUNT = sizeof(modes) / sizeof(modes[0]);
int current = 0;
bool wasDown = false;

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON, INPUT_PULLUP);
  ring.begin();
  ring.setBrightness(80);
}

void loop() {
  bool down = digitalRead(BUTTON) == LOW;
  if (down && !wasDown) {
    current = (current + 1) % COUNT;
    Serial.printf("Mode: %s\n", modes[current]->name());
    delay(20);                                   // crude debounce; the Button class from C6-2 is better
  }
  wasDown = down;
  modes[current]->draw(millis());
  ring.show();
}''',
  circuit=join(xring('ring', 'D0', 12), xbutton('btn', 'D1', 'blue', 'MODE')),
  explain=[('virtual void draw(unsigned long now) = 0;', 'Every Effect can draw. "= 0" means the base class has no version of its own, so each mode must write one.'),
           ('class Breathe : public Effect', 'Breathe is a kind of Effect, so it can go anywhere an Effect is expected.'),
           ('override', 'Says "this replaces the base class\'s draw()". If you misspell the name, the compiler tells you, instead of quietly never calling it.'),
           ('Effect *modes[] = { &solid, &breathe, &chase };', 'An array of pointers to Effects. & gives the address of each object.'),
           ('modes[current]->draw(millis())', '-> calls a method through a pointer. Because draw() is virtual, it runs the real mode\'s version.')],
  done='The ring starts solid blue; each press steps to breathe, then a cyan dot chasing round, then back to solid, and Serial names each mode.',
  challenges=[dict(t='Add a fourth mode, Sparkle, that lights {n} random pixels white each frame. Only the new class and the array should change.', v=dict(n=[1, 3]), done='Four modes cycle, and the loop() code is untouched.'),
              dict(t='Give Effect a virtual void start() that runs when a mode is chosen, and use it to reset Chase to pixel 0.', v={}, done='The chase always starts from the same pixel when you switch to it.'),
              dict(t='Make the chase colour a constructor setting, and put two Chase objects (red and green) in the list.', v={}, done='Red chase and green chase are two separate modes made from one class.')],
  bug=(r'''#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel ring(12, D0, NEO_GRB + NEO_KHZ800);

class Effect { public: virtual void draw() = 0; };
class Red : public Effect { public: void draw() override { ring.fill(ring.Color(255, 0, 0)); } };
class Blue : public Effect { public: void draw() override { ring.fill(ring.Color(0, 0, 255)); } };

Red red; Blue blue;
Effect *modes[] = { &red, &blue };
const int COUNT = 2;
int current = 0;
bool wasDown = false;

void setup() { pinMode(D1, INPUT_PULLUP); ring.begin(); }

void loop() {
  bool down = digitalRead(D1) == LOW;
  if (down && !wasDown) { current = (current + 1) % COUNT; delay(20); }
  wasDown = down;
  modes[current]->draw();
  ring.show();
}''', 'current = (current + 1) % COUNT;', 'current = current + 1 % COUNT;',
       'The first press works. The second press reboots the board with a "Guru Meditation Error" in the Serial Monitor.',
       '% happens before +, so "current + 1 % COUNT" is current + (1 % 2) = current + 1, with no wrap. current becomes 2, past the end of the array, and calling draw() through that junk pointer crashes the chip. Brackets fix it.'),
  quiz=[('What does "virtual" do?', ['Makes a call through a base-class pointer run the real object\'s method', 'Makes the method faster', 'Hides the method', 'Lets the method run in Wokwi only'], 0, 'Without virtual, modes[i]->draw() would always call Effect\'s version.'),
        ('What does "= 0" after a virtual method mean?', ['Every class that inherits must write its own', 'It returns 0', 'It is switched off', 'It runs once'], 0, 'It is a pure virtual method: the base class is only a promise, so you can\'t make a plain Effect object.'),
        ('Why is "override" worth writing?', ['The compiler catches a misspelt or mismatched method instead of silently ignoring it', 'It\'s required for the code to run', 'It makes the method public', 'It saves memory'], 0, 'Write drow() by mistake and override turns a silent bug into a compile error.')],
  look='Look up "C++ inheritance and polymorphism" and read about why a class with virtual methods should also have a virtual destructor.',
  libs=['Adafruit NeoPixel']),

L('c6-4', 'Files, namespaces and PlatformIO',
  idea='''<p>Past a few hundred lines, one file gets hard to move around. Real firmware is split up:</p>
<ul><li><code>config.h</code>: pins and settings in one place, inside a <code>namespace config { ... }</code> so the names can't clash with a library's.</li>
<li><code>Blaster.h</code> says what a class can do; <code>Blaster.cpp</code> holds how. <code>#pragma once</code> at the top of a .h stops it being included twice.</li>
<li><code>constexpr</code> instead of <code>#define</code> for numbers: it has a type, and the compiler checks it.</li>
<li><code>enum class Mode { Idle, Charging, Firing };</code> for states: they can't be mixed up with plain numbers or with another enum's names.</li></ul>
<p><strong>PlatformIO</strong> is a free add-on for VS Code that builds multi-file projects, installs exact library versions from <code>platformio.ini</code>, and with the <strong>Wokwi for VS Code</strong> extension runs your firmware in the simulator from your own computer. Wokwi in the browser takes extra files too: use the ▾ menu next to the file tabs and choose <em>New file</em>.</p>
<p>This lesson's sketch is one file, with each future file marked by a comment so you can see where it would split.</p>''',
  why='Your suit network and wrist terminal will each be thousands of lines. Files, namespaces and enum classes keep that size manageable, and PlatformIO makes builds repeatable on any computer.',
  predict=('''enum class Mode { Idle, Charging, Firing };
Mode m = Mode::Charging;
int n = m;''', 'What happens?', ['It won\'t compile: an enum class doesn\'t turn into an int by itself', 'n is 1', 'n is 0', 'n is "Charging"'], 0,
     'enum class is strict on purpose. If you really need the number, ask for it: int n = (int)m;'),
  sketch=r'''// Lesson C6-4: a repulsor charge-and-fire state machine, laid out the way it splits into files
// Board: XIAO ESP32-S3. Hold FIRE to charge (LED brightens), let go to fire (LED flashes).

// ---------- config.h ----------
#pragma once
namespace config {
  constexpr int LED = D0;
  constexpr int FIRE = D1;
  constexpr unsigned long CHARGE_MS = 1500;   // hold this long for a full charge
  constexpr unsigned long FIRE_MS = 300;
  constexpr unsigned long COOL_MS = 1000;
}

// ---------- Repulsor.h ----------
enum class Mode : uint8_t { Idle, Charging, Firing, Cooling };

const char *toString(Mode m) {
  //@TODO return the mode's name in capitals for each of the four modes, and "?" otherwise
  switch (m) {
    case Mode::Idle:     return "IDLE";
    case Mode::Charging: return "CHARGING";
    case Mode::Firing:   return "FIRING";
    case Mode::Cooling:  return "COOLING";
  }
  return "?";
  //@END
}

class Repulsor {
public:
  void begin() { pinMode(config::FIRE, INPUT_PULLUP); ledcAttach(config::LED, 5000, 8); }
  void update(unsigned long now);
private:
  void setMode(Mode m, unsigned long now) { mode_ = m; since_ = now; Serial.printf("%lu ms: %s\n", now, toString(m)); }
  Mode mode_ = Mode::Idle;
  unsigned long since_ = 0;
  int charge_ = 0;                             // 0-255
};

// ---------- Repulsor.cpp ----------
void Repulsor::update(unsigned long now) {
  bool held = digitalRead(config::FIRE) == LOW;
  unsigned long t = now - since_;
  switch (mode_) {
    case Mode::Idle:
      ledcWrite(config::LED, 0);
      if (held) setMode(Mode::Charging, now);
      break;
    case Mode::Charging:
      charge_ = min(255UL, t * 255 / config::CHARGE_MS);
      ledcWrite(config::LED, charge_ / 4);
      if (!held) setMode(charge_ > 60 ? Mode::Firing : Mode::Idle, now);
      break;
    case Mode::Firing:
      ledcWrite(config::LED, (t / 50) % 2 ? charge_ : 0);
      if (t >= config::FIRE_MS) setMode(Mode::Cooling, now);
      break;
    case Mode::Cooling:
      ledcWrite(config::LED, 0);
      if (t >= config::COOL_MS) setMode(Mode::Idle, now);
      break;
  }
}

// ---------- main.cpp ----------
Repulsor palm;

void setup() {
  Serial.begin(115200);
  palm.begin();
}

void loop() {
  palm.update(millis());
}''',
  circuit=join(xled('led', 'D0', 'white'), xbutton('fire', 'D1', 'red', 'FIRE')),
  explain=[('namespace config { ... }', 'Everything inside is reached as config::LED. A library\'s own LED constant can\'t clash with it.'),
           ('constexpr unsigned long CHARGE_MS = 1500;', 'A typed constant worked out by the compiler. Better than #define: it has a type and obeys namespaces.'),
           ('enum class Mode : uint8_t { ... }', 'Four named states stored in one byte. Mode::Firing can\'t be confused with a plain number.'),
           ('void Repulsor::update(unsigned long now)', 'The :: says "this is Repulsor\'s update()". This is how a .cpp file fills in methods declared in the .h.'),
           ('#pragma once', 'In a real .h file: "include me only once", even if several files ask for me.')],
  done='Holding FIRE makes the LED glow brighter over 1.5 s; letting go flashes it and Serial shows CHARGING, FIRING, COOLING, IDLE. A quick tap goes straight back to IDLE.',
  challenges=[dict(t='Split the sketch into real files in Wokwi (config.h, Repulsor.h, Repulsor.cpp) and get it compiling.', v={}, done='The same behaviour, from four files, with #include "config.h" and #include "Repulsor.h" where they are needed.'),
              dict(t='Add an Overheat mode: firing {n} times in 10 seconds forces a 5 second cool-down.', v=dict(n=[3, 5]), done='Rapid firing locks the repulsor out, and Serial says OVERHEAT.'),
              dict(t='Move the timings into a struct Settings inside config, so a second Repulsor could have different ones.', v={}, done='Two Repulsors with different charge times can exist side by side.')],
  bug=(r'''enum class Mode : uint8_t { Idle, Firing, Cooling };
Mode mode = Mode::Idle;
unsigned long since = 0;

void setMode(Mode m) { mode = m; since = millis(); }

void setup() { pinMode(D0, OUTPUT); pinMode(D1, INPUT_PULLUP); }

void loop() {
  unsigned long t = millis() - since;
  bool held = digitalRead(D1) == LOW;
  if (mode == Mode::Idle && held) setMode(Mode::Firing);
  if (mode == Mode::Firing) { digitalWrite(D0, HIGH); if (t >= 300) setMode(Mode::Cooling); }
  if (mode == Mode::Cooling) { digitalWrite(D0, LOW); if (t >= 1000) setMode(Mode::Idle); }
}''', 'if (t >= 300) setMode(Mode::Cooling);', 'if (t >= 300) setMode(Mode::Firing);',
       'Once you fire, the LED stays on for ever and the button stops doing anything.',
       'Firing sets the mode back to Firing instead of moving on to Cooling. It restarts its own timer every 300 ms and never leaves. Each state must hand over to the next one.'),
  quiz=[('Why put pins in a namespace config?', ['So names like LED can\'t clash with a library\'s names', 'Namespaces make pins faster', 'Wokwi requires it', 'It saves flash'], 0, 'config::LED and some library\'s LED are different names, so both can exist.'),
        ('What goes in a .h file and what in a .cpp?', ['.h says what exists (class and method names); .cpp holds how they work', '.h is for C, .cpp for C++', '.h holds setup(), .cpp holds loop()', 'They are the same'], 0, 'Other files include the .h to learn what they can call; the .cpp is compiled once.'),
        ('What does platformio.ini record?', ['The board, framework and exact library versions for the project', 'Your Wi-Fi password', 'The circuit wiring', 'The Serial output'], 0, 'Anyone who opens the project gets the same board settings and library versions, so it builds the same everywhere.')],
  look='Install VS Code and the PlatformIO extension, make a new project for "Seeed Studio XIAO ESP32S3" with the Arduino framework, and look at the platformio.ini it creates.',
  libs=[]),

L('c6-5', 'Debugging like a pro: logs, reset reasons and git',
  idea='''<p>When a prop misbehaves at a party, you need to know <em>what happened</em>, not guess. Three habits do most of the work:</p>
<ul><li><strong>Log levels.</strong> <code>LOGE</code> for errors, <code>LOGW</code> for warnings, <code>LOGI</code> for normal events, <code>LOGD</code> for detail. One setting, <code>LOG_LEVEL</code>, decides how much you see, and every line gets a timestamp.</li>
<li><strong>Why did it restart?</strong> <code>esp_reset_reason()</code> tells you at boot: power on, a crash, the watchdog, or a brownout (the battery sagged).</li>
<li><strong>A black box.</strong> Keep the last few events in a <em>ring buffer</em> (a small array that wraps round and overwrites the oldest) and dump it on command.</li></ul>
<p>And use <strong>git</strong>: after each step that works, <em>commit</em> it with a message ("charge timer works"). When something breaks, <code>git diff</code> shows exactly what you changed since it last worked, and you can always go back.</p>''',
  why='Most debugging time is spent finding where the bug is, not fixing it. Logs, reset reasons and small git commits shrink the search from "somewhere in 800 lines" to "these 6 lines I changed".',
  predict=('''const int N = 4;
int head = 3;
head = (head + 1) % N;
head = (head + 1) % N;
Serial.println(head);''', 'What prints?', ['1', '5', '3', '0'], 0,
     '3 → (4 % 4) = 0 → (1 % 4) = 1. The index wraps round, so the buffer reuses its slots.'),
  sketch=r'''// Lesson C6-5: logs with levels, the reset reason, and a black-box event log
// Board: XIAO ESP32-S3. Press the button to log events; type "dump" in the Serial Monitor to see the last 8.

#define LOG_LEVEL 3          // 1 = errors, 2 = + warnings, 3 = + info, 4 = + debug
#define LOGE(...) do { if (LOG_LEVEL >= 1) { Serial.printf("[%7lu] E ", millis()); Serial.printf(__VA_ARGS__); Serial.println(); } } while (0)
#define LOGW(...) do { if (LOG_LEVEL >= 2) { Serial.printf("[%7lu] W ", millis()); Serial.printf(__VA_ARGS__); Serial.println(); } } while (0)
#define LOGI(...) do { if (LOG_LEVEL >= 3) { Serial.printf("[%7lu] I ", millis()); Serial.printf(__VA_ARGS__); Serial.println(); } } while (0)
#define LOGD(...) do { if (LOG_LEVEL >= 4) { Serial.printf("[%7lu] D ", millis()); Serial.printf(__VA_ARGS__); Serial.println(); } } while (0)

struct Event { unsigned long t; char text[24]; };
const int N = 8;
Event events[N];
int head = 0, count = 0;          // head = where the next event goes

void record(const char *text) {
  events[head].t = millis();
  strncpy(events[head].text, text, sizeof(events[head].text) - 1);
  events[head].text[sizeof(events[head].text) - 1] = 0;
  head = (head + 1) % N;
  if (count < N) count++;
}

void dump() {
  Serial.printf("--- last %d events, oldest first ---\n", count);
  //@TODO print the events oldest first: start count places behind head (wrapping round), and step forward count times
  int i = (head - count + N) % N;
  for (int k = 0; k < count; k++) {
    Serial.printf("%7lu ms  %s\n", events[i].t, events[i].text);
    i = (i + 1) % N;
  }
  //@END
}

const char *resetName(esp_reset_reason_t r) {
  switch (r) {
    case ESP_RST_POWERON:  return "power on";
    case ESP_RST_SW:       return "restart in code";
    case ESP_RST_PANIC:    return "crash";
    case ESP_RST_TASK_WDT:
    case ESP_RST_INT_WDT:  return "watchdog";
    case ESP_RST_BROWNOUT: return "brownout (power sagged)";
    default:               return "other";
  }
}

const int BUTTON = D1;
bool wasDown = false;
int presses = 0;
String line;

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON, INPUT_PULLUP);
  esp_reset_reason_t r = esp_reset_reason();
  if (r == ESP_RST_PANIC || r == ESP_RST_BROWNOUT) LOGW("Restarted after: %s", resetName(r));
  else LOGI("Started after: %s", resetName(r));
  record("boot");
}

void loop() {
  bool down = digitalRead(BUTTON) == LOW;
  if (down && !wasDown) {
    presses++;
    char buf[24];
    snprintf(buf, sizeof(buf), "press %d", presses);
    record(buf);
    LOGI("Button press %d", presses);
    LOGD("raw pin %d", digitalRead(BUTTON));
    if (presses % 5 == 0) LOGW("That's %d presses: is the button sticking?", presses);
    delay(20);
  }
  wasDown = down;

  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\n' || c == '\r') { if (line == "dump") dump(); else if (line.length()) LOGE("Unknown command: %s", line.c_str()); line = ""; }
    else line += c;
  }
}''',
  circuit=join(xbutton('btn', 'D1', 'green', 'EVENT')),
  explain=[('#define LOGI(...)', 'A macro that takes any arguments (...) and passes them to printf as __VA_ARGS__, after a timestamp and a level letter.'),
           ('do { ... } while (0)', 'A standard trick that makes a multi-line macro behave like one statement, so it\'s safe inside an if without braces.'),
           ('esp_reset_reason()', 'Why the chip last restarted. A brownout means the battery or wiring couldn\'t supply enough current.'),
           ('head = (head + 1) % N;', 'Move to the next slot and wrap round to 0 after the last one. The newest event overwrites the oldest.'),
           ('(head - count + N) % N', 'Where the oldest event is. Adding N first keeps the number from going negative before the %.')],
  done='Each press logs a timestamped I line, every fifth press adds a W line, and typing dump prints the last 8 events oldest first, even after 20 presses.',
  challenges=[dict(t='Set LOG_LEVEL to 4 and check the D lines appear; then to {n} and check which disappear.', v=dict(n=[1, 2]), done='Only the levels at or below the setting print.'),
              dict(t='Add a "clear" command that empties the black box.', v={}, done='dump after clear says 0 events.'),
              dict(t='Make the crash happen on purpose (divide by a variable that is zero after 10 presses) and check the reset reason after the reboot.', v={}, done='After the crash the board restarts and logs "Restarted after: crash".')],
  bug=(r'''struct Event { unsigned long t; int value; };
const int N = 4;
Event events[N];
int head = 0, count = 0;

void record(int v) {
  events[head] = { millis(), v };
  head = (head + 1) % N;
  if (count < N) count++;
}

void dump() {
  int i = (head - count + N) % N;
  for (int k = 0; k < count; k++) { Serial.println(events[i].value); i = (i + 1) % N; }
}

void setup() {
  Serial.begin(115200);
  for (int v = 1; v <= 6; v++) record(v);
  dump();                       // should print 3 4 5 6
}
void loop() {}''', 'int i = (head - count + N) % N;', 'int i = 0;',
       'After six events the dump prints 5, 6, 3, 4: the newest come out before the older ones.',
       'Once the buffer has wrapped, the oldest event isn\'t in slot 0 any more. It is count places behind head. Starting at 0 cuts the history in the wrong place.'),
  quiz=[('The board restarts and esp_reset_reason() says brownout. What is the likely cause?', ['The supply voltage dipped, e.g. LEDs or a servo pulled too much current', 'A bug in loop()', 'Wi-Fi dropped', 'The Serial Monitor closed'], 0, 'Brownout means the chip\'s supply fell too low. Check the battery, the wiring and big current draws.'),
        ('Why log with levels rather than plain Serial.println everywhere?', ['You can turn the detail up while debugging and down for normal use with one setting', 'Levels make logs smaller on the screen', 'println doesn\'t work on the ESP32', 'Levels are required by Arduino'], 0, 'Detail is great when chasing a bug and noise the rest of the time. One number switches between them.'),
        ('Your sketch worked yesterday and is broken today. What does git give you?', ['git diff shows exactly what changed since the last commit, and you can go back to it', 'It fixes the bug for you', 'It uploads the sketch', 'Nothing unless you use GitHub'], 0, 'Small commits after each working step make "what changed?" a precise question with a precise answer.')],
  look='Install git (or GitHub Desktop), make a folder for your prop\'s code, and make your first commit. Then change one line and look at the diff.',
  libs=[]),

L('c6-6', 'Test your logic on the chip',
  idea='''<p>Some code talks to hardware (pins, LEDs, radios). Some is pure <strong>logic</strong>: turning a voltage into a percent, deciding the next state. Keep the two apart, and the logic can be <strong>tested</strong>: call it with known inputs and check the answers.</p>
<p>A tiny test kit is just a macro:</p>
<p><code>CHECK(percentFrom(3850) == 60);</code> prints PASS or FAIL with the line number.</p>
<p>Run the tests at boot, or only when a <code>RUN_TESTS</code> setting is on. When you change the code later, the tests tell you straight away if you broke something that used to work. That's called a <strong>regression</strong>, and tests are the cheapest way to catch them.</p>''',
  why='A wrong battery percent or a state machine that gets stuck only shows up after hours of wear. A test that runs in a second at boot finds it on your desk instead.',
  predict=('''int a = 30, b = 100;
Serial.println(a / b * 50);''', 'What prints?', ['0', '15', '0.3', '50'], 0,
     'Whole-number division throws away the fraction: 30 / 100 is 0, and 0 × 50 = 0. Multiply first: a * 50 / b = 15.'),
  sketch=r'''// Lesson C6-6: pure logic, tested on the chip at boot
// Board: XIAO ESP32-S3. The band's state machine and battery maths, with self-tests. The LED shows the result.

#define RUN_TESTS 1
int passed = 0, failed = 0;
#define CHECK(cond) do { if (cond) passed++; else { failed++; Serial.printf("FAIL line %d: %s\n", __LINE__, #cond); } } while (0)

// ---- pure logic: no pins, no millis(), so it can be tested ----
struct Point { int mv, pct; };
const Point CURVE[] = { {3300, 0}, {3500, 5}, {3700, 30}, {3800, 50}, {3900, 70}, {4000, 85}, {4200, 100} };
const int CURVE_N = sizeof(CURVE) / sizeof(CURVE[0]);

int percentFrom(int mv) {
  if (mv <= CURVE[0].mv) return 0;
  if (mv >= CURVE[CURVE_N - 1].mv) return 100;
  int i = 1;
  while (CURVE[i].mv < mv) i++;
  Point lo = CURVE[i - 1], hi = CURVE[i];
  return lo.pct + (mv - lo.mv) * (hi.pct - lo.pct) / (hi.mv - lo.mv);
}

enum class Status : uint8_t { Green, Yellow, Red, Off };
enum class Event : uint8_t { GreenHeld, YellowHeld, RedHeld, Timeout };

Status nextStatus(Status now, Event e) {
  //@TODO a held button sets that colour, but holding the colour you're already showing switches it Off; Timeout always switches Off
  if (e == Event::Timeout) return Status::Off;
  Status want = e == Event::GreenHeld ? Status::Green : e == Event::YellowHeld ? Status::Yellow : Status::Red;
  return want == now ? Status::Off : want;
  //@END
}

void runTests() {
  CHECK(percentFrom(3200) == 0);
  CHECK(percentFrom(4300) == 100);
  CHECK(percentFrom(3800) == 50);
  CHECK(percentFrom(3850) == 60);
  CHECK(percentFrom(3600) == 17);
  CHECK(nextStatus(Status::Off, Event::GreenHeld) == Status::Green);
  CHECK(nextStatus(Status::Green, Event::RedHeld) == Status::Red);
  CHECK(nextStatus(Status::Red, Event::RedHeld) == Status::Off);
  CHECK(nextStatus(Status::Yellow, Event::Timeout) == Status::Off);
  Serial.printf("Tests: %d passed, %d failed\n", passed, failed);
}

const int OK_LED = D0, FAIL_LED = D1;

void setup() {
  Serial.begin(115200);
  pinMode(OK_LED, OUTPUT);
  pinMode(FAIL_LED, OUTPUT);
#if RUN_TESTS
  runTests();
#endif
  digitalWrite(failed ? FAIL_LED : OK_LED, HIGH);
}

void loop() {}''',
  circuit=join(xled('ok', 'D0', 'green'), xled('bad', 'D1', 'red')),
  explain=[('#define CHECK(cond)', 'If cond is true, count a pass; if not, print the line number and the condition itself.'),
           ('#cond', 'The # turns the macro\'s argument into text, so a failure shows exactly which check it was.'),
           ('int percentFrom(int mv)', 'Pure logic: the same input always gives the same output, with no hardware involved. That\'s what makes it testable.'),
           ('(mv - lo.mv) * (hi.pct - lo.pct) / (hi.mv - lo.mv)', 'Multiply before dividing so whole-number maths doesn\'t throw the fraction away too early.'),
           ('#if RUN_TESTS', 'Decided when compiling: set RUN_TESTS to 0 and the tests aren\'t even in the firmware.')],
  done='The Serial Monitor shows "Tests: 9 passed, 0 failed" and the green LED lights. Break any rule in nextStatus() and the red LED lights with the failing line.',
  challenges=[dict(t='Add {n} more CHECKs for points exactly on the curve (3500, 3700, 3900...).', v=dict(n=[3, 5]), done='All pass, and you trust the edges as well as the middle.'),
              dict(t='Write a test first for a new rule: a Timeout while Off stays Off. Then check the code already passes it.', v={}, done='The new CHECK passes without changing nextStatus().'),
              dict(t='Change percentFrom() to divide first, see which tests fail, then put it back.', v={}, done='You saw the tests catch the rounding bug, then pass again.')],
  bug=(r'''#define CHECK(cond) do { if (!(cond)) Serial.printf("FAIL line %d: %s\n", __LINE__, #cond); } while (0)

int percentBetween(int mv, int loMv, int loPct, int hiMv, int hiPct) {
  return loPct + (mv - loMv) * (hiPct - loPct) / (hiMv - loMv);
}

void setup() {
  Serial.begin(115200);
  CHECK(percentBetween(3850, 3800, 50, 3900, 70) == 60);
  CHECK(percentBetween(3750, 3700, 30, 3800, 50) == 40);
  Serial.println("tests done");
}
void loop() {}''', 'return loPct + (mv - loMv) * (hiPct - loPct) / (hiMv - loMv);', 'return loPct + (mv - loMv) / (hiMv - loMv) * (hiPct - loPct);',
       'Both tests FAIL: the band says 50% at 3850 mV and 30% at 3750 mV, as if the battery never moved between table points.',
       '(mv - loMv) / (hiMv - loMv) is 50 / 100, which is 0 in whole numbers, so nothing is ever added. Multiply first, divide last.'),
  quiz=[('Which function is easiest to test?', ['int percentFrom(int mv), which only does maths', 'void loop(), which reads pins', 'A function that waits for Wi-Fi', 'setup()'], 0, 'Pure functions take inputs and return outputs with no hardware, so a test can call them directly.'),
        ('What is a regression?', ['Something that used to work, broken by a later change', 'A maths formula', 'A slow loop', 'A compiler warning'], 0, 'Tests that keep running after every change catch regressions the moment they happen.'),
        ('Why can\'t a test easily check "the LED is on"?', ['It needs the hardware; tests work best on logic that is kept apart from pins', 'LEDs can\'t be read', 'CHECK only works with numbers', 'It can, just as easily'], 0, 'Keep the decision (which colour?) in pure logic, and the hardware part (write the pin) tiny.')],
  look='Look up PlatformIO\'s "Unit Testing" page: it runs tests like these on your computer or on the board with one command.',
  libs=[]),
    ],
    boss=Boss('led-jacket', 'Boss build: Jacket controller, done properly',
  brief='''<p>Write the firmware for a two-zone LED jacket the way a pro would: small classes, a config namespace, logs and self-tests.</p>
<ul><li>Two zones: the <strong>back panel</strong> (12-LED ring on D0) and the <strong>cuff</strong> (12-LED ring on D6). The knob on D2 sets the brightness of both.</li>
<li>At least <strong>three effects</strong> as classes that inherit from one <code>Effect</code> base (lesson C6-3). Each zone has its own current effect.</li>
<li>One <strong>Button</strong> object (lesson C6-2) on D1: a short press steps the <em>selected</em> zone's effect; a long press switches which zone is selected, and that zone flashes white briefly to show it.</li>
<li>Pins and timings in <code>namespace config</code>; state names in an <code>enum class</code> (lesson C6-4).</li>
<li><code>LOGI</code> lines for every change, and the reset reason at boot (lesson C6-5).</li>
<li>Self-tests at boot (lesson C6-6) for at least two pure functions, e.g. wrapping the effect index and turning the knob into a brightness.</li>
<li>Both zones' effects survive a reboot (Preferences, lesson C5-4). No delay() in loop().</li></ul>''',
  hints=['Start from the Button class and the Effect classes exactly as you wrote them, then add a Zone struct holding a ring pointer and an effect index.', 'An Effect\'s draw() can take the ring as a parameter: draw(Adafruit_NeoPixel &r, unsigned long now). Then one effect object can draw on either zone.', 'Pure functions worth testing: nextIndex(i, count), brightnessFrom(raw) with a floor so it never goes fully dark.', 'Only save to Preferences when an effect actually changes, not every loop.'],
  circuit=join(xring('back', 'D0', 12, 'Back panel (12 NeoPixels)'), xring('cuff', 'D6', 12, 'Cuff (12 NeoPixels)'), xbutton('btn', 'D1', 'blue', 'MODE (hold = zone)'), xpot('knob', 'D2', 'Brightness')),
  libs=['Adafruit NeoPixel'],
  starter=r'''// Boss C6: jacket controller. Back panel ring D0, cuff ring D6, MODE button D1 (hold = switch zone), brightness knob D2.
// Board: XIAO ESP32-S3.
#include <Adafruit_NeoPixel.h>
#include <Preferences.h>

namespace config {
  constexpr int BACK = D0, CUFF = D6, BUTTON = D1, KNOB = D2;
  constexpr int PIXELS = 12;
}

Adafruit_NeoPixel back(config::PIXELS, config::BACK, NEO_GRB + NEO_KHZ800);
Adafruit_NeoPixel cuff(config::PIXELS, config::CUFF, NEO_GRB + NEO_KHZ800);
Preferences prefs;

// TODO: LOG macros, a Button class, an Effect base class and at least three effects,
// pure functions with self-tests, and two zones that remember their effect.

void setup() {
  Serial.begin(115200);
  back.begin(); cuff.begin();
  prefs.begin("jacket", false);
  // TODO: log the reset reason, run the self-tests, load each zone's effect
}

void loop() {
  // TODO: update the button, handle short and long presses, read the knob, draw both zones
}''',
  solution=r'''// Boss C6 reference solution: jacket controller with classes, config, logs and self-tests.
#include <Adafruit_NeoPixel.h>
#include <Preferences.h>

namespace config {
  constexpr int BACK = D0, CUFF = D6, BUTTON = D1, KNOB = D2;
  constexpr int PIXELS = 12;
  constexpr unsigned long DEBOUNCE_MS = 30, LONG_MS = 800, FLASH_MS = 300;
  constexpr int MIN_BRIGHT = 10;
}

#define LOGI(...) do { Serial.printf("[%7lu] I ", millis()); Serial.printf(__VA_ARGS__); Serial.println(); } while (0)
#define LOGW(...) do { Serial.printf("[%7lu] W ", millis()); Serial.printf(__VA_ARGS__); Serial.println(); } while (0)

Adafruit_NeoPixel back(config::PIXELS, config::BACK, NEO_GRB + NEO_KHZ800);
Adafruit_NeoPixel cuff(config::PIXELS, config::CUFF, NEO_GRB + NEO_KHZ800);
Preferences prefs;

class Button {
public:
  Button(int pin) : pin_(pin) {}
  void begin() { pinMode(pin_, INPUT_PULLUP); }
  void update() {
    bool raw = digitalRead(pin_) == LOW;
    unsigned long now = millis();
    if (raw != lastRaw_) { lastRaw_ = raw; changedAt_ = now; }
    if (now - changedAt_ >= config::DEBOUNCE_MS && raw != down_) {
      down_ = raw;
      if (down_) { downAt_ = now; longDone_ = false; }
      else if (!longDone_) shortFlag_ = true;          // short press = released before the long-press time
    }
    if (down_ && !longDone_ && now - downAt_ >= config::LONG_MS) { longDone_ = true; longFlag_ = true; }
  }
  bool shortPressed() { bool p = shortFlag_; shortFlag_ = false; return p; }
  bool longPressed()  { bool p = longFlag_;  longFlag_ = false;  return p; }
private:
  int pin_;
  bool lastRaw_ = false, down_ = false, shortFlag_ = false, longFlag_ = false, longDone_ = false;
  unsigned long changedAt_ = 0, downAt_ = 0;
};

class Effect {
public:
  virtual const char *name() = 0;
  virtual void draw(Adafruit_NeoPixel &r, unsigned long now) = 0;
};
class Solid : public Effect {
public:
  const char *name() override { return "solid"; }
  void draw(Adafruit_NeoPixel &r, unsigned long now) override { r.fill(r.Color(120, 0, 255)); }
};
class Pulse : public Effect {
public:
  const char *name() override { return "pulse"; }
  void draw(Adafruit_NeoPixel &r, unsigned long now) override {
    int l = (now / 6) % 512; if (l > 255) l = 511 - l;
    r.fill(r.Color(l, 0, l / 2));
  }
};
class Chase : public Effect {
public:
  const char *name() override { return "chase"; }
  void draw(Adafruit_NeoPixel &r, unsigned long now) override {
    int head = (now / 70) % config::PIXELS;
    for (int i = 0; i < config::PIXELS; i++) r.setPixelColor(i, (i - head + config::PIXELS) % config::PIXELS < 3 ? r.Color(0, 255, 160) : 0);
  }
};

Solid solid; Pulse pulse; Chase chase;
Effect *EFFECTS[] = { &solid, &pulse, &chase };
const int EFFECT_N = sizeof(EFFECTS) / sizeof(EFFECTS[0]);

// ---- pure logic, tested at boot ----
int nextIndex(int i, int count) { return (i + 1) % count; }
int brightnessFrom(int raw) { return max(config::MIN_BRIGHT, (int)map(raw, 0, 4095, 0, 255)); }

int passed = 0, failed = 0;
#define CHECK(c) do { if (c) passed++; else { failed++; LOGW("TEST FAILED line %d: %s", __LINE__, #c); } } while (0)
void selfTest() {
  CHECK(nextIndex(0, 3) == 1);
  CHECK(nextIndex(2, 3) == 0);
  CHECK(brightnessFrom(0) == config::MIN_BRIGHT);
  CHECK(brightnessFrom(4095) == 255);
  CHECK(brightnessFrom(2048) > 120 && brightnessFrom(2048) < 135);
  LOGI("Self-test: %d passed, %d failed", passed, failed);
}

struct Zone { const char *name; Adafruit_NeoPixel *ring; int effect; unsigned long flashUntil; };
Zone zones[2] = { { "back", &back, 0, 0 }, { "cuff", &cuff, 0, 0 } };
int selected = 0;
Button modeButton(config::BUTTON);

void setup() {
  Serial.begin(115200);
  esp_reset_reason_t r = esp_reset_reason();
  if (r == ESP_RST_PANIC || r == ESP_RST_BROWNOUT) LOGW("Restarted after reset reason %d", (int)r);
  else LOGI("Started (reset reason %d)", (int)r);
  back.begin(); cuff.begin();
  modeButton.begin();
  prefs.begin("jacket", false);
  selfTest();
  for (Zone &z : zones) {
    z.effect = prefs.getInt(z.name, 0) % EFFECT_N;
    LOGI("%s zone: %s", z.name, EFFECTS[z.effect]->name());
  }
}

void loop() {
  unsigned long now = millis();
  modeButton.update();
  if (modeButton.shortPressed()) {
    Zone &z = zones[selected];
    z.effect = nextIndex(z.effect, EFFECT_N);
    prefs.putInt(z.name, z.effect);
    LOGI("%s zone -> %s", z.name, EFFECTS[z.effect]->name());
  }
  if (modeButton.longPressed()) {
    selected = nextIndex(selected, 2);
    zones[selected].flashUntil = now + config::FLASH_MS;
    LOGI("Selected zone: %s", zones[selected].name);
  }
  int bright = brightnessFrom(analogRead(config::KNOB));
  for (Zone &z : zones) {
    z.ring->setBrightness(bright);
    if (now < z.flashUntil) z.ring->fill(z.ring->Color(255, 255, 255));
    else EFFECTS[z.effect]->draw(*z.ring, now);
    z.ring->show();
  }
}''',
  done='Both rings animate, short presses change the selected zone\'s effect, a long press flashes and selects the other zone, the knob dims both, the self-test passes at boot, and both effects come back after a reboot.',
  real='On the real jacket the rings become LED strips along the seams and back panel, powered from a 5 V power bank, and the build page adds the microphone so effects can pulse to music.'),
)
