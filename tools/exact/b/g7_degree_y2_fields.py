# Labs for the degree syllabus, Year 2: Electromagnetism (app/js/degree-fields.js).
# The Python programs were run, the netlists ran in ngspice, and the Uno sketches ran on a simulated ATmega328P (simavr)
# with magnet, coil and foil modelled in code. The ESP32 sketches compile; the radar's decoder also ran on a computer.
# Not checked on real parts.
from b.common import *
from b.g7_degree import done, why, UNO, BOARD, METER, upload_first, lt_run, ADD_TRACE, CURSOR
from b.g7_degree_maths import py_run

BUILDS = []

def lesson(n): return f'Lab for <a href="degree.html#emf{n}">Electromagnetism, unit {n}</a>.'
def answer(body, title='Check your answer'): return f'<details class="sc-why"><summary>{title}</summary>{body}</details>'
def finished(name, label='Show me the finished program'): return answer('<p>Try for at least twenty minutes first.</p>' + codebox(f'🐍 {name} (finished)', src(name)), label)
PC = ('💻 A browser, or Python 3', 'Nothing to install.', 'Where the program runs.', '1', '£0')
MAGNET_SAFETY = "Keep magnets away from pacemakers and other implants, and from bank cards. Strong ones snap together and pinch, and must never be swallowed: keep them away from small children and pets."
WIRE = ('🧵 Enamelled copper wire, 0.3 mm', 'A thin varnish insulates it. 25 m is plenty for all three coils.', 'The coil.', '1', '£4')
SCRAPE = why("How do I get the varnish off?", "Scrape the last 2 cm of each end all round with a blade held flat or with sandpaper, until it's bright copper. If the meter shows no connection, it's nearly always this.")
XIAO = ('📡 XIAO ESP32-S3 with its antenna', 'A tiny board with Wi-Fi.', 'Runs the program.', '1', '£7')
ESP_SETUP = ('Set up the Arduino IDE', "<p>In Arduino IDE: <strong>File → Preferences</strong>, add <code>https://espressif.github.io/arduino-esp32/package_esp32_index.json</code> to the board manager URLs. In <strong>Tools → Board → Boards Manager</strong>, install <strong>esp32 by Espressif Systems</strong>. Choose the board <strong>XIAO_ESP32S3</strong>.</p>" + done('The board and its port are chosen.'))
XIAO_DIAGRAM = '''{
  "version": 1, "author": "", "editor": "wokwi",
  "parts": [
    { "type": "board-xiao-esp32-s3", "id": "xiao", "top": 0, "left": 0, "attrs": {} },
    { "type": "wokwi-led", "id": "led", "top": -60, "left": 120, "attrs": { "color": "green" } },
    { "type": "wokwi-resistor", "id": "r", "top": 40, "left": 120, "attrs": { "value": "330" } }
  ],
  "connections": [
    [ "xiao:TX", "$serialMonitor:RX", "", [] ], [ "xiao:RX", "$serialMonitor:TX", "", [] ],
    [ "xiao:D2", "r:1", "green", [] ], [ "r:2", "led:A", "green", [] ], [ "led:C", "xiao:GND", "black", [] ]
  ]
}'''
def xiao_wokwi(name, look, title='Run it in Wokwi'):
    return (title, "<p>Open <a href='https://wokwi.com/projects/new/esp32-s3' target='_blank' rel='noopener'>a new ESP32-S3 project in Wokwi</a>. Replace what's in <code>diagram.json</code> with this:</p>" + codebox('🔌 diagram.json', XIAO_DIAGRAM)
            + "<p>Then replace what's in <code>sketch.ino</code> with the program, and press ▶.</p>" + codebox(f'⌨️ {name} (the full program)', src(name)) + look)

BUILDS.append(dict(
id='deg-f1', title='Draw the field of a magnet', meta='🎓 Year 2 · Electromagnetism, unit 1',
lede='A field has a size and a direction at every point of space. Work out both, then walk through a real one with a sensor that costs a pound.',
does=['Draws a magnet\'s field as arrows.', 'Works out divergence and curl from tiny steps.', 'Turns an Uno and a Hall sensor into a field meter.'],
howto_note=lesson(1) + ' Time: 45 minutes in Python, 45 with parts. Cost: about £3 if you have an Uno.',
partA='🐍 Part A: Arrows, div and curl',
sim=dict(kind='steps', steps=[
 ('Guess', "<p>A magnet gives 25 mT at 2 cm. How much is left at 4 cm: half, a quarter or an eighth?</p>" + answer("<p>An <strong>eighth</strong>: about 3 mT. A magnet's field falls with the cube of the distance.</p>") + done('A guess on paper.')),
 py_run('deg-f1-field.py', done('A table, a map of arrows, and a last table where div and curl are all 0. That part is yours.')),
 ('Read the map', "<p>Follow the arrows from the top of the magnet. Where do they lead?</p>" + done("Up, round the outside, and back in at the bottom. They're closed loops.")),
 ('TODO 1: the divergence', "<p>Add three slopes: how x grows along x, y along y, z along z.</p>" + answer("<p><code>slope(field, 0, 0, at)</code> is the first one.</p>", 'Stuck? A hint') + done('The magnet has 0 everywhere. The charge has 3 inside the ball and 0 outside.')),
 ('TODO 2: the curl', "<p>How y grows along x, minus how x grows along y.</p>" + done('The whirl has 2 inside the wire and 0 outside.')),
 ('What does it mean?', "<p>The field round the wire clearly goes round in circles. Why is its curl 0 outside?</p>" + answer("<p>Curl asks if a tiny paddle wheel would <strong>spin</strong> at that point. Outside, the field is stronger on the side near the wire, but it also bends. Both effects cancel exactly. Only where current flows is there any curl.</p>") + done('You could explain it to a friend.')),
 ('Compare', finished('deg-f1.py') + done('Two short formulas.')),
]),
why=[('A slope from two points', '/ (2 * H)', "One step forward, one step back, divide by the distance. It's a derivative, and it works for any field."),
 ('Take away the zero', '(mv - zero) / MV_PER_MT', "With no field the sensor gives half of its supply. Only the difference counts, and its sign tells you which pole you're looking at.")],
predict='how much weaker is a magnet at three times the distance? (27 times.)',
parts=[UNO, BOARD, ('🧲 49E linear Hall sensor', "SS49E or OH49E. Not a “switch” type such as A3144.", 'Turns the field into a voltage.', '1', '£1'), ('🧲 Small magnet', 'A neodymium disc or rod of 8 to 10 mm.', 'The field you map.', '1', '£1'), ('📏 Ruler and paper', 'A plastic or wooden ruler.', 'For places.', '1', '£0')],
partB='🛠️ Part B: Map a real one',
real=[('Wire it', "<p>Unplug the USB. Hold the sensor so that you can read the writing, legs down.</p>" + table(['Sensor leg', 'To'], [['left', 'Uno 5V'], ['middle', 'GND'], ['right', 'Uno A0']]) + done('Three wires. Leave the sensor on long legs, so that you can get close to it.')),
 upload_first('deg-f1.ino', 115200, 'About 2,500 mV with no field, then readings near 0 mT.'),
 ('Which way does it look?', "<p>Bring one side of the magnet near the flat face with the writing, then the other. Then hold the magnet beside the sensor.</p>" + done("Plus for one side, minus for the other, and little from the side: it measures only the part of the field that goes straight through its face.")),
 ('Measure the distances', "<p>Lay the magnet on the ruler, pointing at the sensor. Measure from the <strong>middle</strong> of the magnet at 2, 3, 4, 6 and 8 cm.</p>" + done('Five pairs of numbers.')),
 ('Check the law', "<p>Work out field × distance³ for each pair.</p>" + why("The nearest one doesn't fit", "Close by, the magnet isn't “small” any more. The law holds from about three times its length.") + done("The numbers are about equal from 3 cm on.")),
 ('Draw a map', "<p>Put the magnet on paper. At twelve places around it, turn the sensor until the reading is largest, and draw an arrow that way.</p>" + done("Your drawing looks like the one from Python."))],
safety=[MAGNET_SAFETY],
more=['Your phone has a three-axis version of this sensor. Compare them with the app phyphox.', 'Find the magnets hidden in your headphones, laptop lid and fridge door.'],
challenges=["Three sensors at right angles measure the whole arrow at once. Build that.", 'Print the numbers for two magnets side by side. Where do their fields cancel?']))

BUILDS.append(dict(
id='deg-f2', title="Test Gauss's law with 21,600 little squares", meta='🎓 Year 2 · Electromagnetism, unit 2',
lede='However you place a box around a charge, the field through its walls adds up to the same number. Don\'t believe it: count.',
does=['Adds up the field through the six sides of a box.', 'Walks once round a wire and adds up the field on the way.', 'Checks the same idea with light and a phone.'],
howto_note=lesson(2) + ' Time: an hour. Cost: nothing.',
partA='🐍 Part A: Add up the pieces',
sim=dict(kind='steps', steps=[
 ('Predict', "<p>A charge of 1 nC sits in the middle of a box. Work out Q ÷ ε<sub>0</sub> (ε<sub>0</sub> = 8.854 × 10⁻¹²). Then: what changes if the charge moves into a corner of the box? And outside it?</p>" + answer("<p><strong>113 V·m</strong>. In a corner: still 113. Outside: <strong>0</strong>, because what goes in on one side comes out on the other.</p>") + done('Three predictions.')),
 py_run('deg-f2-gauss.py', done('Q ÷ eps0 = 112.9, and zeros below. The sums are yours.')),
 ('TODO 1: one little square', "<p>Each side is cut into 60 × 60 squares. Add field × area for each, with plus for outwards.</p>" + answer("<p><code>f[axis]</code> is the part that goes straight through. <code>side</code> is +1 or −1.</p>", 'Stuck? A hint') + done('113.0, 113.0, 0.0, 0.0. And 113.0 for boxes of 10, 20 and 100 cm.')),
 ('TODO 2: the walk', "<p>Now add up field × step along a square path round a wire with 10 A. Four sides, and mind the signs.</p>" + done('12.57 with the wire inside, wherever it is. 0.00 with the wire outside.')),
 ('Break it', "<p>Change <code>r**3</code> to <code>r**3.2</code> in <code>e_field</code>, as if the law were 1 ÷ r<sup>2.2</sup>.</p>" + done("Now each box gives another number. Gauss's law works only because the field falls with exactly the square.")),
 ('Compare', finished('deg-f2.py') + done('You added up pieces. That\'s all an integral is.')),
]),
why=[('Straight through counts', 'side * f[axis] * step * step', "Field along the wall doesn't go through it. Only the part at right angles does."),
 ('In the middle of each piece', '(i + 0.5) * step', 'The field changes a little across each square. Its middle is the fairest place to read it.')],
predict='how much flux leaves a box with +2 nC and −1 nC inside? (As for +1 nC: 113 V·m.)',
parts=[PC, ('📱 A phone with a light sensor', "Android: any light-meter app, or phyphox. An iPhone doesn't let apps read it directly: use a light-meter app that works with the camera.", 'Measures light in lux.', '1', '£0'), ('💡 One small bright lamp', 'An LED bulb without a shade, or a second phone\'s torch.', 'Light spreads as field lines do.', '1', '£0')],
partB='💡 Part B: Gauss with a lamp',
real=[('Make a dark room', "<p>Use only one lamp, far from white walls. Read the lux at 50 cm, with the phone facing the lamp.</p>" + done('One number.')),
 ('Predict, then measure', "<p>What do you expect at 100 cm and at 150 cm? Then measure.</p>" + answer("<p>The same light spreads over a ball with 4 and 9 times the area: a <strong>quarter</strong> and a <strong>ninth</strong>.</p>") + why("I get more than that", "Light comes back from walls and the ceiling. Take a reading with the lamp hidden behind your hand, and subtract it.") + done('Within about 20% of the prediction.')),
 ('Work out the total', "<p>If the lamp shone equally in all directions, its total would be lux × 4πr² (r in metres). Work it out at all three distances.</p>" + done("About the same number three times, in lumens. That's Gauss's law for light. Compare it with the lamp's box."))],
safety=["Don't look into a bright LED from close up.", "Don't take a mains lamp apart. Use it as it is."],
more=['Tilt the phone by 60°. The reading halves, because only the part straight through counts.', 'Do the box with two charges, +1 and −1 nC.'],
challenges=['Replace the box by a ball. You need sines for the areas.', "Use the law to find the field near a large charged plate, without adding anything up."]))

BUILDS.append(dict(
id='deg-f3', title='Catch a falling magnet', meta='🎓 Year 2 · Electromagnetism, unit 3',
lede='No battery, no contact: a magnet falls through a coil, and nearly a volt appears. The two halves of the pulse look different, yet they hold exactly the same area.',
does=['Predicts the pulse with Faraday\'s law.', 'Winds a coil of 200 turns.', 'Records the pulse with an Uno and measures both areas.'],
howto_note=lesson(3) + ' Time: 30 minutes in Python, an hour with parts. Cost: about £5 if you have an Uno.',
partA='🐍 Part A: Predict the pulse',
sim=dict(kind='steps', steps=[
 ('Sketch it', "<p>The magnet comes near, goes through the middle and leaves. Draw the voltage against time. Where is it zero?</p>" + answer("<p>One hump up, one down (or the other way round). It's zero when the magnet is in the <strong>middle</strong>: there's the most flux, but for a moment it doesn't change. The second hump is taller and shorter, because the magnet falls faster.</p>") + done('A sketch with two humps.')),
 py_run('deg-f3-drop.py', done('A flat line and 5,996 µWb. Faraday is missing.')),
 ('TODO: Faraday', "<p>The voltage is minus the change of flux, divided by the time it took.</p>" + answer("<p>Work out <code>linkage()</code> now and a moment later. The magnet has moved by speed × dt.</p>", 'Stuck? A hint') + done('Lowest −744 mV, highest 789 mV.')),
 ('Look at the areas', "<p>Compare the two areas with the largest flux.</p>" + done("5,977 and 5,990 µVs, and the flux was 5,996 µWb. A volt-second <strong>is</strong> a weber.")),
 ('Drop it from higher up', "<p>Set <code>DROP = 40</code>. What happens to the heights, and what to the areas?</p>" + done('Twice the height of the pulse, half the length, the same areas.')),
 ('Compare', finished('deg-f3.py') + done('Two lines.')),
]),
why=[('Keep the past', 'at = (at + 1) % N;', "The sketch always holds the last 400 readings. When the pulse begins, its start is already saved."),
 ('Millivolts times milliseconds', 'plus += u * 0.2', "Each reading stands for 0.2 ms. Adding them up gives the area in µVs, which is the flux in µWb.")],
predict='you drop the magnet from four times the height. How much taller is the pulse? (Twice.)',
parts=[UNO, BOARD, METER, WIRE, ('🧲 Rod or disc magnet, 8 mm', 'It must fall through the tube without tumbling. Glue a paper tail to a disc, or stack three.', 'The moving field.', '1', '£2'), ('🥤 Plastic tube, about 12 mm inside', 'A thick bubble-tea straw or an empty pen. Not metal.', 'Holds the coil and guides the magnet.', '1', '£0'), ('〰️ Two 10 kΩ resistors', 'Brown, black, orange.', 'Lift the coil to 2.5 V, so the Uno can see both halves.', '2', '10p')],
partB='🛠️ Part B: Catch the real one',
real=[('Wind the coil', "<p>200 turns on 1 cm of the tube, all in the same direction. Layers on top of each other are fine. Leave 15 cm at both ends, and fix them with tape.</p>" + SCRAPE + done('The meter shows about 2 Ω between the ends.')),
 ('Wire it', table(['From', 'To'], [['Uno 5V', '10 kΩ, to the middle point'], ['Middle point', '10 kΩ, to GND'], ['Middle point', 'one end of the coil'], ['Other end of the coil', 'Uno A0']]) + done('A0 reads about 2.5 V.')),
 upload_first('deg-f3.ino', 115200, '“Drop a magnet through the coil.”'),
 ('Drop it', "<p>Hold the tube upright, with something soft below. Let the magnet go 10 cm above the coil.</p>" + why("It triggers by itself", "The coil picks up hum from mains wiring. Move away from power supplies, or raise 12 in the sketch to 25.") + done('A curve with two humps, and two areas with opposite signs.')),
 ('Compare the areas', "<p>Drop it five times from different heights. Write down both areas each time.</p>" + done("The heights change. The areas stay the same, within about 5%.")),
 ('Turn it round', "<p>Turn the magnet upside down and drop it again.</p>" + done('The curve is upside down too.'))],
safety=[MAGNET_SAFETY],
more=['Put an LED across a coil of 1,000 turns and shake the magnet: a torch without a battery.', 'Drop the magnet through a copper or aluminium pipe. It takes several seconds. Why?'],
challenges=["From the time between the two humps, work out the magnet's speed. Does it fit √(2gh)?", 'Two coils 10 cm apart give you g. How close to 9.81 do you get?']))

BUILDS.append(dict(
id='deg-f4', title='A touch key from kitchen foil', meta='🎓 Year 2 · Electromagnetism, unit 4',
lede='Your finger and a piece of foil make a capacitor of about ten picofarads. One resistor and a stopwatch are enough to notice it.',
does=['Measures capacitances down to about a picofarad.', 'Lights the LED when you touch the foil, even through paper.', 'Checks ε₀ with two sheets of foil.'],
howto_note=lesson(4) + ' Time: 30 minutes online, 45 with parts. Cost: pennies if you have an Uno.',
partA='💻 Part A: Work it out',
sim=dict(kind='steps', steps=[
 ('Two sheets of foil', "<p>Foil of A5 size (0.031 m²) on both sides of one sheet of paper (0.1 mm, ε<sub>r</sub> about 3). What capacitance is that?</p>" + answer("<p>8.854 pF/m × 3 × 0.031 ÷ 0.0001 = <strong>8.2 nF</strong>. With air pockets, expect half of that or less.</p>") + done('A number in nanofarads.')),
 ('How long does it take?', "<p>Through 1 MΩ, the Uno's input flips at about half of 5 V, after 0.69RC. How long for 8.2 nF, and for 10 pF?</p>" + answer("<p>5.7 ms, and 7 µs.</p>") + why("7 µs is short", "The Uno counts in steps of 4 µs. That's why the sketch does it 200 times and takes the average.") + done('Two times.')),
 ('Run it with a pretend finger', "<p>Open <a href='https://wokwi.com/projects/new/arduino-uno' target='_blank' rel='noopener'>a new Uno project in Wokwi</a>. Delete what's in <code>sketch.ino</code>, paste this and press ▶. You don't need any parts.</p>" + codebox('⌨️ deg-f4.ino (the full program)', src('deg-f4.ino')) + done('Three seconds near 0 pF, then three seconds of TOUCHED near 19 pF. The LED on the board follows.')),
 ('Choose a threshold', "<p>The noise is about ±1 pF. Try <code>TOUCH</code> = 1 and 25. What goes wrong?</p>" + done("With 1 it's touched by ghosts, and with 25 it never notices you. Half way between is a good start.")),
]),
why=[('Empty, then fill', 'digitalWrite(2, LOW);    // empty it', 'Each measurement starts from 0 V. Then the pin lets go and only listens.'),
 ('Give up after a while', 'micros() - start < 60000', 'If a wire is loose, the sketch must not wait for ever.')],
predict='how much does a finger add: about 10 pF, 10 nF or 10 µF? (About 10 pF.)',
parts=[UNO, BOARD, ('〰️ 1 MΩ resistor', 'Brown, black, green.', 'Slows the charging down so that you can time it.', '1', '5p'), ('🍽️ Kitchen foil, paper and tape', 'Two pieces of foil of A5 size, and one of 5 × 5 cm.', 'The plates.', '1', '£0'), ('🥫 A capacitor of known value, 100 pF to 1 nF', 'Marked 101 to 102.', 'To calibrate.', '1', '10p')],
partB='🛠️ Part B: Real foil',
real=[('Wire the touch key', table(['From', 'To'], [['Uno 4', '1 MΩ, to Uno 2'], ['Uno 2', 'a wire of about 10 cm, taped firmly to the small foil']]) + "<p>Cover the foil with paper.</p>" + done('The bare foil touches nothing.')),
 upload_first('deg-f4.ino', 115200, 'With <code>SIMULATE</code> set to 0: about 0 pF, and more when you touch it.'),
 ('Calibrate', "<p>Take the foil off. Press reset, and then put the known capacitor from pin 2 to GND. If it shows 125 pF for a 100 pF part, multiply <code>PF_PER_US</code> by 100 ÷ 125.</p>" + done('It shows what\'s printed on the part, within its tolerance.')),
 ('Touch it', "<p>Put the foil back and press reset. Try one finger, a flat hand, two sheets of paper, a book.</p>" + why("It works better with the laptop plugged in", "The current has to get back from you to the Uno's ground. Through the mains lead that's easy, and on battery it's weaker. Put a hand on the USB socket's metal, and see.") + done('Numbers for all four. A finger through paper gives about 5 to 20 pF.')),
 ('Measure ε₀', "<p>Unplug the foil key. Lay the two large pieces of foil on both sides of one sheet of paper, under a heavy book, without touching each other. One goes to pin 2, one to GND. Work out ε<sub>0</sub>ε<sub>r</sub> = C × d ÷ A.</p>" + why("How thick is my paper?", "Measure a pack of 500 sheets and divide. 80 g paper is about 0.1 mm.") + done("Between 10 and 30 pF/m. Now put in two sheets: about half the capacitance."))],
safety=["Don't connect the foil to anything but the Uno. 5 V through 1 MΩ is harmless."],
more=['Make a piano from eight foil strips.', "The ESP32 has touch inputs built in. Compare them with yours."],
challenges=['Use it as a level meter: foil outside a glass, water inside.', 'Let the zero drift slowly after slow changes such as damp air, but not after a finger.']))

BUILDS.append(dict(
id='deg-f5', title='Wind a coil and predict it', meta='🎓 Year 2 · Electromagnetism, unit 5',
lede='Fifty turns on a cardboard tube. A formula from 1928 tells you its inductance within a few per cent, and a ringing circuit checks it.',
does=['Compares the school formula with one that works for short coils.', 'Kicks the coil and times its ring.', 'Shows in µH what an iron core does.'],
howto_note=lesson(5) + ' Time: 45 minutes on the computer, 45 with parts. Cost: about £5 if you have an Uno.',
partA='💻 Part A: Predict',
sim=dict(kind='steps', steps=[
 py_run('deg-f5-coil.py', done('Five coils with their simple values. The Wheeler column is empty.')),
 ('TODO 1: Wheeler\'s rule', "<p>A short coil's field spreads out at its ends. Harold Wheeler found that you can pretend the coil is <strong>0.9 r longer</strong> than it is.</p>" + done('50 turns: 79 µH, where the simple formula says 144.')),
 ('TODO 2: the ring', "<p>f = 1 ÷ (2π√(LC)).</p>" + done('56.6 kHz for 50 turns with 100 nF.')),
 ('Read the table', "<p>From 50 to 100 turns: how much more L, how much more wire?</p>" + done('2.6 times the L for twice the wire. In a coil that keeps its length it would be 4 times.')),
 ('Look at a ring', lt_run('deg-f5-ring.cir', 'ring.cir', ADD_TRACE + "<p>Choose <strong>V(top)</strong> and zoom in on 100 to 200 µs.</p>" + CURSOR + done('A wave of about 0.6 V that dies away. Two whole swings take 38 µs: 53 kHz. This coil has 90 µH.'))),
 ('Compare', finished('deg-f5.py') + done('Two formulas.')),
]),
why=[('The timer notes the moment itself', 'stamp[i] = ICR1;', "The comparator's edge copies the timer into ICR1 with no help from the program. So it's exact to 1/16 of a microsecond."),
 ('Let go quickly', 'PORTB &= ~bit(5);', 'The coil keeps its current going and draws it out of the capacitor. Then they pass the energy to and fro.')],
predict='50 turns ring at about 57 kHz. And 100 turns: higher or lower? (Lower, 35 kHz.)',
parts=[UNO, BOARD, WIRE, ('🧻 Cardboard or plastic tube, about 32 mm', 'Measure yours, and put it into the program.', 'The coil\'s former.', '1', '£0'), ('🔹 100 nF film capacitor, 5% or better', 'Marked 104J. Ceramic ones are often 20% off.', 'Rings with the coil.', '1', '30p'), ('▶️ 1N4148 diode', 'The black stripe marks the cathode.', 'Lets the coil ring freely.', '1', '5p'), ('〰️ 180 Ω and 1 kΩ resistors', 'Brown-grey-brown, and brown-black-red.', 'Limit the currents.', '2', '10p')],
partB='🛠️ Part B: Measure',
real=[('Wind 50 turns', "<p>Side by side in one layer, tight. Measure the coil's length and the tube's diameter.</p>" + SCRAPE + done('About 18 mm long, and near 1.2 Ω.')),
 ('Predict yours', "<p>Put your diameter and length into the program.</p>" + done('A number in µH, written down before you measure.')),
 ('Wire it', "<p>Unplug the USB.</p>" + table(['From', 'To'], [['Uno 13', '180 Ω, then the diode; its stripe to the coil\'s top'], ["Coil's top", '100 nF to GND, right at the coil'], ["Coil's bottom", 'GND'], ["Coil's top", '1 kΩ, to Uno 6'], ['Uno 7', 'GND']]) + done('Capacitor and coil sit side by side.')),
 upload_first('deg-f5.ino', 115200, 'A frequency and an inductance, about once a second.'),
 ('Compare', done('Within 10% of your prediction. Your capacitor alone may be 5% off.')),
 ('Put things into it', "<p>Try a steel bolt, a ferrite rod or bead, an aluminium can, your finger.</p>" + why("Aluminium makes it smaller!", "Currents start to circle in the metal, and their field works against the coil's. Metal detectors tell gold from iron this way.") + done('Steel and ferrite raise L, aluminium lowers it, a finger does nothing.'))],
safety=['A coil that you switch off can give a high voltage. Here the capacitor and the diode keep it below 1 V. Don\'t take them out.'],
more=['Make a flat coil and put it under a table top: a metal detector.', 'Wind 100 turns, and compare with the table.'],
challenges=['Work out Q from how fast the ring dies. Does it fit the resistance of the wire?', 'Two coils near each other: measure how much they share.']))

BUILDS.append(dict(
id='deg-f6', title='Echoes in a cable', meta='🎓 Year 2 · Electromagnetism, unit 6',
lede='A pulse doesn\'t know what\'s at the end of the cable until it gets there. If the end doesn\'t fit, it turns round and comes back.',
does=['Sends a pulse down 10 m of simulated cable.', 'Shows the echo from an open end, a short and a 75 Ω load.', 'Lets a logic signal ring to 7 V, and cures it.'],
howto_note=lesson(6) + ' Time: an hour. Cost: nothing, or the price of a rope.',
partA='💻 Part A: Pulses',
sim=dict(kind='steps', steps=[
 ('Predict', "<p>10 m of cable at 0.2 m a nanosecond. When does an echo come back? How large is it from an open end, a short circuit and 75 Ω on a 50 Ω cable?</p>" + answer("<p>After <strong>100 ns</strong>. (Z − 50) ÷ (Z + 50) gives <strong>+1, −1 and +0.2</strong>.</p>") + done('Four numbers.')),
 py_run('deg-f6-cable.py', done('One pulse at the start and no echo at all, whatever the load.')),
 ('TODO: the reflection', "<p>Write the formula into <code>reflect()</code>.</p>" + done('At 105 ns: nothing for 50 Ω, 1.00 V open, −1.00 V short, 0.20 V for 75 Ω.')),
 ('A logic signal goes wrong', "<p>Look at the last table: 5 V from a strong driver into a long cable with nothing at the end.</p>" + done("7.14 V, then 4.08, 5.39, 4.83 … It takes half a microsecond to calm down. A chip for 5 V may be damaged by 7.")),
 ('Cure it', "<p>Which value for <code>source</code> gives a clean step?</p>" + answer("<p>50. The step arrives at the end with 2.5 V, doubles to 5 V there, and the echo disappears in the 50 Ω at the start. Real boards put 33 Ω in series with a driver that has about 20 of its own.</p>") + done('5.00 V from the first moment, with no ringing.')),
 ('The same in LTspice', lt_run('deg-f6-line.cir', 'line.cir', ADD_TRACE + "<p>Choose <strong>V(near)</strong> and <strong>V(far)</strong>. Then change <code>1G</code> to <code>50</code>, and to <code>1m</code>.</p>" + done('At the far end 2 V, at the near end 1 V and its echo 100 ns later.'))),
 ('Compare', finished('deg-f6.py') + done('One line.')),
]),
why=[('One piece at each step', 'right = [', "Two lists hold what's on its way right and left. At each step both move on by one place. Nothing else happens on a good cable."),
 ('What you measure is the sum', 'right[0] + left[0]', 'A meter can\'t tell a wave from its echo. It shows both together. A network analyser separates them, and that\'s S11.')],
predict='an echo comes back upside down. What\'s at the end of the cable? (Less than 50 Ω, perhaps a short circuit.)',
parts=[PC, ('🪢 A rope of 4 to 8 m, or a Slinky', 'Heavy and soft: a skipping rope, a washing line, a garden hose.', 'A line that you can see.', '1', '£0–5'), ('🧵 2 m of thin string', 'Any.', 'Makes a “free” end.', '1', '£0')],
partB='🪢 Part B: The same with a rope',
real=[('A fixed end', "<p>Tie the rope to a door handle. Pull it lightly tight and give it one quick flick upwards.</p>" + done('The bump runs along, and comes back <strong>upside down</strong>. The end couldn\'t move: that\'s the short circuit.')),
 ('A free end', "<p>Tie the thin string between the rope and the handle. Flick again.</p>" + done('The bump comes back the <strong>right way up</strong>. The end can move freely: that\'s the open cable.')),
 ('Something in between', "<p>Tie the rope to a much thicker or thinner one.</p>" + done('A part comes back, and a part goes on.')),
 ('Measure the speed', "<p>Film it in slow motion. Time ten trips.</p>" + why("What sets the speed?", "The pull and the weight of each metre: v = √(pull ÷ weight of a metre). In a cable it's v = 1 ÷ √(LC), with L and C for each metre.") + done('Metres a second. Pull harder, and it gets faster.'))],
safety=['Look behind you before you swing a rope.'],
more=["Cable testers find a break this way: the time of the echo gives the distance.", 'Look for zigzag tracks on a computer\'s main board. They make all lines equally long.'],
challenges=['Add a loss of 1% for each piece of cable. How do the echoes change?', 'Put a 75 Ω piece in the middle of a 50 Ω cable. How many echoes do you get?']))

BUILDS.append(dict(
id='deg-p3', title='Make an antenna and compare it', meta='🎓 Year 2 · Electromagnetism, unit 7',
lede='29 millimetres of wire is an antenna for Wi-Fi. Make one, compare it with the one you bought, and see which direction it can\'t hear.',
does=['Works out quarter-wave lengths and free-space loss.', 'Averages 20 readings from your router.', 'Compares antennas, directions and places.'],
howto_note=lesson(7) + ' Time: 45 minutes in Python, an hour with the board. Cost: about £10.',
partA='🐍 Part A: Lengths and losses',
sim=dict(kind='steps', steps=[
 ('By hand', "<p>Wi-Fi at 2,442 MHz. How long is a wave? And a quarter of it?</p>" + answer("<p>299.8 ÷ 2,442 = 12.3 cm. A quarter is 3.07 cm. A real wire acts a little longer than it is, so cut it 5% shorter: <strong>29 mm</strong>.</p>") + done('A length in mm.')),
 py_run('deg-p3-antenna.py', done('Zeros for the lengths, and 20 dBm at every distance.')),
 ('TODO 1: the length', done('164, 82, 45, 29 and 13 mm.')),
 ('TODO 2: the loss', "<p>20 log<sub>10</sub>(4π × distance ÷ wavelength).</p>" + done('−20 dBm at 1 m, −26 at 2 m, −32 at 4 m.')),
 ('Find the rule', "<p>How much do you lose each time the distance doubles?</p>" + done('6 dB, always.')),
 ('Compare', finished('deg-p3.py') + done('Two formulas.')),
]),
why=[('Listen only', 'WiFi.scanNetworks(false, false, true, 120)', "The third value means “passive”: the board waits for the router's beacons and sends nothing. So it's safe to change the antenna."),
 ('Twenty times', 'sum += best; count++;', "Signals jump by several dB from one moment to the next as people move and echoes add up. An average settles.")],
predict='you turn the wire so that its tip points at the router. Stronger or weaker? (Weaker: it hardly hears along its own axis.)',
parts=[PC, XIAO, ('🔌 U.FL (IPEX) pigtail cable', 'Any cheap one. You cut off the other end.', 'Becomes your own antenna.', '1', '£2'), ('✂️ Sharp knife and ruler', 'To take off the outer layers.', 'For the cable.', '1', '£0')],
partB='📡 Part B: Make one',
real=[ESP_SETUP,
 ('Load the sketch', codebox('⌨️ deg-p3.ino (the full program)', src('deg-p3.ino')) + "<p>Put in your network's name. It must be on 2.4 GHz.</p>" + done('Press Enter in the Serial Monitor (115200). After about a minute it gives an average, such as −52.3 dBm.')),
 ('Cut your antenna', "<p>Cut the other plug off the pigtail. Take off the outer jacket and the braid for exactly <strong>29 mm</strong>, and leave the white inner insulation on. No strand of the braid may touch the middle wire.</p>" + why("Where's its other half?", "A quarter wave needs a counterpart to push against. Here it's the cable's braid and the board's ground.") + done('29 mm of white wire stick out of the cable.')),
 ('Compare', "<p>Lay the board 3 m or more from the router and don't move it. Measure with the bought antenna, with yours and with none. Stand in the same place each time.</p>" + done('Yours is within about 5 dB of the bought one. With none, you lose 20 dB or more.')),
 ('Turn it', "<p>Measure with the wire upright, lying across, and pointing at the router.</p>" + done('Two or three different numbers. In a room with many echoes, the difference is smaller than in a field.')),
 ('Map your home', "<p>Measure at eight places, and write the numbers on a floor plan. Colour them in.</p>" + done('A map with your weakest corner.'))],
safety=["Don't use the board for sending without an antenna. This sketch only listens."],
more=['Cut the wire to 20 mm and to 40 mm. How much do you lose?', 'Hold your hand near it. Your body is mostly salt water.'],
challenges=['Put a sheet of foil 3 cm behind the wire. You\'ve made a directional antenna: how many dB do you gain?', 'From your numbers, how fast does the power fall with distance indoors? In free space it\'s to the power of 2.']))

BUILDS.append(dict(
id='deg-f8', title='A radar that knows when you\'re there', meta='🎓 Year 2 · Electromagnetism, unit 8',
lede='It sees you through a cardboard box, in the dark, even when you sit still. First work out how a chirp measures distance, then read a real module.',
does=['Finds two people in a simulated echo.', 'Decodes a radar module\'s reports, one byte at a time.', 'Lights an LED while someone\'s there.'],
howto_note=lesson(8) + ' Time: 90 minutes online, 45 with parts. Cost: about £5 for the module.',
partA='💻 Part A: Chirps and frames',
sim=dict(kind='steps', steps=[
 py_run('deg-f8-chirp.py', done('Two bumps, at 3 and at 7 turns. All distances say 0.00 m.')),
 ('TODO: turns into metres', "<p>The echo is late by 2d ÷ c. In that time the tone has climbed further. So the mix of the two has a tone that depends on d. How many metres is one more turn in each chirp?</p>" + answer("<p>c ÷ (2 × sweep) = 3 × 10⁸ ÷ (2 × 250 MHz) = <strong>0.6 m</strong>.</p>") + done('Echoes at 1.80 m and 4.20 m, and 0.60 m from one line to the next.')),
 ('Who moves?', "<p>Look at the last two lines.</p>" + why("How can it see half a metre a second?", "In 2 ms you move by 1 mm. That's too little for the distance, but the wave is only 12.5 mm long. So its angle turns by 57°.") + done('One stands still, and one comes closer at about 0.5 m/s.')),
 ('See the difference that bandwidth makes', "<p>In the line with <code>SWEEP</code>, change 250e6 to 500e6. How far apart may two people be now?</p>" + done('0.3 m for each line. More bandwidth shows finer detail. The strength of the transmitter has nothing to do with it.')),
 ('Compare', finished('deg-f8.py') + done('One line.')),
 xiao_wokwi('deg-f8.ino', "<p>The sketch makes up the reports of a radar module. One in ten is damaged on purpose.</p>" + done('Someone walks from 4 m to 1 m, stands still, and leaves. The LED goes out two seconds later.'), 'Read a radar module, in Wokwi'),
 ('Find the liar', "<p>Watch it for a while. Sooner or later it says something like <code>moving at 16709 cm</code>. How did that get through?</p>" + answer("<p>The frame has a head, a length and a tail, but <strong>no checksum</strong>. If a byte in the middle is damaged, nobody notices. Add a rule of your own: refuse anything beyond 600 cm.</p>") + done('Your own check in <code>feed()</code>, and no more walkers at 167 m.')),
]),
why=[('One byte at a time', 'bool feed(uint8_t b, Report &r)', "Bytes arrive when they like. The function remembers how far it got, and says “true” only for a whole report."),
 ('Low byte first', 'd[3] | d[4] << 8', 'Numbers above 255 come in two bytes. The datasheet says which comes first.'),
 ('Hold it for a moment', 'millis() - lastSeen < 2000', "Radar misses you now and then. A lamp that flickers would be worse than one that stays on a little too long.")],
predict='a radar sweeps over 150 MHz. How close can two people stand and still be seen as two? (1 m.)',
parts=[PC, XIAO, ('📡 LD2410C radar module, 24 GHz', "It sends about a milliwatt in a band that's free for such devices. Avoid the cheap RCWL-0516: it works near 3.2 GHz, which isn't a free band in the UK.", 'Sends chirps and works out the echoes.', '1', '£4'), ('💡 LED and 330 Ω resistor', 'Orange-orange-brown.', 'Shows that someone\'s there.', '1', '10p')],
partB='🛠️ Part B: The real module',
real=[ESP_SETUP,
 ('Wire it', "<p>Unplug the USB.</p>" + table(['From', 'To'], [['Module VCC', 'XIAO 5V'], ['Module GND', 'XIAO GND'], ['Module TX', 'XIAO D7'], ['Module RX', 'XIAO D6'], ['XIAO D2', '330 Ω, LED\'s long leg; short leg to GND']]) + why("Is 5 V safe for the XIAO?", "The module takes 5 V as its supply, but its signals are 3.3 V. Check the text on your module.") + done('TX goes to RX and RX to TX.')),
 ('Upload it', "<p>Set <code>SIMULATE</code> to 0 and upload.</p>" + done('“moving at …” when you wave. If it says “no reports”, swap D6 and D7.')),
 ('Measure', "<p>Lay a tape measure on the floor. Compare at 1, 2, 3 and 4 m. Then sit perfectly still for a minute.</p>" + done('Within about 50 cm. And it still sees you sitting: your chest moves by a few millimetres as you breathe.')),
 ('What can it see through?', "<p>Try cardboard, a curtain, plastic, a book, foil.</p>" + done('All except the foil. So you can hide it in a plastic case, but not in a metal one.'))],
safety=["Only for your own home and with the agreement of those who live there. A radar sees people who don't know about it."],
more=['Use it to switch off a screen when you leave the desk.', 'Compare it with a PIR sensor, which only sees movement.'],
challenges=['Count how often you breathe in a minute. The numbers for strength wobble with it.', 'Use an ESP-NOW message, so that the radar in one room lights a lamp in another.']))
