# Shared helpers for the "Code the chips" track. Each lesson is a plain dict, turned into JSON by tools/exact/codetrack.py.
import textwrap

def L(id, title, idea, why, predict, sketch, circuit, explain, done, challenges, bug, quiz, look, libs=()):
    code, q, opts, a, pwhy = predict
    fixed, old, new, symptom, bwhy = bug
    return dict(id=id, title=title, idea=idea.strip(), why=why, predict=dict(code=code.strip(), q=q, opts=opts, a=a, why=pwhy),
                sketch=sketch.strip(), circuit=circuit, explain=explain, done=done, challenges=challenges,
                bug=dict(fixed=fixed.strip(), old=old, new=new, symptom=symptom, why=bwhy),
                quiz=[dict(q=x[0], opts=x[1], a=x[2], why=x[3]) for x in quiz], look=look, libs=list(libs))

def Boss(build, title, brief, hints, circuit, starter, solution, done, real, libs=()):
    return dict(libs=list(libs), build=build, title=title, brief=brief.strip(), hints=hints, circuit=circuit, starter=starter.strip(),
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

# Stage B parts. I2C on the Uno is A4 (SDA) and A5 (SCL).
def servo(id, pin, label='Servo'):
    return [(id, 'wokwi-servo', {}, label)], [(f'{id}:PWM', f'uno:{pin}', 'orange'), (f'{id}:V+', 'uno:5V', 'red'), (f'{id}:GND', 'uno:GND.1', 'black')]

def ring(id, pin, n=16):
    return [(id, 'wokwi-led-ring', {'pixels': n}, f'{n}-LED NeoPixel ring')], [(f'{id}:DIN', f'uno:{pin}', 'green'), (f'{id}:VCC', 'uno:5V', 'red'), (f'{id}:GND', 'uno:GND.2', 'black')]

def oled(id='oled'):
    return [(id, 'board-ssd1306', {'i2cAddress': '0x3c'}, '0.96" OLED screen (I²C, SSD1306)')], [(f'{id}:SDA', 'uno:A4', 'blue'), (f'{id}:SCL', 'uno:A5', 'purple'), (f'{id}:VCC', 'uno:5V', 'red'), (f'{id}:GND', 'uno:GND.3', 'black')]

def mpu(id='imu'):
    return [(id, 'wokwi-mpu6050', {}, 'MPU6050 motion sensor (I²C)')], [(f'{id}:SDA', 'uno:A4', 'blue'), (f'{id}:SCL', 'uno:A5', 'purple'), (f'{id}:VCC', 'uno:5V', 'red'), (f'{id}:GND', 'uno:GND.3', 'black')]

def rtc(id='rtc'):
    return [(id, 'wokwi-ds1307', {}, 'DS1307 real-time clock (I²C)')], [(f'{id}:SDA', 'uno:A4', 'blue'), (f'{id}:SCL', 'uno:A5', 'purple'), (f'{id}:5V', 'uno:5V', 'red'), (f'{id}:GND', 'uno:GND.3', 'black')]

def tft(id='tft'):
    return [(id, 'wokwi-ili9341', {}, '2.4" colour TFT (SPI, ILI9341)')], [
        (f'{id}:CS', 'uno:10', 'orange'), (f'{id}:D/C', 'uno:9', 'yellow'), (f'{id}:MOSI', 'uno:11', 'blue'), (f'{id}:SCK', 'uno:13', 'purple'),
        (f'{id}:MISO', 'uno:12', 'gray'), (f'{id}:RST', 'uno:8', 'white'), (f'{id}:LED', 'uno:5V', 'red'), (f'{id}:VCC', 'uno:5V', 'red'), (f'{id}:GND', 'uno:GND.2', 'black')]

# Stage C: the XIAO ESP32-S3 (board id "xiao"). Its pins are D0-D10, 3V3, 5V and GND, and it runs at 3.3 V.
def xled(id, pin, colour='red'):
    rid = 'r' + id
    return [(rid, 'wokwi-resistor', {'value': '220'}, '220 Ω resistor'), (id, 'wokwi-led', {'color': colour}, f'{colour.title()} LED')], \
           [(f'xiao:{pin}', f'{rid}:1', colour), (f'{rid}:2', f'{id}:A', colour), (f'{id}:C', 'xiao:GND', 'black')]

def xbutton(id, pin, colour='blue', label=None):
    attrs = {'color': colour}
    if label: attrs['label'] = label
    return [(id, 'wokwi-pushbutton', attrs, f'Button ({label or colour})')], [(f'{id}:1.l', f'xiao:{pin}', colour), (f'{id}:2.l', 'xiao:GND', 'black')]

def xpot(id, pin, label='Knob'):
    return [(id, 'wokwi-potentiometer', {}, label)], [(f'{id}:VCC', 'xiao:3V3', 'red'), (f'{id}:GND', 'xiao:GND', 'black'), (f'{id}:SIG', f'xiao:{pin}', 'green')]

def xring(id, pin, n=12, label=None):
    return [(id, 'wokwi-led-ring', {'pixels': n}, label or f'{n}-LED NeoPixel ring')], [(f'{id}:DIN', f'xiao:{pin}', 'green'), (f'{id}:VCC', 'xiao:5V', 'red'), (f'{id}:GND', 'xiao:GND', 'black')]

def xencoder(id, clk, dt, sw, label='Rotary encoder (dial)'):
    return [(id, 'wokwi-ky-040', {}, label)], [(f'{id}:CLK', f'xiao:{clk}', 'green'), (f'{id}:DT', f'xiao:{dt}', 'blue'), (f'{id}:SW', f'xiao:{sw}', 'yellow'),
                                               (f'{id}:VCC', 'xiao:3V3', 'red'), (f'{id}:GND', 'xiao:GND', 'black')]

def xoled(id='oled'):
    # I2C on the XIAO is D4 (SDA) and D5 (SCL).
    return [(id, 'board-ssd1306', {'i2cAddress': '0x3c'}, '0.96" OLED screen (I²C, SSD1306)')], [(f'{id}:SDA', 'xiao:D4', 'blue'), (f'{id}:SCL', 'xiao:D5', 'purple'), (f'{id}:VCC', 'xiao:3V3', 'red'), (f'{id}:GND', 'xiao:GND', 'black')]
