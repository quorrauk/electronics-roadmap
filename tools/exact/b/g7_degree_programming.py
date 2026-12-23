# Labs for the degree syllabus, Year 1: Programming for Engineers (app/js/degree-programming.js).
# Each lab has a start version with TODOs and a finished one that stays hidden. The C++ programs were
# compiled with g++ (C++17), and the Uno ones were run on a simulated ATmega328P (simavr).
from b.common import *
from b.g7_degree import done, why, UNO, BOARD

BUILDS = []

def lesson(n): return f'Lab for <a href="degree.html#prg{n}">Programming for Engineers, unit {n}</a>.'
def answer(body, title='Check your answer'): return f'<details class="sc-why"><summary>{title}</summary>{body}</details>'
def finished(name): return answer('<p>Try for at least twenty minutes first. If you\'re stuck on one TODO, look only at that one, close this, and write it yourself.</p>' + codebox(f'⌨️ {name} (finished)', src(name)), 'Show me the finished program')

GDB = '<a href="https://www.onlinegdb.com/online_c++_compiler" target="_blank" rel="noopener">OnlineGDB</a>'
def cpp_open(name, see):
    return ('Open a C++ compiler', f'<p>Open {GDB}. It runs in your browser, on a phone too. In the <strong>Language</strong> list, top right, choose <strong>C++17</strong> (or C++20). Delete what\'s there, paste this and press <strong>Run</strong>.</p><p>On your own computer: <code>g++ -std=c++17 -Wall -o lab lab.cpp</code></p>'
            + codebox(f'⌨️ {name} (your starting point)', src(name)) + done(see))
PC = ('💻 A browser, or any C++ compiler', 'OnlineGDB is free and needs no account.', 'Where your program runs.', '1', '£0')

# ---------------------------------------------------------------- unit 1
BUILDS.append(dict(
id='deg-g1', title='Resistor calculator', meta='🎓 Year 1 · Programming, unit 1',
lede='Write a program that turns “9 V, red LED, 15 mA” into a resistor you can buy, and that can\'t be fooled by a silly answer.',
does=['Works out the exact resistor and its heat.', 'Picks the next standard value up.', 'Refuses letters, zero current and an LED that can\'t light.'],
howto_note=lesson(1) + ' Time: an hour. Cost: nothing.',
partA='⌨️ Part A: Make it work',
sim=dict(kind='steps', steps=[
 ('Do one by hand', '<p>9 V supply, 2 V LED, 15 mA. Work out the resistor, its heat, and the next value up in the E12 list: 1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2 (times 1, 10, 100 …).</p>' + answer('<p>7 ÷ 0.015 = <strong>467 Ω</strong>. Heat = 7 × 0.015 = <strong>105 mW</strong>. Next up: <strong>470 Ω</strong>.</p>') + done('Three numbers to test your program with.')),
 cpp_open('deg-g1-start.cpp', 'It asks for three numbers and answers “Exactly: 0 ohms, 0 mW”.'),
 ('TODO 3: the sums', '<p>Start with the part you know. Work out <code>ohms</code> and <code>watts</code>. Mind the milliamps.</p>' + done('<code>9 2 15</code> gives 466.667 ohms and 105 mW.')),
 ('TODOs 1 and 2: say no', '<p>Add the two checks. Each one prints a reason and then does <code>return 1;</code>.</p>' + why('Why check before the sums?', 'With 0 mA the sum divides by zero. Stop bad values at the door, and the rest of the program can trust its numbers.') + done('<code>5 6 10</code>, <code>5 2 0</code> and <code>abc</code> each get a clear message and no resistor.')),
 ('TODO 4: one you can buy', '<p>Go through the decades 1, 10, 100 … and in each one through the 12 values. Stop at the first that\'s big enough.</p>' + answer('<p>Two loops, one inside the other. <code>break</code> only leaves the <strong>inner</strong> one. So the outer loop also needs to know that you\'ve found it: keep a variable such as <code>pick</code> that starts at 0.</p>', 'Stuck? A hint') + done('<code>9 2 15</code> says 470, <code>12 2 20</code> says 560, and <code>5 1.7 10</code> says 330.')),
 ('Compare', finished('deg-g1.cpp') + '<p>If yours is different and passes the same tests, it\'s just as right.</p>' + done('You can explain every line of your own version aloud.')),
]),
why=[('Did the reading work?', 'if (!(cin >> supply >> forward >> milliamps))', 'cin turns into “false” when it can\'t read a number. Without this check, abc would leave the variables with values you didn\'t choose.'),
 ('A hair of slack', 'v * decade >= ohms * 0.9999', '3.3 volts ÷ 0.01 should be exactly 330, but in binary it can come out as 330.00000000000006. Then plain >= would skip 330 and pick 390.')],
predict='what does your program say to buy for 9 V, 2 V and 15 mA? (470 Ω.)',
parts=[PC],
partB='🧪 Part B: Try to break it',
real=[('Give it to somebody else', '<p>Ask a friend to make it say something silly. Don\'t help, and don\'t explain.</p>' + done('You\'ve found at least one input you hadn\'t thought of. (Try <code>5V 2V 10mA</code>, a comma for the point, or a huge number.)')),
 ('Add a feature', '<p>Let the user give a number of LEDs in series, and refuse if the supply can\'t light them all.</p>' + done('Three 2 V LEDs from 5 V are refused, and from 9 V they\'re not.'))],
safety=['The program says when a ¼ W resistor would run hot. Take that seriously in real builds.'],
more=['Print the colour bands of the resistor.', 'Use the finer E24 list, and compare how close you get.'],
challenges=['Find the pair of E12 resistors in parallel that comes closest to a target.', 'Without a computer: which three tests would you keep if you were only allowed three?']))

# ---------------------------------------------------------------- unit 2
BUILDS.append(dict(
id='deg-g2', title='A unit converter with its own tests', meta='🎓 Year 1 · Programming, unit 2',
lede='Eighteen tests are waiting, and most of them fail. Write two functions that turn 4k7 into 4700 and back again, and watch the list go green.',
does=['Reads “4.7k”, “4k7”, “100n” and “22u”.', 'Prints 0.005 as “5 mA”.', 'Checks itself every time it runs.'],
howto_note=lesson(2) + ' Time: an hour and a half. Cost: nothing.',
partA='⌨️ Part A: From red to green',
sim=dict(kind='steps', steps=[
 cpp_open('deg-g2-start.cpp', '18 lines, and “14 failed” at the end. Four pass already: the ones that want bad input refused. Why?'),
 ('Read the tests first', '<p>The tests <strong>are</strong> the job description. Go through them and write down every rule they set.</p>' + answer('<p>p, n, u, m, k, M and G are allowed. m and M are different. The letter can stand where the point goes. Nothing at all, words, and junk after the number are refused with NAN. You can\'t have a point <strong>and</strong> a letter in the middle. show() uses the letter that puts the number between 1 and 999.</p>') + done('At least five rules, in your own words.')),
 ('Plain numbers', '<p>Make <code>parse("330")</code> work, and no more. An <code>istringstream</code> reads a number out of a string, just like cin.</p>' + answer('<p>Add <code>#include &lt;sstream&gt;</code>. Then: <code>istringstream in(text); double value; if (!(in >> value)) return NAN; return value;</code></p>', 'Stuck? A hint') + done('Two more tests pass. Some that passed before may fail now, and that\'s fine.')),
 ('Letters at the end', '<p>Find the first letter from <code>"pnumkMG"</code> in the text. Everything before it is the number, and the letter says how much to multiply by.</p>' + answer('<p><code>text.find_first_of("pnumkMG")</code> gives its position, or <code>string::npos</code> if there isn\'t one. <code>text.substr(0, at)</code> is the part before it.</p>', 'Stuck? A hint') + done('Kilo, nano, micro, milli and mega pass.')),
 ('A letter for the point', '<p>If something comes <strong>after</strong> the letter, then 4k7 means 4.7k.</p>' + done('“2M2” and “4k7” pass.')),
 ('Refuse rubbish', '<p>After the number, nothing should be left. Try to read one more character: if that works, there was junk.</p>' + done('All 13 parse tests pass, the refusals included.')),
 ('Now show()', '<p>Divide by 1,000 until the number is under 1,000, and count the steps. Multiply if it\'s under 1. Mind zero: multiplying it won\'t ever get you to 1.</p>' + done('“All 18 tests pass.”')),
 ('Compare', finished('deg-g2.cpp') + done('You found at least one thing that you did better, or would now do differently.')),
]),
why=[('A test in one line', 'check("kilo", close(parse("4.7k"), 4700));', 'It has a name, what you do and what you expect. When it fails, the name tells you what broke.'),
 ('Exit code', 'return failed;', 'main gives back the number of failures. 0 means all is well. Automatic systems look at exactly this number to decide if a program may be released.'),
 ('A tolerance that grows', 'fabs(a - b) <= 1e-9 * fabs(b)', 'One part in a thousand million, whether the number is a nanofarad or a megaohm.')],
predict='how many tests fail at the start? (14 of the 18.)',
parts=[PC],
partB='🧪 Part B: Test the tests',
real=[('Break it on purpose', '<p>In your finished version, change <code>1e6</code> to <code>1e5</code>. Run it.</p>' + done('Two tests fail, and both have mega in them. If nothing fails when you break something, a test is missing.')),
 ('Write three more tests', '<p>What about “0”, “ 10k” with a space in front, “1e3” or “.5”? Decide what <strong>should</strong> happen, write the test, and only then run it.</p>' + done('Three new tests. At least one surprised you.')),
 ('Use it', '<p>Replace the input of your resistor calculator with <code>parse()</code>, so that people can type 20m for 20 mA.</p>' + done('You used an old function in a new program without looking inside it. That\'s what functions are for.'))],
safety=['In real life, m and M are a thousand million times apart. Read parts lists twice.'],
more=['Accept “µ” as well as “u”.', 'Add a round trip test: parse(show(x)) should give x back for a hundred random values.'],
challenges=['Give a reason for each refusal, and not just NAN. How will the caller get it?', 'Swap with a friend: each writes tests that the other\'s code fails.']))

# ---------------------------------------------------------------- unit 3
BUILDS.append(dict(
id='deg-g3', title='A packed sensor message', meta='🎓 Year 1 · Programming, unit 3',
lede='Squeeze a temperature, humidity and battery reading into 8 bytes, wreck it on purpose three thousand times, and count what slips through.',
does=['Packs four values into 8 bytes with a start byte and a checksum.', 'Unpacks them, or refuses them.', 'Measures how good the checksum really is.'],
howto_note=lesson(3) + ' Time: an hour and a half. Cost: nothing, or an Uno.',
sim=dict(board='uno', libs=[], code='deg-g3-start.ino', baud=115200,
 pre=[('Pack one by hand', '<p>Sensor 7, −5.3 °C (−53 tenths), 81% and 3,712 mV. Write the 8 bytes in hex: start AA, id, temperature (high, low), humidity, battery (high, low), checksum. Leave the checksum for last: XOR of the other seven.</p>'
   + answer('<p><strong>AA 07 FF CB 51 0E 80 46</strong></p><p>−53 in 16 bits is 65,536 − 53 = 65,483 = FFCB. You did this in Digital, unit 1.</p>') + done('Eight bytes.'))],
 parts=[], wires=[], see='You can see an Uno by itself. This one needs no other parts.',
 tests=[('Run the unfinished one', '<p>Press ▶.</p>' + done('The first line is AA 07 FF CB 51 0E 80 <strong>00</strong>, with an empty checksum. The unpacked values are nonsense, because nothing fills them in yet.')),
  ('TODO 1: the checksum', '<p>XOR every byte into <code>x</code>.</p>' + done('The first line now ends in <strong>46</strong>, the same as yours on paper.')),
  ('TODOs 2 and 3: unpack', '<p>Refuse a bad message. Then fill in <code>r</code> from the bytes, the reverse of <code>pack()</code>.</p>' + done('“Unpacked: 7, -5.3 C, 81%, 3712 mV”.') + why('Why does −53 survive?', 'On an Uno, an int is 16 bits, so FFCB is −53 again. On an ESP32 an int is 32 bits, and you\'d get 65,483. There you\'d write <code>(int16_t)</code> in front.')),
  ('Read the damage report', '<p>The program flips 0, 1 and 2 random bits in a copy, a thousand times each.</p>' + answer('<p>The two flips must be in the same column of different bytes, and neither in the start byte: 7 bytes give 21 pairs, × 8 columns = 168. There are 64 × 63 ÷ 2 = 2,016 pairs in all. 168 ÷ 2,016 = <strong>8.3%</strong>.</p>', 'How many should get through with 2 flips?') + done('0 bits: all accepted. 1 bit: all 1,000 refused. 2 bits: about 80 to 90 wrong ones get through.')),
  ('Compare', finished('deg-g3.ino') + done('Your counts are the same as the finished program\'s: random() starts from the same place each time.'))]),
why=[('One thing, four parts', 'struct Reading {', 'Now a function can take “a reading” and not four loose numbers that someone might mix up.'),
 ('Look, don\'t touch', 'void pack(const Reading& r, byte* out)', 'It gets the original without copying it, and promises not to change it. The bytes go where out points.'),
 ('Count what matters', 'fooled++;', 'A test that only counts refusals would look perfect. The dangerous case is a wrong message that gets accepted, so that\'s the one to count.')],
predict='how many of 1,000 messages with two flipped bits get past an XOR checksum? (About 83.)',
parts=[UNO],
real=[('Send it for real', '<p>Upload it to an Uno. Then change the program so that it sends one packed message every second with <code>Serial.write(message, SIZE)</code>, and nothing else.</p>' + done('The Serial Monitor shows strange symbols. That\'s right: these are bytes, and not text. Their number is what counts: 8, where the text version needs about 25.')),
 ('Read it on a computer', '<p>If you have Python with pyserial, read 8 bytes, check them and unpack them there. Find the start byte first, in case you joined in half way through.</p>' + done('The values are right even if you start the reader in the middle of a message.'))],
safety=['Nothing here is above 5 V.'],
more=['Add a counter to each message, so that the receiver notices missing ones.', 'Send it over ESP-NOW between two boards.'],
challenges=['Replace the XOR with a CRC-8 and run the same test. How many double flips get through now?', '0xAA can also turn up inside the data. How can the receiver tell the difference?']))

# ---------------------------------------------------------------- unit 4
BUILDS.append(dict(
id='deg-e1', title='A shift register, bit by bit', meta='🎓 Year 1 · Programming, unit 4',
lede='Eight LEDs from three pins, with no library. Every bit goes out because your own code put it there.',
does=['Sends bytes one bit at a time with a mask.', 'Plays light patterns with a pointer that walks through memory.', 'Turns an array round where it stands.'],
howto_note=lesson(4) + ' Time: an hour and a half. Cost: about £2 if you have an Uno.',
sim=dict(board='uno', libs=[], code='deg-e1-start.ino', baud=115200,
 pre=[('Send one by hand', '<p>The byte is 0x18. Write down what DATA is at each of the eight clock pulses, top bit first.</p>' + answer('<p>0x18 = 0001 1000: <strong>0, 0, 0, 1, 1, 0, 0, 0</strong>.</p>') + done('Eight values.'))],
 parts=[('sr', 'wokwi-74hc595', {}, '74HC595 shift register'), ('bar', 'wokwi-led-bar-graph', {'color': 'lime'}, '10-segment LED bar (8 used)')],
 wires=[['uno:2', 'sr:DS', 'green'], ['uno:3', 'sr:SHCP', 'yellow'], ['uno:4', 'sr:STCP', 'orange'], ['sr:OE', 'uno:GND.1', 'black'], ['sr:MR', 'uno:5V', 'red'], ['sr:VCC', 'uno:5V', 'red'], ['sr:GND', 'uno:GND.1', 'black']]
   + [[f'sr:Q{i}', f'bar:A{i + 1}', 'green'] for i in range(8)] + [[f'bar:C{i + 1}', 'uno:GND.2', 'black'] for i in range(8)],
 see='You can see an Uno, a 16-leg chip and a bar of LEDs.',
 tests=[('Run the unfinished one', '<p>Press ▶.</p>' + done('“1 2 3 4 5 <- reversed” (which it isn\'t yet) and the address of <code>chase</code>. No LEDs move.')),
  ('TODO 1: sendByte', '<p>A mask starts at 0x80 and moves right until it\'s 0. Each time, put that bit on DATA, then pulse CLOCK. To test it alone, put <code>sendByte(0x18); while (true) { }</code> in loop().</p>' + answer('<p><code>for (byte mask = 0x80; mask != 0; mask >>= 1)</code>, and inside it <code>digitalWrite(DATA, (value & mask) ? HIGH : LOW);</code></p>', 'Stuck? A hint') + done('The two middle LEDs light.')),
  ('TODO 2: play', '<p>Take the test line out again. <code>p</code> points at the byte to show. Send <code>*p</code>, move p on, wait, and stop at <code>end</code>.</p>' + done('A dot runs to and fro, then a bar grows from the middle and shrinks.') + why('Why pass an end and not a length?', 'You only have to compare two addresses. All of the C++ library works in this way: begin and end.')),
  ('TODO 3: reverse', '<p>Two pointers walk towards each other, swapping as they go. Draw it for five boxes first.</p>' + done('“5 4 3 2 1 <- reversed”. Try it with an even number of items as well.')),
  ('Compare', finished('deg-e1.ino') + done('You can say what <code>*first++ = *last;</code> does, step by step.'))]),
why=[('One bit out of a byte', '(value & mask) ? HIGH : LOW', 'AND with a mask that has a single 1 leaves only that bit. Anything that isn\'t 0 counts as true.'),
 ('All eight at once', 'pulse(LATCH);', 'While the bits are moving along inside, the outputs hold still. The latch copies them all in one go, so you never see them slide past.'),
 ('Just past the last one', 'play(chase, chase + sizeof(chase), 80);', 'This works because each item is one byte. For ints you\'d divide by sizeof(chase[0]).')],
predict='how many clock pulses does one byte take? (8.)',
parts=[UNO, BOARD, ('🔳 74HC595 shift register', '16 legs.', 'Turns three pins into eight.', '1', '50p'), ('💡 Eight LEDs, or a bar graph', 'Long leg +, short leg −.', 'The display.', '8', '80p'), ('〰️ Eight 220 Ω resistors', 'Red, red, brown. The simulator doesn\'t need them, but real LEDs do.', 'One for each LED.', '8', '40p'), ('🔹 100 nF ceramic capacitor', 'Marked 104.', 'Across the chip\'s 5V and GND.', '1', '10p')],
real=[('Add the resistors', '<p>In the real build, each LED gets its own 220 Ω resistor between its short leg and GND.</p>' + why('Is the chip strong enough?', 'Its supply pins can take 70 mA in total. A red LED with 220 Ω draws about 13 mA, so eight would be over 100 mA. Use <strong>470 Ω</strong> if all eight may be on together: about 50 mA in total.') + done('Eight resistors. You chose 470 Ω, or you know that your pattern never lights all eight.')),
 ('Chain a second one', '<p>Connect Q7S (leg 9) of the first chip to DS (leg 14) of the second. Clock and latch go to both. Then send two bytes and one latch pulse.</p>' + done('16 LEDs, and still three pins.'))],
safety=['All eight LEDs with 220 Ω is more than the 74HC595 is rated for. Use 470 Ω.'],
more=['Drive a 7-segment display from it.', 'Keep long patterns in flash with PROGMEM and read them with pgm_read_byte().'],
challenges=['Write to PORTD directly in place of digitalWrite, and measure how much faster a byte goes out.', 'Fade the LEDs by sending the pattern again and again with different bits on: that\'s PWM in software.']))

# ---------------------------------------------------------------- unit 5
BUILDS.append(dict(
id='deg-g5', title='A Button and an Led you\'ll use again', meta='🎓 Year 1 · Programming, unit 5',
lede='One class can tell a tap from a long hold. Another blinks without ever waiting. Put them in files of their own and use them in everything you build from now on.',
does=['A short press turns an LED on or off.', 'A long press makes it blink.', 'Two buttons work at the same time, with no copied code.'],
howto_note=lesson(5) + ' Time: an hour and a half. Cost: about £1 if you have an Uno.',
sim=dict(board='uno', libs=[], code='deg-g5-start.ino', baud=115200,
 pre=[('Read the Button class', '<p>The Button is finished and the Led isn\'t. Read Button from the outside in: first what <code>public</code> offers, then what it remembers, and last how update() works.</p>'
   + answer('<p>After a long press, <code>reported</code> is true. So letting go doesn\'t count as a short press as well.</p>', 'What is “reported” for?') + done('You can say what happens, call by call, when somebody taps for 0.2 s.'))],
 parts=[('b0', 'wokwi-pushbutton', {'color': 'red', 'label': 'A'}, 'Button A'), ('b1', 'wokwi-pushbutton', {'color': 'blue', 'label': 'B'}, 'Button B'), ('r0', 'wokwi-resistor', {'value': '220'}, '220 Ω, LED A'), ('d0', 'wokwi-led', {'color': 'red'}, 'LED A'), ('r1', 'wokwi-resistor', {'value': '220'}, '220 Ω, LED B'), ('d1', 'wokwi-led', {'color': 'blue'}, 'LED B')],
 wires=[['b0:1.l', 'uno:2', 'red'], ['b0:2.l', 'uno:GND.2', 'black'], ['b1:1.l', 'uno:3', 'blue'], ['b1:2.l', 'uno:GND.2', 'black'], ['uno:8', 'r0:1', 'red'], ['r0:2', 'd0:A', 'red'], ['d0:C', 'uno:GND.1', 'black'], ['uno:9', 'r1:1', 'blue'], ['r1:2', 'd1:A', 'blue'], ['d1:C', 'uno:GND.1', 'black']],
 see='You can see an Uno, two buttons and two LEDs with resistors.',
 tests=[('Run the unfinished one', '<p>Press ▶. Tap a button, then hold it.</p>' + done('“0: short” and “0: long” appear, but no LED lights.')),
  ('TODO 1: toggle', '<p>If it\'s on, turn it off, and the other way round. If it\'s blinking, stop and turn it off.</p>' + done('Tap: on. Tap: off.')),
  ('TODO 2: blink', '<p>Remember that it\'s blinking, how long each half lasts, and when it started. Don\'t wait here.</p>' + done('It compiles. You\'ll see it work after the next one.')),
  ('TODO 3: update', '<p>If it\'s blinking and enough time has gone by, change over.</p>' + answer('<p>Use <code>last += period</code> and not <code>last = millis()</code>. If one call comes 3 ms late, the first keeps the rhythm and the second drifts.</p>', 'What should happen to “last”?') + done('Hold A until it blinks. While it\'s blinking, B still answers at once. That\'s what “never waits” gets you. Count the flashes in 10 s: 25.')),
  ('Give them their own files', '<p>In Wokwi, click the arrow beside the file tabs and choose <strong>New file</strong>. Call it <code>Button.h</code>. Move the class there, with these two lines at the top:</p>' + codebox('⌨️ Top of Button.h', '#pragma once\n#include <Arduino.h>\n') + '<p>Do the same for <code>Led.h</code>. At the top of the sketch write <code>#include "Button.h"</code> and <code>#include "Led.h"</code>.</p>' + why('What does #pragma once do?', 'If two files both include Button.h, the compiler would see the class twice and complain. This makes it read the file only once.') + done('It works as before, and your sketch is now about 25 lines long.')),
  ('Compare', finished('deg-g5.ino') + done('You\'ve saved both .h files somewhere you\'ll find them again.'))]),
why=[('Questions, not waiting', 'Event update()', 'It looks at the clock, decides, and returns in microseconds. So loop() can look after any number of buttons and lights.'),
 ('A list of objects', 'Button buttons[] = {Button(2), Button(3)};', 'To add a third, add it to both lists and change the 2 in the loop. The classes stay exactly as they are.'),
 ('Two kinds of true', 'bool raw = false, down = false', 'raw is what the pin says this instant, bounces and all. down is what you believe after 20 ms without a change.')],
predict='how many lines of the classes must change to add a third button? (None.)',
parts=[UNO, BOARD, ('🔘 Two push buttons', 'Each joins its two sides while you press it.', 'From pins 2 and 3 to GND.', '2', '40p'), ('💡 Two LEDs', 'Long leg +, short leg −.', 'On pins 8 and 9.', '2', '20p'), ('〰️ Two 220 Ω resistors', 'Red, red, brown.', 'One for each LED.', '2', '10p')],
real=[('Feel the difference', '<p>Real buttons bounce. Set <code>DEBOUNCE_MS</code> to 0, upload, and tap twenty times. Then put it back to 20.</p>' + done('With 0 you sometimes get two events from one tap. With 20 you get exactly one each time.'))],
safety=['Each LED needs its own resistor.'],
more=['Use Button in your next prop. That\'s the point of it.', 'Add a double press.'],
challenges=['Make a FakeButton that plays back a list of events, and use it to test the rest of a program with nobody pressing anything.', 'Write a Fader class with the same begin() and update(), and use it in place of Led.']))

# ---------------------------------------------------------------- unit 6
BUILDS.append(dict(
id='deg-g6', title='Your own circuit solver', meta='🎓 Year 1 · Programming, unit 6',
lede='Type in a parts list and your program prints every voltage. You\'ll write the two parts that matter: the elimination, and the four numbers a resistor adds.',
does=['Reads a list of resistors, voltage and current sources.', 'Builds the equations by itself, for any circuit.', 'Complains clearly when a line or a circuit makes no sense.'],
howto_note=lesson(6) + ' Time: two to three hours. Cost: nothing.',
partA='⌨️ Part A: Write it',
sim=dict(kind='steps', steps=[
 ('Solve it by hand', '<p>9 V feeds node <strong>a</strong> through 1 kΩ. From a, 2.2 kΩ goes to ground, and 4.7 kΩ goes to node <strong>b</strong>. From b, 3.3 kΩ goes to ground. Find both voltages.</p>' + answer('<p>4.7k + 3.3k = 8k. In parallel with 2.2k: 1.725 kΩ. V(a) = 9 × 1.725 ÷ 2.725 = <strong>5.70 V</strong>. V(b) = 5.70 × 3.3 ÷ 8 = <strong>2.35 V</strong>.</p>') + done('Two voltages to test with.')),
 cpp_open('deg-g6-start.cpp', 'It compiles, and prints <code>nan</code> or <code>inf</code> everywhere. The equations are still empty.'),
 ('Read the plan', '<p>Follow <code>main()</code> without changing anything. Find where each node name gets its number, and how many unknowns there are here.</p>' + answer('<p>Three nodes (in, a, b) and one source current: <strong>4</strong>. The map <code>row</code> gives each name its row.</p>') + done('You can say what m[r][c] means, and what\'s in the last column.')),
 ('TODO 2: a resistor\'s four numbers', '<p>A resistor from node p to node q with g = 1 ÷ R: the equation of p gets +g × V(p) − g × V(q), and the equation of q gets the same the other way round. If one of them is ground, leave out its row and its column.</p><p><code>add(node, column, value)</code> already ignores a ground row. You have to look after the columns.</p>' + answer('<p>For p\'s column (only if p isn\'t "0"): +g in p\'s row and −g in q\'s row. For q\'s column (only if q isn\'t "0"): +g in q\'s row and −g in p\'s row.</p>', 'Stuck? A hint') + done('Print the matrix. In row a, column a, there\'s 1/1000 + 1/2200 + 1/4700 = 0.00167.')),
 ('TODO 1: elimination', '<p>You did this by hand in Maths 1B. One column at a time: bring up the biggest, check it isn\'t 0, then clear that column in every <strong>other</strong> row.</p>' + answer('<p>Multiple for row r: <code>k = m[r][c] / m[c][c]</code>. Then for every j from c to n, <strong>including</strong> the last column: <code>m[r][j] -= k * m[c][j]</code>.</p>', 'Stuck? A hint') + done('V(a) = 5.69784, V(b) = 2.35036, V(in) = 9, and “V1 supplies 3.30216 mA”.')),
 ('Compare', finished('deg-g6.cpp') + done('Yours gives the same four numbers.')),
]),
why=[('Names into numbers', 'if (node != "0" && !row.count(node))', 'The first time a name turns up, it gets the next free row. So you can call your nodes whatever you like.'),
 ('A source brings its own unknown', 'add(p.plus, extra, 1);', 'Nobody knows the current through a voltage source in advance, so it becomes one more unknown. The extra equation says that V+ minus V− is its voltage.'),
 ('Errors that help', 'throw runtime_error("I can\'t read this line: " + line);', 'The function that spots the problem isn\'t the one that knows what to do about it. throw hands the message up to whoever catches it.')],
predict='what\'s V(a)? (5.70 V.)',
parts=[PC],
partB='🧪 Part B: Try to catch it out',
real=[('A bridge', '<p>Resistors in a bridge can\'t be simplified with series and parallel. Put this in the program, and in LTspice too:</p>' + codebox('📄 A bridge', 'V1 in 0 10\nR1 in a 1000\nR2 in b 2000\nR3 a 0 2000\nR4 b 0 1000\nR5 a b 500\n') + answer('<p>V(a) = <strong>5.45 V</strong> and V(b) = <strong>4.55 V</strong>. V1 supplies <strong>7.27 mA</strong>.</p>') + done('Both programs agree.')),
 ('Bad lists', '<p>Try each of these: a line without a value, a part called Q1, a resistor that ends at a node nothing else touches, and two different voltage sources side by side.</p>' + answer('<p>The first two give clear messages. The lonely resistor is <strong>not</strong> an error: no current flows in it, so that node just follows its neighbour. The two sources can\'t both be right, and you get “No single answer”.</p>', 'What should happen?') + done('No crash and no silent wrong answer.')),
 ('A hundred nodes', '<p>Write a loop that makes a ladder of 100 pairs of 1 kΩ resistors as text, and solve it. Time it. Then try 400.</p>' + done('100 is instant. 400 takes about 64 times as long. That\'s n³.'))],
safety=['Your solver knows nothing about power ratings. A result of 5 W in a ¼ W resistor is up to you to notice.'],
more=['Print the power in each resistor, with a warning above 0.25 W.', 'Read the list from a file.'],
challenges=['Add a capacitor by treating it as a resistor and a current source at each time step. You\'ve then written a transient simulator.', 'Add a diode by guessing its voltage, solving, and improving the guess until it settles (Newton\'s method, from Maths 1A).']))
