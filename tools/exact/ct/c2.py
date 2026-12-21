# Level C2: Time and states. millis(), several timers, state machines, short and long presses.
from ct.common import L, Boss, join, led, button, pot, buzzer

LEVEL = dict(
    id='c2', title='C2 · Time and states', icon='⏱️',
    blurb='Stop using delay(). Run several things at once with millis(), organise behaviour into states, and read short and long presses. This is what makes props feel alive.',
    lessons=[
L('c2-1', 'Why delay() is a trap, and millis()',
  idea='''<p>While <code>delay(1000)</code> runs, the board does <strong>nothing else</strong>: it can't see a button, update a light or play a sound. Fine for a blink, terrible for a prop.</p>
<p><code>millis()</code> gives the number of milliseconds since power-up, without stopping anything. Instead of waiting, you <strong>check the clock</strong> each loop: "has 500 ms passed since I last toggled? If so, toggle and note the time." loop() keeps spinning thousands of times a second and stays responsive.</p>
<p>Time values go in <code>unsigned long</code> variables: an int would overflow after 32 seconds.</p>''',
  why='A blaster that ignores the trigger while its light pulses feels broken. Every smooth prop is built on this pattern.',
  predict=('''unsigned long last = 0;
void loop() {
  if (millis() - last >= 1000) {
    last = millis();
    Serial.println("tick");
  }
  Serial.println("free");
}''', 'In one second, which prints more?', ['"free", thousands of times', '"tick", thousands of times', 'Both once', 'Neither: it\'s stuck'], 0,
     'The if is only true once a second, but loop() runs flat out, printing "free" every time round (limited only by the serial speed).'),
  sketch='''// Lesson C2-1: blink without delay, and the button still works
// Board: Arduino Uno

const int BLINKER = 9, BUTTON = 2, BUTTON_LED = 10;
const unsigned long BLINK_MS = 500;

unsigned long lastBlink = 0;
bool blinkOn = false;

void setup() {
  pinMode(BLINKER, OUTPUT);
  pinMode(BUTTON_LED, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
}

void loop() {
  unsigned long now = millis();

  //@TODO every BLINK_MS, flip blinkOn and write it to BLINKER, without delay()
  if (now - lastBlink >= BLINK_MS) {
    lastBlink = now;
    blinkOn = !blinkOn;
    digitalWrite(BLINKER, blinkOn);
  }
  //@END

  // The button reacts instantly, because nothing above ever waits.
  digitalWrite(BUTTON_LED, digitalRead(BUTTON) == LOW);
}''',
  circuit=join(led('blink', 9, 'red'), led('bled', 10, 'green'), button('btn', 2, 'green', 'BUTTON')),
  explain=[('unsigned long now = millis();', 'Read the clock once per loop and use that value throughout, so every check agrees.'),
           ('now - lastBlink >= BLINK_MS', '"Has at least BLINK_MS passed since the last toggle?" Always subtract like this (see lesson C2-3 for why).'),
           ('lastBlink = now;', 'Note when we toggled, so the next check counts from here.')],
  done='The red LED blinks steadily while the green LED follows the button instantly, even mid-blink.',
  challenges=[dict(t='Change the blink to {on} ms on and {off} ms off (different times). You\'ll need to choose the wait based on blinkOn.', v=dict(on=[50, 200], off=[300, 1500]), done='A short flash, then a longer gap.'),
              dict(t='Print how many times loop() ran in each second.', v={}, done='You see a number in the tens of thousands. That\'s how often the button is checked.'),
              dict(t='Make the button speed the blink up to {ms} ms while held.', v=dict(ms=[80, 200]), done='Holding the button makes the red LED blink fast at once.')],
  bug=('''const int LED_PIN = 9;
unsigned long lastBlink = 0;
bool on = false;

void setup() { pinMode(LED_PIN, OUTPUT); }

void loop() {
  if (millis() - lastBlink >= 500) {
    lastBlink = millis();
    on = !on;
    digitalWrite(LED_PIN, on);
  }
}''', '    lastBlink = millis();\n', '',
       'The LED blinks normally for half a second, then flickers so fast it looks dimly on.',
       'lastBlink never moves on, so after the first 500 ms the test is true every single loop and the LED toggles thousands of times a second. The timer has to be reset each time it fires.'),
  quiz=[('Why store time in unsigned long rather than int?', ['An int overflows after about 32 seconds', 'It\'s faster', 'millis() needs it to work', 'To save memory'], 0, 'int tops out at 32,767; millis() passes that in 33 seconds.'),
        ('What does millis() return after 3 minutes?', ['About 180000', '180', '3', '10800'], 0, '3 × 60 × 1000.'),
        ('What does delay() block?', ['Everything in loop(), including reading buttons', 'Only the LED', 'Only Serial', 'Nothing'], 0, 'The processor sits in a waiting loop. (Interrupts still run: level C7.)')],
  look='Open File → Examples → 02.Digital → BlinkWithoutDelay in the Arduino IDE (or search it). Compare it line by line with yours.'),

L('c2-2', 'Several things at once',
  idea='''<p>The real power of millis(): give each job <strong>its own timer variable</strong> and its own interval. Each job checks its own clock and does a tiny bit of work when it's due. Because none of them wait, they all seem to run at the same time.</p>
<p>This is called <strong>cooperative multitasking</strong>: every job promises to be quick and hand back control.</p>''',
  why='An arc reactor pulses, a helmet\'s eyes blink at random and a sensor is checked every 100 ms, all on one chip. This is how.',
  predict=('''// Timer A every 300 ms, timer B every 500 ms, both start at 0.
// Both fire at the same moment for the first time after...''', 'How long until A and B fire in the same loop again (after the start)?', ['1500 ms', '800 ms', '150 ms', 'Never'], 0,
     'A fires at 300, 600, 900, 1200, 1500; B at 500, 1000, 1500. The first shared time is the lowest common multiple: 1500 ms.'),
  sketch='''// Lesson C2-2: three jobs, three timers
// Board: Arduino Uno

const int LED_A = 9, LED_B = 10;
unsigned long lastA = 0, lastB = 0, lastReport = 0;
bool aOn = false, bOn = false;
long loops = 0;

void setup() {
  Serial.begin(9600);
  pinMode(LED_A, OUTPUT);
  pinMode(LED_B, OUTPUT);
}

void loop() {
  unsigned long now = millis();
  loops++;

  if (now - lastA >= 300) {           // job 1: LED A every 300 ms
    lastA = now;
    aOn = !aOn;
    digitalWrite(LED_A, aOn);
  }
  //@TODO job 2: toggle LED B every 470 ms
  if (now - lastB >= 470) {
    lastB = now;
    bOn = !bOn;
    digitalWrite(LED_B, bOn);
  }
  //@END
  //@TODO job 3: every 2000 ms, print how many loops ran since the last report, then reset the count
  if (now - lastReport >= 2000) {
    lastReport = now;
    Serial.print("loops in 2 s: ");
    Serial.println(loops);
    loops = 0;
  }
  //@END
}''',
  circuit=join(led('la', 9, 'yellow'), led('lb', 10, 'blue')),
  explain=[('one lastX per job', 'Each job has its own memory of when it last ran.'),
           ('loops++', 'Counting loops shows how much spare time the board has. Fewer loops means a job is too slow.')],
  done='Two LEDs blink out of step with each other, and every 2 seconds the monitor reports tens of thousands of loops.',
  challenges=[dict(t='Add a third LED that flashes for just {f} ms every {e} ms.', v=dict(f=[20, 60], e=[1000, 3000]), done='A quick strobe flash, separate from the other two.'),
              dict(t='Add a knob on A0 that sets LED A\'s interval from {lo} to {hi} ms.', v=dict(lo=[50, 100], hi=[800, 1500]), done='Turning the knob speeds A up without affecting B.'),
              dict(t='Put a delay(50) in job 3 and watch the loop count. What happened and why?', v={}, done='You can explain why the count dropped.')],
  bug=('''unsigned long lastA = 0, lastB = 0;

void setup() { Serial.begin(9600); }

void loop() {
  unsigned long now = millis();
  if (now - lastA >= 1000) {
    lastA = now;
    Serial.println("A");
  }
  if (now - lastB >= 3000) {
    lastB = now;
    Serial.println("B");
  }
}''', '  if (now - lastB >= 3000) {\n    lastB = now;', '  if (now - lastB >= 3000) {\n    lastA = now;',
       'B prints every loop after 3 seconds, and A stops printing.',
       'A copy-paste slip: job B resets job A\'s timer. Each job must reset its own timer. When you copy a block, check every name in it.'),
  quiz=[('Why does each job need its own last-time variable?', ['Each has its own schedule', 'To save memory', 'millis() needs it', 'They don\'t'], 0, 'Sharing one would make them all fire together.'),
        ('One job takes 200 ms to run. What happens to the others?', ['They are all late by up to 200 ms', 'Nothing', 'They speed up', 'The board resets'], 0, 'Cooperative means everyone must be quick. A slow job holds everyone up.'),
        ('Cooperative multitasking means…', ['Each job does a little and hands back control quickly', 'Two processors share the work', 'Jobs interrupt each other', 'Only one job is allowed'], 0, 'Level C7 shows the other kind: an operating system that switches tasks for you.')],
  look='Search "Adafruit multi-tasking the Arduino part 1". Skim how they wrap each job in a class. You\'ll do that in level C6.'),

L('c2-3', 'Timeouts and the 49-day rollover',
  idea='''<p>Timers aren't only for repeating things. A <strong>timeout</strong> happens once: "turn the light off 5 seconds after the last movement". You note the time of the event, and check how long it's been.</p>
<p>millis() is an unsigned long, so it counts to 4,294,967,295 and then <strong>rolls over</strong> to 0, after about 49.7 days. Written as <code>now - start &gt;= wait</code>, the subtraction still gives the right answer across the rollover, because unsigned maths wraps the same way. Written as <code>now &gt;= start + wait</code>, it breaks.</p>''',
  why='A prop left on at a convention for days, or a home-automation sensor that runs for months, must not freeze on day 50.',
  predict=('''unsigned long start = 4294967000UL;  // just before rollover
unsigned long now = 704;              // just after rollover
Serial.println(now - start);''', 'What prints?', ['1000', 'A huge negative number', '4294966296', '0'], 0,
     'Unsigned maths wraps: 704 − 4294967000 comes out as 1000, the real time that passed. This is why the subtraction form always works.'),
  sketch='''// Lesson C2-3: a motion-style light with a timeout
// Board: Arduino Uno

const int SENSOR = 2, LIGHT = 9;      // the button stands in for a motion sensor
const unsigned long STAY_ON_MS = 5000;

unsigned long lastMotion = 0;
bool lightOn = false;

void setup() {
  Serial.begin(9600);
  pinMode(SENSOR, INPUT_PULLUP);
  pinMode(LIGHT, OUTPUT);
}

void loop() {
  unsigned long now = millis();

  if (digitalRead(SENSOR) == LOW) {   // movement: (re)start the timeout
    lastMotion = now;
    if (!lightOn) Serial.println("Motion: light on");
    lightOn = true;
  }
  //@TODO when the light is on and STAY_ON_MS has passed since lastMotion, turn it off and print a message
  if (lightOn && now - lastMotion >= STAY_ON_MS) {
    lightOn = false;
    Serial.println("Quiet: light off");
  }
  //@END
  digitalWrite(LIGHT, lightOn);
}''',
  circuit=join(button('pir', 2, 'red', 'MOTION'), led('light', 9, 'white')),
  explain=[('lastMotion = now;', 'Every press pushes the deadline back. Keep pressing and the light never goes off.'),
           ('lightOn && now - lastMotion >= STAY_ON_MS', 'Only check the timeout while the light is on, so the message prints once.'),
           ('5000 vs 5000UL', 'UL marks a number as unsigned long. Use it for big constants like 60000UL × 60.')],
  done='A press turns the light on; it stays on for 5 s after the LAST press, then turns off with a message.',
  challenges=[dict(t='Fade the light out over the last {f} ms instead of switching off.', v=dict(f=[1000, 3000]), done='The light dims smoothly before going out. Use map() on the time left.'),
              dict(t='Change the timeout to {m} minutes. Write it so the maths can\'t overflow.', v=dict(m=[2, 30]), done='You used UL, e.g. {m} * 60000UL.'),
              dict(t='Add a "warning blink" {w} s before it turns off, so people know to move.', v=dict(w=[1, 2]), done='The light blinks once, {w} s before the end.')],
  bug=('''unsigned long start = 0;
bool waiting = false;

void setup() { Serial.begin(9600); pinMode(2, INPUT_PULLUP); }

void loop() {
  if (digitalRead(2) == LOW && !waiting) { start = millis(); waiting = true; }
  if (waiting && millis() - start >= 3000) {
    Serial.println("3 s up");
    waiting = false;
  }
}''', 'millis() - start >= 3000', 'millis() >= start + 3000',
       'It works on the bench, but a prop left on for 49 days stops ever timing out properly near the rollover.',
       'start + 3000 can roll over to a small number while millis() is still huge, so the test is wrongly true (or wrongly false). Always subtract: now − start ≥ wait.'),
  quiz=[('After about how long does millis() roll over?', ['49.7 days', '32 seconds', '24 hours', 'Never'], 0, '2³² ms ≈ 49.7 days. micros() rolls over in about 70 minutes.'),
        ('Which test is rollover-safe?', ['now - start >= wait', 'now >= start + wait', 'now > wait', 'start + wait < now'], 0, 'Subtraction of unsigned values wraps correctly.'),
        ('A timeout differs from a repeating timer because…', ['It fires once after the last event', 'It uses micros()', 'It needs delay()', 'It can\'t be reset'], 0, 'You restart it on each event, like a motion light.')],
  look='Search "Arduino millis rollover Nick Gammon". Find his worked example and check the maths for yourself with the Windows calculator in Programmer mode.'),

L('c2-4', 'State machines: enum and switch',
  idea='''<p>Most props have <strong>modes</strong>: idle, charging, firing, cooling down. A <strong>state machine</strong> says: the prop is always in exactly <strong>one state</strong>; each state does its own thing and decides when to move to another.</p>
<p>In code: an <code>enum</code> names the states, one variable holds the current one, and a <code>switch</code> picks what to do. Remember when you entered a state, so each state can have its own timing.</p>
<p>Draw it first: a circle per state, an arrow per change, labelled with what causes it. If you can draw it, you can code it.</p>''',
  why='This is the single most useful pattern in prop code. Without it, big sketches turn into tangles of flags like isFiring && !isCooling.',
  predict=('''enum State { IDLE, ARMED, FIRING };
State s = IDLE;
// IDLE -> ARMED on a press, ARMED -> FIRING on a press, FIRING -> IDLE after 1 s''', 'Starting in IDLE, you press twice quickly and wait 2 s. Which state now?', ['IDLE', 'ARMED', 'FIRING', 'It depends on delay()'], 0,
     'Press 1: ARMED. Press 2: FIRING. After 1 s it returns to IDLE by itself, and stays there.'),
  sketch='''// Lesson C2-4: a traffic light as a state machine, no delay()
// Board: Arduino Uno

const int RED = 9, AMBER = 10, GREEN = 11;
enum State { STOP, READY, GO, SLOW };
State state = STOP;
unsigned long enteredAt = 0;

void lights(bool r, bool a, bool g) {
  digitalWrite(RED, r); digitalWrite(AMBER, a); digitalWrite(GREEN, g);
}

void enter(State next) {              // every change of state goes through here
  state = next;
  enteredAt = millis();
}

void setup() {
  pinMode(RED, OUTPUT); pinMode(AMBER, OUTPUT); pinMode(GREEN, OUTPUT);
  enter(STOP);
}

void loop() {
  unsigned long inState = millis() - enteredAt;   // how long we've been in this state
  switch (state) {
    case STOP:
      lights(1, 0, 0);
      if (inState >= 3000) enter(READY);
      break;
    //@TODO add READY (red + amber, 1 s, then GO), GO (green, 3 s, then SLOW) and SLOW (amber, 1 s, then STOP)
    case READY:
      lights(1, 1, 0);
      if (inState >= 1000) enter(GO);
      break;
    case GO:
      lights(0, 0, 1);
      if (inState >= 3000) enter(SLOW);
      break;
    case SLOW:
      lights(0, 1, 0);
      if (inState >= 1000) enter(STOP);
      break;
    //@END
  }
}''',
  circuit=join(led('red', 9, 'red'), led('amber', 10, 'orange'), led('green', 11, 'green')),
  explain=[('enum State { STOP, READY, GO, SLOW };', 'Names for the states. Inside, they\'re just 0, 1, 2, 3, but you never need to know.'),
           ('void enter(State next)', 'One place where state changes happen. Later you can print every change here for debugging.'),
           ('switch (state) { case STOP: … break; }', 'Jump to the block for the current state. break stops it running into the next case.'),
           ('inState', 'Time since entering this state. Each state uses it for its own timing.')],
  done='The lights run the same UK sequence as lesson C1-1, but with no delay() at all.',
  challenges=[dict(t='Add a pedestrian button on pin 2: pressing during GO cuts GO short to {s} s.', v=dict(s=[1, 2]), done='A press during green moves to amber within {s} s.'),
              dict(t='Add a NIGHT state entered by a long-running timer (every {n} cycles): amber flashes slowly for 5 s.', v=dict(n=[2, 4]), done='Every {n} cycles the light flashes amber, then carries on.'),
              dict(t='Print each state\'s name when you enter it (an array of names indexed by the enum).', v={}, done='The monitor shows STOP, READY, GO, SLOW in order.')],
  bug=('''enum State { OFF, ON };
State state = OFF;
unsigned long enteredAt = 0;

void setup() { pinMode(9, OUTPUT); }

void loop() {
  unsigned long t = millis() - enteredAt;
  switch (state) {
    case OFF:
      digitalWrite(9, LOW);
      if (t >= 1000) { state = ON; enteredAt = millis(); }
      break;
    case ON:
      digitalWrite(9, HIGH);
      if (t >= 200) { state = OFF; enteredAt = millis(); }
      break;
  }
}''', "      if (t >= 1000) { state = ON; enteredAt = millis(); }\n      break;", "      if (t >= 1000) { state = ON; enteredAt = millis(); }",
       'The LED should flash briefly once a second, but instead it misbehaves right at the switch from OFF.',
       'Without break, OFF falls through into the ON case\'s code in the same loop. A missing break is the classic switch bug: always end each case with one.'),
  quiz=[('In a state machine, how many states is the prop in at once?', ['Exactly one', 'As many as needed', 'Two', 'None while changing'], 0, 'That\'s what keeps the logic simple.'),
        ('What does break do at the end of a case?', ['Stops it running into the next case', 'Exits loop()', 'Resets the board', 'Nothing'], 0, 'Leave it out and the next case\'s code runs too.'),
        ('Why route every change through one enter() function?', ['One place to reset timers and print changes', 'It\'s faster', 'switch needs it', 'enum needs it'], 0, 'Fewer places to forget enteredAt = millis().')],
  look='Draw your blaster or helmet as a state diagram on paper: circles for states, arrows for changes, each arrow labelled with its cause. Keep it: the boss build needs one.'),

L('c2-5', 'Short press, long press',
  idea='''<p>One button can do two jobs: a <strong>short press</strong> (tap) for one thing and a <strong>long press</strong> (hold) for another. The trick is to time the press:</p>
<ul><li>When it goes down: note the time.</li><li>If it's still down after, say, 800 ms: that's a long press. Act <strong>now</strong>, while still held, and remember you did.</li><li>When it comes up: if you didn't already act on a long press, it was a short one.</li></ul>
<p>Debounce without delay() too: only accept a change once the reading has been steady for 25 ms.</p>''',
  why='Props have very few buttons: you can\'t hide five in a gauntlet. Tap to change colour, hold to power down is standard.',
  predict=('''// LONG_MS = 800. Short press acts on release; long press acts at 800 ms while held.
// You hold the button for 2 seconds, then let go.''', 'What happens?', ['The long action, once, at 0.8 s; nothing on release', 'The short action on release', 'Both', 'The long action twice'], 0,
     'The long action fires as soon as 800 ms passes, and a flag stops the release counting as a short press.'),
  sketch='''// Lesson C2-5: tap = next colour, hold = power on/off
// Board: Arduino Uno

const int BUTTON = 2, LED_R = 9, LED_G = 10, LED_B = 11;
const unsigned long DEBOUNCE_MS = 25, LONG_MS = 800;

bool stable = false;           // debounced: true while pressed
bool lastRaw = false;
unsigned long rawChangedAt = 0, pressedAt = 0;
bool longDone = false;

bool powerOn = true;
int colour = 0;                // 0 red, 1 green, 2 blue

void show() {
  digitalWrite(LED_R, powerOn && colour == 0);
  digitalWrite(LED_G, powerOn && colour == 1);
  digitalWrite(LED_B, powerOn && colour == 2);
}

void onShortPress() {
  if (!powerOn) return;
  colour = (colour + 1) % 3;
  Serial.println("tap: next colour");
}

void onLongPress() {
  //@TODO flip powerOn and print what happened
  powerOn = !powerOn;
  Serial.println(powerOn ? "hold: power on" : "hold: power off");
  //@END
}

void setup() {
  Serial.begin(9600);
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED_R, OUTPUT); pinMode(LED_G, OUTPUT); pinMode(LED_B, OUTPUT);
}

void loop() {
  unsigned long now = millis();
  bool raw = digitalRead(BUTTON) == LOW;
  if (raw != lastRaw) { lastRaw = raw; rawChangedAt = now; }        // still bouncing: restart the wait

  if (now - rawChangedAt >= DEBOUNCE_MS && raw != stable) {         // steady for 25 ms: accept it
    stable = raw;
    if (stable) { pressedAt = now; longDone = false; }               // just pressed
    //@TODO just released: if it wasn't a long press, it's a short press
    else if (!longDone) onShortPress();
    //@END
  }
  if (stable && !longDone && now - pressedAt >= LONG_MS) {          // held long enough
    longDone = true;
    onLongPress();
  }
  show();
}''',
  circuit=join(button('btn', 2, 'black', 'MODE'), led('lr', 9, 'red'), led('lg', 10, 'green'), led('lb', 11, 'blue')),
  explain=[('raw vs stable', 'raw is what the pin says right now (bouncy). stable only changes once raw has held still for DEBOUNCE_MS.'),
           ('longDone', 'Set when the long press fires, so it fires once and the release isn\'t also counted as a tap.'),
           ('onShortPress() / onLongPress()', 'The "what to do" is kept apart from the "how to detect it". Swap in any action without touching the timing.')],
  done='Tapping steps red → green → blue; holding for about a second turns the lights off, and holding again turns them back on.',
  challenges=[dict(t='Add a double-tap (two taps within {w} ms) that jumps straight back to red.', v=dict(w=[250, 400]), done='A quick double tap goes to red; slow taps still step.'),
              dict(t='Make the long-press time {l} ms and add a "very long" press at {vl} ms that prints RESET.', v=dict(l=[500, 900], vl=[2000, 4000]), done='Holding prints the long action at {l} ms and RESET at {vl} ms.'),
              dict(t='While held, before the long press fires, dim the LED as a "keep holding" hint.', v={}, done='You can see the hold coming before it happens.')],
  bug=('''bool stable = false, longDone = false;
unsigned long pressedAt = 0;

void setup() { Serial.begin(9600); pinMode(2, INPUT_PULLUP); }

void loop() {
  bool now = digitalRead(2) == LOW;
  if (now && !stable) { stable = true; pressedAt = millis(); longDone = false; }
  if (!now && stable) { stable = false; if (!longDone) Serial.println("short"); }
  if (stable && !longDone && millis() - pressedAt >= 800) {
    longDone = true;
    Serial.println("long");
  }
}''', '    longDone = true;\n    Serial.println("long");', '    Serial.println("long");',
       'Holding the button floods the monitor with "long", and letting go also prints "short".',
       'Without longDone = true, the long test stays true every loop while held, and the release thinks no long press happened. The flag is what makes it fire once.'),
  quiz=[('When should a short press act?', ['On release, once you know it wasn\'t long', 'As soon as it goes down', 'After 800 ms', 'Never'], 0, 'At the moment of pressing you can\'t know yet how long it will be.'),
        ('Why act on a long press while still held?', ['The user gets feedback at once and knows to let go', 'It\'s required', 'It saves power', 'Release is unreliable'], 0, 'Waiting for release makes long presses feel laggy.'),
        ('Non-blocking debouncing waits for…', ['The reading to be steady for a set time', 'delay(25)', 'The next loop', 'An interrupt'], 0, 'No pause, so everything else keeps running.')],
  look='Look up the OneButton library (by Matthias Hertel) in the Library Manager. Read its examples: it does what you just built. Knowing how it works lets you trust or fix it.'),

L('c2-6', 'Put it together: a mode-switching prop light',
  idea='''<p>Time to combine everything from this level into one tidy sketch: a <strong>state machine</strong> for the modes, <strong>millis()</strong> timers inside each mode, and <strong>tap/hold</strong> on one button.</p>
<p>The structure you'll use in every prop from now on:</p>
<ol><li><strong>Read inputs</strong> (buttons, knobs) and turn them into events.</li><li><strong>Update the state</strong> based on the events and the time.</li><li><strong>Drive outputs</strong> (lights, sound) from the state.</li></ol>
<p>Keep those three parts separate and even huge sketches stay readable.</p>''',
  why='This is the skeleton of the steady-hand game, the blaster, the reactor and the helmet. Build it once properly and reuse it.',
  predict=('''// Modes: OFF -> STEADY -> BLINK -> BREATHE -> OFF ... on each tap. Hold = OFF from any mode.
// You tap 5 times starting from OFF.''', 'Which mode are you in?', ['STEADY', 'BREATHE', 'OFF', 'BLINK'], 0,
     'Taps 1–4: STEADY, BLINK, BREATHE, OFF. Tap 5: STEADY again.'),
  sketch='''// Lesson C2-6: one button, four light modes, no delay()
// Board: Arduino Uno

const int BUTTON = 2, GLOW = 9;
enum Mode { OFF, STEADY, BLINK, BREATHE };
const char *NAMES[] = {"OFF", "STEADY", "BLINK", "BREATHE"};
Mode mode = OFF;
unsigned long modeAt = 0;

// --- button: tap and hold (from lesson C2-5, made compact) ---
bool stable = false, lastRaw = false, longDone = false;
unsigned long rawAt = 0, downAt = 0;
enum Event { NONE, TAP, HOLD };

Event readButton(unsigned long now) {
  bool raw = digitalRead(BUTTON) == LOW;
  if (raw != lastRaw) { lastRaw = raw; rawAt = now; }
  if (now - rawAt >= 25 && raw != stable) {
    stable = raw;
    if (stable) { downAt = now; longDone = false; }
    else if (!longDone) return TAP;
  }
  if (stable && !longDone && now - downAt >= 800) { longDone = true; return HOLD; }
  return NONE;
}

void setMode(Mode m, unsigned long now) {
  mode = m; modeAt = now;
  Serial.println(NAMES[m]);
}

void setup() {
  Serial.begin(9600);
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(GLOW, OUTPUT);
}

void loop() {
  unsigned long now = millis();

  // 1. inputs -> events
  Event e = readButton(now);

  // 2. update the state
  //@TODO TAP moves to the next mode (after BREATHE comes OFF); HOLD goes straight to OFF
  if (e == TAP) setMode((Mode)((mode + 1) % 4), now);
  if (e == HOLD) setMode(OFF, now);
  //@END

  // 3. outputs from the state
  unsigned long t = now - modeAt;
  switch (mode) {
    case OFF:     analogWrite(GLOW, 0); break;
    case STEADY:  analogWrite(GLOW, 255); break;
    case BLINK:   analogWrite(GLOW, (t / 250) % 2 ? 0 : 255); break;
    //@TODO BREATHE: brightness rises 0 to 255 over 1 s, then falls back over 1 s, repeating
    case BREATHE: {
      unsigned long p = t % 2000;
      int b = p < 1000 ? map(p, 0, 999, 0, 255) : map(p, 1000, 1999, 255, 0);
      analogWrite(GLOW, b);
      break;
    }
    //@END
  }
}''',
  circuit=join(button('btn', 2, 'yellow', 'MODE'), led('glow', 9, 'blue')),
  explain=[('enum Event { NONE, TAP, HOLD };', 'The button code turns pin readings into simple events. The rest of the sketch never touches the pin.'),
           ('(Mode)((mode + 1) % 4)', 'Next mode, wrapping from 3 back to 0. (Mode) tells C++ the number is a Mode.'),
           ('(t / 250) % 2', 'Time in quarter-seconds, odd or even: flips every 250 ms without a timer variable.'),
           ('t % 2000', 'Where we are in a repeating 2-second cycle. The same trick drives any looping animation.')],
  done='Each tap prints and shows the next mode: off, steady, blink, breathe. A hold from any mode switches off. The button never feels laggy.',
  challenges=[dict(t='Add a fifth mode, {m}.', v=dict(m=['STROBE (20 ms flash every 500 ms)', 'HEARTBEAT (two quick pulses, then rest)', 'FLICKER (random candle effect)']), done='Your new mode appears in the cycle without breaking the others.'),
              dict(t='Add a knob on A0 that sets the speed of BLINK and BREATHE (period {lo} to {hi} ms).', v=dict(lo=[200, 500], hi=[2000, 4000]), done='The knob changes the speed live.'),
              dict(t='Remember the last mode when switched off by HOLD, and return to it on the next HOLD.', v={}, done='Hold off, hold on: you\'re back where you were.')],
  bug=('''enum Mode { OFF, ON };
Mode mode = OFF;
bool was = false;

void setup() { pinMode(2, INPUT_PULLUP); pinMode(9, OUTPUT); }

void loop() {
  bool pressed = digitalRead(2) == LOW;
  if (pressed && !was) mode = (mode == OFF) ? ON : OFF;
  was = pressed;
  digitalWrite(9, mode == ON);
  delay(25);
}''', 'if (pressed && !was) mode', 'if (pressed) mode',
       'Each press seems to land on ON or OFF at random.',
       'It reacts to the button being held, not to a press: while held, it flips 40 times a second and stops wherever it happens to be when you let go. You need an edge (lesson C1-3) or a TAP event.'),
  quiz=[('What are the three parts of a well-structured prop loop?', ['Inputs to events, update the state, drive outputs', 'setup, loop, delay', 'Read, wait, write', 'Lights, sound, buttons'], 0, 'Keeping them apart is what makes big sketches manageable.'),
        ('t % 2000 is useful because…', ['It gives your position in a repeating 2-second cycle', 'It rounds t', 'It stops rollover', 'It\'s faster than millis()'], 0, 'Any looping animation can be written as a function of t % period.'),
        ('Why turn the button into TAP/HOLD events?', ['The mode logic doesn\'t need to know about bouncing or timing', 'It uses less power', 'Wokwi needs it', 'To save pins'], 0, 'Each part has one job.')],
  look='Read the Arduino style guide (search "Arduino style guide for writing libraries"). Pick two rules and apply them to your sketch.'),
    ],
    boss=Boss('steady-hand', 'Boss build: Steady-hand game',
  brief='''<p>Write the buzz-wire game from scratch. Three buttons stand in for the course wire (pin 2), START pad (pin 3) and FINISH pad (pin 4). Red LED pin 9, green LED pin 10, buzzer pin 8.</p>
<ul><li>Draw the state diagram first: WAITING, PLAYING, WON, LOST.</li>
<li>Touching START begins a run and starts the clock. Touching the course costs a life (3 lives), with a low buzz and a red flash.</li>
<li>One wobble must cost one life, not ten: ignore touches for 300 ms after one.</li>
<li>FINISH while playing: print the time to 0.1 s and play a rising jingle, non-blocking if you can.</li>
<li>No delay() longer than a few milliseconds anywhere in the game logic.</li></ul>''',
  hints=['Your enter() function from C2-4 is the place to start a timer, light an LED or print.', 'Time to 0.1 s: (now − startAt) / 1000.0.', 'A jingle without delay(): a note index that advances every 140 ms while in WON.'],
  circuit=join(button('course', 2, 'red', 'COURSE'), button('start', 3, 'blue', 'START'), button('finish', 4, 'green', 'FINISH'),
               led('red', 9, 'red'), led('green', 10, 'green'), buzzer('bz', 8)),
  starter='''// Boss C2: steady-hand game. COURSE 2, START 3, FINISH 4, red LED 9, green LED 10, buzzer 8.
// Board: Arduino Uno

const int COURSE = 2, START = 3, FINISH = 4, RED = 9, GREEN = 10, BUZZER = 8;
const int MAX_LIVES = 3;

// TODO: your states (draw them first!)

void setup() {
  Serial.begin(9600);
  pinMode(COURSE, INPUT_PULLUP);
  pinMode(START, INPUT_PULLUP);
  pinMode(FINISH, INPUT_PULLUP);
  pinMode(RED, OUTPUT);
  pinMode(GREEN, OUTPUT);
  Serial.println("Touch START to play.");
}

void loop() {
  // TODO: read the pads, update the state, drive the lights and sound
}''',
  solution='''// Board: Arduino Uno
const int COURSE = 2, START = 3, FINISH = 4, RED = 9, GREEN = 10, BUZZER = 8;
const int MAX_LIVES = 3;
enum State { WAITING, PLAYING, WON, LOST };
State state = WAITING;
unsigned long enteredAt = 0, startAt = 0, lastTouch = 0, lastNote = 0;
int lives = MAX_LIVES, note = 0;
bool touching = false;
void enter(State s, unsigned long now) {
  state = s; enteredAt = now;
  if (s == PLAYING) { lives = MAX_LIVES; startAt = now; Serial.println("GO!"); }
  if (s == WON) { Serial.print("FINISHED in "); Serial.print((now - startAt) / 1000.0, 1); Serial.println(" s"); note = 0; lastNote = now; }
  if (s == LOST) { Serial.println("Out of lives."); tone(BUZZER, 150, 600); }
}
void setup() {
  Serial.begin(9600);
  pinMode(COURSE, INPUT_PULLUP); pinMode(START, INPUT_PULLUP); pinMode(FINISH, INPUT_PULLUP);
  pinMode(RED, OUTPUT); pinMode(GREEN, OUTPUT);
  Serial.println("Touch START to play.");
}
void loop() {
  unsigned long now = millis();
  bool course = digitalRead(COURSE) == LOW, start = digitalRead(START) == LOW, finish = digitalRead(FINISH) == LOW;
  switch (state) {
    case WAITING: case WON: case LOST:
      if (start) enter(PLAYING, now);
      break;
    case PLAYING:
      if (course && !touching && now - lastTouch > 300) {
        lives--; tone(BUZZER, 200, 250);
        Serial.print("BZZT! Lives left: "); Serial.println(lives);
        if (lives <= 0) enter(LOST, now);
      }
      if (course) lastTouch = now;
      touching = course;
      if (finish && state == PLAYING) enter(WON, now);
      break;
  }
  if (state == WON && note < 5 && now - lastNote >= 140) { tone(BUZZER, 600 + note * 200, 120); note++; lastNote = now; }
  digitalWrite(RED, state == LOST || (state == PLAYING && now - lastTouch < 300));
  digitalWrite(GREEN, state == WON || (state == PLAYING && (now / 500) % 2));
}''',
  done='Play a full round in Wokwi: START prints GO!, each COURSE click costs exactly one life with a buzz, three lives lost ends the game, and FINISH prints your time and plays a jingle. START again plays a new round.',
  real='The build page turns the buttons into a real bent-wire course, loop handle and pads, using the same pins, so your code runs on it unchanged.'),
)
