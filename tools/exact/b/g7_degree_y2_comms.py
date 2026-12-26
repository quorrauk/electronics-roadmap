# Labs for the degree syllabus, Year 2: Communications (app/js/degree-comms.js).
# The Python programs were run, the Uno sketches ran on a simulated ATmega328P (simavr) with the light path modelled
# in code, and the ESP32 sketch compiles. Not checked on real parts.
from b.common import *
from b.g7_degree import done, why, UNO, BOARD, upload_first
from b.g7_degree_maths import py_run

BUILDS = []

def lesson(n): return f'Lab for <a href="degree.html#com{n}">Communications, unit {n}</a>.'
def answer(body, title='Check your answer'): return f'<details class="sc-why"><summary>{title}</summary>{body}</details>'
def finished(name, label='Show me the finished program'): return answer('<p>Try for at least twenty minutes first.</p>' + codebox(f'🐍 {name} (finished)', src(name)), label)
PC = ('💻 A browser, or Python 3', 'Nothing to install.', 'Where the program runs.', '1', '£0')
PHONES = ('🎧 Headphones or speakers', 'Any.', 'You learn a lot by ear.', '1', '£0')
WEBSDR = '<a href="http://websdr.ewi.utwente.nl:8901/" target="_blank" rel="noopener">the receiver at the University of Twente</a>'
RADIO_SAFETY = 'In the UK you may listen to broadcasts and to radio amateurs. Listening on purpose to other people\'s private messages isn\'t allowed, and neither is passing them on.'
LIGHT = [('💡 Bright LED and 220 Ω resistor', 'White or red, clear, as narrow a beam as you can get.', 'The sender.', '1', '15p'), ('🌞 Phototransistor and 10 kΩ resistor', 'Such as a TEPT4400 or BPW85 for visible light. An LDR is too slow here.', 'The receiver.', '1', '50p')]
LIGHT_SENSOR = [['Uno 5V', 'phototransistor, collector (its datasheet shows which leg)'], ['Phototransistor, emitter', 'Uno A0, and 10 kΩ to GND']]

BUILDS.append(dict(
id='deg-w1', title='Decode AM and FM in software', meta='🎓 Year 2 · Communications, unit 1',
lede='A radio wave becomes an arrow. Read its length and you have AM. Read how it turns and you have FM. One line of Python for each.',
does=['Makes an AM and an FM signal, and adds noise.', 'Decodes both with the lines you write.', 'Measures how clean the result is.'],
howto_note=lesson(1) + ' Time: an hour. Cost: nothing.',
partA='🐍 Part A: Write two decoders',
sim=dict(kind='steps', steps=[
 ('Practise with arrows', '<p>Two samples, 0.1 ms apart: (1, 0) and (0.81, 0.59). How long are they, and by how many degrees did the arrow turn? Which frequency is that?</p>' + answer('<p>Both have a length of 1. The angle is atan(0.59 ÷ 0.81) = 36°, a tenth of a turn. In 0.1 ms that\'s <strong>1,000 Hz</strong>.</p>') + done('You did in your head what the program will do 96,000 times a second.')),
 py_run('deg-w1-radio.py', done('Six lines, all with a message of 0.00. The two decoders are still empty.')),
 ('TODO 1: AM', '<p>Return the length of each arrow.</p>' + answer('<p>Python\'s <code>abs()</code> gives the length of a complex number.</p>', 'Stuck? A hint') + done('Message 0.75 with no noise, and about 65 dB cleaner than the rest.')),
 ('TODO 2: FM', '<p>Return how far the arrow turned since the last sample, in turns a second.</p>' + answer('<p>Multiply a number by the conjugate of the one before: the angle of the result is the difference of the two angles. <code>cmath.phase()</code> reads it. Then × RATE ÷ 2π.</p>', 'Stuck? A hint') + done('Message about 1,865 with no noise. That\'s the swing in hertz (2,000, a bit less after the audio filter).')),
 ('Compare them in noise', '<p>Look at the lines for noise 0.3 and noise 1.0.</p>' + answer('<p>At 0.3, FM is 25 dB clean and AM 19. At 1.0, FM falls to 4 dB and AM still has 8. FM is better, until it suddenly isn\'t.</p>', 'What does it mean?') + done('You\'ve seen FM\'s threshold in numbers.')),
 ('Compare', finished('deg-w1.py') + done('Each decoder is one line.')),
]),
why=[('Stand on the merry-go-round', 'cmath.exp(-2j * math.pi * CARRIER * k / RATE)', 'Turning everything back by the carrier\'s angle leaves only what the message did to it.'),
 ('Throw away the double', '0.35 * (v - a)', 'Turning back also makes a copy at twice the carrier. A smoother removes it.')],
predict='which one is cleaner at noise 0.3? (FM, by about 7 dB.)',
parts=[PC, PHONES],
partB='📻 Part B: Real stations, from your browser',
real=[('Open a real receiver', f'<p>Open {WEBSDR}. It\'s a real short-wave receiver in the Netherlands that hundreds of people can tune at once. Press the button that starts the sound, if it asks.</p>' + why('It doesn\'t load', 'It\'s a plain http page, so some browsers warn you. If it\'s down, look for another one on <a href="http://websdr.org" target="_blank" rel="noopener">websdr.org</a>.') + done('You hear hiss or a station, and a waterfall runs along the bottom.')),
 ('AM', '<p>Go to somewhere between 5,900 and 6,200 kHz in the evening. Click on a strong line with patterns on both sides, and choose <strong>AM</strong>.</p>' + done('A broadcast, in some language.')),
 ('The wrong mode', '<p>Stay there and choose <strong>USB</strong>, then <strong>LSB</strong>. Move off by 100 Hz.</p>' + done('A whistle: it\'s the difference between the carrier and your receiver. In AM it isn\'t there.')),
 ('Voices with no carrier', '<p>Go to 7,100 to 7,200 kHz and choose <strong>LSB</strong>. Tune until a voice sounds human.</p>' + done('Radio amateurs. You had to tune to within about 50 Hz. Now you know what a carrier is good for.'))],
safety=[RADIO_SAFETY],
more=['An RTL-SDR stick (about £30) gives you I and Q from the air in your own room.', 'Write a program that draws the arrows as dots. Each modulation has its own pattern.'],
challenges=['Write an SSB decoder. You need only the real part, and the right oscillator.', 'Decode FM without angles, only with I, Q and their changes.']))

BUILDS.append(dict(
id='deg-w2', title='How wide is a signal?', meta='🎓 Year 2 · Communications, unit 2',
lede='Four ways to send the same thing, and four very different amounts of radio space. Work them out, then measure real stations.',
does=['Works out the band that holds 99% of the power.', 'Draws each spectrum as bars.', 'Has you measure real signals on a waterfall.'],
howto_note=lesson(2) + ' Time: an hour. Cost: nothing.',
partA='🐍 Part A: Four widths',
sim=dict(kind='steps', steps=[
 ('Predict', '<p>A voice reaches 2,900 Hz. How wide is it in AM? And in FM with a swing of 5,000 Hz, by Carson\'s rule?</p>' + answer('<p>AM: <strong>5,800 Hz</strong>. FM: 2 × (5,000 + 2,900) = <strong>15,800 Hz</strong>.</p>') + done('Two numbers.')),
 py_run('deg-w2-spectra.py', done('AM 5,808 Hz, FM 11,808 Hz, hard data 22,120 Hz, soft data 2,928 Hz.')),
 ('Why is FM narrower than the rule?', '<p>The rule says 15.8 kHz, but 99% fit into 11.8.</p>' + answer('<p>The rule assumes that the voice swings the carrier to its limit all the time. This one has two tones that rarely peak together. The rule is meant to be on the safe side.</p>') + done('A reason.')),
 ('Hard against soft', '<p>Look at the bars at 8,000 and 24,000 Hz for both data signals.</p>' + done('The hard one still has power there, 8 kHz away from its own carrier. Somebody else may live there.')),
 ('Double the speed', '<p>Change both <code>// 32</code> and <code>% 32</code> (and the ÷ 32) to 16. Predict the new widths.</p>' + done('The soft one is nearly twice as wide, about 5.6 kHz.')),
]),
why=[('Glide, don\'t jump', '(0.5 - 0.5 * math.cos(math.pi * p))', 'Half a cosine from one bit to the next. In the middle of each bit, nothing changes for the receiver.'),
 ('99% of the power', '0.005 * total', 'Half a per cent is cut off on each side. It\'s the usual definition of “occupied bandwidth”.')],
predict='how wide is the soft data? (About 2.9 kHz for 2,048 bits a second.)',
parts=[PC, PHONES],
partB='📻 Part B: Measure real signals',
real=[('Find an AM station', f'<p>Open {WEBSDR} and zoom into the waterfall around a strong broadcast station between 5,900 and 6,200 kHz.</p>' + done('A bright line in the middle, and two sides that mirror each other.')),
 ('Measure its width', '<p>Read the frequency at the left and the right edge of the pattern while music plays.</p>' + done('Usually 8 to 10 kHz. So the highest tone is 4 to 5 kHz.')),
 ('Measure three more', '<p>Find these, and write down their widths:</p>' + table(['What', 'Where to look', 'You should get about'], [['A voice in SSB', '7,100–7,200 kHz', '2.5–3 kHz'], ['Morse', '7,000–7,040 kHz', '100–200 Hz'], ['FT8 (weak digital signals)', '7,074 kHz, USB', '50 Hz each, dozens side by side']]) + done('Four widths from the air.')),
 ('Work out who\'s most careful', '<p>How many SSB voices fit in the space of one AM station? How many FT8 signals?</p>' + done('Three, and nearly two hundred. But an FT8 message has only 77 bits and takes 13 seconds.'))],
safety=[RADIO_SAFETY],
more=['Look at the same band at noon and at night. It changes completely.', 'Find a signal that you can\'t name, and compare it with the pictures on the Signal Identification Wiki.'],
challenges=['Write a proper raised-cosine filter, and get the soft data down to 1.2 × the bit rate.', 'How wide is one letter of your light modem? Work it out, then measure it with your spectrum display.']))

BUILDS.append(dict(
id='deg-w3', title='Where does a link start to fail?', meta='🎓 Year 2 · Communications, unit 3',
lede='An LED blinks a thousand bits at a sensor, and the Uno counts its own mistakes. Move it away: nothing happens for a long time, and then everything goes wrong at once.',
does=['Compares counted errors with the formula.', 'Works out how far 10 mW reaches at 2.4 GHz.', 'Finds the edge of a light link in your room.'],
howto_note=lesson(3) + ' Time: 30 minutes in Python, 45 with parts. Cost: under £1 if you have an Uno.',
partA='🐍 Part A: The cliff',
sim=dict(kind='steps', steps=[
 ('Guess', '<p>At 4 dB, 1 bit in 80 is wrong. How many are wrong at 8 dB? 1 in 160? 1 in 1,000? 1 in 5,000?</p>' + done('A guess on paper. Most people are far off.')),
 py_run('deg-w3-noise.py', done('Counted and theory agree. At 8 dB it\'s 0.00019: 1 in 5,000.')),
 ('Read the distances', '<p>Look at the second table. Between which two distances does the link die?</p>' + done('Between 3 and 10 km, in free space. At 3 km it\'s perfect, and at 10 km 4% of the bits are wrong, which kills nearly every packet.')),
 ('What helps?', '<p>Change one thing at a time and see where the edge moves: ten times the power, a tenth of the bandwidth, a receiver with 1 dB instead of 6.</p>' + done('10 dB, 10 dB and 5 dB. The edge moves by 3.2, 3.2 and 1.8 times the distance.')),
]),
why=[('How often is the noise larger than the signal?', 'math.erfc(math.sqrt(10 ** (db / 10)))', 'The area under the tail of the bell curve. It shrinks extremely fast.'),
 ('A list that looks random', 'bool out = (code ^ code >> 1) & 1;', 'A shift register with feedback. It gives 32,767 bits before it repeats, and always the same ones.')],
predict='how many of 1,000 bits go wrong if the gap is 6 times the noise? (About 1.)',
parts=[PC, UNO, BOARD] + LIGHT,
partB='🛠️ Part B: Walk away from the light',
real=[('Wire it', '<p>Unplug the USB.</p>' + table(['From', 'To'], [['Uno pin 8', '220 Ω, to the LED\'s long leg'], ['LED short leg', 'GND']] + LIGHT_SENSOR) + '<p>Put the LED on two long wires, so that you can move it.</p>' + done('The LED points at the sensor from 2 cm away.')),
 upload_first('deg-w3.ino', 115200, 'About every 1.5 s: the gap, the noise, their ratio, and “wrong: 0 of 1000”.'),
 ('Move away', '<p>Measure at 2, 5, 10, 15, 20, 30 and 40 cm. Write down the ratio and the errors.</p>' + done('0, 0, 0 … and then, within a few centimetres, from “starting to fail” to FAILS.')),
 ('Compare with the theory', '<p>An error needs noise larger than half the gap.</p>' + table(['Gap ÷ noise', 'Errors in 1,000'], [['8', '0.03'], ['6', '1.3'], ['5', '6'], ['4', '23'], ['3', '67'], ['2', '159']]) + why('Mine has more errors than that', 'The noise isn\'t only hiss. Lamps flicker 100 times a second, and that\'s not random. Try it with the lamp off.') + done('Your numbers follow the table roughly.')),
 ('Get further', '<p>Choose one: a black tube over the sensor, a lens in front of the LED, or the average of four readings.</p>' + done('You know by how much each one moved the edge.'))],
safety=['Don\'t look straight into a bright LED or a laser pointer. Don\'t use a laser for this.'],
more=['Do the same with two ESP32s and Wi-Fi in <a href="build-deg-p4.html">the range test</a>.', 'Plot errors against the ratio on log paper.'],
challenges=['Send each bit three times and let the majority decide. How far does the edge move, and what does it cost?', 'Make the threshold follow slow changes in daylight.']))

BUILDS.append(dict(
id='deg-w4', title='A modem that sends text over light', meta='🎓 Year 2 · Communications, unit 4',
lede='“Hello from the light!”, 500 bits a second, over a beam. With a preamble, a sync byte, a length and a check: a whole link in 90 lines.',
does=['Sends text in Manchester code in the background.', 'Finds the start, the clock and the level by itself.', 'Says if a message arrived damaged.'],
howto_note=lesson(4) + ' Time: 30 minutes on paper, an hour with parts. Cost: under £1 if you have an Uno.',
partA='📐 Part A: Read the signal',
sim=dict(kind='steps', steps=[
 ('Draw a byte', '<p>1 is on-off, 0 is off-on. Draw the light for the sync byte AB (1010 1011).</p>' + answer('<p>on off | off on | on off | off on | on off | off on | on off | <strong>on off</strong>. Only between the last two bits is there an extra change.</p>') + done('16 half bits.')),
 ('Why AA first?', '<p>Draw 11 11 as well. Where are the changes? If a receiver starts to listen in the middle, how could it be fooled?</p>' + answer('<p>1111 changes in the middle <strong>and</strong> between the bits. A receiver that starts half a bit off sees 0000 and never notices. With 1010 there\'s only one change per bit, so it can\'t get out of step.</p>') + done('You know why most preambles are 1010….')),
 ('Work out the time', '<p>4 bytes preamble, sync, length, 21 letters, check. 2 ms a bit. How long?</p>' + answer('<p>28 × 8 × 2 ms = <strong>0.448 s</strong>.</p>') + done('A number to check with a stopwatch.')),
]),
why=[('Twice for each bit', 'halves % 2 ? !bit : bit', 'First half: the bit itself. Second half: the opposite. So there\'s always a change in the middle.'),
 ('Lock on again at each bit', 'edge = micros();', 'The receiver\'s clock starts again at every change in the middle. So an error can\'t add up.'),
 ('Skip the other change', 'HALF_US * 3 / 2', 'Three quarters of a bit after the middle, any change between two bits is over, and the next middle hasn\'t come yet.')],
predict='how many bits a second does it send? (500, so about 62 letters.)',
parts=[UNO, BOARD] + LIGHT,
partB='🛠️ Part B: Send it',
real=[('Wire it', '<p>Unplug the USB.</p>' + table(['From', 'To'], [['Uno pin 9', '220 Ω, to the LED\'s long leg'], ['LED short leg', 'GND']] + LIGHT_SENSOR) + done('LED and sensor face each other, 2 cm apart.')),
 upload_first('deg-w4.ino', 115200, 'Got "Hello from the light!"  check OK, about every one and a half seconds.'),
 ('Break the beam', '<p>Hold a finger in it, first all the time, then only for a moment during a message.</p>' + done('“No light seen”, and then DAMAGED or “No start found”. It never shows a wrong text without saying so (or only once in 256 times).')),
 ('Go faster', '<p>Halve <code>HALF_US</code> and the 4 in <code>++every &lt; 4</code>. How far can you go?</p>' + why('Where\'s the limit?', 'analogRead takes 0.11 ms. The receiver needs several looks for each half bit.') + done('Your fastest speed, and the reason for it.')),
 ('Across the room', '<p>With a second Uno: one only sends (take out <code>receive()</code>), the other only receives. Put a magnifying glass in front of the LED.</p>' + done('Text over a metre or more, with no wire and no radio.'))],
safety=['Don\'t look straight into a bright LED. Use no laser.'],
more=['Send your sensor\'s readings to another room through a window.', 'Hide a message in the flicker of a prop\'s lamp.'],
challenges=['Replace the sum by a CRC-8. Find a kind of damage that the sum misses.', 'Two-way: the receiver answers OK, and the sender repeats if no answer comes.']))

BUILDS.append(dict(
id='deg-w5', title='Pack a sensor log', meta='🎓 Year 2 · Communications, unit 5',
lede='2,000 temperatures, nine times smaller, and not one digit lost. You write the eight lines that do it.',
does=['Measures how much information is really in a log.', 'Builds Huffman\'s code for it.', 'Unpacks it again and checks every reading.'],
howto_note=lesson(5) + ' Time: an hour and a half. Cost: nothing.',
partA='🐍 Part A: Write it',
sim=dict(kind='steps', steps=[
 ('By hand first', '<p>A 50%, B 25%, C 15%, D 10%. Join the two rarest groups until one is left. Which code does each letter get?</p>' + answer('<p>For example A = 0, B = 10, C = 110, D = 111. The ones and zeros may be swapped, but the lengths must be 1, 2, 3 and 3.</p>') + done('A tree with four leaves.')),
 py_run('deg-w5-huffman.py', done('4.00 bits a reading, 4 times smaller. It works already, with a fixed code. The entropy says 1.69 would be possible.')),
 ('Look at the numbers', '<p>Compare the entropy of the raw log with that of the changes.</p>' + done('4.97 against 1.69 bits. One subtraction saved more than any code could.')),
 ('Write make_code()', '<p>Take the two rarest groups from the heap. Put a 0 in front of all the codes in one, and a 1 in front of the other. Put the joined group back.</p>' + answer('<p>Start with <code>code = {s: "" for s in set(symbols)}</code> and loop while the heap has more than one entry. <code>heapq.heappop(heap)</code> gives you <code>(count, i, group)</code>.</p>', 'Stuck? A hint') + done('0 gets one bit, and −2 and 2 get four. 1.74 bits a reading, 9.2 times smaller, and every reading is back.')),
 ('Spoil one bit', '<p>Before unpacking, flip a bit in the middle of <code>bits</code>.</p>' + done('From there on, the readings are wrong. Packing takes away what you\'d need to repair errors. The next unit puts some of it back, on purpose.')),
 ('Compare', finished('deg-w5.py') + done('Same lengths as yours.')),
]),
why=[('Store the surprise', 'b - a for a, b in zip(log, log[1:])', 'The next reading is nearly the same as the last. So only the difference is news.'),
 ('The limit', 'c / n * math.log2(c / n)', 'Shannon\'s entropy: the average of log₂(1 ÷ p). No lossless code for single symbols can beat it.')],
predict='how many bits a reading does the finished code need? (1.74, with a limit of 1.69.)',
parts=[PC],
partB='🧪 Part B: Your own data',
real=[('Use a real log', '<p>Take the light readings from <a href="build-deg-s5.html">the signals lab</a> or anything else that you\'ve logged, and paste them in as a list.</p>' + done('A packing factor for real data. It\'s often worse, because real sensors are noisy.')),
 ('Round it', '<p>Divide the readings by 4 and round, then pack again.</p>' + done('Much smaller. You paid with precision that was only noise.')),
 ('Compare with a zip', '<p>Save the log as text and zip it.</p>' + done('Your simple program probably beats it, because it knows what the data is.'))],
safety=['Keep the original until you\'ve unpacked and compared.'],
more=['Pack the text of a book. Which letters get the shortest codes?', 'How much does it save on a LoRa link, where each byte costs airtime?'],
challenges=['Send the code table along with the data. From how many readings on is it worth it?', 'Get below the entropy of single changes by packing pairs. Why isn\'t that a contradiction?']))

BUILDS.append(dict(
id='deg-p4', title='Repair errors, then find your range', meta='🎓 Year 2 · Communications, unit 6',
lede='Three extra bits let a message heal itself. Then add up a link budget and walk through your home with two boards to see if it holds.',
does=['Repairs any single wrong bit in seven.', 'Shows how much a code helps at five error rates.', 'Measures signal strength and lost packets between two ESP32s.'],
howto_note=lesson(6) + ' Time: 45 minutes in Python, an hour with two boards. Cost: about £14 for two boards.',
partA='🐍 Part A: Code and budget',
sim=dict(kind='steps', steps=[
 ('Repair one by hand', '<p>0 1 1 0 0 0 1 arrives. Work out the three checks, find the wrong bit and read the four data bits.</p>' + answer('<p>The places with a 1 are 2, 3 and 7. 2 ⊕ 3 ⊕ 7 = <strong>6</strong>. Flip bit 6: 0 1 1 0 0 1 1. The data bits (places 3, 5, 6, 7) are <strong>1 0 1 1</strong>.</p>') + done('The number of the wrong bit fell out of an XOR.')),
 py_run('deg-p4-hamming.py', done('With 1% of the bits wrong: 39 bad blocks in 1,000 without the code, and 2 with it. With 30% wrong it hardly helps.')),
 ('The link budget', '<p>An ESP32 at 20 dBm, two small antennas with 2 dB each, 2.4 GHz, sensitivity −97 dBm (at the slowest speed). Work out the free-space loss for 100 m, and the margin.</p>' + answer('<p>Loss: 40 + 187.6 − 147.6 = <strong>80 dB</strong>. Arrives: 20 + 4 − 80 = <strong>−56 dBm</strong>. Margin: <strong>41 dB</strong>.</p>') + done('A margin in dB.')),
 ('Now with walls', '<p>Take away 10 dB for each wall and 5 dB for your body. How many walls can you afford at 20 m?</p>' + answer('<p>At 20 m the loss is 66 dB, so −42 dBm arrive: 55 dB of margin. Without 5 for your body that\'s 50 dB: about <strong>five walls</strong>, with nothing to spare. Plan with three.</p>') + done('A prediction for your home.')),
]),
why=[('The place comes out by itself', 'if c[place - 1]: where ^= place', 'Each valid word is built so that the places of its ones XOR to 0. One flipped bit leaves exactly its own place.'),
 ('Nobody asks again', 'esp_now_send(ALL, (uint8_t *)&p, sizeof p);', 'A packet to everybody isn\'t confirmed or repeated. So you see the real losses.'),
 ('Which ones are missing?', 'last - first + 1', 'The packets are numbered. The receiver knows how many there should have been.')],
predict='with 1% wrong bits, how many blocks in 1,000 are bad with Hamming? (About 2.)',
parts=[PC, ('📡 Two XIAO ESP32-S3 boards with their antennas', 'Plug the little antenna onto its connector, or the range is a few metres.', 'Sender and receiver.', '2', '£14'), ('🔋 USB power bank', 'Any.', 'Lets the sender stay behind, or you walk with it.', '1', '£8')],
partB='📡 Part B: Walk through your home',
real=[('Set up the Arduino IDE', '<p>In Arduino IDE: <strong>File → Preferences</strong>, add <code>https://espressif.github.io/arduino-esp32/package_esp32_index.json</code> to the board manager URLs. In <strong>Tools → Board → Boards Manager</strong>, install <strong>esp32 by Espressif Systems</strong>. Choose the board <strong>XIAO_ESP32S3</strong>.</p>' + done('The board and its port are chosen.')),
 ('Load both boards', codebox('⌨️ deg-p4.ino (the full program)', src('deg-p4.ino')) + '<p>Load it as it is onto the first board. Change <code>#define SENDER 1</code> to <code>0</code>, and load it onto the second one.</p>' + done('With the second board at the computer, the Serial Monitor (115200) shows about −30 dBm and 0.0 % lost, every two seconds.')),
 ('Take the sender for a walk', '<p>Put it on the power bank. Stop for ten seconds each: same room, one wall, two walls, another floor, garden. Write down dBm and losses.</p>' + done('A table with at least five places.')),
 ('Compare with your budget', '<p>For each place: what did you predict, and what did you get?</p>' + done('Often within 10 dB. Near the edge, the losses climb from 1% to 100% within one room.')),
 ('Find the enemies', '<p>Take off one antenna. Hold a hand round the board. Put a bottle of water in the way. Run the microwave.</p>' + why('Why not leave the antenna off for good?', 'At the sender, the power that can\'t leave goes back into the chip. A short test at this low power is fine, but don\'t make it a habit.') + done('Four numbers in dB that you\'ll remember when you build a wearable.'))],
safety=['Keep a microwave oven\'s door closed, and don\'t put anything electronic in it.'],
more=['Draw a map of your home with the dBm in each room.', 'Turn on ESP-NOW\'s long-range mode (WIFI_PROTOCOL_LR) and walk again.'],
challenges=['Send each packet in Hamming code, and damage bits on purpose before you send. Does it heal?', 'Work out from your numbers how fast the power falls with distance in your home. In free space it\'s to the power 2.']))
