# Labs for the degree syllabus, Year 3: Digital Systems Design (app/js/degree-design.js).
# The Verilog was run in Icarus Verilog, and synthesised for the Tang Nano 9K's chip with Yosys.
# Not checked: EDA Playground, Gowin's software, and a real board.
from b.y3_kit import *
from b.g7_degree_y2_systems import EDA_HOW

BUILDS = []
B = maker(BUILDS, 'dsd', 'Digital Systems Design')
WEB = ('💻 A browser with EDA Playground', 'Free, with a login.', 'Runs the simulator.', '1', '£0')
def vdone(name): return answer('<p>Try for at least twenty minutes first.</p>' + codebox(f'📄 {name} (finished)', src(name)), 'Show me the finished design')
def setup(id, see): return ('Set up the simulator', EDA_HOW + P('Left pane, the test. It\'s complete:') + codebox('📄 testbench.sv', src(f'{id}-tb.v')) + P('Right pane, the design:') + codebox('📄 design.sv (yours to finish)', src(f'{id}-start.v')) + done(see))
SAFE = ['Nothing here has a voltage.']

B('deg-u1', 'LEDs that look like memory', 1,
 'A processor knows only two things: read an address, write an address. Build a block that listens to four of them, and it can control anything.',
 ['Gives an LED block four addresses.', 'Turns a number from the bus into brightness.', 'Refuses stray writes.'],
 'an hour and a half, all in the browser. Cost: nothing.',
 '💻 Part A: The block', [
 ('Read the map', table(['Address', 'Name', 'What it does'], [['00', 'CONTROL', 'Bit 0 switches the block on'], ['04', 'BRIGHT', '0 to 255'], ['08', 'ROUNDS', 'Counts finished rounds. Read only'], ['0C', 'NAME', 'Always “LED1”. Read only']]) + P('Why do the addresses go up in fours?') + answer(P('An address counts bytes, and a word of 32 bits has four.')) + done('You could explain the map to somebody who writes the software.')),
 setup('deg-u1', '“2 right, 7 wrong” and FAIL. Zero is right twice by luck.'),
 ('TODO 1: writes', P('When <code>sel</code> and <code>write</code> are both 1, the address says which register takes the data.') + answer(P('Look at the lines after the reset for the names. <code>wdata[7:0]</code> are the lowest eight bits.'), 'Stuck? A hint') + done('Still wrong, since nothing can be read back yet.')),
 ('TODO 2: reads', P('Put 32 bits on <code>rdata</code>, whatever the address.') + answer(P('<code>{24\'b0, bright}</code> puts 24 zeros in front.'), 'Stuck? A hint') + done('The name comes back as 1279607857. In hexadecimal that\'s 4C 45 44 31, the letters L, E, D, 1.')),
 ('TODO 3: the light', P('<code>count</code> runs from 0 to 254. Compare it with <code>bright</code>.') + done('9 right, 0 wrong, <strong>PASS</strong>.')),
 ('Look at a write', P('In EPWave, show clk, sel, write, address, wdata and bright.') + done('bright changes at the clock edge <em>after</em> sel went up, and never at any other moment.')),
 ('Why 254?', P('Let count run to 255 (change 254 in the design). Which tests fail, and why?') + answer(P('Two tests of the light. A round now has 256 steps, so even 255 leaves one of them dark.')) + done('You know why. Now change it back.')),
 ('Compare', vdone('deg-u1.v') + done('Same results.')),
 ],
 [('One line to choose them', 'else if (sel && write)', 'Many blocks share the same bus. Only the one with sel = 1 may react.'),
  ('A default that does nothing', 'default: ;', 'Software has bugs too. A write to nowhere mustn\'t change anything.'),
  ('A name to read', '8\'h0C: rdata = "LED1";', 'The first thing software does is read the name. If it\'s wrong, the block isn\'t there or the address is.')],
 'you write FFFFFF10 to BRIGHT. What do you read back? (16. Only the lowest eight bits exist.)',
 [WEB], '', [], SAFE,
 ['Look into the header file of a real chip. You\'ll find the same thing: a base address and a list of offsets.', 'This is how the ESP32\'s LED block works, only with more registers.'],
 ['Give it four LEDs with a brightness each.', 'Let the block breathe by itself, with a register for the speed.'])

B('deg-u2', 'Multiply with a single adder', 2,
 'School multiplication, in base two: add, shift, add, shift. Sixteen clocks later, there\'s the product.',
 ['Multiplies two 16-bit numbers.', 'Uses one adder of 16 bits, and nothing else.', 'Gets tested with 506 pairs.'],
 'an hour and a half, all in the browser. Cost: nothing.',
 '💻 Part A: Add and shift', [
 ('Do it by hand', P('Multiply 13 by 11 in binary, on paper: 1101 × 1011. Shift 1101 to the left for each digit, and add where the digit is 1.') + answer(P('1101 + 11010 + 0 + 1101000 = 10001111, which is 143.')) + done('143. You did three additions and four shifts.')),
 setup('deg-u2', '“2 right, 504 wrong”. For now it gives you b back.'),
 ('Follow the trick', P('Shifting a number of 16 bits to the left would need an adder of 32 bits. So we leave the number where it is, and shift the <strong>result</strong> to the right instead. As b moves out at the bottom, it makes room for the result.') + done('You can say what the lower half of product holds after 4 steps: 12 bits of b, and above them 4 finished bits of the result.')),
 ('TODO 1: add', P('If product[0] is 1, add times to the upper half. Two numbers of 16 bits can give 17.') + answer(P('Put a 0 in front of both: <code>{1\'b0, product[31:16]} + …</code>'), 'Stuck? A hint') + done('No change yet, since nobody uses sum.')),
 ('TODO 2: shift', P('All together 32 bits: 17 from sum, and 15 from the lower half. Which bit falls out?') + answer(P('product[0]. It has just been used.')) + done('506 right, 0 wrong, 16 clocks each, <strong>PASS</strong>.')),
 ('Sabotage', P('Make sum 16 bits wide. Run it.') + done('Small numbers still work, large ones don\'t. A test with small numbers only would have passed it.')),
 ('Compare', vdone('deg-u2.v') + done('Two lines.')),
 ],
 [('Room for the carry', 'wire [16:0] sum', '65,535 + 65,535 needs 17 bits. Forgotten carries are the classic mistake in home-made arithmetic.'),
  ('Its own copy', 'times <= a;', 'Whoever asked may change a in the next clock. The test does so on purpose.'),
  ('Ready for one clock', 'done <= 0;', 'It\'s set back at each clock, so done is a short pulse and can\'t be counted twice.')],
 'the clock is 100 MHz. How many products a second? (Just under 6 million: 16 clocks, and one or two to start.)',
 [WEB], '', [], SAFE,
 ['Small chips such as the ATmega328P have a multiplier for 8 bits. For 16, their library does what you did, only with bytes.'],
 ['Do two bits in each step, so it takes 8 clocks. You need 0, 1, 2 or 3 times a.', 'Make it work for negative numbers.', 'Build one with 16 adders in a row that gives a product at every clock.'])

B('deg-u3', 'Move data while you sleep', 3,
 'A processor that copies memory word by word can\'t do anything else. So give the job to a small machine that does nothing but copy.',
 ['Copies up to 255 words, one in each clock.', 'Handles a memory that answers a clock late.', 'Is checked against a copy that the test keeps for itself.'],
 'two hours, all in the browser. Cost: nothing.',
 '💻 Part A: The data mover', [
 ('Draw the timing', P('The memory answers one clock after you ask. Draw four clocks: when does the address go out, when does the data come, when do you write it?') + answer(P('Clock 1: address 0 goes out. Clock 2: data 0 is there and gets written, and address 1 has been asked for. Clock 3: data 1 … So reading and writing overlap.')) + done('A drawing with two rows, one shifted by a clock.')),
 setup('deg-u3', '“0 right, 63 wrong”, and moves that never finish.'),
 ('TODO 1: ask', P('As long as <code>to_read</code> isn\'t 0: next address, one less to do, and remember that you asked.') + answer(P('Three assignments with <code>&lt;=</code> between begin and end.'), 'Stuck? A hint') + done('Still nothing gets written.')),
 ('TODO 2: write', P('<code>asked</code> means: the answer arrives now. Send it on to the next place.') + answer(P('<code>we</code>, <code>waddr</code> and <code>next_to</code>. In this design, wdata is joined straight to rdata.'), 'Stuck? A hint') + done('<strong>100 words took 101 clocks</strong>. 63 right, PASS.')),
 ('See the pipeline', P('In EPWave, show raddr, rdata, we and waddr.') + done('While word 5 is written, word 6 is being asked for.')),
 ('An unfair move', P('In the test, add the line <code>move(0, 1, 20);</code> before the last $display. It copies 20 words by one place, onto themselves.') + answer(P('Word by word, each write destroys the next word to be read, so the first one ends up everywhere. That\'s what the test expects. Your mover reads ahead and behaves differently: 19 words differ. Neither is what you\'d want: 20 words moved by one.'), 'What happens?') + done('19 wrong. You know why C has both memcpy and memmove.')),
 ('Compare', vdone('deg-u3.v') + done('Two lines.')),
 ],
 [('Late answers', 'asked <= 1;', 'A flag that travels one clock behind the question. For a memory that takes three clocks, you\'d let three flags march in a row.'),
  ('Two counters', 'reg [7:0] to_read, to_write;', 'Asking ends before writing does. With one counter, the last word gets lost. It\'s the most common mistake here.'),
  ('A model beside it', 'model[(t + i) & 255] = model[(f + i) & 255];', 'The test does the same job in the simplest way there is, and compares all 256 words, also those that mustn\'t change.')],
 'the processor needs 6 clocks for each word. How much faster is the mover for 100 words? (About 6 times. And the processor is free meanwhile.)',
 [WEB], '', [], SAFE,
 ['The ESP32 feeds its sound and its colour displays this way. Your synthesiser in Embedded Systems used it.'],
 ['Let it copy backwards when the areas overlap.', 'Add an interrupt line that stays high until it\'s confirmed.', 'Let two movers share one memory, taking turns.'])

B('deg-u4', 'Between two clocks', 4,
 'A flip-flop that\'s asked at the wrong moment can\'t decide. This happens thousands of times a second in every chip with two clocks. Learn to live with it.',
 ['Shows a flip-flop hanging in between.', 'Tames it with a second one.', 'Carries a number across, without a single false reading.'],
 'an hour and a half, all in the browser. Cost: nothing.',
 '💻 Part A: A million nanoseconds', [
 ('Think first', P('A counter goes from 0111 to 1000. Four wires change, but not at exactly the same moment. Somebody reads in the middle of it. What might they see?') + answer(P('Anything from 0000 to 1111.')) + done('You see that a number is worse than a single wire.')),
 setup('deg-u4', 'Readings that weren\'t settled, and hundreds that jumped, such as from 11 to 13. FAIL.'),
 ('TODO 1: a second flip-flop', P('The first may hang, but it has a whole clock to make up its mind before the second looks.') + answer(P('A wire a between them. <code>shaky_ff first (clk, in, a);</code>'), 'Stuck? A hint') + done('<strong>0 readings not settled</strong>. But more than 1,000 still jump: each bit is clean now, but they don\'t belong together.')),
 ('TODO 2: Gray code', P('Count so that only <strong>one</strong> bit changes in each step: 0000, 0001, 0011, 0010, 0110 … The rule is number ^ (number &gt;&gt; 1).') + done('It gets worse for now, since nobody turns it back.')),
 ('TODO 3: and back', P('The top bit is right as it is. Each lower one is its own bit, exclusive-or the finished one above it.') + answer(P('The finished bit i is the exclusive-or of all arrived bits from i upwards. Verilog can do that with <code>^arrived[3:1]</code>.'), 'Stuck? A hint') + done('0 not settled, 0 jumped, <strong>PASS</strong>. And 1,460 flip-flops still hung in between. It just doesn\'t matter any more.')),
 ('Take one away', P('Keep the Gray code, but use only one flip-flop.') + done('About 230 readings aren\'t settled, but none jumps. So the two cures cure two different illnesses.')),
 ('Compare', vdone('deg-u4.v') + done('Same results.')),
 ],
 [('Hanging in between', 'q <= 1\'bx;', 'In a real chip, x is a voltage in the middle. It falls to one side after a while, but nobody can say when.'),
  ('Rarely long', '$dist_exponential(seed, 400)', 'Most hang for less than a nanosecond. The chance of a long wait falls very fast with time, and that\'s why one more clock helps so much.'),
  ('One bit at a time', 'count ^ (count >> 1)', 'If only one bit changes, a reading in the middle gives the old or the new number. Both are true enough.')],
 'does the second flip-flop make it impossible? (No. Only so rare that you\'d wait for thousands of years.)',
 [WEB], '', [], SAFE,
 ['Your rotary encoder uses Gray code too, for the same reason.', 'The UART receiver from Year 2 begins with two flip-flops. Now you know why.'],
 ['Make the clock of the receiver 500 MHz (#1). What happens to two flip-flops? And to three?', 'Build a queue between two clocks: a memory with two pointers in Gray code.'])

B('deg-u5', 'Sine without a multiplier', 5,
 'Turn an arrow by 45°, then by 27, by 14, by 7 … left or right. Every turn takes two shifts and three additions. In the end you have its sine.',
 ['Works out sine and cosine to 1 part in 16,000.', 'Gives a new result at every clock.', 'Makes an FPGA hum.'],
 'two hours in the browser, and an evening with a board. Cost: nothing, or about £15.',
 '💻 Part A: CORDIC', [
 ('Aim by hand', P('You have turns of 45, 26.6, 14.0, 7.1, 3.6 and 1.8 degrees. You must use each one once, left or right. Reach 30°.') + answer(P('45 − 26.6 + 14.0 − 7.1 + 3.6 + 1.8 = 30.7. With each further turn, you get twice as close.')) + done('Within a degree or so.')),
 ('Why these angles?', P('Their tangents are 1, ½, ¼, ⅛ … To turn an arrow (x, y) by such an angle, you need x − y × ½ and y + x × ½. And half is a <strong>shift</strong>.') + done('You see where the multiplications went.')),
 setup('deg-u5', 'Sine is always 0. Worst error: 32760 of 32760.'),
 ('TODO 1: turn left', P('If z is positive, there\'s still some way to go.') + answer(P('Use <code>&gt;&gt;&gt;</code>. It keeps the sign. <code>&gt;&gt;</code> would turn −8 into a large positive number.'), 'Stuck? A hint') + done('Some lines look right, many don\'t.')),
 ('TODO 2: turn right', P('All signs the other way round.') + done('45 degrees: 23165 and 23165. Worst error: <strong>2 of 32760</strong>. PASS.')),
 ('Count the clocks', P('Each result takes 17 clocks. Yet 4,096 results take only 4,113. How come?') + answer(P('16 steps work at the same time, each on another angle. Like a car factory: a car takes a day, but one comes out every minute.')) + done('You can explain the difference between how long and how many.')),
 ('Compare', vdone('deg-u5.v') + done('Six lines.')),
 ],
 [('Half is a shift', '(y[i] >>> i)', 'Division by 2, 4, 8 … costs nothing in hardware: you only join the wires one place further on.'),
  ('A start that\'s too short', 'SHORT = 318298;', 'Each turn makes the arrow a little longer, 1.647 times in all. So begin with 0.607 of the length.'),
  ('Four extra bits', '4\'b0', 'Each shift cuts something off. With four more bits below, these mistakes stay out of the result.')],
 'you leave out the last eight steps. How large does the error get? (About 0.4°, so 1 part in 130.)',
 [WEB, ('🧩 Tang Nano 9K FPGA board (optional)', 'A Gowin FPGA with USB and a 27 MHz clock.', 'Plays your sine.', '1', '£15'), ('🔊 Small amplifier module with speaker (optional)', 'PAM8403 or similar.', 'So you hear it.', '1', '£4'), ('〰️ 1 kΩ and 100 nF', '', 'Turn the fast bits into a smooth wave.', '1 each', 'pennies')],
 '🛠️ Part B: Hear it (optional)',
 [('Test it first', P('Paste this below your design, and read it. A 32-bit counter is the angle, and a one-bit sigma-delta from Instrumentation is the output.') + codebox('📄 tone.v', src('deg-u5-tone.v')) + done('You can say why 69,992 makes 440 Hz.')),
  ('Put it on the board', P('In Gowin\'s free software (see the <a href="build-deg-d4.html">traffic lights lab</a>, Part B), make a project with both files. The top module is <code>tone</code>. Join clk to pin 52, and pin to a free 3.3 V pin such as 25.') + why('Check the pins', 'They come from Sipeed\'s documentation for this board. Compare them with the version you own.') + done('It fits: about 4,000 of the 8,640 LUTs.')),
  ('Listen', P('Pin → 1 kΩ → amplifier input, and 100 nF from there to GND. Join both grounds. Turn the volume right down, then slowly up.') + done('A steady A. A tuner app shows 440 Hz.')),
 ],
 ['The board\'s pins take 3.3 V at most. Never connect 5 V to them.', 'Start with the volume at its lowest, and never with headphones on your ears.'],
 ['A drone uses the same block the other way round, to get an angle from x and y.', 'Early pocket calculators worked like this.'],
 ['Turn it round: drive y to 0, and read the angle of any arrow (x, y).', 'Build it with a single step that\'s used 16 times. How many LUTs do you save, and what does it cost?', 'Play a chord of three notes.'])
