# Labs for the degree syllabus, Year 2: Circuits and Systems (app/js/degree-systems.js).
# Checked: Python run, netlists in ngspice, Verilog in Icarus Verilog, sketches on a simulated ATmega328P (simavr)
# with the circuits modelled in code. Not checked: Tinkercad, LTspice, EDA Playground and real parts.
from b.common import *
from b.g7_degree import done, why, UNO, BOARD, METER, upload_first, lt_run, ADD_TRACE, CURSOR
from b.g7_degree_maths import py_run, tc_code

BUILDS = []

def lesson(n): return f'Lab for <a href="degree.html#cas{n}">Circuits and Systems, unit {n}</a>.'
def answer(body, title='Check your answer'): return f'<details class="sc-why"><summary>{title}</summary>{body}</details>'
def finished(name, label='Show me the finished version'): return answer('<p>Try for at least twenty minutes first.</p>' + codebox(f'📄 {name} (finished)', src(name)), label)
PC = ('💻 A browser, or Python 3', 'Nothing to install.', 'Where the program runs.', '1', '£0')
EDA = '<a href="https://www.edaplayground.com" target="_blank" rel="noopener">EDA Playground</a>'
EDA_HOW = ('<p>Open ' + EDA + ' and log in (free). The left pane is <strong>testbench.sv</strong>, the right one is <strong>design.sv</strong>. Empty both. On the left of the page, under <strong>Tools &amp; Simulators</strong>, choose <strong>Icarus Verilog</strong>. Tick <strong>Open EPWave after run</strong> if you want to see the waves.</p>')

BUILDS.append(dict(
id='deg-a5', title='A scale from a load cell', meta='🎓 Year 2 · Circuits and Systems, unit 1',
lede='One gram changes a voltage by a millionth of a volt. Find out which amplifier can see that, then weigh a pencil.',
does=['Compares amplifiers by the error that their resistors make.', 'Reads a 24-bit converter with no library.', 'Sets its own zero and scale.'],
howto_note=lesson(1) + ' Time: 40 minutes in Python, an hour with parts. Cost: about £6 if you have an Uno.',
partA='💻 Part A: Which amplifier?',
sim=dict(kind='steps', steps=[
 ('How small is it?', '<p>A 1 kg cell gives 1 mV for each volt of supply at full load. The supply is 5 V. What does 1 g give? How many of an Uno\'s 4.9 mV steps is that?</p>' + answer('<p>5 mV ÷ 1,000 = <strong>5 µV</strong>. That\'s a thousandth of a step.</p>') + done('You see why it needs an amplifier.')),
 py_run('deg-a5-bridge.py', done('Four lines. With 1% resistors one op-amp is off by about 6% of full load, and three op-amps by about 3%.')),
 ('What does that tell you?', '<p>A “tare” button takes away any steady error. So why does it matter?</p>' + answer('<p>The 2.5 V that both wires share isn\'t steady. It carries hum and moves with the supply. All of that leaks through at the same rate. And resistors drift when they get warm.</p>') + done('A reason to use a chip with resistors that were matched in the factory.')),
 ('Try it in Wokwi', '<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">a new Uno project</a>. Click <strong>+</strong>, search for <strong>HX711</strong> and add it. Join VCC to 5V, GND to GND, DT to 3 and SCK to 2. Paste the code and press ▶.</p>' + codebox('⌨️ deg-a5.ino (the full program)', src('deg-a5.ino')) + done('It prints about 0 g. Click the load cell while it runs and move its slider: the number follows. If the scale is off, send the true number of grams, and it sets itself.')),
]),
why=[('Wait until it\'s ready', 'while (digitalRead(3)) { }', 'The chip measures 10 times a second. It pulls DT low when a new number is there.'),
 ('A negative number with 24 bits', 'v & 0x800000 ? v - 0x1000000 : v', 'Two\'s complement again. The Uno\'s long has 32 bits, so the sign has to be put in by hand.'),
 ('Don\'t interrupt', 'noInterrupts();', 'If SCK stays high for more than 60 µs, the chip goes to sleep. An interrupt at the wrong moment could do that.')],
predict='how large is the error of one op-amp with 1% resistors? (About 6% of full load.)',
parts=[PC, UNO, BOARD, ('⚖️ Load cell, 1 kg, with an HX711 board', 'An aluminium bar with four wires. Often sold as a set. Solder the pins on.', 'The bar bends by a hair, and the chip sees it.', '1', '£5'), ('🪵 Two small boards and screws', 'The bar needs a gap above and below, so that it can bend.', 'The base and the plate.', '1', '£1')],
partB='🛠️ Part B: Weigh something',
real=[('Mount the bar', '<p>Screw one end to the base and the other end to the plate, with a washer between them at both ends. The arrow on the bar points down. Nothing else may touch it.</p>' + done('Press gently on the free end: it springs back.')),
 ('Wire it', table(['From', 'To'], [['Cell red', 'HX711 E+'], ['Cell black', 'HX711 E−'], ['Cell white, green', 'HX711 A−, A+'], ['HX711 VCC, GND', 'Uno 5V, GND'], ['HX711 DT, SCK', 'Uno 3, 2']]) + why('Other colours?', 'Measure between pairs of wires. The two pairs with the highest resistance (about 1 kΩ) are E+ and E−, and A+ and A−.') + done('Four wires to the cell and four to the Uno.')),
 upload_first('deg-a5.ino', 115200, 'A line about once a second, with a noise of well under a gram.'),
 ('Set the scale', '<p>Send <strong>t</strong> with nothing on it. Put on something that you know: ten £1 coins weigh 87.5 g. Send <strong>87.5</strong>.</p>' + done('It shows 87.5 g. Take the coins off, and it goes back to 0. If the weight comes out negative, swap A+ and A−.')),
 ('How good is it?', '<p>Weigh one coin at a time, ten times. Work out the mean and the spread, as in <a href="build-deg-n2.html">the error bar lab</a>.</p>' + done('A result with an error bar. A £1 coin is 8.75 g.'))],
safety=['Don\'t load the cell above its limit. It bends for good, and its zero moves.'],
more=['Weigh a plant pot and see when it needs water.', 'A cat bed that logs when the cat comes and goes.'],
challenges=['Leave it for a night with a weight on it and log it. How much does it creep, and does that follow the temperature?', 'The HX711 can also run at 80 readings a second (pin RATE). What does that do to the noise? Predict it first.']))

BUILDS.append(dict(
id='deg-a6', title='How many bits do you really have?', meta='🎓 Year 2 · Circuits and Systems, unit 2',
lede='An Uno\'s converter has 10 bits on paper. Count what\'s left in real life, then get some back for free.',
does=['Shows that each bit is worth 6 dB.', 'Shows when averaging helps, and when it doesn\'t.', 'Draws your own converter\'s noise.'],
howto_note=lesson(2) + ' Time: 30 minutes in Python, 30 with parts. Cost: about 50p if you have an Uno.',
partA='🐍 Part A: A perfect converter',
sim=dict(kind='steps', steps=[
 ('Predict', '<p>What\'s the best signal-to-noise ratio with 10 bits?</p>' + answer('<p>6.02 × 10 + 1.76 = <strong>62 dB</strong>.</p>') + done('A number in dB.')),
 py_run('deg-a6-bits.py', done('The two columns agree to a tenth of a dB. In the second table, the error is 0.285 with no noise, and only 0.037 with noise of half a step.')),
 ('Explain the second table', '<p>Why is a bit of noise better than none? And why does it get worse again with more?</p>' + answer('<p>With no noise, all 256 readings round to the same step. With half a step of noise, they\'re spread over two or three steps in just the right proportions, and the average lands in between. More noise only adds noise: 1 ÷ √256 = 1/16 of it is left.</p>') + done('You can explain the lowest point.')),
]),
why=[('How bad compared with a perfect one?', 'max(spread, 0.289) * sqrt(12)', 'A perfect converter\'s rounding noise is 1/√12 = 0.289 steps. Twice as much is one bit less.'),
 ('Take away the first', 'analogRead(A0) - first', 'A sum of large numbers would lose the small differences, because a float has only 7 digits.')],
predict='how many useful bits are left if readings spread by 0.58 steps? (9, because that\'s twice 0.29.)',
parts=[PC, UNO, BOARD, ('🎚️ 10 kΩ potentiometer', 'Three legs.', 'A steady voltage that you can set.', '1', '50p'), ('🔹 100 nF ceramic capacitor', 'Marked 104.', 'Keeps the input quiet.', '1', '5p')],
partB='🛠️ Part B: Your own converter',
real=[('Wire it', '<p>Unplug the USB.</p>' + table(['From', 'To'], [['Potentiometer, outer legs', '5V and GND'], ['Middle leg', 'Uno A0'], ['100 nF', 'from A0 to GND, right at the pin']]) + done('Set the knob near the middle.')),
 upload_first('deg-a6.ino', 115200, 'A small bar chart of the readings, then two lines about noise.'),
 ('Read your chart', '<p>How many different values do you see?</p>' + done('Usually two to four next to each other. “Useful bits” is between 9 and 10.')),
 ('Spoil it', '<p>Take the capacitor out. Then use a 30 cm wire to A0. Then run a phone charger next to it.</p>' + done('The chart gets wider. You can say which one hurt most.')),
 ('Get bits back', '<p>Turn the knob by the smallest amount that you can. Do you see it in the single readings? And in the average of 256?</p>' + done('The average shows changes well below one step. That\'s oversampling at work.'))],
safety=['Turn the knob gently at its ends. There\'s no danger here.'],
more=['Read the Uno\'s own 1.1 V reference against 5V, and work out your real USB voltage.', 'Log a slow temperature with 4 extra bits.'],
challenges=['Averages of 4, 16, 64 and 256: plot the noise on log paper. Where does it stop falling, and why?', 'Your converter\'s error isn\'t only noise. Compare it with a meter at ten voltages and draw the difference.']))

BUILDS.append(dict(
id='deg-a7', title='A converter from plain resistors', meta='🎓 Year 2 · Circuits and Systems, unit 3',
lede='Build a digital-to-analogue converter on a breadboard. Then use it to make an analogue-to-digital one, the way real chips do.',
does=['Turns the codes 0 to 15 into 16 even steps.', 'Measures how far each step is off.', 'Converts back in four guesses, and shows each one.'],
howto_note=lesson(3) + ' Time: 30 minutes in LTspice, an hour with parts. Cost: about £1 if you have an Uno.',
partA='💻 Part A: The staircase in LTspice',
sim=dict(kind='steps', steps=[
 ('Predict three steps', '<p>Vref is 5 V and there are 4 bits. What comes out for the codes 1, 8 and 15?</p>' + answer('<p><strong>0.3125 V, 2.5 V and 4.6875 V</strong>. It never quite reaches 5 V.</p>') + done('Three voltages.')),
 ('Run the netlist', lt_run('deg-a7-ladder.cir', 'deg-a7.cir', ADD_TRACE + '<p>Choose <strong>V(out)</strong>.</p>' + CURSOR + done('A staircase with 16 even steps, from 0 to 4.69 V.'))),
 ('Spoil the highest bit', '<p>Change R7 from 20k to 24k (20% too much). Run it again and look between code 7 and 8.</p>' + done('The step from 7 to 8 is much smaller than the others. With more bits, the staircase would even go down there.')),
]),
why=[('Would this bit be too much?', 'byte guess = code | 1 << b;', 'Highest bit first. Each comparison halves what\'s left, so 4 bits need 4 looks and not 15.'),
 ('A comparator you already own', 'ACSR & (1 << ACO)', 'The Uno\'s chip has one inside, between pins 6 and 7. It only says which of the two is higher.')],
predict='what does code 10 give on 5 V? (3.125 V.)',
parts=[UNO, BOARD, METER, ('〰️ Fourteen 10 kΩ resistors, 1%', 'Brown, black, black, red, brown. Two in a row make 20 kΩ. Or use three of 10 kΩ and five of 20 kΩ.', 'The ladder: 3 single ones and 5 pairs, which makes 13. One is a spare.', '14', '30p'), ('🎚️ 10 kΩ potentiometer', 'Three legs.', 'Gives the unknown voltage.', '1', '50p')],
partB='🛠️ Part B: Out, and back in',
real=[('Build the ladder', '<p>Unplug the USB. Make four nodes in a row: n0, n1, n2 and out.</p>' + table(['From', 'To', 'Value'], [['GND', 'n0', '20 kΩ'], ['Uno 8 (bit 0)', 'n0', '20 kΩ'], ['n0', 'n1', '10 kΩ'], ['Uno 9 (bit 1)', 'n1', '20 kΩ'], ['n1', 'n2', '10 kΩ'], ['Uno 10 (bit 2)', 'n2', '20 kΩ'], ['n2', 'out', '10 kΩ'], ['Uno 11 (bit 3)', 'out', '20 kΩ']]) + done('Eight branches: three with 10 kΩ and five with 20 kΩ.')),
 ('Add the unknown voltage', table(['From', 'To'], [['Ladder “out”', 'Uno 7 and Uno A1'], ['Potentiometer, outer legs', '5V and GND'], ['Potentiometer, middle', 'Uno 6 and Uno A0']]) + done('Two wires from “out” and two from the knob.')),
 upload_first('deg-a7.ino', 115200, 'First a table with 16 rows. Then, once a second, four guesses and a result that agrees with the Uno\'s own converter.'),
 ('Judge your ladder', '<p>Look at the column “off by”. Which code is worst?</p>' + done('With 1% resistors every row is well below 0.1 steps. If one bit is wired wrongly, all the codes that use it are off by the same amount.')),
 ('Follow a conversion', '<p>Set the knob to about 3.3 V and read the guesses aloud.</p>' + done('8: keep. 12: too big. 10: keep. 11: too big. Result 10: between 3.13 and 3.44 V.'))],
safety=['Check that no two Uno pins are joined directly. A high pin and a low pin together can damage the chip.'],
more=['Play a sine from a table through the ladder and an amplified speaker.', 'Add two more bits. Which resistor is now the most critical?'],
challenges=['Write a converter that follows the input (one step up or down each time). When is it better than SAR, and when is it worse?', 'How many bits could you get with 1% resistors before a code goes missing? Try it in Python with random resistors.']))

BUILDS.append(dict(
id='deg-a4', title='A filter to a specification', meta='🎓 Year 2 · Circuits and Systems, unit 4',
lede='Flat to 700 Hz, gone by 10 kHz. Design a Sallen-Key filter, then let an Uno play tones through it and draw its curve.',
does=['Compares an active filter with two plain RC stages.', 'Plays sines from 50 Hz to 4 kHz.', 'Prints a Bode plot of your own circuit.'],
howto_note=lesson(4) + ' Time: 45 minutes on paper and in LTspice, an hour with parts. Cost: about £1.50 if you have an Uno.',
partA='💻 Part A: Design and simulate',
sim=dict(kind='steps', steps=[
 ('The specification', '<ul><li>At 700 Hz: no more than 1 dB of loss</li><li>At 10 kHz: at least 38 dB of loss</li><li>One op-amp</li></ul><p>Which order do you need? Which f<sub>0</sub> and which Q?</p>' + answer('<p>Two decades aren\'t there, only one from 1 kHz to 10 kHz. 40 dB in one decade is <strong>second order</strong>. f<sub>0</sub> = <strong>1 kHz</strong> and Q = <strong>0.707</strong> (Butterworth): 0.93 dB of loss at 700 Hz and 40 dB at 10 kHz.</p>') + done('An order, a frequency and a Q.')),
 ('Choose the parts', '<p>Take equal resistors. C₂ goes to ground, C₁ to the output. Find values that you can buy.</p>' + answer('<p>C₁ = 2C₂ gives Q = 0.707. C₁ = 22 nF, C₂ = 11 nF (10 nF and 1 nF side by side), R = 10 kΩ: f<sub>0</sub> = 1,023 Hz.</p>', 'One good answer') + done('Four values.')),
 ('Run the netlist', lt_run('deg-a4-filter.cir', 'deg-a4.cir', ADD_TRACE + '<p>Choose <strong>V(sk)</strong> and <strong>V(rc)</strong>.</p>' + CURSOR + done('At 700 Hz: −0.9 dB for the Sallen-Key, −3.5 dB for two RC stages. At 10 kHz both are near −40 dB.'))),
 ('Play with Q', '<p>Change C1 to 88n and C2 to 2.75n: the same f<sub>0</sub>, but Q = 2.8.</p>' + done('A hump of about 9 dB near 1 kHz. This would be a good start for an equaliser, but not for your specification.')),
]),
why=[('A sine from a table', 'OCR1A = wave[place >> 8];', '62,500 times a second the pulse width takes the next value. Your own filter smooths the pulses away.'),
 ('One line sets the pitch', 'step = hertz * 65536.0 / 62500;', 'place runs through 65,536 once for each period. The bigger the step, the higher the tone. This is called direct digital synthesis.'),
 ('Uneven times on purpose', 'delayMicroseconds(random(200));', 'Regular sampling could keep hitting the same point of a sine. With random gaps, the spread gives the true RMS.')],
predict='how much is left of 10 kHz, as a fraction? (A hundredth, or −40 dB.)',
parts=[UNO, BOARD, METER, ('🔺 LM358 op-amp', '8 legs, with a notch or dot at leg 1.', 'The buffer.', '1', '30p'), ('〰️ Two 10 kΩ resistors', 'Brown, black, orange.', 'R1 and R2.', '2', '10p'), ('🔹 Film or ceramic capacitors: 22 nF, 10 nF, 1 nF', 'Marked 223, 103 and 102. Film (or C0G) keeps its value best.', 'C₁, and C₂ from two in parallel.', '3', '40p')],
partB='🛠️ Part B: Build it and draw its curve',
real=[('Wire it', '<p>Unplug the USB. The LM358\'s legs, with the notch on top: 1 to 4 down the left side, 5 to 8 up the right side.</p>' + table(['From', 'To'], [['Leg 8, leg 4', 'Uno 5V, GND'], ['Uno 9', '10 kΩ, to node a'], ['Node a', '10 kΩ, to node b'], ['Node b', 'leg 3 (+ input)'], ['Leg 2 (− input)', 'leg 1 (output)'], ['22 nF', 'from node a to leg 1'], ['10 nF and 1 nF, side by side', 'from node b to GND'], ['Leg 1', 'Uno A0'], ['Legs 5 and 6', 'leg 5 to GND, leg 6 to leg 7 (the unused half)']]) + done('Leg 1 has three things on it: leg 2, the 22 nF and A0.')),
 upload_first('deg-a4.ino', 115200, 'Ten lines with bars: flat up to 400 Hz, about −3 dB at 1,000 Hz, then falling fast.'),
 ('Compare with your design', '<p>Read off the loss at 700, 1,000 and 4,000 Hz.</p>' + answer('<p>By the formula: 0.9, 2.8 and 23.7 dB. With 5 to 10% capacitors, expect a shift of up to 10% in frequency. At 4 kHz the Uno\'s own noise and the leftover of the 62.5 kHz pulses may hide the last dB.</p>') + done('A sentence that says if your filter meets the specification, with numbers.')),
 ('Take out the feedback', '<p>Move the 22 nF from leg 1 to GND. What changes?</p>' + done('The knee gets soft: at 700 Hz it now loses several dB. You\'ve just seen what the amplifier is for.'))],
safety=['Check legs 8 and 4 before you plug in. An op-amp with its supply reversed gets hot at once.'],
more=['Turn it into a high-pass by swapping resistors and capacitors.', 'Put it in front of the spectrum display from Signals and Systems as an anti-alias filter.'],
challenges=['Fourth order: two stages with Q = 0.54 and 1.31. Build it and measure how much steeper it is.', 'Raise the gain a little above 1 with two resistors, until it sings. At which gain does it start?']))

BUILDS.append(dict(
id='deg-p1', title='Drive a motor both ways', meta='🎓 Year 2 · Circuits and Systems, unit 5',
lede='Forward, backward, faster, slower, and the difference between coasting and braking. All with four switches in one chip.',
does=['Speeds a motor up smoothly.', 'Lets it coast once and brakes it once, so you can compare.', 'Runs it backwards at half speed.'],
howto_note=lesson(5) + ' Time: 45 minutes in Tinkercad, 45 with parts. Cost: about £8 if you have an Uno.',
sim=dict(kind='steps', steps=[
 ('Draw the bridge', '<p>Four switches and a motor in the shape of an H. Mark which two close for forward, backward and brake. Mark the two combinations that must never happen.</p>' + answer('<p>Forward: top left and bottom right. Backward: top right and bottom left. Brake: both at the bottom (or both on top). Never: both on the left, or both on the right.</p>') + done('Five states in your drawing.')),
 ('Place the parts', tc_new() + place([('Arduino Uno R3', '', 'on the workplane'), ('Breadboard Small', '', 'beside it'), ('H-bridge Motor Driver (L293D)', '', 'across the gap, leg 1 in <strong>e5</strong>, notch to the left'), ('DC Motor', '', 'beside the breadboard'), ('9V Battery', '', 'beside the breadboard')], '<p>Place these parts. Search for “L293D”, and choose <strong>All</strong> in the parts list if it doesn\'t appear.</p>') + done('Legs 1 to 8 are in e5 to e12, legs 16 to 9 in f5 to f12.')),
 ('Wire it', wires([('Uno pin <strong>5</strong>', '<strong>a5</strong> (leg 1, enable)', 'Yellow'), ('Uno pin <strong>7</strong>', '<strong>a6</strong> (leg 2, input 1)', 'Green'), ('Motor, one wire', '<strong>a7</strong> (leg 3, output 1)', 'Blue'), ('Uno <strong>GND</strong>', '<strong>a8</strong> (leg 4, ground)', 'Black'), ('Motor, other wire', '<strong>a10</strong> (leg 6, output 2)', 'Blue'), ('Uno pin <strong>8</strong>', '<strong>a11</strong> (leg 7, input 2)', 'Green'), ('Battery <strong>+</strong>', '<strong>a12</strong> (leg 8, motor supply)', 'Red'), ('Battery <strong>−</strong>', '<strong>a9</strong> (leg 5, ground)', 'Black'), ('Uno <strong>5V</strong>', '<strong>j5</strong> (leg 16, chip supply)', 'Red')]) + why('Two supplies?', 'Leg 16 feeds the chip\'s logic with 5 V. Leg 8 feeds the motor. They share only the ground, which legs 4 and 5 join inside the chip.') + done('Nine wires. The motor\'s current never goes through the Uno.')),
 tc_code('deg-p1.ino', 'The motor speeds up, coasts, runs, stops quickly, and turns the other way. The Serial Monitor names each part.'),
 ('Measure the loss', '<p>Put a multimeter (Voltage) across the motor, and one across the battery.</p>' + done('The motor gets less than the battery gives. The rest stays in the chip as heat.')),
]),
why=[('Direction from two pins, speed from one', 'analogWrite(5, abs(speed));', 'The two inputs choose which pair of switches may close. The enable pin turns that pair on and off quickly.'),
 ('Coast', 'void coast() { analogWrite(5, 0); }', 'Enable off opens all four switches. The motor is on its own.'),
 ('Brake', 'digitalWrite(7, LOW); digitalWrite(8, LOW);', 'Both outputs at ground: the motor\'s own voltage now drives a current through the short circuit, and that current brakes it.')],
predict='which one stops faster, coast or brake? (Brake, often ten times faster.)',
parts=[UNO, BOARD, ('🎛️ DRV8833 or TB6612FNG motor driver', 'A small board with MOSFETs. Solder the pins on.', 'Wastes much less than an L293D.', '1', '£3–4'), ('⚙️ Small DC motor, 3 to 6 V', 'A yellow “TT” gear motor is easy to handle.', 'The load.', '1', '£2'), ('🔋 3×AA or 4×AA holder with batteries', '4.5 or 6 V.', 'The motor\'s own supply.', '1', '£3'), ('🥫 100 µF capacitor', 'The stripe marks −.', 'At the driver\'s motor supply.', '1', '15p')],
partB='🛠️ Part B: A real motor',
real=[('Wire the driver (TB6612FNG)', '<p>Batteries out, USB unplugged.</p>' + table(['From', 'To'], [['VM', 'battery + (and the 100 µF, stripe to GND)'], ['VCC, STBY', 'Uno 5V'], ['GND', 'battery − and Uno GND'], ['PWMA, AIN1, AIN2', 'Uno 5, 7, 8'], ['AO1, AO2', 'the motor']]) + why('I have a DRV8833', 'It has no enable pin: you put PWM on one of its two inputs. Then <code>analogWrite(5, speed)</code> goes to IN1 and pin 6 to IN2, one of them always 0. Wire nSLEEP to 5V.') + why('Read the truth table!', 'On a TB6612, coast and brake work the other way round. <strong>Coast:</strong> both inputs LOW. <strong>Brake:</strong> both inputs HIGH. So in the sketch, let <code>coast()</code> set pins 7 and 8 LOW, and <code>brake()</code> set both HIGH.') + done('The grounds of the battery and the Uno are joined, and you\'ve changed the two functions.')),
 upload_first('deg-p1.ino', 115200, 'The same sequence as in Tinkercad.'),
 ('Coast or brake?', '<p>Stick a paper flag on the shaft. Film it with your phone and count the turns after “Coast” and after “brake”.</p>' + done('Two numbers. A gear motor stops within a fraction of a turn when it brakes.')),
 ('Find the lowest speed', '<p>At which value of <code>s</code> does the motor start to turn from rest? And at which one does it stop again when you go down?</p>' + done('It starts later than it stops. Resting friction is higher than rolling friction.'))],
safety=['Never let a motor stall for more than a second or two. It gets hot, and so does the driver.', 'Batteries out before you change a wire.'],
more=['Write a class Motor with speed(), coast() and brake(), like your Button class.', 'Make animatronic ears that move at different speeds.'],
challenges=['Measure the current with a 0.1 Ω resistor, and switch off if the motor stalls.', 'Run the PWM at 20 kHz with Timer 1. What changes for your ears, and what for the lowest speed?']))

BUILDS.append(dict(
id='deg-d10', title='An LED matrix with no library', meta='🎓 Year 2 · Circuits and Systems, unit 6',
lede='64 LEDs on three wires. You write the driver from the datasheet, and keep the pictures in flash memory.',
does=['Shifts 16-bit words into a MAX7219, bit by bit.', 'Draws a smile, a frown and a heart.', 'Slides them in and out.'],
howto_note=lesson(6) + ' Time: 45 minutes in Wokwi, 20 with parts. Cost: about £4 if you have an Uno.',
sim=dict(kind='steps', steps=[
 ('Read the datasheet', '<p>Search for “MAX7219 datasheet”. Find the 16-bit format and the register table. Which word sets the brightness (register 0A) to 2? Which one ends the shutdown (register 0C)?</p>' + answer('<p>Address first, then data: <strong>0A02</strong> and <strong>0C01</strong> in hex.</p>') + done('Two words.')),
 ('Build it in Wokwi', '<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">a new Uno project</a>. Click <strong>+</strong>, search for <strong>MAX7219</strong> and add the dot matrix. It may come as four in a row. Click it and set <strong>chain</strong> to 1 in the diagram file, or only use the first one.</p>' + table(['Matrix (input side)', 'Uno'], [['V+ or VCC', '5V'], ['GND', 'GND'], ['DIN', '11'], ['CS', '10'], ['CLK', '13']]) + done('Five wires on the side marked DIN.')),
 ('Run it', '<p>Paste the code and press ▶.</p>' + codebox('⌨️ deg-d10.ino (the full program)', src('deg-d10.ino')) + done('A smile slides in, waits and slides out. Then a frown, then a heart. If it\'s on its side, your matrix is turned by 90°.')),
 ('Draw your own', '<p>On squared paper, draw 8 × 8. Write each row as 8 bits, and add it to PICTURES. Change the 3 in <code>p &lt; 3</code>.</p>' + done('Your own picture slides by.')),
 ('Break the latch', '<p>Take out the last line of <code>sendWord()</code>. Predict what you\'ll see.</p>' + done('Nothing changes on the display. The bits get in, but they\'re never handed over.')),
]),
why=[('One bit, one clock', 'digitalWrite(13, HIGH);', 'The chip looks at DIN on the rising edge. So the bit has to be there first.'),
 ('Hand it over', 'digitalWrite(10, HIGH);', 'When CS rises, the 16 bits go to the register, all together.'),
 ('Pictures in flash', 'pgm_read_byte(&PICTURES[picture][row])', 'PROGMEM keeps them out of the Uno\'s 2 KB of SRAM. You need a special read, because flash has addresses of its own.')],
predict='how many clock pulses does one picture take? (8 × 16 = 128.)',
parts=[UNO, ('🔲 8×8 LED matrix with a MAX7219', 'A board with 5 pins on each side. Use the side with DIN.', 'The display and its scanner.', '1', '£3'), ('🟢 Five jumper wires', 'Socket to pin.', 'Power and data.', '5', '20p')],
real=[('Wire it', table(['Matrix', 'Uno'], [['VCC', '5V'], ['GND', 'GND'], ['DIN', '11'], ['CS', '10'], ['CLK', '13']]) + done('You used the side marked DIN, not DOUT.')),
 upload_first('deg-d10.ino', 115200, 'The three pictures slide by. (This sketch doesn\'t print anything.)'),
 ('Two in a row', '<p>If you have a second one, join DOUT to its DIN. Send two words before CS goes high.</p>' + done('The first word travels on to the second display. That\'s a 32-bit shift register.'))],
safety=['Keep the brightness low (0 to 4) on USB power. At full brightness, a matrix can draw 300 mA.'],
more=['A blinking eye for a costume mask.', 'Show the bars of your spectrum display on it.'],
challenges=['Use the chip\'s SPI hardware instead, and measure how much faster it is.', 'Drive a bare 8×8 matrix with two 74HC595 chips and scan the rows yourself. Get rid of the ghosts.']))

BUILDS.append(dict(
id='deg-d4', title='Traffic lights in Verilog', meta='🎓 Year 2 · Circuits and Systems, unit 7',
lede='Describe a traffic light as hardware: a clock divider, a counter and a state machine. A testbench tells you when it\'s right.',
does=['Divides a fast clock down to one tick.', 'Steps through red, red and amber, green, amber.', 'Prints every change and says PASS or FAIL.'],
howto_note=lesson(7) + ' Time: an hour and a half, all in the browser. An FPGA board (about £15) is optional.',
partA='💻 Part A: Write it',
sim=dict(kind='steps', steps=[
 ('Draw it first', '<p>Four states, with their lamps and times: red 5 ticks, red and amber 2, green 5, amber 2. How many flip-flops do you need for the state?</p>' + answer('<p>Two: 2 bits make 4 states.</p>') + done('A diagram with four circles and four arrows.')),
 ('Set up the simulator', EDA_HOW + '<p>Paste this into the <strong>left</strong> pane:</p>' + codebox('📄 testbench.sv', src('deg-d4-tb.v')) + '<p>And this into the <strong>right</strong> one:</p>' + codebox('📄 design.sv (yours to finish)', src('deg-d4-start.v')) + '<p>Click <strong>Run</strong>.</p>' + done('“tick 0 red 1 amber 0 green 0”, and then FAIL. The test works, and the light is stuck on red.')),
 ('TODO 1: the tick', '<p>Make <code>tick</code> 1 for one clock when count is at its last value, and let count start again.</p>' + answer('<p><code>wire tick = (count == DIVIDE - 1);</code> and <code>count &lt;= tick ? 0 : count + 1;</code></p>', 'Stuck? A hint') + done('In EPWave, tick is a short pulse every 4 clocks.')),
 ('TODO 2: the states', '<p>On a tick: is the state\'s time up? Then go to the next state and set ticks to 0. Otherwise, count one more.</p>' + why('It changes one tick too late', 'The first tick in a state is number 0. So 5 ticks are up when ticks is 4.') + done('In the waves, state goes 0, 1, 2, 3, 0.')),
 ('TODO 3: the lamps', '<p>Each lamp is on in certain states. Write one line for each.</p>' + done('Changes at the ticks 0, 5, 7, 12, 14, 19, 21, 26 and 28, and <strong>PASS</strong>.')),
 ('Break it on purpose', '<p>Make green come on in AMBER too. Does the test notice?</p>' + done('FAIL, with “Unsafe” above 0. A test that never fails proves nothing.')),
 ('Compare', finished('deg-d4.v') + done('Your version may look different. What counts is PASS, and that you can explain each line.')),
]),
why=[('One line, one block of hardware', 'wire tick = (count == DIVIDE - 1);', 'A comparator that\'s always there. It isn\'t “run”. It just follows count.'),
 ('All at the same edge', 'state <= state + 1; ticks <= 0;', 'Both flip-flop groups change at the same instant. Two bits roll over from 3 to 0 by themselves.')],
predict='at which tick does green come on for the first time? (7.)',
parts=[('💻 A browser with EDA Playground', 'Free, with a login.', 'Runs the simulator.', '1', '£0'), ('🧩 Tang Nano 9K FPGA board (optional)', 'A Gowin FPGA with USB, a 27 MHz clock and six LEDs.', 'Your circuit in real hardware.', '1', '£15')],
partB='🛠️ Part B: On a real FPGA (optional)',
real=[('Install the tools', '<p>From <a href="https://www.gowinsemi.com/en/support/download_eda/" target="_blank" rel="noopener">Gowin\'s site</a>, download the free <strong>Education</strong> version. Sipeed\'s wiki for the Tang Nano 9K shows each click.</p>' + done('A new project for the device GW1NR-9C.')),
 ('Wrap it for the board', '<p>Write a small top module with the board\'s clock (pin 52) and three LEDs (pins 10, 11 and 13). Set <code>DIVIDE</code> to 27,000,000. The LEDs light on a <strong>0</strong>, so invert the outputs. A button (pin 4) can be the reset; it\'s 0 when pressed.</p>' + why('Check the pins', 'They come from Sipeed\'s documentation for this board. Compare them with the version you own before you build.') + done('A constraints file that gives each signal its pin.')),
 ('Load it', '<p>Run synthesis, then place and route, and load it into SRAM.</p>' + done('Three LEDs change after 5, 2, 5 and 2 seconds. No program is running: you made a circuit.'))],
safety=['The board\'s pins take 3.3 V at most. Never connect 5 V to them.'],
more=['Add a button for pedestrians, as in Year 1.', 'Look at the report: how many LUTs and flip-flops did it use?'],
challenges=['Add a night mode: only amber, blinking.', 'Two lights at a crossing. Prove in the testbench that they\'re never green together.']))

BUILDS.append(dict(
id='deg-d11', title='A serial link that tests itself', meta='🎓 Year 2 · Circuits and Systems, unit 8',
lede='You get a sender and a receiver in Verilog. Write a test that tries 203 bytes in a second, then see if it catches your sabotage.',
does=['Sends bytes over one wire, with a start and a stop bit.', 'Checks each byte without anybody watching.', 'Stops by itself if nothing arrives.'],
howto_note=lesson(8) + ' Time: an hour and a half, all in the browser. Cost: nothing.',
partA='💻 Part A: Write the test',
sim=dict(kind='steps', steps=[
 ('Draw one byte', '<p>Draw the line for 55 (hex), from rest to rest. Lowest bit first.</p>' + answer('<p>1 (rest), <strong>0</strong> (start), 1 0 1 0 1 0 1 0, <strong>1</strong> (stop). It changes at every bit.</p>') + done('Ten bits between two rests.')),
 ('Set up the simulator', EDA_HOW + '<p>Right pane, the link:</p>' + codebox('📄 design.sv (complete)', src('deg-d11.v')) + '<p>Left pane, the test:</p>' + codebox('📄 testbench.sv (yours to finish)', src('deg-d11-start.v')) + done('“0 right, 0 wrong” and FAIL.')),
 ('Look at the waves', '<p>Find <code>line</code>, <code>got</code> and <code>ready</code> in EPWave.</p>' + done('You see your drawing from step 1. ready is 1 for a single clock, in the middle of the stop bit.')),
 ('TODO 1 and 2', '<p>Wait until ready is 1, then compare.</p>' + answer('<p><code>while (!ready) @(negedge clk);</code> Compare with <code>===</code>, which also notices x.</p>', 'Stuck? A hint') + done('1 right, 0 wrong.')),
 ('TODO 3', '<p>Send 00, FF and 200 random bytes.</p>' + done('203 right, 0 wrong, PASS.')),
 ('Sabotage', '<p>One at a time: in the receiver, change <code>CLOCKS / 2 - 1</code> to <code>CLOCKS - 1</code>. Undo it. Change <code>{b, data[7:1]}</code> to <code>{data[6:0], b}</code>. Undo it. Give rx <code>.CLOCKS(17)</code>, then 18.</p>' + answer('<p>The first looks at the edges instead of the middles. It misses the stop bit, ready never comes, and only the <strong>time limit</strong> catches it. The second turns the bits round: only the 14 bytes that read the same both ways are right. 17 is 6% too slow, and about half of the bytes are wrong. With 18 nearly all of them are.</p>', 'What should happen?') + done('For each one, you know if your test noticed, and why.')),
 ('Compare', finished('deg-d11-tb.v') + done('Yours says PASS for the good design and FAIL for a bad one.')),
]),
why=[('Two flip-flops first', 'a <= line; b <= a;', 'The line isn\'t in step with your clock. b is never caught half way, or almost never.'),
 ('To the middle of the bit', 'wait_count <= CLOCKS / 2 - 1;', 'Half a bit after the edge. From there, whole bits lead from middle to middle.'),
 ('A time limit', '#2000000 $display("FAIL: nothing arrived in time")', 'If ready never comes, the test would wait for ever. This line ends it.')],
predict='how many bytes does the finished test check? (203.)',
parts=[('💻 A browser with EDA Playground', 'Free, with a login.', 'Runs the simulator.', '1', '£0')],
partB='🧪 Part B: Make it harder',
real=[('Two clocks', '<p>Give the receiver a clock of its own, 2% slower (<code>always #5.1</code>). Set the timescale to <code>1ns/10ps</code> in both files, or 5.1 is rounded to 5.</p>' + done('Still 203 right. A UART copes with 2%.')),
 ('Find the limit', '<p>Make it slower, bit by bit, until the first error.</p>' + done('5% still works (#5.25) and 6% doesn\'t (#5.3). The theory says 5.3%.')),
 ('Noise on the line', '<p>Let the line flip for one clock now and then. How could the receiver protect itself?</p>' + answer('<p>Look three times around the middle of each bit, and let the majority decide. The Uno\'s chip does exactly that.</p>') + done('An idea, and if you like, the code.'))],
safety=['Nothing here has a voltage.'],
more=['Put the link on an FPGA board and talk to your computer.', 'Add a parity bit.'],
challenges=['Write an SPI master with its own testbench, and test it against a model of the MAX7219.', 'Let the receiver measure the baud rate by itself from a 55 (hex).']))
