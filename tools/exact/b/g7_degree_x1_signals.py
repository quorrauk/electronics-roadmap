# Labs for the degree extras, group 1: speech, digital filters, analogue signal processing, full-custom chips (app/js/degree-extra-signals.js).
# The Python programs were run, the Uno sketch ran in simavr, the circuits ran in ngspice. Not checked in Wokwi, LTspice or on real parts.
from b.y3_kit import *
from b.g7_degree_y4_sensors import uno_wokwi

def extra_maker(builds, module, name):
    """Like maker, but for the extras, which don't belong to a year."""
    B = maker(builds, module, name)
    def E(id, title, unit, *rest):
        B(id, title, unit, *rest); builds[-1]['meta'] = f'🎓 Extras · {name}, unit {unit}'
    return E

BUILDS = []
def extra(module, name): return extra_maker(BUILDS, module, name)
SPE = extra('spe', 'Speech Processing'); DDF = extra('ddf', 'DSP and Digital Filters'); ASP = extra('asp', 'Analogue Signal Processing'); FCI = extra('fci', 'Full-Custom IC Design')

SPE('deg-spe1', 'A voice from nothing', 1,
 'A buzz of single clicks goes through three echoes, and out comes a vowel. Then your program tells how high somebody speaks.',
 ['Makes four vowels from a few numbers each.', 'Draws their echoes.', 'Finds the pitch of a voice, and knows a hiss when it hears one.'],
 'an hour and a half. Cost: nothing.',
 '🐍 Part A: Clicks, echoes, vowels', [
 ('Predict', P('Say “ah” and “ee” on one note. Which of the two has more sound at 2,300 Hz?') + done('A guess.')),
 py_run('deg-spe1-voice.py', done('Four pictures that all look the same, and a pitch of 0 for everybody.')),
 ('TODO 1: an echo', P('Two numbers feed the last two outputs back: a and b. The formula is in the note.') + answer(P('<code>a, b = 2 * r * math.cos(2 * math.pi * f / RATE), -r * r</code>')) + done('Each vowel has its own peaks. “ee” has a gap in the middle and strong sound above 2,000 Hz.')),
 ('Check a peak', P('Each character is 200 Hz wide, and the first begins at 120 Hz. Where should the first peak of “ah” be?') + answer(P('730 Hz lies in the fourth one, from 720 to 920. There\'s the <code>@</code>.')) + done('Your own count.')),
 ('TODO 2: does it fit to itself?', P('Multiply the sound by itself, moved by <code>lag</code>, and add up.') + done('98 Hz for the low voice, <strong>258 Hz</strong> for the child. Even the hiss gets a number.')),
 ('Why not 260?', answer(P('8000 ÷ 260 = 30.8 samples. It can only try 30 or 31, and 8000 ÷ 31 = 258.')) + done('One reason, and one idea for a cure.')),
 ('TODO 3: voice or hiss?', done('The hiss gets a 0.')),
 ('Listen', P('On a computer, open <code>voice.wav</code>. An online compiler may let you download it.') + done('A robot that asks “ah-ee?”.')),
 ('Compare', finished('deg-spe1.py') + done('Three places.')),
 ],
 [('One echo', 'y = v + a * y1 + b * y2', 'A pole pair, as in your IIR filters. It rings at f, and the width says how long.'),
  ('The buzz', 'phase += pitch(i / RATE) / RATE', 'The pitch may change at any moment, and the phase never jumps. That\'s how the voice can rise at the end of a question.')],
 'at 8,000 samples a second a voice fits to itself at a shift of 64. How high is it? (125 Hz.)',
 [PC, ('📱 A phone with a spectrum app', 'Any free spectrum analyzer.', 'Shows your own echoes.', '1', '£0')],
 '🎤 Part B: Your own mouth',
 [('Look at “ah”', P('Open the app, hold an “ah” on one low note, and freeze the picture.') + done('A comb of thin lines, equally far apart.')),
  ('Read the pitch', P('Measure the distance between two of the lines.') + done('That\'s your pitch in Hz: often 85 to 250.')),
  ('Find two hills', P('The comb is higher in some places. Write down where, for “ah”, “ee” and “oo”.') + why('I can\'t see hills', 'Speak lower, or whisper: a whisper has no comb, only the hills.') + done('Six numbers.')),
  ('Speak like yourself', P('Put them into VOWELS.') + done('A robot with your mouth.')),
 ],
 ['Turn the volume down before you play a sound that you\'ve computed: a mistake can be loud.'],
 ['A skull that speaks: let the jaw follow the first formant. The larger it is, the wider the mouth.', 'Voice changers move the echoes and the pitch separately.'],
 ['Make “w” + “ah”: let the echoes slide from “oo” to “ah” in 0.1 s.', 'Add a hiss through one wide echo at 3,500 Hz. Can you say “sea”?'])

SPE('deg-spe2', 'Which word was that?', 2,
 'Five words, each heard just once. Then they come faster, higher and in a noisy hall. Will it still know them?',
 ['Turns a sound into a small picture, as an ear would.', 'Lets time stretch while it compares.', 'Admits when it doesn\'t know a word.'],
 'an hour. Cost: nothing.',
 '🐍 A small ear', [
 ('Predict', P('You say “hello” twice, once quickly, once slowly. You compare slice 1 with slice 1, 2 with 2, and so on. Where does it go wrong?') + answer(P('Everywhere after the first sound: the slow one is still at “he” when the quick one is at “lo”.')) + done('An answer.')),
 py_run('deg-spe2-words.py', done('The “stretched” column is bad: only about 1 in 5. And each unknown sound is taken for a word. It takes some seconds.')),
 ('TODO 1: like an ear', P('Turn Hz into mel.') + done('It hardly changes the numbers here. In real speech it helps, since the important hills lie close together at the bottom.')),
 ('TODO 2: stretch', P('Three ways lead into each cell. Take the cheapest.') + answer(P('<code>min(D[i-1][j], D[i][j-1], D[i-1][j-1])</code>, plus how far the two slices are apart.'), 'Stuck? A hint') + done('<strong>50 of 50</strong> in quiet, <strong>49</strong> in the hall. Rigid: 44 and 41.')),
 ('Other people', P('Look at the third row: heads 12% smaller and 15% larger.') + done('Stretched 50, rigid 34.')),
 ('TODO 3: “I don\'t know”', P('What should it do with a sound that isn\'t a word?') + done('<strong>0 of 15</strong> unknown sounds slip through, and all known words still pass.')),
 ('Turn the limit', P('Set LIMIT to 1.5 and then to 4.5.') + answer(P('At 1.5 it often refuses real words. At 4.5 it lets strangers in. For a door that opens on stage, which mistake is worse?')) + done('You\'ve seen both mistakes.')),
 ('Make it hard', P('Add a sixth word, “aoe”. Which one does it get mixed up with?') + done('Two words that are too much alike. Choose command words that sound <strong>different</strong>.')),
 ('Compare', finished('deg-spe2.py') + done('Three places.')),
 ],
 [('Without the volume', 'out.append([v - m for v in row])', 'Taking away the mean of the logarithms divides by the loudness. Whispered or shouted, it\'s the same picture.'),
  ('Fair for long words', '/ (len(A) + len(B))', 'A long word has more cells to add up. Without this, short words would always win.')],
 'left 3, below 4, both 2, and the slices are 1.5 apart. What goes into the cell? (3.5.)',
 [PC], '', [], ['Nothing here can hurt you. If you record others, ask them first.'],
 ['The words here are made of pure vowels. Real speech has hisses, stops and echoes from the room, so expect less.', 'For real words on a XIAO, look at the small keyword networks of Edge Impulse or TensorFlow Lite Micro.'],
 ['Keep three examples of each word instead of one. What changes in the hall?', 'Only fill cells near the diagonal. How much time does that save, and when does it hurt?'])

DDF('deg-ddf1', 'A filter that teaches itself', 2,
 'A heartbeat drowns in hum. A notch works, until the hum moves. So write a filter that listens and learns, in two lines.',
 ['Compares a fixed notch with a learning filter.', 'Finds the largest step before it runs away.', 'Removes the hum of your room, live, on an Uno.'],
 'an hour, then half an hour with the Uno. Cost: nothing.',
 '🐍 Part A: Learn to subtract', [
 ('Predict', P('The filter knows nothing at the start. It changes itself only by what\'s left over. What does it do when nothing is left?') + answer(P('Nothing. It has learned all there is.')) + done('One sentence.')),
 py_run('deg-ddf1-hum.py', done('The learning rows are no better than “nothing done”: 49% of a beat is wrong.')),
 ('TODO 1 and 2: guess, then learn', P('The guess is a sum of weight × input. Then each weight moves by step × left over × its input.') + done('With a step of 0.01: <strong>3.2%</strong> left. The notch: 3.1%. So far, no winner.')),
 ('Another hum', P('Now it comes from a motor at 53 Hz.') + done('The notch leaves <strong>19.6%</strong>, the learning one <strong>3.1%</strong>.')),
 ('Someone moves the cable', P('Look at the column “3-3.5 s”.') + done('22.6% wrong for a moment, then 3.4% again. It has learned the new path by itself.')),
 ('Slow or quick?', P('Compare the steps 0.001, 0.01 and 0.05, at the beginning and later.') + answer(P('Small: slow, still at 8% after 4 s. Large: quick, but it trembles and stays at 4 to 5%.')) + done('You could choose one for headphones, and say why.')),
 ('TODO 3: the limit', P('2 ÷ (taps × mean power).') + done('<strong>0.45</strong>. At 0.13 it holds, at 0.67 it runs away.')),
 ('Compare', finished('deg-ddf1.py') + done('Three places.')),
 ],
 [('What\'s left over', 'left = dirty[i] - guess', 'This is the clean signal and the teacher at once.'),
  ('Learn', 'w[k] += step * left * x[k]', 'If the two rise together, this weight was too small.')],
 'the input gets twice as loud, so four times the power. What happens to the limit? (It falls to a quarter.)',
 [UNO, ('🧵 A loose wire, 20 cm', 'Any jumper wire.', 'An aerial for the hum of your room.', '1', '1p')],
 '🔧 Part B: The hum of your room',
 [uno_wokwi('deg-ddf1-start.ino', done('Open the Serial Plotter, or read the lines with a #: “quieter by dB: 0.0”.')),
  ('TODO 1 and 2', P('The Uno has no second wire. But it knows the frequency, so it makes a sine and a cosine of 50 Hz itself, and learns how much of each is in the hum.') + done('Within a second, only the beats are left.')),
  ('TODO 3: how many dB?', answer(codebox('⌨️ deg-ddf1.ino (finished)', src('deg-ddf1.ino')), 'Show me the finished sketch') + done('A hum of about 119, and it\'s about <strong>16 dB</strong> quieter. What\'s left is mostly the beat itself.')),
  ('Listen to your room', P('Set <code>PRETEND</code> to false and upload it to a real Uno. Put one end of the wire into A0. The other end hangs free, <strong>away from any plug or mains cable</strong>.') + why('It\'s flat at the top and bottom', 'The hum is too strong. Use a shorter wire.') + done('A wave in the plotter, 50 times a second. It comes from the cables in your walls, through the air.')),
  ('Quieter', P('Touch the plastic of the wire, then let go.') + done('The hum grows and shrinks, and the filter follows within a second.')),
 ],
 ['The wire only hangs in the air. Never put it near a socket, into one, or round a mains cable.', 'No electrodes on your body: this is not a heart monitor.'],
 ['Pulse bands do this with an accelerometer as the second “ear”.', 'Headphones do it 50,000 times a second, with a microphone in each cup.'],
 ['Divide the step by the present power (normalised LMS). Is it still upset when the hum doubles?', 'Remove 150 Hz as well, with two more weights.'])

ASP('deg-asp1', 'Three filters in one', 2,
 'One circuit with three op-amps gives high, band and low at the same time. Two knobs, and neither disturbs the other. Then a slow op-amp spoils it all.',
 ['Simulates the filter that sits in every old synthesizer.', 'Shows how a slow op-amp makes it nearly whistle.', 'Compares the three famous filter shapes.'],
 'an hour and a half. Cost: nothing.',
 '💻 Two knobs and three shapes', [
 ('Predict', P('R = 10 kΩ, C = 1.5 nF. Where\'s the corner?') + answer(P('1 ÷ (2π × 10⁴ × 1.5 × 10⁻⁹) = <strong>10.6 kHz</strong>.')) + done('A frequency.')),
 ('Run it', lt_run('deg-asp1-three.cir', 'three.cir', ADD_TRACE + P('Choose <strong>V(hp)</strong>, <strong>V(bp)</strong> and <strong>V(lp)</strong>.') + CURSOR + done('Three curves with a peak at about <strong>10.6 kHz</strong>. The band-pass reaches <strong>14.0 dB</strong>, which is a factor of 5: your Q.'))),
 ('Turn the first knob', P('Change <code>R=10k</code> to <code>5k</code>.') + done('The peak moves to about <strong>21.1 kHz</strong> and stays at 14.0 dB.')),
 ('Turn the second', P('Back to 10k. Change <code>Q=5</code> to <code>20</code>.') + done('26.0 dB, at the same frequency.')),
 ('A slow op-amp', P('Back to Q = 5. Now set <code>GBW=1000Meg</code> to <code>1Meg</code>, like an LM358.') + done('<strong>16.6 dB</strong> instead of 14.0. Nobody has touched the Q.')),
 ('Nearly whistling', P('Predict it, then set Q to 20 as well.') + answer(P('<strong>44.7 dB</strong> instead of 26. A little more, and it\'s an oscillator. With 10 MHz and Q = 5 you\'d have 14.2 dB: fine.')) + done('You\'d look up the GBW before you order.')),
 ('Three shapes', lt_run('deg-asp1-shapes.cir', 'shapes.cir', ADD_TRACE + P('Choose <strong>V(b)</strong>, <strong>V(c)</strong> and <strong>V(d)</strong>.') + CURSOR + done(table(['', 'at 1 kHz', 'at 2 kHz'], [['b, Butterworth', '−3.0 dB', '−24.1 dB'], ['c, Chebyshev', '0.0 dB', '−32.9 dB'], ['d, Bessel', '−3.0 dB', '−13.4 dB']])))),
 ('What do they do to a step?', P('Replace the line that begins with <code>.ac</code> by <code>.tran 2u 5m</code>, and look at the same three.') + done('Butterworth shoots over by 11%, Chebyshev by <strong>22%</strong>, and rings for long. Bessel by less than 1%.')),
 ('Choose', P('Which one for: a heartbeat, a radio channel, “don\'t know”?') + answer(P('Bessel, Chebyshev, Butterworth.')) + done('Three choices, with reasons.')),
 ],
 [('The knob for Q', 'R4 bp q {10k*(3*Q-1)}', 'It feeds the band-pass back, which works like friction. The less comes back, the longer it swings.'),
  ('An op-amp with a speed limit', 'C1 x 0 {1/(6.2832*GBW)}', 'One capacitor turns the endless gain into one that falls with the frequency. That\'s all that “GBW” means.')],
 'C is doubled. Where does the peak go? (To half the frequency.)',
 [SPICE], '', [], ['Simulation only. Nothing here can hurt you.'],
 ['Put a voltage in place of the knob, with an OTA such as the LM13700, and you have the filter of a synthesizer.', 'Active filter chips such as the MAX7400 do the same with switched capacitors.'],
 ['Add HP and LP with two equal resistors. What have you made?', 'What Q can you reach with 1 MHz at 1 kHz instead of 10.6?'])

FCI('deg-fci1', 'How large should each gate be?', 2,
 'A tiny gate must drive something a hundred times as heavy. Four gates between, and you choose their sizes: first by a rule on an envelope, then by luck.',
 ['Works out the delay of a path.', 'Finds the best sizes in three lines.', 'Tells how many stages a pad needs.'],
 'an hour. Cost: nothing.',
 '🐍 The fastest path', [
 ('Predict', P('Four gates in a row, then a load of 200. Which should be the largest?') + answer(P('The last one: it carries the load. The others grow towards it.')) + done('One of the four.')),
 py_run('deg-fci1-effort.py', done('6.0 units for everything: the load doesn\'t count yet.')),
 ('TODO 1: one stage', P('Effort × load ÷ own size, plus its own load.') + done('“All equally small” takes <strong>111</strong> units. “Lucky tries” finds about 24.4.')),
 ('On an envelope', P('Efforts: NAND2 4/3, NOR2 5/3, inverter 1. One twin beside stage 3. From 2 to 200. What\'s F, and its fourth root?') + answer(P('2.22 × 2 × 100 = 444. Its fourth root: <strong>4.59</strong>.')) + done('A number before you look at the code.')),
 ('TODO 2: share it out', done('Sizes <strong>2.0, 6.9, 15.8, 43.6</strong>, and <strong>24.4</strong> units. As good as 20,000 tries.')),
 ('What if they\'re wrong?', P('Make the third gate 50% larger by hand, and print the delay.') + answer(P('About 25.1: only 3% worse. Near the best, a mistake costs little. So round to what fits your drawing.')) + done('You don\'t fear rounding any more.')),
 ('TODO 3: how many stages?', P('Look at the table first. Where\'s the smallest?') + done('<strong>7</strong> stages, each 3.4 times as large. But 6 or 8 are nearly as good, and 5 save area.')),
 ('Compare', finished('deg-fci1.py') + done('Three places.')),
 ],
 [('The rule', 'f = (G * B * H) ** (1 / len(path))', 'A product is shared most cheaply if all parts are equal. That\'s an old piece of maths, and it saves hours of simulation.'),
  ('Walk back', 'sizes[i] = GATES[path[i]][0] * after * side[i] / f', 'Only the load is known. So start there.')],
 'F = 256. How many stages, and which effort for each? (4 stages of 4.)',
 [PC], '', [], ['Nothing here can hurt you.'],
 ['The wires on a modern chip are as slow as its gates. Then long ones get helpers on the way.', 'Your program from the SoC module chose gates from a list. This is how that list was made.'],
 ['Replace the NOR2 by a NAND2 with inverters. Is it faster?', 'Add energy: the sum of all sizes. Which path has 10% more delay but the least of it?'])

FCI('deg-fci2', 'Six transistors, one bit', 3,
 'Every chip has millions of them. Read one bit without spoiling it, then write one that fights back.',
 ['Simulates a memory cell while it\'s read.', 'Shows how close it gets to forgetting.', 'Finds the size at which writing fails.'],
 'an hour. Cost: nothing.',
 '💻 Read, then write', [
 ('Know the six', P('Find them in the netlist below: MD1, MU1, MD2 and MU2 are two inverters in a ring. MP1 and MP2 are the doors to the bit lines.') + done('You can point to each.')),
 ('Read', lt_run('deg-fci2-read.cir', 'read.cir', ADD_TRACE + P('Choose <strong>V(q)</strong>, <strong>V(qb)</strong>, <strong>V(bl)</strong> and <strong>V(wl)</strong>.') + CURSOR + done('The bit line falls. And q, which should be 0, jumps up to <strong>0.25 V</strong> when the door opens.'))),
 ('Why does it jump?', answer(P('The door and the lower NMOS make a divider: the full bit line pushes in, the lower one pulls down.')) + done('One sentence.')),
 ('A weaker keeper', P('Change <code>WD=2u</code> to <code>1u</code>, then to <code>0.5u</code>.') + done('0.38 V, then <strong>0.52 V</strong>. It still holds, but a little noise is now enough.')),
 ('Too weak', P('Set <code>WD=0.3u</code> and <code>WP=2u</code>. Look at q and qb while the door is open.') + done('Both sit at about <strong>1 V</strong>. The bit has nearly forgotten what it was. When the door shuts, a small difference decides.')),
 ('Write', lt_run('deg-fci2-write.cir', 'write.cir', ADD_TRACE + P('Choose <strong>V(q)</strong> and <strong>V(qb)</strong>.') + done('qb falls, q rises, and they stay like that after the door shuts at 4 ns. The bit is turned round.'))),
 ('A stubborn cell', P('Now make the door weak and the PMOS strong: <code>WP=0.5u</code>, <code>WU=6u</code>. Predict it.') + answer(P('qb falls only to <strong>1.4 V</strong> and jumps back. The writing has failed: the PMOS holds on.')) + done('The bit is as before.')),
 ('Find the edge', P('Keep WP at 0.5u. Between which two of WU = 2u, 3u, 4u and 6u does it fail?') + answer(P('3u still works. At 4u both sides are stuck near 1 V until the door shuts, so it\'s a toss-up. 6u fails.')) + done('A range, and the reason why real cells use the smallest PMOS that can be drawn.')),
 ],
 [('A long wire', 'CBL bl 0 200f', 'The line passes hundreds of cells. So it\'s a hundred times as heavy as the cell, and wins most fights.'),
  ('Remember this start', '.ic V(q)=0 V(qb)=1.8', 'A ring of two inverters has two calm states. The simulator must be told which one.')],
 'which one must be stronger: the door or the PMOS above it? (The door. Otherwise you can\'t write.)',
 [SPICE], '', [], ['Simulation only. Nothing here can hurt you.'],
 ['At low voltage, cells get shaky first. That\'s often what sets the lowest voltage of a whole chip.', 'Some cells have eight transistors: two more just for reading, so that reading can\'t spoil anything.'],
 ['Give MD1 a threshold of 0.55 V in place of 0.45 (a second model). How much worse is the jump?', 'Lower VDD, the word line and the bit lines to 1.0 V. What fails first?'])
