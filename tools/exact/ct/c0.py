# Level C0: Hello, chip. Arduino Uno in Wokwi, mostly the on-board LED and the Serial Monitor.
from ct.common import L, Boss, BUILTIN_ONLY, LED8, MORSE_PARTS, MORSE_WIRES

LEVEL = dict(
    id='c0', title='C0 · Hello, chip', icon='👋',
    blurb='What a sketch is, how the board runs it, and the five building blocks of every program: variables, if, loops, functions and arrays.',
    lessons=[
L('c0-1', 'setup() runs once, loop() runs forever',
  idea='''<p>A sketch (an Arduino program) always has two parts. <code>setup()</code> runs <strong>once</strong> when the board powers up or resets. <code>loop()</code> then runs <strong>again and again, forever</strong>, thousands of times a second if nothing slows it down.</p>
<p>The board has no screen, so we talk to it through the <strong>Serial Monitor</strong>: a text window that shows anything the sketch prints.</p>''',
  why='Every prop you build works this way: get ready once (set pins, play a start-up sound), then keep checking and reacting forever.',
  predict=('''void setup() {
  Serial.begin(9600);
  Serial.println("A");
}
void loop() {
  Serial.println("B");
  delay(1000);
}''', 'What does the Serial Monitor show after 3 seconds?', ['A B B B', 'A B A B A B', 'B B B', 'Just A'], 0,
     '<code>setup()</code> prints A once. <code>loop()</code> then prints B every second, forever.'),
  sketch='''// Lesson C0-1: setup() and loop()
// Board: Arduino Uno

void setup() {
  Serial.begin(9600);              // open the text link to the Serial Monitor
  //@TODO print the words Hello, chip! once
  Serial.println("Hello, chip!");
  //@END
  pinMode(LED_BUILTIN, OUTPUT);    // the little LED on the board, on pin 13
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH); // LED on
  //@TODO wait half a second, turn the LED off, then wait half a second again
  delay(500);
  digitalWrite(LED_BUILTIN, LOW);
  delay(500);
  //@END
}''',
  circuit=BUILTIN_ONLY,
  explain=[('void setup() { ... }', 'A function the board calls once at the start. Everything between the curly brackets is its body.'),
           ('Serial.begin(9600);', 'Start the text link at 9600 bits a second. The Serial Monitor must use the same speed.'),
           ('Serial.println("...");', 'Print text, then a new line. <code>Serial.print</code> prints without the new line.'),
           ('LED_BUILTIN', 'A name for pin 13, where the Uno has a small LED soldered on (marked L).'),
           ('digitalWrite(pin, HIGH);', 'Put 5 V on the pin (HIGH) or 0 V (LOW).'),
           ('delay(500);', 'Do nothing for 500 milliseconds. 1000 ms = 1 second.'),
           (';', 'Every instruction ends with a semicolon. Forgetting one is the most common error of all.')],
  done='The Serial Monitor shows <code>Hello, chip!</code> once, and the L LED on the board blinks once a second.',
  challenges=[dict(t='Make the LED blink {n} times a second.', v=dict(n=[2, 5]), done='Count the blinks in 5 seconds: about {n}×5.'),
              dict(t='Make the LED stay on for {on} ms and off for {off} ms.', v=dict(on=[100, 900], off=[100, 900]), done='The on and off times look different, and one blink takes {on}+{off} ms.'),
              dict(t='Print "tick" every time the LED turns on and "tock" every time it turns off.', v={}, done='The monitor shows tick, tock, tick, tock in time with the LED.')],
  bug=('''void setup() {
  Serial.begin(9600);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(500);
  digitalWrite(LED_BUILTIN, LOW);
  delay(500);
}''', 'digitalWrite(LED_BUILTIN, LOW);\n  delay(500);', 'digitalWrite(LED_BUILTIN, LOW);',
       'The LED looks like it never turns off.',
       'Without the second delay, the LED is off for only a few microseconds before loop() starts again and turns it on. Too fast for your eye to see.'),
  quiz=[('How many times does setup() run?', ['Once, at power-up or reset', 'Every second', 'Forever', 'Never, you call it yourself'], 0, 'Once. Anything that should repeat goes in loop().'),
        ('You see gibberish in the Serial Monitor. Most likely cause?', ['Its speed doesn\'t match Serial.begin()', 'The LED is broken', 'loop() is empty', 'You used println instead of print'], 0, 'Both ends must agree on the speed (baud rate), like two people agreeing how fast to talk.'),
        ('How long is delay(250)?', ['A quarter of a second', '250 seconds', '2.5 seconds', '25 milliseconds'], 0, 'delay() counts milliseconds: 250 ms = 0.25 s.')],
  look='Look up <code>Serial.print</code> on the Arduino reference (docs.arduino.cc → Language Reference) and find what <code>Serial.print(78, BIN)</code> would print.'),

L('c0-2', 'Variables: boxes with names',
  idea='''<p>A <strong>variable</strong> is a named box that holds a value you can change. You say what kind of value it holds (its <strong>type</strong>) when you make it:</p>
<ul><li><code>int</code>: whole numbers (−32,768 to 32,767 on the Uno).</li><li><code>float</code>: numbers with a decimal point.</li><li><code>bool</code>: <code>true</code> or <code>false</code>.</li><li><code>unsigned long</code>: big positive whole numbers (you'll need it for time).</li></ul>
<p>A variable made <strong>outside</strong> any function (a "global") keeps its value between runs of loop(). One made <strong>inside</strong> loop() is made fresh every time.</p>''',
  why='Props remember things: how many shots are left, which mode you\'re in, how bright to glow. Each of those is a variable.',
  predict=('''int count = 0;
void setup() { Serial.begin(9600); }
void loop() {
  count = count + 1;
  Serial.println(count / 2);
  delay(1000);
}''', 'What are the first four numbers printed?', ['0 1 1 2', '0.5 1 1.5 2', '1 2 3 4', '0 0 0 0'], 0,
     'count goes 1, 2, 3, 4. An <code>int</code> divided by an <code>int</code> throws away the remainder: 1/2 = 0, 2/2 = 1, 3/2 = 1, 4/2 = 2. Use <code>count / 2.0</code> to get decimals.'),
  sketch='''// Lesson C0-2: variables
// Board: Arduino Uno

int count = 0;           // a global: keeps its value between loops
float batteryVolts = 9.0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  count = count + 1;     // same as count++
  //@TODO take 0.25 off batteryVolts each time round
  batteryVolts = batteryVolts - 0.25;
  //@END

  Serial.print("Loop ");
  Serial.print(count);
  Serial.print(": battery ");
  Serial.print(batteryVolts);
  Serial.println(" V");
  //@TODO when batteryVolts drops below 6.0, print LOW BATTERY (you'll learn if properly next lesson, so just try it)
  if (batteryVolts < 6.0) Serial.println("LOW BATTERY");
  //@END
  delay(500);
}''',
  circuit=BUILTIN_ONLY,
  explain=[('int count = 0;', 'Make a whole-number box called count, starting at 0.'),
           ('float batteryVolts = 9.0;', 'A decimal box. Write 9.0, not 9, to make it clear it holds decimals.'),
           ('count = count + 1;', 'Read count, add 1, put the answer back in count. The = means "store", not "equals".'),
           ('Serial.print(batteryVolts);', 'Prints a float with 2 decimal places by default. <code>Serial.print(x, 3)</code> gives 3.')],
  done='Lines like <code>Loop 5: battery 7.75 V</code> appear, and LOW BATTERY starts showing once it falls below 6 V.',
  challenges=[dict(t='Start the battery at {v} V and drain it by {d} V each loop. On which loop does LOW BATTERY first appear? Work it out first, then run it.', v=dict(v=[7, 12], d=['0.5', '0.25', '1.0']), done='Your sum matches the loop number the monitor shows.'),
              dict(t='Add a bool called charging. When count reaches {n}, set it to true and stop draining the battery from then on.', v=dict(n=[5, 15]), done='The voltage stops falling at loop {n}.'),
              dict(t='Print the average voltage so far each loop (keep a running total in another float).', v={}, done='The average falls more slowly than the voltage.')],
  bug=('''int shots = 6;

void setup() {
  Serial.begin(9600);
}

void loop() {
  shots = shots - 1;
  Serial.println(shots);
  delay(1000);
}''', 'void loop() {\n  shots', 'void loop() {\n  int shots = 6;\n  shots',
       'The prop should count down 5, 4, 3… but prints 5 forever.',
       'A second <code>int shots</code> made inside loop() is a brand new box, set to 6 every loop. It hides the global one. Make variables you need to remember outside loop().'),
  quiz=[('Which type holds 3.7?', ['float', 'int', 'bool', 'unsigned long'], 0, 'Decimals need a float. Put 3.7 in an int and you get 3.'),
        ('int x = 7 / 2; What is x?', ['3', '3.5', '4', 'An error'], 0, 'Whole-number division drops the remainder.'),
        ('What does x++ do?', ['Adds 1 to x', 'Doubles x', 'Prints x', 'Makes x positive'], 0, 'Shorthand for x = x + 1. x-- takes 1 off.')],
  look='Find the range of an <code>int</code> on an ESP32 in the Arduino reference. Why is it different from the Uno? (Hint: 8-bit vs 32-bit chip.)'),

L('c0-3', 'if and else: making decisions',
  idea='''<p><code>if (test) { ... }</code> runs the block only when the test is true. <code>else { ... }</code> runs when it isn't. Tests use comparisons:</p>
<ul><li><code>==</code> equal (two signs!), <code>!=</code> not equal</li><li><code>&lt;</code> <code>&gt;</code> <code>&lt;=</code> <code>&gt;=</code></li><li><code>&amp;&amp;</code> and, <code>||</code> or, <code>!</code> not</li></ul>
<p><code>%</code> gives the remainder of a division: <code>10 % 3</code> is 1. It's how you test "every 3rd time".</p>''',
  why='Every reaction a prop makes is an if: if the trigger is pulled, fire; if the battery is low, warn; if it\'s dark, glow.',
  predict=('''int n = 6;
if (n % 3 == 0 && n % 2 == 0) Serial.println("both");
else if (n % 3 == 0) Serial.println("three");
else Serial.println("neither");''', 'What prints?', ['both', 'three', 'neither', 'both and three'], 0,
     '6 % 3 is 0 and 6 % 2 is 0, so the first test is true. Once one branch runs, the else branches are skipped.'),
  sketch='''// Lesson C0-3: if and else
// Board: Arduino Uno

int n = 0;

void setup() {
  Serial.begin(9600);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  n++;
  Serial.print(n);
  //@TODO print " fizz" when n is a multiple of 3
  if (n % 3 == 0) Serial.print(" fizz");
  //@END
  //@TODO turn the LED on when n is a multiple of 5, and off otherwise
  if (n % 5 == 0) {
    digitalWrite(LED_BUILTIN, HIGH);
  } else {
    digitalWrite(LED_BUILTIN, LOW);
  }
  //@END
  Serial.println();
  delay(700);
}''',
  circuit=BUILTIN_ONLY,
  explain=[('n % 3 == 0', 'The remainder of n ÷ 3 is zero, so n is a multiple of 3.'),
           ('if (...) { } else { }', 'Two paths. Exactly one of them runs each time.'),
           ('Serial.println();', 'Print nothing but a new line, to finish the row.')],
  done='Rows like <code>3 fizz</code>, <code>6 fizz</code> appear, and the LED lights on 5, 10, 15…',
  challenges=[dict(t='Light the LED only when n is a multiple of BOTH {a} and {b}.', v=dict(a=[2, 4], b=[3, 5]), done='The LED lights on the first number that both divide into, and multiples of it.'),
              dict(t='Print "big" when n is over {k}, and stop counting at {m} (n stays at {m}).', v=dict(k=[5, 10], m=[15, 25]), done='Counting stops at {m}, and big shows from {k}+1.'),
              dict(t='Make the LED do the opposite: on except for multiples of {a}. Use ! or != once.', v=dict(a=[3, 6]), done='The LED blinks off on multiples of {a}.')],
  bug=('''int lives = 3;

void setup() { Serial.begin(9600); }

void loop() {
  lives--;
  if (lives == 0) {
    Serial.println("GAME OVER");
  }
  delay(1000);
}''', 'if (lives == 0)', 'if (lives = 0)',
       'GAME OVER never prints, and lives goes strange.',
       'A single = stores 0 in lives (it doesn\'t compare), and storing 0 counts as false. Use == to compare. Wokwi even warns about this if you look at the build output.'),
  quiz=[('What is 17 % 5?', ['2', '3', '3.4', '12'], 0, '17 = 3×5 + 2, so the remainder is 2.'),
        ('Which test is true when x is 4?', ['x > 2 && x < 5', 'x == 5 || x < 3', '!(x == 4)', 'x != 4'], 0, '4 is more than 2 and less than 5.'),
        ('if (a = 5) is…', ['A bug: it stores 5 in a', 'The same as a == 5', 'Only true when a is 5', 'Not allowed'], 0, 'It stores 5, and 5 counts as true, so it always runs.')],
  look='Look up <code>switch...case</code> in the Arduino reference. When would it be tidier than a chain of else if? (You\'ll use it in level C2.)'),

L('c0-4', 'Loops: for and while',
  idea='''<p>loop() already repeats forever. A <code>for</code> loop repeats a block a set number of times:</p>
<p><code>for (int i = 0; i &lt; 5; i++) { ... }</code> means: start i at 0; while i is under 5, run the block; add 1 to i each time. So the block runs for i = 0, 1, 2, 3, 4: five times.</p>
<p>A <code>while (test) { ... }</code> loop repeats as long as the test stays true. Useful when you don't know how many times in advance.</p>''',
  why='Flash 3 times for a warning, step a servo through 180 positions, light each pixel on a strip in turn: all for loops.',
  predict=('''for (int i = 1; i <= 10; i += 3) {
  Serial.print(i);
  Serial.print(" ");
}''', 'What prints?', ['1 4 7 10', '1 2 3 4 5 6 7 8 9 10', '1 4 7', '0 3 6 9'], 0,
     'i starts at 1 and goes up by 3: 1, 4, 7, 10. Then 13 fails the test i <= 10.'),
  sketch='''// Lesson C0-4: for loops
// Board: Arduino Uno

void setup() {
  Serial.begin(9600);
  pinMode(LED_BUILTIN, OUTPUT);

  //@TODO count down from 10 to 1, printing each number, then print LIFT OFF
  for (int i = 10; i >= 1; i--) {
    Serial.println(i);
    delay(300);
  }
  Serial.println("LIFT OFF");
  //@END
}

void loop() {
  // three quick flashes, then a pause: a warning pattern
  for (int i = 0; i < 3; i++) {
    digitalWrite(LED_BUILTIN, HIGH);
    delay(100);
    digitalWrite(LED_BUILTIN, LOW);
    delay(100);
  }
  delay(1000);
}''',
  circuit=BUILTIN_ONLY,
  explain=[('for (int i = 0; i < 3; i++)', 'Start; keep going while; after each go. Read it as "for i from 0 up to (not including) 3".'),
           ('i--', 'Take 1 off. Counting down uses i-- and a >= test.'),
           ('The pattern inside loop()', 'The for loop does 3 flashes, then delay(1000) makes the gap, then loop() starts again.')],
  done='A countdown 10 to 1 and LIFT OFF print once, then the LED flashes in threes forever.',
  challenges=[dict(t='Flash the LED {n} times, then pause {s} seconds.', v=dict(n=[4, 10], s=[1, 3]), done='Count {n} flashes between each {s}-second pause.'),
              dict(t='Print the {n} times table from {n}×1 to {n}×12.', v=dict(n=[3, 9]), done='Twelve lines, the last one is {n} × 12.'),
              dict(t='Make each flash in a group of 5 longer than the last: 100, 200, 300… ms. Use i in the delay.', v={}, done='The flashes visibly stretch, then the group repeats.')],
  bug=('''void setup() {
  Serial.begin(9600);
  for (int i = 0; i < 5; i++) {
    Serial.println(i);
  }
}
void loop() {}''', 'i < 5; i++', 'i < 5; i--',
       'It should print 0 to 4, but it floods the monitor with negative numbers.',
       'i-- counts down from 0, so i is always less than 5 and the loop never ends (well, not until i wraps round). The step has to move i towards making the test false.'),
  quiz=[('How many times does for (int i = 0; i < 8; i++) run?', ['8', '7', '9', 'Forever'], 0, 'i = 0 to 7: eight values.'),
        ('Which loop prints 5, 4, 3, 2, 1?', ['for (int i = 5; i > 0; i--)', 'for (int i = 5; i < 0; i--)', 'for (int i = 0; i < 5; i++)', 'for (int i = 5; i >= 0; i++)'], 0, 'Start at 5, keep going while above 0, take 1 each time.'),
        ('Why is a long for loop with delays inside loop() a problem for a prop with a button?', ['The button is ignored until the loop finishes', 'It uses too much power', 'Buttons need while loops', 'It isn\'t a problem'], 0, 'While it\'s busy in delays, nothing checks the button. Level C2 fixes this with millis().')],
  look='Look up <code>break</code> and <code>continue</code>. Write a for loop that stops early when it finds the first number divisible by 7.'),

L('c0-5', 'Functions: name a job, reuse it',
  idea='''<p>A <strong>function</strong> is a named block of code you can run from anywhere by calling its name. It can take <strong>inputs</strong> (parameters) and give back an <strong>output</strong> (return value).</p>
<p><code>void flash(int times)</code>: <code>void</code> means it gives nothing back; <code>times</code> is an input.<br><code>int doubled(int x) { return x * 2; }</code>: gives back a whole number.</p>
<p>Write a function <strong>above</strong> the place you first use it. (The Arduino editor lets you skip this, but bigger tools like PlatformIO don't.)</p>''',
  why='Big props are hundreds of lines. Functions like <code>fire()</code>, <code>reload()</code> and <code>glow(colour)</code> make them readable, and you fix a bug once instead of in five places.',
  predict=('''int addTax(int pence) {
  return pence + pence / 5;
}
void setup() {
  Serial.begin(9600);
  Serial.println(addTax(500));
  Serial.println(addTax(addTax(100)));
}''', 'What two numbers print?', ['600 then 144', '600 then 120', '500 then 100', '100 then 600'], 0,
     '500 + 100 = 600. Inside out: addTax(100) = 120, then addTax(120) = 120 + 24 = 144.'),
  sketch='''// Lesson C0-5: functions
// Board: Arduino Uno

// Flash the LED a number of times, each flash lasting ms milliseconds.
void flash(int times, int ms) {
  //@TODO use a for loop to flash the LED times times
  for (int i = 0; i < times; i++) {
    digitalWrite(LED_BUILTIN, HIGH);
    delay(ms);
    digitalWrite(LED_BUILTIN, LOW);
    delay(ms);
  }
  //@END
}

// Turn seconds into milliseconds.
long secondsToMs(int s) {
  //@TODO give back s times 1000
  return s * 1000L;
  //@END
}

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  flash(2, 100);    // two quick
  flash(1, 600);    // one slow
  delay(secondsToMs(2));
}''',
  circuit=BUILTIN_ONLY,
  explain=[('void flash(int times, int ms)', 'A function called flash with two whole-number inputs. Inside, times and ms hold whatever the caller passed.'),
           ('return s * 1000L;', 'Give the answer back to whoever called. The L makes the sum use long numbers, so 40 s (40,000) doesn\'t overflow an int.'),
           ('flash(2, 100);', 'Call it: times = 2, ms = 100 for this run.')],
  done='The LED does two quick flashes and one slow flash, then pauses 2 seconds, over and over.',
  challenges=[dict(t='Write sos() using flash(): 3 short, 3 long, 3 short. Then call it from loop().', v={}, done='The LED spells SOS with a pause between repeats.'),
              dict(t='Write int clampTo(int x, int lo, int hi) that keeps x between lo and hi. Test it with x = {x}, lo = 0, hi = {h}.', v=dict(x=[-20, 300], h=[100, 255]), done='It prints {x} if that is inside 0 to {h}, otherwise the nearest end.'),
              dict(t='Write float cToF(float c) and print {c} °C in Fahrenheit.', v=dict(c=[-10, 40]), done='It prints {c} × 9 ÷ 5 + 32 (work it out first).')],
  bug=('''int area(int w, int h) {
  int a = w * h;
  return a;
}

void setup() {
  Serial.begin(9600);
  Serial.println(area(4, 5));
}
void loop() {}''', '  int a = w * h;\n  return a;\n}', '  int a = w * h;\n}',
       'It should print 20, but prints a random number.',
       'The function works out a but never returns it, so the caller gets whatever happens to be lying around. A function that says int must return an int.'),
  quiz=[('What does void mean before a function name?', ['It returns nothing', 'It takes no inputs', 'It is empty', 'It runs once'], 0, 'void = no return value.'),
        ('int sq(int x) { return x * x; } What is sq(sq(2))?', ['16', '8', '4', '256'], 0, 'sq(2) = 4, sq(4) = 16.'),
        ('Why give functions clear names like fireBlaster()?', ['So the code reads like a description of what the prop does', 'The board runs them faster', 'Wokwi requires it', 'To save memory'], 0, 'Names are for humans, including you in three months.')],
  look='Look up "function overloading" in C++. Could you have flash(int times) and flash(int times, int ms) at the same time?'),

L('c0-6', 'Arrays and text',
  idea='''<p>An <strong>array</strong> is a row of boxes with one name, numbered from <strong>0</strong>: <code>int steps[4] = {100, 200, 400, 800};</code> then <code>steps[0]</code> is 100 and <code>steps[3]</code> is 800. There is no <code>steps[4]</code>: going past the end reads rubbish and can crash the board.</p>
<p>Text is an array of characters. <code>"SOS"</code> is the characters S, O, S. Characters are numbers inside the chip, so <code>'C' - 'A'</code> is 2: handy for looking things up by letter.</p>''',
  why='A light pattern, a list of servo positions, a sound sequence, a Morse table: all arrays. Change the data, not the code.',
  predict=('''int notes[] = {262, 294, 330, 349};
int n = sizeof(notes) / sizeof(notes[0]);
Serial.println(n);
Serial.println(notes[n - 1]);''', 'What two values print?', ['4 then 349', '8 then 349', '4 then 330', '3 then 349'], 0,
     'sizeof gives bytes: 4 ints × 2 bytes = 8 bytes on the Uno, ÷ 2 bytes each = 4 items. The last one is notes[3] = 349.'),
  sketch='''// Lesson C0-6: arrays and text
// Board: Arduino Uno

// A heartbeat pattern: on, off, on, off times in milliseconds.
int pattern[] = {80, 120, 80, 700};
const int STEPS = 4;   // TODO: replace 4 with a sum that counts the items for you (see the table below)

const char *text = "GLOW";

void setup() {
  Serial.begin(9600);
  pinMode(LED_BUILTIN, OUTPUT);
  //@TODO print each letter of text on its own line, with its position in the alphabet (A = 1)
  for (int i = 0; text[i] != 0; i++) {
    Serial.print(text[i]);
    Serial.print(" ");
    Serial.println(text[i] - 'A' + 1);
  }
  //@END
}

void loop() {
  for (int i = 0; i < STEPS; i++) {
    digitalWrite(LED_BUILTIN, i % 2 == 0 ? HIGH : LOW);  // even steps on, odd steps off
    delay(pattern[i]);
  }
}''',
  circuit=BUILTIN_ONLY,
  explain=[('int pattern[] = {80, 120, 80, 700};', 'An array of 4 ints. Leaving the [] empty lets the compiler count them.'),
           ('sizeof(pattern) / sizeof(pattern[0])', 'Total bytes ÷ bytes per item = number of items. Still right if you add more steps later.'),
           ('const char *text = "GLOW";', 'Text that won\'t change. The chip stores G, L, O, W and then a 0 to mark the end.'),
           ("text[i] != 0", 'Keep going until the end marker. That\'s how C finds the end of text.'),
           ("i % 2 == 0 ? HIGH : LOW", 'A one-line if: when i is even use HIGH, otherwise LOW.')],
  done='The monitor shows G 7, L 12, O 15, W 23, and the LED beats like a heart: two quick pulses, then a rest.',
  challenges=[dict(t='Change pattern to a "{name}" rhythm of your own with {n} steps. STEPS must update by itself.', v=dict(name=['police light', 'warning beacon', 'reactor pulse'], n=[6, 10]), done='Your new rhythm plays, and you didn\'t touch the STEPS line.'),
              dict(t='Store your name in text and print it backwards.', v={}, done='Your name appears reversed. (Hint: find its length first with strlen.)'),
              dict(t='Make an array of {n} brightness levels and print the biggest one, found with a loop (not by eye).', v=dict(n=[5, 8]), done='The printed max matches the biggest value in your array.')],
  bug=('''int pins[] = {9, 10, 11};

void setup() {
  for (int i = 0; i < 3; i++) pinMode(pins[i], OUTPUT);
}

void loop() {
  for (int i = 0; i < 3; i++) {
    digitalWrite(pins[i], HIGH);
    delay(200);
    digitalWrite(pins[i], LOW);
  }
}''', 'for (int i = 0; i < 3; i++) {\n    digitalWrite', 'for (int i = 0; i <= 3; i++) {\n    digitalWrite',
       'A chaser across three LEDs sometimes does odd things on a random pin.',
       '<= 3 runs i = 3 too, and pins[3] doesn\'t exist. It reads whatever memory sits after the array and writes to that pin. Arrays of N items go from 0 to N−1.'),
  quiz=[('int a[5]; Which is the last valid item?', ['a[4]', 'a[5]', 'a[0]', 'a[6]'], 0, 'Five items: a[0] to a[4].'),
        ("What is 'D' - 'A'?", ['3', '4', "'C'", 'An error'], 0, 'Letters are numbers in order. D is 3 after A.'),
        ('Why use sizeof instead of typing the count?', ['It stays right when you add items', 'It runs faster', 'It saves memory', 'Arrays need it'], 0, 'One fewer thing to forget to update.')],
  look='Look up the <code>String</code> class (capital S) in the Arduino reference. Why do many embedded coders avoid it on the Uno? (Search "Arduino String heap fragmentation".)'),
    ],
    boss=Boss('morse-key', 'Boss build: Morse beacon',
  brief='''<p>Write, from scratch, a sketch that sends a message in Morse code on a lamp (LED on pin 8) and a buzzer (pin 7), then repeats it every 5 seconds.</p>
<ul><li>Keep the message in a text variable, so changing it is one edit.</li>
<li>One timing constant <code>UNIT</code> (try 150 ms): dot = 1 unit, dash = 3, gap inside a letter = 1, between letters = 3, between words = 7.</li>
<li>Store the Morse table in an array: <code>".-"</code> for A, <code>"-..."</code> for B, and so on.</li>
<li>Write at least two functions, such as <code>dot()</code>, <code>dash()</code> and <code>sendLetter(char c)</code>.</li>
<li>Print each letter to the Serial Monitor as it\'s sent.</li></ul>''',
  hints=['Look a letter up with <code>CODES[c - \'A\']</code> (lesson C0-6).', 'Lower-case letters: <code>c = toupper(c);</code>', 'A space in the message means "word gap".', 'Use <code>tone(7, 700)</code> and <code>noTone(7)</code> for the buzzer.'],
  circuit=(MORSE_PARTS, MORSE_WIRES),
  starter='''// Boss C0: Morse beacon. Lamp on pin 8, buzzer on pin 7.
// Board: Arduino Uno

const int LAMP = 8, BUZZER = 7;
const int UNIT = 150;               // one Morse time unit in ms
const char *MESSAGE = "SOS";

// TODO: the Morse table, A to Z

// TODO: your functions

void setup() {
  Serial.begin(9600);
  pinMode(LAMP, OUTPUT);
}

void loop() {
  // TODO: send MESSAGE, then wait 5 seconds
}''',
  solution='''// Board: Arduino Uno
const int LAMP = 8, BUZZER = 7;
const int UNIT = 150;
const char *MESSAGE = "HELLO WORLD";
const char *CODES[] = {".-", "-...", "-.-.", "-..", ".", "..-.", "--.", "....", "..", ".---", "-.-", ".-..", "--",
                       "-.", "---", ".--.", "--.-", ".-.", "...", "-", "..-", "...-", ".--", "-..-", "-.--", "--.."};
void on(int units) { digitalWrite(LAMP, HIGH); tone(BUZZER, 700); delay(units * UNIT); digitalWrite(LAMP, LOW); noTone(BUZZER); delay(UNIT); }
void sendLetter(char c) {
  c = toupper(c);
  if (c < 'A' || c > 'Z') return;
  for (const char *p = CODES[c - 'A']; *p; p++) on(*p == '.' ? 1 : 3);
  delay(UNIT * 2);
  Serial.print(c);
}
void setup() { Serial.begin(9600); pinMode(LAMP, OUTPUT); }
void loop() {
  for (int i = 0; MESSAGE[i]; i++) {
    if (MESSAGE[i] == ' ') { delay(UNIT * 4); Serial.print(' '); } else sendLetter(MESSAGE[i]);
  }
  Serial.println();
  delay(5000);
}''',
  done='Your message flashes and beeps in Morse with even timing, the letters print as they go, and changing MESSAGE needs no other edits.',
  real='The real build uses this exact wiring, and the build page also adds a key so you can tap Morse <em>in</em> and decode it.'),
)
