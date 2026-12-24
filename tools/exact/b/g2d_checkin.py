from b.common import *
from math import asin, cos, hypot, sin, sqrt

# Scene jewels (Steveland, 23 Dec 2026): a round bracelet and a droplet necklace that show a scene colour and check in.
# "All you do is press it or hold it. No extra." Both hold the same electronics.
# tests/checkin.test.mjs plays both through silence, lost links and accidental presses.

# ---- Sizes in mm: the drawings and the numbers in the text come from these ----
WALL = 2
ROUND_R = 19.5                # inside radius of the bracelet
DROP_R, DROP_TIP = 18, 2.1    # inside radius of the droplet, and how far up its point is (x radius)
CELL, BOARD, MOTOR = (20, 31), (17.8, 21), 10
LAYERS = [('Back', 1.5, '#64748b'), ('Battery', 6, '#f59e0b'), ('Foam', 0.5, '#94a3b8'), ('Board, motor and slide switch', 4.5, '#22c55e'), ('Small carrier board with the light', 1, '#a78bfa'), ('Push switch', 4.3, '#e2e8f0'), ('Clear gem', 2.5, '#38bdf8')]
DEEP = sum(l[1] for l in LAYERS)

def half_width(shape, y):
    """Half the inside width at height y above the centre."""
    r = ROUND_R if shape == 'round' else DROP_R
    if shape == 'drop' and y > r / DROP_TIP:
        return (DROP_TIP * r - y) / sqrt(DROP_TIP ** 2 - 1)
    return sqrt(max(0, r * r - y * y))

def layout(shape):
    """Part name -> (x0, y0, x1, y1). Checked here, so a part that doesn't fit stops the build."""
    top = shape == 'drop'
    cell_y = -13.6 if top else -CELL[1] / 2
    board_y = -(sqrt((DROP_R if top else ROUND_R) ** 2 - (BOARD[0] / 2) ** 2)) + 0.4
    mx, my = -3, board_y + BOARD[1] + MOTOR / 2 + 0.3
    parts = {'cell': (-CELL[0] / 2, cell_y, CELL[0] / 2, cell_y + CELL[1]),
             'board': (-BOARD[0] / 2, board_y, BOARD[0] / 2, board_y + BOARD[1]),
             'motor': (mx - MOTOR / 2, my - MOTOR / 2, mx + MOTOR / 2, my + MOTOR / 2),
             'slide': (3.5, my - 3, 7.5, my + 5.5 if not top else my + 5.5)}
    for name, (x0, y0, x1, y1) in parts.items():
        if name == 'motor':
            continue                    # round: checked below
        for y in (y0, y1):
            if max(abs(x0), abs(x1)) > half_width(shape, y):
                raise SystemExit(f'{shape}: the {name} does not fit')
    r = ROUND_R if not top else DROP_R
    if hypot(mx, my) + MOTOR / 2 > r and not (top and all(abs(mx) + sqrt(max(0, 25 - (y - my) ** 2)) <= half_width(shape, y) for y in [my + k / 2 for k in range(-10, 11)])):
        raise SystemExit(f'{shape}: the motor does not fit')
    return parts

def outline(shape, grow):
    if shape == 'round':
        r = ROUND_R + grow
        return f'M{-r:.1f},0 a{r},{r} 0 1 0 {2 * r},0 a{r},{r} 0 1 0 {-2 * r},0 Z'
    r = DROP_R + grow
    a = asin(1 / DROP_TIP)
    x, y, tip = r * cos(a), r * sin(a), DROP_TIP * r
    k = 0.9                             # the point is rounded off
    return f'M{-x:.1f},{-y:.1f} A{r},{r} 0 1 0 {x:.1f},{-y:.1f} L{x * (1 - k):.1f},{-(y + (tip - y) * k):.1f} Q0,{-tip:.1f} {-x * (1 - k):.1f},{-(y + (tip - y) * k):.1f} Z'

def size(shape):
    if shape == 'round':
        return 2 * (ROUND_R + WALL), 2 * (ROUND_R + WALL)
    r = DROP_R + WALL
    return 2 * r, r + DROP_TIP * r * 0.955

def drawing():
    """Front views and a side view, all at one scale (viewBox units are mm)."""
    out = ['<svg viewBox="0 0 112 104" role="img" aria-label="The round bracelet and droplet necklace drawn to scale, with the parts inside" style="width:100%;max-width:560px;display:block;margin:0 auto" font-family="system-ui,sans-serif" font-size="3.2" fill="currentColor">']
    for shape, cx, cy in (('round', 27, 48), ('drop', 82, 48)):
        P = layout(shape)
        def rect(n, fill, dash=''):
            x0, y0, x1, y1 = P[n]
            return f'<rect x="{x0:.1f}" y="{-y1:.1f}" width="{x1 - x0:.1f}" height="{y1 - y0:.1f}" rx="1" fill="{fill}" fill-opacity="0.25" stroke="{fill}" stroke-width="0.4"{dash}/>'
        x0, y0, x1, y1 = P['motor']
        out.append(f'<g transform="translate({cx},{cy})"><path d="{outline(shape, WALL)}" fill="#0b1220" stroke="#94a3b8" stroke-width="0.6"/><path d="{outline(shape, 0)}" fill="#38bdf8" fill-opacity="0.12" stroke="#38bdf8" stroke-width="0.3"/>'
                   + rect('cell', '#f59e0b', ' stroke-dasharray="1.2 0.8"') + rect('board', '#22c55e') + rect('slide', '#94a3b8')
                   + f'<circle cx="{(x0 + x1) / 2:.1f}" cy="{-(y0 + y1) / 2:.1f}" r="5" fill="#f472b6" fill-opacity="0.3" stroke="#f472b6" stroke-width="0.4"/>'
                   + '<rect x="-3" y="-3" width="6" height="6" rx="0.6" fill="#e2e8f0" fill-opacity="0.8"/><circle r="1.7" fill="#0b1220"/><rect x="5" y="-2.5" width="5" height="5" rx="0.6" fill="#a78bfa"/></g>')
        w, h = size(shape)
        label = 'Bracelet' if shape == 'round' else 'Necklace'
        out.append(f'<text x="{cx}" y="74" text-anchor="middle">{label}: {w:.0f} {"mm across" if shape == "round" else f"× {h:.0f} mm"}</text>')
    y = 101
    x = 8
    for name, t, col in LAYERS:          # the side view, lying on its back
        y -= t
        out.append(f'<rect x="{x}" y="{y:.1f}" width="39" height="{t}" fill="{col}" fill-opacity="0.55" stroke="#0b1220" stroke-width="0.2"/>')
    out.append(f'<text x="{x + 19.5}" y="{y - 1.5:.1f}" text-anchor="middle">Side: about {DEEP:.0f} mm thick</text>')
    out.append('<g font-size="2.7">')
    key = [('#f59e0b', 'Battery, at the back (dashed)'), ('#22c55e', 'XIAO board, USB at the bottom'), ('#f472b6', 'Vibration motor'), ('#94a3b8', 'Slide switch, for storage'), ('#e2e8f0', 'Push switch, under the middle'), ('#a78bfa', 'Light')]
    for i, (col, t) in enumerate(key):
        out.append(f'<rect x="56" y="{81 + i * 3.9:.1f}" width="2.6" height="2.6" fill="{col}"/><text x="60" y="{83.3 + i * 3.9:.1f}">{t}</text>')
    out.append('</g></svg>')
    return ''.join(out)

RW, RH = size('round'); DW, DH = size('drop')

MEANING = table(['Light', 'Buzz', 'It means'], [
    ['<strong>Still</strong>, any colour', 'none', 'The wearer\'s own scene colour. It\'s <strong>never</strong> an answer'],
    ['Pulsing <strong>purple</strong>', 'a tick for a press', 'Your question or answer is on its way'],
    ['Pulsing <strong>blue</strong> (necklace)', 'two buzzes, every 5 s', 'You\'re being asked "are you OK?"'],
    ['Pulsing <strong>green</strong>', 'one short', '<strong>I\'m OK</strong>. The bracelet shows it for 10 s, the necklace for 5 s'],
    ['Fast flashing <strong>red</strong>', 'four long, every 5 s', '<strong>Not OK</strong>. The bracelet keeps going until you hold it'],
    ['<strong>White</strong> double blinks', 'six quick, then two every 5 s', '<strong>No answer</strong>, or no radio link. Go and look'],
    ['Slow <strong>rainbow</strong>', 'none', 'Settings are open, and check-ins are off'],
    ['Dark', 'none', 'No scene colour chosen. It <strong>never</strong> means OK']])

GESTURES = table(['', 'Bracelet', 'Necklace'], [
    ['<strong>Press</strong>', 'Ask "are you OK?"', 'Answer "I\'m OK"'],
    ['<strong>Hold</strong> 1.5 s', 'Clear a red or white light. Otherwise, switch to "Not now"', '<strong>Not OK</strong>, at any time, asked or not'],
    ['<strong>Double press</strong>, then press to step through', 'Choose your scene colour', 'Choose your scene colour']])

WATER = ('Keep it out of the water', '''<p><strong>Don\'t wear either jewel in a hot tub, pool, bath or shower.</strong> There are three separate reasons:</p>
<ul><li><strong>The radio stops working.</strong> Water soaks up 2.4 GHz radio. In <a href="https://www.mdpi.com/1424-8220/12/4/4237" target="_blank" rel="noopener">a test in a swimming pool</a>, two 2.4 GHz radios lost nearly every message once they were 18 cm apart. A wrist under the water can't be relied on to reach another room.</li>
<li><strong>Water gets in.</strong> A printed case has gaps between its layers, round the gem and at the USB slot. Hot, treated water on a lithium battery and bare joints can short them.</li>
<li><strong>Heat.</strong> Hot tubs run at up to 40 °C. That's hard on a small battery, and a battery that warm shouldn't go straight on charge.</li></ul>
<p>Do this instead:</p>
<ol><li>Buy a <strong>clear waterproof phone pouch</strong> rated IPX8. Test it first: seal a dry tissue inside, hold it under water for 30 minutes, and check the tissue is still dry.</li>
<li>Seal the bracelet inside. You can press the gem and see the light through the clear film, and radio passes through it.</li>
<li>Hang it at the side of the tub, <strong>above the water, within reach and in the shade</strong>. The pouch is there for splashes and steam, not for swimming.</li>
<li>Prop it so the motor rattles against something hard, because you won't feel it on your wrist.</li>
<li>Afterwards, dry the pouch before you open it, and let the bracelet cool to room temperature before charging.</li></ol>
<p>If the necklace wearer is the one in the water, do the same with the necklace.</p>
<p class="check"><strong>✅ Done when:</strong> From where you sit in the tub, you can press the gem through the pouch and get an answer from the room the other person will be in, with the doors shut.</p>''')

BUILDS = [dict(
id='status-checkin', title='Scene jewels with "are you OK?"', meta='⌚ Wearables · side quest after Step 11',
lede='A round jewel on your wrist and a droplet on their necklace. Each glows softly in a colour its wearer has chosen: come and talk, ask me first, not now, or whatever you\'ve agreed. Press the bracelet and the necklace asks "are you OK?". They press for yes, or hold for no. The whole gem is the button, and you set the colours from your phone.',
does=['<strong>Scene colour:</strong> a still, dim glow in one of four colours. You choose what each one means.',
      '<strong>Check-in:</strong> a moving light that takes over until it\'s dealt with. Then the scene colour comes back.',
      '<strong>Still is a scene, moving is a check-in.</strong> So a green or red scene colour can\'t be mistaken for an answer.',
      '"Not OK" works at any time, and it also switches the necklace\'s own colour to "Not now".',
      'No answer in 30 seconds, or no radio link: the bracelet blinks white. Silence never looks like "OK".',
      'A settings page on the jewel itself, for your phone, with no app, account or internet.'],
howto_note='Time: an evening online, then 2 weekends for the pair. Cost: about £40–50 for two. It\'s a convenience, not a safety device: it doesn\'t replace staying within sight or earshot of someone who might need help. And a colour is an invitation to ask, never a yes.',
sim=dict(board='c6', libs=['Adafruit NeoPixel'], code='status-checkin.ino',
 parts=[('bracelet', 'wokwi-pushbutton', {'color': 'blue', 'label': 'BRACELET'}, 'Bracelet gem'), ('necklace', 'wokwi-pushbutton', {'color': 'white', 'label': 'NECKLACE'}, 'Necklace gem'), ('link', 'wokwi-slide-switch', {}, 'LINK switch'),
        ('lights', 'wokwi-led-ring', {'pixels': '2'}, 'Lights (bracelet\'s, necklace\'s)'), ('r1', 'wokwi-resistor', {'value': '220'}, '220 Ω resistor'), ('r2', 'wokwi-resistor', {'value': '220'}, '220 Ω resistor'),
        ('m1', 'wokwi-led', {'color': 'orange'}, 'Bracelet\'s motor (an LED online)'), ('m2', 'wokwi-led', {'color': 'orange'}, 'Necklace\'s motor (an LED online)')],
 wires=[('bracelet:1.l', 'esp:18', 'blue'), ('bracelet:2.l', 'esp:GND.1', 'black'), ('necklace:1.l', 'esp:0', 'green'), ('necklace:2.l', 'esp:GND.1', 'black'),
        ('lights:DIN', 'esp:19', 'purple'), ('lights:VCC', 'esp:5V', 'red'), ('lights:GND', 'esp:GND.1', 'black'),
        ('esp:20', 'r1:1', 'orange'), ('r1:2', 'm1:A', 'orange'), ('m1:C', 'esp:GND.1', 'black'), ('esp:21', 'r2:1', 'orange'), ('r2:2', 'm2:A', 'orange'), ('m2:C', 'esp:GND.1', 'black'),
        ('link:2', 'esp:22', 'white'), ('link:1', 'esp:GND.1', 'black')],
 see='You see the board, two buttons (the gems), a ring of two lights, two orange LEDs (the motors) and a LINK switch. Wokwi runs one board, so this one plays <strong>both</strong> jewels.',
 tests=[('Ask, and press for OK', '<p>Press ▶. Click BRACELET. Wait until the necklace\'s light has pulsed blue for a second, then click NECKLACE.</p><p class="check"><strong>✅ Done when:</strong> The bracelet\'s light pulses green for 10 seconds, then goes dark. It waits half a second before asking, in case you press twice. If you see "NO LINK" instead, slide the LINK switch the other way and try again.</p>'),
  ('Hold for not OK', '<p>Click BRACELET. Then press NECKLACE and keep it down for 2 seconds.</p><p class="check"><strong>✅ Done when:</strong> The bracelet flashes red and keeps going. Clicking it does nothing. Holding it for 2 seconds clears it. The necklace now glows a still, dim red: "not OK" set its scene colour to "Not now".</p>'),
  ('Say not OK without being asked', '<p>With both lights quiet, hold NECKLACE for 2 seconds.</p><p class="check"><strong>✅ Done when:</strong> The bracelet flashes red, though it never asked. Clear it.</p>'),
  ('Change an OK to not OK', '<p>Ask again and click NECKLACE for OK. A few seconds later, hold NECKLACE for 2 seconds.</p><p class="check"><strong>✅ Done when:</strong> The bracelet goes from green to flashing red. Clear it.</p>'),
  ('Don\'t answer', '<p>Click BRACELET and do nothing for 30 seconds.</p><p class="check"><strong>✅ Done when:</strong> The bracelet blinks <strong>white</strong> and the Serial Monitor says <code>NO ANSWER. Go and look.</code></p>'),
  ('Break the link', '<p>Hold BRACELET to clear the white. Slide LINK across and click BRACELET.</p><p class="check"><strong>✅ Done when:</strong> Within 5 seconds it blinks white with <code>NO LINK</code>. It never shows green.</p>'),
  ('Choose a scene colour', '<p>Clear any warning. Click BRACELET twice quickly, then once more, and leave it for 3 seconds.</p><p class="check"><strong>✅ Done when:</strong> The bracelet glows a still green. The Serial Monitor says <code>scene Come and talk</code>, then <code>scene set</code>. Nothing was sent to the necklace.</p>'),
  ('Check in on top of a scene colour', '<p>With the bracelet still green, ask, and don\'t answer.</p><p class="check"><strong>✅ Done when:</strong> The green goes away and you see pulsing purple, then white blinks. Hold to clear it. The light stays dark for a second, then the still green comes back.</p>'),
  ('Learn the presses and lights', '<p>There are three things to do:</p>' + GESTURES + '<p>And this is everything the gem can say:</p>' + MEANING + '<p class="check"><strong>✅ Done when:</strong> You can say what white means without looking, and how to tell a green scene colour from a green answer.</p>')]),
why=[('Still or moving', 'if (checkingIn(b)) b.checkInAt = millis();\nelse if (b.checkInAt == 0 || millis() - b.checkInAt >= GAP_MS) c = sceneColour(settings.scenes[b.scene]);', 'One light now does two jobs, and both use green and red. So the <em>movement</em> tells them apart: every check-in light pulses, flashes or blinks, and a scene colour never does. A check-in always wins. When it ends, the light stays dark for one second before the scene colour returns, so a green answer can\'t blend into a green scene.'),
 ('One button, three meanings', 'if (!checkingIn(b)) {\n  if (b.onePress) { b.onePress = false; startChoosing(b); }\n  else { b.onePress = true; b.upAt = millis(); }\n}', 'A hold acts at 1.5 seconds, while your finger is still down. A press acts when you let go. When nothing\'s happening, the code then waits 0.4 seconds to see if a second press makes it a double. While a question is waiting there\'s no such wait: one press answers at once, and colours can\'t be changed.'),
 ('Guarding against accidents', 'if (waiting && !b.tooSoon) answer(b, OK_ANSWER);', 'An "OK" only counts if a question is waiting, the gem was pressed for at least 80 ms, and the press started at least 0.7 seconds after the question arrived. If you were tapping through the colours when it came, you have to stop for a second first. And changing colour takes three presses: a double press only opens the chooser, and it closes unchanged after 3 seconds.'),
 ('Not OK beats everything', 'b.scene = NOT_NOW;\nanswer(b, NOT_OK_ANSWER);', 'A hold on the necklace always means the same thing, so nobody has to remember whether they were asked. Leaning on the gem can set it off by accident. That\'s the safer mistake: someone comes to check. It also drops the necklace\'s scene colour to "Not now", so it can\'t go on inviting people over after its wearer has said no.'),
 ('Settings behind a password', 'if (digitalRead(jewels[0].buttonPin) == LOW) {   // switched on with the gem held down\n  if (strlen(SETUP_PASSWORD) >= 8) { startSetup(); return; }', 'To open the settings, you have to hold the gem while you switch the jewel on. Nobody can do that from across a room. The Wi-Fi it makes also needs your password. While settings are open the check-in radio is off, and the jewel shows a rainbow. The other jewel doesn\'t get a receipt, so it blinks white instead of pretending all is well.'),
 ('Two receipts, not one', 'if (p.kind == GOT_ASK && ...) b.asking = WAITING;', 'The necklace replies twice. The first message comes from the <em>jewel</em>: "the question arrived". The second comes from the <em>person</em>. That\'s how your bracelet can tell "no radio link" from "nobody answered". Only the person\'s answer can turn it green.'),
 ('Repeat until received', 'if (b.asking == SENDING && now - b.askSentAt >= RESEND_MS) { ...send(me, ASK, 0, b.myQuestion); }', 'Radio messages get lost. So the question repeats four times a second until its receipt comes back, for up to 5 seconds. The answer does the same.'),
 ('Old answers can\'t count', 'b.myQuestion = random(1, 65536);', 'Every question gets a new random number, and an answer must carry the same number. A late "I\'m OK" to an earlier question doesn\'t match, so it\'s ignored.'),
 ('"OK" expires, "not OK" doesn\'t', 'bool keepSending = b.replying == REPLYING || (b.replying == NOT_DELIVERED && ANSWERS[b.myAnswer].urgent);', 'If the link is down, an "I\'m OK" stops being sent after 5 seconds, because it may not be true by the time it arrives. A "not OK" keeps trying for as long as it takes.'),
 ('Checking what the page sends', 'Settings s = settings;\n...\nif (!ok || !settingsOk(s)) { server.send(400, ...); return; }', 'The new settings go into a copy first. If any value is missing or out of range, nothing changes. The check-in colours aren\'t on the page on purpose: green, red and white should mean the same to everyone who learns them. You can still change them in the code, in <code>ANSWERS</code>.'),
 ('A queue for the radio', 'xQueueSend(inbox, &p, 0);', 'On the real board, messages arrive in a separate task that interrupts your program. It only drops each message in a queue, and <code>loop()</code> picks it up when it\'s ready, so the two never change the same variable at once.')],
predict='you ask, and the necklace\'s battery is flat. What does the bracelet show, and after how long? (White double blinks after 5 seconds: no receipt, so no link.)',
partB_note='Both jewels use this same circuit. Build it twice.',
parts=[('🧠 Seeed XIAO ESP32-C6', 'A tiny board, 21 × 17.8 mm, with the radio and a battery charger built in.', 'The charger is why it suits a jewel: there\'s no separate charger board to hide. It charges at about 120 mA, which is gentle enough for a 300 mAh cell.', '2', '£5–7 each'),
 ('🔋 3.7 V 300 mAh LiPo with protection, size 602030', 'About 6 × 20 × 30 mm.', 'The biggest cell that fits. Measure yours: some are 1 or 2 mm longer with their protection board.', '2', '£4–5 each'),
 ('🔘 Firm 6 mm tactile switch, about 4.3 mm tall, 250 gf or more', 'One push switch, hidden under the middle of the gem.', 'A firm switch ignores light touches. "gf" (grams of force) is how hard you have to press.', '2', 'pennies'),
 ('🌈 WS2812B LED on a tiny board', 'One light that can be any colour, set by one pin.', 'It lights the whole gem from underneath.', '2', '£1'),
 ('📳 10 mm coin vibration motor, AO3400 MOSFET, 1N4148 diode, 1 kΩ and 100 kΩ resistors', 'The buzz, and the parts that switch it.', 'A pin can\'t supply a motor\'s current, so the MOSFET switches it. The diode absorbs the motor\'s voltage spike as it stops.', '2 sets', '£4'),
 ('🎚️ Mini slide switch', '', 'Switches it fully off for storage. It hides in the edge, and nobody needs it while wearing the jewel.', '2', 'pennies'),
 ('💎 Clear PETG or resin for the gems, any filament for the cases', '', 'Or ask a print service for clear resin, which looks more like glass.', '1', '£5–10'),
 ('🪡 Wrist strap, and a cord with a breakaway clasp', '', 'The clasp opens if the cord gets caught, so it can\'t pull tight.', '1 of each', '£5–8'),
 ('💧 Clear waterproof phone pouch, IPX8', '', 'Only if one of you will be near water. See Part C.', '1', '£5')],
upload_board='XIAO_ESP32C6',
upload_check='Set <code>ONLINE_PROTOTYPE</code> to <strong>0</strong>, change <code>PAIR_ID</code> to your own number, and put a password of 8 letters or more in <code>SETUP_PASSWORD</code>. Upload with <code>NECKLACE</code> at <strong>1</strong> to one board and <strong>0</strong> to the other. Both say <code>Ready</code>. Do choose the XIAO board in the menu: it switches on the XIAO\'s antenna for you.',
real_wires_intro='This is the circuit for one jewel. The second gem, light and motor and the LINK switch were only for the simulation.',
real_wires=[['XIAO <strong>D0</strong>', 'push switch → GND'], ['XIAO <strong>D8</strong>', 'light <strong>DIN</strong>'], ['XIAO <strong>5V</strong>', 'light <strong>VCC</strong> for now (it moves in the battery step); its GND → GND'],
 ['XIAO <strong>D9</strong>', '1 kΩ → MOSFET <strong>gate</strong>; also 100 kΩ from the gate → GND'], ['MOSFET <strong>source</strong>', 'GND'], ['MOSFET <strong>drain</strong>', 'motor −'], ['XIAO <strong>3V3</strong>', 'motor +'], ['1N4148 across the motor', 'stripe to motor +, other end to motor −']],
wire_check='On USB power, pressing one switch makes the other light glow blue, and both answers come back.',
real=[('Test the link where you\'ll use it', '<p>Put one in each place you\'ll really be, with the doors shut. Ask 20 times and count the answers that come back. Then switch the other one off and ask again.</p><p class="check"><strong>✅ Done when:</strong> All 20 get through, and with the other one off you see white within 5 seconds. If some fail, move closer. Thick walls, foil-backed insulation and bodies all block 2.4 GHz.</p>'),
 ('Set the colours from your phone', '''<ol><li>Hold the gem down while you switch the jewel on (or press the XIAO's reset button), until you see a slow rainbow.</li>
<li>On your phone, join the Wi-Fi called <strong>Jewel setup Bracelet</strong> or <strong>Jewel setup Necklace</strong>, with your password. If the phone says there's no internet, stay connected.</li>
<li>Open <strong>http://192.168.4.1</strong> in the browser.</li>
<li>Pick each colour, type what it means to you, and untick any you don't want. You can also set the brightness and, on the bracelet, how long to wait for an answer.</li>
<li>Press <strong>Save</strong>. The jewel restarts and check-ins come back on. If you forget, it restarts by itself after 10 minutes.</li></ol>
<p>Each jewel keeps its own list, so do the other one too. The starter set is Come and talk (green), Ask me first (yellow), What we agreed (pink) and Not now (red). You can rename Not now and change its colour, but it's always there.</p>
<p class="hint">💡 Wokwi can't show this page. Online, change the list near the top of the code instead.</p>
<p class="check"><strong>✅ Done when:</strong> Your own colours come up when you double press and step through them. And when you ask while the necklace's settings are open, the bracelet blinks white.</p>'''),
 ('Add the battery', '''<ol><li>Check the battery\'s polarity with a multimeter. Battery + → slide switch middle pin. Switch side pin → the XIAO\'s <strong>BAT +</strong> pad, underneath. Battery − → the <strong>BAT −</strong> pad.</li>
<li>Move the light\'s <strong>VCC</strong> wire from 5V to the switch\'s side pin. The XIAO\'s 5V pin is dead on battery power.</li>
<li>To charge, plug USB-C into the XIAO with the slide switch <strong>on</strong>. Its red light flashes while it charges and goes off when it\'s full. Allow 3 to 4 hours.</li></ol>
<p>A sleeping radio wouldn\'t hear the question, so both jewels listen all the time. That uses nearly all the power: the dim scene glow only adds about 2 mA. Espressif\'s datasheet gives about <strong>78 mA</strong> for that. Allow 100 mA for everything.</p>
<p><strong>Hours ≈ battery mAh × 0.8 ÷ mA.</strong></p>
<details class="sc-why"><summary>Check your answer</summary><p>300 × 0.8 ÷ 100 = 2.4 hours, and the scene glow only takes a few minutes off that. There are two ways to a longer evening. Set <code>SAVE_BATTERY</code> to 1 on both jewels, so they listen for a quarter of the time. That could roughly double it, but it hasn\'t been tried on real boards, so measure it and repeat the 20-question link test. Or use a bigger cell in a bigger case: 500 mAh (5 × 30 × 35 mm) lasts about 4 hours, but the round jewel grows from ''' + f'{RW:.0f}' + ''' to about 52 mm across.</p></details>
<p class="check"><strong>✅ Done when:</strong> You\'ve measured the real current with your multimeter in series, and your sum covers the time you need.</p>'''),
 ('Agree what it means', '<p>Before you use it, agree together what each scene colour means. <strong>A colour is an invitation to ask, never a yes.</strong> Anyone can change their mind at any time, whatever their jewel shows.</p><p>For check-ins: pulsing green means OK, flashing red means go straight away, and white means <strong>go and look</strong>.</p><p>If someone feels faint or unwell, they may not be able to press anything. So treat no answer as seriously as red.</p><p class="check"><strong>✅ Done when:</strong> You\'ve both given each answer with your eyes shut, and can tell them apart by the buzz.</p>')],
build=[('See how it all fits', '<p>Both jewels, drawn to scale from the parts\' real sizes:</p>' + drawing() + f'<p>The bracelet is about <strong>{RW:.0f} mm across</strong>, and the necklace about <strong>{DW:.0f} × {DH:.0f} mm</strong>. Both are about <strong>{DEEP:.0f} mm thick</strong>, which is chunky: a statement piece. The thickness comes from stacking ready-made boards.</p><p class="check"><strong>✅ Done when:</strong> You\'ve stacked your real parts the same way, measured them, and changed the sizes to match.</p>'),
 ('Design the cases in Fusion', f'''<ol><li><strong>Bracelet:</strong> sketch a {RW:.0f} mm circle. <strong>Necklace:</strong> sketch a {DW:.0f} mm circle, a point {DROP_TIP * (DROP_R + WALL):.0f} mm above its centre, and two lines from the point that just touch the circle (use the <strong>Tangent</strong> constraint). Trim the inside, and round the point with a small fillet.</li>
<li>Extrude it {DEEP - 2.5:.0f} mm. <strong>Shell</strong> it from the top, {WALL} mm thick.</li>
<li>At the bottom edge, cut a 12.5 × 7 mm slot level with the board\'s USB-C socket, big enough for the plug\'s plastic body. Cut a small slot for the slide switch.</li>
<li><strong>The gem</strong> is a separate lid that moves. Offset the inside outline by <strong>0.3 mm</strong> all round so it slides, give it a 3 mm skirt so it can\'t tip, and dome the top 3 to 5 mm.</li>
<li><strong>Raise the rim</strong> of the case about 1 mm above the edge of the gem. If you lean on a table or lie on it, the rim takes most of the push.</li>
<li>Bracelet: add a strap loop on each side. Necklace: add a 5 mm hole through the solid tip for the cord.</li></ol>
<p class="check"><strong>✅ Done when:</strong> The printed gem drops into its case under its own weight and moves up and down without sticking.</p>'''),
 ('Put the jewel together', '''<ol><li>Battery flat at the back, with Kapton tape and thin foam over it.</li>
<li>The XIAO on top, with USB-C at its slot. Keep the battery wires and the motor away from the antenna end.</li>
<li>The motor beside it, glued to the case wall so the buzz reaches your skin.</li>
<li>The push switch in the <strong>centre</strong> of a small piece of perfboard, with the light next to it. Pack it up so the gem just rests on the switch without pressing it.</li>
<li>Sand the underside of the gem with fine wet paper until it\'s frosted. The whole gem then glows, instead of one bright dot.</li>
<li>Hold the gem in with a thin ring glued to the rim.</li></ol>
<p class="check"><strong>✅ Done when:</strong> A press anywhere on the gem clicks, turning it upside down doesn\'t, and with your eyes shut you feel the question arrive and can answer it.</p>'''), WATER],
safety=['A scene colour never replaces asking. It can be out of date, or picked by mistake.', 'It\'s a convenience, not a safety device. It can\'t tell that someone has fainted or slipped. In a hot tub, someone should stay within sight or earshot, and <a href="https://www.cdc.gov/healthywater/swimming/swimmers/hot-tub-user-information.html" target="_blank" rel="noopener">health advice</a> is to keep the water at 40 °C or below and not to drink alcohol.',
 'White, or no light at all, means you don\'t know. Go and look.',
 'Never put either jewel under water, and never charge one that\'s wet or still warm. If water gets in, switch it off, don\'t charge it again, and take the battery to a recycling point.'] + LIPO + WEARABLE[:1] + ['The necklace needs a <strong>breakaway clasp</strong>.'],
more=['<strong>Make it slimmer:</strong> design one round circuit board that carries the chip, switch, light and motor driver side by side. That could take about 5 mm off the thickness, and the same board fits both jewels.',
 '<strong>Low-battery warning:</strong> measure the battery through two 100 kΩ resistors and warn before it runs out.',
 '<strong>Private messages:</strong> ESP-NOW can encrypt between two known boards. As built, anyone nearby with the same code and <code>PAIR_ID</code> could read or send a check-in.'],
challenges=['Make the bracelet ask by itself every 15 minutes until you hold it to stop.', 'Give each scene colour its own small shape or texture on a card, so someone who can\'t tell red from green can learn them by the number of ticks.'],
)]
