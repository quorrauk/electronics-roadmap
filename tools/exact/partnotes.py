# Fills a blank "What it is" or "Why it's here" on an exact-build part card.
# Specs in tools/exact/b/*.py can leave those strings empty; the page generator
# calls notes() so a learner never sees an empty card. A filled spec string is kept.
import re

def _clean(name):
    return re.sub(r'^[^\w(+]+', '', name or '').strip()

# More specific patterns first. Each entry: regex, what it is, why it is in a build.
RULES = [
    (r'xiao|esp32|arduino|attiny|pi zero|raspberry pi|\bpi 5\b|\bpi 4\b',
     'A microcontroller or small computer board. It runs the program, reads the inputs and drives the outputs.',
     'It is the brain of the build. Sensors, buttons and lights are wired back to its pins, and the program decides what they do.'),
    (r'ws2812|neopixel|sk6805|pl9823|led ring|led strip|led jewel|led stick|led matrix',
     'Addressable LEDs. Each one has a tiny chip, so one data wire can set the colour and brightness of every LED in the chain.',
     'They make the colour, chase or flicker. The program sends a colour for each LED; the LEDs pass the rest of the data along the chain.'),
    (r'\bled\b|light bulb|filament',
     'A light source. An LED lights when current flows the right way and needs a resistor (or a driver) to set that current. A filament lamp lights from its rated voltage.',
     'It is the visible output: a status light, a glow, or the thing the build is there to show.'),
    (r'resistor|10 kω|220 Ω|330 Ω|100 Ω|passives',
     'A resistor sets a current or shares a voltage. Its value is in ohms, often shown by colour bands or printed as 4k7 for 4.7 kΩ.',
     'It protects an LED, pulls a pin to a known level, or forms a divider. Without it, current is limited only by whatever else is in the path.'),
    (r'capacitor|µf|uf ',
     'A capacitor stores a small amount of charge. It smooths a supply, or blocks steady DC while passing a changing signal.',
     'It stops the supply dipping when a part suddenly draws current, or it sets a time or a filter with a resistor.'),
    (r'lipo|li-ion|18650|coin cell|cr2032|battery|power bank|aa pack',
     'The power source. Its voltage is printed on it. Capacity, in mAh, says how long it can run; a protection board stops a lithium cell being over-discharged or shorted.',
     'The build runs from it when it is not plugged into USB. The voltage and the peak current have to suit every part downstream.'),
    (r'tp4056|charger|mcp73831',
     'A lithium charger board. It takes 5 V from USB and charges a single LiPo cell safely, then stops.',
     'A bare LiPo must not be charged from a plain 5 V supply. This board is the safe way to refill it, as long as its charge current (mA) is no more than the cell\'s capacity (mAh).'),
    (r'ubec|buck|ldo|regulator|boost',
     'A voltage regulator. It turns one DC voltage into a steady lower (or higher) one that the rest of the circuit can use.',
     'LEDs, boards and servos often need a different voltage from the battery. The regulator is what makes those voltages meet.'),
    (r'mosfet|transistor',
     'An electronic switch. A small voltage on its control pin lets a much larger current flow through the load.',
     'A microcontroller pin cannot power a motor, fan, strip or high-current lamp by itself. The transistor or MOSFET does the heavy switching.'),
    (r'servo',
     'A motor that moves to an angle you command, usually 0° to 180°. It needs its own supply current while it moves.',
     'It moves a physical part: a latch, a wing, an ear, a faceplate. The board sends the angle; the servo does the moving.'),
    (r'oled|tft|gc9a01|ili9341|ssd1306|e-paper|display|screen|monitor',
     'A small screen. It shows text or graphics sent by the board over I²C or SPI.',
     'It is how the build talks back without a computer: a reading, a menu, a face, or a HUD.'),
    (r'buzzer|speaker|pam83|pam84|max98357|dfplayer|audio',
     'A sound output. A passive buzzer needs a changing signal; a speaker usually needs an amplifier board.',
     'It gives the build a voice, a beep or an alert when a light alone would be missed.'),
    (r'microphone|inmp441',
     'A microphone turns sound into a signal the board can read, often over I²S.',
     'Voice commands, a clap, or a sound level all start here.'),
    (r'button|switch|microswitch|encoder|ky-040|reed',
     'A switch or button. Closed, it connects two points; open, it breaks that path. An encoder also reports which way it was turned.',
     'It is the human input: start, change mode, or tell the board that something moved.'),
    (r'potentiometer|\bpot\b|knob',
     'A potentiometer is a resistor with a knob. The middle leg gives a voltage between the two ends, depending on the knob position.',
     'It is an analogue control: brightness, volume, a set-point, or a steering input the board can read.'),
    (r'fsr|force',
     'A force-sensitive resistor. Pressing it lowers its resistance, so a divider voltage changes with how hard you press.',
     'It turns a squeeze, a step or a paw-press into a number the board can read.'),
    (r'mpu6050|lsm6|bmi270|bno085|imu|accelerometer',
     'A motion sensor. It reports acceleration and rotation, so the board can tell tilt, shake and movement.',
     'Gestures, steps and "which way up" all come from this chip.'),
    (r'max30102|heart',
     'An optical heart-rate sensor. LEDs shine into the skin and a detector watches the pulse of returning light.',
     'It gives a pulse reading for a wearable, without wires stuck to the chest.'),
    (r'sht40|dht|temperature|humidity|thermal|mlx90640',
     'A sensor that measures temperature, humidity, or both. Some thermal sensors also show a heat picture.',
     'The build reacts to the room, the body, or a warm object, using a number the board can read.'),
    (r'ldr|light sensor|photoresistor',
     'A light sensor. Its resistance falls as the light gets brighter, so a divider voltage follows the light level.',
     'It lets the build know whether it is day, night, covered, or pointed at a lamp.'),
    (r'hc-sr04|ultrasonic|ld2450|radar|pir|vl53|tof|distance',
     'A distance or presence sensor. It reports how far something is, or that something moved into range.',
     'The build can wake, warn, or change behaviour when a person or object comes near.'),
    (r'ir led|ir receiver|infrared',
     'An infrared transmitter and receiver. The LED sends invisible pulses; the receiver turns matching pulses back into a signal.',
     'It is a simple remote-control link, or a way to detect a reflected beam.'),
    (r'magnetometer|qmc5883|compass',
     'A magnetometer measures the direction of a magnetic field, including the Earth\'s.',
     'It gives a heading, so the build knows which way it is pointing.'),
    (r'camera',
     'A camera module. It sends pictures to the board or computer that is running the program.',
     'Vision builds (a viewfinder, object detection, a translator) start with the image from this module.'),
    (r'usb|power supply|psu',
     'The wired power input. USB gives 5 V; a supply or power bank must be able to provide the current the build draws.',
     'It powers the build on the bench and, for a rechargeable build, charges the battery.'),
    (r'wire|cable|connector|jst|header|socket|xt30',
     'The connections: wire, plugs and sockets that carry power and signals from one part to the next.',
     'A circuit only works if every needed connection is actually made, and made the right way round. These parts are that path.'),
    (r'breadcrumb|breadboard',
     'A breadboard holds parts and joins them in rows, with no soldering.',
     'It is the practice bench: you can move a wire and try again before anything is permanent.'),
    (r'printed|case|enclosure|housing|helmet|mask|frame|cuff|strap|band|glove|fabric|resin|acrylic|diffuser|pendant|bezel|filament',
     'The physical body of the build: a case, a wearable mount, or a diffuser that shapes the light.',
     'Electronics only become a gadget when they are held safely, aimed correctly, and comfortable to wear or carry.'),
]

FALLBACK_WHAT = 'A part listed for this build. Read its name for the size, rating or model, and check that against what you buy.'
FALLBACK_WHY = 'The build needs it for the job its name describes: power, sensing, a connection, or the physical thing that holds the electronics.'

def notes(name):
    text = (name or '').lower()
    plain = _clean(name)
    if re.search(r'resistor', text) and re.search(r'capacitor', text):
        return ('Resistors set currents and share voltages. Capacitors store a little charge and smooth a supply.',
                'Together they set the timing, the LED current and the steadiness of the power in this build. Check each value in the build steps before you fit it.')
    if re.search(r'\bled', text) and re.search(r'switch|button', text):
        return ('LEDs make the light. A switch or button turns that light, or the whole circuit, on and off.',
                'The LEDs are the output you see. The switch is how you control them, or how the board is powered.')
    if re.search(r'\bpcb|printed circuit', text):
        return ('A printed circuit board: copper tracks on a board, made to your design, with holes or pads for the parts.',
                'It replaces the breadboard. Once the design is right, the board holds every connection in the same place every time.')
    for pat, what, why in RULES:
        if re.search(pat, text):
            return what, why
    if plain:
        return (f'{plain}. Check the rating, size or model in the name before you buy or wire it.',
                FALLBACK_WHY)
    return FALLBACK_WHAT, FALLBACK_WHY
