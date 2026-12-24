# Labs for the degree syllabus, Year 1: Digital Electronics and Computer Architecture (app/js/degree-digital.js).
# The Uno programs were run on a simulated ATmega328P (simavr) with the chips modelled in code, and the
# processor (tools/exact/logisim_cpu.py) in Logisim Evolution 4.0.
from b.common import *
from b.g7_degree import done, why, UNO, BOARD, METER, upload_first
from b.g7_degree_maths import py_run, tc_code

BUILDS = []

def lesson(n): return f'Lab for <a href="degree.html#dig{n}">Digital Electronics, unit {n}</a>.'
def answer(body, title='Check your answer'): return f'<details class="sc-why"><summary>{title}</summary>{body}</details>'

CV = '<a href="https://circuitverse.org/simulator" target="_blank" rel="noopener">CircuitVerse</a>'
LOGISIM = '<a href="https://github.com/logisim-evolution/logisim-evolution/releases" target="_blank" rel="noopener">Logisim Evolution</a>'
CAP = ('🔹 100 nF ceramic capacitor', 'Marked 104.', 'Goes across each chip\'s supply legs. It gives the chip the short gulp of current it needs each time it switches.', '1 a chip', '10p')
R220 = ('〰️ 220 Ω resistor', 'Red, red, brown.', 'Limits the LED\'s current.', '1', '5p')
LEGS = '<p>Find the notch at one end of the chip. With the notch on the left, leg 1 is bottom left. Count along the bottom, then back along the top. In Tinkercad, hover over a leg to see its name.</p>'

# ---------------------------------------------------------------- unit 1
BUILDS.append(dict(
id='deg-d5', title='Signed numbers on LEDs', meta='🎓 Year 1 · Digital, unit 1',
lede='Type any number and see its eight bits light up. Then type one that\'s too big, and watch it come out negative.',
does=['Shows a number in two\'s complement on eight LEDs.', 'Prints the same bits read as signed and as unsigned.', 'Warns you when a number doesn\'t fit.'],
howto_note=lesson(1) + ' Time: an hour. Cost: about £2 if you have an Uno.',
sim=dict(board='uno', libs=[], code='deg-d5.ino', baud=115200,
 pre=[('Predict it', '<p>On paper, work out the 8 bits for <strong>5</strong>, <strong>−5</strong>, <strong>127</strong>, <strong>−128</strong> and <strong>−1</strong>. Then say what <strong>200</strong> turns into when it\'s squeezed into a signed byte.</p>'
   + answer(table(['Number', 'Bits', 'Read as unsigned'], [['5', '0000 0101', '5'], ['−5', '1111 1011', '251'], ['127', '0111 1111', '127'], ['−128', '1000 0000', '128'], ['−1', '1111 1111', '255'], ['200', '1100 1000', '200, but −56 as signed']]), 'Check your answers') + done('You have six predictions.'))],
 parts=[p for b in range(7, -1, -1) for p in ((f'r{b}', 'wokwi-resistor', {'value': '220'}, f'220 Ω for bit {b}'), (f'd{b}', 'wokwi-led', {'color': 'red' if b == 7 else 'green'}, f'Bit {b} LED ({"−128, the sign bit" if b == 7 else 2 ** b})'))],
 wires=[w for b in range(7, -1, -1) for w in ([f'uno:{b + 2}', f'r{b}:1', 'red' if b == 7 else 'green'], [f'r{b}:2', f'd{b}:A', 'red' if b == 7 else 'green'], [f'd{b}:C', 'uno:GND.1', 'black'])],
 see='You can see an Uno, one red LED (the sign bit) and seven green ones, each with a resistor.',
 tests=[('Read the seven examples', '<p>Press ▶ and read the Serial Monitor.</p>' + done('The bits match your predictions. The lines for 128 and 200 say “it didn\'t fit!”, and they came out as −128 and −56.')),
  ('Type your own', '<p>Click the box under the Serial Monitor, type <strong>-20</strong> and press Enter. Say which LEDs will light before you do.</p>' + done('1110 1100. The red LED is on, because the number is negative.')),
  ('Go round the circle', '<p>Type <strong>127</strong> and then <strong>128</strong>. Then type <strong>-128</strong> and <strong>-129</strong>.</p>' + done('One step past the top lands at the bottom, and one step below the bottom lands at the top. −129 comes out as 127.') + why('Why doesn\'t the chip warn you?', 'It only adds and stores bits. Checking whether the answer makes sense is your job.'))]),
why=[('Squeezing it in', 'int8_t value = typed;', 'typed has 16 bits. Only the lowest 8 fit, and the rest are thrown away.'),
 ('Same bits, another reading', 'byte pattern = value;', 'A byte is unsigned. Not one bit changes here. Only the meaning does.'),
 ('Did it fit?', 'if (value != typed)', 'If the squeezed copy still equals the original, nothing was lost. This is a handy check in real programs.')],
predict='type −5, and what unsigned number do the same bits make? (251, because 256 − 5 = 251.)',
parts=[UNO, BOARD, ('💡 Eight LEDs, one a different colour', 'Long leg +, short leg −.', 'The odd one out is the sign bit.', '8', '80p'), ('〰️ Eight 220 Ω resistors', 'Red, red, brown.', 'One for each LED.', '8', '40p')],
real=[('Check the order', '<p>Send <strong>1</strong> in the Serial Monitor, then <strong>-128</strong>.</p>' + done('Only the LED on pin 2 lights, then only the one on pin 9. If two LEDs are swapped, this finds them. Now type −5 and put the unsigned number into the lab step of the unit.'))],
safety=['Each LED needs its own resistor. Eight LEDs at about 10 mA each is 80 mA in total, well inside the chip\'s 200 mA limit.'],
more=['Show a 4-bit fixed-point number on the same LEDs, with the point in the middle.', 'Connect a knob to A0 and show the reading. analogRead ÷ 4 fits in 8 bits.'],
challenges=['Without typing it, write down the bits for −77. Then check.', 'Add two buttons: “+1” and “flip every bit”. Use only those to turn 20 into −20.']))

# ---------------------------------------------------------------- unit 2
LOCK_WIRES = table(['From', 'To'], [['Uno pin 4 (S)', 'chip legs 1 and 2'], ['Chip leg 3', 'chip leg 5'], ['Uno pin 3 (N)', 'chip leg 4'], ['Chip leg 6', 'chip leg 9'], ['Uno pin 2 (C)', 'chip leg 10'], ['Chip leg 8', 'chip leg 12'], ['Uno pin 5 (B′)', 'chip leg 13'], ['Chip leg 11', 'Uno pin 7, and a20'], ['a25 (LED −)', 'GND'], ['Uno 5V', 'chip leg 14'], ['Uno GND', 'chip leg 7']])
BUILDS.append(dict(
id='deg-d1', title='Door lock on one chip', meta='🎓 Year 1 · Digital, unit 2',
lede='Turn a rule about a door into four NAND gates, all on one 30p chip. An Arduino then tries every case and marks your work.',
does=['Opens for the inside button at any time.', 'Opens for any card by day, and only for a staff card at night.', 'Gets tested in all 16 cases, with each wrong row pointed out.'],
howto_note=lesson(2) + ' Time: an hour and a half online, 45 minutes with parts. Cost: about £1 if you have an Uno.',
sim=dict(kind='steps', steps=[
 ('Write the truth table', '<p>Inputs: <strong>B</strong> inside button, <strong>C</strong> card, <strong>N</strong> night, <strong>S</strong> staff card. Output <strong>L</strong>: open. Write all 16 rows.</p>' + answer('<p>L is 1 in <strong>11</strong> rows: all 8 with B = 1, and the rows C N S = 100, 101 and 111 with B = 0.</p>') + done('16 rows, and you know how many of them open the door.')),
 ('Make it small', '<p>Write L as an expression. Shrink it with algebra or a Karnaugh map.</p>' + answer('<p>L = B + C·(N′ + S)</p>') + done('An expression with each letter in it just once.')),
 ('Turn it into NAND gates', '<p>You have four 2-input NANDs. The button gives you <strong>B′</strong> (0 when pressed), because it connects to ground. Draw the circuit.</p>' + answer('<p>S′ = NAND(S, S)</p><p>x = NAND(N, S′), which is N′ + S</p><p>y = NAND(C, x)</p><p>L = NAND(B′, y), which is B + C·x</p>', 'Stuck? One way to do it') + done('Four gates, and every output goes somewhere.')),
 ('Try it in CircuitVerse', f'<p>Open {CV}. From the panel on the left, drag in four <strong>NAND</strong> gates, four <strong>Inputs</strong> and one <strong>Output</strong>. Drag between dots to join them. Click an input to switch it.</p>' + done('Ordinary card at night: 0. Staff card at night: 1. Set B′ to 0: 1, whatever the others are.')),
 ('Place the parts in Tinkercad', tc_new() + '<p>Search for <strong>74HC00</strong> in the parts list. (It\'s the quad NAND gate. Choose <strong>All</strong> instead of Basic if you can\'t see it.)</p>' + place([('Arduino Uno R3', '', 'on the workplane'), ('Breadboard Small', '', 'beside it'), ('74HC00', '', 'across the gap in the middle, near the left end'), ('Resistor', '220 Ω', '<strong>b20</strong> and <strong>b24</strong>'), ('LED', 'green', '+ in <strong>c24</strong>, − in <strong>c25</strong>')]) + done('The chip sits across the gap, so no two of its legs share a row.')),
 ('Wire your design', LEGS + '<p>Power first: leg <strong>14</strong> to the Uno\'s 5V, and leg <strong>7</strong> to GND. Then wire <strong>your own</strong> drawing with these connections to the Uno:</p>' + table(['Signal', 'Uno pin'], [['C, card', '2'], ['N, night', '3'], ['S, staff', '4'], ['B′, button (0 = pressed)', '5'], ['L, your answer', '7, and also to b20'], ['LED −, a25', 'GND']]) + '<p>The gates are 1, 2 → 3, then 4, 5 → 6, then 9, 10 → 8, then 12, 13 → 11.</p>' + answer(LOCK_WIRES, 'Show me the wiring') + done('Legs 7 and 14 are connected, and none of the inputs is left empty.')),
 tc_code('deg-d1.ino', '16 lines, then “All 16 rows are right.” If a row says WRONG, the row itself is the clue: which gate matters only there?'),
 ('Break it on purpose', '<p>Take out the wire from leg 3 to leg 5, and connect leg 5 to GND. Before you run it, say which rows will go wrong.</p>' + answer('<p>x is now always 1, so any card opens the door at any time. Only one row should notice: C = 1, N = 1, S = 0, B = 0.</p>') + done('Exactly one row is wrong. A quick try by hand would easily have missed it, and it\'s the row a burglar would find.')),
]),
why=[('The rule in plain words', 'if (c && !n) return true;', 'The tester doesn\'t use your expression. It uses the sentence you started from. If both came from the same algebra, they\'d share the same mistakes.'),
 ('All 16 cases', 'for (int row = 0; row < 16; row++)', 'Count from 0 to 15 in binary and you go through every pattern of four bits exactly once.')],
predict='how many of the 16 rows open the door? (11.)',
parts=[UNO, BOARD, ('🔳 74HC00 quad NAND chip', '14 legs, with a notch or a dot at the leg 1 end.', 'Your whole design.', '1', '30–60p'), CAP, ('💡 LED', 'Long leg +, short leg −.', 'Shows when the lock would open.', '1', '10p'), R220],
real=[
 ('Wire it', '<p>Unplug the USB. Press the chip in across the gap, notch to the left. Copy the wiring that passed the test in Tinkercad, and put the 100 nF capacitor between legs 14 and 7.</p>' + done('5V is on leg 14 and GND is on leg 7. Check those two twice.')),
 upload_first('deg-d1.ino', 9600, '“All 16 rows are right.” Type the number of rows that open into the lab step of the unit.'),
 ('Use it for real', '<p>Take out the wires from Uno pins 2 to 5. Connect a switch and a 10 kΩ resistor to 5V for each input, as you did for pull-ups, and work the lock with your own hands.</p>' + done('You can open it in three different ways, and an ordinary card at night doesn\'t.')),
],
safety=['Chips get hot if 5V and GND are swapped. If one is warm to the touch, unplug it at once.', 'This is a lesson and not a lock. A real door must always open from the inside, even with no power.'],
more=['Drive a 5 V relay module or a small servo from L.', 'Add an alarm output: “staff only” card tried at night.'],
challenges=['Add a fifth input, “lockdown”, that blocks every card but not the button. How many more gates do you need?', 'Build it from a single 8-to-1 multiplexer in CircuitVerse.']))

# ---------------------------------------------------------------- unit 3
BUILDS.append(dict(
id='deg-d6', title='Where does 0 become 1?', meta='🎓 Year 1 · Digital, unit 3',
lede='Slide a gate\'s input slowly from 0 to 5 V and watch its output fall off a cliff. Then read your chip\'s noise margins off your own graph.',
does=['Makes a slowly rising voltage from a PWM pin.', 'Records an inverter\'s input and output 86 times.', 'Finds the exact switching point.'],
howto_note=lesson(3) + ' Time: an hour. Cost: about £1 if you have an Uno.',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>Sketch a graph with the input (0 to 5 V) across and the output up. Mark where the datasheet promises a 1 and where it promises a 0: V<sub>IH</sub> = 0.7 × 5 V and V<sub>IL</sub> = 0.3 × 5 V.</p>' + answer('<p>Below 1.5 V in, the output is near 5 V. Above 3.5 V in, it\'s near 0. In between there\'s a steep drop, and the datasheet doesn\'t say where.</p>') + done('You have a sketch with 1.5 V and 3.5 V marked.')),
 ('Place the parts in Tinkercad', tc_new() + '<p>Search for <strong>74HC04</strong> (the hex inverter).</p>' + place([('Arduino Uno R3', '', 'on the workplane'), ('Breadboard Small', '', 'beside it'), ('74HC04', '', 'across the gap in the middle, near the right end'), ('Resistor', '10 kΩ', '<strong>b3</strong> and <strong>b8</strong>'), ('Polarized Capacitor', '10 µF', '+ in <strong>c8</strong>, − in <strong>c10</strong>')]) + done('Row 8 is where the smooth voltage will be.')),
 ('Wire it', LEGS + table(['From', 'To'], [['Uno pin 9', 'a3'], ['Row 8 (a8)', 'chip leg 1 (input)'], ['Row 8 (d8)', 'Uno A0'], ['a10 (capacitor −)', 'GND'], ['Chip leg 2 (output)', 'Uno A1'], ['Chip leg 14', 'Uno 5V'], ['Chip leg 7', 'Uno GND'], ['Chip legs 3, 5, 9, 11 and 13', 'GND']]) + why('Why ground the inputs you don\'t use?', 'A floating input drifts to the middle, where both of its transistors are partly on. That warms the chip and spoils your measurement.') + done('Five spare inputs are on GND, and their outputs (4, 6, 8, 10 and 12) have nothing on them.')),
 tc_code('deg-d6.ino', '86 lines of “in, out”, then a summary with the output high, the output low and the switching point. One sweep takes about 30 seconds, and longer in the simulator.'),
 ('Draw the real graph', '<p>Copy the lines into a spreadsheet and make a scatter chart of out against in. Put it beside your sketch.</p>' + done('A flat top, a steep drop near the middle, and a flat bottom. The simulator\'s chip may switch more sharply than a real one, because it\'s a simple model.')),
 ('Work out your noise margins', '<p>High margin = output high − 3.5 V. Low margin = 1.5 V − output low.</p>' + answer('<p>With outputs of about 5.0 V and 0.0 V, both are about <strong>1.5 V</strong>.</p>') + done('Two margins, and you can say what they protect you from.')),
]),
why=[('A smooth voltage from an on-off pin', 'analogWrite(PWM_PIN, duty);', 'The pin is only ever 0 or 5 V. The 10 kΩ resistor and 10 µF capacitor average it out. Without them, the gate would just see 0s and 1s.'),
 ('Waiting', 'delay(300);', 'The filter\'s time constant is 10 kΩ × 10 µF = 100 ms. After three of them it has covered 95% of the small step.'),
 ('Between two readings', 'lastIn + (lastOut - SUPPLY / 2) / (lastOut - out) * (in - lastIn)', 'The crossing falls between two samples. This draws a straight line between them and finds where it passes halfway.')],
predict='at what input does the output cross halfway? (Around 2.5 V. For a 74HC chip it\'s near half the supply.)',
parts=[UNO, BOARD, METER, ('🔳 74HC04 hex inverter chip', '14 legs. A 74HC14 (Schmitt trigger) as well makes a good comparison.', 'The gate you\'re measuring.', '1', '30–60p'), CAP, ('〰️ 10 kΩ resistor', 'Brown, black, orange.', 'Half of the smoothing filter.', '1', '5p'), ('🥫 10 µF electrolytic capacitor, 10 V or more', 'The stripe marks −.', 'The other half of the filter.', '1', '10p')],
real=[
 ('Wire it', '<p>Unplug the USB. Use the same wiring. The capacitor\'s stripe goes to GND, and the 100 nF capacitor goes between legs 14 and 7. Measure your Uno\'s 5V pin and put the value in the code as <code>SUPPLY</code>.</p>' + done('5V is on leg 14, GND is on leg 7, and the five spare inputs are on GND.')),
 upload_first('deg-d6.ino', 9600, 'A sweep and a summary line. Type the switching point into the lab step of the unit.'),
 ('Swap in another chip', '<p>Unplug the USB and try a second 74HC04, or a 74HC14 (same legs).</p>' + done('Two chips of the same type can differ by a few tenths of a volt. A 74HC14 switches later on the way up, at about 2.9 V, because it wants to be sure.')),
],
safety=['Never put more than 5.5 V on a chip that\'s running from 5 V.', 'The electrolytic capacitor\'s stripe goes to GND.'],
more=['Sweep downwards as well and plot both. With a 74HC14 you get two curves: that gap is the hysteresis.', 'Put all six inverters in a ring of five plus one as a buffer, and work out the gate delay from its frequency.'],
challenges=['Run the chip from the Uno\'s 3.3V pin with the input limited to 3.3 V. Predict the new switching point first.', 'Measure the chip\'s supply current with the input at 0 V, 2.5 V and 5 V, and explain the middle one.']))

# ---------------------------------------------------------------- unit 4
ADD_WIRES = table(['Signal', 'From', 'To'], [
 ['Supply', '5V', '74HC283 leg 16, both 74HC86 leg 14, 74HC08 leg 14'], ['Ground', 'GND', '74HC283 leg 8, both 74HC86 leg 7, 74HC08 leg 7'],
 ['A0 to A3', 'Uno 2, 3, 4, 5', '74HC283 legs 5, 3, 14, 12'],
 ['B0 to B3', 'Uno 6, 7, 8, 9', 'first 74HC86 legs 1, 4, 9, 12'],
 ['SUB', 'Uno 10', 'first 74HC86 legs 2, 5, 10, 13, and 74HC283 leg 7'],
 ['B, flipped or not', 'first 74HC86 legs 3, 6, 8, 11', '74HC283 legs 6, 2, 15, 11'],
 ['Sum S0 to S3', '74HC283 legs 4, 1, 13, 10', 'Uno A0, A1, A2, A3'],
 ['A3 ⊕ S3', '74HC283 legs 12 and 10', 'second 74HC86 legs 1 and 2, out on leg 3'],
 ['b3 ⊕ S3', '74HC283 legs 11 and 10', 'second 74HC86 legs 4 and 5, out on leg 6'],
 ['Overflow', 'second 74HC86 legs 3 and 6', '74HC08 legs 1 and 2, out on leg 3 to Uno A4, and through 220 Ω to an LED'],
 ['Unused inputs', 'second 74HC86 legs 9, 10, 12, 13; 74HC08 legs 4, 5, 9, 10, 12, 13', 'GND']])
BUILDS.append(dict(
id='deg-d2', title='Adder, subtractor and overflow light', meta='🎓 Year 1 · Digital, unit 4',
lede='Design a circuit that adds and subtracts 4-bit signed numbers and lights a lamp when the answer doesn\'t fit. Then let an Arduino check all 512 sums.',
does=['Adds or subtracts two 4-bit numbers.', 'Turns on a light when the signed answer won\'t fit in 4 bits.', 'Gets checked with every possible sum, in under two seconds.'],
howto_note=lesson(4) + ' Time: two hours online, two hours with parts. Cost: about £3 for the chips.',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>In 4-bit signed numbers (−8 to 7), work out the four sum bits and say whether each one overflows: <strong>5 + 2</strong>, <strong>5 + 4</strong>, <strong>3 − 5</strong> and <strong>−6 − 4</strong>.</p>' + answer(table(['Sum', 'Bits', 'Overflow?'], [['5 + 2 = 7', '0111', 'No'], ['5 + 4 = 9', '1001 (reads −7)', 'Yes'], ['3 − 5 = −2', '1110', 'No'], ['−6 − 4 = −10', '0110 (reads 6)', 'Yes']]), 'Check your answers') + done('Four answers and two overflows.')),
 ('Build one column', f'<p>Open {CV}. Build a <strong>full adder</strong> from two XOR, two AND and one OR gate, with inputs A, B and Cin. Choose <strong>Circuit → New Circuit</strong> first and call it <code>FullAdder</code>, so that you can use it again.</p>' + done('Try all 8 input patterns. 1 + 1 + 1 gives sum 1 and carry 1.')),
 ('Chain four and add the trick', '<p>In a new circuit, choose <strong>Circuit → Insert SubCircuit</strong> and put in four of your FullAdders. Join each carry out to the next carry in. Now add <strong>one</strong> input called SUB that turns it into a subtractor.</p>' + answer('<p>Put an XOR gate on every B input, with SUB on its other leg. Connect SUB to the first carry in as well.</p>', 'Stuck? A hint') + done('5 + 2 gives 0111. With SUB = 1, 5 − 2 gives 0011 and 3 − 5 gives 1110.')),
 ('Design the overflow light', '<p>In words: “A and the B that goes into the adder have the same sign, and the answer\'s sign is different.” Make it from two XORs and an AND.</p>' + answer('<p>V = (A₃ ⊕ S₃) · (b₃ ⊕ S₃), where b₃ comes <strong>after</strong> the XOR gate on B.</p>', 'Stuck? One way to do it') + done('Your four sums from the first step light it twice.')),
 ('Test the logic in code', '<p>Open a new Arduino Uno project in <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi</a>, paste this and press ▶. With <code>SIMULATE 1</code> it needs no parts: the function <code>gates()</code> is your circuit, one gate at a time.</p>' + codebox('⌨️ deg-d2.ino (the full program)', src('deg-d2.ino')) + done('It says “512 sums tested, 128 should overflow, 0 wrong”.')),
 ('Find a bug with it', '<p>In <code>gates()</code>, a common mistake is to use B from <strong>before</strong> the XOR gate. In the line that sets <code>a3</code>, <code>y3</code> and <code>s3</code>, delete <code>^ sub</code> and run it. Say first: will additions or subtractions fail?</p>' + answer('<p>Only subtractions. With SUB = 0 the XOR gate changes nothing, so additions can\'t tell the difference.</p>') + done('Every line it prints is a subtraction. Put it back.')),
]),
why=[('Signed value of four bits', 'return n & 8 ? n - 16 : n;', 'The top bit is worth −8 and not +8, so take off 16 whenever it\'s set.'),
 ('The independent check', 'int truth = sub ? toSigned(a) - toSigned(b) : toSigned(a) + toSigned(b);', 'The Uno works the sum out with 16-bit numbers, which have plenty of room. The circuit gets compared with that.'),
 ('Flip when subtracting', 'bitRead(b, i) ^ sub', '^ is XOR. With sub at 1 it flips the bit, and with sub at 0 it leaves it alone.')],
predict='how many of the 512 sums overflow? (128: exactly a quarter.)',
parts=[UNO, BOARD, ('🔳 74HC283 4-bit adder', '16 legs.', 'The four full adders.', '1', '60p–£1'), ('🔳 74HC86 quad XOR', '14 legs.', 'One flips B. The other compares signs.', '2', '£1'), ('🔳 74HC08 quad AND', '14 legs.', 'One gate of it makes the overflow signal.', '1', '40p'), CAP, ('💡 LED', 'Long leg +, short leg −.', 'The overflow light.', '1', '10p'), R220],
real=[
 ('Wire it from your own drawing', '<p>Unplug the USB. The Uno\'s pins are: A on 2 to 5, B on 6 to 9 (lowest bit first), SUB on 10, the sum on A0 to A3 and overflow on A4.</p>' + table(['Chip', 'Legs'], [['74HC283', 'A: 5, 3, 14, 12. B: 6, 2, 15, 11. Sum: 4, 1, 13, 10. Carry in 7, carry out 9. GND 8, 5V 16.'], ['74HC86 and 74HC08', 'Gates 1, 2 → 3; 4, 5 → 6; 9, 10 → 8; 12, 13 → 11. GND 7, 5V 14.']]) + answer(ADD_WIRES, 'Show me the wiring') + done('Every chip has 5V, GND and its own 100 nF capacitor, and no input is left empty.')),
 ('Test your chips', '<p>In the program, change the line near the top to <code>#define SIMULATE 0</code> and upload it.</p>' + upload_html('uno', [], 115200) + done('“512 sums tested, 128 should overflow, 0 wrong”. If some are wrong, look for what they share: always when bit 2 is set, for example, or only when subtracting.') + why('What if everything is wrong?', 'Check 5V and GND on each chip with a meter first. Then check that B0 and B3 aren\'t swapped.')),
],
safety=['Switch off before you move a wire. An output joined to another output can overheat both chips.'],
more=['Chain a second 74HC283 to make it 8 bits.', 'Show the answer on a 7-segment display with a minus sign.'],
challenges=['Add a “zero” output that\'s 1 when all four sum bits are 0. Unit 7 needs it.', 'Add an input that picks between add, subtract, AND and OR. You\'ve made an ALU.']))

# ---------------------------------------------------------------- unit 5
BUILDS.append(dict(
id='deg-d3', title='Pedestrian crossing', meta='🎓 Year 1 · Digital, unit 5',
lede='A real crossing with car lights, walk lights and a button, run by a table with five rows. Then the same machine again from flip-flops and gates.',
does=['Runs through five states in the UK order.', 'Remembers a button press until it\'s safe to stop the cars.', 'Shows the same design in software and in hardware.'],
howto_note=lesson(5) + ' Time: two hours. Cost: about £2 if you have an Uno.',
sim=dict(board='uno', libs=[], code='deg-d3.ino', baud=115200,
 pre=[('Draw the states', '<p>Draw a bubble for each state: <strong>cars go</strong>, <strong>cars stopping</strong>, <strong>walk</strong>, <strong>walk ending</strong> and <strong>cars ready</strong>. Write on each arrow what makes it happen, and in each bubble which lights are on.</p><p>The cars must have at least 5 s of green each time. Amber is 3 s, walk is 5 s, all red is 2 s and red with amber is 2 s.</p>' + answer(table(['State', 'Lights', 'Moves on when'], [['cars go', 'green, don\'t walk', '5 s have passed and the button has been pressed'], ['cars stopping', 'amber, don\'t walk', '3 s'], ['walk', 'red, walk', '5 s'], ['walk ending', 'red, don\'t walk', '2 s'], ['cars ready', 'red and amber, don\'t walk', '2 s']]), 'Check your table') + done('Five bubbles in a ring. Each has one arrow out.')),
  ('Predict the wait', '<p>How long from the press to “walk” if you press just after “cars go”? What if the cars have had green for a minute?</p>' + answer('<p>5 + 3 = <strong>8 s</strong>, and just <strong>3 s</strong>.</p>', 'Check your answers') + done('Two times to check.'))],
 parts=[('r1', 'wokwi-resistor', {'value': '220'}, '220 Ω, car red'), ('d1', 'wokwi-led', {'color': 'red'}, 'Car red'), ('r2', 'wokwi-resistor', {'value': '220'}, '220 Ω, car amber'), ('d2', 'wokwi-led', {'color': 'yellow'}, 'Car amber'), ('r3', 'wokwi-resistor', {'value': '220'}, '220 Ω, car green'), ('d3', 'wokwi-led', {'color': 'green'}, 'Car green'), ('r4', 'wokwi-resistor', {'value': '220'}, '220 Ω, don\'t walk'), ('d4', 'wokwi-led', {'color': 'red'}, 'Don\'t walk'), ('r5', 'wokwi-resistor', {'value': '220'}, '220 Ω, walk'), ('d5', 'wokwi-led', {'color': 'green'}, 'Walk'), ('btn', 'wokwi-pushbutton', {'color': 'blue', 'label': 'CROSS'}, 'Crossing button')],
 wires=[w for i in range(1, 6) for w in ([f'uno:{i + 1}', f'r{i}:1', 'green'], [f'r{i}:2', f'd{i}:A', 'green'], [f'd{i}:C', 'uno:GND.1', 'black'])] + [['btn:1.l', 'uno:7', 'blue'], ['btn:2.l', 'uno:GND.2', 'black']],
 see='You can see an Uno, five LEDs with resistors and a blue button.',
 tests=[('Cross the road', '<p>Press ▶ and click the button once, straight away.</p>' + done('“cars stopping” at 5.0 s, “walk” at 8.0 s, “walk ending” at 13.0 s, “cars ready” at 15.0 s and “cars go” at 17.0 s. Your first press set all of that going.')),
  ('Wait, then press', '<p>Let the cars have green for ten seconds or more, then press.</p>' + done('The amber light comes on at once, and “walk” follows 3 s later.')),
  ('Try to confuse it', '<p>Press while the walk light is on. Press ten times quickly. Hold the button down.</p>' + done('There\'s never a green for cars and walkers together. A press during “walk” is remembered, and the cars get their 5 s first.'))]),
why=[('The whole design is data', 'const Row table[] = {', 'Name, lights, time and next state. To change how the crossing works, you change the table. The code below it stays the same.'),
 ('One place to move', 'void enter(State s)', 'Every change of state goes through here, so the lights and the clock can never get out of step with the state.'),
 ('Remembering the press', 'waiting = true;', 'This is one flip-flop, written in C. It\'s set by the button and cleared when the walk light comes on.')],
predict='press just after “cars go”. How long until “walk”? (8 seconds.)',
parts=[UNO, BOARD, ('💡 LEDs: two red, one yellow, two green', 'Long leg +, short leg −.', 'Three for the cars and two for the walkers.', '5', '50p'), ('〰️ Five 220 Ω resistors', 'Red, red, brown.', 'One for each LED.', '5', '25p'), ('🔘 Push button', 'Joins its two sides while you press it.', 'The crossing button.', '1', '20p')],
real=[('Time it with a stopwatch', '<p>Press just after the cars\' green light comes on, and start your phone\'s stopwatch at the same moment.</p>' + done('About 8 s to “walk”. Type it into the lab step of the unit.')),
 ('Now without a processor', f'<p>In {CV}, build the same machine from three <strong>D flip-flops</strong>, a <strong>Clock</strong> and gates. Number the states 000, 001, 010, 011 and 100. One clock tick moves it on one state. In state 000 it waits for an input P (pressed).</p><p>Fill in a table of next states, then find the logic for D2, D1 and D0.</p>' + answer('<p>D2 = Q2′·Q1·Q0</p><p>D1 = Q2′·(Q1 ⊕ Q0)</p><p>D0 = Q2′·Q0′·(Q1 + P)</p><p>Car red = Q2 + Q1. Car amber = Q2 + Q1′·Q0. Car green = Q2′·Q1′·Q0′. Walk = Q2′·Q1·Q0′. Don\'t walk = Walk′.</p>', 'Stuck? One set of answers') + done('With P at 0 it stays in 000. With P at 1 it goes 000, 001, 010, 011, 100 and back to 000.') + why('What about 101, 110 and 111?', 'They should never happen, but noise can cause anything. With the logic in the box, the next tick takes all three back to 000. Work out which lights each one shows on the way: is it safe?'))],
safety=['Each LED needs its own resistor.', 'This is a model. Real crossings have separate hardware that forces everything to red if two greens ever meet.'],
more=['Add a buzzer that beeps during “walk” and speeds up near the end.', 'Add a night mode that flashes amber.'],
challenges=['Make the flip-flop version go to “walk ending” from any impossible state, in place of “cars go”. Why is that safer?', 'Give each state its real time in hardware with a counter and a comparator.']))

# ---------------------------------------------------------------- unit 6
BUILDS.append(dict(
id='deg-d7', title='Reaction timer', meta='🎓 Year 1 · Digital, unit 6',
lede='How fast are you, to the nearest 16 millionths of a second? Build a timer from counters and registers, then find the same blocks inside an Arduino.',
does=['Waits a random time, then turns on a light.', 'Times your press with a hardware counter that stops itself.', 'Catches anyone who presses early.'],
howto_note=lesson(6) + ' Time: two hours. Cost: 20p if you have an Uno.',
sim=dict(board='uno', libs=[], code='deg-d7.ino', baud=115200,
 pre=[('Draw the blocks', '<p>Before you build, draw it: a clock, a divider, a counter with <strong>reset</strong> and <strong>enable</strong>, a register to hold the result, and a controller with the states <strong>wait</strong>, <strong>count</strong> and <strong>show</strong>. Label every wire between them.</p>' + done('Your controller has two inputs (start and button) and at least three outputs (reset, enable and lamp).')),
  ('Build it in CircuitVerse', f'<p>In {CV}, build a decimal counter with two digits. Use a <strong>Clock</strong>, two <strong>Counters</strong> and two <strong>Hex Displays</strong>. The first counter must go back to 0 after 9 and move the second one on. Add a flip-flop that <strong>start</strong> sets and <strong>stop</strong> clears, and let it decide whether the counters run.</p>' + answer('<p>The Counter block has a maximum value input: give it 9. Its “zero” output is 1 when it\'s at 0, so the moment that rises is the tick for the second digit. For run and stop, AND the clock with the flip-flop\'s output. (A gated clock is fine in this small simulation. In a real chip you\'d use an enable, as the unit explains.)</p>', 'Stuck? A hint') + done('Start makes it count 00, 01 … 09, 10. Stop freezes the number.'))],
 parts=[('btn', 'wokwi-pushbutton', {'color': 'red', 'label': 'STOP'}, 'Reaction button')],
 wires=[['btn:1.l', 'uno:8', 'green'], ['btn:2.l', 'uno:GND.1', 'black']],
 see='You can see an Uno and a red button. The light is the small LED marked L, on the board itself.',
 tests=[('Play five rounds', '<p>Press ▶. Watch the LED marked <strong>L</strong> on the Uno. Click the button the moment it comes on. Do it five times.</p>' + done('Five times in milliseconds with two decimals, and your best. Work out the average.')),
  ('Cheat', '<p>Click before the light comes on. Then try holding the button down all the time.</p>' + done('It says “Too early!” and starts a new wait.')),
  ('Be slow', '<p>Wait for more than a second after the light comes on.</p>' + done('“Too slow: more than a second.” The 16-bit counter ran out after 65,536 ticks, which is 1.05 s.'))]),
why=[('Set up the blocks', 'TCCR1B = _BV(ICNC1) | _BV(CS12);', 'These bits connect the divider to the counter (÷ 256) and turn on a small noise filter at the button\'s pin. You\'re wiring blocks together, but with bits.'),
 ('Reset, then clear the flags', 'TIFR1 = _BV(ICF1) | _BV(TOV1);', 'A press from before the light might have left a flag behind. In this register, writing a 1 to a flag <strong>clears</strong> it.'),
 ('The time, frozen by hardware', 'unsigned int ticks = ICR1;', 'The chip copied the counter into ICR1 in the same tick that the pin changed. The program can come and read it whenever it likes.')],
predict='what\'s your average going to be? (Most people are between 200 and 300 ms. A simulator adds the delay of your screen and mouse.)',
parts=[UNO, BOARD, ('🔘 Push button', 'Joins its two sides while you press it.', 'It must go to pin 8, because only that pin can freeze this counter.', '1', '20p')],
real=[('Play it for real', '<p>Do five rounds with your best hand and five with the other. Then ask someone else to try.</p>' + done('Two averages. Type the first into the lab step of the unit.') + why('Were you faster than in the simulator?', 'Your screen adds a delay of its own before you even see the light. Here the LED is on within a millionth of a second or so.'))],
safety=['Nothing here is above 5 V.'],
more=['Show the result on a 4-digit display (TM1637).', 'Use a buzzer in place of the light. Most people react a little faster to sound.'],
challenges=['Make it two-player: who pressed first? Pin 8 is the only capture pin, so what will you do about the second player?', 'Change the divider to ÷ 64 and handle the counter running over, so you get 4 µs steps and still a full second.']))

# ---------------------------------------------------------------- unit 7
BUILDS.append(dict(
id='deg-d8', title='Your own processor', meta='🎓 Year 1 · Digital, unit 7',
lede='Build a working 8-bit processor in Logisim Evolution from about a dozen blocks, write its control table yourself, and watch it multiply 3 by 4.',
does=['Runs a program from memory, one instruction per clock tick.', 'Loads, stores, adds, subtracts, jumps and decides.', 'Matches a Python model tick by tick, so you can find any mistake.'],
howto_note=lesson(7) + ' Time: an evening or two. Cost: nothing. You need a computer for Logisim. The Python part works on a phone.',
partA='🐍 Part A: Know what it should do',
sim=dict(kind='steps', steps=[
 ('Fill in the control table', '<p>There are nine control signals, from bit 0 up: <strong>ALOAD, SRCALU, SRCIMM, SUB, WRITE, OUTLOAD, JMP, JZ, HLT</strong>. For each instruction, write a 1 under every signal it needs. Then turn each row into three hex digits.</p>' + answer(table(['Opcode', 'Name', 'Signals', 'Hex'], [['1', 'LDA', 'ALOAD', '001'], ['2', 'ADD', 'ALOAD, SRCALU', '003'], ['3', 'SUB', 'ALOAD, SRCALU, SUB', '00b'], ['4', 'STA', 'WRITE', '010'], ['5', 'LDI', 'ALOAD, SRCIMM', '005'], ['6', 'JMP', 'JMP', '040'], ['8', 'JZ', 'JZ', '080'], ['E', 'OUT', 'OUTLOAD', '020'], ['F', 'HLT', 'HLT', '100']]) + '<p>All the others are 000.</p>', 'Check your table') + done('Nine rows with something in them.')),
 ('Read the program', '<p>This machine can\'t multiply, so 3 × 4 is “start from 0 and add 3, four times”. Find the <code>PROGRAM</code> part of the code below and follow it with a pencil.</p>' + answer('<p>8 instructions set it up. Each full time round the loop is 8 more. The last time round leaves at JZ, after 7. Then LDA, OUT and HLT. That\'s 8 + 24 + 7 + 3 = <strong>42</strong>.</p>', 'How many ticks will it take?') + done('You know what\'s in memory places 12, 13, 14 and 15.')),
 py_run('deg-d8-cpu.py', done('It prints the program and the control table in hex, the first 12 ticks, and then “Output: [12] after 42 clock ticks”. Its control table matches yours. Keep this open: you\'ll compare your circuit with it.')),
]),
why=[('Assembler', 'words.append(OPS[parts[0]] << 8 | value & 255)', 'The opcode goes in the top 4 bits and the operand in the lower 8. That one line is most of an assembler. The rest works out where the labels are.'),
 ('Everything at once', 'next_pc = pc if c & HLT else operand if jump else (pc + 1) & 255', 'Hardware works out every new value first and stores them all on the clock edge. The code copies that: it finds the new values, then changes things at the end.'),
 ('Subtracting', 'b = ram[operand] ^ (255 if c & SUB else 0)', 'The XOR gates and carry in from Unit 4, now 8 bits wide.')],
predict='how many clock ticks does 3 × 4 take, up to and including HLT? (42.)',
partB='🖥️ Part B: Build it in Logisim Evolution',
parts=[('💻 A computer with Logisim Evolution', 'Free, for Windows, Mac and Linux.', 'This is where the processor lives.', '1', '£0')],
real=[
 ('Install Logisim Evolution', f'<p>Download the installer for your computer from {LOGISIM} (version 4.0 or later) and open it.</p>' + done('You see an empty grid with a list of parts on the left.')),
 ('Learn one trick: tunnels', '<p>In the <strong>Wiring</strong> folder there\'s a part called <strong>Tunnel</strong>. Two tunnels with the same label are joined, as if by a wire. Use them for signals that go everywhere, such as CLK, A and OPERAND. Set each tunnel\'s <strong>Data Bits</strong> to match its signal.</p>' + done('A clock and an output pin, joined only by two tunnels called CLK, follow each other when you press <strong>Ctrl+T</strong> (one half tick).')),
 ('Program counter', '<p>Place a <strong>Register</strong> (Memory folder, 8 bits), an <strong>Adder</strong> (Arithmetic, 8 bits) with a <strong>Constant</strong> of 1, and a <strong>Multiplexer</strong> (Plexers, 8 bits). The multiplexer picks PC + 1 or OPERAND, and a signal called TAKE decides. Its output goes to the register\'s D input. The register\'s enable is NOT HLT.</p><p>For now, connect constants: TAKE = 0 and HLT = 0.</p>' + done('Each full tick adds 1 to the PC.')),
 ('Program memory', '<p>Place a <strong>ROM</strong>: address 8 bits, data 12 bits. The PC goes to its address. Click it, choose <strong>Contents</strong>, and type these words from address 0:</p><p><code>503 40e 504 40f 501 40d 500 40c 10c 20e 40c 10f 30d 40f 810 608 10c e00 f00</code></p><p>Then use a <strong>Splitter</strong> (Wiring) to cut the 12 bits into OPERAND (bits 0 to 7) and OPCODE (bits 8 to 11).</p>' + done('Tick through it. The words come out in order, and 503 splits into opcode 5 and operand 03.')),
 ('Control table', '<p>Place a second <strong>ROM</strong>: address 4 bits, data 9 bits. OPCODE goes to its address. Type in <strong>your</strong> table, from opcode 0 to F. Split the 9 bits into nine tunnels with the signal names. Take out the constant on HLT.</p>' + done('At address 0 (LDI), ALOAD and SRCIMM are 1 and the rest are 0.')),
 ('Data memory', '<p>Place a <strong>RAM</strong>: address 8 bits, data 8 bits. Set <strong>Asynchronous read</strong> to <strong>Yes</strong>. Without it the value arrives one tick late. OPERAND goes to the address, and A goes to the data input. The write-enable input gets WRITE. The output-enable input gets a constant 1. The clock gets CLK.</p>' + done('Hover over each leg on the left to see its name. None of them is left empty.')),
 ('The part that does sums', '<p>Place an <strong>Adder</strong> (8 bits) with A on one side. On the other side goes MEMORY, through an <strong>XOR gate</strong> that\'s 8 bits wide. The gate\'s other input is SUB, copied 8 times by a <strong>Bit Extender</strong> (1 bit in, 8 bits out, type <strong>Sign</strong>). SUB also goes to the adder\'s carry in.</p>' + done('With SUB at 1, 5 and 3 give 2.')),
 ('Register A and its choices', '<p>Use two multiplexers in a row. The first picks MEMORY or the sum, by SRCALU. The second picks that or OPERAND, by SRCIMM. The result goes to a register called <strong>A</strong>, enabled by ALOAD. Add a last register called <strong>OUT</strong>, fed by A and enabled by OUTLOAD, with two <strong>Hex Digit Displays</strong>.</p>' + done('Tick once from the start and A becomes 03.')),
 ('Deciding', '<p>Make TAKE, and remove its constant: TAKE = JMP + JZ·(A is 0). For “A is 0”, use a <strong>Comparator</strong> (8 bits) with a constant 0.</p>' + done('The circuit has no constants left except the 1, the two 0s and the 1 on the RAM\'s output enable. No wire is red or orange: those colours mean an error or two different widths.') + why('Two 0s?', 'One is for the comparator. If you used a carry-in constant on the PC\'s adder, that\'s the other. An empty carry in works too.')),
 ('Run it', '<p>Press <strong>Ctrl+R</strong> to reset, then tick slowly and compare the PC, the word and A with the Python list. When the first 12 ticks match, let it run: <strong>Simulate → Auto-Tick Enabled</strong>.</p>' + done('The display shows <strong>0C</strong>, which is 12, and the PC stops at 12 hex, the HLT. Count the ticks and type them into the lab step of the unit.') + answer('<p>Find the <strong>first</strong> tick that differs. Everything after it is a result of that one. Then check only the signals that instruction uses.</p>', 'It doesn\'t match')
   + answer('<p>Try it yourself first: finding the mistake teaches you more than the finished circuit does. If you want to compare, <a href="https://quorrauk.github.io/electronics-roadmap/data/deg-d8-cpu.circ" download>download a finished processor</a> and open it in Logisim Evolution 4.0. It joins everything with tunnels.</p>', 'Show me a finished one')),
],
safety=['Save your file often, under a new name after each step that works.'],
more=['Write a program that counts down from 10 and shows every number.', 'Write one that makes the Fibonacci numbers until they no longer fit in 8 bits.'],
challenges=['Opcode 7 is free. Make it JC, “jump if the last sum carried”. What extra flip-flop do you need?', 'Add an instruction that shifts A one place to the left. How much faster can you multiply now?']))

# ---------------------------------------------------------------- unit 8
BUILDS.append(dict(
id='deg-d9', title='Poll a button in assembly', meta='🎓 Year 1 · Digital, unit 8',
lede='Three machine instructions wait for a button and light an LED. Then use the chip\'s own timer to count exactly how much time you saved.',
does=['Waits for a button in a loop that takes 187.5 ns.', 'Reads a pin in assembly and in ordinary Arduino code.', 'Counts the clock cycles each one takes.'],
howto_note=lesson(8) + ' Time: an hour. Cost: 20p if you have an Uno.',
sim=dict(board='uno', libs=[], code='deg-d9.ino', baud=115200,
 pre=[('Count the cycles', '<p>From the lesson: <code>clr</code>, <code>inc</code> and <code>sbis</code> (when it doesn\'t skip) take 1 cycle each. Storing a byte in memory with <code>sts</code> takes 2. How many cycles does it take to read a button that <strong>isn\'t</strong> pressed and store the answer? (sbis skips one short instruction then, and that makes it 2 cycles.)</p>' + answer('<p>clr 1 + sbis with a skip 2 + sts 2 = <strong>5</strong>. Pressed: clr 1 + sbis 1 + inc 1 + sts 2 = 5 as well.</p>') + done('A number to check, and a guess for digitalRead().'))],
 parts=[('btn', 'wokwi-pushbutton', {'color': 'blue', 'label': 'PRESS'}, 'Button')],
 wires=[['btn:1.l', 'uno:2', 'blue'], ['btn:2.l', 'uno:GND.1', 'black']],
 see='You can see an Uno and a blue button.',
 tests=[('Read the two counts', '<p>Press ▶ and read the Serial Monitor.</p>' + done('The assembly read takes <strong>5 cycles</strong>. digitalRead() takes around 40. The exact number depends on the version of the compiler.')),
  ('Press the button', '<p>Click it, and watch the LED marked <strong>L</strong> on the board.</p>' + done('The light is on while you hold it, and “Pressed. Light on.” appears once for each press.')),
  ('Swap it round', '<p>Change <code>sbic</code> to <code>sbis</code> in <code>waitAndLight()</code>. Say first what will happen.</p>' + answer('<p>It now waits for the pin to be <strong>high</strong>, and that\'s true when nobody is pressing. So it lights at once, again and again, and the message scrolls past.</p>') + done('It does what you said. Change it back.'))]),
why=[('Skip the next line', 'sbic %[pind], 2', '“Skip if bit in I/O register is clear.” There\'s no “if” in machine code, only skips and jumps.'),
 ('Jump back', 'rjmp 1b', '1b means “the label 1, looking backwards”. This one line is the whole waiting loop.'),
 ('Take off the cost of measuring', 'cycles(1) - empty', 'Reading the timer takes a few cycles itself. Measure nothing first, then subtract.'),
 ('A place for the answer', 'volatile byte sink;', 'Without volatile, the compiler might see that nobody uses the answer and leave out the whole read.')],
predict='how many cycles does the assembly read take, with its answer stored? (5.)',
parts=[UNO, BOARD, ('🔘 Push button', 'Joins its two sides while you press it.', 'From pin 2 to GND.', '1', '20p')],
real=[('Look at what the compiler wrote', '<p>Go to <a href="https://godbolt.org/" target="_blank" rel="noopener">Compiler Explorer</a>, choose <strong>C++</strong> and an <strong>AVR gcc</strong> compiler, and type <code>-Os -mmcu=atmega328p</code> in the options box. Paste this:</p>' + codebox('⌨️ A function that reads pin 2', '#include <avr/io.h>\nunsigned char pressed() { return !(PIND & (1 << 2)); }\n') + done('A few lines of assembly appear. Find <code>in</code> or <code>sbis</code>, and look up any others you don\'t know.') + why('So is assembly worth it?', 'Rarely. PIND in plain C gets you nearly the same speed and is far easier to read. But being able to read assembly tells you what your chip is really doing.'))],
safety=['Pin 2 is an input here. Don\'t set it as an output while the button can connect it to GND.'],
more=['Do the same with an interrupt: attachInterrupt() on pin 2. Measure how long it takes to answer.', 'Flash an LED as fast as sbi, cbi and rjmp allow. What frequency do you get?'],
challenges=['Write a delay of exactly 1 µs (16 cycles) in assembly and prove it with the timer.', 'Debounce the button without using delay() or any library.']))
