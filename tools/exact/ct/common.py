# Shared helpers for the "Code the chips" track. Each lesson is a plain dict, turned into JSON by tools/exact/codetrack.py.
import textwrap

def L(id, title, idea, why, predict, sketch, circuit, explain, done, challenges, bug, quiz, look):
    code, q, opts, a, pwhy = predict
    fixed, old, new, symptom, bwhy = bug
    return dict(id=id, title=title, idea=idea.strip(), why=why, predict=dict(code=code.strip(), q=q, opts=opts, a=a, why=pwhy),
                sketch=sketch.strip(), circuit=circuit, explain=explain, done=done, challenges=challenges,
                bug=dict(fixed=fixed.strip(), old=old, new=new, symptom=symptom, why=bwhy),
                quiz=[dict(q=x[0], opts=x[1], a=x[2], why=x[3]) for x in quiz], look=look)

def Boss(build, title, brief, hints, circuit, starter, solution, done, real):
    return dict(build=build, title=title, brief=brief.strip(), hints=hints, circuit=circuit, starter=starter.strip(),
                solution=solution.strip(), done=done, real=real)

# Circuits: (parts, wires). Parts are (id, wokwi type, attrs, label). The Uno is always "uno".
BUILTIN_ONLY = ([], [])
LED8 = ([('r1', 'wokwi-resistor', {'value': '220'}, '220 Ω resistor'), ('led', 'wokwi-led', {'color': 'red'}, 'Red LED')],
        [('uno:8', 'r1:1', 'orange'), ('r1:2', 'led:A', 'orange'), ('led:C', 'uno:GND.1', 'black')])
MORSE_PARTS = [('lamp', 'wokwi-led', {'color': 'yellow'}, 'Signal lamp (LED)'), ('r1', 'wokwi-resistor', {'value': '220'}, '220 Ω resistor'), ('bz', 'wokwi-buzzer', {}, 'Buzzer')]
MORSE_WIRES = [('uno:8', 'r1:1', 'yellow'), ('r1:2', 'lamp:A', 'yellow'), ('lamp:C', 'uno:GND.2', 'black'), ('bz:2', 'uno:7', 'orange'), ('bz:1', 'uno:GND.2', 'black')]

def button(id, pin, colour='blue', label=None):
    attrs = {'color': colour}
    if label: attrs['label'] = label
    return [(id, 'wokwi-pushbutton', attrs, f'Button ({label or colour})')], [(f'{id}:1.l', f'uno:{pin}', colour), (f'{id}:2.l', 'uno:GND.1', 'black')]

def led(id, pin, colour='red', r='r_' ):
    rid = 'r' + id
    return [(rid, 'wokwi-resistor', {'value': '220'}, '220 Ω resistor'), (id, 'wokwi-led', {'color': colour}, f'{colour.title()} LED')], \
           [(f'uno:{pin}', f'{rid}:1', colour), (f'{rid}:2', f'{id}:A', colour), (f'{id}:C', 'uno:GND.2', 'black')]

def pot(id, pin, label='Knob'):
    return [(id, 'wokwi-potentiometer', {}, label)], [(f'{id}:VCC', 'uno:5V', 'red'), (f'{id}:GND', 'uno:GND.3', 'black'), (f'{id}:SIG', f'uno:{pin}', 'green')]

def buzzer(id, pin):
    return [(id, 'wokwi-buzzer', {}, 'Buzzer')], [(f'{id}:2', f'uno:{pin}', 'orange'), (f'{id}:1', 'uno:GND.2', 'black')]

def join(*bits):
    parts, wires = [], []
    for p, w in bits: parts += p; wires += w
    return parts, wires
