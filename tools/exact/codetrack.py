# "Code the chips": the microcontroller coding track, for the website (code.html) and the Sparkbench app.
# Lessons live in tools/exact/ct/c*.py as plain data. This script:
#   - turns each sketch's //@TODO ... //@END blocks into the learner's starter code (the full version is kept for compiling),
#   - makes each Wokwi diagram.json from the lesson's part and wire list (pins checked against wokwi-pins.json),
#   - breaks each bug-hunt sketch on purpose and records which line is wrong,
#   - writes data/code-track.js (read by code.html and copied into the app by tools/app/build-data.mjs),
#   - copies the shared lesson renderer and drills into the app (assets/code-track-core.js -> app/js/code-core.js, code-drills.js),
#   - writes data/code-links.js (build id -> lessons), shown on the website's build pages by assets/game.js,
#   - with --sketches DIR, writes every sketch that must compile (solutions, starters, fixed bug code) to DIR for tools/exact/ct-compile.sh.
# Run: python3 tools/exact/codetrack.py [--sketches /tmp/ct]
import importlib, json, os, re, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)

LEVELS = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8']
PINS = json.load(open(os.path.join(HERE, 'wokwi-pins.json')))
# Site-only projects (never shown in the app), so never used as examples here.
ADULT = {'signal-band', 'dnd-sign', 'mood-lighting', 'club-harness', 'checkin-buzzers', 'safeword-band', 'scene-timer', 'partner-heartrate', 'time-lock-box'}
WOKWI_NEW = 'https://wokwi.com/projects/new/arduino-uno'
# Boards a level can use: the part id in its wiring, the Wokwi part type, the name shown, and the new-project link.
BOARDS = {
    'uno': dict(type='wokwi-arduino-uno', name='Arduino Uno', new=WOKWI_NEW),
    'xiao': dict(type='board-xiao-esp32-s3', name='XIAO ESP32-S3', new='https://wokwi.com/projects/new/esp32-s3'),
}

# Where each lesson's skill shows up in real projects: (build id, what it's used for).
USED = {
    'c0-1': [('morse-key', 'the lamp and buzzer flash from setup() and loop()'), ('arduino-starter', 'prints readings to the Serial Monitor')],
    'c0-2': [('prop-blaster', 'the ammo count is a variable'), ('charge-card', 'the charge level is a variable that rises and falls')],
    'c0-3': [('steady-hand', 'if a life is lost, if the run is finished'), ('prop-blaster', 'if the ammo is empty, click instead of fire')],
    'c0-4': [('robot-skull', 'for loops sweep the eyes and jaw'), ('gothic-chandelier', 'a for loop updates every flame')],
    'c0-5': [('repulsor', 'charge(), blast() and idle() are separate functions'), ('morse-key', 'one function per dot, dash and letter')],
    'c0-6': [('morse-key', 'the Morse table is an array of text'), ('pocket-synth', 'the notes are an array')],
    'c1-1': [('morse-key', 'the signal lamp is an LED on its own pin'), ('notify-glasses', 'LEDs on named pins')],
    'c1-2': [('prop-blaster', 'the trigger is a button with a pull-up'), ('repulsor', 'the palm button')],
    'c1-3': [('prop-blaster', 'one shot per trigger pull, not a stream'), ('phaser-prop', 'each click moves the setting once')],
    'c1-4': [('phaser-prop', 'the setting dial is a knob on an analog pin'), ('ghost-meter', 'the "EMF" needle reads an analog sensor')],
    'c1-5': [('heartbeat-reactor', 'the reactor glow fades with PWM'), ('goth-pendant', 'the candle flicker is random PWM')],
    'c1-6': [('rgb-mixer', 'knobs mapped to colour'), ('steampunk-bracer', 'readings mapped onto a gauge needle')],
    'c2-1': [('heartbeat-reactor', 'the glow pulses while the sensor is still read'), ('robot-skull', 'eyes rove while the jaw moves')],
    'c2-2': [('crow-skull', 'head turns, eye glow and caws each on their own timer'), ('haunted-cabinet', 'several effects run at once')],
    'c2-3': [('haunted-cabinet', 'motion starts a scare that times out'), ('repulsor', 'cooldown ends a set time after the blast')],
    'c2-4': [('haunted-cabinet', 'idle, triggered and cooldown states'), ('proton-pack', 'power-up, idle, firing and venting states'), ('repulsor', 'charge, blast and recharge')],
    'c2-5': [('charge-card', 'tap and hold do different things'), ('optic-visor', 'hold to power up the blast')],
    'c2-6': [('flight-goggles', 'one button steps through HUD modes'), ('led-wings', 'light modes chosen with a button')],
    'c3-1': [('robot-skull', 'eye and jaw servos'), ('servo-helmet', 'the faceplate opens on servos'), ('animatronic-tail', 'servos wag the tail and turn the ears')],
    'c3-2': [('heartbeat-reactor', 'the reactor ring is NeoPixels'), ('led-wings', 'every feather is an addressable LED'), ('light-blade', 'the blade is a NeoPixel strip')],
    'c3-3': [('arduino-starter', 'the screen and sensor share the I²C bus'), ('smd-breakout', 'your own breakout board answers on I²C')],
    'c3-4': [('prop-blaster', 'the ammo counter is an OLED'), ('flight-goggles', 'the HUD is an OLED'), ('arduino-starter', 'readings and a graph on an OLED')],
    'c3-5': [('spell-gloves', 'gestures come from an MPU6050'), ('light-blade', 'swings are spotted by the gyro'), ('fitness-band', 'steps come from the accelerometer')],
    'c4-1': [('smd-breakout', 'the CRC check is bit shifting and XOR'), ('ghost-meter', 'the compass is configured with a byte of bit fields')],
    'c4-2': [('ghost-meter', 'the compass chip is read register by register, no library'), ('smd-breakout', 'your SHT40 breakout is driven straight from its datasheet')],
    'c4-3': [('ghost-meter', 'X, Y and Z come back as pairs of bytes to join and scale')],
    'c5-1': [('esp32-web', 'the XIAO drives the LED strip on a D pin'), ('suit-network', 'every limb is an ESP32 on 3.3 V pins')],
    'c5-2': [('esp32-web', 'joins Wi-Fi without freezing the lights'), ('comm-hub', 'the hub stays online and reconnects by itself')],
    'c5-3': [('esp32-web', 'the phone page sends the same commands as the Serial Monitor'), ('comm-hub', 'announcements are typed into a web page')],
    'c5-4': [('esp32-web', 'save the last effect so it comes back after a power cut'), ('wrist-terminal', 'settings kept in flash between charges')],
    'c5-5': [('tap-badge', 'badges send voice and status over ESP-NOW'), ('suit-network', 'the brain and limbs talk over ESP-NOW'), ('emote-glove', 'the glove sends emotes to the head with ESP-NOW')],
    'c5-6': [('suit-network', 'every limb reports its battery voltage'), ('tap-badge', 'the badge warns when its battery is low')],
    'c6-1': [('led-wings', 'each wing servo is a struct updated by one function'), ('led-jacket', 'each LED zone is a struct')],
    'c6-2': [('repulsor', 'the fire button is a Button object with a long press to charge'), ('tap-badge', 'push-to-talk and status buttons share one Button class')],
    'c6-3': [('led-jacket', 'every lighting mode is an Effect class'), ('smart-visor', 'each visor mode is a class with its own draw()')],
    'c6-4': [('repulsor', 'the charge-and-fire state machine uses an enum class'), ('wrist-terminal', 'the firmware is split into files and built with PlatformIO')],
    'c6-5': [('suit-network', 'each limb logs events and its reset reason so faults can be traced'), ('wrist-terminal', 'a black-box log you can dump over Serial')],
    'c6-6': [('tap-badge', 'the battery percent and status logic are self-tested at boot'), ('fitness-band', 'step and heart-rate maths are tested apart from the sensors')],
    'c7-1': [('wrist-terminal', 'the dial is read with interrupts so no click is missed'), ('fitness-band', 'the heart-rate sensor signals new data on an interrupt pin')],
    'c7-2': [('wrist-terminal', 'the screen, sensors and radio run as separate tasks'), ('desk-companion', 'eye animation keeps running while the voice task waits')],
    'c7-3': [('tap-badge', 'button presses go through a queue to the radio task'), ('suit-network', 'messages from the limbs queue up for the brain task')],
    'c7-4': [('notify-glasses', 'the glasses sleep between notifications'), ('fitness-band', 'deep sleep between readings for days of battery')],
    'c7-5': [('ble-remote', 'a GATT service with a command and a status characteristic'), ('notify-glasses', 'notifications arrive from the phone over Bluetooth LE')],
    'c7-6': [('tap-badge', 'new badge firmware over Wi-Fi without opening the emblem'), ('suit-network', 'every limb updated over the air, with rollback if it fails')],
    'c8-1': [('tap-badge', 'the badge\'s whole behaviour is one state table'), ('repulsor', 'charge, fire and cool-down as table rows')],
    'c8-2': [('tap-badge', 'the badge logic talks to a Radio it is handed: fake in Wokwi, ESP-NOW for real'), ('suit-network', 'every limb\'s link is a swappable radio class')],
    'c8-3': [('tap-badge', 'buttons and packets become events for one dispatcher'), ('wrist-terminal', 'dial, sensors and radio feed one event queue')],
    'c8-4': [('tap-badge', 'a soak test proves 99% of status changes get through'), ('suit-network', 'limb messages are soak-tested with lost packets')],
    'c8-5': [('tap-badge', 'a watchdog restarts a frozen badge in 3 seconds'), ('led-wings', 'a watchdog stops a hung sketch holding the servos')],
    'c4-6': [('smd-breakout', 'a small driver for your own sensor board'), ('ghost-meter', 'the compass code is a tiny driver')],
    'c3-6': [('radar-screen', 'the radar sweep is drawn on an SPI screen'), ('smartwatch', 'the watch face is an SPI display'), ('tricorder', 'readings on a colour screen')],
}

def split_sketch(src):
    """Return (starter, full). //@TODO text ... //@END becomes one '// TODO: text' line in the starter."""
    starter, full, skipping = [], [], False
    for line in src.split('\n'):
        m = re.match(r'^(\s*)//@TODO (.*)$', line)
        if m:
            starter.append(f'{m.group(1)}// TODO: {m.group(2)}')
            skipping = True
            continue
        if line.strip() == '//@END':
            skipping = False
            continue
        full.append(line)
        if not skipping:
            starter.append(line)
    if skipping:
        raise SystemExit('Unclosed //@TODO block')
    return '\n'.join(starter), '\n'.join(full)

def diagram(circuit, board='uno'):
    parts, wires = circuit
    types = {board: BOARDS[board]['type']}
    types.update({p[0]: p[1] for p in parts})
    for w in wires:
        for end in w[:2]:
            pid, pin = end.split(':', 1)
            if pid not in types: raise SystemExit(f'Wire {w}: no part called {pid}')
            t = types[pid]
            if t in PINS and pin not in PINS[t]: raise SystemExit(f'Wire {w}: {t} has no pin {pin}')
    ps = [{'type': BOARDS[board]['type'], 'id': board, 'top': 0, 'left': 0, 'attrs': {}}]
    for i, (pid, typ, attrs, _label) in enumerate(parts):
        col, row = i % 4, i // 4
        ps.append({'type': typ, 'id': pid, 'top': -150 - row * 130, 'left': 20 + col * 90, 'attrs': {k: str(v) for k, v in attrs.items()}})
    conns = [[a, b, c, []] for a, b, c in wires]
    d = {'version': 1, 'author': 'Electronics Roadmap', 'editor': 'wokwi', 'parts': ps, 'connections': conns, 'dependencies': {}}
    out = json.dumps(d, indent=2, ensure_ascii=False)
    out = re.sub(r'\{\s+"type"[^{}]*?"attrs": \{[^{}]*\}\s*\}', lambda m: re.sub(r'\s*\n\s*', ' ', m.group(0)), out)
    out = re.sub(r'\[\s+"([^"]+)",\s+"([^"]+)",\s+"([^"]*)",\s+\[\]\s+\]', r'[ "\1", "\2", "\3", [] ]', out)
    return out

def part_list(circuit):
    return [label for _pid, _t, _a, label in circuit[0]]

def wiring(circuit, board='uno'):
    parts, wires = circuit
    names = {p[0]: p[3] for p in parts}
    def side(end):
        pid, pin = end.split(':', 1)
        if pid == 'xiao': return 'XIAO ' + pin
        if pid == 'uno': return 'Uno ' + (('pin ' + pin) if (pin[0].isdigit() and pin[-1] != 'V') or pin.startswith('A') else re.sub(r'\.\d+$', '', pin))
        return f'{names[pid]} {pin}'
    return [[side(a), side(b)] for a, b, _c in wires]

# Voltwren (our Windows IDE) can open a lesson with its parts already wired. Exact library versions, as Voltwren asks for them.
VW_LIBS = {'Servo.h': 'arduino-libraries/Servo@1.2.2', 'Adafruit_NeoPixel.h': 'adafruit/Adafruit NeoPixel@1.15.6',
           'Adafruit_SSD1306.h': 'adafruit/Adafruit SSD1306@2.5.18', 'Adafruit_MPU6050.h': 'adafruit/Adafruit MPU6050@2.2.9'}
VW_RADIO = re.compile(r'#include <(WiFi|esp_now|BLE\w*|ArduinoOTA|WebServer)\.h>')
VW_COLOURS = {'red', 'orange', 'yellow', 'green', 'blue', 'white'}

def voltwren(circuit, board, code):
    """The circuit as Voltwren's parts list, or None when it has a part Voltwren can't simulate."""
    parts, wires = circuit
    kinds = {p[0]: p[1] for p in parts}
    joined = {}
    for a, b, _c in wires:
        joined.setdefault(a, []).append(b)
        joined.setdefault(b, []).append(a)
    def reach(start):
        """Every board pin joined to a leg, straight or through a resistor."""
        seen, todo, found = set(), [start], set()
        while todo:
            end = todo.pop()
            if end in seen: continue
            seen.add(end)
            pid, pin = end.split(':', 1)
            if pid == board:
                found.add(re.sub(r'\.\d+$', '', pin))
                continue
            if kinds[pid] == 'wokwi-resistor': todo.append(f'{pid}:{3 - int(pin)}')
            todo += joined.get(end, [])
        return found
    def pin(*legs):
        got = {p for leg in legs for p in reach(leg)} - {'GND', '5V', '3V3'}
        return got.pop() if len(got) == 1 else None
    out = []
    for pid, typ, attrs, label in parts:
        def add(kind, pins, options=None, name=label, id=pid):
            out.append(dict(id=id, kind=kind, name=re.sub(r'\s*\(.*', '', re.sub(r'^Button \((.)(.*)\)$', lambda m: 'Button' if m[1].upper() + m[2].upper() == 'BUTTON' else m[1].upper() + m[2].lower() + ' button', name))[:40], pins=pins, **({'options': options} if options else {})))
        i2c = lambda: dict(sda=pin(f'{pid}:SDA'), scl=pin(f'{pid}:SCL'))
        power = {'power': '3.3' if board == 'xiao' else '5'}
        if typ == 'wokwi-resistor': continue
        elif typ == 'wokwi-led' and 'GND' in reach(f'{pid}:C'):
            c = str(attrs.get('color', 'red'))
            add('led', dict(signal=pin(f'{pid}:A')), {'colour': c if c in VW_COLOURS else 'red'})
        elif typ == 'wokwi-rgb-led' and attrs.get('common') == 'cathode':
            for leg, c in (('R', 'red'), ('G', 'green'), ('B', 'blue')): add('led', dict(signal=pin(f'{pid}:{leg}')), {'colour': c}, f'{label}, {c} part', f'{pid}-{c}')
        elif typ == 'wokwi-pushbutton': add('button', dict(signal=pin(*[f'{pid}:{n}' for n in ('1.l', '1.r', '2.l', '2.r')])))
        elif typ == 'wokwi-potentiometer': add('dial', dict(signal=pin(f'{pid}:SIG')))
        elif typ == 'wokwi-buzzer': add('buzzer', dict(signal=pin(f'{pid}:1', f'{pid}:2')))
        elif typ == 'wokwi-servo': add('servo', dict(signal=pin(f'{pid}:PWM')))
        elif typ == 'wokwi-led-ring': add('strip', dict(signal=pin(f'{pid}:DIN')), {'lights': str(attrs['pixels'])})
        elif typ == 'board-ssd1306': add('oled', i2c(), power)
        elif typ == 'wokwi-mpu6050': add('motion', i2c(), power)
        else: return None
        if None in out[-1]['pins'].values(): raise SystemExit(f'{pid}: could not work out its pin for Voltwren')
    libs = [spec for h, spec in VW_LIBS.items() if f'#include <{h}>' in code]
    return dict(libs=libs, parts=out, **({'radio': True} if VW_RADIO.search(code) else {}))

def break_code(fixed, old, new):
    n = fixed.count(old)
    if n != 1: raise SystemExit(f'Bug text found {n} times, expected once: {old!r}')
    broken = fixed.replace(old, new)
    a, b = fixed.split('\n'), broken.split('\n')
    # the first line that differs is the one to find
    for i in range(max(len(a), len(b))):
        if i >= len(a) or i >= len(b) or a[i] != b[i]:
            return broken, i + 1
    raise SystemExit('Bug change made no difference')

def lesson_out(l, sketches, board='uno'):
    starter, full = split_sketch(l['sketch'])
    broken, bad_line = break_code(l['bug']['fixed'], l['bug']['old'], l['bug']['new'])
    if broken.strip() == l['bug']['fixed'].strip(): raise SystemExit(l['id'] + ': bug is identical to the fix')
    sketches[l['id'] + '-full'] = full
    sketches[l['id'] + '-starter'] = starter
    sketches[l['id'] + '-bugfix'] = l['bug']['fixed']
    used = [dict(id=b, why=w) for b, w in USED.get(l['id'], [])]
    for u in used:
        if u['id'] in ADULT: raise SystemExit(f'{l["id"]}: {u["id"]} is site-only (adult lifestyle), pick another project')
        if not os.path.exists(os.path.join(ROOT, f'build-{u["id"]}.html')): raise SystemExit(f'{l["id"]}: no build page for {u["id"]}')
    out = dict(id=l['id'], title=l['title'], idea=l['idea'], why=l['why'], predict=l['predict'], starter=starter,
               explain=[[a, b] for a, b in l['explain']], done=l['done'], challenges=l['challenges'],
               bug=dict(code=broken, line=bad_line, symptom=l['bug']['symptom'], why=l['bug']['why']),
               quiz=l['quiz'], look=l['look'], used=used, libs=l.get('libs', []))
    vw = voltwren(l['circuit'], board, full)
    if vw: out['vw'] = vw
    if l['circuit'][0]:
        out.update(diagram=diagram(l['circuit'], board), parts=part_list(l['circuit']), wiring=wiring(l['circuit'], board))
    return out

def boss_out(b, lid, sketches, board='uno'):
    sketches[lid + '-boss-starter'] = b['starter']
    sketches[lid + '-boss-solution'] = b['solution']
    if not os.path.exists(os.path.join(ROOT, f'build-{b["build"]}.html')): raise SystemExit(f'No build page for {b["build"]}')
    vw = voltwren(b['circuit'], board, b['solution'])
    return dict(**({'vw': vw} if vw else {}), libs=b.get('libs', []), build=b['build'], title=b['title'], brief=b['brief'], hints=b['hints'], starter=b['starter'], done=b['done'], real=b['real'],
                diagram=diagram(b['circuit'], board), parts=part_list(b['circuit']), wiring=wiring(b['circuit'], board))

def build_titles():
    """Project titles for the 'Used in' links, read from the build pages themselves."""
    t = {}
    for f in os.listdir(ROOT):
        m = re.match(r'build-(.+)\.html$', f)
        if m:
            h = re.search(r'<h1>([^<]+)</h1>', open(os.path.join(ROOT, f), encoding='utf-8').read())
            t[m.group(1)] = h.group(1) if h else m.group(1)
    return t

def main():
    sketches, levels = {}, []
    titles = build_titles()
    for lid in LEVELS:
        L = importlib.import_module('ct.' + lid).LEVEL
        board = L.get('board', 'uno')
        lessons = [lesson_out(l, sketches, board) for l in L['lessons']]
        boss = boss_out(L['boss'], lid, sketches, board)
        levels.append(dict(id=L['id'], title=L['title'], icon=L['icon'], blurb=L['blurb'], board=BOARDS[board]['name'], boardId=board, wokwiNew=BOARDS[board]['new'], lessons=lessons, boss=boss))
    used_ids = {u['id'] for lv in levels for l in lv['lessons'] for u in l['used']} | {lv['boss']['build'] for lv in levels}
    data = dict(name='Code the chips', wokwiNew=WOKWI_NEW, levels=levels, titles={k: titles[k] for k in sorted(used_ids)})
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    with open(os.path.join(ROOT, 'data', 'code-track.js'), 'w', encoding='utf-8') as f:
        f.write('// Generated by tools/exact/codetrack.py from tools/exact/ct/. Do not edit by hand.\nwindow.CODE_TRACK = ' + text + ';\n')
    shutil.copyfile(os.path.join(ROOT, 'assets', 'code-track-core.js'), os.path.join(ROOT, 'app', 'js', 'code-core.js'))
    shutil.copyfile(os.path.join(ROOT, 'assets', 'code-drills.js'), os.path.join(ROOT, 'app', 'js', 'code-drills.js'))
    # Website build pages show "the code skills for this build" (assets/game.js reads data/code-links.js on build-*.html).
    links = {}
    for lv in levels:
        short = lv['title'].split(' · ')[0]
        for l in lv['lessons']:
            for u in l['used']:
                links.setdefault(u['id'], []).append(dict(k='lesson', id=l['id'], t=l['title'], lv=short, why=u['why']))
        links.setdefault(lv['boss']['build'], []).append(dict(k='boss', id=lv['id'], t=lv['boss']['title'], lv=short, why="its core code is this level's boss challenge"))
    with open(os.path.join(ROOT, 'data', 'code-links.js'), 'w', encoding='utf-8') as f:
        f.write('// Generated by tools/exact/codetrack.py. Which Code the chips lessons teach each build\'s code. Do not edit by hand.\nwindow.CODE_LINKS = ' + json.dumps(links, ensure_ascii=False, separators=(',', ':')) + ';\n')
    n = sum(len(lv['lessons']) for lv in levels)
    print(f'data/code-track.js: {len(levels)} levels, {n} lessons, {len(levels)} boss builds ({len(text) // 1024} KB)')
    if '--sketches' in sys.argv:
        d = sys.argv[sys.argv.index('--sketches') + 1]
        os.makedirs(d, exist_ok=True)
        for k, v in sketches.items():
            open(os.path.join(d, k + '.ino'), 'w').write(v + '\n')
        print(f'{len(sketches)} sketches written to {d}')

if __name__ == '__main__':
    main()
