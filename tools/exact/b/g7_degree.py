# Labs for the degree syllabus, Year 1: Analysis and Design of Circuits (app/js/degree-circuits.js).
# The netlists are checked in ngspice, and the answers quoted here come from those runs.
from b.common import *

BUILDS = []

def done(x): return f'<p class="check"><strong>✅ Done when:</strong> {x}</p>'
def why(q, a): return f'<p class="why">🤔 <strong>{q}</strong> {a}</p>'
def lesson(uid, name): return f'Lab for <a href="degree.html#{uid}">Analysis and Design of Circuits, {name}</a>.'

LT = '<a href="https://www.analog.com/en/resources/design-tools-and-calculators/ltspice-simulator.html" target="_blank" rel="noopener">LTspice</a>'
LT_INSTALL = ('Install LTspice', f'<p>Download {LT} (free, for Windows and Mac) and install it. On a phone or a Chromebook, read along and do this lab later on a computer.</p>' + done('LTspice opens with an empty grey window.'))

def lt_run(name, file, look):
    """One step: save the netlist, open it, run it."""
    return (f'<p>Open Notepad (Windows) or TextEdit in plain text mode (Mac). Paste this and save it as <code>{file}</code>. Choose <strong>All files</strong> as the type, so it isn\'t saved as .txt.</p>'
            + codebox(f'📄 {file}', src(name))
            + f'<p>In LTspice choose <strong>File → Open</strong>, set the file type to <strong>Netlists</strong>, open <code>{file}</code> and click <strong>Run</strong>.</p>' + look)

ADD_TRACE = '<p>An empty graph appears. Right-click it, choose <strong>Add Traces</strong> and pick what to plot.</p>'
CURSOR = '<p>To read a value, click the trace\'s name at the top of the graph. A cursor appears that you can drag.</p>'

UNO = ('🧠 Arduino Uno and USB cable', 'A small computer with pins that can switch and measure voltages.', 'Drives the experiment and takes the readings.', '1', '£10–25')
BOARD = ('🍞 Breadboard and jumper wires', 'Joins parts without soldering. Each row of five holes is one metal clip.', 'Holds the whole circuit.', '1', '£5')
METER = ('📏 Multimeter', 'Measures voltage, current and resistance.', 'Checks your prediction.', '1', '£10–15')

def uno_upload(name, baud, see):
    return ('Upload the code', upload_html('uno', [], baud) + codebox(f'⌨️ {name} (the full program)', src(name)) + done(see))

def upload_first(name, baud, see):
    t, b = uno_upload(name, baud, see)
    return (t, b.replace('Paste the same code you ran in Wokwi into a new sketch', 'Paste the code below into a new sketch'))

# ---------------------------------------------------------------- C1
BUILDS.append(dict(
id='deg-c1', title='Two sources, one node', meta='🎓 Year 1 · Circuits, unit 1',
lede='Two batteries feed one point through different resistors. Work out the voltage there with one equation, then build it and see how close you get.',
does=['Joins a 9 V and a 3 V battery at one node.', 'Checks nodal analysis and Kirchhoff\'s current law with a meter.', 'Shows how much of the gap comes from real batteries and resistors.'],
howto_note=lesson('cir1', 'unit 1') + ' Time: an hour online, an hour with parts. Cost: about £3 if you have a meter.',
sim=dict(kind='steps', steps=[
 ('Predict it on paper', '<p>9 V feeds node N through <strong>10 kΩ</strong>. 3 V feeds N through <strong>1 kΩ</strong>. A <strong>1 kΩ</strong> resistor goes from N to ground.</p><p>Write one equation: the currents leaving N add to zero. Solve it for V<sub>N</sub>, then find all three currents.</p><p>Write your answers down. Don\'t open the box until you have.</p><details class="sc-why"><summary>Check your answers</summary>' + table(['What', 'Value'], [['V<sub>N</sub>', '39 ÷ 21 = 1.857 V'], ['From the 9 V battery', '(9 − 1.857) ÷ 10k = 0.714 mA'], ['From the 3 V battery', '(3 − 1.857) ÷ 1k = 1.143 mA'], ['Down to ground', '1.857 ÷ 1k = 1.857 mA']]) + '</details>' + done('You have four numbers, and the two currents in add up to the current out.')),
 ('Place the parts in Tinkercad', tc_new() + place([('Breadboard Small', '', 'on the workplane'), ('Resistor R1', '10 kΩ', '<strong>b5</strong> and <strong>b10</strong>'), ('Resistor R2', '1 kΩ', '<strong>c10</strong> and <strong>c15</strong>'), ('Resistor R3', '1 kΩ', '<strong>e10</strong> and <strong>f10</strong>, across the gap'), ('9V Battery', '', 'beside the breadboard'), ('1.5V Battery', 'Count: 2 (that makes 3 V)', 'beside the breadboard')]) + done('Row 10 holds one leg of each resistor. Row 10 is your node N.')),
 ('Add the wires', wires([('9 V battery <strong>+</strong>', '<strong>a5</strong>', 'Red'), ('3 V battery <strong>+</strong>', '<strong>a15</strong>', 'Orange'), ('9 V battery <strong>−</strong>', 'Top blue rail', 'Black'), ('3 V battery <strong>−</strong>', 'Top blue rail', 'Black'), ('<strong>j10</strong>', 'Bottom blue rail', 'Black'), ('Bottom blue rail', 'Top blue rail', 'Black')]) + why('Why join the two − ends?', 'Voltages only mean something compared with a shared point. The blue rail is that point: 0 V, or ground.') + done('Both batteries and R3 meet on the blue rails, and the two blue rails are joined.')),
 ('Measure the node', MULTI + '<p>Set the meter to <strong>Voltage</strong>: red lead to <strong>a10</strong>, black lead to the blue rail.</p>' + TC_SIM + done('It reads about <strong>1.86 V</strong>, as you predicted.')),
 ('Check Kirchhoff\'s current law', '<p>You don\'t need to break the circuit to find a current. Measure the voltage <strong>across</strong> each resistor and divide by its resistance.</p>' + table(['Resistor', 'Leads on', 'Voltage', 'Current'], [['R1, 10 kΩ', 'a5 and a10', '7.14 V', '0.714 mA'], ['R2, 1 kΩ', 'a15 and a10', '1.14 V', '1.14 mA'], ['R3, 1 kΩ', 'a10 and blue rail', '1.86 V', '1.86 mA']]) + done('R1\'s current plus R2\'s current equals R3\'s current.')),
 ('Break it, and predict each fault', '<p>For each fault, work out the new node voltage first. Then make the change and measure.</p>' + table(['Fault', 'Your prediction', 'Answer'], [['R3 removed', '?', '3.9 mA ÷ 1.1 mS = 3.55 V'], ['9 V battery disconnected', '?', '3 V shared equally by R2 and R3 = 1.50 V'], ['3 V battery disconnected', '?', '9 × 1 ÷ 11 = 0.82 V']]) + '<p class="warn">⚠️ With R3 removed, current flows <strong>into</strong> the 3 V battery\'s + end. That\'s charging it, and ordinary batteries mustn\'t be charged. Do this one in the simulator only.</p>' + done('All three predictions match, and you can say why each fault moves the node the way it does.')),
]),
parts=[BOARD, METER,
 ('〰️ Resistors: one 10 kΩ, two 1 kΩ', 'They set how strongly each battery pulls on the node.', 'Measure each one first. Your real values make a better prediction.', '3', 'under £1'),
 ('🔋 9 V battery and clip', 'A PP3 block battery with a snap-on lead.', 'The first source.', '1', '£3'),
 ('🔋 2×AA holder with batteries', 'Two cells in series, about 3 V.', 'The second source.', '1', '£3')],
real=[
 ('Measure your real parts', '<p>Set the meter to resistance and measure each resistor out of the circuit. Set it to DC volts and measure each battery. Then work out V<sub>N</sub> again with these numbers.</p>' + done('You have a second prediction, made from your own parts.')),
 ('Build it', '<p>Use the same holes as in Tinkercad. Put the resistors in first and connect the batteries last.</p>' + table(['Part or wire', 'From', 'To'], [['R1 10 kΩ', 'b5', 'b10'], ['R2 1 kΩ', 'c10', 'c15'], ['R3 1 kΩ', 'e10', 'f10'], ['Wire', 'j10', 'bottom blue rail'], ['Wire', 'bottom blue rail', 'top blue rail'], ['Both battery − leads', '', 'top blue rail'], ['3 V +', '', 'a15'], ['9 V +', '', 'a5']]) + done('Nothing gets warm.')),
 ('Measure and compare', '<p>Set the meter to 20 V DC, or leave it on auto. Black probe on the blue rail, red probe on row 10.</p>' + done('The reading is within about 5% of your first prediction and within about 1% of your second. Type it into the lab step of the unit.') + why('Why is the second one closer?', 'A new 9 V battery is often over 9.5 V and new AA cells are about 1.6 V each. The method was right. The numbers going in weren\'t.')),
],
safety=['Never join the + and − of a battery directly. Keep the 9 V battery\'s clip away from loose metal.', 'Don\'t remove R3 while both real batteries are connected: it pushes current backwards through the AA cells.', 'Take both batteries off when you finish.'],
more=['Swap R1 for a light sensor and the node voltage moves with the light.', 'Add a third battery and resistor to the same node. The equation gains one term on the top and one on the bottom.'],
challenges=['Choose R1 and R2 so that the node sits at exactly 2.5 V with R3 still 1 kΩ, and neither battery is charged.', 'Build a circuit with two unknown nodes, solve both equations, and get within 2% on each.']))

# ---------------------------------------------------------------- C2
BUILDS.append(dict(
id='deg-c2', title='The sealed box', meta='🎓 Year 1 · Circuits, unit 2',
lede='A closed box with two wires coming out. Take two readings, work out what\'s inside as far as the outside world can tell, and predict what it will do with a load you\'ve never tried.',
does=['Finds a Thévenin equivalent from two safe readings.', 'Predicts the box\'s voltage with a new load before you connect it.', 'Shows that very different circuits can look the same from outside.'],
howto_note=lesson('cir2', 'unit 2') + ' Time: an hour online, an hour with parts. Cost: about £5 if you have a meter.',
sim=dict(kind='steps', steps=[
 ('Build the box\'s insides in Tinkercad', tc_new() + place([('Breadboard Small', '', 'on the workplane'), ('Resistor R1', '4.7 kΩ', '<strong>b5</strong> and <strong>b10</strong>'), ('Resistor R2', '10 kΩ', '<strong>e10</strong> and <strong>f10</strong>, across the gap'), ('9V Battery', '', 'beside the breadboard')]) + wires([('9 V battery <strong>+</strong>', '<strong>a5</strong>', 'Red'), ('9 V battery <strong>−</strong>', 'Bottom blue rail', 'Black'), ('<strong>j10</strong>', 'Bottom blue rail', 'Black')]) + '<p>The box\'s two terminals are <strong>row 10</strong> and the <strong>blue rail</strong>. From now on, pretend you can\'t see anything else.</p>' + done('A divider with row 10 in the middle.')),
 ('Reading 1: nothing connected', MULTI + '<p>Meter on <strong>Voltage</strong>, red lead to <strong>a10</strong>, black lead to the blue rail.</p>' + TC_SIM + done('About <strong>6.12 V</strong>. With nothing connected, this is V<sub>th</sub>.')),
 ('Reading 2: a known load', '<p>Stop. Add a third resistor, <strong>4.7 kΩ</strong>, from <strong>c10</strong> to <strong>c15</strong>, and a black wire from <strong>a15</strong> to the blue rail. Start again and measure the same two points.</p>' + done('About <strong>3.64 V</strong>.')),
 ('Work out what\'s inside', '<p>Use R<sub>th</sub> = R<sub>L</sub> × (V<sub>oc</sub> ÷ V<sub>L</sub> − 1). Then find the Norton current, V<sub>th</sub> ÷ R<sub>th</sub>.</p><details class="sc-why"><summary>Check your answers</summary><p>R<sub>th</sub> = 4,700 × (6.122 ÷ 3.644 − 1) = <strong>3.2 kΩ</strong>. That\'s 4.7 kΩ in parallel with 10 kΩ. Norton current: 6.122 ÷ 3,197 = <strong>1.91 mA</strong>.</p></details>' + done('You have V<sub>th</sub>, R<sub>th</sub> and I<sub>N</sub>.')),
 ('Predict two loads you haven\'t tried', '<p>V = V<sub>th</sub> × R<sub>L</sub> ÷ (R<sub>th</sub> + R<sub>L</sub>). Write down both predictions, then change the load resistor and measure.</p>' + table(['Load', 'Your prediction', 'Answer'], [['2.2 kΩ', '?', '2.50 V'], ['1 kΩ', '?', '1.46 V']]) + done('Both match to two decimal places.')),
 ('Swap the insides', '<p>Build the equivalent beside it. Use a <strong>Power Supply</strong> set to <strong>6.12 V</strong>, with one <strong>3.2 kΩ</strong> resistor in series. Give it the same loads.</p>' + done('It gives the same voltages as the original with every load. From outside, nobody can tell them apart.')),
]),
parts=[BOARD, METER,
 ('📦 Small box with a lid', 'A project box, a mint tin lined with card, or a sealed envelope.', 'Hides the circuit so the test is fair.', '1', '£2'),
 ('〰️ Resistor kit', 'A mixed set of standard values.', 'Your helper picks two from between 1 kΩ and 22 kΩ. You use others as test loads.', '1 kit', '£5'),
 ('🔋 9 V battery and clip', 'A PP3 block battery.', 'Powers the box from inside.', '1', '£3')],
real=[
 ('Have someone else seal the box', '<p>Give your helper these instructions. If you\'re on your own, seal three envelopes, each with a different pair of resistors, and shuffle them.</p>' + ol(['Pick any two resistors between 1 kΩ and 22 kΩ. Write their values on paper and put the paper inside the box.', 'Twist one leg of each together with a wire. That wire comes out as the + terminal.', 'Join the other leg of the first resistor to the battery\'s red lead.', 'Join the other leg of the second resistor to the battery\'s black lead and a second wire. That wire comes out as the − terminal.', 'Tape over every joint so that nothing touches, and close the lid.']) + done('A closed box with two wires, and you don\'t know the values.')),
 ('Take your two readings', '<p>Measure the open voltage. Then connect a load that pulls it down to somewhere between 30% and 70% of that, and measure again. If 4.7 kΩ doesn\'t do that, try 1 kΩ or 10 kΩ.</p>' + why('Why not short the terminals?', 'This box would survive it, but many real outputs wouldn\'t. Two loaded readings work on anything.') + done('Two voltages, and the measured value of your load resistor.')),
 ('Predict a third load, then test it', '<p>Work out V<sub>th</sub> and R<sub>th</sub>. Choose a load at least twice as big or half as big as the first one. Predict, then measure.</p>' + done('Within 5%.')),
 ('Open the box', '<p>Work out what V<sub>th</sub> and R<sub>th</sub> should be from the paper inside, using the battery\'s measured voltage.</p>' + done('Your R<sub>th</sub> is within 5% of the two resistors in parallel. Type your two voltages into the lab step of the unit if you used 4.7 kΩ and 10 kΩ.')),
],
safety=['Insulate every joint inside the box. A shorted 9 V battery gets hot.', 'Disconnect the battery when you finish: the divider drains it slowly all the time.'],
more=['Measure the R<sub>th</sub> of a real thing: an old AA cell with a 10 Ω load for one second, or a USB power bank.', 'Find the R<sub>th</sub> of an Arduino output pin with a 220 Ω load.'],
challenges=['Could the paper inside say something different and still give the same two readings? Find another pair of resistors and battery voltage that would fool you.', 'Put an LED inside the box. Show, from outside, that one source and one resistor can\'t explain it.']))

# ---------------------------------------------------------------- C3
BUILDS.append(dict(
id='deg-c3', title='PWM to a smooth voltage', meta='🎓 Year 1 · Circuits, unit 3',
lede='An Uno can only switch a pin fully on or fully off. Add one resistor and one capacitor and it can give you any voltage from 0 to 5 V.',
does=['Turns 490 Hz pulses into a steady voltage.', 'Predicts the voltage from the duty, and the ripple left over.', 'Lets you trade smoothness against speed and see both.'],
howto_note=lesson('cir3', 'unit 3') + ' Time: an evening. Cost: under £2 if you have an Uno.',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>The pin gives 5 V for part of each cycle: <strong>duty ÷ 255</strong>. The filter lets the average through and blocks the 490 Hz.</p>' + table(['Duty', 'Predicted average'], [['64', '5 × 64 ÷ 255 = 1.25 V'], ['128', '2.51 V'], ['192', '3.76 V']]) + '<p>Now the filter: R = 10 kΩ and C = 10 µF. Work out RC, the cut-off frequency, and the ripple at duty 128 from V × D × (1 − D) ÷ (f × R × C).</p><details class="sc-why"><summary>Check your answers</summary><p>RC = 0.1 s. Cut-off = 1 ÷ (2π × 0.1) = <strong>1.6 Hz</strong>, about 300 times below 490 Hz. Ripple = 5 × 0.5 × 0.5 ÷ (490 × 0.1) = <strong>25.5 mV</strong>.</p></details>' + done('You have three voltages, a cut-off and a ripple written down.')),
 ('Place the parts in Tinkercad', tc_new() + place([('Arduino Uno R3', '', 'on the workplane'), ('Breadboard Small', '', 'beside it'), ('Resistor', '10 kΩ', '<strong>b5</strong> and <strong>b10</strong>'), ('Polarized Capacitor', '10 µF', '+ leg in <strong>c10</strong>, − leg in <strong>c12</strong>')]) + done('The capacitor\'s + leg shares row 10 with the resistor.')),
 ('Add the wires', wires([('Uno pin <strong>9</strong>', '<strong>a5</strong>', 'Yellow'), ('Uno <strong>A0</strong>', '<strong>a10</strong>', 'Green'), ('Uno <strong>GND</strong>', '<strong>a12</strong>', 'Black')]) + done('Pin 9 → resistor → row 10 → capacitor → GND, with A0 watching row 10.')),
 ('Add the code', '<p>Click <strong>Code</strong>, change <em>Blocks</em> to <strong>Text</strong>, delete what\'s there and paste this.</p>' + codebox('⌨️ deg-c3.ino (the full program)', src('deg-c3.ino')) + '<p>Click <strong>Start Simulation</strong> and open the <strong>Serial Monitor</strong> at the bottom.</p>' + done('It prints duty 128, predicted 2.510 V, and a measured value close to it.')),
 ('Try your other duties', '<p>Type 64, 192 and 255 into the Serial Monitor.</p>' + done('Each measured voltage is within a few hundredths of your prediction.')),
 ('See the ripple', '<p>Add an <strong>Oscilloscope</strong>. Connect + to <strong>e10</strong> and − to the Uno\'s GND, and set <strong>Time Per Division</strong> to 2 ms. Then stop, change the capacitor to <strong>1 µF</strong> and start again.</p>' + done('With 10 µF the line looks flat. With 1 µF you can see a small sawtooth about ten times bigger, around a quarter of a volt.')),
]),
why=[('One setting per pulse', 'analogWrite(PWM_PIN, duty);', '<code>analogWrite</code> doesn\'t make an analogue voltage. It sets how long the pin stays high in each 2 ms cycle. Your filter does the rest.'),
 ('Waiting for it to settle', 'delay(600);', 'A first-order circuit is within 1% of its final value after 5 time constants. RC is 100 ms, so 600 ms is safely past that. Read it sooner and you\'d measure a voltage that\'s still moving.'),
 ('Averaging', 'for (int i = 0; i < 200; i++) total += analogRead(SENSE);', 'Each reading catches the ripple at a different point. 200 readings take about 22 ms, which covers roughly 11 PWM cycles, so the ups and downs cancel.'),
 ('The ripple formula', 'float ripple = SUPPLY * d * (1 - d) / (490.0 * R * C);', 'While the pin is high, a nearly constant current charges the capacitor. This is the voltage it gains in that time. It\'s largest at 50% duty.')],
predict='what happens to the measured voltage if you read it 100 ms after changing from 0 to 255? (One time constant: 63% of 5 V, about 3.2 V.)',
parts=[UNO, BOARD, ('〰️ 10 kΩ resistor', 'Limits how fast the capacitor can fill.', 'The R in RC.', '1', '10p'), ('🥫 10 µF electrolytic capacitor, 16 V or more', 'Stores charge. The stripe marks the − leg.', 'The C in RC. It must go the right way round.', '1', '20p'), METER],
real=[
 ('Wire it', '<p>Unplug the USB first.</p>' + table(['From', 'To'], [['Uno <strong>pin 9</strong>', '10 kΩ resistor, first leg'], ['10 kΩ resistor, second leg', 'capacitor <strong>+</strong> (the leg without the stripe) and Uno <strong>A0</strong>'], ['Capacitor <strong>−</strong> (stripe)', 'Uno <strong>GND</strong>']]) + done('The stripe side goes to GND.')),
 upload_first('deg-c3.ino', 9600, 'The Serial Monitor shows a measured voltage near 2.5 V.'),
 ('Measure it with the meter', '<p>Meter on DC volts, red on the resistor and capacitor joint, black on GND. Then measure the Uno\'s <strong>5V</strong> pin and put that number in <code>SUPPLY</code>.</p>' + done('With the real supply voltage in the code, the prediction, the Uno and the meter all agree to about 2%.') + why('Why was it low before?', 'USB often gives 4.7 to 4.9 V. The filtered voltage is a fraction of whatever the supply really is.')),
 ('Load it and watch it sag', '<p>Connect a second 10 kΩ resistor from the output to GND. Predict the voltage first, using Thévenin from unit 2.</p>' + done('It drops to half. The filter\'s output resistance is its own 10 kΩ. Unit 7\'s op-amp follower fixes that.')),
],
safety=['Electrolytic capacitors can burst if you fit them backwards. Check the stripe before you plug in.', 'Low voltage only: everything runs from USB.'],
more=['Send a slow sine wave of duties and you have a signal generator.', 'Use it to set the brightness of a lamp driver that needs a steady 0–5 V input.', 'Add a second RC stage and work out the new ripple.'],
challenges=['Design a filter with under 5 mV of ripple that still settles within 200 ms. You\'ll need to change the PWM frequency: find out how.', 'Play a recognisable tune through it.']))

# ---------------------------------------------------------------- A1
BUILDS.append(dict(
id='deg-a1', title='Diode curve tracer', meta='🎓 Year 1 · Circuits, unit 4',
lede='Make an Arduino push a slowly rising current through a diode, plot the curve, and measure the number in the diode equation for the diode in your hand.',
does=['Plots current against voltage for any diode or LED.', 'Works out n from the slope.', 'Shows the curve shift when the diode warms up.'],
howto_note=lesson('cir4', 'unit 4') + ' Time: an evening. Cost: about £1 if you have an Uno.',
sim=dict(kind='steps', steps=[
 ('Understand the circuit', '<p>Pin 9 and an RC filter make a smooth voltage at point <strong>F</strong> (that\'s unit 3). From F, a 1 kΩ resistor feeds point <strong>D</strong>, the top of the diode. The bottom of the diode goes to ground.</p><p>The Uno can\'t measure current, but the 1 kΩ resistor turns it into a voltage: <strong>I = (V<sub>F</sub> − V<sub>D</sub>) ÷ 1,000</strong>. So 1 V across it means 1 mA.</p>' + done('You can say why the diode\'s current is the same as the resistor\'s. (Almost nothing flows into A1.)')),
 ('Predict it', '<p>What\'s the most current this can give? Assume the pin gives a full 5 V, the diode drops 0.7 V, and there are two 1 kΩ resistors in the way.</p><details class="sc-why"><summary>Check your answer</summary><p>(5 − 0.7) ÷ 2,000 = <strong>2.15 mA</strong>, far below the 1N4148\'s limit.</p></details>' + done('You have a maximum current.')),
 ('Build it in Tinkercad', tc_new() + place([('Arduino Uno R3', '', 'on the workplane'), ('Breadboard Small', '', 'beside it'), ('Resistor', '1 kΩ', '<strong>b5</strong> and <strong>b10</strong>'), ('Polarized Capacitor', '100 µF', '+ in <strong>c10</strong>, − in <strong>c12</strong>'), ('Resistor', '1 kΩ', '<strong>d10</strong> and <strong>d15</strong>'), ('Diode', '', 'anode in <strong>b15</strong>, cathode (stripe) in <strong>b18</strong>')]) + wires([('Uno pin <strong>9</strong>', '<strong>a5</strong>', 'Yellow'), ('Uno <strong>A0</strong>', '<strong>a10</strong>', 'Green'), ('Uno <strong>A1</strong>', '<strong>a15</strong>', 'Blue'), ('Uno <strong>GND</strong>', 'Top blue rail', 'Black'), ('<strong>a12</strong>', 'Top blue rail', 'Black'), ('<strong>a18</strong>', 'Top blue rail', 'Black')]) + done('Row 10 is F and row 15 is D.')),
 ('Run the trace', '<p>Click <strong>Code</strong>, choose <strong>Text</strong>, paste this and start the simulation. Open the Serial Monitor. A trace takes about 20 seconds, and longer in the simulator.</p>' + codebox('⌨️ deg-a1.ino (the full program)', src('deg-a1.ino')) + done('A list of volts and milliamps. The voltage climbs quickly to about half a volt, then barely moves while the current keeps rising.')),
]),
why=[('Finding the current', 'float amps = (f - d) / RS;', 'Ohm\'s law on the 1 kΩ resistor. Everything that flows through it goes on through the diode.'),
 ('Averaging for finer steps', 'for (int i = 0; i < 400; i++) total += analogRead(pin);', 'One reading has steps of about 5 mV, which is 5 µA here. The leftover ripple moves the voltage across several steps, so the average of 400 readings lands between them.'),
 ('A straight line hiding in a curve', 'float x = log(amps);', 'If I = I<sub>s</sub> × e^(V ÷ nV<sub>T</sub>), then V = nV<sub>T</sub> × ln(I) + a constant. So V plotted against ln(I) is a straight line, and its slope is n × V<sub>T</sub>.'),
 ('Fitting the line', 'float slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);', 'Least squares: the slope of the line that passes closest to all the points. A spreadsheet\'s trend line uses the same sum. Points under 0.1 mA are left out, because the Uno\'s steps are too coarse there.')],
predict='you swap in a red LED. Which moves more, the voltage or the slope? (The voltage: from about 0.6 V to about 1.8 V. The slope stays the same kind of size.)',
parts=[UNO, BOARD, ('🔺 1N4148 diode', 'A small glass signal diode. The black band is the cathode (−).', 'The part you\'re measuring. Get a pack: comparing several is part of the fun.', '1 pack', '£1'), ('〰️ Two 1 kΩ resistors', 'One for the filter and one to measure current.', 'Measure the second one and type its value into the code.', '2', '10p'), ('🥫 100 µF electrolytic capacitor', 'Smooths the PWM. The stripe marks −.', 'Without it the diode would be switched on and off 490 times a second.', '1', '20p')],
real=[
 ('Wire it', '<p>Unplug the USB. Use the same holes as in Tinkercad.</p>' + table(['From', 'To'], [['Uno pin 9', '1 kΩ (first), one end'], ['1 kΩ (first), other end: point F', 'capacitor +, Uno A0, and 1 kΩ (second)'], ['1 kΩ (second), other end: point D', 'diode anode (no band) and Uno A1'], ['Diode cathode (band)', 'GND'], ['Capacitor − (stripe)', 'GND']]) + done('The diode\'s band and the capacitor\'s stripe both go to GND.')),
 upload_first('deg-a1.ino', 9600, 'A trace runs, then it prints “Volts for 10 times the current” and n.'),
 ('Read your result', '<p>For a 1N4148, the usual SPICE model gives <strong>0.585 V at 1 mA</strong> and n = 1.75, which is about 0.10 V for 10 times the current. Expect n between 1.6 and 2.</p><p>Copy the list into a spreadsheet, make a scatter chart, and set the current axis to a log scale.</p>' + done('On the log scale the points make a straight line. Type your voltage at 1 mA into the lab step of the unit.')),
 ('Warm it up', '<p>Hold the diode between two fingers for a minute, then send any key to trace again.</p>' + done('The voltage at the same current drops by roughly 10 to 20 mV: about 2 mV for each degree. You\'ve made a thermometer.')),
],
safety=['Never connect a diode straight across the 5 V pin. It needs a resistor to limit the current.', 'Check the capacitor\'s stripe goes to GND.'],
more=['Trace every LED colour you own. The voltage at 1 mA goes up as the light gets bluer.', 'Trace a Schottky diode (1N5817) and see why power supplies use them.', 'Turn the temperature effect into a proper thermometer with two known temperatures.'],
challenges=['Predict the voltage at 100 mA from your own n. Then say why the real one would be higher.', 'Extend the tracer to draw a transistor\'s collector curves.']))

# ---------------------------------------------------------------- C5
BUILDS.append(dict(
id='deg-c5', title='Four circuits in SPICE', meta='🎓 Year 1 · Circuits, unit 5',
lede='Simulate four circuits you can already solve by hand, one for each kind of analysis. For each one: predict, run, compare.',
does=['Runs the four analyses every engineer uses: .op, .ac, .dc and .tran.', 'Gives you a set of small netlists to change and reuse.', 'Builds the habit of checking the computer.'],
howto_note=lesson('cir5', 'unit 5') + ' Time: an evening. Cost: nothing.',
partA='🖥️ Part A: Run all four',
sim=dict(kind='steps', steps=[
 LT_INSTALL,
 ('Circuit 1: two batteries, with .op', '<p><strong>Predict first:</strong> it\'s the circuit from unit 1. What\'s the voltage at node n?</p>' + lt_run('deg-c5-1-nodes.cir', 'nodes.cir', '<p>.op doesn\'t draw a graph. A window lists every voltage and current.</p>') + done('V(n) is <strong>1.857 V</strong>. A current through a voltage source is negative when the source is supplying: SPICE counts current going in at the + end.')),
 ('Circuit 2: a filter, with .ac', '<p><strong>Predict first:</strong> R = 1 kΩ and C = 100 nF. Where is the cut-off?</p>' + lt_run('deg-c5-2-filter.cir', 'filter.cir', ADD_TRACE + '<p>Choose <strong>V(out)</strong>. The solid line is the size in dB and the dotted line is the phase.</p>' + CURSOR) + done('−3 dB and −45° at about <strong>1.59 kHz</strong>, and about −20 dB at 15.9 kHz.')),
 ('Circuit 3: a diode, with .dc', '<p><strong>Predict first:</strong> roughly how much more voltage does it take to get from 1 mA to 10 mA? (n = 1.752.)</p>' + lt_run('deg-c5-3-diode.cir', 'diode.cir', ADD_TRACE + '<p>Choose <strong>I(D1)</strong>.</p>' + CURSOR) + '<p>Right-click the current axis and tick <strong>Logarithmic</strong>. The curve becomes a straight line.</p>' + done('1 mA at <strong>0.585 V</strong> and 10 mA at about <strong>0.694 V</strong>. That\'s 0.109 V: 0.104 V from the diode law, and the rest from its series resistance.')),
 ('Circuit 4: a capacitor charging, with .tran', '<p><strong>Predict first:</strong> 5 V, 10 kΩ and 10 µF. What\'s the voltage after 100 ms and 200 ms?</p>' + lt_run('deg-c5-4-charge.cir', 'charge.cir', ADD_TRACE + '<p>Choose <strong>V(out)</strong>.</p>' + CURSOR) + done('<strong>3.16 V</strong> at 100 ms and <strong>4.32 V</strong> at 200 ms.')),
 ('Make the prefix mistake on purpose', '<p>In <code>filter.cir</code>, change <code>1k</code> to <code>1M</code>, save it and run it again. Work out what cut-off a real 1 MΩ would give: 1.59 Hz.</p>' + done('There\'s no cut-off in sight, because 1M means one thousandth of an ohm. Change it to <code>1MEG</code> and the cut-off falls to 1.59 Hz, which is below the 10 Hz start of the graph.')),
]),
why=[('A line for each part', 'R1 a n 10k', 'Name, node, node, value. The names of the nodes are up to you. Two parts are joined when they share a node name, and position on the page means nothing.'),
 ('The model line', '.model D1N4148 D(IS=2.52n RS=0.568 N=1.752 ...)', 'These are the numbers in the diode equation. IS and N are the ones you met in unit 4. RS is a small resistance in series, which matters at high current.'),
 ('Sweeping the frequency', '.ac dec 50 10 1meg', '50 points for every factor of 10, from 10 Hz to 1 MHz. Note “meg”.'),
 ('Setting the time step', '.tran 0.1m 600m 0 0.1m UIC', 'Run for 600 ms with no step longer than 0.1 ms. UIC means “use initial conditions”, so the capacitor really does start empty.')],
predict='which of the four analyses would show an amplifier clipping? (.tran. The .ac analysis uses the small-signal circuit, which can\'t clip.)',
more=['Draw circuit 1 as a schematic in LTspice, then choose <strong>View → SPICE Netlist</strong> to see that it makes the same text.', 'Add <code>.step param R 1k 10k 1k</code>, change R1\'s value to <code>{R}</code>, and get ten curves in one run.', 'Many chip makers give away SPICE models of their parts. Find one for an op-amp you own.'],
challenges=['Simulate a circuit you\'ve already built, then explain every difference between the simulation and your readings.', 'Write a netlist with one deliberate mistake for someone else to find.']))

# ---------------------------------------------------------------- A2
BUILDS.append(dict(
id='deg-a2', title='Microphone preamp and a two-MOSFET inverter', meta='🎓 Year 1 · Circuits, unit 6',
lede='One transistor makes a microphone\'s whisper 34 times bigger. Then two MOSFETs make the logic gate that every phone and computer is built from.',
does=['Amplifies an electret microphone and shows the level on an Arduino clap meter.', 'Shows how to check an amplifier\'s operating point before you trust it.', 'Turns two transistors into a working NOT gate.'],
howto_note=lesson('cir6', 'unit 6') + ' Time: two evenings. Cost: about £5 if you have an Uno.',
sim=dict(kind='steps', steps=[
 ('Do the DC design on paper', '<p>9 V supply, R1 = 47 kΩ, R2 = 10 kΩ, RC = 4.7 kΩ, RE = 100 Ω + 910 Ω. Find the base, emitter and collector voltages, assuming V<sub>BE</sub> = 0.65 V. Then find the gain with a 100 kΩ load.</p><details class="sc-why"><summary>Check your answers</summary><p>Base 1.58 V, emitter 0.93 V, 0.92 mA, collector 4.68 V. r<sub>e</sub> = 28 Ω, so the gain is 4.49k ÷ 128 = <strong>35</strong>, upside down.</p></details>' + done('Three voltages and a gain.')),
 LT_INSTALL,
 ('Simulate it', lt_run('deg-a2-preamp.cir', 'preamp.cir', ADD_TRACE + '<p>Plot <strong>V(in)</strong> and <strong>V(out)</strong>. The input is a 10 mV sine at 1 kHz.</p>') + done('The output is about 34 times bigger than the input and upside down: 10 mV in gives roughly 340 mV out. Plot V(c): it swings around <strong>4.8 V</strong>.')),
 ('Overload it', '<p>Change <code>10m</code> to <code>200m</code> in the VIN line and run it again.</p>' + done('The output is flat at the bottom, where the transistor is fully on and can\'t pull any lower, and squashed at the top, where it\'s nearly off. That\'s clipping.')),
]),
parts=[BOARD, METER, UNO,
 ('🔺 2N3904 transistor', 'A small NPN bipolar transistor. Flat side facing you, legs down: emitter, base, collector.', 'The amplifier.', '1', '20p'),
 ('🎤 Electret microphone capsule', 'A microphone with a tiny transistor inside, so it needs a supply through a resistor. The pad joined to the metal case is −.', 'Gives a few millivolts when you speak near it.', '1', '£1'),
 ('〰️ Resistors: 100 Ω ×2, 910 Ω, 4.7 kΩ, 10 kΩ ×3, 47 kΩ, 100 kΩ ×2', 'They set the operating point, feed the microphone and protect the Uno.', 'Standard values from any kit. If there\'s no 910 Ω, use 1 kΩ.', '1 kit', '£5'),
 ('🥫 Capacitors: 1 µF ×2, 100 µF', 'The 1 µF ones pass sound but block DC. The 100 µF one bypasses the lower emitter resistor.', 'They separate the signal from the operating point.', '3', '50p'),
 ('🔋 9 V battery and clip', 'A PP3 block battery.', 'Clean power with no hum.', '1', '£3'),
 ('🔲 2N7000 (N-channel) and BS250 (P-channel) MOSFETs', 'Two small MOSFETs that behave as opposites.', 'The two halves of the inverter. Handle them by the plastic: static can kill the gate.', '1 of each', '£1')],
buy_note='Pin orders differ between makers, above all for the BS250. Check the pin drawing in the datasheet of the exact part you bought.',
real=[
 ('Build the DC part first', '<p>No microphone and no capacitors yet.</p>' + table(['Part', 'From', 'To'], [['R1 47 kΩ', '+9 V', 'base'], ['R2 10 kΩ', 'base', 'GND'], ['RC 4.7 kΩ', '+9 V', 'collector'], ['RE1 100 Ω', 'emitter', 'joint E2'], ['RE2 910 Ω', 'joint E2', 'GND']]) + done('Measured from GND: base about <strong>1.6 V</strong>, emitter about <strong>0.9 V</strong>, collector about <strong>4.8 V</strong>. Collector near 9 V means the transistor is off. Collector near 1 V means it\'s fully on. Fix either before you go on.')),
 ('Add the microphone', table(['Part', 'From', 'To'], [['10 kΩ', '+9 V', 'microphone +'], ['Microphone −', '', 'GND'], ['C1 1 µF', 'microphone + (capacitor +)', 'base (capacitor −)'], ['CE 100 µF', 'joint E2 (capacitor +)', 'GND (stripe)']]) + why('Which way round does C1 go?', 'The + leg goes to the side with the higher DC voltage. The microphone sits at several volts and the base at 1.6 V.') + done('The collector voltage hasn\'t moved. The microphone\'s + pad reads between 3 V and 8 V.')),
 ('Connect the Arduino', '<p>The amplifier runs on 9 V but the Uno\'s inputs only take 0 to 5 V. Two 100 kΩ resistors put the signal in the middle, and a 10 kΩ resistor limits the current if a loud clap goes over.</p>' + table(['Part', 'From', 'To'], [['C2 1 µF', 'collector (capacitor +)', 'joint M (capacitor −)'], ['100 kΩ', 'Uno 5V', 'joint M'], ['100 kΩ', 'joint M', 'GND'], ['10 kΩ', 'joint M', 'Uno A0'], ['Wire', 'Uno GND', 'battery −']]) + done('Joint M reads about 2.5 V. Check this <strong>before</strong> you connect the 10 kΩ to A0.')),
 upload_first('deg-a2.ino', 115200, 'A bar of # signs jumps when you clap or speak close to the microphone. Silence gives a few tens of millivolts.'),
 ('Build the inverter', '<p>Disconnect the 9 V battery. This part runs from the Uno\'s 5V pin.</p>' + table(['From', 'To'], [['Uno 5V', '100 Ω resistor, then the BS250\'s <strong>source</strong>'], ['BS250 drain', '2N7000 drain: this joint is the <strong>output</strong>'], ['2N7000 source', 'GND'], ['Both gates', 'joined: this is the <strong>input</strong>'], ['10 kΩ', 'input to GND, so it never floats']]) + why('What is the 100 Ω for?', 'While the input is halfway, both MOSFETs conduct at once. The resistor limits that current to under 50 mA.') + done('Input to GND: the output reads 5 V. Input to 5V: the output reads 0 V.')),
 ('Find the switching point', '<p>Feed the input from a 10 kΩ potentiometer between 5V and GND, and turn it slowly while you measure the output. Take the 10 kΩ pull-down out first.</p>' + done('The output stays high, falls steeply over a small range of input, then stays low. Write down the input voltage where it falls.')),
],
why=[('Peak to peak', 'if (v < low) low = v;\nif (v > high) high = v;', 'Sound swings up and down around 2.5 V. The highest reading minus the lowest gives its size, and the 2.5 V cancels out.'),
 ('Listening for 50 ms', 'while (millis() - start < 50)', 'The lowest note you\'ll hear is about 20 Hz, one wave every 50 ms. Listen for less and you might miss a peak.')],
why_after_real=True,
safety=['Never connect the amplifier\'s output straight to the Uno. It can swing above 5 V.', 'Don\'t plug this into headphones: a 4.7 kΩ output can\'t drive them, and a sudden pop could hurt your ears.', 'Touch something earthed before you handle MOSFETs.'],
more=['Add an emitter follower and drive a small speaker.', 'Make a clap switch for a lamp prop.', 'Build a NAND gate: two 2N7000 in series and two BS250 in parallel.'],
challenges=['Redesign the preamp for a gain of 15 from 5 V, and simulate it before you build it.', 'Make a ring oscillator from three inverters and measure its frequency.']))

# ---------------------------------------------------------------- A3
BUILDS.append(dict(
id='deg-a3', title='Photodiode light meter', meta='🎓 Year 1 · Circuits, unit 7',
lede='A photodiode gives a tiny current that\'s exactly in step with the light. One op-amp and one resistor turn it into a voltage you can read.',
does=['Measures light in a straight line: twice the light, twice the voltage.', 'Works out roughly how many lux your room has.', 'Tests the inverse square law with a torch.'],
howto_note=lesson('cir7', 'unit 7') + ' Time: an evening. Cost: about £4 if you have an Uno.',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>The photodiode\'s current flows through R<sub>F</sub> = 100 kΩ, so V<sub>out</sub> = I × 100,000. What do 10 µA and 20 µA give? The op-amp\'s output can\'t go above about 3.5 V on a 5 V supply. At what current does it stop?</p><details class="sc-why"><summary>Check your answers</summary><p><strong>1.0 V</strong>, <strong>2.0 V</strong>, and it stops at 3.5 ÷ 100,000 = <strong>35 µA</strong>.</p></details>' + done('Three numbers.')),
 LT_INSTALL,
 ('Simulate it', lt_run('deg-a3-light.cir', 'light.cir', ADD_TRACE + '<p>Plot <strong>V(out)</strong>. The bottom axis is the photodiode\'s current.</p>' + CURSOR) + done('A straight line through 1.0 V at 10 µA and 2.0 V at 20 µA, then flat at 3.5 V from 35 µA.')),
 ('Look at the virtual ground', '<p>Add <strong>V(inv)</strong> to the graph.</p>' + done('It stays within a tenth of a millivolt of zero until the output reaches its limit, then it runs away. The op-amp can only hold its inputs equal while its output can still move.')),
]),
parts=[BOARD, UNO, METER,
 ('🔆 BPW34 photodiode', 'A light sensor that gives a current in proportion to the light. The cathode leg is marked on the case: check the datasheet drawing.', 'Far more even than an LDR, and thousands of times faster.', '1', '£1'),
 ('🔺 LM358 op-amp', 'Two op-amps in an 8-pin chip that works from a single 5 V supply.', 'Holds the photodiode at 0 V and pushes its current through R<sub>F</sub>.', '1', '50p'),
 ('〰️ 100 kΩ resistor', 'The feedback resistor, R<sub>F</sub>.', 'Sets how many volts you get for each microamp.', '1', '10p'),
 ('🥫 100 pF and 100 nF ceramic capacitors', 'Marked 101 and 104.', '100 pF across R<sub>F</sub> stops ringing. 100 nF across the chip\'s supply keeps it steady.', '1 of each', '20p')],
real=[
 ('Wire the op-amp', '<p>Unplug the USB. The notch or dot marks pin 1. Pins count down the left side and up the right.</p>' + table(['LM358 pin', 'Goes to'], [['8 (supply)', 'Uno 5V, with 100 nF to GND close by'], ['4 (ground)', 'Uno GND'], ['3 (+ input)', 'GND'], ['2 (− input)', 'photodiode <strong>cathode</strong>, one end of 100 kΩ, one end of 100 pF'], ['1 (output)', 'the other end of the 100 kΩ and the 100 pF, and Uno A0'], ['5', 'GND (the spare op-amp)'], ['6 and 7', 'joined to each other (the spare op-amp)']]) + '<p>The photodiode\'s <strong>anode</strong> goes to GND.</p>' + why('Why that way round?', 'Light pushes current out of the anode and pulls it in at the cathode. So the cathode draws current away from pin 2, and the output has to go up to replace it through R<sub>F</sub>. Fit it backwards and the output would have to go below 0 V, which it can\'t.') + done('Nothing gets warm when you plug in.')),
 upload_first('deg-a3.ino', 9600, 'The voltage rises when you shine a light on it, and drops close to 0 when you cover it.'),
 ('Read your room', '<p>The code turns current into lux with 80 nA for each lux. That\'s the typical figure in ams OSRAM\'s BPW34 datasheet. Look yours up, because other makers quote it differently.</p>' + done('A lit room reads somewhere around 100 to 400 lux. Near a window it hits the 3.5 V limit.') + why('How accurate is it?', 'The current is a very straight line. The lux figure isn\'t, because the photodiode also sees infrared that your eye can\'t. Daylight and old-style bulbs read too high.')),
 ('Test the inverse square law', '<p>In a dark room, point a small torch at the sensor from 50 cm away and note the reading. Subtract the reading with the torch off. Now predict the reading at 1 m, and move the torch.</p>' + done('About a quarter. If it isn\'t, the beam is too narrow: use a bare LED or a phone torch.')),
 ('Extend the range', '<p>For bright light, swap R<sub>F</sub> for <strong>10 kΩ</strong> and change <code>RF</code> in the code.</p>' + done('It now reads up to about 350 µA before it stops.')),
],
why=[('Averaging over flicker', 'while (millis() - start < 200)', 'Mains lamps flicker 100 times a second in the UK. 200 ms is exactly 20 flickers, so the ups and downs cancel.'),
 ('From volts back to light', 'float amps = volts / RF;', 'This undoes what the op-amp did. Everything the photodiode gave went through R<sub>F</sub>.'),
 ('Saying when it\'s wrong', 'volts > 3.3 ? " lux or more (at its limit: use a smaller Rf)" : " lux"', 'A meter that has run out of range should say so. Otherwise 4,000 lux and 40,000 lux would look the same.')],
why_after_real=True,
safety=['Never use this, or your eyes, to look at the sun or a laser.', 'Low voltage only: everything runs from USB.'],
more=['Move the sensor across a room and make a light map.', 'Point it at different lamps with the averaging taken out, and see which ones flicker.', 'Use it as the receiver for a light-beam link.'],
challenges=['Make the code choose between two feedback resistors by itself.', 'Measure how fast it can respond, and compare that with the 15.9 kHz the design predicts.']))

# ---------------------------------------------------------------- C4
BUILDS.append(dict(
id='deg-c4', title='Relay coil: watch it charge and tame its spike', meta='🎓 Year 1 · Circuits, unit 8',
lede='Switch off a relay coil and it can throw hundreds of volts at your transistor. See that spike safely in a simulator, then use an Arduino to time a real coil and work out its inductance.',
does=['Shows a 714 V spike in simulation, and the diode that stops it.', 'Measures the current climbing in a real relay coil, 10,000 times a second.', 'Works out the coil\'s inductance from its time constant.'],
howto_note=lesson('cir8', 'unit 8') + ' Time: an evening. Cost: about £4 if you have an Uno.',
sim=dict(kind='steps', steps=[
 ('Predict it', '<p>A relay coil has 70 Ω and about 100 mH, on 5 V. Work out the final current, the time constant, and the energy stored.</p><details class="sc-why"><summary>Check your answers</summary><p>5 ÷ 70 = <strong>71.4 mA</strong>. 0.1 ÷ 70 = <strong>1.43 ms</strong>. ½ × 0.1 × 0.0714² = <strong>255 µJ</strong>.</p></details>' + done('Three numbers.')),
 LT_INSTALL,
 ('Simulate the switch-off', lt_run('deg-c4-spike.cir', 'spike.cir', ADD_TRACE + '<p>Plot <strong>V(a)</strong> first, then add <strong>V(b)</strong>. The switch opens at 20 ms.</p>') + done('V(a), with the diode, stops at about <strong>5.8 V</strong>. V(b), without it, shoots up to about <strong>714 V</strong> and rings.')),
 ('Follow the current', '<p>Delete both traces and plot <strong>I(LA)</strong>.</p>' + CURSOR + done('It climbs to 71 mA, then fades after 20 ms, falling to 37% in just over 1 ms. The coil\'s energy ends up as heat in its own wire and in the diode.')),
]),
parts=[BOARD, METER, UNO,
 ('🧲 5 V relay (bare, coil about 70 Ω)', 'An electromagnet that closes a switch. The SRD-05VDC is common. Leave the contacts unconnected.', 'The coil you\'re measuring.', '1', '£1'),
 ('🔲 IRLZ44N MOSFET', 'A logic-level N-channel MOSFET. Front facing you: gate, drain, source.', 'The switch. It turns on fully from a 5 V pin.', '1', '£1'),
 ('🔺 1N4007 diode', 'A rectifier diode. The band is the cathode (−).', 'The flyback diode. It must be fitted before you power up.', '1', '10p'),
 ('〰️ Resistors: 10 Ω, 220 Ω, 10 kΩ', '10 Ω turns the coil\'s current into a small voltage. 220 Ω protects the pin. 10 kΩ keeps the MOSFET off while the Uno starts.', 'Measure the 10 Ω one and type its value into the code.', '3', '30p')],
real=[
 ('Find the coil', '<p>Set the meter to resistance and try pairs of the relay\'s pins until one pair reads between 50 and 100 Ω. That\'s the coil. The other pins are the contacts: leave them empty.</p>' + done('You have the coil\'s two pins and its resistance written down.')),
 ('Wire it, diode first', '<p>Unplug the USB. The coil has no + or −, but the diode does.</p>' + table(['From', 'To'], [['Uno 5V', 'coil pin 1 and the diode\'s <strong>banded</strong> end'], ['Coil pin 2', 'the diode\'s other end and the MOSFET\'s <strong>drain</strong> (middle leg)'], ['MOSFET source (right leg)', '10 Ω resistor and Uno <strong>A0</strong>'], ['Other end of the 10 Ω', 'Uno GND'], ['Uno pin 8', '220 Ω, then the MOSFET\'s gate (left leg)'], ['Gate', '10 kΩ to GND']]) + '<p class="warn">⚠️ Check the diode twice. Its band goes to 5V. Backwards, it shorts the supply when the relay turns on. Missing, the spike can destroy the MOSFET.</p>' + done('The relay doesn\'t click when you plug the USB in.')),
 upload_first('deg-c4.ino', 9600, 'Send any key: the relay clicks, then a table of time and current appears, with four results under it.'),
 ('Read your coil', '<p>The final current should be close to 5 ÷ (coil + 10 Ω), about <strong>62 mA</strong> for a 70 Ω coil. If a 100 mH coil has 80 Ω in the loop, the time constant is 100 ÷ 80 = 1.25 ms. Yours will be different.</p>' + done('You have your own coil\'s inductance. The small relays this suits are usually between tens and a few hundred millihenries.') + why('Why might the curve have a dent?', 'As the armature snaps in, the magnetic circuit changes, and that pushes back on the current for a moment. The dent marks when the relay actually moved.')),
 ('Plot it', '<p>Copy the table into a spreadsheet and draw a line chart. Add a column for the prediction: final × (1 − e^(−t ÷ τ)).</p>' + done('The two curves sit close together. Explain any gap.')),
],
why=[('A small full scale for a small voltage', 'analogReference(INTERNAL);', '62 mA through 10 Ω is only 0.62 V. Against the usual 5 V that would use an eighth of the converter\'s range. Against 1.1 V it uses more than half.'),
 ('Faster readings', 'ADCSRA = (ADCSRA & 0xF8) | 0x05;', 'Normally a reading takes about 110 µs, which is too slow here. Running the converter\'s clock four times faster brings that down to about 30 µs, for a little less accuracy.'),
 ('Keeping even time', 'while ((long)(micros() - next) < 0) { }', 'It waits for the next 100 µs tick instead of adding a fixed delay, so small delays don\'t pile up.'),
 ('Between two readings', 'float part = (target - reading[i - 1]) / (float)(reading[i] - reading[i - 1]);', 'The current passes 63.2% somewhere between two readings. This works out how far along, which gives a finer answer than 100 µs.')],
why_after_real=True,
safety=['Always fit the flyback diode on the real circuit. See the 714 V spike in the simulator only.', 'Don\'t connect anything to the relay\'s contacts, and never mains.', 'The coil gets warm if it stays on. The code only pulses it for 25 ms.'],
more=['Measure a small motor or a solenoid under 100 mA the same way.', 'Hold the relay closed by hand and measure again: the inductance changes when the armature is in.', 'Put a second 1N4007 in series with the first and see how much faster the current dies.'],
challenges=['Work out from your own data when the relay moved.', 'Design a circuit that switches the relay off three times faster but keeps the MOSFET under 30 V. Simulate it.']))
