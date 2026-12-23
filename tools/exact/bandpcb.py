# Status Band PCB: a design challenge, not a build guide (status-band-pcb.html).
# Steveland's ask (23 Dec 2026): work it out personally, show a design, get feedback, and see an
# answer only by asking. So nothing here gives a finished schematic or layout. The reviews and sums
# are the <div data-pcb> placeholders, filled in by assets/pcb-check.js.
from lib import *
S = Steps(); st = S.step

def a(url, text): return f'<a href="{url}" target="_blank" rel="noopener">{text}</a>'
def done(t): return f'<p class="check"><strong>✅ Done when:</strong> {t}</p>'
def look(*items): return '<p><strong>Look up:</strong> ' + '; '.join(items) + '.</p>'
def hints(*items): return ''.join(f'<details class="sc-why"><summary>Hint {i}</summary><p>{h}</p></details>' for i, h in enumerate(items, 1))
def widget(k): return f'<div data-pcb="{k}"></div>'

ESP = 'https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/esp32c6/'
SCH = a(ESP + 'schematic-checklist.html', "Espressif's ESP32-C6 schematic checklist")
LAY = a(ESP + 'pcb-layout-design.html', "Espressif's ESP32-C6 layout guide")
MCP = a('https://cdn.sparkfun.com/assets/2/c/c/5/a/MCP73831.pdf', 'MCP73831 datasheet')

BRIEF = '''<h2>The brief</h2>
<p>Turn the <a href="scene-colour.html">Status Band</a> into one small circuit board that you designed. This page gives you the job, the limits and a reviewer. The design is yours.</p>
''' + table(['The board must', 'Limit'], [
  ['Show green, yellow or red', 'One light and one resistor per colour'],
  ['Change colour with a long press', 'One button per colour, working with the band\'s existing code'],
  ['Last a full day', '12 hours or more per charge'],
  ['Charge from USB-C', 'At a rate your battery\'s datasheet allows'],
  ['Be safe to plug in at any time', 'USB\'s 5 V can never reach the battery directly'],
  ['Switch fully off', 'A real switch, not only sleep'],
  ['Fit what you wear', 'Bracelet: 45 × 26 mm or smaller. Pendant: 42 mm across or smaller'],
  ['Be makeable at home', '2 layers, and parts you can solder (0603 or bigger)']]) + '''
<p><strong>How the reviews work.</strong> Show your schematic or board at any point, finished or not. You'll be told what works, then asked a question about anything that doesn't. If you're stuck, ask for a hint. The answer only appears if you ask again after that.</p>
<p class="muted">Before you start: do <a href="kicad.html">Learn KiCad</a>, and prototype the band online (Part A of its build). Design time: a few weekends. You don't need any parts until Part 5.</p>'''

P1 = [
st('Choose which board to design', table(['', 'Rev A: carrier board', 'Rev B: all your own'], [
  ['The brain', 'Your ESP32-C6 Super Mini, soldered on', 'A bare ESP32-C6-MINI-1 module'],
  ['You design', 'Lights, buttons, charger, power path, switch', 'All of that, plus USB-C, the 3.3 V regulator, start-up and upload circuits'],
  ['The hard part', 'Charging and running without 5 V reaching the battery', 'Power and radio layout'],
  ['If it goes wrong', 'You can unsolder the Super Mini and use it again', 'You may need a second order']]) +
  '<p>Start with Rev A. It has the same thinking in it with fewer ways to fail, and Rev B reuses most of it.</p>' +
  done('You\'ve chosen, and written one sentence on why.')),
st('Draw it as blocks', '<p>On paper, draw a box for each job: battery, charger, switch, brain, lights, buttons, USB. Join them with arrows for power in one colour and signals in another. Write the voltage on every power arrow.</p>'
  '<p>Then answer these from your drawing:</p><ul><li>With USB plugged in and the switch on, where does the current come from?</li><li>With USB plugged in and the switch off, does the battery still charge?</li><li>Is there any arrow that lets 5 V reach the battery without going through the charger?</li></ul>'
  + hints('Follow the 5 V arrow with a finger. On the Super Mini, the 5V pin is joined to its USB socket, so it is an output as well as an input.', 'If your third answer is "only if the switch is on", someone will one day leave the switch on.', 'Look up "load sharing" or "power path" for single-cell lithium chargers.')
  + done('Every power arrow has a voltage, and you can answer all three questions.')),
]

P2 = [
st('Lights: the resistor sums', '<p>Choose three real LEDs from a shop, and find the forward voltage of each in its datasheet. Work out a resistor for each.</p>' + widget('led') +
  hints('The resistor gets whatever voltage the LED doesn\'t use.', 'A true green LED and a yellow-green one have very different forward voltages. Which one is yours?') + done('You have three values, each checked, and a note of the LEDs they belong to.')),
st('Battery: how long will it run?', '<p>Pick your cell. Then estimate everything that draws current while a colour is showing and the chip is asleep. Don\'t forget the regulator and any power light on the Super Mini.</p>' + widget('run') +
  hints('The band build multiplies the capacity by 0.8. Why?', 'If you don\'t know a figure, find the part\'s datasheet and search for "quiescent current".') + done('Your sum gives 12 hours or more.')),
st('Charger: how fast is safe?', '<p>Pick a charger chip, find how its current is set, and choose the resistor. The ' + MCP + ' is a good one to learn from.</p><p>The band\'s first build guide got this wrong. It used a ready-made module set to 1 A with a 150 mAh cell. Work out how many times too fast that is.</p>' + widget('charge') +
  look('PROG pin', '1C charge rate', 'the maximum charge current in your cell\'s own datasheet') + hints('A cell\'s capacity in mAh and its 1C current in mA are the same number.', 'On most of these chips, a bigger resistor gives a smaller current.') + done('Your charge current is within the cell\'s limit, and you can show the sum.')),
st('Pins: which six?', '<p>You need six GPIOs: three lights and three buttons. Some pins have a second job when the chip starts. Your layout will be easier if each light\'s pin is near its light, so expect to come back and change these.</p>' + widget('pins') +
  look('ESP32-C6 strapping pins', 'the pin table for your board or module') + done('Six pins pass, and you\'ve written them down beside the band\'s <code>BUTTON_PIN</code> and <code>LED_PIN</code> lines.')),
st('Regulator (Rev B, or if you bypass the Super Mini\'s)', '<p>The battery falls from 4.2 V to about 3 V as it empties, and the chip needs 3.0 to 3.6 V. Find a 3.3 V regulator that copes, and compare two before you choose.</p>' + widget('ldo') +
  look('dropout voltage', 'quiescent current', 'the current Espressif asks for in ' + SCH) + done('Your regulator passes, or you\'re using the Super Mini\'s own and can say what its limits are.')),
]

P3 = [
st('Set up the project', '<ol><li>In KiCad 9 or newer, make a new project called <code>status-band</code>.</li><li>Use the same net names everywhere: <code>GND</code>, <code>+3V3</code>, <code>VBAT</code> and <code>VBUS</code> for power, and names such as <code>LED_GREEN</code> and <code>BTN_GREEN</code> for signals. The reviewer reads these, and so will you in six months.</li><li>Rev A: make your own Super Mini symbol in the Symbol Editor. Name the pins <code>GPIO0</code>, <code>GPIO1</code> and so on, plus <code>5V</code>, <code>3V3</code> and <code>GND</code>. Set its value to <code>ESP32-C6-SuperMini</code>.</li><li>Rev B: look for ESP32-C6-MINI-1 in the RF_Module library. If it isn\'t there, get it from ' + a('https://github.com/espressif/kicad-libraries', "Espressif's KiCad library") + '.</li></ol>'
  '<p class="why">🤔 <strong>Why draw your own symbol?</strong> Super Mini boards come from many makers and their pins aren\'t always in the same order. Copy the labels printed on yours.</p>' + done('Your symbol\'s pins match the real board, checked one by one.')),
st('Draw the lights and buttons', '<p>Draw all three of each. Don\'t copy the Wokwi wires: draw from the brief, then compare.</p>'
  + hints('For each light, trace the loop from the GPIO all the way back to ground.', 'The code uses <code>INPUT_PULLUP</code>. So what does a pressed button have to do to its pin?', 'Buttons with four legs have two pairs that are always joined. The datasheet drawing shows which.')
  + done('Someone else could trace each light and each button without asking you.')),
st('Draw the power', '<p>This is the heart of the board. Draw the battery connector, charger, power path and switch from your block diagram. Rev B also needs the USB-C socket and the regulator.</p>'
  + look('"typical application" in your charger\'s datasheet', 'USB-C sink CC resistors (Rev B)', 'P-channel MOSFET load sharing')
  + hints('Every chip here has a "typical application" drawing in its datasheet. Start from that and ask what each part is for.', 'For the power path, list the four cases: USB in or out, switch on or off. For each one, mark which way current flows through every part.', 'A MOSFET has a diode hidden inside it. Draw it in, and check which way it points in all four cases.')
  + done('All four cases work on paper, and 5 V never touches the battery in any of them.')),
st('Rev B only: wake the module up', '<p>The Super Mini did several jobs for you without saying so. Find out what they are and draw them.</p><ul><li>What keeps the chip switched off until the power is steady?</li><li>How do you force it to accept new code after a bad upload?</li><li>What feeds the radio during a sudden burst?</li><li>Which two pins carry USB, and what sits between them and the socket?</li></ul>' + look(SCH, 'the schematic of any ESP32-C6 board')
  + hints('Look for EN (also called CHIP_PU), GPIO 8 and GPIO 9 in the checklist.', 'Big capacitors handle slow, large demands. Small ones handle fast ones. Where should each sit?') + done('You can point to the part that answers each question.')),
st('Run ERC, then show me your schematic', '<p>Run <strong>Inspect → Electrical Rules Checker</strong> first and clear its errors. ERC finds loose ends. This review looks at whether the design does its job.</p>' + widget('net')
  + '<p>Change something, export again and review again, as often as you like. It can miss things, so treat a clean review as a good sign and not as proof.</p>' + done('ERC shows 0 errors, and you\'ve either fixed or can defend everything the review asked.')),
]

P4 = [
st('Print it and play with it', '<p>Assign a footprint to every part from the datasheet of the exact part you\'ll buy. Then draw your outline at full size, print the board at 100%, and lay real parts on the paper. Wear it for an hour.</p>'
  + hints('Measure one long edge of the print with a ruler before you trust it.', 'Can you find each button without looking? Does a sleeve press one?') + done('Every part you have sits on its printed pads, and you\'ve changed at least one thing.')),
st('Place the parts', '<p>Decide these in order, because each one limits the next:</p><ol><li>The antenna end of the brain</li><li>The USB-C socket</li><li>Buttons and lights, where a finger and an eye need them</li><li>The charger and its capacitors</li><li>Everything else</li></ol>' + look('module placement in ' + LAY)
  + hints('What does the antenna want around it, on every layer?', 'Which way will the USB plug push, and what holds the socket down?', 'If a ratsnest line crosses the whole board, would a different GPIO be nearer?') + done('Everything fits inside the outline, and you can give a reason for where each big part is.')),
st('Route it', '<p>Set the design rules from Level 5 of <a href="kicad.html">Learn KiCad</a>. Route the power first, then USB, then signals. Fill both layers with ground.</p>'
  + hints('Which tracks carry the radio\'s bursts, and which only carry 5 mA?', 'Follow the ground from the charger back to the battery. Does a track cut the fill in half on the way?') + done('No ratsnest lines are left.')),
st('Run DRC, then show me your board', '<p>Clear <strong>Inspect → Design Rules Checker</strong> first. Save the board, then give me its file.</p>' + widget('pcb') + done('DRC shows 0 errors and 0 unconnected items, and you\'ve answered everything the review asked.')),
st('Review it yourself', '<p>Leave it for a day. Then check what no file can tell a reviewer:</p><ul><li>Is every chip\'s pin 1 where its datasheet says, seen from the top?</li><li>Does the battery plug\'s + match your connector\'s +? Cheap batteries often have them swapped.</li><li>Is the antenna end at the board\'s edge, clear of the battery and any metal in the case?</li><li>In the 3D view, does the USB plug fit past the edge of the case?</li><li>Can your iron reach every pad?</li><li>Do the lights match the buttons, left to right?</li></ul><p>Explain the power path out loud, or to a friend, without looking at your notes.</p>' + done('You\'ve found and fixed at least one thing. Almost every board has one.')),
]

P5 = [
st('Order it', '<ol><li>Plot the Gerbers and drill files as in Level 5 of <a href="kicad.html">Learn KiCad</a>.</li><li>Open them in the board factory\'s own viewer, and look at each layer.</li><li>Compare your smallest track, gap and hole with the factory\'s limits page.</li><li>Order the parts from the values and footprints in your schematic. Get spares of anything tiny.</li></ol>' + done('The factory\'s preview matches your 3D view, holes included.')),
st('Write your test plan before the boards arrive', '<p>Work out the order in which you\'ll power things up, so that one mistake can\'t destroy everything. For each stage, write what you\'ll measure and what you expect.</p>'
  + hints('What can you measure with no power at all?', 'What should you prove about the charger before a real battery goes near it?', 'Which parts could you leave off at first?')
  + '<p class="warn">⚠️ Connect the battery last. Before you do, check there is no short from VBAT to GND, that the charger\'s output is no more than 4.2 V, and that the plug\'s polarity is right. Stay with it for the first charge, on a surface that can\'t burn, and unplug it if the cell gets warm or swells.</p>' + done('Your plan has a measurement, an expected value and a "stop if" for each stage.')),
st('Bring it to life', '<p>Follow your plan. Then change the pin numbers at the top of the band\'s code to match your board, set <code>ONLINE_PROTOTYPE</code> to 0 and upload it. Measure the current with one light on, and compare it with your sum in Part 2.</p>' + done('All three colours work, it sleeps, it charges at the current you chose, and it lasts 12 hours.')),
st('Plan the next revision', '<p>List everything you\'d change, big and small, with the reason. Professional boards rarely work perfectly at rev A. That list is where rev B starts.</p>' + done('You have a list, and your name is on the board you\'re wearing.')),
]

MORE = '''<h2>💡 Make it harder</h2>
<ul>
<li>Use one side only, so the back sits flat against your wrist.</li>
<li>Get the bracelet board down to 36 × 24 mm.</li>
<li>Let the code read the battery voltage without draining the battery.</li>
<li>Replace the three LEDs with one addressable LED. What does it cost you in battery life when it's dark?</li>
<li>Make a flexible version that wraps round the wrist: see <a href="build-flex-pcb.html">flex PCBs</a>.</li>
</ul>'''

page('status-band-pcb.html', 'Design your own Status Band PCB', 'guide.html?p=status-band-pcb', 'Status Band PCB guide',
     'Design challenge · 🟩 PCB design',
     'You get a brief, limits and a reviewer. You draw the schematic and the board in KiCad, show your work whenever you like, and get told what works and asked about what doesn\'t. No answers unless you ask.',
     BRIEF,
     [('🧭 Part 1: Understand the job', '', P1), ('🧮 Part 2: Decide your numbers', 'Choose first, then check. Each box marks your own numbers.', P2),
      ('📐 Part 3: Draw the schematic', '', P3), ('🟩 Part 4: Lay out the board', '', P4), ('🔧 Part 5: Order it and bring it to life', '', P5)],
     MORE, 'status-band-pcb', scripts='<script src="assets/pcb-check.js"></script>')
print('steps', S.n)
