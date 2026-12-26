# Labs for the degree syllabus, Year 2: Control Systems (app/js/degree-control.js).
# The Python programs were run. The sketches ran on a simulated ATmega328P (simavr), with the lamp, the RC ladder,
# the motor and the ball modelled in code.
from b.common import *
from b.g7_degree import done, why, UNO, BOARD, upload_first
from b.g7_degree_maths import py_run

BUILDS = []

def lesson(n): return f'Lab for <a href="degree.html#ctl{n}">Control Systems, unit {n}</a>.'
def answer(body, title='Check your answer'): return f'<details class="sc-why"><summary>{title}</summary>{body}</details>'
def finished(name, label='Show me the finished program'): return answer('<p>Try for at least twenty minutes first.</p>' + codebox(f'🐍 {name} (finished)', src(name)), label)
PC = ('💻 A browser, or Python 3', 'Nothing to install.', 'Where the program runs.', '1', '£0')
WOKWI_NEW = '<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">a new Uno project in Wokwi</a>. Delete what\'s in <code>sketch.ino</code>, paste the code below and press ▶. You don\'t need any parts: the sketch has a pretend motor inside.</p>'
def wokwi(name, see): return ('Run it with the pretend motor', WOKWI_NEW + codebox(f'⌨️ {name} (the full program)', src(name)) + done(see))
MOTOR = [('⚙️ Small geared motor with an encoder', 'N20 size, 6 V, about 300 turns a minute. It has six wires: two for the motor and four for the encoder.', 'The thing that you control.', '1', '£6–9'),
 ('🎛️ TB6612FNG motor driver', 'With pins soldered on. Good for about 1 A.', 'Lets the Uno drive the motor both ways.', '1', '£4'),
 ('🔋 4×AA holder with batteries', '6 V.', 'Feeds the motor, so the Uno doesn\'t reset.', '1', '£4')]
MOTOR_WIRES = table(['From', 'To'], [['Driver VM', 'battery +'], ['Driver VCC, encoder VCC', 'Uno 5V'], ['Driver GND, battery −, encoder GND', 'Uno GND'], ['Driver STBY', 'Uno 4'], ['Driver PWMA, AIN1, AIN2', 'Uno 5, 7, 8'], ['Driver AO1, AO2', 'the motor\'s two wires'], ['Encoder A, B', 'Uno 2, 3']])
REAL_MOTOR = ('Wire the real motor', '<p>Take the batteries out and unplug the USB first. The colours of the encoder\'s wires differ, so go by the labels on its little board.</p>' + MOTOR_WIRES + why('How many counts for one turn?', 'Count them: print <code>place()</code>, turn the output shaft ten times by hand and divide by ten. It\'s often between 200 and 700.') + done('In the sketch, change <code>#define SIMULATE 1</code> to <code>0</code>. If the counts go down when the motor goes forward, swap encoder A and B.'))
MOTOR_SAFETY = ['Clamp the motor down, and keep hair, sleeves and fingers away from the shaft.', 'Batteries out before you change a wire.', 'Feel the driver now and then. If you can\'t keep a finger on it, let it cool down.']

BUILDS.append(dict(
id='deg-s4', title='A lamp that holds the light steady', meta='🎓 Year 2 · Control Systems, unit 1',
lede='An LED and a light sensor, joined by twenty lines of code. Shine a torch at it, and the LED makes room.',
does=['Shows in a table what Kp and Ki do.', 'Holds the light at the sensor at the value you ask for.', 'Plots the target, the light and the effort.'],
howto_note=lesson(1) + ' Time: 45 minutes in Python, 45 with parts. Cost: under £1 if you have an Uno.',
partA='🐍 Part A: Tune it on the computer',
sim=dict(kind='steps', steps=[
 ('Work out the error first', '<p>One step of drive gives 3 units of light, and the room adds 50. The target is 100, with P control only and Kp = 1. Where does it settle?</p>' + answer('<p>light = 3 × (100 − light) + 50, so 4 × light = 350 and light = <strong>87.5</strong>.</p>') + done('One number, to compare with the table.')),
 py_run('deg-s4-loop.py', done('Kp = 1 gives 87.5 at 4 s. The three lines with Ki all end at exactly 100.0.')),
 ('Find the two kinds of trouble', '<p>Look at Kp = 6 with no Ki. Set <code>show=True</code> for it, and print every line (<code>k % 20</code> → <code>k % 1</code>).</p>' + done('The light jumps up and down for ever. The table\'s single number hid that. Always look at the curve.')),
 ('Choose your own pair', '<p>Find a Kp and a Ki that settle in under 0.3 s with a bump of less than 13 when the curtain opens.</p>' + answer('<p>Kp 0.2 with Ki 8 does it (0.21 s and 12.5). There are many others.</p>', 'One that works') + done('A pair, and a reason why you wouldn\'t go much higher.')),
]),
why=[('Look, compare, push', 'float error = TARGET - light;', 'The whole of control is in this line. All the rest decides how hard to push.'),
 ('Stop adding at the limit', 'if (drive == wanted)', 'If the LED is already fully on, a bigger integral can\'t help. It would only have to be worked off later.'),
 ('Same step every time', 'next += 10000;', 'Ki is “for each second”. If the steps varied, so would the control.')],
predict='where does P control with Kp = 1 settle, when the target is 100? (At 87.5.)',
parts=[PC, UNO, BOARD, ('💡 White LED and 220 Ω resistor', 'Red, red, brown.', 'The lamp.', '1', '15p'), ('🌞 Light sensor (LDR or phototransistor) and 10 kΩ resistor', 'Brown, black, orange.', 'The loop\'s eye.', '1', '50p')],
partB='🛠️ Part B: Hold real light',
real=[('Wire it', '<p>Unplug the USB.</p>' + table(['From', 'To'], [['Uno pin 9', '220 Ω, to the LED\'s long leg'], ['LED short leg', 'GND'], ['Uno 5V', 'light sensor'], ['Sensor, other leg', 'Uno A0, and 10 kΩ to GND']]) + '<p>Bend the LED so that it points at the sensor, 1 to 3 cm away.</p>' + done('A closed loop: pin 9 → light → A0 → code → pin 9.')),
 upload_first('deg-s4.ino', 115200, 'Close the Serial Monitor and open Tools → Serial Plotter. “light” sits on “target”.'),
 ('Disturb it', '<p>Shine a torch at the sensor. Then shade it with your hand.</p>' + done('“light” makes a short bump and comes back. “drive” goes the other way and stays there.') + why('It never reaches the target', 'Then the LED can\'t give enough, or the room alone is brighter than 500. Change <code>TARGET</code> to a value between dark and full light.')),
 ('Make it unstable', '<p>Double KI again and again.</p>' + done('First it overshoots, then it swings all the time. An LDR gets there sooner than a phototransistor, because it\'s slower.'))],
safety=['Don\'t look straight into a bright white LED from close up.'],
more=['Use a lamp on a MOSFET, and make a reading light that adjusts itself.', 'Hold a temperature instead, with a power resistor as a heater. Everything is a thousand times slower.'],
challenges=['Remove the wind-up line, cover the sensor for a minute, and explain what you see.', 'Let the loop tune itself: raise KI until it swings, then halve it.']))

BUILDS.append(dict(
id='deg-t1', title='Measure a motor\'s model', meta='🎓 Year 2 · Control Systems, unit 2',
lede='Give a motor one push and record where it goes. Two numbers come out, and you can predict everything else from them.',
does=['Records 60 positions in 0.6 seconds.', 'Works out the gain and the time constant from a straight line.', 'Runs with a pretend motor or with your own.'],
howto_note=lesson(2) + ' Time: 45 minutes online, an hour with parts. Cost: about £15 for a motor that you\'ll use in three labs.',
partA='💻 Part A: Find the numbers',
sim=dict(kind='steps', steps=[
 ('Predict the shape', '<p>Sketch the speed against time after you switch on. Below it, sketch the position.</p>' + answer('<p>The speed climbs like a charging capacitor. The position starts flat, bends up, and becomes a straight line.</p>') + done('Two sketches, one above the other.')),
 py_run('deg-t1-fit.py', done('Two ways, nearly the same answer: 1,405 counts a second and 78 ms from the straight line, 1,412 and 80 ms from the fit.')),
 ('See the straight line', '<p>Put the measured column into a spreadsheet or draw it on paper. Lay a ruler along the last few points, and see where it crosses zero.</p>' + done('At about 0.08 s. That\'s the time constant, read off with a ruler.')),
 wokwi('deg-t1.ino', 'Twelve positions, then K = 7.03 and tau = 80 ms.'),
 ('Check the model', '<p>What speed does your K predict for a drive of 100? Change <code>drive(200)</code> and the 200 further down, and look.</p>' + done('703 counts a second by the model, and close to that in the sketch.')),
]),
why=[('Catch every step', 'attachInterrupt(digitalPinToInterrupt(ENC_A), tick, RISING);', 'The encoder sends hundreds of pulses a second. An interrupt counts them while the program does other things.'),
 ('Which way?', 'if (digitalRead(ENC_B)) counts--; else counts++;', 'B is a quarter of a period ahead or behind, depending on the direction.'),
 ('Where the line meets zero', 'N * 0.01 - track[N - 1] / speed', 'At full speed, this distance would have taken track ÷ speed. The rest of the time was lost while speeding up, and that\'s τ.')],
predict='which time constant does the pretend motor have? (80 ms.)',
parts=[PC, UNO, BOARD] + MOTOR,
partB='🛠️ Part B: Your own motor',
real=[REAL_MOTOR,
 upload_first('deg-t1.ino', 115200, 'Your motor jerks once every few seconds, and prints its own K and tau.'),
 ('Is it linear?', '<p>Measure K at drives of 60, 100, 150, 200 and 255.</p>' + done('K falls off at low drive: friction eats a fixed part. Note the drive at which it only just moves.')),
 ('Put weight on it', '<p>Fix a wheel or a disc to the shaft and measure again.</p>' + done('Tau grows, because there\'s more to speed up. K stays nearly the same.'))],
safety=MOTOR_SAFETY,
more=['Measure at 5 V and at 6 V. Which number changes?', 'Log a whole curve and overlay the model in a spreadsheet.'],
challenges=['Find τ from the way it slows down when you coast. Why isn\'t it the same?', 'Model a cup of tea that cools down. What are K and τ?']))

BUILDS.append(dict(
id='deg-t2', title='Slow the loop down until it breaks', meta='🎓 Year 2 · Control Systems, unit 3',
lede='Same motor, same gain. Only the pause between two looks gets longer. Work out where it goes wrong, then watch.',
does=['Works out the poles in z for any loop time.', 'Tries seven loop times on a pretend or real motor.', 'Says which ones are unstable.'],
howto_note=lesson(3) + ' Time: 45 minutes online, 30 with the motor from the last lab.',
partA='💻 Part A: Find the limit',
sim=dict(kind='steps', steps=[
 ('One step by hand', '<p>τ = 80 ms and T = 80 ms. What part of its speed does the motor keep from one look to the next, with no drive?</p>' + answer('<p>e<sup>−1</sup> = <strong>0.37</strong>.</p>') + done('A number between 0 and 1.')),
 py_run('deg-t2-poles.py', done('The biggest pole passes 1 between 100 and 150 ms. The limit is about 126 ms.')),
 ('What about the gain?', '<p>Change <code>KP = 3.0</code> to 1.5, then to 6. Predict which way the limit moves.</p>' + done('A lower gain allows a slower loop. With 6, the limit is far below 126 ms.')),
 wokwi('deg-t2.ino', 'Overshoot grows from 23% to over 80%. The lines for 150 and 200 ms end in UNSTABLE.'),
 ('Why doesn\'t it run away for ever?', '<p>The theory says “it grows”. Your sketch shows a steady swing.</p>' + done('The drive can\'t go above 255. It hits its limit, and the growing stops there. Real things always have limits, and that\'s where they often break.')),
]),
why=[('A new decision every T', 'drive(KP * (GOAL - x));', 'After this line the drive stays the same until the next round. The motor goes on, and nobody looks.'),
 ('Watch in between', 'long y = place() - start;', 'The loop is slow, but the measuring isn\'t. Otherwise you\'d miss the peaks.')],
predict='at which loop time does it become unstable? (About 126 ms.)',
parts=[PC, UNO, BOARD] + MOTOR,
partB='🛠️ Part B: The real motor',
real=[REAL_MOTOR,
 upload_first('deg-t2.ino', 115200, 'You can hear it: a short click at 5 ms, a wobble at 50 ms, and wild swinging at 200 ms.'),
 ('Compare with the theory', '<p>Put your own K and tau from the last lab into the Python program.</p>' + done('A limit for your motor. The real one is often a bit more patient, because friction calms it down.'))],
safety=MOTOR_SAFETY,
more=['Add a <code>delay(20)</code> to a good loop, as if you were sending data. What does it do?', 'Print the loop time that you really get.'],
challenges=['Keep T = 150 ms and make it stable again, without lowering Kp by more than a third.', 'Work out the limit on paper from the trace and the determinant.']))

BUILDS.append(dict(
id='deg-t3', title='Predict the gain that makes it sing', meta='🎓 Year 2 · Control Systems, unit 4',
lede='Three resistors, three capacitors and a loop in code. Work out at which gain it starts to swing by itself, and at which frequency. Then prove it.',
does=['Lists gain and phase of a three-stage RC ladder.', 'Raises the gain in steps and gives a kick each time.', 'Finds the gain where the ringing doesn\'t die away.'],
howto_note=lesson(4) + ' Time: an hour in Python, 45 minutes with parts. Cost: about £1 if you have an Uno.',
partA='🐍 Part A: Predict',
sim=dict(kind='steps', steps=[
 ('By hand', '<p>The ladder gives 1 ÷ (s³ + 5s² + 6s + 1), with s in units of 1 ÷ RC. Put in s = jω. At which ω is the j part zero, and what\'s left?</p>' + answer('<p>−jω³ + 6jω = 0, so ω = √6 = 2.45. What\'s left is 1 − 5ω² = <strong>−29</strong>. With RC = 0.1 s: f = 2.45 ÷ (2π × 0.1) = <strong>3.9 Hz</strong>.</p>') + done('A gain and a frequency.')),
 py_run('deg-t3-bode.py', done('A table of gain and phase. The last line still says 0.00 Hz and 0.0.')),
 ('Finish it', '<p>Write the search: find the frequency where the phase is −180°, and the gain at which the loop gain is 1.</p>' + answer('<p>At −180° the number has no j part. <code>chain(f).imag</code> changes its sign there. Halve the range again and again.</p>', 'Stuck? A hint') + done('3.90 Hz and 29.0, the same as by hand.')),
 ('Margins', '<p>You run the loop with a gain of 10. How much is the gain margin, in times and in dB?</p>' + answer('<p>29 ÷ 10 = <strong>2.9 times</strong>, or 9.2 dB.</p>') + done('Two ways to say how safe you are.')),
 ('Compare', finished('deg-t3.py') + done('The same two numbers.')),
]),
why=[('The minus sign', 'MIDDLE - gain * x', 'Too high, so push down. Half a period of delay in the ladder turns this into a push in the wrong direction.'),
 ('A kick', 'if (k < 100) out = 5;', 'Without a kick, a loop just over the edge might rest for a long time. Real life always gives you one.')],
predict='at which frequency will it sing? (3.9 Hz.)',
parts=[PC, UNO, BOARD, ('〰️ Three 10 kΩ resistors', 'Brown, black, orange.', 'One for each stage.', '3', '15p'), ('🔋 Three 10 µF electrolytic capacitors', 'The stripe marks −.', 'Each one delays the signal a bit more.', '3', '30p')],
partB='🛠️ Part B: Make it sing',
real=[('Wire the ladder', '<p>Unplug the USB.</p>' + table(['From', 'To'], [['Uno pin 9', '10 kΩ, to node 1'], ['Node 1', '10 µF to GND, and 10 kΩ to node 2'], ['Node 2', '10 µF to GND, and 10 kΩ to node 3'], ['Node 3', '10 µF to GND, and Uno A0']]) + done('All three stripes at GND.')),
 upload_first('deg-t3.ino', 115200, 'One line every 12 s. At first the swing is a few mV. From a gain of about 30 it says SINGS at 3.5 to 4 Hz.'),
 ('Why isn\'t it exactly 29?', '<p>Capacitors like these are ±20%, but if all three are off by the same amount, only the frequency changes. If they differ, the gain changes too.</p>' + done('You can name at least one more reason. (The loop\'s own delay of about 1 to 2 ms, the PWM\'s steps, the reading\'s noise.)')),
 ('Change the tone', '<p>Swap the resistors for 4.7 kΩ. Predict the new gain and frequency.</p>' + done('The gain stays at 29, and the frequency becomes 8.3 Hz.'))],
safety=['Put the capacitors in the right way round. The stripe goes to GND.'],
more=['Add an LED on pin 9 and watch it breathe at the critical gain.', 'Draw the Nyquist curve from the Python table on squared paper.'],
challenges=['Add a D part so that a gain of 60 is stable.', 'Build it without a chip: one transistor with a gain above 29 and the same ladder. It\'s called a phase-shift oscillator.']))

BUILDS.append(dict(
id='deg-t4', title='Turn a shaft to a specification', meta='🎓 Year 2 · Control Systems, unit 5',
lede='A quarter turn in under 0.3 s, with less than 10% overshoot, and no more than 3° off. Choose two poles, and work out the gains.',
does=['Shows how the poles move as you raise the gain.', 'Works out Kp and Kd from the behaviour you want.', 'Marks your loop with PASS or FAIL.'],
howto_note=lesson(5) + ' Time: an hour and a half online, 30 minutes with the motor from unit 2.',
partA='💻 Part A: Design it',
sim=dict(kind='steps', steps=[
 ('Turn the specification into poles', '<p>Overshoot below 10% and settled in 0.3 s. Which ζ and which ω do you choose?</p>' + answer('<p>ζ above 0.6 and ζω above 13. For example ζ = 0.8 and ω = 22, which leaves a margin.</p>') + done('Two numbers with a reason.')),
 py_run('deg-t4-locus.py', done('With only Kp, the real part gets stuck at about −6.2 (−1 ÷ 2τ), however high the gain. So Kp alone can\'t do it. Your own design still has zeros.')),
 ('Find Kp and Kd', '<p>Compare <code>τs² + (1 + K·Kd)s + K·Kp</code> with <code>s² + 2ζωs + ω²</code>, and fill in the two lines.</p>' + answer('<p>Divide the first one by τ. Then the two s terms must be equal, and so must the two constant terms.</p>', 'Stuck? A hint') + done('Kp 5.49 and Kd 0.257: 1% overshoot, settled after 0.17 s.')),
 wokwi('deg-t4.ino', 'With Kp = 0.8 and Kd = 0 it says FAIL: it creeps and takes over half a second.'),
 ('Use your gains', '<p>Put your Kp and Kd into the sketch.</p>' + done('PASS for +90 and for −90 degrees, settled after about 0.19 s.')),
 ('Try to do without D', '<p>Set Kd to 0 and try Kp = 3 and 5.5.</p>' + done('FAIL: 29% and 37% overshoot. The poles only moved up, not left.')),
 ('Compare', finished('deg-t4.py') + done('Your formulas and these agree.')),
]),
why=[('D from the speed', '- KD * speed', 'It brakes when the shaft moves, whatever the target does.'),
 ('A coarse encoder', 'speed += 0.3 * ((x - last) / 0.005 - speed);', 'One count in 5 ms already looks like 200 counts a second. Smoothing makes that usable, and costs a few milliseconds.')],
predict='how far left do the poles get with Kp alone? (To −6.25, which is −1 ÷ 2τ.)',
parts=[PC, UNO, BOARD] + MOTOR,
partB='🛠️ Part B: The real motor',
real=[REAL_MOTOR,
 ('Put in your numbers', '<p>Set <code>COUNTS</code> to your motor\'s counts for one turn. Work out new gains from the K and tau of your own motor.</p>' + done('Four numbers in the sketch that belong to your motor.')),
 upload_first('deg-t4.ino', 115200, 'It turns a quarter turn, back again, and marks itself.'),
 ('Fix what\'s left', '<p>If it fails, change <strong>one</strong> gain at a time. Too much overshoot: Kd up. Stops too early: Kp up. Buzzes: Kd down.</p>' + done('PASS five times in a row. Write down what you changed and why.'))],
safety=MOTOR_SAFETY,
more=['Glue a pointer on it and make a dial that turns to any number you type.', 'Add a small I part, and get the error under 1°.'],
challenges=['Halve the settling time. What stops you, the gains or the motor?', 'Hold the shaft by hand while it moves. Add something that notices and switches off.']))

BUILDS.append(dict(
id='deg-t5', title='Balance a ball on a beam', meta='🎓 Year 2 · Control Systems, unit 6',
lede='A ball on a tilting ruler never rests by itself. A sensor, a servo and a PID loop keep it exactly where you want.',
does=['Draws the ball\'s place in the serial monitor, twice a second.', 'Moves it to a new place every 10 seconds.', 'Works with a pretend beam or a real one.'],
howto_note=lesson(6) + ' Time: an hour online, an afternoon to build. Cost: about £12 if you have an Uno.',
partA='💻 Part A: Tune it in a simulator',
sim=dict(kind='steps', steps=[
 ('Work out the gains', '<p>1° of tilt gives the ball 12.2 cm/s². You want ω = 2 a second and ζ = 0.8. Find Kp and Kd.</p>' + answer('<p>Kp = 4 ÷ 12.2 = <strong>0.33</strong>. Kd = 2 × 0.8 × 2 ÷ 12.2 = <strong>0.26</strong>.</p>') + done('Two gains in degrees for each cm, and for each cm/s.')),
 ('Run it in Wokwi', WOKWI_NEW.replace('motor inside', 'beam inside') + codebox('⌨️ deg-t5.ino (the full program)', src('deg-t5.ino')) + done('The O runs to the | at 15 cm within about 3 s and stays there. At 10 s the target jumps to 22 cm.')),
 ('Take out D', '<p>Set <code>KD = 0</code>. Say first what will happen.</p>' + done('It rolls to and fro, further each time, until it hits the ends.')),
 ('Take out I', '<p>Set KD back, and <code>KI = 0</code>.</p>' + done('It rests about 3 cm away from the target. The pretend table is 1° off, and P needs an error to push against that: 1° ÷ 0.33 = 3 cm.')),
 ('Too much I', '<p>Try KI = 0.5, and then 1.2.</p>' + done('With 0.5 it overshoots by several cm and swings for about 8 s. With 1.2 it never rests. The integral always comes too late.')),
]),
why=[('Not on the error', 'KP * error + total - KD * speed', 'When the target jumps, the error jumps, but the ball\'s speed doesn\'t. So there\'s no kick.'),
 ('Infrared to centimetres', '12.08 * pow(max(volts, 0.3), -1.058)', 'A curve fitted to the sensor\'s datasheet. Yours will be a little different, so check it against a ruler.'),
 ('A limit, and no wind-up', 'if (degrees == wanted)', 'The beam may tilt by 6° at most. While it\'s there, the integral waits.')],
predict='with KI = 0, how far from the target does the ball rest? (About 3 cm.)',
parts=[UNO, BOARD, ('🦾 Servo, SG90 or MG90S', 'Three wires.', 'Tilts the beam.', '1', '£3'), ('👁️ Sharp GP2Y0A41SK0F distance sensor', 'Measures 4 to 30 cm with infrared. It comes with a cable.', 'Sees the ball.', '1', '£7'), ('📏 A 30 cm channel', 'Folded card, a U-shaped plastic strip, or two rulers in a V.', 'The beam.', '1', '£1'), ('🏓 Table tennis ball', 'White, so that the sensor sees it well.', 'The ball.', '1', '50p'), ('🔋 5 V supply for the servo, 1 A', 'A USB power bank with a cut cable, or a 4×AA holder with rechargeable cells.', 'The servo pulls too much for the Uno.', '1', '£5'), ('🥫 470 µF capacitor', 'The stripe marks −.', 'At the servo\'s supply.', '1', '20p')],
partB='🛠️ Part B: Build the beam',
real=[('Build the frame', '<p>Hinge the beam at its middle, about 8 cm above the table: a straw glued across it, with a skewer through the straw, is enough. Join one end to the servo\'s arm with a stiff wire. Use the arm\'s <strong>inner</strong> hole, so that a large servo angle makes a small tilt.</p>' + done('The beam moves freely, and the ball rolls along it without sticking.')),
 ('Fix the sensor', '<p>Put it at one end, looking along the channel at the height of the ball\'s middle. The ball must not come closer than 4 cm, so glue a stop there.</p>' + done('A stop at each end.')),
 ('Wire it', table(['From', 'To'], [['Servo signal (orange or yellow)', 'Uno 9'], ['Servo + (red)', '5 V supply +'], ['Servo − (brown or black)', '5 V supply −, and Uno GND'], ['470 µF', 'across the servo\'s supply, stripe to −'], ['Sensor yellow, red, black', 'Uno A0, 5V, GND (check with your sensor\'s datasheet)']]) + done('Uno and servo supply share GND.')),
 ('Calibrate', '<p>Set <code>SIMULATE</code> to 0. In a small test sketch print <code>readBall()</code>, and compare with a ruler at 5, 10, 15, 20 and 25 cm. Then find the servo angle that\'s level (<code>LEVEL</code>), and how many servo degrees make one degree of beam (<code>LINK</code>).</p>' + done('Readings within 1 cm, and two numbers of your own.')),
 upload_first('deg-t5.ino', 115200, 'Put the ball in. It rolls about and then settles near 15 cm.'),
 ('Tune', '<p>Start with KI = 0. If it rolls to and fro, raise KD. If it\'s lazy, raise KP. Add KI last.</p>' + why('It shivers all the time', 'The sensor\'s noise gets through KD to the servo. Smooth more, or lower KD. Another 10 µF from the sensor\'s 5V to GND helps too.') + done('Push the ball with a finger. It comes back within a few seconds.'))],
safety=['Keep fingers away from the servo arm while it runs.', 'Don\'t look into the sensor from close up. It sends out infrared light.'],
more=['Set the target with a knob.', 'Film it, and compare the overshoot with the simulator.'],
challenges=['Move the target slowly along a sine. How far does the ball lag behind?', 'Two servos and a plate instead of a beam: keep a ball in the middle of a tray.']))
