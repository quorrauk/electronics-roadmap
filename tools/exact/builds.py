# Exact step-by-step build pages for every project: build-<id>.html.
# Each project is a small spec in tools/exact/b/*.py (one file per group). This file turns a spec into a page
# with the same parts as the hand-made exact builds (scene-colour.html and friends):
#   Part A: prototype it online (Wokwi diagram + full code, or exact Tinkercad/Falstad/KiCad steps)
#   Part B: make it real (what each part is, shopping list, upload, wiring table, power)
#   Part C: build it (assembly), then safety, "what else you can do" and challenges.
# The Wokwi diagram.json and the breadboard wiring table both come from one list of wires, so they always match.
# Run: python3 tools/exact/builds.py            (all groups)
#      python3 tools/exact/builds.py g1_core    (one group)
import glob, html, importlib, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import Steps, whys, parts as parts_html, table, page, snip, explain, ROOT, HERE

esc = html.escape
CODE = os.path.join(HERE, 'code', 'b')

# ---------- boards ----------
BOARDS = {
    'uno':  dict(type='wokwi-arduino-uno', id='uno', name='Arduino Uno', new='https://wokwi.com/projects/new/arduino-uno',
                 serial=False, label=lambda p: 'pin ' + p if p[0].isdigit() or p.startswith('A') else p),
    'xiao': dict(type='board-xiao-esp32-s3', id='xiao', name='XIAO ESP32-S3', new='https://wokwi.com/projects/new/esp32-s3',
                 serial=False, label=lambda p: p),
    'c6': dict(type='board-esp32-c6-devkitc-1', id='esp', name='ESP32-C6', new='https://wokwi.com/projects/new/esp32-c6',
               serial=True, label=lambda p: ('GPIO ' + p) if p.isdigit() else p),
    'esp32': dict(type='board-esp32-devkit-c-v4', id='esp', name='ESP32 DevKit', new='https://wokwi.com/projects/new/esp32',
                  serial=True, label=lambda p: ('GPIO ' + p) if p.isdigit() else p),
    'pico': dict(type='wokwi-pi-pico', id='pico', name='Raspberry Pi Pico', new='https://wokwi.com/projects/new/pi-pico',
                 serial=False, label=lambda p: p),
}

def pin_name(p):
    return re.sub(r'\.\d+$', '', p)   # GND.1 -> GND

PINS = json.load(open(os.path.join(HERE, 'wokwi-pins.json')))   # every pin name of every Wokwi part we use

def check_pins(board, parts, wires):
    types = {BOARDS[board]['id']: BOARDS[board]['type']}
    types.update({p[0]: p[1] for p in parts})
    for w in wires:
        for end in w[:2]:
            pid, pin = end.split(':', 1)
            t = types.get(pid)
            if t is None:
                raise SystemExit(f'Wire {w}: no part called {pid}')
            if t in PINS and pin not in PINS[t]:
                raise SystemExit(f'Wire {w}: {t} has no pin {pin}. It has: {" ".join(PINS[t])}')

def diagram(board, parts, wires, battrs=None):
    check_pins(board, parts, wires)
    b = BOARDS[board]
    ps = [{'type': b['type'], 'id': b['id'], 'top': 0, 'left': 0, 'attrs': battrs or {}}]
    for i, (pid, typ, attrs, *_rest) in enumerate(parts):
        col, row = i % 3, i // 3
        ps.append({'type': typ, 'id': pid, 'top': -120 + row * 170, 'left': 260 + col * 170, 'attrs': {k: str(v) for k, v in attrs.items()}})
    conns = []
    if b['serial']:
        conns += [[f"{b['id']}:TX", '$serialMonitor:RX', '', []], [f"{b['id']}:RX", '$serialMonitor:TX', '', []]]
    for w in wires:
        conns.append([w[0], w[1], w[2] if len(w) > 2 else 'green', []])
    d = {'version': 1, 'author': 'Electronics Roadmap', 'editor': 'wokwi', 'parts': ps, 'connections': conns, 'dependencies': {}}
    out = json.dumps(d, indent=2)
    # keep each part and wire on one line, like the other exact builds
    out = re.sub(r'\{\s+"type"[^{}]*?"attrs": \{[^{}]*\}\s*\}', lambda m: re.sub(r'\s*\n\s*', ' ', m.group(0)), out)
    out = re.sub(r'\[\s+("[^"]*",)\s+("[^"]*",)\s+("[^"]*",)\s+\[\]\s+\]', r'[ \1 \2 \3 [] ]', out)
    return out

def wiring_rows(board, parts, wires, names):
    b = BOARDS[board]
    label = {b['id']: b['name']}
    for pid, typ, attrs, *rest in parts:
        label[pid] = rest[0] if rest else pid
    label.update(names or {})
    def side(end):
        pid, pin = end.split(':', 1)
        if pid == b['id']:
            return f"{b['name']} <strong>{esc(b['label'](pin_name(pin)))}</strong>"
        pin = pin_name(pin).replace('.l', '').replace('.r', '')
        return f"{label.get(pid, pid)} <strong>{esc(pin)}</strong>"
    rows = []
    for w in wires:
        a, c = w[0], w[1]
        if c.split(':')[0] == b['id'] and a.split(':')[0] != b['id']:
            a, c = c, a
        rows.append([side(a), side(c)])
    return rows

def src(name):
    return open(os.path.join(CODE, name)).read().rstrip()

def codebox(label, text, open_=True):
    o = ' open' if open_ else ''
    return f'<details class="g-code"{o}><summary>{label}</summary><button type="button" class="copy">Copy</button><pre><code>{esc(text)}</code></pre></details>'

def ul(items):
    return '<ul>' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'

def ol(items):
    return '<ol>' + ''.join(f'<li>{x}</li>' for x in items) + '</ol>'

UPLOAD = {
    'uno': ol(['Install the <a href="https://www.arduino.cc/en/software" target="_blank" rel="noopener">Arduino IDE 2</a>.',
               'Plug the Uno in by USB. Choose <strong>Tools → Board → Arduino AVR Boards → Arduino Uno</strong> and pick its port under <strong>Tools → Port</strong>.',
               '{libs}Paste the same code you ran in Wokwi into a new sketch and click Upload (→).',
               'Open <strong>Tools → Serial Monitor</strong> and set it to <strong>{baud}</strong> baud.']),
    'xiao': ol(['Install the <a href="https://www.arduino.cc/en/software" target="_blank" rel="noopener">Arduino IDE 2</a>.',
                '<strong>File → Preferences → Additional boards manager URLs</strong>: paste <code>https://espressif.github.io/arduino-esp32/package_esp32_index.json</code>. Then <strong>Tools → Board → Boards Manager</strong>, search <strong>esp32</strong> (by Espressif Systems) and install version 3.x.',
                '{libs}Plug the XIAO in by USB-C. Choose <strong>Tools → Board → esp32 → XIAO_ESP32S3</strong> and pick its port. Set <strong>Tools → USB CDC On Boot → Enabled</strong> so the Serial Monitor works.',
                'Paste the same code you ran in Wokwi and click Upload (→). If it won\'t connect: hold the <strong>B</strong> (boot) button, tap <strong>R</strong> (reset), let go of B, then upload again.',
                'Open <strong>Tools → Serial Monitor</strong> at <strong>{baud}</strong> baud.']),
    'c6': ol(['Install the <a href="https://www.arduino.cc/en/software" target="_blank" rel="noopener">Arduino IDE 2</a>.',
              '<strong>File → Preferences → Additional boards manager URLs</strong>: paste <code>https://espressif.github.io/arduino-esp32/package_esp32_index.json</code>. Then <strong>Tools → Board → Boards Manager</strong>, search <strong>esp32</strong> (by Espressif Systems) and install version 3.x.',
              '{libs}Plug the C6 in by USB-C. Choose <strong>Tools → Board → esp32 → ESP32C6 Dev Module</strong> and its port. Set <strong>Tools → USB CDC On Boot → Enabled</strong> so the Serial Monitor works.',
              'Paste the code and click Upload (→). If it won\'t connect: hold <strong>BOOT</strong>, tap <strong>RESET</strong>, let go of BOOT, then upload again.',
              'Open <strong>Tools → Serial Monitor</strong> at <strong>{baud}</strong> baud.']),
    'esp32': ol(['Install the <a href="https://www.arduino.cc/en/software" target="_blank" rel="noopener">Arduino IDE 2</a> and the <strong>esp32</strong> boards (by Espressif Systems, version 3.x) from the Boards Manager. The boards URL is <code>https://espressif.github.io/arduino-esp32/package_esp32_index.json</code> (File → Preferences).',
                 '{libs}Plug the board in, choose <strong>Tools → Board → esp32 → ESP32 Dev Module</strong> and its port.',
                 'Paste the code from Wokwi and click Upload. If it says "Connecting...." for a long time, hold the <strong>BOOT</strong> button until it starts writing.',
                 'Open the Serial Monitor at <strong>{baud}</strong> baud.']),
    'pico': ol(['Install the <a href="https://www.arduino.cc/en/software" target="_blank" rel="noopener">Arduino IDE 2</a>. In <strong>File → Preferences → Additional boards manager URLs</strong> paste <code>https://github.com/earlephilhower/arduino-pico/releases/download/global/package_rp2040_index.json</code>, then install <strong>Raspberry Pi Pico/RP2040</strong> from the Boards Manager.',
                '{libs}Hold the Pico\'s <strong>BOOTSEL</strong> button while you plug it in (the first time only). Choose <strong>Tools → Board → Raspberry Pi Pico</strong>.',
                'Paste the code from Wokwi and click Upload. After the first time, the Pico shows up as a normal port.',
                'Open the Serial Monitor at <strong>{baud}</strong> baud.']),
}

def upload_html(board, libs, baud, real_board=None):
    l = ''
    if libs:
        l = '<strong>Tools → Manage Libraries</strong>: install ' + ', '.join(f'<strong>{esc(x)}</strong>' for x in libs) + '. '
    text = UPLOAD[board]
    if real_board:   # the real build uses a different C6 board from the one in Wokwi
        text = text.replace('ESP32C6 Dev Module', real_board)
    return text.replace('{libs}', l).replace('{baud}', str(baud))

# ---------- the page ----------
ALL = []   # (spec, steps) for the index

def render(P):
    S = Steps(); st = S.step
    pid = P['id']
    sections = []
    online = []
    sim = P.get('sim')
    if sim and sim.get('kind', 'wokwi') == 'wokwi':
        board = sim['board']
        b = BOARDS[board]
        for t, body in sim.get('pre', []):
            online.append(st(t, body))
        online.append(st(f"Open a new {b['name']} project in Wokwi",
            f'<p>Go to <a href="{sim.get("new", b["new"])}" target="_blank" rel="noopener">{sim.get("new", b["new"]).replace("https://", "")}</a>. You\'ll see a <code>sketch.ino</code> tab (the program) and a <code>diagram.json</code> tab (the circuit). Sign in (free) so you can save your work.</p>'))
        if sim.get('libs'):
            online.append(st('Add the libraries',
                '<p>Open the <strong>Library Manager</strong> tab and add ' + ', '.join(f'<strong>{esc(x)}</strong>' for x in sim['libs']) + '. A library is ready-made code that knows how to talk to a part, so you don\'t have to write that yourself.</p>'
                f'<p class="check"><strong>✅ Done when:</strong> A <code>libraries.txt</code> tab lists {"it" if len(sim["libs"]) == 1 else "them"}.</p>'))
        dj = diagram(board, sim['parts'], sim['wires'], sim.get('board_attrs'))
        online.append(st('Paste the circuit',
            '<p>Open <code>diagram.json</code>, select everything, delete it and paste this. It places every part and every wire for you. Then open the file again and find one wire: which part, which pin. If that is new, <a href="wokwi.html">Wokwi Level 2</a> reads a diagram.json line by line.</p>' + codebox('🔌 diagram.json', dj)
            + f'<p class="check"><strong>✅ Done when:</strong> {sim.get("see", "You can see the board and all the parts, joined by coloured wires. Drag parts apart if they overlap; the wires follow.")}</p>'))
        online.append(st('Paste the code',
            f'<p>Open <code>{sim.get("file", "sketch.ino")}</code>, delete what\'s there and paste the whole program. The comments say what each part does; the "why" step below explains the thinking.</p>' + codebox(f'⌨️ {sim.get("file", "sketch.ino")} (the full program)', src(sim['code']))))
        for t, body in sim.get('tests', []):
            online.append(st(t, body))
    elif sim:
        for t, body in sim.get('steps', []):
            online.append(st(t, body))
    def whystep():
        return st('Understand the code (the why)', whys(P['why'], '<p>You can make it work without this, but this is where the learning is. Each part of the program, and <strong>why</strong> it\'s written that way:</p>')
            + (f'<p class="check"><strong>✅ Done when:</strong> Test yourself: {P["predict"]}</p>' if P.get('predict') else ''))
    if P.get('why') and not P.get('why_after_real'):
        online.append(whystep())
    for t, body in P.get('yours', []):
        online.append(st(t, body))
    if online:
        sections.append((P.get('partA', '💻 Part A: Prototype it online (free, no parts)'), P.get('partA_note', ''), online))

    real = []
    if P.get('parts'):
        real.append(st('Know your parts', parts_html([(a, b, c) for a, b, c, *_ in P['parts']], '<p>Before you buy or wire anything: what each part is, and what it does in this build.</p>')))
        buy = [[a.split(' ', 1)[1] if a[:1] and not a[:1].isalnum() else a, r[0] if len(r) > 0 else '1', r[1] if len(r) > 1 else ''] for a, b, c, *r in P['parts']]
        real.append(st('Get the parts', table(['Part', 'How many', 'About'], buy) + (f'<p class="hint">💡 {P["buy_note"]}</p>' if P.get('buy_note') else '')))
    if sim and sim.get('kind', 'wokwi') == 'wokwi' and not P.get('no_upload'):
        real.append(st('Upload the code from your computer', upload_html(sim['board'], sim.get('libs', []), sim.get('baud', 115200), P.get('upload_board'))
            + f'<p class="check"><strong>✅ Done when:</strong> {P.get("upload_check", "The Serial Monitor shows the same messages as in Wokwi.")}</p>'))
        rows = wiring_rows(sim['board'], sim['parts'], sim['wires'], sim.get('names'))
        # A build whose real circuit differs from the online one (one Wokwi board playing two devices) gives its own rows.
        intro = 'Make these connections; they match the Wokwi circuit exactly.'
        if P.get('real_wires'):
            rows, intro = P['real_wires'], P['real_wires_intro']
        real.append(st('Wire it on a breadboard', f'<p>Unplug USB first. {intro}</p>' + table(['From', 'To'], rows)
            + (P.get('wire_note') or '') + f'<p class="check"><strong>✅ Done when:</strong> {P.get("wire_check", "Plugged back in by USB, it behaves exactly like the simulation.")}</p>'))
    for t, body in P.get('real', []):
        real.append(st(t, body))
    if P.get('why') and P.get('why_after_real'):
        real.append(whystep())
    if real:
        sections.append((P.get('partB', '🔧 Part B: Make it real'), P.get('partB_note', ''), real))

    build = [st(t, body) for t, body in P.get('build', [])]
    if P.get('safety'):
        build.append(st('Safety check', ul(P['safety'])))
    if build:
        sections.append((P.get('partC', '🛠️ Part C: Build it'), P.get('partC_note', ''), build))

    more = ''
    if P.get('more'):
        more += '<h2>💡 What else you can do with it</h2><p class="muted">Each idea builds on what you just made.</p>' + ul(P['more'])
    if P.get('challenges'):
        more += '<section class="challenge"><h2>🏆 Challenges (no hints)</h2>' + ul(P['challenges']) + '</section>'

    howto = '<h2>What it does</h2>' + ul(P['does']) + f'<p class="muted">{P.get("howto_note", "")}</p>'
    page(f'build-{pid}.html', P['title'], f'guide.html?p={pid}', 'Project guide', f'Exact build · {P["meta"]}',
         P['lede'], howto, sections, more, 'build-' + pid)
    ALL.append((P, S.n))
    return S.n

def load(groups):
    specs = []
    for g in groups:
        m = importlib.import_module('b.' + g)
        specs += m.BUILDS
    return specs

def write_index():
    # data/exact-builds.js: which projects have an exact build, read by the site (index, guide) and the app's data build.
    path = os.path.join(ROOT, 'data', 'exact-builds.js')
    have = {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'build-*.html'))):
        pid = os.path.basename(f)[6:-5]
        n = len(re.findall(r'data-step="', open(f).read()))
        have[pid] = {'href': f'build-{pid}.html', 'steps': n}
    js = ('// Generated by tools/exact/builds.py. Every project with an exact step-by-step build page.\n'
          'window.EXACT_BUILDS = ' + json.dumps(have, separators=(',', ':')) + ';\n'
          '(window.PROJECTS || []).forEach(function (p) { if (!p.exact && EXACT_BUILDS[p.id]) p.exact = EXACT_BUILDS[p.id].href; });\n')
    open(path, 'w').write(js)
    return len(have)

if __name__ == '__main__':
    groups = sys.argv[1:] or sorted(os.path.basename(f)[:-3] for f in glob.glob(os.path.join(HERE, 'b', 'g*.py')))
    for P in load(groups):
        n = render(P)
        print(f'build-{P["id"]}.html: {n} steps')
    print('exact builds listed:', write_index())
