# Labs for the degree syllabus, Year 2: Mathematics for Engineers and Signals and Systems
# (app/js/degree-maths3.js, app/js/degree-signals.js). The Python programs were run, and the Uno
# sketches ran on a simulated ATmega328P (simavr) with the circuits modelled in code.
from b.common import *
from b.g7_degree import done, why, UNO, BOARD, METER, upload_first
from b.g7_degree_maths import py_run

BUILDS = []

def lesson(uid, name): return f'Lab for <a href="degree.html#{uid}">{name}</a>.'
def answer(body, title='Check your answer'): return f'<details class="sc-why"><summary>{title}</summary>{body}</details>'
def finished(name, label='Show me the finished program'): return answer('<p>Try for at least twenty minutes first.</p>' + codebox(f'🐍 {name} (finished)', src(name)), label)
PC = ('💻 A browser, or Python 3', 'Nothing to install.', 'Where the program runs.', '1', '£0')

BUILDS.append(dict(
id='deg-n1', title='Is your noise random?', meta='🎓 Year 2 · Mathematics for Engineers, unit 1',
lede='The last digit of a noisy reading jumps about. Is that as good as tossing a coin? Three tests will tell you.',
does=['Tests a stream of bits in three ways.', 'Turns a bent coin into a fair one.', 'Judges the noise from your own Arduino.'],
howto_note=lesson('mfe1', 'Mathematics for Engineers, unit 1') + ' Time: 45 minutes in Python, 30 with an Uno. Cost: nothing if you have one.',
partA='🐍 Part A: Judge five sources',
sim=dict(kind='steps', steps=[
 ('Guess first', '<p>A coin lands on heads 60% of the time. You toss it 4,000 times. How many standard deviations is that from fair?</p>' + answer('<p>For a fair coin σ = √(4,000 × 0.5 × 0.5) = 31.6. You expect 2,400 heads, which is 400 more than 2,000. 400 ÷ 31.6 = <strong>12.6</strong>.</p>') + done('A number. Anything above 3 is very unlikely to be luck.')),
 py_run('deg-n1-random.py', done('A table of five sources and three scores. Only “a fair coin” and “the bent coin, evened out” stay between −3 and 3 in all three.')),
 ('Read the table', '<p>Which test catches 0, 1, 0, 1 …? Which one catches the sticky bit?</p>' + answer('<p>0, 1, 0, 1 has exactly half ones, so the first test is happy. The changes test scores 63. The sticky bit hardly ever changes: −25. <strong>No single test is enough.</strong></p>') + done('You can say what each test looks for.')),
 ('Why does evening out work?', '<p>Take the bits in pairs. For a coin with 60% heads, how likely is heads-tails? And tails-heads?</p>' + answer('<p>0.6 × 0.4 and 0.4 × 0.6: exactly the same. So keep only those pairs, and use the first of the two. You lose half or more of the bits, but what\'s left is fair.</p>') + done('You can also say when it fails: when the tosses influence each other, as in the sticky bit.')),
]),
why=[('How far from half?', '(k - n / 2) / math.sqrt(n / 4)', 'The number of ones, minus what you\'d expect, in units of σ. It turns “a bit too many” into a number that you can judge.'),
 ('Keep the first of an uneven pair', 'if a != b', 'John von Neumann\'s trick from 1951. It works without knowing how bent the coin is.')],
predict='how many of the bent coin\'s 4,000 bits are left after evening it out? (About 960.)',
parts=[PC, UNO, ('🟡 A 10 cm jumper wire', 'Any wire.', 'An aerial for noise, in A0.', '1', '5p')],
partB='🛠️ Part B: Judge your Arduino',
real=[('Plug in a wire', '<p>Put one end of the wire in <strong>A0</strong> and leave the other end in the air.</p>' + done('One wire and nothing else.')),
 upload_first('deg-n1.ino', 115200, 'Two lines every few seconds, with a score each for the number of ones and for changes.'),
 ('Try to spoil it', '<p>Connect the wire to GND. Then to 3.3V. Then hold it. Then lay it along a mains lead (on the outside of the insulation).</p>' + done('Tied to GND the bit hardly ever changes, and the score is enormous. In the air it\'s much better, but often still not perfect.') + why('Is this good enough for a password?', 'No. For a game or a light show it\'s fine. For security, use a chip\'s real random generator, such as <code>esp_random()</code> on an ESP32 with its radio on.'))],
safety=['Use only the outside of a mains lead that\'s in good condition. Never touch or open one.'],
more=['Use it to seed random() in your next game.', 'Make a fair electronic dice, and test it with 600 rolls.'],
challenges=['Write a fourth test: the longest run of the same bit. What would you expect in 4,000 tosses?', 'Find a source that passes all three tests and yet is completely predictable.']))

BUILDS.append(dict(
id='deg-n2', title='Honest error bars', meta='🎓 Year 2 · Mathematics for Engineers, unit 2',
lede='Measure ten resistors, say what the batch average is, and by how much you could be wrong. Then test your own claim 2,000 times.',
does=['Works out the mean, the spread and a 95% range.', 'Checks on simulated batches whether 95% is really 95%.', 'Tells you if your batch is truly off its label.'],
howto_note=lesson('mfe2', 'Mathematics for Engineers, unit 2') + ' Time: 45 minutes. Cost: about £1, and a multimeter.',
partA='🐍 Part A: Work it out',
sim=dict(kind='steps', steps=[
 ('Do one by hand', '<p>Four readings: 98, 100, 101, 101. Find the mean, s and the error of the mean.</p>' + answer('<p>Mean 100. Squares: 4 + 0 + 1 + 1 = 6. s = √(6 ÷ 3) = <strong>1.41</strong>. Error of the mean: 1.41 ÷ 2 = <strong>0.71</strong>.</p>') + done('Three numbers.')),
 py_run('deg-n2-errors.py', done('Mean 995.0, spread 6.6, error of the mean 2.1, and a range from 990.3 to 999.7. The range held the true mean in 94.7% of the tries.')),
 ('Too sure of yourself', '<p>Many people write ± one error of the mean and leave it there. How often does that hold the true value?</p>' + done('64.5%. It\'s wrong more than one time in three. So always say <strong>which</strong> range you mean.')),
 ('More readings', '<p>In the loop, change <code>range(10)</code> to <code>range(5)</code>, and print <code>h</code> for one try. Then use 30.</p>' + done('The hits stay near 95% each time. It\'s the width of the range that changes.')),
]),
why=[('Not n, but n − 1', '/ (n - 1)', 'The mean comes from the same readings, so they sit a little too close to it. Dividing by n − 1 makes up for that.'),
 ('Few readings, wider range', 'T95 = {4: 2.78, 5: 2.57', 'With only 5 readings you don\'t know the spread well either. The t numbers allow for that. William Gosset worked them out for small samples at the Guinness brewery.')],
predict='in how many % of the tries does the range hold the true mean? (About 95.)',
parts=[PC, METER, ('〰️ Ten resistors from the same strip', 'Any one value, such as 1 kΩ.', 'Your sample.', '10', '50p')],
partB='📏 Part B: Your own batch',
real=[('Measure all ten', '<p>Hold each one by the plastic of the probes and not with your fingers: your body is a resistor as well. Write down every reading, even the odd ones.</p>' + done('Ten numbers.')),
 ('Find your meter\'s own error', '<p>Touch the probes together and note the reading. Take that away from each value. Then look up the meter\'s accuracy in its manual, often ±0.8% for ohms.</p>' + why('Can you average that away?', 'No. If your meter reads 0.5% high, it does so for all ten.') + done('A random error from the program, and a systematic one from the manual.')),
 ('Give your answer', '<p>Put your readings into the program. Combine the two errors as √(a² + b²).</p>' + done('One line, such as “the batch average is 995 ± 9 Ω, mostly because of the meter”.'))],
safety=['Measure resistors out of the circuit, with no power on.'],
more=['Do the same with ten capacitors. Their spread will surprise you.', 'Compare a 5% strip with a 1% strip.'],
challenges=['Your friend\'s batch has a mean of 1,001 ± 2 Ω. Is it really different from yours?', 'How many resistors would you have to measure to know the mean to ± 0.5 Ω? Is that worth doing with your meter?']))

BUILDS.append(dict(
id='deg-n3', title='Two linked circuits, two natural speeds', meta='🎓 Year 2 · Mathematics for Engineers, unit 3',
lede='Join two identical RC circuits. Out come two time constants that belong to neither one, and the golden ratio.',
does=['Finds both speeds and both patterns from a 2 × 2 matrix.', 'Shows how any start turns into the slow pattern.', 'Measures the slow one with an Arduino.'],
howto_note=lesson('mfe3', 'Mathematics for Engineers, unit 3') + ' Time: 40 minutes in Python, 40 with parts. Cost: about £1 if you have an Uno.',
partA='🐍 Part A: From the matrix',
sim=dict(kind='steps', steps=[
 ('Set it up on paper', '<p>Pin (0 V) — 10 kΩ — A — 10 kΩ — B. From A and from B, 100 µF each to ground. Write dA/dt and dB/dt.</p>' + answer('<p>RC = 1 s. dA/dt = (0 − A) + (B − A) = <strong>−2A + B</strong>. dB/dt = <strong>A − B</strong>.</p>') + done('A 2 × 2 matrix.')),
 ('Find both eigenvalues', '<p>Use the sum of the diagonal and the determinant.</p>' + answer('<p>λ² + 3λ + 1 = 0, so λ = −0.382 and −2.618 per second. Time constants: <strong>2.618 s</strong> and <strong>0.382 s</strong>.</p>') + done('Two numbers.')),
 py_run('deg-n3-modes.py', done('The same two eigenvalues. In the slow pattern B ÷ A stays at 1.618, and in the fast one at −0.618.')),
 ('Follow a mixture', '<p>Look at the last table, where both start at 5 V. Watch B ÷ A.</p>' + done('It climbs from 1.000 to 1.617. After about 2 s there\'s nothing left but the slow pattern.')),
 ('Change a part', '<p>Set R2 to 1 MΩ, so that the two are hardly joined. Predict the two time constants first.</p>' + done('About 1 s and 100 s. When the link is weak, each circuit is nearly on its own again.')),
]),
why=[('The pattern that goes with each speed', 'ratio = (value - M[0][0]) / M[0][1]', 'The first row says M₀₀a + M₀₁b = λa. Solve it for b ÷ a.'),
 ('Wait before you measure', 'if (k == 4) early = b;', 'At 2 s the fast pattern has faded by e^(−2 ÷ 0.382), to half a per cent. From then on you see one clean exponential.')],
predict='what\'s the slow time constant? (2.62 s.)',
parts=[PC, UNO, BOARD, ('〰️ Two 10 kΩ resistors', 'Brown, black, orange.', 'The two links.', '2', '10p'), ('🔋 Two 100 µF electrolytic capacitors', 'The stripe marks −.', 'Two stores of charge.', '2', '30p')],
partB='🛠️ Part B: Measure it',
real=[('Wire it', '<p>Unplug the USB.</p>' + table(['From', 'To'], [['Uno pin 8', '10 kΩ, to A'], ['A', 'first capacitor +, and Uno A0'], ['A', 'second 10 kΩ, to B'], ['B', 'second capacitor +, and Uno A1'], ['Both capacitors − (stripe)', 'GND']]) + done('Both stripes are at GND.')),
 upload_first('deg-n3.ino', 115200, 'After 20 s of filling, a table every half second, and then “Slow time constant”. With perfect parts it\'s 2.6 s.'),
 ('Look at the ratio', '<p>Look down the B/A column.</p>' + done('It starts at 1, climbs, and settles near 1.6. That\'s the golden ratio, made by two resistors and two capacitors.')),
 ('Start in the fast pattern', '<p>Can you start it so that B hardly moves at first? Think about the signs, and what an Uno pin can\'t do.</p>' + answer('<p>The fast pattern needs A and B on opposite sides of the final value. Let it settle at 5 V. Then pull A to 0 V for a moment through 100 Ω. A drops at once, and B is still high. What follows is mostly the fast pattern.</p>', 'A hint') + done('You\'ve seen A come back up while B goes down.'))],
safety=['Put the capacitors in the right way round. The stripe goes to GND.'],
more=['Add a third circuit. How many time constants are there now?', 'Try 10 µF for the second capacitor. Predict both speeds first.'],
challenges=['Could you choose two different RCs so that the slow pattern is exactly twice as slow as the fast one? Prove it.', 'Swap the capacitors for heat: two metal blocks touching each other follow the same matrix. What are R and C?']))

BUILDS.append(dict(
id='deg-n4', title='Your own time-stepping simulator', meta='🎓 Year 2 · Mathematics for Engineers, unit 4',
lede='Write the heart of LTspice: a circuit that rings, solved in small steps by a poor method and by a good one.',
does=['Simulates a series L, C and R in two ways.', 'Compares both with the exact answer.', 'Solves a diode circuit by guessing and improving.'],
howto_note=lesson('mfe4', 'Mathematics for Engineers, unit 4') + ' Time: an hour and a half. Cost: nothing.',
partA='🐍 Part A: Write it',
sim=dict(kind='steps', steps=[
 ('The two slopes on paper', '<p>A charged capacitor (v) drives a current i through L and R in series. How fast do v and i change?</p>' + answer('<p>The current leaves the capacitor: dv/dt = <strong>−i ÷ C</strong>. What\'s left for the coil is v − iR: di/dt = <strong>(v − iR) ÷ L</strong>.</p>') + done('Two short formulas.')),
 py_run('deg-n4-start.py', done('A table with a useless 9.27 V in every row, because the slopes are still 0.')),
 ('TODO 1: the slopes', '<p>Put your two formulas in <code>slope()</code>.</p>' + done('Euler\'s error with 1,000 steps is 0.4047 V, and each time you double the steps it halves.')),
 ('TODO 2: midpoint', '<p>Copy the loop from <code>euler()</code>. Before the real step, take a trial half step and read the slope there.</p>' + answer('<p><code>dv, di = slope(v + dv * dt / 2, i + di * dt / 2)</code>, and then the full step from the old v and i.</p>', 'Stuck? A hint') + done('0.0024 V with 1,000 steps. Each time you double the steps, the error falls four times.')),
 ('TODO 3: Newton', '<p>Current through the resistor minus current through the diode must be zero. Write f and its derivative, and loop until the step is tiny.</p>' + done('0.6925 V after 4 tries.')),
 ('Break it', '<p>Start Newton from 0.5 V, and then from 2 V (allow 200 tries). Then try <code>euler(100)</code>.</p>' + done('From 0.5 V it takes 156 tries, and from 2 V it takes 55. Euler with 100 steps goes far beyond 5 V: it invents energy.')),
 ('Compare', finished('deg-n4.py') + done('You can say why real simulators limit how far each guess may jump.')),
]),
why=[('Rest of the voltage across the coil', '(v - R * i) / L', 'Kirchhoff\'s loop, solved for the coil. It turns a circuit into something that you can step.'),
 ('The slope half way', 'slope(v + dv * dt / 2, i + di * dt / 2)', 'The slope in the middle is a much fairer average of the whole step than the one at its start.')],
predict='how big is Euler\'s worst error with 1,000 steps? (About 0.4 V out of 5.)',
parts=[PC],
partB='🧪 Part B: Check it against others',
real=[('LTspice', '<p>Draw the same circuit in LTspice: 10 mH, 1 µF, 10 Ω, with <code>.ic V(c)=5</code> and <code>.tran 0 2m 0 1u uic</code>. Read the voltage at the first dip.</p>' + answer('<p>The ringing takes 0.629 ms for one turn, and R makes it fade with e^(−500t). At 0.314 ms: −5 × e^(−0.157) = <strong>−4.27 V</strong>.</p>') + done('Paper, your program and LTspice agree to 1%.')),
 ('Energy', '<p>Add up ½Cv² + ½Li² at each step, and print it for both methods with R = 0.</p>' + done('It should stay at 12.5 µJ. With midpoint it nearly does. With Euler it grows, and that\'s how you spot a bad method without knowing the answer.'))],
safety=['Nothing here has a voltage.'],
more=['Plot both curves as text or with a spreadsheet.', 'Add a square wave as the input.'],
challenges=['Write the four-slope Runge–Kutta method. How many steps does it need for 1 mV?', 'Let the program choose its own step: smaller where things change fast, and larger where they don\'t.']))

BUILDS.append(dict(
id='deg-s5', title='Sort four mystery signals', meta='🎓 Year 2 · Signals and Systems, unit 1',
lede='A program hands you four recordings with no labels. Measure them, name their types, and then look at the light in your own room.',
does=['Measures average, energy, power and rhythm.', 'Finds a repeat, even in noise.', 'Shows that your lamp flickers.'],
howto_note=lesson('sas1', 'Signals and Systems, unit 1') + ' Time: 30 minutes in Python, 30 with parts. Cost: under £1 if you have an Uno.',
partA='🐍 Part A: Four mysteries',
sim=dict(kind='steps', steps=[
 ('Make a table', '<p>Without looking at the lines that make A, B, C and D (if you can help it), draw a table: average, repeats or not, energy or power, known or random.</p>' + done('An empty table with four rows.')),
 py_run('deg-s5-sort.py', done('Four rows of numbers. A repeats after 0.25 s and D after 0.50 s.')),
 ('Name them', '<p>Fill in your table from the numbers only.</p>' + answer('<p><strong>A</strong>: a 4 Hz sine on a steady 2. Periodic, power. <strong>B</strong>: all its energy came in the first half, so it\'s a burst that dies away. Energy. <strong>C</strong>: average 0, never repeats. Noise, power. <strong>D</strong>: repeats twice a second, and mean = power = 0.2, so it\'s 0 or 1 and on for a fifth of the time. A pulse train.</p>') + done('Four types, each with a reason.')),
 ('Hide a rhythm', '<p>In the line for C, add <code>+ 0.7 * math.sin(2 * math.pi * 3 * k / RATE)</code>. The noise is bigger than the sine.</p>' + done('“Repeats” rises to between 0.2 and 0.3, at about 0.33 s or a multiple of it. By eye you\'d see only noise.')),
]),
why=[('Compare it with itself', 'zip(y, y[shift:])', 'Multiply the signal by a later copy, and add. If the two match, all the products are positive.'),
 ('Wait until it has parted', 'apart = apart or same < 0.1', 'Every smooth signal looks like itself a moment later. That doesn\'t count as a repeat. So first it must stop matching.')],
predict='after how long does D repeat? (0.5 s.)',
parts=[PC, UNO, BOARD, ('🌞 Phototransistor, or a light-dependent resistor (LDR)', 'A phototransistor is faster and shows the flicker better.', 'Sees the light.', '1', '40p'), ('〰️ 10 kΩ resistor', 'Brown, black, orange.', 'Makes a divider with the sensor.', '1', '5p')],
partB='🛠️ Part B: The light in your room',
real=[('Wire it', '<p>Unplug the USB.</p>' + table(['From', 'To'], [['Uno 5V', 'light sensor (collector, if it\'s a phototransistor)'], ['Sensor, other leg', 'Uno A0, and 10 kΩ to GND']]) + done('Two parts, three wires.')),
 upload_first('deg-s5.ino', 115200, 'A line twice a second: the mean, the ripple and whether it repeats.'),
 ('Go round the house', '<p>Point it at daylight, at a lamp, at a screen and at a battery torch. Note the ripple and the rhythm of each.</p>' + done('Many mains lamps repeat after 10 ms: 100 Hz, twice the 50 Hz of the UK mains. Daylight and a battery torch show no repeat.') + why('Why twice?', 'The mains goes up and down 50 times a second, and a lamp lights up on both halves.'))],
safety=['Don\'t look straight at the sun, and don\'t open a lamp.'],
more=['Which lamp in your home flickers most? Use another one for photos.', 'Record your own pulse with the sensor on a fingertip.'],
challenges=['Can your sensor count a fan\'s blades?', 'How long must you record to tell 100 Hz from 101 Hz? Work it out, then try it in Python.']))

BUILDS.append(dict(
id='deg-s6', title='Is it linear?', meta='🎓 Year 2 · Signals and Systems, unit 2',
lede='Six black boxes. You can\'t open them, but two good tests tell you all you need. Then you do the same to a real circuit.',
does=['Tests any box for being linear and time-invariant.', 'Compares a divider with a diode on the bench.', 'Prints a verdict.'],
howto_note=lesson('sas2', 'Signals and Systems, unit 2') + ' Time: 45 minutes in Python, 30 with parts. Cost: under £1 if you have an Uno.',
partA='🐍 Part A: Test six boxes',
sim=dict(kind='steps', steps=[
 ('Predict', '<p>Read box1 to box6 in the program below. For each, write yes or no twice: linear? Time-invariant?</p>' + done('Twelve answers on paper.')),
 py_run('deg-s6-boxes.py', done('Six lines that say None. The two tests are yours to write.')),
 ('TODO 1: linear', '<p>Make two random signals a and b. Compare what comes out for 3a + 2b with 3 times one output plus 2 times the other. Use <code>close()</code>, because floats are never exactly equal.</p>' + done('Boxes 2 and 4 say False.')),
 ('TODO 2: time-invariant', '<p>Put five zeros in front of a signal. The output should be the same as before, five samples later.</p>' + done('Only box 5 says False.')),
 ('Compare', finished('deg-s6-tested.py') + answer('<p>1 yes yes, 2 <strong>no</strong> yes, 3 yes yes, 4 <strong>no</strong> yes, 5 yes <strong>no</strong>, 6 yes yes.</p>') + done('You know why box 2, a straight line, isn\'t linear: nothing in should give nothing out.')),
]),
why=[('Both checks in one', '[3 * p + 2 * q for p, q in zip(a, b)]', 'Scaling and adding at the same time. If the box gets this right for random signals, it\'s linear with near certainty.'),
 ('The last test on the bench', '(out1 + out2) * in / (in1 + in2)', 'The two smaller answers are added, then scaled to the voltage that was really there. A linear circuit must land on it.')],
predict='which boxes fail the linear test? (2 and 4.)',
parts=[PC, UNO, BOARD, ('〰️ 1 kΩ and two 10 kΩ resistors', 'Brown-black-red, and brown-black-orange.', 'The filter and the loads.', '3', '15p'), ('🔋 100 µF electrolytic capacitor', 'The stripe marks −.', 'Turns the Uno\'s pulses into a steady voltage.', '1', '15p'), ('🔺 1N4148 diode', 'The black ring is the cathode.', 'The suspect.', '1', '5p')],
partB='🛠️ Part B: Test two real circuits',
real=[('Wire the source and a divider', '<p>Unplug the USB.</p>' + table(['From', 'To'], [['Uno pin 9', '1 kΩ, to IN'], ['IN', '100 µF + and Uno A0'], ['IN', '10 kΩ, to OUT'], ['OUT', 'Uno A1, and the other 10 kΩ to GND'], ['Capacitor − (stripe)', 'GND']]) + done('IN and OUT are two separate rows.')),
 upload_first('deg-s6.ino', 115200, 'Three lines with an out/in of 0.500, then “linear”.'),
 ('Swap in the diode', '<p>Unplug. Take out the 10 kΩ between IN and OUT, and put the diode there with its black ring towards OUT.</p>' + done('out/in is about 0.49, 0.71 and 0.80, and the verdict is “NOT linear”.')),
 ('Is it linear for small changes?', '<p>In the sketch try 2.9, 0.1 and 3.0 V, and look only at how much OUT changes from 2.9 to 3.0 V.</p>' + done('It changes by nearly 0.1 V. Round one working point, even a diode is almost a straight line.'))],
safety=['Check the capacitor\'s stripe and the diode\'s ring before you plug in.'],
more=['Test an LED, a transistor and a long wire.', 'Test an op-amp close to its supply voltage.'],
challenges=['Invent a box that passes the linear test for 3a + 2b but isn\'t linear.', 'Play a pure tone through a cheap speaker, record it, and look for new frequencies.']))

BUILDS.append(dict(
id='deg-s7', title='Put a sound in a room', meta='🎓 Year 2 · Signals and Systems, unit 3',
lede='One clap in a room tells you what every sound in it will be like. Write the four lines that prove it, and listen.',
does=['Convolves a dry tune with a room\'s echo.', 'Shows both as a bar chart, so it works on a phone too.', 'Saves two sound files, if you run it on a computer.'],
howto_note=lesson('sas3', 'Signals and Systems, unit 3') + ' Time: an hour. Cost: nothing.',
partA='🐍 Part A: Write it',
sim=dict(kind='steps', steps=[
 ('By hand', '<p>[1, 2, 3] ∗ [1, 1]. Write one line for each input sample, and add up the columns.</p>' + answer('<p>1 1 0 0 + 0 2 2 0 + 0 0 3 3 = <strong>1, 3, 5, 3</strong>.</p>') + done('Four numbers.')),
 py_run('deg-s7-start.py', done('The test line shows [0, 0, 0, 0]. The dry tune has three notes as bars, and the room is silent.')),
 ('Write convolve()', '<p>Two loops. For each sample x[k] and each h[j], where does the product go in y?</p>' + answer('<p>Into <code>y[k + j]</code>. Add it to what\'s already there.</p>', 'Stuck? A hint') + done('The test gives [1, 3, 5, 3]. In the second chart the notes run into each other, and there\'s still sound at 1.1 s.')),
 ('Make it faster', '<p>Most of the room is exact silence. How can you skip that?</p>' + done('Make <code>h</code> the outer loop, and go on only if its value isn\'t 0. 32 million steps become 330,000.')),
 ('Compare', finished('deg-s7.py') + done('Same chart as yours.')),
]),
why=[('Every sample starts a copy', 'y[k + j] += v * strength', 'Sample k, echoed j samples later, is heard at k + j. Add it to all the other echoes that arrive at that moment.'),
 ('A made-up room', '0.6 * math.exp(-when / 1200)', 'Later echoes have bounced more often, so they\'re weaker. Real rooms fade like this too.')],
predict='how long is the output, in samples? (11,999.)',
parts=[('💻 A computer with Python 3', 'To hear the files. For the chart alone, a browser is enough.', 'Runs the program.', '1', '£0'), ('📱 A phone', 'With a voice recorder.', 'Records your clap.', '1', '£0'), ('🎈 A balloon, or your hands', 'One sharp bang.', 'Your impulse.', '1', '10p')],
partB='👏 Part B: Your own room',
real=[('Listen', '<p>On your own computer, save the program in a new folder and run it there. Open <code>dry.wav</code> and <code>room.wav</code>.</p>' + done('The second one sounds as if it\'s in a hall.')),
 ('Record a real room', '<p>Go somewhere with an echo: a stairwell, a tunnel, a bathroom. Record one single clap. Save it as a WAV file, mono, 8,000 samples a second (Audacity can do this).</p>' + done('A short file that starts with the clap and ends in silence.')),
 ('Use it as h', '<p>Read your file with the <code>wave</code> module and use it in place of <code>room</code>. Scale it so that its largest value is 1.</p>' + answer('<p><code>f = wave.open("clap.wav"); data = f.readframes(f.getnframes()); room = [v / 32768 for v in struct.unpack("&lt;%dh" % (len(data) // 2), data)]</code></p>', 'Stuck? A hint') + why('It takes for ever!', 'Real echoes have no exact zeros to skip. Keep only the first 0.3 s, or install numpy and use <code>numpy.convolve</code>.') + done('Your tune, played in your stairwell.'))],
safety=['A balloon bang is loud. Keep it away from ears, pets and babies.'],
more=['Speak a sentence and put it in a cathedral. You can find free recordings of famous rooms: search for “impulse response library”.', 'Use the same trick for a guitar cabinet or an old telephone.'],
challenges=['Write convolution with your FFT from unit 5. How much faster is it?', 'Undo it: can you get the dry sound back out of the wet one? What goes wrong with noise?']))

BUILDS.append(dict(
id='deg-s1', title='A fast tone in disguise', meta='🎓 Year 2 · Signals and Systems, unit 4',
lede='Your Arduino makes a tone of 1,040 Hz, listens to it, and swears that it\'s 40 Hz. One wire is all you need.',
does=['Sends six tones and samples them 1,000 times a second.', 'Draws what the samples look like.', 'Shows two different tones with the same samples.'],
howto_note=lesson('sas4', 'Signals and Systems, unit 4') + ' Time: 40 minutes. Cost: nothing if you have an Uno.',
partA='📐 Part A: Predict it',
sim=dict(kind='steps', steps=[
 ('Fold the axis', '<p>At 1,000 samples a second, what will these tones look like? 40, 210, 490, 790, 960 and 1,040 Hz.</p>' + answer('<p>40, 210, 490, <strong>210</strong>, <strong>40</strong> and <strong>40</strong> Hz.</p>') + done('Six numbers. Three pairs of them are the same, or nearly.')),
 ('See it on a graph', f'<p>Open <a href="https://www.desmos.com/calculator" target="_blank" rel="noopener">Desmos</a>. Type <code>y = sin(2π·1040x)</code> and <code>y = sin(2π·40x)</code>. Set the x axis from 0 to 0.03. Then add the points <code>(n/1000, sin(2π·1040·n/1000))</code> with <code>n = [0...30]</code>.</p>' + done('Every dot lies on both curves. The samples can\'t tell which one it was.')),
]),
why=[('Never drift', 'next += 1000;', 'Each reading is planned from the last planned time and not from when it happened. A sample rate that wobbles makes frequencies of its own.'),
 ('Count the rises', 'if (x[k] && !x[k - 1]) rises++;', 'One rise for each period. In half a second you see half as many as in a second, so multiply by 1,000 and divide by N.')],
predict='what does 1,040 Hz look like? (40 Hz.)',
parts=[UNO, ('🟢 Three jumper wires', 'Any colour.', 'One for the test, two for the filter.', '3', '15p'), BOARD, ('〰️ 10 kΩ resistor', 'Brown, black, orange.', 'For the filter.', '1', '5p'), ('🔹 100 nF ceramic capacitor', 'Marked 104.', 'For the filter.', '1', '5p')],
partB='🛠️ Part B: Fool yourself',
real=[('One wire', '<p>Join <strong>pin 3</strong> to <strong>A0</strong>.</p>' + done('That\'s all.')),
 upload_first('deg-s1.ino', 115200, 'Six lines with a drawing each. 1,040 Hz “looks like 40 Hz”, and its drawing is the same as the real 40 Hz one, only shifted.'),
 ('Sample faster', '<p>Change <code>next += 1000</code> to <code>next += 400</code>, and <code>1000.0 / N</code> to <code>2500.0 / N</code>. Now it takes 2,500 samples a second.</p>' + done('All six tones come out right (to within about 5 Hz). Same tones, same wire: only the sampling was too slow.')),
 ('Filter first', '<p>Go back to 1,000 a second. Put 10 kΩ between pin 3 and A0, and 100 nF from A0 to GND. The cut-off is 159 Hz. Print the largest minus the smallest reading for each tone.</p>' + answer('<p>Use an int array and <code>analogRead(A0)</code> without the <code>&gt; 512</code>. The 40 Hz tone keeps almost its full size. 1,040 Hz is down to about a quarter. One RC isn\'t a sharp filter. Real systems use a better one, or sample much faster.</p>', 'What should you see?') + done('You\'ve seen that the false tone gets weaker, and that a simple filter doesn\'t remove it completely.'))],
safety=['Pin 3 is an output here. Join it only to A0, never straight to GND or 5V.'],
more=['Film a fan with your phone, and slow it down until the blades stand still.', 'Send 1,000 Hz exactly. What do you see, and why does it depend on luck?'],
challenges=['Build a strobe with an LED that makes your fan stand still. How accurate must the flash rate be?', 'A signal lies between 10,000 and 10,300 Hz. What\'s the lowest sample rate that keeps all of it?']))

BUILDS.append(dict(
id='deg-s2', title='A live spectrum display', meta='🎓 Year 2 · Signals and Systems, unit 5',
lede='Write out the FFT once, see it beat the slow way by a hundred times, then let an Arduino listen to the room with it.',
does=['Compares the FFT with its plain definition.', 'Finds two tones that are hidden in noise.', 'Lights three LEDs for low, middle and high sounds.'],
howto_note=lesson('sas5', 'Signals and Systems, unit 5') + ' Time: 45 minutes in Python, an hour with parts. Cost: about £4 if you have an Uno.',
partA='🐍 Part A: See how it works',
sim=dict(kind='steps', steps=[
 ('Count the steps', '<p>For N = 1,024, how many steps does the definition take (N × N)? And the FFT (N × log₂ N)?</p>' + answer('<p>1,048,576 against 10,240: about <strong>100 times</strong> fewer.</p>') + done('A prediction for the program.')),
 py_run('deg-s2-fft.py', done('The two agree to about 10⁻¹⁰, and the fast one is around 100 times faster (it varies with your computer). The 50 Hz tone stands out clearly.')),
 ('The half-way tone', '<p>The second tone is at 120.5 Hz with a size of 0.5. What does the first list show for it?</p>' + done('About 0.27 at 120 Hz and 0.24 at 121 Hz. It falls between two steps and shares itself out.')),
 ('What the window changed', '<p>Look at the second list.</p>' + answer('<p>The tone at 50 Hz now also fills 49 and 51: the peak is wider. In return, far away from the peak there\'s much less smear, and the half-way tone rises to 0.36.</p>') + done('You can name one gain and one cost of a window.')),
]),
why=[('Even and odd', 'fft(x[0::2]), fft(x[1::2])', 'Two half-size problems and one round of joining. Do it again for each half, and the work falls from N² to N log N.'),
 ('Fade in and out', '(1 - cos(2 * PI * k / N))', 'The recording starts and ends at 0, so it fits itself when it repeats.'),
 ('Memory', 'float re[N], im[N];', '128 × 2 × 4 bytes is 1,024 of the Uno\'s 2,048. A 256-point FFT with floats doesn\'t fit.')],
predict='how far apart are the frequencies with 4,000 samples a second and N = 128? (31.25 Hz.)',
parts=[PC, UNO, BOARD, ('🎤 MAX4466 microphone module', 'With pins soldered on. It has a small gain screw on the back.', 'Hears the room.', '1', '£3'), ('💡 Three LEDs', 'Long leg +, short leg −.', 'Low, middle and high.', '3', '30p'), ('〰️ Three 220 Ω resistors', 'Red, red, brown.', 'One for each LED.', '3', '15p')],
partB='🛠️ Part B: Listen',
real=[('Wire it', '<p>Unplug the USB.</p>' + table(['From', 'To'], [['Module VCC', 'Uno <strong>3.3V</strong> (quieter than 5V)'], ['Module GND', 'GND'], ['Module OUT', 'Uno A0'], ['Uno 5, 6, 9', '220 Ω each, then an LED\'s long leg'], ['LED short legs', 'GND']]) + done('Three LEDs, and the microphone on 3.3V.')),
 upload_first('deg-s2.ino', 115200, 'Whistle: “strongest near … Hz” follows you, in steps of 31 Hz.'),
 ('Check it with a known tone', '<p>Play 440 Hz from a tone generator app or website.</p>' + done('“strongest near 438 Hz”. That\'s step 14 × 31.25, the closest there is.')),
 ('Play some music', '<p>Turn the gain screw until loud parts light the LEDs fully and quiet ones hardly do.</p>' + done('Bass, voices and cymbals light different LEDs.') + why('Why nothing above 2,000 Hz?', 'You take 4,000 samples a second. Higher sounds are there as aliases, and this module has no filter against them.'))],
safety=['Keep test tones quiet, above all with headphones.'],
more=['Swap the LEDs for a NeoPixel strip, one light for each step.', 'Put it in a costume that reacts to the bass.'],
challenges=['Make a guitar tuner that\'s good to 1 Hz. The FFT\'s step is far too wide, so what else could you measure?', 'Write the FFT with 16-bit whole numbers, and get 256 points into the same memory.']))

BUILDS.append(dict(
id='deg-s3', title='A heart-rate filter on a chip', meta='🎓 Year 2 · Signals and Systems, unit 6',
lede='A finger sensor\'s signal is buried under drift and mains hum. Five lines of filter dig out the beats.',
does=['Works out the filter\'s numbers from the frequencies that you want.', 'Tests it on a signal that\'s spoilt on purpose.', 'Counts your pulse with an Arduino.'],
howto_note=lesson('sas6', 'Signals and Systems, unit 6') + ' Time: 45 minutes in Python, 45 with parts. Cost: about £5 if you have an Uno.',
partA='🐍 Part A: Design it',
sim=dict(kind='steps', steps=[
 ('Write the specification', '<p>What\'s the slowest and the fastest pulse you want to see, in Hz? What must go, and at which frequency?</p>' + answer('<p>42 to 180 beats a minute is <strong>0.7 to 3 Hz</strong>. Away with drift from breathing and moving (below 0.2 Hz) and with 50 Hz hum.</p>') + done('Two numbers for the pass band and two things to remove.')),
 py_run('deg-s3-design.py', done('SLOW = 0.0248 and FAST = 0.2222. The gain is 0.81 at 1.2 Hz, and 0.015 at both 0.05 Hz and 50 Hz. The raw signal gives 147 beats, the filtered one 30.')),
 ('Do it by ear and eye', '<p>In <code>filtered()</code>, take away the second high-pass (the two lines with <code>slow2</code>). Count again.</p>' + done('With the drift only half removed, it misses some beats. That\'s why there are two stages.')),
 ('Move the cut-offs', '<p>Try <code>alpha(0.7), alpha(3)</code>, exactly the edges of your band.</p>' + answer('<p>Each stage already takes away 30% at its cut-off, and two take away half. So put the cut-offs a little <strong>outside</strong> the band that you want to keep.</p>', 'Why is that worse?') + done('The gain at 1.2 Hz falls from 0.81 to about 0.62.')),
]),
why=[('From hertz to a number', '1 - math.exp(-2 * math.pi * cut / RATE)', 'The pole of an RC filter, moved from smooth time to samples: z = e^(sT).'),
 ('A line that follows you', 'top = max(two, top * 0.995);', 'Everybody\'s signal has a different size. The threshold is a third of the recent peak, and the peak is slowly forgotten.'),
 ('Impossible beats', 'if (gap > 330 && gap < 1500)', 'No heart at rest beats every 0.2 s. Throwing out nonsense is part of the design.')],
predict='what gain is left at 50 Hz? (About 0.015.)',
parts=[PC, UNO, ('❤️ Analogue pulse sensor module', 'A round board with a green LED and three wires. Many are sold as “XD-58C”.', 'Shines light into your finger and measures what comes back.', '1', '£3–5')],
partB='🛠️ Part B: Your own pulse',
real=[('Wire it', '<p>Unplug the USB.</p>' + table(['From', 'To'], [['Module +', 'Uno 5V'], ['Module −', 'GND'], ['Module S', 'Uno A0']]) + done('Three wires.')),
 upload_first('deg-s3.ino', 115200, 'Rest a fingertip on the green light and keep still. After a few seconds you get one line for each beat, and the Uno\'s own LED blinks with it.'),
 ('Check it', '<p>Count your pulse at your wrist for 30 s and double it. Compare.</p>' + done('Within about 5 beats a minute while you sit still.') + why('It jumps when I move', 'Movement changes the blood in your fingertip too, at just the same frequencies. No filter can part two things with the same frequency. Smartwatches use a motion sensor as well, to know when not to trust the light.')),
 ('Press harder', '<p>Press very hard, then very lightly.</p>' + done('Too hard squeezes the blood out, and the signal vanishes. Light and steady works best.'))],
safety=['This is a learning project and not a medical device. Don\'t use it to make decisions about your health.', 'Run it from a laptop on battery, or a USB power bank, while the sensor touches you.'],
more=['Make a prop\'s heart glow with your own beat.', 'Print the time between beats and see it change as you breathe.'],
challenges=['Replace the two smoothing stages with a 25-point FIR. Which one follows a sudden change better?', 'Find the pulse with autocorrelation from unit 1, and compare it on a noisy signal.']))
