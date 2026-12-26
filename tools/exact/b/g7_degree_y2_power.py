# Labs for the degree syllabus, Year 2: Power Electronics and Power Systems (app/js/degree-power.js).
# The netlists ran in ngspice, the Python programs were run, and the Uno sketches ran on a simulated ATmega328P (simavr)
# with the circuits modelled in code. Not checked on real parts. Mains voltages appear only in simulation.
from b.common import *
from b.g7_degree import done, why, UNO, BOARD, METER, upload_first, lt_run, ADD_TRACE, CURSOR, LT_INSTALL
from b.g7_degree_maths import py_run

BUILDS = []

def lesson(n): return f'Lab for <a href="degree.html#pow{n}">Power Electronics and Power Systems, unit {n}</a>.'
def answer(body, title='Check your answer'): return f'<details class="sc-why"><summary>{title}</summary>{body}</details>'
def finished(name, label='Show me the finished program'): return answer('<p>Try for at least twenty minutes first.</p>' + codebox(f'🐍 {name} (finished)', src(name)), label)
PC = ('💻 A browser, or Python 3', 'Nothing to install.', 'Where the program runs.', '1', '£0')
SPICE = ('💻 LTspice on a computer', 'Free.', 'Where the circuit runs.', '1', '£0')
NO_MAINS = "Mains voltage stays in the simulation. Never connect any of this to a socket, and never open a mains power supply: its capacitors can hold a deadly charge."
METER_AMPS = why("How do I measure current?", "Move the red lead to the 10 A socket and put the meter <strong>in line</strong>, so that the current flows through it. Move the lead back afterwards. A meter in its current socket is a short circuit if you put it across a battery.")

BUILDS.append(dict(
id='deg-q1', title='Design a 12 V to 5 V converter', meta='🎓 Year 2 · Power, unit 1',
lede='A linear regulator would burn 7 W to give you 5. A switch, a coil and a diode waste about a quarter of a watt.',
does=['Chooses duty, coil and capacitor from a specification.', 'Checks them in LTspice.', 'Measures a real module against a 7805.'],
howto_note=lesson(1) + ' Time: an hour in LTspice, 45 minutes with a module. Cost: about £2 for a module.',
partA='💻 Part A: Design and simulate',
sim=dict(kind='steps', steps=[
 LT_INSTALL,
 ('The specification', "<p>12 V in, 5 V out, 1 A, 100 kHz. The coil's current may rise and fall by 0.65 A. The output may ripple by 30 mV.</p><p>Find the duty, the coil and the capacitor.</p>" + answer("<p>Ideal duty: 5 ÷ 12 = 0.417. Coil: (12 − 5) × 0.417 × 10 µs ÷ 0.65 = <strong>45 µH</strong>, so 47 µH. Capacitor: 0.65 ÷ (8 × 100 kHz × 0.03) = 27 µF, if it were ideal. A real one's own resistance (ESR) decides: 40 mΩ × 0.65 A = 26 mV. Take <strong>220 µF</strong> with a low ESR.</p>") + done('Three values.')),
 ('Run it', lt_run('deg-q1-buck.cir', 'buck.cir', ADD_TRACE + "<p>Choose <strong>V(out)</strong>. Then add <strong>I(L1)</strong>.</p>" + CURSOR + done('5.00 V with about 26 mV of ripple. The coil\'s current runs between 0.68 and 1.32 A.'))),
 ('Why 0.44 and not 0.417?', answer("<p>While the switch is off, the current flows through the diode, which takes about 0.4 V. A little is lost in the switch and the coil too. The controller in a real chip finds the right duty by itself: it's a control loop.</p>") + done('A reason.')),
 ('How good is it?', "<p>The battery gives 0.440 A on average. Work out the efficiency.</p>" + answer("<p>5 W ÷ (12 × 0.440) = <strong>95%</strong>. A 7805 would manage 5 ÷ 12 = 42%, and get very hot.</p>") + done('Two percentages.')),
 ('A coil that\'s too small', "<p>Change <code>L=47u</code> to <code>L=10u</code>.</p>" + done("The current swings up to 2.7 A and falls to <strong>zero</strong> in each cycle, and the output rises to 5.8 V. When the coil runs dry, V<sub>out</sub> = D × V<sub>in</sub> no longer holds.")),
 ('Hardly any load', "<p>Put 47u back, and change the load from 5 to 500.</p>" + done('Nearly 9 V! Again the coil runs dry. That\'s why a converter with a fixed duty is dangerous, and why each real one has feedback.')),
]),
why=[('The duty in one place', '.param D=0.44 L=47u', 'Change it once at the top, and every line that uses it follows.'),
 ('The way round when the switch is open', 'D1 0 sw SCHOTTKY', "The coil's current can't stop at once. The diode gives it a path. Without it, the switch would be destroyed.")],
predict='how much heat does a 7805 make at 12 V in, 5 V and 1 A out? (7 W.)',
parts=[SPICE, METER, ('🔻 Buck module with a knob, MP1584 or LM2596', 'About 2 × 4 cm, with a small screw to set the voltage.', 'A finished converter.', '1', '£2'), ('🔲 7805 regulator', 'Three legs: in, ground, out.', 'For comparison.', '1', '50p'), ('🔋 9 to 12 V supply', 'A 12 V plug-in adapter with a barrel socket, or a 9 V block battery.', 'The input.', '1', '£5'), ('〰️ 47 Ω resistor, 1 W or more', 'Yellow, violet, black.', 'Takes about 0.1 A at 5 V.', '1', '20p')],
partB='🛠️ Part B: Measure a real one',
real=[('Set 5 V first', "<p>Supply to IN+ and IN−, and no load yet. Turn the screw until the output is 5.0 V.</p>" + why("Nothing happens when I turn it", "These screws have up to 25 turns. Keep going.") + done('5.0 V at the output.')),
 ('Measure four numbers', "<p>Connect the 47 Ω. Measure input voltage, input current, output voltage and output current.</p>" + METER_AMPS + done('Four numbers.')),
 ('Work out the efficiency', done('Output power ÷ input power: usually 80 to 90%. At this small load the chip\'s own appetite counts.')),
 ('The same with the 7805', "<p>Legs, with the writing towards you: in, ground, out.</p>" + done('Input and output current are nearly equal. About 40% at 12 V. It gets warm: 0.7 W.')),
 ('Compare', "<p>Which one do you take for a badge that runs from a 9 V battery? And for a microphone amplifier?</p>" + answer("<p>The buck for the badge, since it runs about twice as long. The 7805 for the microphone: it's quiet, while each switching converter leaves ripple.</p>") + done('Two choices with reasons.'))],
safety=[NO_MAINS, 'Check + and − before you connect a module. Most of them die at once if they\'re reversed.', 'The resistor and the 7805 can get hot.'],
more=['Look at the output with your Uno as a scope. Can you see ripple?', 'Open a dead USB car charger, unplugged: find the coil, the chip and the diode.'],
challenges=['Design it for 500 kHz. How small may the coil get?', 'Replace the diode with a second switch. How much efficiency do you gain, and what must never happen?']))

BUILDS.append(dict(
id='deg-q2', title='Get 5 V out of two AA cells', meta='🎓 Year 2 · Power, unit 2',
lede='Three volts go in, five come out. Nothing is free: the cells pay with current. And if you ask for too much, everything collapses.',
does=['Raises 3 V to 5 V with a coil.', 'Shows why more duty isn\'t always more voltage.', 'Draws the efficiency of a module at four loads.'],
howto_note=lesson(2) + ' Time: 45 minutes in LTspice, an hour with a module. Cost: about £2.',
partA='💻 Part A: Simulate a booster',
sim=dict(kind='steps', steps=[
 ('Predict', "<p>3 V in, 5 V and 200 mA out. Which duty, if nothing were lost? What current do the cells give at 90% efficiency?</p>" + answer("<p>D = 1 − 3 ÷ 5 = <strong>0.40</strong>. 1 W ÷ 0.9 ÷ 3 V = <strong>0.37 A</strong>, nearly twice the output.</p>") + done('Two numbers.')),
 ('Run it', lt_run('deg-q2-boost.cir', 'boost.cir', ADD_TRACE + "<p>Choose <strong>V(out)</strong> and <strong>I(L1)</strong>.</p>" + done('5.2 V, and 0.25 to 0.54 A in the coil. The duty had to be 0.47: diode and resistances cost something.'))),
 ('Turn it up', "<p>Try D = 0.6, 0.7, 0.8, 0.9 and 0.95. Note V(out) and the cells' current, I(V1).</p>" + answer(table(['D', 'V out', 'Cells give'], [['0.6', '6.8 V', '0.68 A'], ['0.7', '8.8 V', '1.2 A'], ['0.8', '11.9 V', '2.4 A'], ['0.9', '15.5 V', '6.2 A'], ['0.95', '12.8 V', '10 A']])) + done("From 0.9 to 0.95 the output <strong>falls</strong>, and the current is monstrous. A controller that only thinks “more duty” would get stuck there. So real chips limit it.")),
 ('Old batteries', "<p>D = 0.47 again, and <code>RBAT=1</code>, as in tired cells.</p>" + done('4.6 V. Work out what the resistance eats: 0.35² × 1 = 0.12 W.')),
 ('Take the load away', "<p>Change the load from 25 to 2500.</p>" + done('More than 11 V, and still climbing. Never run a booster without feedback and without a load.')),
]),
why=[('Fill, then add', 'S1 sw 0 g 0 FET', "Switch closed: the coil hangs across the cells and its current grows. Switch open: the coil's own voltage adds to that of the cells."),
 ('One way only', 'D1 sw out SCHOTTKY', "While the switch is closed, the diode keeps the output from running back to ground.")],
predict='the output needs 0.2 A at 5 V. What do two cells give at 80% efficiency? (0.42 A.)',
parts=[SPICE, METER, ('🔺 MT3608 step-up module', 'About 2 × 4 cm, with a screw for the voltage.', 'A finished booster.', '1', '£1.50'), ('🔋 Holder with two AA cells', 'Fresh ones.', 'The input.', '1', '£2'), ('〰️ Resistors of 1 kΩ, 220 Ω, 100 Ω and 47 Ω', 'The last one at least 1 W.', 'Four loads: 5, 23, 50 and 106 mA.', '4', '40p')],
partB='🛠️ Part B: Efficiency of a real one',
real=[('Set it', "<p>Cells to IN+ and IN−. Put the 1 kΩ on the output, so that it's never without a load. Turn the screw until you have 5.0 V.</p>" + why("It stays at the cells' voltage", "Turn the screw anticlockwise, perhaps 10 to 20 turns.") + done('5.0 V from 3 V.')),
 ('Measure at four loads', "<p>Measure input voltage and current for each resistor.</p>" + why("Input current", "Put the meter in line with the cells, in its 10 A socket. Its lower ranges have too much resistance and spoil the result.") + done('Four rows with V, I and power.')),
 ('Draw the curve', "<p>Efficiency against output current.</p>" + done('Poor at 5 mA, since the chip feeds itself first. Best somewhere in the middle, at 85 to 93%.')),
 ('How long do the cells last?', "<p>An AA cell holds about 3 Wh at low current. How many hours at 100 mA out?</p>" + answer("<p>Two cells: 6 Wh. 0.5 W ÷ 0.88 = 0.57 W. About <strong>10 hours</strong>, a bit less as their voltage falls and the current rises.</p>") + done('A number, and what it depends on.'))],
safety=['Set the voltage before you connect anything of value. These modules go up to 28 V.', "Never short AA cells. Don't put cells in backwards."],
more=['Watch the input current while the cells run down. It climbs: the converter holds the power constant.', 'Find the booster in a USB power bank\'s data: 3.7 V in, 5 V out.'],
challenges=['An LED torch with one AA cell: which current do you need, and where does the booster stop?', 'Write a controller for the simulation that never goes above D = 0.7.']))

BUILDS.append(dict(
id='deg-q3', title='Put a small transformer through its paces', meta='🎓 Year 2 · Power, unit 3',
lede='Two coils that never touch. One hands the other its voltage, its load, and nothing at all that stands still.',
does=['Simulates a 10:1 transformer.', 'Shows how a load looks from the other side.', 'Tests a real audio transformer from 50 to 2,000 Hz.'],
howto_note=lesson(3) + ' Time: 45 minutes in LTspice, 45 with parts. Cost: about £2 if you have an Uno.',
partA='💻 Part A: Simulate one',
sim=dict(kind='steps', steps=[
 ('Predict', "<p>10:1, with 8 Ω on the secondary. What does the source see? With 1 V behind 1 kΩ, what's the voltage at the primary and at the secondary?</p>" + answer("<p>8 × 10² = <strong>800 Ω</strong>. Primary: 800 ÷ 1,800 = <strong>0.44 V</strong>. Secondary: a tenth, <strong>44 mV</strong>.</p>") + done('Three numbers.')),
 ('Run it', lt_run('deg-q3-transformer.cir', 'transformer.cir', ADD_TRACE + "<p>Choose <strong>V(p)</strong> and <strong>V(q)</strong>. The scale is in dB: 0.44 V is −7 dB, and 44 mV is −27 dB.</p>" + CURSOR + done('Flat in the middle, falling below about 100 Hz.'))),
 ('Take the load off', "<p>Change <code>RLOAD q 0 8</code> to <code>1MEG</code>.</p>" + done('The primary goes up to nearly 1 V, or 0 dB, and the secondary to 0.1 V, or −20 dB. Now the source sees almost nothing.')),
 ('Why does it fail at low frequencies?', answer("<p>The primary is a coil of 1 H. At 50 Hz it has 2πfL = 314 Ω, which sits beside the load and shorts the signal. At 0 Hz it's only a wire. That's why a transformer never passes a steady voltage.</p>") + done('A reason with a number.')),
 ('A bad coupling', "<p>Put 8 back and change 0.999 to 0.95.</p>" + done('Now the top end falls as well: at 100 kHz hardly anything is left. The field that misses the second coil acts like a coil in series. It\'s called leakage.')),
]),
why=[('Two coils become one part', 'K1 L1 L2 0.999', "99.9% of each coil's field also goes through the other. The ratio of turns is √(L1 ÷ L2) = √100 = 10."),
 ('Uneven sampling again', 'delayMicroseconds(random(150));', 'You met this trick with the filter: uneven gaps give the true RMS at any frequency.')],
predict='600 Ω hang on a 1:1 transformer. What does the source see? (600 Ω plus the resistance of the windings.)',
parts=[SPICE, UNO, BOARD, METER, ('🔁 Audio transformer 600 Ω : 600 Ω', 'A 2 cm cube with 4 or 6 legs, often called “EI14 600:600”. Not a mains transformer!', 'The thing you test.', '1', '£1.50'), ('〰️ Two 1 kΩ, one 470 Ω, one 560 Ω or 620 Ω', 'Any 5% ones.', 'Middle point, source and load.', '4', '20p'), ('🥫 100 µF capacitor', 'The stripe marks −.', 'Holds the middle point steady.', '1', '15p')],
partB='🛠️ Part B: A real one',
real=[('Find the windings', "<p>Measure the resistance between the legs.</p>" + why("Six legs?", "Then each side has a leg in the middle of its winding, with half of the resistance to each end. Leave it free for now.") + done('Two groups of legs with about 30 to 100 Ω inside a group, and no connection between the groups.')),
 ('Wire it', "<p>Unplug the USB. M is the middle point.</p>" + table(['From', 'To'], [['Uno 5V', '1 kΩ, to M'], ['M', '1 kΩ to GND, and 100 µF to GND (stripe to GND)'], ['Uno 9', '470 Ω, to the primary\'s first end and to A0'], ["Primary's other end", 'M'], ["Secondary's first end", 'Uno A1'], ["Secondary's other end", 'M']]) + done('A0 and A1 rest near 2.5 V.')),
 upload_first('deg-q3.ino', 115200, 'A table with six frequencies, again and again.'),
 ('Read it', done('The ratio is close to 1 above 200 Hz. At 50 Hz both voltages drop, since the primary now shorts the source.')),
 ('Put a load on it', "<p>560 Ω or 620 Ω across the secondary.</p>" + done('Both voltages drop, and the ratio goes to about 0.8: the windings\' own resistance takes a share.')),
 ('Work backwards', "<p>From the primary\'s voltage with and without load, work out what the source sees.</p>" + answer("<p>With 2.4 V behind 495 Ω (the resistor and the Uno's pin) and 1.42 V at the primary, 0.98 V stay on the resistor. So 2.0 mA flow, and 1.42 V ÷ 2.0 mA = <strong>720 Ω</strong>. That's 600 Ω for the load and about 120 Ω for the two windings.</p>") + done('A number a bit above your load resistor.')),
 ('Try the middle leg', "<p>If you have six legs, move A1 to the middle leg of the secondary.</p>" + done('Half of the voltage.'))],
safety=[NO_MAINS, "Don't put a steady voltage on a winding for long. It's only a thin wire, and it gets hot."],
more=['Send music through it. The bass is missing on a cheap one.', 'Find out why a phone charger can be so small: at 100 kHz, a transformer needs a tiny core.'],
challenges=['Work out L1 from the drop at 50 Hz.', 'Use it to break a ground loop between a laptop and a loudspeaker.']))

BUILDS.append(dict(
id='deg-q4', title='Three phases, and the point where they meet', meta='🎓 Year 2 · Power, unit 4',
lede='Three sines, a third of a turn apart. Their sum is nothing at all, which saves half of the copper in every pylon.',
does=['Works out neutral currents, line voltages and power.', 'Shows what a broken neutral does.', 'Makes three slow phases with an Uno, at 5 V.'],
howto_note=lesson(4) + ' Time: an hour. Cost: about £1 if you have an Uno.',
partA='🐍 Part A: At 230 V, in Python only',
sim=dict(kind='steps', steps=[
 ('Predict', "<p>Three heaters of 23 Ω, each between one phase and the neutral. How much flows in each, and how much in the neutral?</p>" + answer("<p>10 A in each. In the neutral: <strong>0</strong>.</p>") + done('Two numbers.')),
 py_run('deg-q4-phases.py', done('230 V for each phase. The neutral and the voltage between two lines are still 0.')),
 ('TODO 1: the neutral', done('0 A with equal loads, 5 A with one half-size load, 10 A with only one load.')),
 ('TODO 2: between two lines', done('398 V. That\'s the “400 V” on three-phase plugs: √3 × 230.')),
 ('Look at the power', done('6,900 W at each moment. One phase alone pulses 100 times a second. Three together push evenly, so big motors run smoothly.')),
 ('The neutral breaks', "<p>Read the next table.</p>" + done('The small load gets 329 V. A TV made for 230 V would burn out. This happens in real streets, and it\'s why the neutral never gets a fuse of its own.')),
 ('Star or delta?', done('Three times the power in delta. Large motors start in star to be gentle on the grid, and then change to delta.')),
 ('Compare', finished('deg-q4.py') + done('Two very short lines.')),
]),
why=[('A sine is an arrow', 'cmath.rect(volts, math.radians(degrees))', 'You know this from the first year. Three arrows at 0, −120 and +120 degrees form a closed triangle, so they add up to zero.'),
 ('A third of a turn', 'turn - i / 3.0', 'The same sine three times, with each one a third later.')],
predict='only two of three equal heaters are on. What flows in the neutral? (As much as in one phase.)',
parts=[PC, UNO, BOARD, METER, ('〰️ Three 1 kΩ and three 10 kΩ resistors', 'Brown-black-red and brown-black-orange.', 'Smoothing, and the load in a star.', '6', '30p'), ('🥫 Three 10 µF capacitors', 'The stripe marks −.', 'Turn fast pulses into slow waves.', '3', '30p')],
partB='🛠️ Part B: Three phases at 5 V',
real=[('Wire it', "<p>Unplug the USB. You can also do this in Tinkercad.</p>" + table(['From', 'To'], [['Uno 9', '1 kΩ, to node a. Node a: 10 µF to GND, and A0'], ['Uno 10', '1 kΩ, to node b. Node b: 10 µF to GND, and A1'], ['Uno 11', '1 kΩ, to node c. Node c: 10 µF to GND, and A2'], ['Nodes a, b and c', 'each through 10 kΩ to one common point, the star'], ['Star', 'Uno A3']]) + done('The stripes of the capacitors go to GND.')),
 upload_first('deg-q4.ino', 115200, 'Three letters weave past each other, and a star that stands still in the middle.'),
 ('Look at the star', done('It stays at 2.50 V, though everything around it moves. A wire from there to a 2.5 V “neutral” would carry nothing.')),
 ('Take one load away', "<p>Pull out the 10 kΩ of phase c.</p>" + done('The star begins to swing: it\'s now half way between a and b.')),
 ('Measure two lines', "<p>Put the meter between nodes a and b, on DC, and watch for half a minute.</p>" + answer("<p>Each phase swings by ±1.96 V. Between two of them it's √3 times that: <strong>±3.4 V</strong>.</p>", 'What should you get?') + done('The largest reading is near 3.4 V, a little less because of the resistors.'))],
safety=[NO_MAINS],
more=['Raise the speed to 5 turns a second. Why does the plot get flatter?', 'Look for the three wires on the next pylon. The thin fourth one on top is against lightning.'],
challenges=['Add a third harmonic to each phase. What happens at the star?', 'Rebuild it in delta: 10 kΩ from a to b, b to c, c to a.']))

BUILDS.append(dict(
id='deg-q5', title='A field that turns', meta='🎓 Year 2 · Power, unit 5',
lede='Three coils that stand still make a magnet that spins. A compass needle follows it, and so does every washing machine and lift.',
does=['Adds three coils\' fields into one turning arrow.', 'Works out how a motor\'s torque depends on its slip.', 'Turns a compass needle with three hand-wound coils.'],
howto_note=lesson(5) + ' Time: 45 minutes in Python, two hours with parts. Cost: about £10 if you have an Uno.',
partA='🐍 Part A: Field and slip',
sim=dict(kind='steps', steps=[
 ('Draw it', "<p>Three coils at 0°, 120° and 240°. The currents are 1, −0.5 and −0.5. Draw the three arrows and add them.</p>" + answer("<p>An arrow of length <strong>1.5</strong> at 0°. A negative current turns its coil's arrow round.</p>") + done('One arrow.')),
 py_run('deg-q5-field.py', done('The currents are there. The field and the slip are 0.')),
 ('TODO 1: add the arrows', "<p>Each coil pushes along its own direction.</p>" + done('Always 1.50 long, and its angle follows the time: 0, 45, 90 …')),
 ('Swap two wires', done('With b and c swapped, the field turns backwards (315° in place of 45°). That\'s how an electrician reverses a big motor.')),
 ('TODO 2: the slip', "<p>How far the rotor falls behind the field, as a part of the field's speed.</p>" + done('1.00 at standstill, 0.05 at 1,425 rpm, and 0.00 at 1,500.')),
 ('Read the torque', "<p>Why is it zero at 1,500 rpm? And why does it turn negative above?</p>" + answer("<p>If the rotor runs as fast as the field, no flux changes in its bars, so there's no current and no force. Driven faster than the field, it brakes and sends power back: many wind turbines work like that.</p>") + done('The peak is near 1,050 rpm, with 1.07 Nm. It starts with 0.63.')),
 ('Compare', finished('deg-q5.py') + done('Two lines.')),
]),
why=[('Three currents from one angle', 'turn - place / 3.0', 'All three pins play the same sine, a third of a turn apart.'),
 ('Which way round?', '(3 - i) % 3', '0, 1, 2 becomes 0, 2, 1. Two phases swap places, and the field turns the other way.')],
predict='a motor for 50 Hz with 4 poles: what\'s written on its plate, 1,500 rpm or 1,430? (About 1,430. The difference is the slip.)',
parts=[UNO, BOARD, ('🔲 L293D motor driver', '16 legs, notch at leg 1.', 'Three of its four halves drive the coils.', '1', '£2'), ('🧵 Enamelled copper wire, 0.3 mm', 'About 15 m.', 'The coils.', '1', '£4'), ('🔩 Three steel bolts, M6 × 40', 'With nuts.', 'Iron cores make the field much stronger.', '3', '£1'), ('〰️ Three 47 Ω resistors, ½ W, and a 10 kΩ potentiometer', 'Yellow-violet-black.', 'Limit the current; the knob sets the speed.', '4', '£1'), ('🔋 4×AA holder with batteries', '6 V.', 'Feeds the coils.', '1', '£3'), ('🧭 Small compass', 'Any cheap one with a needle.', 'The rotor.', '1', '£2')],
partB='🛠️ Part B: Turn a needle',
real=[('Wind three coils', "<p>100 turns of wire on each bolt, all in the <strong>same</strong> direction. Mark each start with tape. Scrape the varnish off the ends.</p>" + done('Three coils with about 1 Ω each.')),
 ('Set them up', "<p>Stand the bolts at the corners of a triangle on cardboard, lying flat with their heads towards the middle, 120° apart. The compass goes in the middle, about 2 cm from each head.</p>" + done('It looks like a Mercedes star with a compass in it.')),
 ('Wire it', "<p>Batteries out, USB unplugged. L293D with the notch on the left: legs 1 to 8 at the bottom, 16 to 9 on top.</p>" + table(['From', 'To'], [['Uno 9, 10, 11', 'legs 2, 7, 10 (inputs 1, 2, 3)'], ['Legs 3, 6, 11 (outputs 1, 2, 3)', 'each through 47 Ω to the start of one coil'], ['The three ends of the coils', 'joined together, and to nothing else'], ['Legs 1, 9, 16', 'Uno 5V (both enables, and the chip\'s supply)'], ['Leg 8', 'battery +'], ['Legs 4, 5, 12, 13', 'battery − and Uno GND'], ['Potentiometer', 'ends to 5V and GND, middle to A0']]) + done('The star point of the coils floats. It needs no fourth wire: you know why.')),
 upload_first('deg-q5.ino', 115200, 'Turns a second and the angle of the field.'),
 ('Start slowly', "<p>Turn the knob a little away from the middle.</p>" + why("It only trembles", "One coil is probably the wrong way round. Swap its two ends, one coil at a time, until the needle runs smoothly.") + done('The needle turns evenly with the field.')),
 ('How fast can it go?', "<p>Turn up slowly. Then try to start at full speed.</p>" + done('At some speed it loses the field and only shakes. It has weight and can\'t jump to full speed. A real synchronous motor has the same problem.')),
 ('Reverse it', "<p>Join pin 7 to GND.</p>" + done('It turns the other way.'))],
safety=['The resistors get warm. Stop after a few minutes to let them cool.', NO_MAINS, 'A compass may keep a wrong direction after this. Don\'t use it on a walk.'],
more=['Replace the compass by a small magnet on a thread.', 'Look at a brushless fan or a drone motor: three wires, and the same idea.'],
challenges=["Put a light aluminium cup on a needle point in the middle. Will it start to turn? (That would be a true induction motor. It needs much more current than this.)", 'Measure the position with a Hall sensor, and switch the coils by it. Now it can\'t fall out of step.']))

BUILDS.append(dict(
id='deg-q6', title='Run a power grid', meta='🎓 Year 2 · Power, unit 6',
lede='Two power stations, one town and three lines. Keep the lights on while the voltage sags and a line falls out.',
does=['Solves the voltages of a small grid by guess and correct.', 'Lifts a low voltage with capacitors.', 'Handles a failed line without overloading the others.'],
howto_note=lesson(6) + ' Time: an hour. Cost: nothing, or £1 for resistors.',
partA='🐍 Part A: The control room',
sim=dict(kind='steps', steps=[
 py_run('deg-q6-grid.py', done('Three cases with voltages. All flows are 0 MW.')),
 ('TODO 1: the power in a line', "<p>Power is the voltage times the <strong>conjugate</strong> of the current.</p>" + done('Case 1: 57.7 MW from A to C, 65.0 MW from B to C, and 2.9 MW lost.')),
 ('Look at the town', "<p>What's its voltage in case 1 and in case 2? What changed?</p>" + answer("<p>0.919, and with capacitors 0.979. The lines no longer carry the 60 MVAr. That alone saves 1.1 MW of heat.</p>") + done('Two voltages. The law allows about ±6 to 10%, so 0.919 is close to trouble.')),
 ('A line fails', "<p>Read case 3.</p>" + done('B to C carries 125% of its limit. After some minutes it sags into a tree or switches itself off, and the town goes dark.')),
 ('TODO 2: save the town', "<p>Write case 4 with the failed line. Nothing may be above 100%. You may change what station B makes, the capacitors, and the town's load. Try station B first.</p>" + answer("<p>Station B and capacitors can't help: 120 MW must go through a line for 100. Only <strong>less load</strong> does it, or power made in the town itself. The finished program switches off a fifth.</p>", 'Stuck? A hint') + done('The line is at 98%, and the voltage at 0.98.')),
 ('What would a planner do?', "<p>Name two ways to survive this without switching anyone off.</p>" + answer("<p>A second line, or a battery in the town that gives 25 MW for an hour. Planners call the rule “N − 1”: any one thing may fail.</p>") + done('Two ideas and what they\'d cost.')),
 ('Compare', finished('deg-q6.py') + done('One line for the power, and one for the plan.')),
]),
why=[('Guess, correct, repeat', 'for _ in range(500):', "The current depends on the voltage, and the voltage on the current. So you start with 1.0 everywhere and correct until nothing changes. This is called Gauss-Seidel."),
 ('Everything “per unit”', '0.03 + 0.15j', '1.0 is full voltage and 100 MW. Then the same numbers work for a village and for a country.')],
predict='the town\'s voltage is low. What helps: more power from B, or capacitors in the town? (Capacitors.)',
parts=[PC, BOARD, METER, ('🔋 Two holders with 3×AA cells', '4.5 V each.', 'The two power stations.', '2', '£4'), ('〰️ Resistors: two 100 Ω, one 47 Ω, one 330 Ω, one 1 kΩ', 'Any 5% ones.', 'Lines and loads.', '5', '30p')],
partB='🛠️ Part B: A grid on a breadboard',
real=[('Predict first', "<p>Stations A and B are 4.5 V each. Line A to C: 100 Ω. Line B to C: 47 Ω. The town C: 330 Ω to ground. Find the voltage at C.</p>" + answer("<p>(4.5 ÷ 100 + 4.5 ÷ 47) ÷ (1 ÷ 100 + 1 ÷ 47 + 1 ÷ 330) = 0.1407 ÷ 0.0343 = <strong>4.10 V</strong>.</p>") + done('A voltage.')),
 ('Build it', "<p>Join both minus poles. Build the three resistors.</p>" + done('Within 0.1 V of your prediction.')),
 ('Who gives how much?', "<p>Measure the voltage across each line, and work out its current.</p>" + done('About 4 mA from A and 8.5 mA from B. The better line carries more, whether you want it or not.')),
 ('A line fails', "<p>Pull out the 47 Ω.</p>" + done('C falls to 3.5 V. A gives all of it now.')),
 ('A new factory', "<p>Put the 47 Ω back and add 1 kΩ, and then 100 Ω, from C to ground.</p>" + done('Hardly any change, and then a clear dip to about 3.2 V.'))],
safety=[NO_MAINS],
more=['See the real grid live: National Grid publishes the frequency and where the power comes from, minute by minute.', 'Give the town a solar panel at noon: a negative load. What happens to its voltage?'],
challenges=['Add a fourth node.', 'Let the program find the cheapest mix of A and B that keeps all limits.']))
