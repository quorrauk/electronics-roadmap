from b.common import *

# The Status Band with an "are you OK?" check-in (Steveland, 23 Dec 2026): a bracelet asks, a necklace answers.
# tests/checkin.test.mjs plays both bands through silence, lost links and accidental presses.
MEANING = table(['Check-in light', 'Buzz', 'It means'], [
    ['Slow <strong>purple</strong>', 'one tick', 'Your question or answer is on its way'],
    ['Slow <strong>blue</strong>', 'two buzzes, every 5 s', 'You\'re being asked "are you OK?"'],
    ['Steady <strong>green</strong>, 10 s', 'one short', 'They answered <strong>I\'m OK</strong>'],
    ['Slow <strong>yellow</strong>, 10 s', 'two short', 'They answered <strong>Come over</strong>'],
    ['Fast flashing <strong>red</strong>', 'four long, every 5 s', 'They answered <strong>Not OK</strong>. It keeps going until you hold ASK'],
    ['<strong>White</strong> double blinks', 'six quick, then two every 5 s', '<strong>No answer</strong>, or no radio link. Go and look'],
    ['Dark', 'none', 'Nothing to report. It <strong>never</strong> means OK']])

WATER = ('Keep it out of the water', '''<p><strong>Don't wear this bracelet in a hot tub, pool, bath or shower.</strong> There are three separate reasons:</p>
<ul><li><strong>The radio stops working.</strong> Water soaks up 2.4 GHz radio. In <a href="https://www.mdpi.com/1424-8220/12/4/4237" target="_blank" rel="noopener">a test in a swimming pool</a>, two 2.4 GHz radios lost nearly every message once they were 18 cm apart. A wrist under the water can't be relied on to reach another room.</li>
<li><strong>Water gets in.</strong> A printed pod has gaps between its layers, button holes and a USB slot. Hot, treated water on a lithium battery and bare joints can short them.</li>
<li><strong>Heat.</strong> Hot tubs run at up to 40 °C. That's hard on a small battery, and a battery that warm shouldn't go straight on charge.</li></ul>
<p>Do this instead:</p>
<ol><li>Buy a <strong>clear waterproof phone pouch</strong> rated IPX8. Test it first: seal a dry tissue inside, hold it under water for 30 minutes, and check the tissue is still dry.</li>
<li>Seal the band inside. You can press the buttons and see the light through the clear film, and radio passes through it.</li>
<li>Hang it at the side of the tub, <strong>above the water, within reach and in the shade</strong>. The pouch is there for splashes and steam, not for swimming.</li>
<li>Prop it so the motor rattles against something hard, because you won't feel it on your wrist.</li>
<li>Afterwards, dry the pouch before you open it, and let the band cool to room temperature before charging.</li></ol>
<p>If the necklace wearer is the one in the water, do the same with the necklace.</p>
<p class="check"><strong>✅ Done when:</strong> From where you sit in the tub, you can hold ASK through the pouch and get an answer from the room the other person will be in, with the doors shut.</p>''')

BUILDS = [dict(
id='status-checkin', title='Status Band check-in: "are you OK?"', meta='⌚ Wearables · side quest after Step 11',
lede='Two Status Bands that can talk to each other. Hold ASK on your bracelet, and your partner\'s or friend\'s necklace glows blue and buzzes. They hold green for "I\'m OK" or red for "not OK", and the answer lights up on your wrist. If nobody answers, or the radio can\'t get through, it tells you that too.',
does=['Hold <strong>ASK</strong>: the other band glows blue and buzzes until its wearer answers.',
      'They hold <strong>green</strong> (I\'m OK), <strong>yellow</strong> (come over) or <strong>red</strong> (not OK, flashing). You choose the words, colours and patterns.',
      'No answer in 30 seconds, or no radio link: white double blinks. Silence never looks like "OK".',
      'With no question waiting, the three buttons work as a normal <a href="scene-colour.html">Status Band</a>.',
      'Both bands are the same, so either person can ask.'],
howto_note='Time: an evening online, then 2 weekends for a pair. Cost: about £50–60 for two. It\'s a convenience, not a safety device: it doesn\'t replace staying within sight or earshot of someone who might need help.',
sim=dict(board='c6', libs=['Adafruit NeoPixel'], code='status-checkin.ino',
 parts=[('ask', 'wokwi-pushbutton', {'color': 'blue', 'label': 'ASK'}, 'Bracelet\'s ASK button'),
        ('lights', 'wokwi-led-ring', {'pixels': '2'}, 'Check-in lights (bracelet\'s, necklace\'s)'),
        ('link', 'wokwi-slide-switch', {}, 'LINK switch'),
        ('green', 'wokwi-pushbutton', {'color': 'green', 'label': 'GREEN'}, 'Necklace\'s green button'),
        ('yellow', 'wokwi-pushbutton', {'color': 'yellow', 'label': 'YELLOW'}, 'Necklace\'s yellow button'),
        ('red', 'wokwi-pushbutton', {'color': 'red', 'label': 'RED'}, 'Necklace\'s red button'),
        ('r1', 'wokwi-resistor', {'value': '270'}, '270 Ω resistor'), ('r2', 'wokwi-resistor', {'value': '270'}, '270 Ω resistor'), ('r3', 'wokwi-resistor', {'value': '330'}, '330 Ω resistor'),
        ('s1', 'wokwi-led', {'color': 'green'}, 'Green status LED'), ('s2', 'wokwi-led', {'color': 'yellow'}, 'Yellow status LED'), ('s3', 'wokwi-led', {'color': 'red'}, 'Red status LED'),
        ('r4', 'wokwi-resistor', {'value': '220'}, '220 Ω resistor'), ('r5', 'wokwi-resistor', {'value': '220'}, '220 Ω resistor'), ('m1', 'wokwi-led', {'color': 'orange'}, 'Bracelet\'s motor (an LED online)'),
        ('m2', 'wokwi-led', {'color': 'orange'}, 'Necklace\'s motor (an LED online)')],
 wires=[('ask:1.l', 'esp:18', 'blue'), ('ask:2.l', 'esp:GND.1', 'black'),
        ('green:1.l', 'esp:0', 'green'), ('green:2.l', 'esp:GND.1', 'black'), ('yellow:1.l', 'esp:1', 'gold'), ('yellow:2.l', 'esp:GND.1', 'black'), ('red:1.l', 'esp:2', 'red'), ('red:2.l', 'esp:GND.1', 'black'),
        ('esp:3', 'r1:1', 'green'), ('r1:2', 's1:A', 'green'), ('s1:C', 'esp:GND.1', 'black'),
        ('esp:6', 'r2:1', 'gold'), ('r2:2', 's2:A', 'gold'), ('s2:C', 'esp:GND.1', 'black'),
        ('esp:7', 'r3:1', 'red'), ('r3:2', 's3:A', 'red'), ('s3:C', 'esp:GND.1', 'black'),
        ('lights:DIN', 'esp:19', 'purple'), ('lights:VCC', 'esp:5V', 'red'), ('lights:GND', 'esp:GND.1', 'black'),
        ('esp:20', 'r4:1', 'orange'), ('r4:2', 'm1:A', 'orange'), ('m1:C', 'esp:GND.1', 'black'),
        ('esp:21', 'r5:1', 'orange'), ('r5:2', 'm2:A', 'orange'), ('m2:C', 'esp:GND.1', 'black'),
        ('link:2', 'esp:22', 'white'), ('link:1', 'esp:GND.1', 'black')],
 see='You see the board, four buttons, three status LEDs, two orange LEDs (the motors), a ring of two check-in lights and a LINK switch. Wokwi runs one board, so this one plays <strong>both</strong> bands: the bracelet has ASK, one light and one motor, and the necklace has the rest.',
 tests=[('Ask, and answer "I\'m OK"', '<p>Press ▶. Click and <strong>hold</strong> ASK for a second. Then hold GREEN for a second.</p><p class="check"><strong>✅ Done when:</strong> The necklace\'s light pulses blue and its motor LED flashes twice. After you answer, the bracelet\'s light goes steady green for 10 seconds, then dark. If you see "NO LINK" instead, slide the LINK switch the other way and try again.</p>'),
  ('Answer "not OK"', '<p>Hold ASK, then hold RED.</p><p class="check"><strong>✅ Done when:</strong> The bracelet flashes red and keeps going. Hold ASK to clear it.</p>'),
  ('Don\'t answer', '<p>Hold ASK and then do nothing for 30 seconds.</p><p class="check"><strong>✅ Done when:</strong> The bracelet blinks <strong>white</strong> and the Serial Monitor says <code>NO ANSWER. Go and look.</code> It stays until you hold ASK to clear it.</p>'),
  ('Break the link', '<p>Slide LINK across and hold ASK.</p><p class="check"><strong>✅ Done when:</strong> Within 5 seconds the bracelet blinks white with <code>NO LINK</code>. It never shows green.</p>'),
  ('Use it as a Status Band', '<p>Slide LINK back. Hold ASK, answer it, and wait 3 seconds. Then hold GREEN again.</p><p class="check"><strong>✅ Done when:</strong> With no question waiting, the green <em>status</em> LED lights and the bracelet shows nothing. Holding green again switches it off.</p>'),
  ('Learn the lights', '<p>This is everything the check-in light can say:</p>' + MEANING + '<p class="check"><strong>✅ Done when:</strong> You can say what white means without looking, and why it isn\'t just "off".</p>')]),
why=[('Why a separate check-in light?', '', 'Your status light already uses green for "happy to chat". If the same light also showed "I\'m OK", you couldn\'t tell which one you were looking at. The check-in light is one extra LED that can be any colour, and it stays dark when there\'s nothing to report.'),
 ('Change the answers here', 'const Answer ANSWERS[3] = {\n  { "I\'M OK",     0, 160, 0, STEADY,     false },\n  { "COME OVER", 170, 90, 0, SLOW_PULSE, false },\n  { "NOT OK",    255, 0, 0, FLASH,      true  },\n};', 'One line per button: the words, how much red, green and blue (0 to 255), the pattern, and whether it\'s <strong>urgent</strong>. An urgent answer keeps flashing and buzzing until it\'s cleared. The radio only sends the answer\'s position in this list, so upload the same list to both bands. Give each answer its own pattern as well as its own colour, so it still works for someone who can\'t tell red from green. Keep white double blinks for "no answer".'),
 ('Two receipts, not one', 'if (p.kind == GOT_ASK && ...) b.asking = WAITING;', 'The other band replies twice. The first message comes from the <em>band</em>: "the question arrived". The second comes from the <em>person</em>. That\'s how your bracelet can tell "no radio link" from "nobody answered". Only the person\'s answer can turn it green.'),
 ('Repeat until received', 'if (b.asking == SENDING && now - b.askSentAt >= RESEND_MS) { ...send(me, ASK, 0, b.myQuestion); }', 'Radio messages get lost. So the question repeats four times a second until its receipt comes back, for up to 5 seconds. The answer does the same.'),
 ('Old answers can\'t count', 'b.myQuestion = random(1, 65536);', 'Every question gets a new random number, and an answer must carry the same number. A late "I\'m OK" to an earlier question doesn\'t match, so it\'s ignored.'),
 ('"OK" expires, "not OK" doesn\'t', 'bool keepSending = b.replying == REPLYING || (b.replying == NOT_DELIVERED && ANSWERS[b.myAnswer].urgent);', 'If the link is down, an "I\'m OK" stops being sent after 5 seconds, because it may not be true by the time it arrives. A "not OK" keeps trying for as long as it takes. When you can\'t be sure, being told "not OK" wrongly is the safer mistake.'),
 ('Holding a button already? That isn\'t an answer', 'b.acted[i] = b.downSince[i] != 0;', 'Imagine you\'re holding green to change your status at the moment a question arrives. Without this line, the band would answer "I\'m OK" for you. A button that was already down has to be let go and held again.'),
 ('Never stop the program', 'void runMotor(Band &b) { ... millis() - b.buzzAt ... }', 'There\'s no long <code>delay()</code> for the buzzes or blinks. Each time round the loop, the code checks the clock and works out whether the motor should be on now. So the band can still hear the radio in the middle of a buzz.'),
 ('A queue for the radio', 'xQueueSend(inbox, &p, 0);', 'On the real board, messages arrive in a separate task that interrupts your program. It only drops each message in a queue, and <code>loop()</code> picks it up when it\'s ready, so the two never change the same variable at once.')],
predict='the bracelet asks, and the necklace\'s battery is flat. What does the bracelet show, and after how long? (White double blinks after 5 seconds: no receipt, so no link.)',
partB_note='Everything here is for <strong>one</strong> band. Make two the same: one bracelet and one necklace.',
parts=[('🧠 ESP32-C6 Super Mini', 'The same board as the Status Band.', 'It has the 2.4 GHz radio built in, and the two boards talk directly over ESP-NOW, with no Wi-Fi network or phone.', '2', '£4–6 each'),
 ('💡 Status LEDs, resistors and buttons', 'Per band: yellow-green, yellow and red 3 mm frosted LEDs, 270 Ω, 270 Ω and 330 Ω resistors, and three 6 mm buttons.', 'The normal Status Band part.', '2 sets', '£2'),
 ('🔘 One more 6 mm button per band, with a taller cap', 'ASK.', 'It should feel different from the other three, so you can find it without looking.', '2', 'pennies'),
 ('🌈 One WS2812B LED per band, on a small round board', 'The check-in light. One pin sets its colour.', 'It can be any colour, so the answers can be whatever you choose. Buy it on a mini board, which already has its capacitor.', '2', '£1'),
 ('📳 10 mm coin vibration motor, AO3400 MOSFET, 1N4148 diode, 1 kΩ and 100 kΩ resistors', 'The buzz, and the parts that switch it.', 'It\'s how the necklace wearer notices the question. A pin can\'t supply a motor\'s current, so the MOSFET switches it. The diode absorbs the motor\'s voltage spike as it stops.', '2 sets', '£4'),
 ('🔋 3.7 V 500 mAh LiPo with protection', 'About 5 × 30 × 35 mm (size 503035).', 'The Status Band\'s 150 mAh cell is too small here: listening for questions uses far more power than sleeping does. The sum is in the battery step.', '2', '£5 each'),
 ('🔌 100 mA USB-C LiPo charger board (MCP73831 type) and slide switch', 'The same as the Status Band.', '100 mA is gentle for a 500 mAh cell. A full charge takes 6 hours or so. Don\'t use a standard 1 A TP4056 module.', '2 sets', '£6–8 each'),
 ('🪡 Strap for the bracelet, cord with a breakaway clasp for the necklace', '', 'The clasp opens if the cord gets caught, so it can\'t pull tight.', '1 of each', '£5'),
 ('💧 Clear waterproof phone pouch, IPX8', '', 'Only if one of you will be near water. See Part C.', '1', '£5')],
upload_check='You\'ve set <code>ONLINE_PROTOTYPE</code> to <strong>0</strong>, uploaded the same code to <strong>both</strong> boards, and each one says <code>Ready</code>. Change <code>PAIR_ID</code> to your own number first, the same on both.',
real_wires_intro='This is the circuit for one real band. It has all four buttons, one check-in light and one motor. The LINK switch and the second light and motor were only for the simulation.',
real_wires=[['C6 <strong>GPIO 0</strong>', 'green button → GND'], ['C6 <strong>GPIO 1</strong>', 'yellow button → GND'], ['C6 <strong>GPIO 2</strong>', 'red button → GND'], ['C6 <strong>GPIO 18</strong>', 'ASK button → GND'],
 ['C6 <strong>GPIO 3</strong>', '270 Ω → green LED long leg; short leg → GND'], ['C6 <strong>GPIO 6</strong>', '270 Ω → yellow LED long leg; short leg → GND'], ['C6 <strong>GPIO 7</strong>', '330 Ω → red LED long leg; short leg → GND'],
 ['C6 <strong>GPIO 19</strong>', 'check-in light <strong>DIN</strong>'], ['C6 <strong>5V</strong>', 'check-in light <strong>VCC</strong> (its GND → GND)'],
 ['C6 <strong>GPIO 20</strong>', '1 kΩ → MOSFET <strong>gate</strong>; also 100 kΩ from the gate → GND'], ['MOSFET <strong>source</strong>', 'GND'], ['MOSFET <strong>drain</strong>', 'motor −'], ['C6 <strong>3V3</strong>', 'motor +'],
 ['1N4148 across the motor', 'stripe to motor +, other end to motor −']],
wire_check='On USB power, holding ASK on one board makes the other glow blue and buzz, and the answer comes back.',
real=[('Test the link where you\'ll use it', '<p>Put one band in each place you\'ll really be, with the doors shut. Ask 20 times and count the answers that come back. Then switch the other band off and ask again.</p><p class="check"><strong>✅ Done when:</strong> All 20 get through, and with the other band off you see white within 5 seconds. If some fail, move closer. Thick walls, foil-backed insulation and bodies all block 2.4 GHz.</p>'),
 ('Add the battery and work out how long it lasts', '''<p>Wire the charger, battery and switch as in <a href="scene-colour.html">the Status Band build</a>, with the 500 mAh cell. Turn the band <strong>off</strong> before plugging USB into the C6 itself.</p>
<p>The plain Status Band sleeps between presses. This one can't, because a sleeping radio wouldn't hear the question. Espressif's datasheet gives about <strong>78 mA</strong> while the C6 listens. Allow 100 mA for everything.</p>
<p><strong>Hours ≈ battery mAh × 0.8 ÷ mA.</strong> Work it out for 150 mAh and for 500 mAh.</p>
<details class="sc-why"><summary>Check your answers</summary><p>150 × 0.8 ÷ 100 = 1.2 hours. 500 × 0.8 ÷ 100 = 4 hours: enough for an evening. For a whole day as a plain Status Band, upload that build's code instead: the same buttons and LEDs work with it.</p></details>
<p class="check"><strong>✅ Done when:</strong> You've measured the real current with your multimeter in series, and your sum covers the evening.</p>'''),
 ('Agree what it means', '<p>Before you use it, agree together: what each colour means, that white means <strong>go and look</strong>, and that "not OK" means go straight away.</p><p>If someone feels faint or unwell, they may not be able to press anything. So treat no answer as seriously as "not OK".</p><p class="check"><strong>✅ Done when:</strong> You\'ve both tried every answer, and each of you can find your buttons without looking.</p>')],
build=[('Make the bracelet and the necklace', '''<p>Follow Part C (bracelet) and Part D (pendant) of <a href="scene-colour.html">the Status Band build</a>, with these changes:</p>
<ul><li><strong>Bigger pod.</strong> Stack your real parts and measure them first. The 500 mAh cell is about 30 × 35 × 5 mm, so expect a pod around 46 × 36 × 20 mm, and a pendant about 50 mm across.</li>
<li><strong>ASK</strong> goes on its own side, away from the three colours.</li>
<li><strong>Check-in light</strong> goes at the opposite end from the status LEDs, behind its own frosted window, so nobody mixes them up.</li>
<li><strong>Motor</strong> glued flat to the inside of the back, where it touches your wrist or chest.</li></ul>
<p class="check"><strong>✅ Done when:</strong> With your eyes shut, you feel the question arrive and can answer it.</p>'''), WATER],
safety=['It\'s a convenience, not a safety device. It can\'t tell that someone has fainted or slipped. In a hot tub, someone should stay within sight or earshot, and <a href="https://www.cdc.gov/healthywater/swimming/swimmers/hot-tub-user-information.html" target="_blank" rel="noopener">health advice</a> is to keep the water at 40 °C or below and not to drink alcohol.',
 'White, or no light at all, means you don\'t know. Go and look.',
 'Never put either band under water, and never charge one that\'s wet or still warm. If water gets in, switch it off, don\'t charge it again, and take the battery to a recycling point.'] + LIPO + WEARABLE[:1] + ['The necklace needs a <strong>breakaway clasp</strong>.'],
more=['<strong>Low-battery warning:</strong> measure the battery through two 100 kΩ resistors and warn both bands before it runs out.',
 '<strong>Longer battery life:</strong> look up ESP-NOW\'s <em>wake window</em>. The radio listens for part of each second, so the band lasts longer but questions take a little longer to arrive.',
 '<strong>Private messages:</strong> ESP-NOW can encrypt between two known boards. As built, anyone nearby with the same code and <code>PAIR_ID</code> could read or send a check-in.',
 '<strong>One circuit board:</strong> add the ASK button, the light and the motor to your own Status Band PCB.'],
challenges=['Make the bracelet ask by itself every 15 minutes until you switch that off.', 'Let the necklace wearer send "not OK" without being asked, and make sure a bump can\'t trigger it.'],
)]
