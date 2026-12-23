# Labs for the degree syllabus, Year 1: Mathematics 1A (app/js/degree-maths1.js).
# The answers quoted here come from running the scripts, from ngspice, and from running the sketches' sums
# against a simulated circuit on a PC.
from b.common import *
from b.g7_degree import done, why, LT_INSTALL, lt_run, ADD_TRACE, CURSOR, UNO, BOARD, METER, upload_first

BUILDS = []

def lesson(n): return f'Lab for <a href="degree.html#ma1{n}">Mathematics 1A, unit {n}</a>.'

PY = '<a href="https://www.programiz.com/python-programming/online-compiler/" target="_blank" rel="noopener">Programiz\'s online Python compiler</a>'

def py_run(name, look):
    return ('Run the program', f'<p>Open {PY}. It runs in your browser, on a phone too, with nothing to install. Any other Python 3 works as well. Delete what\'s there, paste this and press <strong>Run</strong>.</p>'
            + codebox(f'🐍 {name} (the full program)', src(name)) + look)

def tc_code(name, see):
    return ('Run the code', '<p>Click <strong>Code</strong>, choose <strong>Text</strong>, delete what\'s there and paste this. Start the simulation and open the Serial Monitor at the bottom.</p>'
            + codebox(f'⌨️ {name} (the full program)', src(name)) + done(see))

RC_PLACE = place([('Arduino Uno R3', '', 'on the workplane'), ('Breadboard Small', '', 'beside it'), ('Resistor', '10 kΩ', '<strong>b5</strong> and <strong>b10</strong>'), ('Polarized Capacitor', '100 µF', '+ in <strong>c10</strong>, − in <strong>c12</strong>')])
RC_WIRES = [('Uno pin <strong>8</strong>', '<strong>a5</strong>', 'Yellow'), ('Uno <strong>A0</strong>', '<strong>a10</strong>', 'Green'), ('Uno <strong>GND</strong>', 'Top blue rail', 'Black'), ('<strong>a12</strong>', 'Top blue rail', 'Black')]
RC_TABLE = table(['From', 'To'], [['Uno pin 8', '10 kΩ, one end'], ['10 kΩ, other end', 'capacitor + and Uno A0'], ['Capacitor − (stripe)', 'GND']])
RC_PARTS = [UNO, BOARD, METER,
 ('〰️ 10 kΩ resistor', 'Brown, black, orange. Sets how fast the capacitor fills.', 'Measure it and put the real value in the code.', '1', '5p'),
 ('🥫 100 µF electrolytic capacitor, 10 V or more', 'Stores charge. The stripe marks −.', 'With 10 kΩ it gives a time constant of 1 second, slow enough to watch.', '1', '20p')]
CAP_SAFETY = 'Check the capacitor\'s stripe goes to GND. An electrolytic capacitor connected backwards can burst.'

# ---------------------------------------------------------------- unit 1
BUILDS.append(dict(
id='deg-m4', title='Phase meter', meta='🎓 Year 1 · Maths 1A, unit 1',
lede='Send a wave through a resistor and a capacitor, and let an Arduino work out the one complex number that says how much smaller and how much later it comes out.',
does=['Measures an RC filter at five frequencies.', 'Prints H as a + jb, and as a size and an angle.', 'Puts your prediction beside each reading.'],
howto_note=lesson(1) + ' Time: an hour online, half an hour with parts. Cost: under £1 if you have an Uno.',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>R = 10 kΩ and C = 1 µF, so H = 1 ÷ (1 + jx) with x = 2πf × RC. Work out H as a + jb, then its size and its angle, for <strong>5 Hz</strong>, <strong>15.9 Hz</strong> and <strong>60 Hz</strong>.</p><details class="sc-why"><summary>Check your answers</summary>' + table(['Frequency', 'H', 'Size', 'Angle'], [['5 Hz', '0.910 − j0.286', '0.954', '−17.4°'], ['15.9 Hz', '0.5 − j0.5', '0.707', '−45°'], ['60 Hz', '0.066 − j0.248', '0.256', '−75.1°']]) + '</details>' + done('You have three complex numbers.')),
 ('Plot them', '<p>On squared paper, draw an across axis from 0 to 1 and a j axis from 0 down to −0.6. Mark your three points and draw an arrow to each from the centre.</p>' + done('The three arrow tips lie on a half circle that runs from 1 to 0. Every RC low-pass filter gives that same half circle.')),
 ('Build it in Tinkercad', tc_new() + place([('Arduino Uno R3', '', 'on the workplane'), ('Breadboard Small', '', 'beside it'), ('Resistor', '10 kΩ', '<strong>b5</strong> and <strong>b10</strong>'), ('Capacitor', '1 µF', '<strong>c10</strong> and <strong>c12</strong>')]) + wires([('Uno pin <strong>8</strong>', '<strong>a5</strong>', 'Yellow'), ('Uno <strong>A0</strong>', '<strong>d5</strong>', 'Orange'), ('Uno <strong>A1</strong>', '<strong>a10</strong>', 'Green'), ('Uno <strong>GND</strong>', 'Top blue rail', 'Black'), ('<strong>a12</strong>', 'Top blue rail', 'Black')]) + done('A0 watches the wave going in and A1 watches it coming out.')),
 tc_code('deg-m4.ino', 'Five lines, one for each frequency. A round takes about 9 seconds, and longer in the simulator. At 15.9 Hz the size is close to 0.707 and the angle close to −45°.'),
 ('Move the corner', '<p>Change the capacitor to <strong>2 µF</strong>. Before you run it, work out the new angle at 15.9 Hz. Leave C alone in the code, so “predicted” still shows the old answer.</p><details class="sc-why"><summary>Check your answer</summary><p>x doubles to 2, so the angle is −tan⁻¹(2) = <strong>−63.4°</strong> and the size is 1 ÷ √5 = 0.447.</p></details>' + done('The reading matches your new prediction and not the printed one.')),
]),
why=[('A square wave is enough', 'digitalWrite(DRIVE, k < N / 2 ? HIGH : LOW);', 'The Uno can\'t make a sine by itself, but a square wave has one hidden inside it at the same frequency, along with smaller, faster ones. You\'ll prove that in Maths 1B.'),
 ('Picking out one sine', 'outRe += b * cos(late);  outIm -= b * sin(late);', 'Multiply the readings by a cosine and add them up over whole waves. Anything at another frequency cancels to nearly nothing. What\'s left is the across part, and the sine gives the j part.'),
 ('Dividing two complex numbers', 'float re = (outRe * inRe + outIm * inIm) / d;', 'This is the conjugate method from the lesson, written out. H = out ÷ in.'),
 ('A delay is an angle', 'float late = angle + 2 * PI * f * A1_LATE;', 'The Uno reads A1 about 112 µs after A0. At 60 Hz that\'s 2.4° of a wave, so the code allows for it.')],
predict='what would H be at 0 Hz? (1, with no angle. The capacitor has all the time it needs, so the output equals the input.)',
parts=[UNO, BOARD, ('〰️ 10 kΩ resistor', 'Brown, black, orange.', 'The R in the filter. Measure it first.', '1', '5p'), ('🔹 1 µF capacitor, film if you can get it', 'Marked 105 or 1µ0.', 'The C in the filter. Film types are usually within 5% or 10%. If yours is electrolytic, the stripe goes to GND.', '1', '30p')],
real=[
 ('Wire it', '<p>Unplug the USB. Use the same holes as in Tinkercad.</p>' + table(['From', 'To'], [['Uno pin 8', '10 kΩ, one end, and Uno A0'], ['10 kΩ, other end', '1 µF capacitor and Uno A1'], ['Capacitor, other leg', 'GND']]) + done('A0 is on the pin 8 side of the resistor and A1 is on the capacitor side.')),
 upload_first('deg-m4.ino', 9600, 'Five lines appear every dozen seconds or so.'),
 ('Find your real capacitor', '<p>At 15.9 Hz, x = tan(the measured angle, without its minus sign). C is then x ÷ (2πf × R).</p>' + done('You have your capacitor\'s real value. Put it in the code as C, and every prediction should now match to about 1° and 0.01. Type your angle at 15.9 Hz into the lab step of the unit.')),
],
safety=['Pin 8 must never be joined straight to GND. The 10 kΩ resistor keeps the current under 1 mA here.'],
more=['Swap R and C to make a high-pass filter. The angle turns positive: the output is ahead.', 'Measure an unknown capacitor with it. You\'ve made a capacitance meter.'],
challenges=['Put two RC filters in a row. Predict H as a product, measure it, and explain why it\'s a little off.', 'Find a frequency range where the Uno can\'t keep up, and say which line of the code runs out of time.']))

# ---------------------------------------------------------------- unit 2
BUILDS.append(dict(
id='deg-m2', title='Breathing LED from a sine table', meta='🎓 Year 1 · Maths 1A, unit 2',
lede='Two LEDs breathe side by side. One follows a pure sine. The other is corrected for the way your eye works, and looks far smoother.',
does=['Works out 64 points of a sine wave and stores them.', 'Fades two LEDs from the same table.', 'Shows the difference between brightness and what your eye sees.'],
howto_note=lesson(2) + ' Time: an hour. Cost: about £1 if you have an Uno.',
sim=dict(board='uno', libs=[], code='deg-m2.ino', baud=115200,
 pre=[('Predict the table', '<p>The table has 64 steps for one full wave, squeezed into 0 to 255. Work out entries <strong>0</strong>, <strong>16</strong>, <strong>32</strong> and <strong>48</strong>. Then work out how long one breath takes with 31 ms a step.</p><details class="sc-why"><summary>Check your answers</summary><p>sin is 0, 1, 0 and −1 at those points, so the entries are <strong>128, 255, 128, 0</strong> (127.5 rounds up). 64 × 31 ms = <strong>1.98 s</strong>.</p></details>' + done('Four entries and a time.'))],
 parts=[('r1', 'wokwi-resistor', {'value': '220'}, '220 Ω (plain)'), ('d1', 'wokwi-led', {'color': 'blue'}, 'Plain LED'), ('r2', 'wokwi-resistor', {'value': '220'}, '220 Ω (corrected)'), ('d2', 'wokwi-led', {'color': 'blue'}, 'Corrected LED')],
 wires=[['uno:9', 'r1:1', 'green'], ['r1:2', 'd1:A', 'green'], ['d1:C', 'uno:GND.1', 'black'], ['uno:10', 'r2:1', 'blue'], ['r2:2', 'd2:A', 'blue'], ['d2:C', 'uno:GND.1', 'black']],
 tests=[('Run it', '<p>Press ▶.</p>' + done('The table appears in four rows: up to 255, back to 128, down to 0, and up again. Then both LEDs breathe, and each breath prints a time close to 1.98 s. The first one prints about 0.03 s less, because the clock starts one step late.')),
  ('Compare the two', '<p>Watch the plain LED near the dark end, then near the bright end. Do the same with the corrected one.</p>' + done('The plain one rushes out of the dark and seems stuck on bright. The corrected one rises evenly. The effect is much clearer on real LEDs than on a screen.'))]),
why=[('Radians', 'float angle = 2 * PI * i / N;', 'i ÷ N goes from 0 to 1 over the table, so the angle goes once round the circle.'),
 ('Shift and stretch', 'table[i] = round(127.5 + 127.5 * sin(angle));', 'The same formula you built in the lesson: middle plus height times sine.'),
 ('Work it out once', 'byte table[N];', 'sin() is slow on an Uno. A table costs 64 bytes and after that each value is just a lookup. Synthesisers have used this trick for decades.'),
 ('Correcting for the eye', 'round(255 * fraction * fraction)', 'Your eye squashes bright levels together. Squaring first undoes most of that.')],
predict='what happens to the breath if you make the table 128 entries long and change nothing else? (It takes twice as long, 3.97 s, in finer steps.)',
parts=[UNO, BOARD, ('💡 Two LEDs of the same colour', 'Long leg +, short leg −.', 'They must match, or you\'d be comparing LEDs instead of curves.', '2', '20p'), ('〰️ Two 220 Ω resistors', 'Red, red, brown.', 'Limit each LED to about 10 mA.', '2', '10p')],
real=[('Time ten breaths', '<p>Use your phone\'s stopwatch. Time ten breaths and divide by ten.</p>' + done('About 1.98 s. Type it into the lab step of the unit.') + why('Why ten?', 'Your thumb is out by a fifth of a second or so. Spread over ten breaths, that error is ten times smaller.'))],
safety=['Each LED needs its own resistor.'],
more=['Make the second LED run a quarter of a wave behind the first: read the table at (i + 48) % 64.', 'Use the table to move a servo smoothly from side to side.'],
challenges=['Try a power of 2.2 instead of squaring, without using pow() in the loop.', 'Store only a quarter of the wave (17 values) and rebuild the rest from it.']))

# ---------------------------------------------------------------- unit 3
BUILDS.append(dict(
id='deg-m5', title='Watch a simulation settle', meta='🎓 Year 1 · Maths 1A, unit 3',
lede='Write a circuit simulator in a dozen lines, make its time step smaller and smaller, and see the answer close in on the truth.',
does=['Simulates a charging capacitor with 11 different step sizes.', 'Prints the answer and the error for each.', 'Shows how to tell when a simulation is good enough.'],
howto_note=lesson(3) + ' Time: 45 minutes. Cost: nothing.',
partA='🐍 Part A: Do it in Python',
sim=dict(kind='steps', steps=[
 ('Do two steps by hand', '<p>5 V charges 100 µF through 10 kΩ, so RC = 1 s. Each step adds (5 − v) × dt ÷ RC to v. Start at 0 and take <strong>two</strong> steps of 0.5 s. Then take <strong>four</strong> steps of 0.25 s.</p><details class="sc-why"><summary>Check your answers</summary><p>Two steps: 2.5 V, then <strong>3.75 V</strong>. Four steps: 1.25, 2.19, 2.89, then <strong>3.42 V</strong>. The true answer is 3.161 V.</p></details>' + done('Two answers, and you can say why both are too high.')),
 py_run('deg-m5-settle.py', done('11 lines of results. The first two match your sums: 3.75000 V and 3.41797 V.')),
 ('Find the pattern', '<p>Read down the error column. What does each error divide into the one above?</p>' + done('It starts a little over 2 and settles at 2. Halve the step and you halve the error, so this is called a <strong>first-order</strong> method.')),
 ('Predict one you haven\'t run', '<p>From the pattern, what error would 4,096 steps give? Change <code>2048</code> to <code>4096</code> in the <code>while</code> line and check.</p><details class="sc-why"><summary>Check your answer</summary><p>Half of 0.449 mV: about <strong>0.225 mV</strong>.</p></details>' + done('Your prediction was right.')),
 ('Break it', '<p>At the bottom of the program add these two lines:</p>' + codebox('🐍 Add this', 'END = 50.0\nprint(simulate(20), simulate(1000))') + '<p>That\'s 50 seconds, first in steps of 2.5 s, then in steps of 0.05 s.</p>' + done('The first answer is about <strong>−16,621 V</strong>, which is nonsense. The second is 5.0 V. A step of more than two time constants makes this method blow up.')),
]),
why=[('One small step', 'v = v + i * dt / C', 'A current i flowing for dt seconds carries i × dt of charge, and that raises the voltage by the charge ÷ C.'),
 ('Pretending nothing changes', 'i = (V - v) / R', 'During one step the program treats the current as fixed. It isn\'t, and that\'s the whole error. Make the step short enough and it nearly is.')],
predict='LTspice uses a cleverer method where halving the step cuts the error by 4. How many halvings make its error 1,000 times smaller? (Five: 4 × 4 × 4 × 4 × 4 = 1,024. This program needs ten.)',
more=['Add a second capacitor and resistor. Now you can simulate something that\'s hard to do on paper.', 'Print v at every step and draw the curve in a spreadsheet.'],
challenges=['Improve the method: take a trial step, average the slope at both ends, and use that. Show that the error now falls by 4 each time.', 'Make the program choose its own step size.']))

# ---------------------------------------------------------------- unit 4
BUILDS.append(dict(
id='deg-m6', title='Current from a slope', meta='🎓 Year 1 · Maths 1A, unit 4',
lede='The Arduino can\'t measure current. But it can see how fast a capacitor\'s voltage rises, and that\'s enough.',
does=['Logs a capacitor charging.', 'Finds its current from the slope, i = C × dv/dt.', 'Checks that against Ohm\'s law on the resistor.'],
howto_note=lesson(4) + ' Time: an hour online, half an hour with parts. Cost: under £1 if you have an Uno.',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>5 V charges 100 µF through 10 kΩ. When the capacitor is at 2.5 V, what\'s the current, and how fast is the voltage rising?</p><details class="sc-why"><summary>Check your answers</summary><p>I = 2.5 ÷ 10,000 = <strong>0.25 mA</strong>. Slope = I ÷ C = 0.00025 ÷ 0.0001 = <strong>2.5 V/s</strong>.</p></details>' + done('Two numbers.')),
 ('Build it in Tinkercad', tc_new() + RC_PLACE + wires(RC_WIRES) + done('The capacitor\'s − leg is on the blue rail with GND.')),
 tc_code('deg-m6.ino', 'After a short wait, 25 lines appear. The two current columns agree closely all the way down, and are about 0.25 mA near 2.5 V.'),
 ('Hurry it up', '<p>Change <code>STEP_MS</code> to <strong>10</strong> and run it again. Look only at the slope column.</p>' + why('What happened?', 'One step of the Uno\'s converter is 4.9 mV. In 200 ms the voltage climbs hundreds of millivolts, so 4.9 mV hardly matters. In 10 ms it climbs only about 40 mV near the start, and one converter step is more than a tenth of that.') + done('The slope column jumps about, and the Ohm\'s law column stays smooth. Put STEP_MS back to 200.')),
]),
why=[('A slope from two points', 'float slope = (now - before) / (STEP_MS / 1000.0);', 'Change in volts ÷ change in time. The limit isn\'t needed: 200 ms is short next to the 1 second time constant.'),
 ('The slope belongs in the middle', 'float middle = (now + before) / 2;', 'The slope between two readings is closest to the true slope halfway between them. Compare it with the current there.'),
 ('Averaging', 'for (int i = 0; i < 16; i++) total += analogRead(A0);', 'Differentiating makes noise bigger, so get rid of as much as you can first.')],
predict='the capacitor is full and the slope column reads 0. Is the supply still connected? (Yes. A steady voltage means no capacitor current, whatever the voltage is.)',
parts=RC_PARTS,
real=[
 ('Wire it', '<p>Unplug the USB. Use the same holes as in Tinkercad.</p>' + RC_TABLE + done('The capacitor\'s stripe goes to GND.')),
 upload_first('deg-m6.ino', 9600, 'It waits while the capacitor empties, then prints 25 lines.'),
 ('Find your real capacitance', '<p>If the slope column is always, say, 15% below the Ohm\'s law column, your capacitor is really 15% <strong>bigger</strong> than C in the code. Both parts carry the same current, so the only thing left to blame is C. (Measure R first.)</p>' + done('You\'ve corrected C and the columns now agree. Type the slope\'s current near 2.5 V into the lab step of the unit.')),
],
safety=[CAP_SAFETY],
more=['Use the slope of a temperature sensor to warn that something is heating up fast, before it\'s hot.', 'Swap in an unknown capacitor and work out its value.'],
challenges=['Fit a straight line through five readings to get each slope, and measure how much steadier it is.', 'Predict the current 1.7 seconds after the start, then check it.']))

# ---------------------------------------------------------------- unit 5
BUILDS.append(dict(
id='deg-m7', title='Coulomb counter', meta='🎓 Year 1 · Maths 1A, unit 5',
lede='Add up tiny slices of current to count charge. Test your counter on a capacitor, where you know the answer, then use it to find what a battery really holds.',
does=['Integrates current with the trapezium rule.', 'Measures a capacitor\'s true value from its charge.', 'Measures a real battery\'s capacity in mAh.'],
howto_note=lesson(5) + ' Time: an hour online, an hour with parts, then most of a day running by itself for the battery. Cost: about £2 if you have an Uno.',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>A 470 µF capacitor is charged and then empties through 10 kΩ. How much charge comes out? And roughly how long until it\'s nearly empty?</p><details class="sc-why"><summary>Check your answers</summary><p>Q = C × V = 0.00047 × 5 = <strong>2.35 mC</strong>. One time constant is 4.7 s, so five take about <strong>24 s</strong>.</p></details>' + done('A charge and a time.')),
 ('Build it in Tinkercad', tc_new() + place([('Arduino Uno R3', '', 'on the workplane'), ('Breadboard Small', '', 'beside it'), ('Resistor', '220 Ω', '<strong>b5</strong> and <strong>b10</strong>'), ('Polarized Capacitor', '470 µF', '+ in <strong>c10</strong>, − in <strong>c12</strong>'), ('Resistor', '10 kΩ', '<strong>e10</strong> and <strong>f10</strong>, across the gap')]) + wires([('Uno pin <strong>8</strong>', '<strong>a5</strong>', 'Yellow'), ('Uno <strong>A0</strong>', '<strong>a10</strong>', 'Green'), ('Uno <strong>GND</strong>', 'Top blue rail', 'Black'), ('<strong>a12</strong>', 'Top blue rail', 'Black'), ('<strong>j10</strong>', 'Bottom blue rail', 'Black'), ('Bottom blue rail', 'Top blue rail', 'Black')]) + done('The 220 Ω fills the capacitor and the 10 kΩ empties it.')),
 tc_code('deg-m7.ino', 'It starts at about 4.9 V, counts up quickly and then slowly, and stops after about 22 seconds near <strong>2.28 mC</strong>. It then works out a capacitance close to 470 µF.'),
 ('Explain the gap', '<p>You predicted 2.35 mC and it counted about 2.28 mC. Find both reasons before you open the box.</p><details class="sc-why"><summary>Check your answer</summary><p>The 220 Ω and 10 kΩ resistors make a divider, so the capacitor only fills to 5 × 10 ÷ 10.22 = 4.89 V. And the count stops at 0.05 V, not at 0. So the charge is 470 µF × (4.89 − 0.05) = 2.28 mC.</p></details>' + done('Your sum gives 2.28 mC.')),
]),
why=[('One trapezium', 'float amps = (before + now) / 2 / LOAD;\ncoulombs += amps * (STEP_MS / 1000.0);', 'Average the two readings, turn that into a current with Ohm\'s law, and multiply by the time between them. That\'s one slice of area.'),
 ('Letting go of the pin', 'pinMode(CHARGE, INPUT);', 'Left as an output at 0 V, pin 8 would drain the capacitor through 220 Ω, and you\'d miss that charge.'),
 ('Keeping time', 'next += STEP_MS;', 'Adding to the last target, and not to “now”, stops small delays from piling up over a run of many hours.')],
predict='you swap 10 kΩ for 22 kΩ, in the circuit and in the code. What happens to the charge? (Nearly nothing. It takes about twice as long at about half the current, and the area stays the same.)',
parts=[UNO, BOARD, METER,
 ('🥫 470 µF electrolytic capacitor, 10 V or more', 'The stripe marks −.', 'Holds a known amount of charge.', '1', '30p'),
 ('〰️ Resistors: 220 Ω, two 10 kΩ', '', 'One fills the capacitor, one empties it, and one protects A0 in the battery test.', '3', '15p'),
 ('〰️ 22 Ω resistor, ½ W or more', 'Red, red, black.', 'The battery\'s load, about 65 mA. It gives off 0.1 W, so it gets slightly warm.', '1', '20p'),
 ('🔋 One AAA battery and a holder', 'Alkaline or rechargeable.', 'The thing you\'re measuring. It will be flat at the end.', '1', '£1')],
real=[
 ('Capacitor test: wire it', '<p>Unplug the USB. Use the same holes as in Tinkercad.</p>' + table(['From', 'To'], [['Uno pin 8', '220 Ω, one end'], ['220 Ω, other end', 'capacitor +, 10 kΩ and Uno A0'], ['10 kΩ, other end', 'GND'], ['Capacitor − (stripe)', 'GND']]) + done('The capacitor\'s stripe goes to GND.')),
 upload_first('deg-m7.ino', 9600, 'It prints a line a second for about 22 seconds, then “Finished.”'),
 ('Check the counter', '<p>Real electrolytic capacitors are often up to 20% from their label, so 1.8 to 2.7 mC is normal. If your meter measures capacitance, compare it with the last line.</p>' + done('The two agree within about 5%. Type your charge into the lab step of the unit.')),
 ('Battery test: rewire it', '<p>Unplug the USB and take everything off the breadboard. In the code change <code>BATTERY</code> to <code>true</code>, measure the 22 Ω resistor and put its real value in, then upload. Unplug again and wire this, battery last:</p>' + table(['From', 'To'], [['Battery −', 'GND'], ['Battery +', '22 Ω, one end'], ['22 Ω, other end', 'GND'], ['Battery +', '10 kΩ, one end'], ['10 kΩ, other end', 'Uno A0']]) + why('What is the 10 kΩ for?', 'It protects the Uno if the battery goes in backwards. It doesn\'t change the reading, because almost no current flows into A0.') + done('A line appears every minute, starting between 1.2 V and 1.6 V.')),
 ('Let it run', '<p>Leave it on a table where you can see it, plugged into your computer with sleep turned off. Only run it while you\'re at home and awake. If you need to stop, copy the last line, and take the battery out: you can carry on later and add the two totals.</p>' + done('It prints “Finished.” at 0.9 V. Compare the total with the battery\'s label, if it has one. A healthy AAA gives somewhere between 600 and 1,200 mAh.')),
],
safety=[CAP_SAFETY, 'Never join a battery\'s + and − directly. The 22 Ω resistor must always be in the way.', 'Take the battery out of the holder when the test ends. A rechargeable cell is damaged if it runs down much below 0.9 V, and an old alkaline cell can leak.', 'Use this for a single AA or AAA cell only. Never test a lithium battery this way.'],
more=['Test an old cell and a new one from the same pack.', 'Integrate power as well as current, to get watt-hours.'],
challenges=['Show that the same battery gives a different capacity at a different current, and explain it.', 'Put a sense resistor in one of your own projects and predict how long its battery will last.']))

# ---------------------------------------------------------------- unit 6
BUILDS.append(dict(
id='deg-m8', title='Make a chip work out a sine', meta='🎓 Year 1 · Maths 1A, unit 6',
lede='A chip can only add, subtract, multiply and divide. Use a power series to build a sine from those, and race it against the built-in one.',
does=['Works out a sine with 1 to 5 terms of its series.', 'Shows where the series goes wrong and how folding the angle fixes it.', 'Times your version against the library\'s.'],
howto_note=lesson(6) + ' Time: 45 minutes. Cost: nothing, or an Uno.',
sim=dict(board='uno', libs=[], code='deg-m8.ino', baud=115200,
 pre=[('Predict it', '<p>Work out x − x³ ÷ 6 + x⁵ ÷ 120 for 90°. Use radians: x = 1.5708. Then say what the biggest possible error is, from the first term you left out (x⁷ ÷ 5040).</p><details class="sc-why"><summary>Check your answers</summary><p>1.5708 − 0.6460 + 0.0797 = <strong>1.0045</strong>. The next term is 0.0047, so the error can\'t be more than that. The true sine is 1, so the error is 0.0045.</p></details>' + done('An answer and a limit on its error.'))],
 parts=[], wires=[], see='You can see an Uno by itself. This one needs no other parts.',
 tests=[('Run it and read the table', '<p>Press ▶.</p>' + done('Six rows appear, then four times. The row for 90 shows 1.5708, 0.9248, <strong>1.0045</strong>, 0.9998 and 1.0000, and the built-in sine says 1.0000.')),
  ('See it go wrong', '<p>Look at the rows for 180 and 360. Their sines should both be 0.</p>' + done('At 360° even 5 terms give about <strong>11.9</strong>. The last column folds the angle back to between −90° and 90° first, and gets 0.')),
  ('Compare the times', '<p>Read the last four lines. Before you look: is your 3-term series faster than the built-in sine?</p>' + done('About 137 µs for 3 terms, 111 µs for the built-in sine and 53 µs for quickSin().') + why('Why does the built-in one win?', 'Each term of seriesSin() has a division, and dividing is the slowest thing this chip does. The library works its divisions out beforehand. quickSin() does the same with your 3 terms, and beats it.'))]),
why=[('Each term from the last', 'term *= -x * x / ((2 * n) * (2 * n + 1));', 'Working out x⁷ and 7! from scratch each time is wasteful. To get from one term to the next, multiply by −x² and divide by the next two whole numbers.'),
 ('Folding the angle', 'if (x > PI / 2) x = PI - x;', 'A sine is a mirror image about 90°: sin(100°) = sin(80°). So every angle has a twin between −90° and 90°, where a few terms are enough.'),
 ('From the inside out', 'x * (1 + x2 * (-0.1666667 + x2 * 0.008333333))', 'The same three terms, rearranged so that each x² is used again. That\'s Horner\'s method: 4 multiplications, 2 additions and no divisions.'),
 ('Stopping the compiler from cheating', 'volatile float x = 1.0, y;', 'If nothing uses the answer, the compiler skips the work and the time comes out as 0. volatile says “really do it”.')],
predict='with a limit of 0.001 on the error, how many terms do you need at 90°? (Four. The fifth term, x⁹ ÷ 362,880, is about 0.00016.)',
no_upload=True,
parts=[UNO],
real=[upload_first('deg-m8.ino', 115200, 'The table matches Wokwi\'s. The times may differ a little.')],
more=['Do the same for cos x, starting from 1 − x² ÷ 2.', 'Read how calculators often do it with CORDIC, which uses only shifting and adding.'],
challenges=['Write e^x as a series that\'s accurate to 0.1% from −5 to 5.', 'Add a fourth term to quickSin(). How much time does it cost, and how much error does it remove?']))

# ---------------------------------------------------------------- unit 7
BUILDS.append(dict(
id='deg-m3', title='One that settles, one that rings', meta='🎓 Year 1 · Maths 1A, unit 7',
lede='Solve two differential equations on paper. Measure the first on a real capacitor and check the second in a simulator.',
does=['Records an RC charging curve and compares it with your formula.', 'Finds the time constant of your real parts.', 'Predicts how far and how fast an RLC circuit rings.'],
howto_note=lesson(7) + ' Time: an evening. Cost: under £1 if you have an Uno.',
sim=dict(kind='steps', steps=[
 ('Predict the RC curve', '<p>5 V, 10 kΩ, 100 µF. What\'s the voltage after 0.5, 1, 2 and 3 seconds?</p><details class="sc-why"><summary>Check your answers</summary><p>5 × (1 − e^(−t)) gives <strong>1.97, 3.16, 4.32 and 4.75 V</strong>.</p></details>' + done('Four voltages.')),
 ('Build it in Tinkercad', tc_new() + RC_PLACE + wires(RC_WIRES) + done('The capacitor\'s − leg is on the blue rail with GND.')),
 tc_code('deg-m3.ino', 'The measured and predicted columns agree within about 0.02 V, and the time constant is close to 1 s.'),
 ('Predict the ring', '<p>Now 5 V is switched onto a 100 Ω resistor, a 10 mH coil and a 100 nF capacitor in series. Find α, ω₀, the time of the first peak (π ÷ ω<sub>d</sub>) and its height.</p><details class="sc-why"><summary>Check your answers</summary><p>α = 100 ÷ 0.02 = <strong>5,000</strong>. ω₀ = <strong>31,623</strong>. ω<sub>d</sub> = 31,225, so the peak comes at <strong>101 µs</strong>. Overshoot e^(−π × 5,000 ÷ 31,225) = 0.605, so the peak is 5 × 1.605 = <strong>8.02 V</strong>.</p></details>' + done('A time and a height.')),
 LT_INSTALL,
 ('Simulate the ring', lt_run('deg-m3-ring.cir', 'ring.cir', ADD_TRACE + '<p>Choose <strong>V(out)</strong>.</p>' + CURSOR) + done('The first peak is <strong>8.02 V</strong> at about <strong>101 µs</strong>. Later peaks are 201 µs apart, and the ringing dies away towards 5 V.')),
 ('Stop it ringing', '<p>Work out the resistor for critical damping, 2 × √(L ÷ C). Put it in the R1 line and run it again.</p><details class="sc-why"><summary>Check your answer</summary><p>2 × √(0.01 ÷ 0.0000001) = <strong>632 Ω</strong>.</p></details>' + done('The voltage climbs to 5 V and never goes over. Try 2,000 Ω as well: no overshoot, but much slower.')),
]),
why=[('Finding the time constant', 'crossed = lastT + (target - lastV) / (v - lastV) * (t - lastT);', 'The curve passes 63.2% somewhere between two readings. This draws a straight line between them and finds where it crosses.'),
 ('Predicting each point', 'SUPPLY * (1 - exp(-t / TAU))', 'The solution you worked out in the lesson, evaluated on a chip.')],
predict='you double R in the RC circuit. What\'s the new reading after 1 second? (5 × (1 − e^−0.5) = 1.97 V: the same as half a second before.)',
parts=RC_PARTS,
real=[
 ('Wire it', '<p>Unplug the USB. Use the same holes as in Tinkercad.</p>' + RC_TABLE + done('The capacitor\'s stripe goes to GND.')),
 upload_first('deg-m3.ino', 9600, 'It waits while the capacitor empties, then prints a line every half second for 5 seconds.'),
 ('Use your real time constant', '<p>The last line gives the time constant of your own parts. Type it in as <code>TAU</code> and run it again.</p>' + done('The measured column now follows the predicted one within about 0.05 V. Type your <strong>first</strong> run\'s voltage at 1 second into the lab step of the unit.')),
],
safety=[CAP_SAFETY],
more=['Log a cup of tea cooling with a temperature sensor. It\'s the same equation, with a time constant of half an hour or so.', 'If you own an oscilloscope, build the RLC circuit and trigger on the rising edge.'],
challenges=['Find the R that gives exactly 5% overshoot, on paper, then prove it in LTspice.', 'Write the RLC circuit as two lines of Python, using the method from unit 3, and match LTspice\'s peak within 1%.']))

# ---------------------------------------------------------------- unit 8
BUILDS.append(dict(
id='deg-m9', title='Which tolerance matters?', meta='🎓 Year 1 · Maths 1A, unit 8',
lede='Build 10,000 voltage dividers without buying a resistor. Find out which part spoils the result, and which one isn\'t worth improving.',
does=['Predicts the effect of each part\'s tolerance with partial derivatives.', 'Checks it with 10,000 random circuits.', 'Compares real resistors with their labels.'],
howto_note=lesson(8) + ' Time: an hour. Cost: nothing, or a pack of resistors.',
partA='🐍 Part A: Do it in Python',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>5 V (±5%), R1 = 10 kΩ (±1%) on top and R2 = 4.7 kΩ (±5%) below. Find the output. Then find how many percent each part can move it: V has sensitivity 1, and both resistors have R1 ÷ (R1 + R2).</p><details class="sc-why"><summary>Check your answers</summary>' + table(['Part', 'Tolerance × sensitivity', 'Effect'], [['V', '5% × 1', '5%'], ['R1', '1% × 0.68', '0.68%'], ['R2', '5% × 0.68', '3.4%'], ['Worst case', 'added up', '9.1%']]) + '<p>Output: 5 × 4.7 ÷ 14.7 = <strong>1.599 V</strong>.</p></details>' + done('An output, three effects and a worst case.')),
 py_run('deg-m9-tolerance.py', done('Four lines and a chart. The average is close to 1.60 V. The furthest results are about 5.0% for V, 0.7% for R1 and 3.4% for R2, as you predicted.')),
 ('Read the spread', '<p>“Spread” is the typical distance from the average (the standard deviation). Square the three single spreads, add them, and take the root.</p><details class="sc-why"><summary>Check your answer</summary><p>√(2.90² + 0.39² + 1.98²) = <strong>3.53%</strong>, the same as the “All three” line.</p></details>' + done('Your answer matches the first line. You\'ve just shown why independent errors add as squares.')),
 ('Look for the worst case', '<p>The worst case was 9.1%. How close did the furthest of 10,000 dividers get?</p>' + done('8.8%. In the chart, nearly all of them are in the middle. All three parts being at their worst together is very rare, but it isn\'t impossible.')),
 ('Spend your money well', '<p>You can afford to improve <strong>one</strong> part to 1%. Which one? Decide, then change <code>TOL_V</code> or <code>TOL_R2</code> to 1 and run it. (R1 is 1% already.)</p>' + done('A better supply cuts the spread from 3.5% to about 2.1%. A better R2 only gets it to about 3.0%. So fix the supply.')),
]),
why=[('A random part', 'random.uniform(-percent, percent)', 'Every value inside the tolerance is equally likely. Real parts usually bunch closer to the middle, so this is slightly pessimistic.'),
 ('The same luck every time', 'random.seed(1)', 'This makes the “random” parts identical on every run, so you can compare changes fairly. Change the 1 to get a new batch.')],
predict='why is this method called Monte Carlo? (After the casino: it answers a question by rolling dice thousands of times.)',
parts=[('〰️ Ten or more resistors with the same value', 'From one pack, 5% (gold band) if you have them.', 'You\'re going to compare them with their label.', '10', '50p'), METER],
real=[
 ('Measure ten resistors', '<p>Set the meter to resistance. Lay each resistor on the table and hold the probes to its legs. Don\'t touch both legs with your fingers: your body is in parallel. Write down all ten values.</p>' + done('Ten numbers.')),
 ('Compare them with the label', '<p>Work out how far each is from the label, in percent. Find the average and the furthest.</p>' + done('All ten are inside the tolerance band, and probably bunched together.') + why('Why are they so alike?', 'They came from the same machine on the same day. So errors from one pack often <em>aren\'t</em> independent, and that\'s good news in a divider: if both resistors are 2% high, the output doesn\'t move.')),
],
safety=['Measure resistors out of the circuit, with no power connected.'],
more=['Do the same for a 555 timer\'s frequency, with ±10% on the capacitor.', 'Use your measured resistors in place of random ones: random.choice(my_list).'],
challenges=['Find R1 and R2 for the same output that make it least sensitive to R2. What does it cost you?', 'Make R1 and R2 both 2% high in every circuit, and explain what happens to the spread.']))
