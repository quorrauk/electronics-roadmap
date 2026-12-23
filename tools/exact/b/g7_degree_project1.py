# Labs for the degree syllabus, Year 1: Electronics Design Project 1 (app/js/degree-project1.js).
# The finder and the rover's program were run on a simulated ATmega328P (simavr), the rover in a simulated
# 2 m arena. The Python plan was run 200 times. Nothing here has been built from real parts yet.
from b.common import *
from b.g7_degree import done, why, UNO, BOARD, upload_first
from b.g7_degree_maths import py_run

BUILDS = []

def lesson(n): return f'Lab for <a href="degree.html#dp1{n}">Electronics Design Project 1, stage {n}</a>.'
def answer(body, title='Check your answer'): return f'<details class="sc-why"><summary>{title}</summary>{body}</details>'
def finished(name, label='Show me a finished one'): return answer('<p>This is one way that works, not the only way. Try yours first.</p>' + codebox(f'⌨️ {name}', src(name)), label)

IRLED = ('🔦 Four infrared LEDs, 940 nm', 'They look clear or bluish. Long leg +, short leg −.', 'The beacons.', '4', '£1')
PHOTO = ('👁️ Infrared phototransistor, 940 nm, in a black case', 'The black case lets infrared through and keeps room light out. Look up which leg is the collector.', 'The rover\'s eye.', '1', '50p')

BUILDS.append(dict(
id='deg-r1', title='Invisible beacons and a finder', meta='🎓 Year 1 · Design project, stage 3',
lede='The riskiest part of the project, tested first: four beacons that nobody can see, and a sensor that knows which is which.',
does=['Four infrared LEDs flash at 400, 500, 600 and 800 Hz.', 'One sensor measures the strength of all four at once.', 'It says “nothing sure” sooner than give a wrong name.'],
howto_note=lesson(3) + ' Time: two hours. Cost: about £3, and one Uno (two make it easier).',
partA='📐 Part A: Decide on paper',
sim=dict(kind='steps', steps=[
 ('Pick four rates', '<p>You take 4,000 samples a second, 200 at a time. Choose four rates below 2,000 Hz. Each must be a multiple of 20 Hz, and none may be hit by another\'s 3rd harmonic.</p>' + answer('<p>This page uses <strong>400, 500, 600 and 800 Hz</strong>. Their 3rd harmonics are 1,200, 1,500, 1,800 and 2,400 Hz (which folds back to 1,600). None of them is one of the four.</p><p>If yours are different and pass the same check, use yours.</p>') + done('Four rates, and a line of working for each.')),
 ('Work out the LED resistor', '<p>An infrared LED drops about 1.2 V. An Uno pin should give no more than 20 mA. Choose the resistor.</p>' + answer('<p>(5 − 1.2) ÷ 0.02 = 190 Ω, so <strong>220 Ω</strong>. That gives 17 mA.</p>') + done('A value, and the current that it gives.')),
 ('Plan the detector', '<p>How do you find out how much 400 Hz there is in 200 numbers? You did this in Maths 1B.</p>' + answer('<p>Multiply the samples by a 400 Hz sine and add them all up. Do the same with a cosine. Then take √(s² + c²). Repeat for each rate.</p>', 'Remind me') + why('Why is a sine table faster?', 'An Uno needs about a tenth of a millisecond for one sin(). All four rates need 1,600 of them, so 160 ms. With a table of 40 whole numbers it\'s down to a few.') + done('Four lines of plan in your own words.')),
]),
why=[('Every 250 µs, exactly', 'next += 250;', 'The time of each sample is counted from the last planned time, and not from when it happened to finish. So small delays don\'t add up.'),
 ('A quarter turn', 'wave[(turn + 10) % 40]', 'A cosine is a sine that started a quarter of a turn earlier. 40 steps make a full turn, so that\'s 10 steps, and one table does both jobs.'),
 ('Not sure? Say so.', 'if (r != best && strength[r] > strength[best] / 2) return 0;', 'If two beacons are nearly as strong as each other, a name would be a guess.')],
predict='how much of a 100 Hz lamp flicker shows up at 400 Hz? (None: 100 Hz fits a whole number of times into 50 ms.)',
parts=[UNO, BOARD, IRLED, PHOTO, ('〰️ Four 220 Ω and one 10 kΩ resistor', 'Red-red-brown, and brown-black-orange.', 'For the LEDs, and for the sensor.', '5', '20p')],
real=[
 ('Wire the finder and one beacon', '<p>Unplug the USB. Point the LED at the sensor, about 10 cm apart.</p>' + table(['From', 'To'], [['Uno pin 3', '220 Ω, then the infrared LED\'s long leg'], ['LED short leg', 'GND'], ['Uno 5V', 'phototransistor, collector'], ['Phototransistor, emitter', 'Uno A0, and 10 kΩ to GND']]) + done('They face each other. Look at the LED through a phone\'s front camera: many can see infrared as a faint purple.')),
 ('Write your finder', '<p>Send each rate in turn from pin 3 with <code>tone(3, rate)</code>, listen, and print the four strengths.</p>' + finished('deg-r1.ino') + done('Four lines, each with one strong number and three close to 0. The fifth line, with the LED off, says “nothing sure”.')),
 ('Now all four beacons', '<p>If you have a second Uno, put this on it, with an LED and a 220 Ω resistor on each of pins 3, 4, 5 and 6. Use long wires, so that you can put them in different places. In the finder set <code>SELF_TEST</code> to false.</p>' + codebox('⌨️ deg-r1-beacon.ino', src('deg-r1-beacon.ino')) + why('Could a 555 do it?', 'Its resistors and capacitor are each a few per cent out, so 400 Hz may be 380 or 420. The finder wants it within about 10 Hz. You could trim each one with a potentiometer. That\'s a fair choice too, if you write down why.') + done('It names each beacon that you point it at.')),
 ('Measure strength against distance', '<p>Take readings at 10, 15, 20, 30, 50, 75 and 100 cm. Plot strength against 1 ÷ distance².</p>' + done('A straight line in the middle. Near the sensor it bends down, and far away it disappears into the noise. You now know your range.')),
 ('Try to fool it', '<p>Room lights on. A lamp close by. Two beacons side by side. The sun. A TV remote.</p>' + done('A list in your notebook of what fools it and what doesn\'t. Put a 3 cm tube of black paper round the sensor and try again.')),
],
safety=['17 mA through a small infrared LED is weak, but you can\'t see it and won\'t blink. Don\'t hold it close to your eye.'],
more=['Run the beacons from a USB power bank.', 'Try 100 ms of listening in place of 50. How much further can you hear?'],
challenges=['Make an eight-beacon version. Which rates would you choose?', 'Send a short message by switching the beacon on and off.']))

BUILDS.append(dict(
id='deg-r2', title='The beacon rover', meta='🎓 Year 1 · Design project, stage 4',
lede='Write a search plan, let it fail two hundred times in a simulated arena, make it good, and then put it on wheels.',
does=['Looks all round and turns towards the strongest beacon it hasn\'t found.', 'Drives part of the way, then looks again.', 'Stops near it and flashes its number.'],
howto_note=lesson(4) + ' Time: a weekend. Cost: about £25, on top of the beacons.',
partA='🐍 Part A: Plan it in a simulated arena',
sim=dict(kind='steps', steps=[
 py_run('deg-r2-arena.py', done('“Found all three in 34 of 200 runs”. That\'s what driving about blindly gets you.')),
 ('Read the rules', '<p>Your plan may only use <code>rover.turn()</code>, <code>rover.drive()</code>, <code>rover.look()</code>, <code>rover.found</code> and <code>rover.time</code>. Reading <code>rover.x</code> or <code>rover.beacons</code> is cheating: a real rover doesn\'t know those.</p>' + done('You can say what each one costs in seconds.')),
 ('Draw your plan', '<p>Boxes and arrows on paper. What does it do when it sees nothing? When does it look again? What if it drives past?</p>' + done('Each box has a way out, even when things go wrong.')),
 ('Write it', '<p>Replace <code>plan()</code>. Start small: look all round, turn to the strongest, drive.</p>'
   + answer('<p>Go 70% of the way and look again. Turns and drives are a few per cent out, and a short last stretch keeps the error small. Distance comes from the brightness: √(100,000 ÷ strength).</p>', 'Stuck below 100? A hint')
   + answer('<p>Going round in circles usually means that it stops just short, over and over. Always drive a little <strong>further</strong> than you think.</p>', 'Stuck near 180? Another hint') + done('At least 180 of 200 runs find all three. That\'s requirement R1.')),
 ('Compare', finished('deg-r2-plan.py') + '<p>This one finds all three in 200 of 200 runs, typically in 36 s. Is yours faster?</p>' + done('You\'ve written down one idea of yours that\'s better, or one that you\'ll borrow.')),
]),
why=[('Listen with the motors off', 'void halt() { motors(0, 0); delay(150); }', 'Motors make electrical noise and shake the sensor. Standing still for 0.15 s costs little and removes a whole kind of trouble.'),
 ('Brightness into distance', '15 * sqrt(NEAR / top)', 'You measured NEAR at 15 cm. Four times weaker means twice as far.'),
 ('Never less than a little', 'max(min((distance - 10) * 0.7, 60.0), 3.0)', 'At least 3 cm, so that it can\'t get stuck just short of the goal. At most 60, so that one bad reading can\'t send it across the room.')],
predict='how many of 200 runs does the blind plan finish in time? (34.)',
parts=[UNO, BOARD, PHOTO, ('🛞 Two-wheel robot chassis kit', 'A plate, two yellow gear motors, two wheels and a small ball or castor.', 'The body.', '1', '£10'), ('🎛️ TB6612FNG motor driver', 'A small board. Get one with the pins soldered on, or solder them.', 'Turns weak signals into motor current.', '1', '£5'), ('🔋 Holder with switch, and four AA cells', 'About 6 V.', 'Feeds only the motors.', '1', '£5'), ('🔌 Small USB power bank', 'It must fit on the chassis.', 'Feeds the Uno.', '1', '£5'), ('🔹 Two 100 nF ceramic capacitors', 'Marked 104.', 'One across each motor\'s terminals, against noise.', '2', '20p'), ('〰️ 10 kΩ resistor', 'Brown-black-orange.', 'For the sensor.', '1', '5p')],
partB='🛠️ Part B: A reference rover, if you want one',
real=[
 ('Design your own first', '<p>Draw your circuit and your layout from your block diagram before you open anything below. Yours can use different parts.</p>' + done('A drawing with every wire on it.')),
 ('Motors first, on a box', '<p>Everything off. Stand the chassis on a box, so that the wheels turn freely.</p>' + answer(table(['From', 'To'], [['4×AA +', 'driver VM'], ['4×AA −', 'driver GND'], ['Uno 5V', 'driver VCC'], ['Uno GND', 'driver GND (<strong>all grounds joined</strong>)'], ['Uno 4', 'STBY'], ['Uno 5', 'PWMA'], ['Uno 7', 'AIN1'], ['Uno 8', 'AIN2'], ['Uno 6', 'PWMB'], ['Uno 9', 'BIN1'], ['Uno 10', 'BIN2'], ['AO1, AO2', 'left motor'], ['BO1, BO2', 'right motor']]) + '<p>The AA + goes <strong>only</strong> to VM. It never touches the Uno.</p>', 'Show the reference wiring') + done('A short test program of your own turns each wheel both ways. If one goes the wrong way, swap that motor\'s two wires.')),
 ('Add the eye', '<p>Collector to 5V, emitter to A0, 10 kΩ from A0 to GND. Put it in a 3 cm tube of black paper that points straight ahead, at the height of the beacons.</p>' + done('With the finder from the last lab, it still names a beacon while it sits on the rover.')),
 ('Calibrate', '<p>Three numbers belong to your rover alone. Measure each three times and take the average.</p>' + table(['Number', 'How'], [['MS_PER_DEGREE', 'Turn for 2,000 ms. Divide 2,000 by the degrees it turned.'], ['MS_PER_CM', 'Drive for 2,000 ms. Divide 2,000 by the centimetres.'], ['NEAR', 'The strength at 15 cm from a beacon.']]) + done('Three averages in your notebook. A turn of 360° ends within 20° of where it began.')),
 ('Put it together', '<p>Move your plan from Python to the Uno, one function at a time.</p>' + finished('deg-r2.ino', 'Show the reference program') + done('On the floor with one beacon, it turns, drives, stops close by and flashes. 4 flashes for 400 Hz, 5 for 500, 6 for 600 and 8 for 800.')),
 ('Run your test plan', '<p>A 2 m × 2 m area with something for walls. Someone else hides three beacons. Ten runs, all written down.</p>' + done('A table with ten rows, and a pass or a fail for every requirement in your specification.')),
],
safety=['Turn off the motor battery before you change any wiring.', 'Keep the rover on the floor. It will drive off a table.', 'Never short the AA cells: they get hot quickly. Don\'t leave them loose with metal parts.'],
more=['Add a bump switch, so that it notices walls.', 'Add a gyro sensor for exact turns.', 'Let it draw a map of where it found each one.'],
challenges=['Sam now wants furniture in the room. What changes in the specification, the design and the tests?', 'Halve the time, and spend no more than £5.']))
