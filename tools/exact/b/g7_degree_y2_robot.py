# Labs for the degree syllabus, Year 2: Electronics Design Project 2 (app/js/degree-project2.js).
# The Python plan was run. The robot's control code ran on a computer against the pretend robot in the sketch, both
# sketches compile for the XIAO ESP32-S3, and the web page was tried in a phone-sized browser with a stand-in server.
# Nothing here has been built from real parts yet.
from b.common import *
from b.g7_degree import done, why, BOARD, METER
from b.g7_degree_maths import py_run
from b.g7_degree_y2_fields import ESP_SETUP, xiao_wokwi

BUILDS = []

def lesson(n): return f'Lab for <a href="degree.html#dp2{n}">Electronics Design Project 2, stage {n}</a>.'
def answer(body, title='Check your answer'): return f'<details class="sc-why"><summary>{title}</summary>{body}</details>'
def finished(name, label='Show me one that works'): return answer('<p>This is one way, not the only way. Try yours first.</p>' + codebox(f'🐍 {name}', src(name)), label)
PC = ('💻 A browser, or Python 3', 'Nothing to install.', 'Where the program runs.', '1', '£0')
XIAO = ('📡 XIAO ESP32-S3 with its antenna', 'With pins soldered on.', 'The brain, and later the web page.', '1', '£7')
BOT_SAFETY = ['Hold the robot by its body when you switch it on, with the wheels in the air. It starts to run as soon as it thinks it\'s falling.', 'Test on the floor and never on a table.', 'Batteries out before you change any wiring. Use AA cells here, and no bare lithium cells.']

BUILDS.append(dict(
id='deg-y1', title='Balance it on paper first', meta='🎓 Year 2 · Design project 2, stage 3',
lede='A robot with two wheels falls over in 0.4 seconds. Four numbers keep it up. Find them in a simulation, where falling costs nothing.',
does=['Simulates a two-wheeled robot with noisy sensors.', 'Gives it a hundred knocks from both sides.', 'Shows what each of the four gains is for.'],
howto_note=lesson(3) + ' Time: one to two hours. Cost: nothing.',
partA='🐍 Part A: Write the controller',
sim=dict(kind='steps', steps=[
 ('Think it through', "<p>Balance a broom on your hand. It leans to the right. Which way does your hand go?</p>" + answer("<p>To the right, under the broom, and faster than it falls. A robot does the same with its wheels.</p>") + done('You know the sign of the first gain.')),
 py_run('deg-y1-fall.py', done('It fell after 0.4 s. 0 of 25 stood, for each knock.')),
 ('One gain: the lean', "<p>Write <code>return 0.12 * lean</code>. That's full power at about 8 degrees.</p>" + done('It lives for about 1.7 s and swings worse and worse. A spring with nothing to calm it.')),
 ('Two gains: add the falling', "<p>Add a part for how fast it falls.</p>" + answer("<p>About a tenth of the first gain or less: <code>0.009 * falling</code>.</p>", 'Stuck? A hint') + done("It no longer swings. But it runs away, faster and faster, until the wheels can't go any faster. Then it falls. About 2 s.")),
 ('Three gains: add the speed', "<p>It rolls to the right at 20 cm/s. To stop, it must first lean to the <strong>left</strong>. So the wheels have to do what, for a moment?</p>" + answer("<p>Run even <strong>faster</strong> to the right, until the body tips back. That's why the sign is plus. It feels wrong to everybody the first time. Try <code>0.035 * speed</code>, and then the same with a minus.</p>") + done('It stays up for the whole run, but drifts about 25 cm away.')),
 ('Four gains: add the place', done('With about <code>0.04 * place</code>, 25 of 25 stand for knocks of 50, 150 and 250 degrees/s, and they come back.')),
 ('Where\'s the limit?', "<p>At 350 all of them fall. Change <code>FASTEST</code> to 120, and then put 80 back and change <code>LAG</code> to 0.03. What helps?</p>" + done("You know which numbers to look for in a motor's datasheet before you buy.")),
 ('Compare', finished('deg-y1.py') + done('Your four gains, and a sentence on what each does.')),
]),
why=[('The world is faster than the loop', 'for _ in range(5):', "The robot's body moves on in steps of 1 ms, and the controller looks only every 5 ms, as on the real thing."),
 ('A late answer', 'power = wanted', "The new power counts only from the next step on. Leave out such delays, and your simulation flatters you."),
 ('A lie of half a degree', 'random.gauss(0, 0.15) + 0.5', "No sensor sits perfectly straight. The robot ends up a bit off its place, and you see how much.")],
predict='with only a gain for the lean, how long does it stand? (Less than 2 s.)',
parts=[PC, ('📓 Your project notebook', 'Paper or the app\'s.', 'You\'ll want to know later why you chose these numbers.', '1', '£0')],
partB='📐 Part B: Choose parts from it',
real=[('Motors', "<p>From your runs: which top speed do you need, and how quickly must the motor get there? Turn cm/s into rpm for a 65 mm wheel.</p>" + answer("<p>One turn is 20.4 cm. 80 cm/s are 3.9 turns a second: <strong>235 rpm</strong>. Take a gear motor of 200 to 350 rpm, and not one of 1,000: it would have no force.</p>") + done('A number in rpm.')),
 ('Sensors', "<p>What must the robot measure for your four gains? Which part gives you which?</p>" + answer("<p>Lean and falling: a gyro with an accelerometer (MPU6050). Place and speed: encoders on the motors. Without encoders, it balances but wanders off.</p>") + done('Four quantities and where each comes from.')),
 ('Test the plan for luck', "<p>Change <code>random.seed(2)</code> to five other numbers.</p>" + done('Still 25 of 25. If not, your gains sit at an edge.')),
 ('Write it down', done('A table with speed, delay, angle and noise that your real robot must reach. That\'s a specification for each part.'))],
safety=['None needed: it only falls over on the screen.'],
more=['Add a slope of 3 degrees (<code>slope=math.radians(3)</code> in run). Where does it come to rest?', 'Make it taller: LENGTH = 20. Easier or harder?'],
challenges=['Find the four gains by poles, as in Control Systems.', 'Let the program search for better gains by itself. What do you ask it to make small?']))

BUILDS.append(dict(
id='deg-y2', title='Build the balancing robot', meta='🎓 Year 2 · Design project 2, stage 4',
lede='The gains from your simulation, in a real loop, 200 times a second. It gets up when you hold it upright, and gives up politely when it falls.',
does=['Works out its lean from a gyro and gravity together.', 'Balances, comes back to its place, and moves 20 cm when asked.', 'Switches its motors off when it falls or a sensor goes silent.'],
howto_note=lesson(4) + ' Time: an hour in Wokwi, then a weekend. Cost: about £40.',
partA='💻 Part A: Run it with a pretend robot',
sim=dict(kind='steps', steps=[
 xiao_wokwi('deg-y2.ino', "<p>The LED isn't used in this one.</p>" + done('For 2 s it lies on the floor (69 degrees). Then a pretend hand holds it up, and a second later it balances.')),
 ('Knock it', "<p>Type <code>k</code> into the serial monitor and press Enter. Then <code>g</code>. Then <code>kkk</code>.</p>" + done('It leans, runs, and returns within a second or two. With g it moves 20 cm. With three knocks at once it falls, and says so.')),
 ('Read the loop', "<p>Find in <code>balance()</code>: where it senses, where it decides, where it acts. What happens if a sensor is silent?</p>" + done('It stops the motors. A robot that doesn\'t know which way is up mustn\'t move.')),
 ('Why must it lie down first?', "<p>Send <code>s</code>. Why doesn't it start again at once, though it's still upright?</p>" + answer("<p>“Stop” has to mean stop. It first wants to have been on the floor, and then upright for a second. So it never starts up in your hand because of a moment's doubt.</p>") + done('You can explain wasDown.')),
 ('Break it on purpose', "<p>Set <code>K_FALL = 0</code>. Then put it back and try <code>RATE = 15</code>. (It now reports only every 3 s.)</p>" + done('Both fall within a second. A loop that looks too seldom acts on old news.')),
]),
why=[('Two sensors, one truth', '0.995 * (lean + falling * dt) + 0.005 * (gravity - UPRIGHT)', "The gyro is quick but drifts. Gravity is right on average, but each jolt disturbs it. So: 99.5% of the first and 0.5% of the second, 200 times a second. It's called a complementary filter."),
 ('Not too eager', 'constrain(place - goal, -15, 15)', 'If it\'s 2 m away, it shouldn\'t want to go back with full force. It would fall.'),
 ('Skip the humming', 'map(duty, 0, 255, 25, 255)', "Below about 10% a gear motor only hums. The robot needs small pushes, so small numbers must also move it.")],
predict='why not use only the accelerometer to find “down”? (While the wheels speed up, it feels that too, and reports the wrong lean.)',
parts=[XIAO, BOARD, METER, ('🧭 MPU6050 board (GY-521)', 'Gyro and accelerometer.', 'Feels lean and falling.', '1', '£3'), ('⚙️ Two gear motors with encoders, 6 V, 200 to 350 rpm', 'The 25 mm type with six wires. With brackets.', 'Motion, and place.', '2', '£16'), ('🛞 Two 65 mm wheels', 'They must fit the shafts (usually 4 mm).', 'Rubber grips better than plastic.', '2', '£4'), ('🎛️ DRV8833 motor driver', 'With pins.', 'Two motors, both ways, from four signals.', '1', '£3'), ('🔋 4×AA holder with switch', 'Fresh alkaline cells, or five rechargeable ones.', 'Feeds the motors only.', '1', '£4'), ('🔌 Small USB power bank', 'It goes on top. Its weight up there helps.', 'Feeds the XIAO.', '1', '£5'), ('🪵 Two plates and four spacers', 'Plywood or thick plastic of 8 × 12 cm, about 8 cm apart.', 'The body.', '1', '£4')],
partB='🛠️ Part B: The real robot',
real=[('Draw yours first', "<p>Block diagram, wiring, a side view with the centre of weight. Then compare with the reference below.</p>" + done('A drawing with every wire.')),
 ('Build the body', "<p>Motors side by side under the lower plate, wheels outside. The MPU6050 sits firmly in the middle, flat, with its X arrow pointing <strong>forward</strong>. The power bank goes on top.</p>" + done('Nothing wobbles. A loose sensor makes it shake.')),
 ('Wire it', "<p>Batteries out.</p>" + answer(table(['From', 'To'], [['XIAO D0, D1', 'driver AIN1, AIN2 (left motor)'], ['XIAO D2, D3', 'driver BIN1, BIN2 (right motor)'], ['XIAO D4, D5', 'MPU6050 SDA, SCL'], ['XIAO D6, D7', 'left encoder A, B'], ['XIAO D8, D9', 'right encoder A, B'], ['XIAO 3V3', 'MPU6050 VCC, both encoders\' +, driver nSLEEP (or EEP)'], ['4×AA +', 'driver VM (or VCC)'], ['4×AA −, XIAO GND', 'driver GND, encoder −, MPU6050 GND: <strong>all joined</strong>'], ['Driver AO1, AO2 and BO1, BO2', 'left and right motor']]) + "<p>The AA + goes only to the driver.</p>", 'Show the reference wiring') + why('Why 3.3 V for the encoders?', "Their signals go up to their own supply. The XIAO's pins take no more than 3.3 V.") + done('With the meter: no connection between 3V3 and GND.')),
 ESP_SETUP,
 ('Upload it, wheels up', "<p>Set <code>SIMULATE</code> to 0. Lay the robot down, still, and upload.</p>" + done('“Keep it still…”, and then a lean of about ±90 when it lies, near 0 when you hold it up.')),
 ('Check four signs', "<p>Do this before you ever let it run. Set <code>K_LEAN = 0.03</code> and the other three to 0. Hold it up in the air.</p>" + table(['Do this', 'You must see', 'If not'], [['Tip it forward', 'lean goes up', 'turn the sensor round, or change the sign of both sensor lines'], ['Tip it forward quickly', 'lean follows at once and doesn\'t jump back', 'change the sign of <code>turning</code>'], ['Hold it tipped forward', 'both wheels turn <strong>forward</strong>', 'swap the two wires of that motor'], ['Roll it forward by hand', 'place goes up', 'swap A and B of that encoder']]) + done('Four times yes. Nine out of ten robots that won\'t balance fail here.')),
 ('Measure two numbers', "<p><strong>STEPS_PER_CM:</strong> roll it exactly 50 cm. If place says 62, multiply by 62 ÷ 50. <strong>UPRIGHT:</strong> find the lean at which it nearly stays up between two fingers.</p>" + done('Two numbers of your own.')),
 ('Let it stand', "<p>Put the four gains back. Hold it upright on the floor, and when the wheels start, let go slowly.</p>" + why("It shakes quickly", "K_FALL is too high, or the sensor is loose.") + why("It rolls slowly to and fro", "Raise K_LEAN and K_FALL by a fifth. Check for play in the gears.") + why("It runs off", "UPRIGHT is wrong, or an encoder's sign.") + done('Ten seconds. Then a minute.')),
 ('Run your tests', "<p>All the tests from your plan, in order, each result written down.</p>" + done('A pass or a fail for each requirement.'))],
safety=BOT_SAFETY,
more=['Drive a curve: give one wheel a little more than the other.', 'Log lean and power, and compare them with the simulation.'],
challenges=['Balance on a slope without rolling down.', 'Let it stand up by itself from lying on its front.']))

BUILDS.append(dict(
id='deg-y3', title='A live page, and who may use it', meta='🎓 Year 2 · Design project 2, stage 4',
lede='Your phone shows the robot\'s lean, five times a second. Then you change sides and try to break in.',
does=['Opens its own Wi-Fi and shows a live graph.', 'Has a STOP button for everybody, and a PIN for everything else.', 'Keeps balancing while the web page is busy.'],
howto_note=lesson(4) + ' Time: two hours. You need only a bare XIAO ESP32-S3, and no robot.',
partA='📱 Part A: The page on a bare board',
sim=dict(kind='steps', steps=[
 ('Draw who talks to whom', "<p>Boxes for phone, Wi-Fi, web server, balance loop, motors. Mark each arrow that comes from outside. What could somebody do there who means you harm, or just plays about?</p>" + answer("<ul><li>Someone else joins the Wi-Fi</li><li>They press “forward” while it stands on a table</li><li>They guess the PIN by trying all 9,000</li><li>They send “go 100,000 cm”</li><li>They ask so often that the loop gets late</li></ul>") + done('At least four threats. This is a threat model.')),
 ESP_SETUP,
 ('Load it', "<p>Choose your own <code>PASSWORD</code> first. Leave <code>SIMULATE</code> at 1.</p>" + codebox('⌨️ deg-y3.ino (the full program)', src('deg-y3.ino')) + done('The Serial Monitor (115200) shows the network, an address and a PIN.')),
 ('Open the page', "<p>On your phone, join “balance-bot” and open <code>http://192.168.4.1</code>. If the phone complains that there's no internet, stay connected.</p>" + done('A blue line wobbles. Below it: balancing, its lean, its place.')),
 ('Give an order', "<p>Try “20 cm on” without a PIN, with a wrong one, and with the right one.</p>" + done('“Wrong PIN.” twice, and then “On my way.”')),
 ('Read the loop time', "<p>Watch the last number while you reload the page ten times.</p>" + done('It stays far below 5,000 µs. The page never holds up the balance.')),
]),
why=[('Balance comes first', '"balance", 4096, nullptr, 10, nullptr, 1', "The balance loop is a task of its own with priority 10. The web page runs at 1 and gets what's left."),
 ('One at a time', 'portENTER_CRITICAL(&lock);', "Two tasks use the same numbers. The lock makes sure that no one reads them half written. Keep it as short as possible."),
 ('Five tries', 'if (++wrong >= 5)', "Five wrong PINs, then 30 seconds of silence. All 9,000 would now take about 15 hours."),
 ('Anyone may stop it', 'server.on("/stop"', "Safety beats security here. Nobody should have to look for a PIN while the robot runs towards the cat.")],
predict='how long would a thief need for all 9,000 PINs at 20 a second, with no lock? (Seven and a half minutes.)',
parts=[XIAO, ('📱 A phone or a laptop', 'With Wi-Fi.', 'Shows the page.', '1', '£0')],
partB='🔓 Part B: Attack your own robot',
real=[('Rules first', "<p>Attack only what's yours. Trying this on other people's devices or networks is a crime in the UK (Computer Misuse Act 1990) and elsewhere.</p>" + done('It\'s your board and your network.')),
 ('Try nonsense', "<p>On a laptop in the robot's Wi-Fi, open a terminal and send your own requests (put in your PIN):</p>" + codebox('💻 Terminal', 'curl -X POST -d "cm=100000&pin=1234" http://192.168.4.1/go\ncurl -X POST -d "cm=abc&pin=1234" http://192.168.4.1/go\ncurl -X POST -d "cm=20" http://192.168.4.1/go') + done('“Between -50 and 50 cm, please.” twice, and “Wrong PIN.” The page\'s buttons only offer 20, but an attacker doesn\'t use your page.')),
 ('Guess the PIN', "<p>Send six wrong ones, one after the other.</p>" + done('From the sixth on: “Too many wrong PINs. Wait 30 seconds.”')),
 ('Now think about that lock', "<p>What can someone do to <strong>you</strong> with it?</p>" + answer("<p>Keep you out, by sending wrong PINs all the time. Each defence has a price. Here it's fine, since STOP still works. Better: count for each phone separately.</p>") + done('One weakness of the defence itself.')),
 ('Flood it', "<p>Load <code>/data</code> in a loop from the laptop, and watch the loop time in the page.</p>" + codebox('💻 Terminal (Mac, Linux)', 'while true; do curl -s http://192.168.4.1/data > /dev/null; done') + done('The page gets slow. The robot still balances.')),
 ('Write the review', "<p>A table: threat, how likely, how bad, what you did, what's left.</p>" + answer(table(['Threat', 'What we did', 'What\'s left'], [['A stranger joins', 'WPA2 with our own password, two devices at most', 'Whoever knows the password sees everything: there\'s no https'], ['Wild orders', 'PIN, limits of ±50 cm', 'A PIN of 4 digits is weak. Fine for a toy'], ['Guessing', '30 s pause after five', 'They can lock us out'], ['Flood', 'Balance has priority', 'The page may stop working'], ['Someone takes the board', '-', 'Password and program can be read out by cable']]), 'Show an example') + done('A page for your report, with the last column honestly filled in.')),
 ('On the robot', "<p>Copy your gains, <code>UPRIGHT</code> and <code>STEPS_PER_CM</code> into this sketch, set <code>SIMULATE</code> to 0, and repeat the four signs.</p>" + done('It stands, and your phone draws its line.'))],
safety=BOT_SAFETY + ['Change the password before you use it. “change-me-please” is in this public page.'],
more=['Show the battery\'s voltage on the page, with a warning.', 'Save the last ten seconds before a fall, and show them.'],
challenges=['Replace the PIN by a random token that the page keeps after the first login.', "Send the data over a WebSocket, 50 times a second."]))
