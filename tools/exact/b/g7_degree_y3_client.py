# Labs for the degree syllabus, Year 3: Group Consultancy Project (app/js/degree-client.js). The Python was run.
from b.y3_kit import *

BUILDS = []
B = maker(BUILDS, 'gcp', 'Group Consultancy Project')

B('deg-z1', 'A plan that tells the truth', 2,
 'Everyone\'s plan is too short, and always for the same reasons. Let 5,000 pretend projects show you when you\'ll really be done.',
 ['Finds the chain of tasks that decides the end date.', 'Shows which tasks may slip, and by how much.', 'Turns guesses into a date you can promise.'],
 'an hour, then an hour with your own project. Cost: nothing.',
 '🐍 Part A: Someone else\'s project', [
 ('Predict', P('Look at PLAN in the program below. For each task: days at best, most likely, and at worst. How long will the whole thing take?') + done('A number of days.')),
 py_run('deg-z1-plan.py', done('“8 days”. That\'s only the longest single task.')),
 ('TODO 1: wait for the others', P('A task can start when <strong>all</strong> tasks before it are finished.') + done('<strong>31 days</strong>, and a critical path of nine tasks.')),
 ('Read the slack', P('Which tasks may slip without moving the end?') + done('The firmware by 8 days, and the case by 18. All others by none.')),
 ('TODO 2: roll the dice', P('Nothing goes as you think. Let each task take a random time between its best and its worst.') + done('Half are done after 42 days, 9 of 10 after 48. The chance of 31 days: <strong>0%</strong>.')),
 ('Why so late?', P('31 was made of the most likely days. Why does hardly any project make it?') + answer(P('A task can be 2 days early or 14 days late. Being late has no limit, being early has. And the parts that arrive late aren\'t made up for by a quick breadboard.')) + done('You can explain it to a client.')),
 ('Shorten it', P('You may change <strong>one</strong> thing. What helps most?') + answer(P('Try it: order the parts from a shop with next-day delivery (1, 2, 4). Half are then done after about 36 days. Working faster on the case does nothing at all.')) + done('A number for your best idea.')),
 ('Compare', finished('deg-z1.py') + done('Two lines.')),
 ],
 [('The latest one counts', 'max((end[f] for f in first), default=0)', 'If you wait for three friends, the slowest decides when you leave.'),
  ('Walk backwards', 'path.append(max(PLAN[path[-1]][3], key=end.get))', 'From the end, always back to whatever finished last. That chain is the critical path.')],
 'you hire someone to help with the case. How much sooner are you done? (Not at all.)',
 [PC], '🗓️ Part B: Your own project',
 [('List your tasks', P('10 to 15 tasks. Each ends with something you can show. Don\'t forget: waiting for parts, waiting for the client, and doing it a second time.') + done('A list with what must come first for each.')),
  ('Three numbers each', P('At best, most likely, at worst. For the worst case, think of the last time it went wrong.') + done('At least one worst case makes you smile painfully.')),
  ('Put it in', P('Replace PLAN with yours, in an order where each task comes after those it waits for. Change COST too.') + done('A median, and a day by which 9 of 10 are done.')),
  ('Promise the right date', P('Tell the client the day for 9 of 10, and aim for the median yourself.') + done('A date in an email.')),
  ('Look every week', P('Replace finished tasks by their real days, and run it again.') + done('You notice trouble weeks before it\'s urgent.')),
 ],
 ['Nothing here has a voltage. But do plan days without work.'],
 ['The same method is used for bridges and space probes.'],
 ['Keep a list: what you guessed, and what it took. After ten tasks you know your own factor.', 'Add a second person: two tasks that both need you can\'t run at the same time.'])

B('deg-z2', 'Five are fine. And a hundred?', 4,
 'All five prototypes passed. That says less than you think. Find out which number will bite you when you build more.',
 ['Reads more from five boards than pass or fail.', 'Finds the design\'s weak spot before you order 100.', 'Shows if a test pays for itself.'],
 'an hour, then an hour with your own boards. Cost: nothing.',
 '🐍 Part A: Someone else\'s five', [
 ('Predict', P('Four things were measured on five boards, and all lie within their limits. Which one worries you?') + table(['What', 'Limits', 'Five boards'], [['3.3 V rail', '3.20 to 3.40 V', '3.31, 3.29, 3.32, 3.30, 3.31'], ['Current asleep', '40 µA at most', '22, 31, 24, 36, 27'], ['Pulse error', '±4 bpm', '1.5, 2.2, 0.8, 2.9, 1.6'], ['Charge time', '60 to 120 min', '92, 95, 90, 93, 94']]) + done('Your choice, with a reason.')),
 py_run('deg-z2-batch.py', done('Four rows with a Cpk of 0.')),
 ('TODO 1: how much room?', P('Take the distance from the mean to the nearer limit, in spreads. Divide by 3. That\'s the Cpk. 1.33 is good, below 1 is bad.') + done('The sleep current has <strong>0.71</strong>. Change the design!')),
 ('TODO 2: how many fail?', P('A bell curve gives the share outside the limits.') + done('Sleep current: 1.6 of 100, pulse error: 0.3. All four right: 98 of 100.')),
 ('Two kinds of trouble', P('The pulse error has a small spread, but its mean is 1.8. The sleep current has a good mean, but a large spread. What do you do about each?') + answer(P('A wrong <strong>mean</strong> is a mistake that all boards share: correct it once in the program. A large <strong>spread</strong> comes from the parts: find out which part, or allow more.')) + done('Two different cures.')),
 ('How sure are you?', P('Read the lines with “only five”.') + done('The same product gives a Cpk between 0.4 and 1.8, by luck alone. Five boards show you big trouble, not small.')),
 ('Compare', finished('deg-z2.py') + done('Two lines.')),
 ],
 [('The nearer side counts', 'min(high - m, m - low)', 'It doesn\'t help to be far from one cliff if you stand at the edge of the other.'),
  ('One less than five', '/ (len(x) - 1)', 'The mean was worked out from the same five, so it fits them a bit too well. Dividing by 4 makes up for it.')],
 'you widen the limit from 40 to 60 µA. Is that cheating? (Not if the battery still lasts as promised. Ask the client, and write it down.)',
 [PC], '📏 Part B: Your own five',
 [('Choose four numbers', P('Which four measurements decide if your client is happy? Take their limits from your specification.') + done('Four rows with limits.')),
  ('Measure', P('Build at least three, better five. Measure all in the same way and on the same day.') + done('A table with 12 to 20 numbers.')),
  ('Judge', P('Put them into MEASURED.') + done('You know your weakest number.')),
  ('Change one thing', P('Fix the weakest. Measure again.') + done('Its Cpk went up. If not, you\'ve learned that it was something else.')),
 ],
 ['Test boards with batteries on a surface that can\'t burn, and stay with them.'],
 ['Factories do this for each important number, all day long.'],
 ['At which share of bad boards does the test begin to pay? Change the numbers and find it.'])
