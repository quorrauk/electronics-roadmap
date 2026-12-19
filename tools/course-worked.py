#!/usr/bin/env python3
"""Insert a 'what to look for' and worked-example block into tool-course steps.
Safe to run again: a step that already has class="worked" is left alone.
"""
import re, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

def block(look, lines, then):
    items = ''.join(f'<li>{x}</li>' for x in lines)
    # A details block, not a div: the app's course parser ends a step at the first </div></li>.
    return (f'<details class="worked" open><summary>What you\'re looking for, and the worked example</summary>'
            f'<p><strong>What you\'re looking for.</strong> {look}</p>'
            f'<p><strong>Worked example.</strong></p><ol>{items}</ol>'
            f'<p>{then}</p></details>')

TINK = {
2: block(
    'The LED lights only one way round, and the current is limited by the coin cell itself, not by a resistor.',
    ['The cell is marked 3 V. That is the push.',
     'A red LED uses about 2 V of that push while it is lit. About 1 V is left.',
     'There is no resistor, so the left-over voltage is dropped inside the battery. If the meter reads 36 mA, R = 1 ÷ 0.036 ≈ 28 Ω. That is the battery\'s hidden resistance.',
     'A 9 V battery does not have that much hidden resistance. The same LED with no resistor would take a damaging current.'],
    'Measure V across the lit LED and A in the loop. Then do the subtraction and the division yourself before you read the app\'s worked lines.'),
3: block(
    'The meter should read a current you can predict, and the LED should stay under about 20 mA.',
    ['Battery 9 V. Red LED about 2 V. The resistor gets the rest: 9 − 2 = 7 V.',
     'Resistor set to 470 Ω. I = 7 ÷ 470 = 0.0149 A = 14.9 mA.',
     'Change the resistor to 1 kΩ. I = 7 ÷ 1000 = 7 mA. About half, so the LED dims.',
     'Power in the resistor: P = I² × R. At 15 mA and 470 Ω, P = 0.015² × 470 ≈ 0.11 W, under a ¼ W resistor\'s rating.'],
    'Predict the current before you press Start Simulation. Then put the meter on A, in the loop, and compare.'),
4: block(
    'The LED on pin 13 blinks, and the current from the pin stays inside what the pin can give.',
    ['An Uno pin at HIGH is about 5 V. Red LED about 2 V. The 220 Ω resistor gets 5 − 2 = 3 V.',
     'I = 3 ÷ 220 = 0.0136 A = 13.6 mA.',
     '13.6 mA is under the LED\'s 20 mA and under the pin\'s 20 mA design limit.',
     'delay(200) on and delay(200) off is 400 ms per blink. 1 ÷ 0.4 = 2.5 blinks a second.'],
    'Count the blinks for 2 seconds. You should see about 5. If the timing is wrong, the delay values are the first thing to check.'),
5: block(
    'The same blink, now written as code you can point at line by line.',
    ['setup() runs once. loop() runs forever.',
     'digitalWrite(13, HIGH) puts about 5 V on pin 13. LOW puts 0 V.',
     'With the same 220 Ω resistor, the on current is still 13.6 mA. Changing the code changes the timing, not that current.',
     'delay(500) on and off: one blink is 1 s, so 1 blink a second.'],
    'Change one delay, predict the new blink rate, then run it. The maths is the check, not the copying.'),
6: block(
    'A released button reads HIGH, a pressed button reads LOW, and the current through the button stays tiny.',
    ['The internal pull-up is about 20 kΩ to 50 kΩ. Use 20 kΩ for the worst case.',
     'Pressed, the button connects the pin to GND, so 5 V is across the pull-up.',
     'I = 5 ÷ 20,000 = 0.00025 A = 0.25 mA. Safe.',
     'Released, the pin is held at 5 V and the button carries no current.'],
    'Watch the Serial Monitor: 1 or HIGH released, 0 or LOW pressed. If it flickers with nothing touching it, the pin is floating and the pull-up is missing.'),
7: block(
    'The knob gives a voltage from 0 to 5 V, the board turns that into 0 to 1023, and the LED brightness follows.',
    ['Knob half way: about 2.5 V.',
     'Reading = 2.5 ÷ 5 × 1023 ≈ 512.',
     'Brightness = 512 × 255 ÷ 1023 ≈ 127, about half of 255.',
     'The LED current is still set by its resistor. PWM changes how long that current flows, not the resistor value.'],
    'Measure the middle leg to GND while you turn the knob. Half the voltage should give about half the reading.'),
8: block(
    'The servo reaches the angle you asked for, and its power comes from 5 V, not from a pin.',
    ['A sweep of 180 steps with delay(10) takes 180 × 10 = 1,800 ms = 1.8 s.',
     'An SG90 can turn 60° in about 0.1 s, so 180° in about 0.3 s. 1.8 s is slower, so the servo can keep up.',
     'Stall current can be about 650 mA. A pin can give about 40 mA. The servo supply must be the 5 V rail.'],
    'If the servo twitches and the board resets, look at the power before you look at the code.'),
9: block(
    'In the dark the divider voltage crosses a threshold you chose from your own measurements.',
    ['LDR about 10 kΩ in room light, 1 MΩ in the dark. Partner resistor 10 kΩ, 5 V supply.',
     'Room light: V = 5 × 10 ÷ (10 + 10) = 2.5 V, reading about 512.',
     'Dark: 1 MΩ = 1000 kΩ. V = 5 × 10 ÷ (1000 + 10) ≈ 0.05 V, reading about 10.',
     'A threshold between those two readings is what "dark" means for your circuit. Measure yours; do not copy a number.'],
    'Write down the bright reading and the dark reading. The threshold is a number between them.'),
}

WOK = {
2: block(
    'The LED blinks, and you can say why it is dimmer than the same circuit on an Uno.',
    ['An ESP32 pin at HIGH is 3.3 V, not 5 V. Red LED about 2 V. A 220 Ω resistor gets 3.3 − 2 = 1.3 V.',
     'I = 1.3 ÷ 220 = 0.0059 A = 5.9 mA.',
     'On an Uno the same parts gave 13.6 mA. Less than half the current, so dimmer.',
     'If you want it brighter, the resistor must be smaller: for 10 mA, R = 1.3 ÷ 0.010 = 130 Ω.'],
    'Hover the LED or reason from the pin voltage. Dimmer is expected on 3.3 V. A dark LED is a wiring or pin problem.'),
3: block(
    'You can point at one wire in diagram.json and say which two pins it joins.',
    ['A connection looks like ["led1:A", "esp:25", "green", []].',
     'led1 is the part id. A is the LED\'s anode pin. esp:25 is GPIO 25.',
     'top and left only move the picture. They do not change the circuit.',
     'If the LED stays dark, check the id and the pin name against this line before you change the code.'],
    'Pick one connection, find both ends on the bench, and say the pin names out loud.'),
6: block(
    'The LED changes every 500 ms, and a button press is printed at once, even while the LED is waiting.',
    ['millis() counts milliseconds since the board started.',
     'now - lastChange >= 500 means half a second has passed. 500 ms = 0.5 s, so the LED changes twice a second.',
     'A full blink is on plus off: 0.5 + 0.5 = 1 s, so 1 blink a second.',
     'delay(500) would freeze the board for that half second, and a button press during it would be missed.'],
    'Press the button while the LED is blinking. The print should appear immediately. If it waits for the blink, the code is still using delay.'),
9: block(
    'The screen shows a temperature, and you know which two wires carry every I²C device.',
    ['I²C uses SDA (data) and SCL (clock). On this ESP32 those are pins 21 and 22.',
     'Each device has an address. The OLED is often 0x3C. A second device needs a different address, or it collides.',
     'A DHT22 reading of 21.5 means 21.5 °C. If the screen shows nan, the sensor was not read: check the pins and the library before you doubt the number.'],
    'Unplug SDA only, run again, and read the error. That tells you which wire the screen was using.'),
}

def inject(path, mapping):
    html = path.read_text()
    changed = 0
    def repl(m):
        nonlocal changed
        n = int(m.group(1))
        body = m.group(2)
        if n not in mapping or 'class="worked"' in body:
            return m.group(0)
        changed += 1
        block_html = mapping[n]
        if '<p class="check">' in body:
            body = body.replace('<p class="check">', block_html + '<p class="check">', 1)
        else:
            body = body + block_html
        return m.group(0).replace(m.group(2), body, 1)
    html2 = re.sub(r'data-n="(\d+)"><label class="tick"><input type="checkbox" data-step="\d+"> <strong>[\s\S]*?</strong></label><div class="sc-body">([\s\S]*?)</div></li>', repl, html)
    path.write_text(html2)
    return changed

if __name__ == '__main__':
    print('tinkercad', inject(ROOT / 'tinkercad.html', TINK))
    print('wokwi', inject(ROOT / 'wokwi.html', WOK))
