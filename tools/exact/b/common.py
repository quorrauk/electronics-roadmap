# Shared text for the build specs.
from builds import codebox, src, ul, ol, esc, upload_html, whys
from lib import table, snip, explain

TC = '<a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a>'
FALSTAD = '<a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a>'

def tc_new(what='a new circuit'):
    return (f'<p>Open {TC}, sign in (free) and click <strong>Create → Circuit</strong> for {what}. '
            'On the right is the <strong>Components</strong> panel: change its drop-down from <em>Basic</em> to <em>All</em> if you can\'t find a part, '
            'or type its name in the search box. Drag a part onto the workplane, then click it to set its value in the small box that appears.</p>')

def place(rows, intro='<p>Place these parts on the breadboard. Holes are named by column letter and row number, like <strong>e12</strong>.</p>'):
    """rows: (part, setting, where)"""
    return intro + table(['Part', 'Set it to', 'Where'], rows)

def wires(rows, intro='<p>Now the wires. Click a hole to start a wire and click the end hole to finish it. Click a wire to change its colour: use red for +, black for −.</p>'):
    return intro + table(['From', 'To', 'Colour'], rows)

TC_SIM = '<p>Press <strong>Start Simulation</strong> (top right). Press <strong>Stop Simulation</strong> before you change anything.</p>'

MULTI = ('<p>To measure, drag a <strong>Multimeter</strong> onto the workplane, click it and choose <strong>Voltage</strong>, <strong>Current</strong> or <strong>Resistance</strong>. '
         'Its red lead is +, its black lead is −. Voltage is measured <em>across</em> a part (one lead each side); current is measured <em>in line</em> (you break the circuit and the meter becomes part of the wire).</p>')

LIPO = [
    'Use a lithium battery <strong>with a protection circuit</strong> and charge it with a proper charger board, never directly from USB. Match the two: the charger\'s current (mA) must be no more than the battery\'s capacity (mAh), or the lower limit in the battery\'s datasheet. A standard TP4056 module charges at 1 A, so it only suits cells of 1000 mAh or more unless you change its resistor.',
    'Never puncture, bend, crush or short a lithium battery. If one swells, gets hot or smells sweet, stop using it and take it to a battery recycling point.',
    'Don\'t leave it charging unattended or overnight, and don\'t charge it while you\'re wearing it.',
]

WEARABLE = [
    'No bare metal or solder joints against skin: cover the back with felt, fabric or Kapton tape.',
    'Keep LEDs dim enough not to dazzle people (and to save battery).',
]

MAINS = 'Nothing in this build touches mains (230 V) electricity. Never open a plug, socket or anything that plugs into the wall to "add" electronics to it.'

# ---- Shared bits for prop builds ----
DF_PART = ('🔊 DFPlayer Mini + microSD card (any size up to 32 GB) + 3 W 4–8 Ω speaker', 'A tiny MP3 player with its own amplifier. The board sends it a 10-byte command over serial and it plays a file from the card.', 'Real sound effects, much louder and richer than a buzzer.', '1', '£4–6')

def df_step(tracks):
    """tracks: list of (number, what)"""
    rows = [[f'<code>/mp3/{n:04d}.mp3</code>', w] for n, w in tracks]
    return ('Prepare the sound card', '<p>Format the microSD card as <strong>FAT32</strong>. Make a folder called <code>mp3</code> and put your sounds in it with exactly these names:</p>' + table(['File', 'Sound'], rows)
            + '<p>Find free sound effects on freesound.org (check each one\'s licence) or record your own. Trim them in Audacity and export as MP3.</p>'
            + '<p>Wire the DFPlayer: <strong>VCC</strong> → 5V, <strong>GND</strong> → GND, its <strong>TX</strong> → the board\'s RX pin, its <strong>RX</strong> → the board\'s TX pin <strong>through a 1 kΩ resistor</strong> (cuts the hiss), <strong>SPK1/SPK2</strong> → the speaker.</p>'
            + '<p class="check"><strong>✅ Done when:</strong> Each action plays its sound. Nothing? Check TX/RX aren\'t swapped and the files are in <code>/mp3</code> with four-digit names.</p>')

SERVO_POWER = ('Power the servos properly', '<p>Big servos pull 1–2 A each when they start or strain. Power them from a <strong>5–6 V UBEC</strong> (a small switching regulator) fed from the battery pack, never from the board\'s 5V pin. Join the UBEC\'s GND to the board\'s GND, and put a <strong>1000 µF capacitor</strong> across the servo power near the servos.</p><p class="check"><strong>✅ Done when:</strong> The board doesn\'t reset when the servos move, and the servos don\'t twitch. Twitching usually means a missing shared ground or a weak supply.</p>')
