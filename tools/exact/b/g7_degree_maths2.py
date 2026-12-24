# Labs for the degree syllabus, Year 1: Mathematics 1B (app/js/degree-maths2.js).
# The answers quoted here come from running the scripts, from ngspice, and from running the sketches' sums
# against a simulated circuit on a PC.
from b.common import *
from b.g7_degree import done, why, LT_INSTALL, lt_run, ADD_TRACE, CURSOR, UNO, BOARD, METER, upload_first
from b.g7_degree_maths import py_run, tc_code

BUILDS = []

def lesson(n): return f'Lab for <a href="degree.html#ma2{n}">Mathematics 1B, unit {n}</a>.'

# ---------------------------------------------------------------- unit 1
BUILDS.append(dict(
id='deg-m10', title='The light on a panel', meta='🎓 Year 1 · Maths 1B, unit 1',
lede='How much light really lands on your desk, or on a solar panel? Take a grid of readings and add them up: a double integral you can do with a phone.',
does=['Works out the light on a panel under a simulated lamp.', 'Shows how the answer settles as the grid gets finer.', 'Does the same on your own desk with a phone\'s light sensor.'],
howto_note=lesson(1) + ' Time: an hour. Cost: nothing.',
partA='🐍 Part A: Do it in Python',
sim=dict(kind='steps', steps=[
 ('Estimate it first', '<p>A small lamp of 100 candela hangs 0.5 m above the middle of a panel that\'s 0.4 m × 0.3 m. Right below the lamp the brightness is 100 ÷ 0.5² = <strong>400 lux</strong>. If the whole panel were that bright, how many lumens would land on it? Is the real answer higher or lower?</p><details class="sc-why"><summary>Check your answer</summary><p>400 × 0.12 m² = <strong>48 lm</strong>. The real answer is <strong>lower</strong>, because the corners are further away and the light hits them at a slant.</p></details>' + done('A number, and a reason why it\'s too high.')),
 py_run('deg-m10-panel.py', done('Six grids and their answers. The first is your 48 lm. They settle at about <strong>42.77 lm</strong>.')),
 ('See how few readings you need', '<p>Work out how far the 1 × 1, 2 × 2 and 4 × 3 grids are from 42.77, in percent.</p><details class="sc-why"><summary>Check your answers</summary><p>12%, 2.5% and 0.8%.</p></details>' + done('You can say why a 4 × 3 grid is plenty: a light meter is rarely better than 5% anyway.')),
 ('Move the lamp', '<p>Change <code>HEIGHT</code> to 0.25. Before you run it, guess: does the 1 × 1 grid get better or worse?</p>' + done('Much worse: it says 192 lm, and the true figure is about 131 lm. The closer the lamp, the more uneven the light, and the finer the grid you need.')),
]),
why=[('Adding up squares', 'total += lux(x, y) * dx * dy', 'Height × area for each small square. The two loops, one inside the other, are the two integral signs.'),
 ('The middle of each square', 'x = -WIDTH / 2 + (col + 0.5) * dx', 'The + 0.5 picks the middle. Measuring at a corner would be much less accurate, because the corner\'s brightness isn\'t typical of the square.')],
predict='you double the width and the depth of the panel. Do the lumens go up 4 times? (No, less than that: the new outer parts are dimmer.)',
parts=[('📱 A phone with a light meter app', 'Most Android phones have a light sensor beside the front camera, and free apps show it in lux. iPhones only allow a rough estimate through the camera.', 'Takes the readings.', '1', 'free'), ('📏 Ruler, paper and tape', '', 'Mark out the grid.', '1', 'free')],
partB='📱 Part B: Measure your own desk',
real=[
 ('Mark the grid', '<p>Tape a sheet of A3 paper, or two A4 sheets, to your desk: 0.42 m × 0.297 m. Draw 4 columns and 3 rows, and put a dot in the middle of each box. Use one lamp and close the curtains.</p>' + done('12 dots.')),
 ('Take 12 readings', '<p>Lay the phone flat with its light sensor over each dot in turn. Stand back so you don\'t shade it, and wait for the number to settle.</p>' + done('12 readings. The biggest is nearest the lamp.')),
 ('Add them up', '<p>Put your numbers into the <code>readings</code> list in the program and set <code>WIDTH</code> to 0.42 and <code>DEPTH</code> to 0.297.</p>' + done('The last line gives the lumens on your paper. Compare it with the figure on the lamp\'s box: only a part of the lamp\'s light lands on your desk.')),
],
safety=['Don\'t stare into the lamp, and let a hot bulb cool before you move it.'],
more=['Do it again by a sunny window and work out what a solar panel there would get. Sunlight is about 120 lumens per watt.', 'Draw the readings as a contour map.'],
challenges=['Find the lamp position that makes the light most even, without going below 200 lux anywhere.', 'Prove on paper that the total light through a very big panel is 2π × the candela, for a lamp that shines equally in all directions.']))

# ---------------------------------------------------------------- unit 2
BUILDS.append(dict(
id='deg-m11', title='Find the hidden sines', meta='🎓 Year 1 · Maths 1B, unit 2',
lede='A square wave is a stack of sines. Make one with an Arduino, then pull it apart and measure each layer.',
does=['Measures nine harmonics of any repeating wave.', 'Compares each one with the Fourier series.', 'Shows harmonics disappearing when you change the duty.'],
howto_note=lesson(2) + ' Time: an hour. Cost: nothing if you have an Uno.',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>The wave is 0 to 5 V, half on and half off: 2.5 V ± 2.5 V. Work out harmonics 1, 2, 3 and 5 from 4A ÷ (nπ).</p><details class="sc-why"><summary>Check your answers</summary><p><strong>3.18 V, 0, 1.06 V and 0.64 V.</strong></p></details>' + done('Four numbers.')),
 ('See the stack', '<p>Open <a href="https://www.desmos.com/calculator" target="_blank" rel="noopener">Desmos</a> and type <code>y = sin(x)</code>. Then make it <code>y = sin(x) + sin(3x)/3</code>, and keep adding: <code>+ sin(5x)/5</code>, <code>+ sin(7x)/7</code>.</p>' + done('The curve gets squarer with every term, with a small ear beside each edge.')),
 ('Build it in Tinkercad', tc_new() + '<p>You only need an <strong>Arduino Uno R3</strong> and one wire, from pin <strong>8</strong> to <strong>A0</strong>.</p>' + done('One wire. Pin 8 makes the wave and A0 listens.')),
 tc_code('deg-m11.ino', 'Nine lines. The odd harmonics are close to the prediction and the even ones are close to 0.'),
 ('Make one vanish', '<p>Change <code>HIGH_STEPS</code> to <strong>16</strong>, so the wave is on for a quarter of the time. Which harmonics should be zero now? The third column still shows the square wave, so ignore it.</p><details class="sc-why"><summary>Check your answer</summary><p>n × 0.25 must be a whole number: the <strong>4th and 8th</strong>. And now there\'s a 2nd: 10 × sin(π ÷ 2) ÷ (2π) = <strong>1.59 V</strong>.</p></details>' + done('The 4th and 8th read almost 0, and the 2nd is about 1.59 V. Put HIGH_STEPS back to 32.')),
 ('Filter it', '<p>Predict first: a 10 kΩ and 1 µF filter at 10 Hz has H = 0.847 for the first harmonic. What is it for the 3rd, at 30 Hz? Multiply to get both outputs.</p><details class="sc-why"><summary>Check your answers</summary><p>At 30 Hz H = 0.469. First: 3.183 × 0.847 = <strong>2.70 V</strong>. Third: 1.061 × 0.469 = <strong>0.50 V</strong>.</p></details><p>Now take out the wire from A0. Add a 10 kΩ resistor from pin 8 to A0, and a 1 µF capacitor from A0 to GND.</p>' + done('About 2.7 V and 0.5 V. The filter handled each sine separately, just as the maths said.')),
]),
why=[('Averaging many waves', 'if (w >= 0) total[k] += a;', 'Each of the 64 points is averaged over 10 waves, so random noise shrinks. The first two waves are thrown away while things settle.'),
 ('The Fourier sum', 're += volts * cos(angle);\nim += volts * sin(angle);', 'Multiply by the harmonic you\'re looking for and add over one full cycle. Everything else cancels. Using a cosine and a sine means it doesn\'t matter where the wave starts.'),
 ('Doubling', 'float size = 2 * sqrt(re * re + im * im) / N;', 'The average of sin² is ½, so double it to get the size.')],
predict='why do the high harmonics read slightly high? (With only 64 readings a wave, harmonics above the 32nd fold back down and add a little. That\'s aliasing.)',
parts=[UNO, ('🔌 One jumper wire', 'Male to male.', 'Joins pin 8 to A0.', '1', '5p'), ('〰️ 10 kΩ resistor and 1 µF capacitor', 'For the filter step.', 'The same parts as the phase meter.', '1 of each', '35p')],
real=[('Join pin 8 to A0', '<p>Unplug the USB, push one jumper wire into pin 8 and A0, and plug in again.</p>' + done('One wire, nothing else.')),
 upload_first('deg-m11.ino', 9600, 'Nine lines every 6 seconds or so. Type your 3rd harmonic into the lab step of the unit.'),
 ('Make it exact', '<p>Measure the 5V pin with a meter, put it in as <code>SUPPLY</code>, and compare again.</p>' + done('The first harmonic is within 1% of the prediction.'))],
safety=['Pin 8 is an output. Never join it straight to GND or 5V.'],
more=['Feed A0 from the breathing LED\'s filter, or any slow wave between 0 and 5 V.', 'Make the pin play a tone and use the phone app from the next lab to see the same harmonics as sound.'],
challenges=['Find the duty that makes the 3rd harmonic vanish. (HIGH_STEPS can\'t hit it exactly. How close can you get?)', 'Print the angle of each harmonic as well, and use them to rebuild the wave in a spreadsheet.']))

# ---------------------------------------------------------------- unit 3
BUILDS.append(dict(
id='deg-m12', title='Name that chord', meta='🎓 Year 1 · Maths 1B, unit 3',
lede='Three notes and a lot of hiss, all mixed into one wiggly line. A Fourier transform pulls them apart again.',
does=['Makes a noisy recording with three notes hidden in it.', 'Finds each note with a Fourier transform you can read line by line.', 'Shows why a longer recording gives a sharper answer.'],
howto_note=lesson(3) + ' Time: an hour. Cost: nothing.',
partA='🐍 Part A: Do it in Python',
sim=dict(kind='steps', steps=[
 ('Predict the detail', '<p>The recording lasts 0.5 s at 4,000 samples a second. How finely can you tell notes apart? What\'s the highest frequency it could show?</p><details class="sc-why"><summary>Check your answers</summary><p>1 ÷ 0.5 = <strong>2 Hz</strong>. Half of 4,000 is <strong>2,000 Hz</strong>.</p></details>' + done('Two numbers.')),
 py_run('deg-m12-notes.py', done('Three bars, at <strong>262, 330 and 392 Hz</strong>.')),
 ('Name the notes', '<p>Look up each frequency in this table.</p>' + table(['Note', 'Hz', 'Note', 'Hz'], [['A', '220.0', 'E', '329.6'], ['B', '246.9', 'F', '349.2'], ['C', '261.6', 'G', '392.0'], ['D', '293.7', 'A', '440.0']]) + done('C, E and G: the chord of C major.')),
 ('Listen for less time', '<p>Change <code>SECONDS</code> to 0.05 and predict the detail first. Then try 0.02.</p>' + done('At 0.05 s it only looks every 20 Hz and finds 260, 320 and 400. At 0.02 s it only looks every 50 Hz, C and E melt into one, and you see two notes. The information isn\'t in the recording any more.')),
 ('Listen for longer', '<p>Now try 2 seconds.</p>' + done('One line every 0.5 Hz, and peaks at 261.5, 329.5 and 392.0. Four times the time, four times the detail.')),
]),
why=[('Does it line up?', 're = sum(s * math.cos(...) for k, s in enumerate(sound))', 'Multiply the sound by a pure wave and add. If that note is in there, the products pile up. If not, they cancel.'),
 ('Hiss cancels, notes don\'t', 'random.gauss(0, 0.5)', 'The hiss is about as strong as the quietest note, yet it hardly shows. It\'s spread across every frequency, while each note is all in one place.')],
predict='this looks at each frequency separately. For a million samples and half a million frequencies, how many multiplications is that? (About a trillion. The FFT gets the same answer with about 20 million, by reusing its own sums.)',
parts=[('📱 A phone with a spectrum analyser app', 'For example Spectroid on Android. Search your app store for “spectrum analyser”.', 'Does this same sum many times a second.', '1', 'free')],
partB='📱 Part B: Look at real sounds',
real=[
 ('Look at three sounds', '<p>Open the app and make each of these near the phone: a whistle, a steady “aah”, and a clap.</p>' + done('The whistle is one thin line. “Aah” is a ladder of evenly spaced lines. The clap is spread across everything for a moment.') + why('Why the ladder?', 'Your voice repeats many times a second, so it\'s a Fourier series. The lowest line is the note, and the spacing between the lines is the same number.')),
 ('Find the ringing note of a glass', '<p>Tap a wine glass or a mug gently with a pencil and read the highest peak. Pour in some water and do it again.</p>' + done('The note drops as you add water. You\'ve measured a natural frequency, as in unit 7 of Maths 1A.')),
],
more=['Record an instrument and compare its harmonics with another playing the same note.', 'Change the program so that it reads a .wav file with Python\'s built-in wave module.'],
challenges=['Fade the recording in and out with a Hann window and show that the skirts round each peak shrink.', 'Write a guitar tuner that\'s accurate to 0.5 Hz with only half a second of sound. (Hint: compare the peak with its two neighbours.)']))

# ---------------------------------------------------------------- unit 4
BUILDS.append(dict(
id='deg-m13', title='Paper against computer', meta='🎓 Year 1 · Maths 1B, unit 4',
lede='Work out exactly how a circuit starts up, using only fractions and a table. Then ask LTspice whether you\'re right.',
does=['Solves a series RLC start-up with the Laplace transform.', 'Checks three points of the curve in LTspice.', 'Shows how the poles move when you change one part.'],
howto_note=lesson(4) + ' Time: an evening. Cost: nothing.',
partA='✏️ Part A: Paper, then LTspice',
sim=dict(kind='steps', steps=[
 ('Solve it on paper', '<p>10 V is switched onto R = 300 Ω, L = 100 mH and C = 5 µF in series. Everything starts at zero. Find the capacitor\'s voltage as a function of time: write the divider with sL and 1 ÷ (sC), factorise the bottom, split it, and use the table.</p><p>The lesson has this one worked out. Try it without looking.</p><details class="sc-why"><summary>Check your answer</summary><p>v = 10 − 20e<sup>−1,000t</sup> + 10e<sup>−2,000t</sup></p></details>' + done('A formula that gives 0 at t = 0 and 10 V in the end.')),
 ('Predict three points', '<p>Use your formula at <strong>1 ms</strong> and <strong>2 ms</strong>. Then the current: I = (10 ÷ L) ÷ ((s + 1,000)(s + 2,000)). Split it, go back to time, and find its peak.</p><details class="sc-why"><summary>Check your answers</summary><p>4.00 V and 7.48 V. The current is 0.1 × (e<sup>−1,000t</sup> − e<sup>−2,000t</sup>) A. Its slope is zero at t = ln 2 ÷ 1,000 = 0.69 ms, where it\'s <strong>25 mA</strong>.</p></details>' + done('Two voltages, a current and a time.')),
 LT_INSTALL,
 ('Check it', lt_run('deg-m13-laplace.cir', 'laplace.cir', ADD_TRACE + '<p>Choose <strong>V(out)</strong>, then add <strong>I(L1)</strong>.</p>' + CURSOR) + done('4.00 V at 1 ms, 7.48 V at 2 ms, and a current peak of 25 mA at 0.69 ms.')),
 ('Move the poles', '<p>Change R1 to <strong>100</strong>. Before you run it, find the poles from s² + (R ÷ L)s + 1 ÷ (LC) = 0.</p><details class="sc-why"><summary>Check your answer</summary><p>s² + 1,000s + 2,000,000 = 0 gives s = −500 ± j1,323. There\'s a j, so it rings, at 1,323 ÷ 2π = 211 Hz. The first peak is at π ÷ 1,323 = 2.4 ms and reaches 10 × (1 + e<sup>−500 × 0.00237</sup>) = 13.0 V.</p></details>' + done('LTspice shows a peak of about 13 V at 2.4 ms.')),
 ('Now make it slow', '<p>Change R1 to <strong>2100</strong>. Also change <code>8m</code> to <code>20m</code> in the .tran line. The poles are now at about −96 and −20,900. Which one decides how long it takes to settle?</p>' + done('The slow one, near −96. The curve looks like a plain RC charge with a time constant of about 10 ms, and R × C is 10.5 ms. The coil hardly matters any more.')),
]),
why=[('Starting from zero', 'PULSE(0 10 0 10n 10n 20m 40m)', 'The supply starts at 0 V and jumps to 10 V. That\'s the 10 ÷ s in your sum.'),
 ('A step you can trust', '.tran 5u 8m 0 5u', 'The fastest time constant here is 0.5 ms, so a 5 µs step is 100 times shorter.')],
predict='the poles are at −1,000 and −20,000. After 1 ms, how much of the fast one is left? (e^−20, about two billionths. You could have ignored it.)',
more=['Plot I(L1) × V(L1) to see the coil taking energy in and giving it back.', 'Use the final value theorem on the current. What must it be, and why?'],
challenges=['Find the voltage across the coil as a function of time, and check it.', 'Start the capacitor at 4 V (add IC=4 to C1 and UIC to .tran). Solve it on paper with the v₀ term, and match LTspice.']))

# ---------------------------------------------------------------- unit 5
BUILDS.append(dict(
id='deg-m14', title='Teach the Arduino what a volt is', meta='🎓 Year 1 · Maths 1B, unit 5',
lede='An Arduino\'s readings are only as good as its 5 V supply, and nobody checked that. Calibrate it against a multimeter, using the same method that trains neural networks.',
does=['Collects nine pairs of readings from a knob.', 'Fits a straight line by gradient descent.', 'Turns raw readings into volts you can trust.'],
howto_note=lesson(5) + ' Time: an hour. Cost: about £1 if you have an Uno and a meter.',
sim=dict(kind='steps', steps=[
 ('Predict the line', '<p>If the supply were exactly 5 V, volts = a × (reading ÷ 1023) + b. What would a and b be?</p><details class="sc-why"><summary>Check your answer</summary><p>a = <strong>5</strong> and b = <strong>0</strong>. If the supply is really 4.9 V, a is 4.9.</p></details>' + done('Two numbers.')),
 ('Do one step by hand', '<p>One point: reading ÷ 1023 = 0.5, true voltage 2.5 V. Start at a = 1, b = 1 with a step of 0.5. Find the miss, both slopes, and the new a and b.</p><details class="sc-why"><summary>Check your answer</summary><p>Prediction 1.5, miss −1. Slopes: 2 × (−1) × 0.5 = −1 and 2 × (−1) = −2. New a = 1 + 0.5 = <strong>1.5</strong>, new b = 1 + 1 = <strong>2</strong>.</p></details>' + done('A new a and b, both bigger than before.')),
 py_run('deg-m14-fit.py', done('The error falls from about 2 to 0.00005. It ends at <strong>a = 4.987</strong> and <strong>b = +0.019</strong>, the same as the exact answer on the last line but one.')),
 ('Break it', '<p>Change <code>STEP</code> to <strong>0.05</strong>, then to <strong>1.0</strong>.</p>' + done('At 0.05 it\'s still far from the answer after 300 steps. At 1.0 the error grows without end. Put it back to 0.5.')),
 ('Build the collector in Tinkercad', tc_new() + '<p>Add an <strong>Arduino Uno R3</strong>, a <strong>Potentiometer</strong> and a <strong>Multimeter</strong> set to Voltage.</p>' + wires([('Uno <strong>5V</strong>', 'potentiometer, one outer pin', 'Red'), ('Uno <strong>GND</strong>', 'potentiometer, other outer pin', 'Black'), ('Uno <strong>A0</strong>', 'potentiometer, middle pin', 'Green'), ('Multimeter red', 'potentiometer, middle pin', 'Red'), ('Multimeter black', 'Uno GND', 'Black')], '') + done('Turning the knob moves the meter between 0 and 5 V.')),
 tc_code('deg-m14.ino', 'One number a second, from 0 to 1023, that follows the knob.'),
]),
why=[('Scaling the reading', '(raw / 1023, volts)', 'Now both slopes are about the same size, so one step size suits both. Leave the reading at 0 to 1023 and it blows up unless the step is tiny.'),
 ('The slope of the error', 'da = sum(2 * (a * x + b - v) * x ...) / len(points)', 'The chain rule: 2 × miss × how much a matters at this point. Average it over all the points.'),
 ('Both at once', 'a -= STEP * da\nb -= STEP * db', 'Work out both slopes first, then move. That\'s one step in the direction of steepest descent.')],
predict='you have 1,000 points and not 9. What changes in the code? (Nothing. The average takes care of it.)',
parts=[UNO, BOARD, METER, ('🎚️ 10 kΩ potentiometer', 'A knob with three pins. The middle one slides between the outer two.', 'Gives any voltage from 0 to 5 V.', '1', '60p')],
real=[
 ('Wire it', '<p>Unplug the USB.</p>' + table(['From', 'To'], [['Potentiometer outer pins', 'Uno 5V and GND'], ['Potentiometer middle pin', 'Uno A0'], ['Meter red', 'the middle pin'], ['Meter black', 'Uno GND']]) + done('Meter on 20 V DC, or auto.')),
 upload_first('deg-m14.ino', 9600, 'A steady number each second.'),
 ('Collect nine pairs', '<p>Turn the knob to about 0.5 V on the meter, wait for the number to settle, and write down both. Repeat at about every half volt up to 4.5 V.</p>' + done('Nine pairs. Replace the ones in <code>data</code> with yours and run the fit.')),
 ('Use it', '<p>In your next project, turn readings into volts with <code>a * reading / 1023.0 + b</code>. Then check it on a tenth voltage that wasn\'t in your data.</p>' + done('The tenth point agrees with the meter within about 0.02 V. Type your a into the lab step of the unit.') + why('Why test on a new point?', 'Fitting the points you used proves little. Predicting one you didn\'t use is real evidence.')),
],
safety=['Connect the outer pins to 5V and GND, never the middle pin to either. At one end of its travel that would be a short circuit.'],
more=['Do the same for a temperature or soil sensor.', 'Unplug the USB, power the Uno from a different supply, and see how much a changes.'],
challenges=['Write the whole fit on the Arduino itself, so that it calibrates as you turn the knob.', 'Fit a curve, v = a x² + b x + c, to a sensor that isn\'t straight. Show that it\'s better on points it hasn\'t seen.']))

# ---------------------------------------------------------------- unit 6
BUILDS.append(dict(
id='deg-m15', title='Tilt meter', meta='🎓 Year 1 · Maths 1B, unit 6',
lede='Gravity is an arrow, and a £3 chip can measure it. Use a dot product to turn that arrow into an angle, however the sensor is mounted.',
does=['Reads gravity as a vector (x, y, z).', 'Works out the tilt from wherever it was when you switched it on.', 'Says which axis it\'s leaning around, from a cross product.'],
howto_note=lesson(6) + ' Time: an hour online, an hour with parts. Cost: about £3 if you have an Uno.',
sim=dict(board='uno', libs=[], code='deg-m15.ino', baud=115200,
 pre=[('Predict two tilts', '<p>At rest the sensor reads (0, 0, 1) g. Use the dot product to find the tilt when it reads <strong>(0.5, 0, 0.87)</strong> and <strong>(0.7, 0, 0.7)</strong>.</p><details class="sc-why"><summary>Check your answers</summary><p>cos θ = 0.87 ÷ 1.003 gives <strong>29.9°</strong>. cos θ = 0.7 ÷ 0.99 gives <strong>45°</strong>.</p></details>' + done('Two angles.'))],
 parts=[('imu', 'wokwi-mpu6050', {}, 'MPU6050 motion sensor')],
 wires=[['imu:VCC', 'uno:5V', 'red'], ['imu:GND', 'uno:GND.1', 'black'], ['imu:SDA', 'uno:A4', 'green'], ['imu:SCL', 'uno:A5', 'blue']],
 tests=[('Run it flat', '<p>Press ▶ and don\'t touch the sensor.</p>' + done('g = (0.00, 0.00, 1.00), size 1.00, and a tilt of 0.')),
  ('Tilt it by numbers', '<p>Click the sensor. Sliders appear. Set the acceleration to x = 0.5, y = 0, z = 0.87. Then try x = 0.7, z = 0.7.</p>' + done('About 30° and then 45°, both “mostly about y”.') + why('Why about y, when x changed?', 'Tip a tray to the right and it turns around the line that points away from you. The cross product gives that line.')),
  ('Shake it', '<p>Set x = 0.5 and z = 1.</p>' + done('The size is 1.12, not 1, so something besides gravity is pulling. The tilt of 27° isn\'t real, and the size is your warning.'))]),
why=[('The dot product', 'float c = dot(g, start) / (size(g) * size(start));', 'a · b = |a||b| cos θ, turned round. Dividing by both sizes leaves only the cosine.'),
 ('Remembering which way was down', 'start = readG();', 'It works however the sensor is mounted, because everything is measured from its own first reading. Separate x, y and z formulas would need a flat start.'),
 ('Guarding acos', 'acos(constrain(c, -1.0, 1.0))', 'Rounding can make c come out as 1.0000001. acos of that isn\'t a number, and the whole line would print nan.'),
 ('Two bytes, one number', '(int16_t)((high << 8) | low)', 'The chip sends each reading as two bytes. This glues them together, and int16_t lets the result be negative.')],
predict='you switch it on while it\'s upside down, then turn it the right way up. What does it show? (180°.)',
parts=[UNO, BOARD, ('📐 MPU6050 module (GY-521)', 'A motion sensor on a small blue board, with its own 3.3 V regulator.', 'Measures the pull on it in three directions.', '1', '£3')],
wire_note='<p class="hint">The GY-521 board runs from 5 V. A bare MPU6050 chip doesn\'t.</p>',
real=[
 ('Check it against a real angle', '<p>Tape the sensor to a book. Switch on with the book flat, then prop up one edge. Measure the height of that edge and the length of the book: the angle is sin⁻¹(height ÷ length).</p>' + done('The two agree within about 2°.')),
 ('Shake test', '<p>Hold the book level and move it quickly from side to side.</p>' + done('The tilt jumps, and so does the size. Type your reading for the 0.5 g and 0.87 g test into the lab step of the unit.')),
],
safety=['Everything here runs from 5 V USB. Check VCC and GND before you plug in: swapped, they can kill the module.'],
more=['Make a spirit level with LEDs that turns green within 1°.', 'Put it on your wrist to switch a prop on when you raise your arm.'],
challenges=['Ignore any reading whose size is more than 5% from 1 g, and show that the shake test gets better.', 'Use the gyroscope as well, and mix the two so that the angle is quick and steady.']))

# ---------------------------------------------------------------- unit 7
BUILDS.append(dict(
id='deg-m16', title='Five unknowns at once', meta='🎓 Year 1 · Maths 1B, unit 7',
lede='Ten resistors, five unknown voltages. Fill in one grid of numbers by eye, solve it in Python, and check it three ways.',
does=['Writes a circuit straight into a matrix.', 'Solves it with your own Gaussian elimination.', 'Checks the answer in LTspice and on a breadboard.'],
howto_note=lesson(7) + ' Time: an evening. Cost: about £1 if you have a meter.',
sim=dict(kind='steps', steps=[
 ('Draw the ladder', '<p>9 V feeds node <strong>a</strong> through 1 kΩ. 1 kΩ links a to b, b to c, c to d, and d to e. Each of the five nodes also has 1 kΩ down to ground. That\'s ten resistors, all the same.</p>' + done('A ladder with five uprights to ground.')),
 ('Fill in the matrix', '<p>Write the 5 × 5 grid in millisiemens. On the diagonal, add up everything touching that node. Beside it, −1 for each neighbour. Then the column of currents on the right.</p><details class="sc-why"><summary>Check your answer</summary>' + table(['a', 'b', 'c', 'd', 'e', 'Current, mA'], [['3', '−1', '0', '0', '0', '9'], ['−1', '3', '−1', '0', '0', '0'], ['0', '−1', '3', '−1', '0', '0'], ['0', '0', '−1', '3', '−1', '0'], ['0', '0', '0', '−1', '2', '0']]) + '</details>' + done('It\'s a mirror image about the diagonal. The last node touches only two resistors, so it has a 2.')),
 py_run('deg-m16-matrix.py', done('Your matrix, then five voltages: <strong>3.438, 1.315, 0.506, 0.202 and 0.101 V</strong>.')),
 ('Look for a pattern', '<p>Divide each voltage by the next one down.</p>' + done('2.62, 2.60, 2.50, 2.00. In a very long ladder it settles at 2.618, which is the golden ratio squared.')),
 LT_INSTALL,
 ('Check it in LTspice', lt_run('deg-m16-ladder.cir', 'ladder.cir', '<p>A window lists every voltage.</p>') + done('All five match.')),
 ('Break it', '<p>In the Python list, delete the last two resistors, but leave “e” in <code>NODES</code>.</p>' + done('Python stops with a division by zero. Node e touches nothing, so its row is all zeros: a singular matrix. LTspice says the same in its own words. Put them back.')),
]),
why=[('Each resistor adds itself', 'G[row][row] += g', 'You never write an equation. Every part adds its bit to the grid, and that\'s how SPICE does it too.'),
 ('Picking the biggest', 'best = max(range(col, n), key=lambda r: abs(G[r][col]))', 'Dividing by a tiny number makes rounding errors huge. So bring the row with the biggest number to the top first. It\'s called pivoting.'),
 ('Working back up', 'V[r] = (I[r] - sum(...)) / G[r][r]', 'After elimination the last row has only one unknown. Solve it, put it in the row above, and carry on up.')],
predict='you add an eleventh resistor from a to e. Which numbers in the matrix change? (Four: the two diagonals, a and e, and the two corners.)',
parts=[BOARD, METER, ('〰️ Ten 1 kΩ resistors', 'Brown, black, red.', 'The ladder.', '10', '30p'), ('🔋 9 V battery and clip', 'A PP3 block battery.', 'The supply.', '1', '£3')],
real=[
 ('Build the ladder', '<p>Use rows 5, 10, 15, 20, 25 and 30 of the breadboard: the battery comes in at row 5, and nodes a to e are rows 10 to 30.</p>' + table(['Resistor', 'From', 'To'], [['Along the top', 'b5', 'b10'], ['', 'c10', 'c15'], ['', 'b15', 'b20'], ['', 'c20', 'c25'], ['', 'b25', 'b30'], ['Down to ground, five of them', 'e10, e15, e20, e25, e30', 'f10, f15, f20, f25, f30']]) + '<p>Then join <strong>j10, j15, j20, j25 and j30</strong> to the bottom blue rail with five wires. Battery + goes to a5, and battery − to the blue rail, last.</p>' + done('Ten resistors, and five black wires on the rail.')),
 ('Measure all five', '<p>Black probe on the blue rail. Red probe on rows 10, 15, 20, 25 and 30 in turn. Measure the battery too, because a new one is often above 9 V.</p>' + done('Each reading ÷ your battery\'s voltage matches the prediction ÷ 9 within about 3%. Type node b\'s voltage into the lab step of the unit.')),
],
safety=['Keep the battery clip away from loose metal, and take it off when you finish. The ladder draws about 6 mA.'],
more=['Change the list to the two-battery circuit from Circuits unit 1, with two sources feeding one node.', 'Put complex numbers in the matrix (Python has them built in) and you have an AC simulator.'],
challenges=['Add ideal current sources to the program, then a dependent source.', 'Find the eigenvalues of the 5 × 5 matrix by multiplying a random vector by it over and over. What do you get, and why?']))
