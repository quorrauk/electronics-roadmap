from b.common import *
from b.g5a_scifi import M

BUILDS = []

SKYDIVE = '<a href="https://store.steampowered.com/app/1278060/FPV.SkyDive" target="_blank" rel="noopener">FPV.SkyDive</a>'
LIFTOFF = '<a href="https://store.steampowered.com/app/1432320/Liftoff_Micro_Drones/" target="_blank" rel="noopener">Liftoff: Micro Drones</a>'

# ---------------------------------------------------------------- head-tracker
# Stage 1 of the scout drone. headToStick(), FULL_TURN and straightAhead() are the learner's to design:
# the page asks questions and gives tests, and never the answer. Keep it that way.
BUILDS.append(dict(
id='head-tracker', title='Head tracker for a drone simulator', meta=M + '19',
lede='Learn to fly a drone without owning one, then steer it by turning your head. Two thumbsticks and a motion sensor become one USB game controller for a drone simulator on your computer. The wiring and the working program are here. How the head steering should <em>feel</em> is yours to design.',
does=['Works as a USB game controller with four controls: turn, throttle, roll and pitch.', 'Hold a button and your head turns the drone. Let go and only your hands steer.', 'If the sensor comes unplugged, head steering switches itself off.', 'Shows every number in the Serial Monitor, so you can see what your design does.'],
howto_note='Time: an evening online, then a weekend with parts. Cost: £5–15 for the parts, and the simulator can be free. This is the first stage of the <a href="build-scout-drone.html">scout drone</a>, and nothing here leaves the ground.',
sim=dict(board='xiao', libs=['Adafruit MPU6050'], code='head-tracker.ino',
 parts=[('imu', 'wokwi-mpu6050', {}, 'MPU6050 motion sensor'), ('left', 'wokwi-analog-joystick', {}, 'Left thumbstick'), ('right', 'wokwi-analog-joystick', {}, 'Right thumbstick'),
  ('head', 'wokwi-pushbutton', {'color': 'blue', 'label': 'HEAD'}, 'HEAD button'), ('needle', 'wokwi-servo', {}, 'Servo (online only)')],
 wires=[('imu:VCC', 'xiao:3V3', 'red'), ('imu:GND', 'xiao:GND', 'black'), ('imu:SDA', 'xiao:D4', 'blue'), ('imu:SCL', 'xiao:D5', 'yellow'),
  ('left:VCC', 'xiao:3V3', 'red'), ('left:GND', 'xiao:GND', 'black'), ('left:HORZ', 'xiao:D0', 'green'), ('left:VERT', 'xiao:D1', 'orange'),
  ('right:VCC', 'xiao:3V3', 'red'), ('right:GND', 'xiao:GND', 'black'), ('right:HORZ', 'xiao:D2', 'green'), ('right:VERT', 'xiao:D3', 'orange'),
  ('head:1.l', 'xiao:D8', 'purple'), ('head:2.l', 'xiao:GND', 'black'),
  ('needle:PWM', 'xiao:D10', 'white'), ('needle:V+', 'xiao:5V', 'red'), ('needle:GND', 'xiao:GND', 'black')],
 see='The XIAO, a motion sensor, two thumbsticks, a HEAD button and a servo. The servo is only here online: it is a dial that shows how hard the drone is being told to turn.',
 tests=[('Your hands', '<p>Press ▶ and wait two seconds. Open the Serial Monitor. Push the <strong>left</strong> thumbstick sideways, then up and down. Do the same with the <strong>right</strong> one.</p><p class="check"><strong>✅ Done when:</strong> <code>turn</code>, <code>throttle</code>, <code>roll</code> and <code>pitch</code> each move on their own, and go back to 0 when you let go. The servo follows <code>turn</code>.</p>'),
  ('Your head', '<p>Click the motion sensor and set <strong>rotation Z</strong> to −30 °/s for about a second, then back to 0. That is a head turning right. Now hold the HEAD button.</p><p class="hint">💡 To hold a button down in Wokwi, Ctrl-click it (Cmd-click on a Mac). Click again to let go.</p><p class="check"><strong>✅ Done when:</strong> <code>head</code> reads about 30 and stays there. While HEAD is held it says <code>HEAD ON</code> and <code>turn</code> is about 42. Let go and <code>turn</code> drops to 0.</p>')]),
why=[('Adding up turns', 'heading -= (g.gyro.z - gyroBias) * 57.3 * dt;', 'The gyro doesn\'t know which way you face. It only knows how fast you are turning. Multiply that by the time since the last look and you get the small angle you just turned; add all of those up and you get the heading. The 57.3 changes radians into degrees.'),
 ('Why it keeps still first', 'gyroBias += g.gyro.z / 200;', 'A real gyro reads slightly more or less than zero when it is still. Added up over minutes, that small error becomes a big angle. So the program measures the error for a second at the start and takes it away. It can\'t remove all of it: the heading still <strong>drifts</strong> slowly.'),
 ('Hands win', 'bool headOn = sensorOK && digitalRead(HEAD_BTN) == LOW;', 'Head steering needs two things: a working sensor and your thumb on the button. Let go and it is off. The head never touches the throttle. These are safety rules, so keep them in your design.'),
 ('Noticing a broken wire', 'if (sensorOK && !sensorThere())', 'The sensor sits on a cable that can be pulled out. The program asks "are you there?" every time round. If there is no answer, it stops using the last angle rather than turning for ever.'),
 ('One small message', 'pad.send(turn, throttle, roll, pitch, 0, 0, 0, 0);', 'USB has a standard way to say "I am a game controller". Each control is a number from −127 to 127. Because it is standard, the computer needs no special driver.')],
predict='you turn your head at 60 °/s for half a second. What does <code>head</code> read, and what does the program do with it while HEAD is not held? (30°, and nothing.)',
yours=[('✏️ Your design: make it feel right', '<p>The program steers, but badly. Find the part between <strong>YOUR DESIGN STARTS HERE</strong> and <strong>ENDS HERE</strong>. There are three questions, and no answers on this page.</p>'
  '<ol><li><strong>How far should you turn your head before anything happens, and why not zero?</strong> And how far for a full turn of the stick? Remember that you still have to see the screen. Work in <code>headToStick()</code>.</li>'
  '<li><strong>What should the drone do if you sneeze, or look down at your hands?</strong> Work in <code>headToStick()</code>, or anywhere else you need.</li>'
  '<li><strong>Heading drifts. How will you reset "straight ahead" while you are flying?</strong> Work in <code>straightAhead()</code>. Pin D9 is spare.</li></ol>'
  '<p>For each one, write down what you want to happen before you write any code. A sketch of stick against head angle helps a lot with the first.</p>'
  '<p class="check"><strong>✅ Done when:</strong> You can say what you chose and why. Show Claude the sketch or the code and ask "here\'s my design, what do you think?". You\'ll get what works and some questions, and an answer only if you ask for one.</p>'),
 ('Test your design', '<p>Try these in Wokwi. They check that your design does what <em>you</em> said it should.</p>' + table(['Do this', 'Ask yourself'], [
   ['Give the head a tiny turn, 2 or 3 degrees, with HEAD held', 'Is this what you wanted for someone just sitting still?'],
   ['Turn slowly from left to right and watch <code>turn</code>', 'Are there any sudden jumps? Did you mean them?'],
   ['Set rotation Z to a big number for a moment, then back', 'What did the drone do? Is that right for a sneeze?'],
   ['Leave rotation Z at −1 °/s for a minute, to act out drift', 'Can you get straight ahead back without letting go of the thumbsticks for long?'],
   ['Turn your head right round, past your full stick', 'Does <code>turn</code> stay between −127 and 127?']])
  + '<p class="check"><strong>✅ Done when:</strong> Every row does what you wrote down.</p>')],
parts=[('🧠 XIAO ESP32-S3', 'A small computer board with a USB socket the program can control.', 'It can pretend to be a game controller. Many boards can\'t.', '1', 'you have one'),
 ('🧭 MPU6050 motion sensor board', 'Measures how fast it is being turned.', 'It rides on your goggles, cap or headphones and feels your head move.', '1', '£2–5'),
 ('🕹️ KY-023 thumbstick module', 'Two variable resistors under one stick. Each gives a voltage that follows the stick.', 'Your hands\' four controls: turn and throttle on the left, roll and pitch on the right.', '2', '£3–5 for two'),
 ('🔘 Push button', 'Joins two wires while you press it.', 'The HEAD button. Holding it lets your head steer.', '1', 'pence (get two: you may want another)'),
 ('🔌 USB-C data cable', 'Carries power and data.', 'Powers the build, so there is no battery. A charge-only cable won\'t work.', '1', 'you have one'),
 ('🧵 Thin 4-wire cable, under 1 m', 'Four wires in one flexible jacket.', 'Joins the sensor on your head to the board in your hands.', '1', '£1–2')],
buy_note='Leave the servo out: it is only for Wokwi. Prices are rough UK guesses, so check before you buy.',
upload_check='With <code>ONLINE_PROTOTYPE</code> still at 1, the Serial Monitor shows the same lines as in Wokwi.',
wire_note='<p class="hint">💡 Skip the three servo wires. On a KY-023 the pins are marked differently: <strong>+5V</strong> is VCC, <strong>VRx</strong> is HORZ and <strong>VRy</strong> is VERT. Connect its "+5V" pin to <strong>3V3</strong>, not 5V: the XIAO\'s pins can only take 3.3 V.</p><p class="hint">💡 Lay the MPU6050 flat with its chip facing up, or left and right will be swapped.</p>',
wire_check='Turn the sensor to the right by hand and <code>head</code> goes up. Leave it still for a minute and see how far it drifts: write that number down for your design.',
real=[('Turn it into a game controller', ol(['Near the top, change <code>#define ONLINE_PROTOTYPE 1</code> to <code>0</code>.',
   'Set <strong>Tools → USB Mode → USB-OTG (TinyUSB)</strong>. Leave <strong>USB CDC On Boot</strong> enabled.',
   'Upload. If the next upload can\'t find the board, hold <strong>B</strong>, tap <strong>R</strong>, let go of B and choose the port again. That is normal in this mode.',
   'On Windows, press the Windows key and R, type <code>joy.cpl</code> and press Enter. Choose the new controller and click <strong>Properties</strong>.'])
   + '<p class="check"><strong>✅ Done when:</strong> The cross and bars in that window follow both thumbsticks. Hold HEAD and turn the sensor: the left-right control moves too.</p>'),
 ('Set up a simulator', f'<p>{SKYDIVE} is free to start and {LIFTOFF} costs about $16 (check the UK price in Steam). Start with the free one. In its controller settings, run the calibration and match the controls: left stick is throttle (up and down) and turn, right stick is pitch and roll. If something moves backwards, use the simulator\'s invert or reverse setting.</p>'
   '<p class="hint">💡 This controller hasn\'t been tried in either simulator yet. If one won\'t accept it, try the other.</p>'
   '<p class="check"><strong>✅ Done when:</strong> On the simulator\'s controller screen, all four controls move the right way and rest in the middle.</p>'),
 ('Fly with your hands first', '<p>Leave the HEAD button alone. Choose the self-levelling mode (often called Angle or Level). Then practise in this order:</p>' + ol(['Hover at head height for 30 seconds.', 'Fly forwards, stop, and come back.', 'Fly a square, turning at each corner.', 'Land on a spot you chose.'])
   + '<p>A thumbstick springs back to the middle, so the throttle rests at half. A real drone controller doesn\'t do that. Expect it to feel different later.</p>'
   '<p class="check"><strong>✅ Done when:</strong> You can hover, circle a room and land ten times in a row.</p>')],
partB='🔧 Part B: Make it real, and learn to fly',
build=[('Wear the sensor', ol(['Fix the sensor to something that moves with your head: goggles, a cap or a headphone band. Use tape or a printed clip, not glue, until you like the position.', 'Keep it flat when you look straight ahead.', 'Run the cable down your back or shoulder, with enough slack to look both ways. Cover any bare joints.', 'Put the thumbsticks and the HEAD button in a box you can hold. The button goes under a finger that isn\'t busy.'])
   + '<p class="check"><strong>✅ Done when:</strong> You can look left and right without the cable pulling, and hold HEAD without letting go of a stick.</p>'),
 ('Fly with your head', '<p>Hover first. Then hold HEAD and turn a little. Fly the same square, turning the corners with your head.</p><p>Now go back to your three design questions. Something that seemed right in Wokwi will probably feel wrong here. Change one thing at a time and write down what you changed.</p>'
   '<p class="check"><strong>✅ Done when:</strong> You can fly the square both ways and say which corners were better, hands or head.</p>'),
 ('Break it on purpose', '<p>While hovering in the simulator with HEAD held, pull out the sensor cable. Then let go of HEAD while your head is turned.</p><p class="check"><strong>✅ Done when:</strong> Both times the drone stops turning straight away and your hands still fly it.</p>')],
safety=['The cable joins your head to your computer. Use a connector that pulls apart easily, and take the sensor off before you stand up.', 'Stop if you feel sick. A moving picture can do that, and pushing on makes it worse. Take a break every 15 minutes or so.', 'This controls a <strong>simulator only</strong>. Don\'t connect it to a real drone: that needs its own tests and a way to stop the motors.', 'It runs from USB, so there is no lithium battery to charge.'],
more=['Tilt your head to roll the drone, using the angle code from the <a href="build-flight-goggles.html">flight goggles</a>.', 'Log every flight: time, crashes and what you changed.', 'Use the same controller for other games that accept a gamepad.', 'Next stage: a small ready-made drone with live video. See <a href="build-goggles-flight.html">first flights through goggles</a>.'],
challenges=['Measure the drift over ten minutes and plot it. Is it steady?', 'Make the change from hands to head so smooth that a friend watching the screen can\'t tell when you pressed the button.'],
))
