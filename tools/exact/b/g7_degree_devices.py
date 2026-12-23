# Labs for the degree syllabus, Year 1: Devices, Power and Communications (app/js/degree-devices.js).
# The netlists were run in ngspice. The Uno programs were run on a simulated ATmega328P (simavr) with
# the diode, transistor, MOSFET and light beam modelled in code.
from b.common import *
from b.g7_degree import done, why, LT_INSTALL, lt_run, ADD_TRACE, CURSOR, UNO, BOARD, METER, upload_first
from b.g7_degree_maths import py_run, tc_code

BUILDS = []

def lesson(n): return f'Lab for <a href="degree.html#dpc{n}">Devices, Power and Communications, unit {n}</a>.'
def answer(body, title='Check your answer'): return f'<details class="sc-why"><summary>{title}</summary>{body}</details>'
LOG = '<p>The <code>.meas</code> results are in the log. Open it with <strong>Ctrl+L</strong> (on a Mac, right-click the netlist and choose <strong>Open Log File</strong>, or look in the View menu).</p>'
R10K = ('〰️ 10 kΩ resistor', 'Brown, black, orange.', 'Sets a small, steady current or smooths a voltage.', '1', '5p')
R1K = ('〰️ 1 kΩ resistor', 'Brown, black, red.', 'Turns the collector or drain current into a voltage the Uno can read.', '1', '5p')

# ---------------------------------------------------------------- unit 1
BUILDS.append(dict(
id='deg-v1', title='Colour against voltage', meta='🎓 Year 1 · Devices, unit 1',
lede='Measure five LEDs, draw one straight line, and get a rough value for Planck\'s constant from parts that cost 50p.',
does=['Compares each LED\'s voltage with the energy of its photons.', 'Fits a straight line and works out Planck\'s constant.', 'Shows why a white or blue LED won\'t run from two flat AA cells.'],
howto_note=lesson(1) + ' Time: 45 minutes online, 45 with parts. Cost: about £1 if you have a meter.',
partA='🐍 Part A: Work it out in Python',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>Work out the photon energy (1240 ÷ nm) for infrared 940, red 630, yellow 590, green 525 and blue 465. Put the LEDs in order of the voltage they\'ll need.</p>' + answer(table(['LED', 'Photon'], [['Infrared', '1.32 eV'], ['Red', '1.97 eV'], ['Yellow', '2.10 eV'], ['Green', '2.36 eV'], ['Blue', '2.67 eV']]) + '<p>The voltages come in the same order.</p>', 'Check your answers') + done('Five energies, in order.')),
 py_run('deg-v1-bands.py', done('A table, a line and a small chart. With the typical values in the program, the slope is 1.19 and Planck\'s constant comes out as 7.91e-34, about 19% too high.')),
 ('Judge the result', '<p>If each electron\'s energy went only into its photon, the slope would be 1. Why isn\'t it?</p>' + answer('<p>The five LEDs are made of different materials, with different internal resistances and different mixes of losses. Also, the voltage at 0.7 mA isn\'t exactly the gap. Getting within 20% with a few cheap parts is a fair result. Saying <strong>why</strong> it isn\'t better is the real skill.</p>', 'Think first, then open') + done('You can name one cause that would tilt the line and one that would only shift it.')),
]),
why=[('Energy of one photon', 'ev = H * C / (nm * 1e-9) / Q', 'h × c ÷ wavelength gives joules. Dividing by the electron\'s charge turns it into electronvolts.'),
 ('The best line', 'slope = sum(...) / sum(...)', 'This is the least-squares formula from Maths 1B, in one line.')],
predict='which needs more voltage, an infrared LED or a blue one? (Blue. Its photons carry twice the energy.)',
parts=[BOARD, METER, ('💡 Five LEDs: infrared, red, yellow, green, blue', 'Clear or tinted. The infrared one looks dark or clear, and you can\'t see it light up.', 'The thing you\'re measuring. The seller\'s page gives the wavelength in nm.', '5', '50p–£1'), ('〰️ 4.7 kΩ resistor', 'Yellow, violet, red.', 'Keeps the current small, at 0.5 to 0.8 mA, so the LED\'s own resistance hardly matters.', '1', '5p'), ('🔌 5 V supply', 'The 5V and GND pins of an Uno, or a USB breadboard supply.', 'Power.', '1', 'from your box')],
real=[
 ('Wire one LED', '<p>5V to the 4.7 kΩ resistor, resistor to the LED\'s long leg, short leg to GND.</p>' + done('The LED glows faintly. (Point your phone\'s front camera at the infrared one: many show it as a purple dot.)')),
 ('Measure all five', '<p>Set the meter to DC volts, with the red probe on the long leg and the black probe on the short one. Write down the voltage, then swap in the next LED.</p>' + done('Five voltages, from about 1 V for infrared to about 2.6 V or more for blue.')),
 ('Use your own numbers', '<p>Put your voltages and the sellers\' wavelengths into <code>LEDS</code> in the program and run it again. Type the blue LED\'s voltage into the lab step of the unit.</p>' + done('Your own value for Planck\'s constant. The accepted one is 6.63e-34.')),
],
safety=['Don\'t stare into an infrared LED from close up. You can\'t see how bright it is, and your eyes won\'t blink to protect you.'],
more=['Measure again at 10 times the current (470 Ω). By how much does each voltage rise?', 'Put a red LED on a sunny windowsill and measure it as a tiny solar cell.'],
challenges=['Find the wavelength of an unknown LED from its voltage alone, then look it up.', 'Cool an LED in the freezer in a sealed bag. Does its voltage go up or down? Predict it from unit 2.']))

# ---------------------------------------------------------------- unit 2
BUILDS.append(dict(
id='deg-v2', title='Diode thermometer', meta='🎓 Year 1 · Devices, unit 2',
lede='A 2p diode loses 2 millivolts for every degree. Simulate it, then hold a real one between your fingers and watch the numbers climb.',
does=['Shows a diode\'s voltage falling in a straight line as it warms.', 'Reads changes of about a tenth of a degree with an Arduino.', 'Corrects itself from one temperature that you type in.'],
howto_note=lesson(2) + ' Time: an hour online, half an hour with parts. Cost: under 10p if you have an Uno.',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>A diode carries 0.44 mA at 20 °C and reads 562 mV. At −2.1 mV per °C, what will it read at −10 °C and at 60 °C?</p>' + answer('<p>562 + 63 = <strong>625 mV</strong>, and 562 − 84 = <strong>478 mV</strong>.</p>', 'Check your answers') + done('Two voltages.')),
 LT_INSTALL,
 ('Sweep the temperature', lt_run('deg-v2-diode.cir', 'diode.cir', ADD_TRACE + '<p>Pick <strong>V(a)</strong>.</p>' + CURSOR) + done('A line that falls from 625 mV at −10 °C to 478 mV at 60 °C.')),
 ('Measure the slope', '<p>Read V(a) at 20 °C and at 30 °C, and subtract.</p>' + done('About <strong>21 mV</strong> in 10 °C. Type it into the lab step of the unit. The line is very nearly straight, and that makes a good thermometer.')),
 ('Change the current', '<p>Change R1 to <code>100k</code> and run it again. Is the slope the same?</p>' + answer('<p>No. With a tenth of the current, the diode\'s voltage is about 0.1 V lower and the slope is steeper: about −2.5 mV per °C. So a thermometer has to keep its current steady.</p>') + done('You can say what else, besides temperature, would fool this thermometer.')),
]),
why=[('Fine steps from a coarse converter', 'analogReference(INTERNAL);', 'With its 1.1 V reference, one step of the Uno\'s converter is about 1.07 mV, or half a degree. With 5 V it would be over two degrees.'),
 ('Better than one step', 'for (int i = 0; i < 2000; i++) total += analogRead(A0);', 'Tiny noise makes readings flick between two steps. The average of 2,000 shows how far between them you are. Without any noise this wouldn\'t work.'),
 ('One known point', 'knownTemp + (mv - knownMv) / MV_PER_DEGREE', 'Every diode starts from a slightly different voltage, but the slopes are alike. So one known temperature is enough to line it up.')],
predict='how many millivolts does it lose between 20 and 30 °C? (About 21.)',
parts=[UNO, BOARD, ('▶️ 1N4148 diode', 'A small orange glass tube with a black stripe at the − end.', 'The sensor.', '1', '2p'), R10K, ('🌡️ Any room thermometer', '', 'Gives you the one known temperature.', '1', 'from home')],
real=[
 ('Wire it', '<p>Unplug the USB.</p>' + table(['From', 'To'], [['Uno 5V', '10 kΩ, one end'], ['10 kΩ, other end', 'the diode\'s plain end, and Uno A0'], ['Diode, striped end', 'GND']]) + '<p class="warn">⚠️ Leave the AREF pin empty. With the internal reference on, a voltage there can damage the chip.</p>' + done('The stripe points to GND and nothing is in AREF.')),
 upload_first('deg-v2.ino', 9600, 'Two lines a second, such as “560.3 mV 21.0 C”. Type your room\'s temperature in the box at the top and press Enter.'),
 ('Warm it up', '<p>Hold the glass between two fingers for a minute. Then let go.</p>' + done('It climbs to about 30 °C and falls back slowly. The voltage goes the other way.') + why('Why not 37 °C?', 'Your fingertips are cooler than the rest of you, and the diode\'s legs carry heat away into the breadboard.')),
],
safety=['Don\'t dip the bare circuit in water. For a cold test, touch a cold drink can wrapped in a dry cloth.'],
more=['Log the temperature for a night and draw it.', 'Do the same with a transistor joined base to collector. Its slope is more alike from one to the next.'],
challenges=['Find your own diode\'s slope from two known temperatures, and put it in place of −2.1.', 'Use two currents, one ten times the other, and work out the real temperature with no calibration at all. (Look up “ΔVbe sensor”.)']))

# ---------------------------------------------------------------- unit 3
BUILDS.append(dict(
id='deg-v3', title='A solar panel\'s best point', meta='🎓 Year 1 · Devices, unit 3',
lede='Plot a panel\'s curve, find the one load that gets the most out of it, and watch a tracker hunt for that point when a cloud goes over.',
does=['Draws the power curve of a small panel as text.', 'Finds the best voltage in full sun, half sun and shade.', 'Runs the perturb-and-observe method step by step.'],
howto_note=lesson(3) + ' Time: an hour in Python, an hour with a panel in daylight. Cost: £4–8 for a small panel.',
partA='🐍 Part A: Do it in Python',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>A panel has Voc = 7.0 V and Isc = 0.20 A. Guess the best power, the voltage it happens at, and the load resistor that puts it there. (A good panel\'s fill factor is about 0.75 to 0.8.)</p>' + answer('<p>About 7 × 0.2 × 0.78 = <strong>1.09 W</strong>, near 5.8 V. That\'s about 31 Ω.</p>', 'Check your guess') + done('Three guesses.')),
 py_run('deg-v3-panel.py', done('A bar chart that grows steadily and then collapses, and “best 1087 mW at 5.84 V … load 31 ohms”.')),
 ('Read the three suns', '<p>Look at the lines for 100%, 50% and 10% sun. What changes a lot, and what hardly changes?</p>' + answer('<p>The best <strong>voltage</strong> only falls from 5.84 to 5.56 and 4.91 V. The best <strong>load</strong> goes from 31 to 60 and 267 Ω. So a cheap charger that holds the panel at a steady voltage is already quite good. A fixed resistor isn\'t.</p>') + done('You can say what a simple charger should hold steady.')),
 ('Watch the tracker', '<p>Follow the last table. The sun halves at step 40.</p>' + done('It climbs to about 5.8 V by step 30, wobbles there, and settles near 5.5 V after the cloud arrives.')),
 ('Tune it', '<p>Change <code>step</code> from 0.1 to 0.5, then to 0.02. Print every step near the top to see the wobble.</p>' + done('0.5 gets there fast and overshoots. 0.02 hardly reaches the top in 40 steps. You\'ve met this trade before, in gradient descent.')),
]),
why=[('The panel in one line', 'ISC * sun - I0 * (exp(v / NVT) - 1)', 'Light pushes a steady current one way. The panel\'s own diodes take some of it back, and more and more as the voltage rises.'),
 ('Turn round', 'if p < last: step = -step', 'That\'s the whole tracker. It needs to know nothing about the panel or the weather.')],
predict='at what voltage does the program\'s panel give the most power in full sun? (5.84 V.)',
parts=[METER, ('☀️ Small solar panel, 5–6 V, 0.5–1 W', 'With two wires.', 'The panel you\'re testing.', '1', '£4–8'), ('〰️ Resistors: 10, 22, 33, 47, 100, 220, 470 Ω', '10 to 47 Ω should be rated for 1 W or more. For the others, ¼ W is enough.', 'Each one is a different load.', '7', '£2'), ('🐊 Crocodile clip leads', '', 'Swap resistors quickly in the sun.', '4', '£2')],
real=[
 ('Measure the two ends', '<p>In steady sunshine, measure the voltage with nothing connected (Voc). Then set the meter to its 10 A range, move the red lead to the 10 A socket, and connect it straight across the panel (Isc).</p>' + done('Two numbers. Multiply them and by 0.75 to guess the best power. Then put the red lead back in the volts socket.') + why('Isn\'t a short circuit dangerous?', 'Not for a small panel. It can\'t give more than its Isc. Never do it with a battery or a mains supply.')),
 ('Measure each load', '<p>Clip each resistor across the panel and write down the voltage. Power is V² ÷ R. Work quickly, and check the first one again at the end, in case the sun has changed.</p>' + done('A table of seven voltages and powers. One resistor in the middle beats the rest.')),
 ('Plot it', '<p>Draw power against voltage. Join the points with a smooth curve.</p>' + done('A hill with its top near 80% of Voc. Type the voltage of the top into the lab step of the unit.')),
],
safety=['Never look at the sun, or at its reflection in the panel.', 'The low-value resistors get hot. Hold them by the clips.', 'Use one small panel only. Panels in series on a roof can reach hundreds of volts, and they can\'t be switched off while the sun shines.'],
more=['Repeat it with the panel tilted at 45° to the sun, then with one corner in the shade.', 'Charge a supercapacitor from the panel and time it.'],
challenges=['Make the tracker use big steps far from the top and small ones near it.', 'Put two of the program\'s panels in series, one in half sun, and find why the power curve now has two hills.']))

# ---------------------------------------------------------------- unit 4
BUILDS.append(dict(
id='deg-v4', title='Transistor gain meter', meta='🎓 Year 1 · Devices, unit 4',
lede='Push a transistor into the holes and read its gain two seconds later. Then test ten from one bag and see why nobody designs with β.',
does=['Works out base and collector current from two voltages.', 'Prints the gain and the base voltage.', 'Spots a transistor that\'s dead, or fully on.'],
howto_note=lesson(4) + ' Time: 45 minutes. Cost: under £1 if you have an Uno.',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>Pin 8 gives 5 V through 470 kΩ to the base. 5 V goes through 1 kΩ to the collector. The emitter is on GND. If β is 100, what are Ib, Ic and the collector\'s voltage? What\'s the highest β this circuit can show?</p>' + answer('<p>Ib = (5 − 0.65) ÷ 470k = <strong>9.3 µA</strong>. Ic = <strong>0.93 mA</strong>. Collector at 5 − 0.93 = <strong>4.07 V</strong>.</p><p>At most about 4.7 mA can flow before the transistor is full on. 4.7 mA ÷ 9.3 µA is about <strong>500</strong>.</p>', 'Check your answers') + done('Three values and a limit.')),
 ('Place the parts in Tinkercad', tc_new() + place([('Arduino Uno R3', '', 'on the workplane'), ('Breadboard Small', '', 'beside it'), ('NPN Transistor (BJT)', '', 'three holes in a row: <strong>e14, e15, e16</strong>'), ('Resistor', '470 kΩ', '<strong>b9</strong> and <strong>the base\'s row</strong>, in row b'), ('Resistor', '1 kΩ', '<strong>c20</strong> and <strong>the collector\'s row</strong>, in row c')]) + why('Which leg is which?', 'Hover over each leg. Tinkercad says Collector, Base or Emitter.') + done('The base is in the middle hole, and one resistor touches it.')),
 ('Wire it', wires([('Uno pin <strong>8</strong>', '<strong>a9</strong>', 'Yellow'), ('Uno <strong>5V</strong>', '<strong>a20</strong>', 'Red'), ('The base\'s row, hole <strong>a</strong>', 'Uno <strong>A1</strong>', 'Blue'), ('The collector\'s row, hole <strong>a</strong>', 'Uno <strong>A0</strong>', 'Green'), ('The emitter\'s row, hole <strong>a</strong>', 'Uno <strong>GND</strong>', 'Black')]) + done('Five wires.')),
 tc_code('deg-v4.ino', 'A line every two seconds with Ib, Ic, Vbe and the gain. Tinkercad\'s transistor is an ideal one, so you\'ll get the same gain each time.'),
 ('Saturate it', '<p>Change the 1 kΩ to <strong>10 kΩ</strong>, and <code>RC</code> in the code as well. Say first what will happen.</p>' + answer('<p>0.93 mA through 10 kΩ would need 9.3 V, and there are only 5. So the transistor goes full on, the collector drops to about 0.1 V, and the program says that the gain is higher than it can show.</p>') + done('It says “full on”. Put 1 kΩ back.')),
]),
why=[('Current without an ammeter', 'float ic = (SUPPLY - vc) / RC;', 'A known resistor turns a current into a voltage. This is Ohm\'s law from Step 1, still doing the work.'),
 ('Check that the answer makes sense', 'if (vc < 0.3)', 'Below about 0.3 V the transistor is saturated, and then Ic ÷ Ib isn\'t β. A good instrument says so and doesn\'t print a wrong number.')],
predict='what gain will a real small transistor show? (Anything from about 100 to 500. That\'s the point.)',
parts=[UNO, BOARD, ('🔀 Ten small NPN transistors from one pack', 'BC547, 2N3904 or 2N2222, in a black TO-92 case.', 'What you\'re testing. Look up the pinout: BC547 and 2N3904 have collector and emitter the other way round from each other.', '10', '60p'), ('〰️ 470 kΩ resistor', 'Yellow, violet, yellow.', 'Sets the tiny base current.', '1', '5p'), R1K],
real=[
 ('Wire it', '<p>Unplug the USB. Look at your transistor\'s datasheet first.</p>' + table(['From', 'To'], [['Uno pin 8', '470 kΩ, one end'], ['470 kΩ, other end', 'base, and Uno A1'], ['Uno 5V', '1 kΩ, one end'], ['1 kΩ, other end', 'collector, and Uno A0'], ['Emitter', 'GND']]) + '<p>Measure both resistors and the 5V pin, and put the real values in the code.</p>' + done('You\'ve checked the pinout and not guessed it.')),
 upload_first('deg-v4.ino', 9600, 'A gain between about 100 and 500. If it\'s under 20, turn the transistor round.'),
 ('Test the whole bag', '<p>Swap in the others, one at a time, and write down each gain. Then warm one with your fingers while it\'s running.</p>' + done('Ten gains, with the highest and the lowest marked. Type the first into the lab step of the unit. The warm one\'s gain creeps up.')),
],
safety=['Unplug the USB before you swap transistors, or at least never let the 5V wire touch the emitter.'],
more=['Turn the transistor round on purpose and measure its reverse gain.', 'Pick the two most alike for a differential pair or a current mirror.'],
challenges=['Extend it to PNP transistors.', 'Measure the gain at five different base currents, and plot it. Where is it highest?']))

# ---------------------------------------------------------------- unit 5
BUILDS.append(dict(
id='deg-v5', title='MOSFET threshold meter', meta='🎓 Year 1 · Devices, unit 5',
lede='Raise a gate a few hundredths of a volt at a time and catch the moment when current starts to flow. A straight line then gives you the threshold.',
does=['Plots drain current against gate voltage.', 'Finds the threshold in two ways.', 'Shows, in simulation, why “on” isn\'t the same as “fully on”.'],
howto_note=lesson(5) + ' Time: an hour and a half online, 45 minutes with parts. Cost: under £1 if you have an Uno.',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>A small MOSFET has a threshold of 2.1 V and K = 0.1 A/V². The drain goes to 5 V through 1 kΩ. What\'s the drain current at a gate voltage of 2.0 V, 2.2 V and 2.3 V? About where does the 1 kΩ take over?</p>' + answer('<p>½ × 0.1 × (over)²: <strong>0</strong>, <strong>0.5 mA</strong> and <strong>2 mA</strong>. The resistor can\'t pass more than 5 mA, so near 2.4 V the curve goes flat.</p>', 'Check your answers') + done('Three currents and a voltage where it stops rising.')),
 ('Build it in Tinkercad', tc_new() + place([('Arduino Uno R3', '', 'on the workplane'), ('Breadboard Small', '', 'beside it'), ('nMOS Transistor (MOSFET)', '', 'three holes in a row, such as <strong>e18, e19, e20</strong>'), ('Resistor', '10 kΩ', '<strong>b3</strong> and <strong>b8</strong>'), ('Polarized Capacitor', '10 µF', '+ in <strong>c8</strong>, − in <strong>c10</strong>'), ('Resistor', '1 kΩ', '<strong>c25</strong> and <strong>the drain\'s row</strong>, in row c')])
   + wires([('Uno pin <strong>9</strong>', '<strong>a3</strong>', 'Yellow'), ('<strong>d8</strong>', 'the gate\'s row', 'Blue'), ('<strong>a8</strong>', 'Uno <strong>A1</strong>', 'Blue'), ('<strong>a10</strong>', 'Uno <strong>GND</strong>', 'Black'), ('Uno <strong>5V</strong>', '<strong>a25</strong>', 'Red'), ('The drain\'s row', 'Uno <strong>A0</strong>', 'Green'), ('The source\'s row', '<strong>b10</strong>', 'Black')]) + why('Which leg is which?', 'Hover over each one: Tinkercad says Gate, Drain or Source.') + done('The gate is on row 8, the drain goes to the 1 kΩ, and the source is on GND.')),
 tc_code('deg-v5.ino', 'A list of gate volts and drain milliamps that starts at 0, climbs quickly and then flattens. After it come two thresholds. If Tinkercad\'s MOSFET jumps from off to on in one step, there are too few points for a line, and only the first one appears.'),
 LT_INSTALL,
 ('Now a big one', '<p>A power MOSFET with a threshold of 2 V switches 2 A through 6 Ω from 12 V.</p>' + lt_run('deg-v5-switch.cir', 'switch.cir', ADD_TRACE + '<p>Pick <strong>V(drain)</strong>. It\'s the voltage left across the MOSFET.</p>' + CURSOR) + done('It falls steeply from 12 V just above 2 V. At 4 V it\'s 124 mV, and at 10 V it\'s 61 mV.')),
 ('Turn it into heat', '<p>Heat = V(drain) × current, and the current is (12 − V(drain)) ÷ 6. Work it out at 4 V and at 10 V. Then read V(drain) at <strong>2.4 V</strong> and do the same.</p>' + answer('<p>At 4 V: 0.124 × 1.98 = <strong>0.25 W</strong>. At 10 V: 0.061 × 1.99 = <strong>0.12 W</strong>.</p><p>At 2.4 V it\'s stuck in between: about 6 V across it at about 1 A, or nearly <strong>6 W</strong>. It would burn out in seconds without a big heatsink.</p>', 'Check your answers') + done('You can explain why a half-open switch is the dangerous one.')),
]),
why=[('A line hidden in a square', 'float y = sqrt(amps);', 'In saturation the current grows as the square of the voltage above threshold. Its root grows in a straight line, and it\'s easy to see where a line meets zero.'),
 ('Only use the points that fit', 'if (amps > 0.0001 && amps < 0.003)', 'Below 0.1 mA the Uno can\'t measure well. Above 3 mA the drain voltage is so low that the MOSFET has left saturation.'),
 ('Two answers to one question', 'if (turnOn == 0 && amps > 0.00025)', 'Datasheets call it “threshold” when 250 µA flows. The line gives a slightly lower voltage. Always ask how a number was measured.')],
predict='what threshold will the line give for a 2N7000? (Around 2.1 V, but the datasheet allows 0.8 to 3 V.)',
parts=[UNO, BOARD, METER, ('🚪 2N7000 MOSFET', 'A small black TO-92 part. Flat side towards you, legs down: source, gate, drain. Check your own datasheet.', 'What you\'re testing.', '2', '30p'), R10K, ('〰️ 1 kΩ resistor', 'Brown, black, red.', 'Turns the drain current into a voltage.', '1', '5p'), ('〰️ Two 220 Ω resistors', 'Red, red, brown.', 'A bigger load for the last step.', '2', '10p'), ('🥫 10 µF electrolytic capacitor, 10 V or more', 'The stripe marks −.', 'Smooths the PWM into a steady gate voltage.', '1', '10p')],
real=[
 ('Wire it', '<p>Unplug the USB. Touch something metal and earthed first, such as a radiator: static can punch through the gate.</p>' + table(['From', 'To'], [['Uno pin 9', '10 kΩ, one end'], ['10 kΩ, other end', 'gate, Uno A1 and the capacitor\'s +'], ['Capacitor − (stripe)', 'GND'], ['Uno 5V', '1 kΩ, one end'], ['1 kΩ, other end', 'drain and Uno A0'], ['Source', 'GND']]) + done('The capacitor\'s stripe is on GND.')),
 upload_first('deg-v5.ino', 9600, 'A smooth curve and two thresholds. Type the one from the line into the lab step of the unit.'),
 ('Measure its on-resistance', '<p>Unplug the USB. Take out the 1 kΩ and put the two 220 Ω resistors side by side (in parallel) in its place. Take the gate off row 8 and connect it to 5V. Plug in. Measure the 5V pin and then, on the meter\'s millivolt range, the voltage from drain to source.</p>' + answer('<p>Current = (5V pin − drain voltage) ÷ 110 Ω, about 45 mA. R = drain voltage ÷ current. 90 mV would be <strong>2 Ω</strong>.</p>', 'How do I work it out?') + done('A few ohms or less. The datasheet promises no more than 5 or 6 Ω.')),
],
safety=['Static electricity can kill a MOSFET\'s gate. Touch earthed metal first and don\'t handle the legs.', 'Leave the last step on for a minute at the most. Each 220 Ω resistor takes about 0.1 W and gets warm.'],
more=['Compare your two 2N7000s.', 'Test an IRLZ44N in the same way. Its threshold is lower than you\'d expect for such a big part.'],
challenges=['Warm the MOSFET with your fingers and run it again. Does the threshold go up or down?', 'Use your K and threshold to predict the on-resistance at 5 V, and compare it with what you measured.']))

# ---------------------------------------------------------------- unit 6
BUILDS.append(dict(
id='deg-v6', title='A solar inverter, simulated', meta='🎓 Year 1 · Devices, unit 6',
lede='Build a grid-connected inverter where nobody can get hurt: in LTspice. A few degrees of lead decide whether it feeds the grid or takes from it.',
does=['Turns 400 V DC into a 50 Hz wave by switching 10,000 times a second.', 'Pushes power into a 230 V grid.', 'Compares the simulation with P = V₁V₂ sin δ ÷ X.'],
howto_note=lesson(6) + ' Time: an hour and a half. Cost: nothing. Simulation only.',
partA='💻 In the simulator only',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>The inverter\'s wave and the grid\'s are both 230 V. Between them are 10 mH and 1 Ω. The inverter is 3.4° ahead. Work out X at 50 Hz, then the power from V₁V₂ sin δ ÷ X.</p>' + answer('<p>X = 2π × 50 × 0.01 = <strong>3.14 Ω</strong>. P = 52,900 × 0.0593 ÷ 3.14 = <strong>1.0 kW</strong>. The 1 Ω will take a bit off that.</p>') + done('A power in watts.')),
 LT_INSTALL,
 ('Look at the switching first', lt_run('deg-v6-grid.cir', 'grid.cir', ADD_TRACE + '<p>It takes a few seconds. Pick <strong>V(ref)</strong> and <strong>V(tri)</strong>, and zoom in on 1 ms by dragging a box. In a second graph (<strong>Plot Settings → Add Plot Pane</strong>), add <strong>V(br)</strong>.</p>') + done('Each time the sine is above the triangle, V(br) is +400 V. Below it, −400 V. Near the top of the sine it\'s on + for most of the time.')),
 ('Look at the current', '<p>Add <strong>I(Vgrid)</strong> in another pane.</p>' + done('A 50 Hz sine with a small, fast ripple on top. The coil has turned that violent square wave into something smooth.')),
 ('Read the power', LOG + done('<strong>watts</strong> is about 909 and <strong>amps</strong> is about 4.2. Type the watts into the lab step of the unit.') + why('Why not 1,000 W?', 'The 1 Ω changes the angle of the current and turns some power into heat. With complex numbers, I = (V₁ − V₂) ÷ (1 + j3.14), and that gives 904 W.')),
 ('Change the lead', '<p>Change <code>lead=3.4</code> to <strong>0</strong>, <strong>6</strong> and <strong>−3.4</strong>. Predict each power first.</p>' + answer(table(['Lead', 'Power'], [['0°', 'nearly 0 (about 30 W)'], ['3.4°', 'about 910 W'], ['6°', 'about 1,560 W'], ['−3.4°', 'about −900 W: it takes power from the grid']]), 'Check your answers') + done('You can make the power whatever you like by turning one small angle.')),
 ('Get the wave\'s height wrong', '<p>Put the lead back to 3.4 and change <code>m=0.8135</code> to <code>0.95</code>. Watch the amps as well as the watts.</p>' + answer('<p>The inverter\'s wave is now taller than the grid\'s. The power doubles, to about 1.9 kW, but the current triples, to about 12.4 A. Most of the extra current is out of step with the voltage: it\'s <strong>reactive</strong>. It heats the coil and does no work.</p>') + done('Three times the current for twice the power.')),
]),
why=[('Four switches in one line', 'V=V(rail)*(2*u(V(ref)-V(tri))-1)', 'u() is 1 when its input is above 0. So this gives +rail or −rail, as a real bridge of four MOSFETs does.'),
 ('How tall the wave is', '.param m=0.8135', '0.8135 × 400 V = 325 V, the peak of 230 V mains.'),
 ('A meter for watts', 'Bp power 0 V=V(g)*I(Vgrid)', 'A source whose voltage equals volts × amps. Its average over whole waves is the real power.')],
predict='how much power flows with a 3.4° lead? (About 0.9 kW.)',
parts=[('💻 LTspice', 'Free, for Windows and Mac.', 'The only place this circuit should ever exist.', '1', '£0')],
partB='📉 Part B: Watch the real grid',
real=[('See the balance live', '<p>Search the web for <strong>GB grid frequency live</strong>. The National Energy System Operator and several hobby sites show it. Watch it for ten minutes in the early evening.</p>' + done('It wanders between about 49.8 and 50.2 Hz. Each dip is the whole country using a little more than is being made.')),
 ('Measure it safely', '<p>Your phone can hear mains. Open a spectrum analyser app near a humming fridge or a transformer, and don\'t open or touch anything.</p>' + done('A peak at 100 Hz, twice the mains frequency, because the iron is pulled on both halves of the wave.'))],
safety=['Never connect anything you\'ve built to the mains. This lab is for the simulator only.', 'Solar panels on a roof, their inverters and the wiring are work for a registered electrician.'],
more=['Halve the coil and see what happens to the ripple.', 'Raise the triangle to 20 kHz: change <code>49.9u 49.9u 0.1u 100u</code> to <code>24.9u 24.9u 0.1u 50u</code>.'],
challenges=['Find the m and lead that give 1 kW with the smallest possible current.', 'Start the grid 180° out at t = 0, and find the peak current. Then add a switch that waits until the waves agree.']))

# ---------------------------------------------------------------- unit 7
BUILDS.append(dict(
id='deg-p2', title='Buck converter', meta='🎓 Year 1 · Devices, unit 7',
lede='Turn 12 V into 5 V and keep 94% of the power. Watch a coil fill and empty in LTspice, then measure what a £2 module really manages.',
does=['Shows the switch, the coil and the diode sharing the work.', 'Finds the ripple and the efficiency.', 'Compares a real module with the simulation and with a linear regulator.'],
howto_note=lesson(7) + ' Time: an hour and a half online, an hour with a module. Cost: £2–5.',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>12 V in, 5 V out at 1 A, 100 kHz and 47 µH. Work out the duty, how much the coil\'s current swings, and its highest and lowest values.</p>' + answer('<p>D = 5 ÷ 12 = <strong>0.42</strong>. Swing = 7 × 0.42 ÷ (47 µ × 100 k) = <strong>0.62 A</strong>. So from about <strong>0.69</strong> to <strong>1.31 A</strong>.</p>', 'Check your answers') + done('Four numbers.')),
 LT_INSTALL,
 ('Run it', lt_run('deg-p2-buck.cir', 'buck.cir', ADD_TRACE + '<p>Pick <strong>V(sw)</strong>. In a new pane (<strong>Plot Settings → Add Plot Pane</strong>), add <strong>I(L1)</strong>. Zoom in until you see three or four cycles.</p>') + done('While V(sw) is at 12 V, the current climbs in a straight line. While it\'s just below 0, the current falls. The line goes from about 0.68 to 1.33 A.')),
 ('Read the numbers', LOG + done('volts is about <strong>5.01</strong>, top and bottom are about <strong>21 mV</strong> apart, wattsin is about 5.31 and wattsout about 5.01.')),
 ('Work out the efficiency', '<p>Divide power out by power in. Where did the rest go?</p>' + answer('<p>5.01 ÷ 5.31 = <strong>94%</strong>. The missing 0.30 W: the diode takes most of it (about 0.35 V × 1 A for 56% of the time is 0.2 W). The switch and the coil share the rest.</p>') + done('A figure of about 94%, and you can name the worst part.')),
 ('Why is the duty 0.44?', '<p>The netlist says <code>D=0.44</code> and not 0.42. Change it to 0.417 and read the volts.</p>' + answer('<p>It falls to about 4.7 V. The formula leaves out the diode\'s drop and the resistances. A real converter measures its output and adjusts D by itself, thousands of times a second.</p>') + done('You can say what feedback is for.')),
 ('Make it cheaper, and worse', '<p>Change the coil to <code>10u</code>. Look at I(L1).</p>' + answer('<p>The swing would be nearly 3 A, on an average of 1 A. The current falls to zero and stops there for part of each cycle, since the diode won\'t let it go backwards. The rule Vout = D × Vin no longer holds, and the output climbs above 5 V.</p>') + done('The current\'s triangle has a flat part at zero.')),
]),
why=[('An ideal switch', '.model mosfet SW(Ron=50m Roff=1Meg Vt=2.5 Vh=0.5)', 'It stands for a MOSFET: 50 mΩ when on, almost nothing when off. It opens in an instant, so the switching loss of a real one is missing.'),
 ('Skip the start', '.tran 50n 4m 3m 50n', 'Simulate 4 ms but only keep the last one. By then the output has settled, and the averages mean something.')],
predict='what efficiency will the simulation show? (About 94%.)',
parts=[METER, ('🔁 Adjustable buck module (MP1584 or LM2596)', 'A small board with IN+, IN−, OUT+, OUT− and a tiny screw.', 'A finished converter to test.', '1', '£2–3'), ('🔌 12 V DC adapter, 1 A or more, with a screw-terminal plug', 'A sealed one with a CE or UKCA mark.', 'Power in.', '1', '£6–8'), ('〰️ Two 10 Ω resistors, 5 W', 'White ceramic blocks.', 'The load. In series they draw 0.25 A at 5 V, and side by side 1 A.', '2', '£1')],
real=[
 ('Set the output first', '<p>Connect 12 V to IN+ and IN− with <strong>nothing</strong> on the output. Meter on OUT+ and OUT−. Turn the tiny screw slowly until it reads 5.0 V. It may need many turns before anything changes.</p>' + done('It reads 5.0 V and stays there. Switch off.')),
 ('Measure at light load', '<p>Put both resistors in series (20 Ω) across the output. Measure the voltage in and out. For the current in, put the meter in the + input wire on its 10 A range.</p>' + done('About 0.25 A out. Efficiency = (Vout² ÷ 20) ÷ (Vin × Iin).')),
 ('Measure at full load', '<p>Switch off. Put the resistors side by side (5 Ω) and do it again. Be quick: they get hot.</p>' + done('Usually between 80 and 92%. Type it into the lab step of the unit. The module is warm and the resistors are hot: that\'s where the power is supposed to go.')),
],
safety=['The load resistors can reach over 100 °C at 1 A. Stand them on something that won\'t burn, and don\'t touch them.', 'Check + and − twice. Most of these modules die at once if the input is reversed.', 'Set the voltage before you connect anything you care about.'],
more=['Measure the efficiency at five loads and plot it. Where\'s the peak?', 'Compare it with a 7805: hold a finger near its tab at 0.25 A.'],
challenges=['Choose a converter for a prop that needs 5 V at 3 A from a 7.4 V battery, and defend your choice.', 'Turn the simulation into a boost converter, from 3.7 V to 5 V, by moving three parts.']))

# ---------------------------------------------------------------- unit 8
BUILDS.append(dict(
id='deg-v8', title='A tone on a beam of light', meta='🎓 Year 1 · Devices, unit 8',
lede='Put a slow tone on a fast carrier, send it across your desk with an LED, and find the two sidebands at the other end.',
does=['Makes an AM wave and shows its three frequencies.', 'Gets the tone back with a model of a crystal radio.', 'Sends and measures AM over light with one Arduino.'],
howto_note=lesson(8) + ' Time: an hour in Python, 45 minutes with parts. Cost: about £1 if you have an Uno.',
partA='🐍 Part A: See it in Python',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>A 500 Hz carrier of size 1 carries a 50 Hz tone with a depth of 0.5. Which frequencies does the wave contain, and how big is each?</p>' + answer('<p>450 Hz at 0.25, 500 Hz at 1, 550 Hz at 0.25. Nothing at 50 Hz.</p>') + done('Three frequencies and three sizes.')),
 py_run('deg-v8-am.py', done('Tall bars at 450, 500 and 550 Hz with sizes 0.25, 1.00 and 0.25. At 50 Hz: 0.00. After the detector, 50 Hz has a size of 0.35.')),
 ('What are the small bars?', '<p>There\'s 0.14 at 475 Hz, and yet nothing is being sent there. Why does it show up?</p>' + answer('<p>The recording is 0.1 s long, so only multiples of 10 Hz fit it exactly. 475 isn\'t one, so the test wave overlaps a little with its neighbours. It\'s called <strong>leakage</strong>, and you met its cause in Maths 1B. Change <code>N</code> to 1600 and look again.</p>') + done('With a longer recording the false bars shrink to 0.')),
 ('Turn it up too far', '<p>Change <code>DEPTH</code> to 1.0 and then to 1.5. Look at the detector\'s drawing.</p>' + done('At 1.0 the outline just touches zero. At 1.5 the bottom folds up again and makes a second bump, so what you\'d hear isn\'t the tone you sent.')),
 ('Pick another carrier', '<p>Change <code>CARRIER</code> to 1000. Predict where the three bars go, and change the range in the first loop so you can see them.</p>' + done('950, 1000 and 1050 Hz. The tone and the depth are the same. You\'ve just retuned a station.')),
]),
why=[('Multiplying makes new frequencies', '(1 + DEPTH * sin(tone)) * sin(carrier)', 'The 1 gives you the carrier. The product of two sines gives the two sidebands.'),
 ('A diode in one line', 's = max(s, 0)', 'Throw away the lower half. Without this, the average would be zero and there\'d be no tone to find.'),
 ('Quick up, slow down', '0.6 if s > smooth else 0.06', 'The capacitor fills quickly through the diode and leaks away slowly through a resistor.')],
predict='how big is the sideband at 450 Hz? (0.25, half of the depth.)',
parts=[UNO, BOARD, ('💡 Red LED', 'A bright one.', 'The transmitter.', '1', '10p'), ('👁️ Phototransistor (such as BPW85, TEPT4400 or L14G)', 'Looks like a clear LED. Check which leg is the collector.', 'The receiver. A light-dependent resistor is far too slow for this.', '1', '50p'), ('〰️ 220 Ω and 10 kΩ resistors', 'Red-red-brown, and brown-black-orange.', 'For the LED, and to turn the received light into a voltage.', '2', '10p')],
real=[
 ('Wire both ends', '<p>Unplug the USB. Point the LED at the phototransistor, about 2 cm apart.</p>' + table(['From', 'To'], [['Uno pin 9', '220 Ω, then the LED\'s long leg'], ['LED short leg', 'GND'], ['Uno 5V', 'phototransistor, collector'], ['Phototransistor, emitter', 'Uno A0, and 10 kΩ to GND']]) + done('The two parts face each other.')),
 upload_first('deg-v8.ino', 115200, 'A line about every second and a half. 500 Hz is the biggest, 450 and 550 Hz are about a quarter of it, and the depth is close to 0.50.'),
 ('Move it away', '<p>Move the LED back to 5 cm, then to 10 cm. Then block the beam with your hand.</p>' + done('All three sizes fall together and the depth stays near 0.5, until the noise takes over. Blocked, they\'re all close to 0.') + why('What if the depth is wrong?', 'If the receiver gets too much light it saturates at 5 V, and the tops are cut off. Move it back, or use a smaller resistor in place of 10 kΩ.')),
 ('Prove what the carrier is for', '<p>Shine a lamp on the receiver while it\'s running.</p>' + done('Mains lamps flicker at 100 Hz, but the readings at 450 to 550 Hz hardly move. You\'re listening where the room is quiet.')),
],
safety=['Don\'t look straight into a bright LED from close up.'],
more=['Send Morse code by turning the tone on and off.', 'Use an infrared LED and see how far you get.'],
challenges=['Send two tones at once on two carriers, and separate them at the other end. That\'s how radio stations share the air.', 'Send your voice: microphone module in, small speaker out. What limits the quality?']))
