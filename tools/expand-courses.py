#!/usr/bin/env python3
"""Add click-by-click lists to the existing tool courses. Step numbers stay the same.
Safe to run again: a step that already has class="clicks" is left alone.
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1]

METER = '<a href="meter.html">multimeter tutorial</a>'

TINK = {
1: """<ol class="clicks">
<li>Open <a href="https://www.tinkercad.com/" target="_blank" rel="noopener">tinkercad.com</a> and sign in. Choose a personal account if you are learning on your own.</li>
<li>On the dashboard, open <strong>Circuits</strong> in the left-hand list, then click <strong>Create new Circuit</strong>.</li>
<li>The middle of the window is the workplane. The right-hand panel is the parts drawer. The bar along the top has rotate, delete, undo and the wire colour. <strong>Start Simulation</strong> and <strong>Code</strong> are at the top right.</li>
<li>Click the project name at the top left and rename it <strong>Hello LED</strong>.</li>
<li>Scroll the workplane with the mouse wheel. Hold the middle button, or the space bar, and drag to move the view.</li>
</ol>""",
2: """<ol class="clicks">
<li>Start a new circuit. In the parts drawer, set the dropdown to <strong>Basic</strong>.</li>
<li>Drag a <strong>Coin Cell Battery 3V</strong> and an <strong>LED</strong> onto the workplane.</li>
<li>Hover the LED legs. Tinkercad shows the names. The bent leg is the anode (+). The straight leg is the cathode (−).</li>
<li>Click the battery +, then the LED anode. Click the battery −, then the LED cathode.</li>
<li>Click a wire. Use the colour picker on the toolbar: red for +, black for −.</li>
<li>Click <strong>Start Simulation</strong>. The LED should light.</li>
<li>To measure it, follow the <a href="meter.html">multimeter tutorial</a>: voltage across the LED, then current with the meter in the loop. Do not guess the probe points.</li>
</ol>""",
3: """<ol class="clicks">
<li>Start a new circuit. Drag in a <strong>Breadboard Small</strong>, a <strong>9V Battery</strong>, a <strong>Resistor</strong> and an <strong>LED</strong>.</li>
<li>Click the resistor. In the box that opens, set the value to <strong>470</strong> and the unit to <strong>Ω</strong>.</li>
<li>Drag the resistor and LED so their legs sit in breadboard holes. Hover a hole: holes in the same short column glow, because they are joined inside the board.</li>
<li>Wire battery + to the top red rail, the rail to one resistor leg, the other resistor leg to the LED anode, the LED cathode to the blue rail, and the blue rail to battery −.</li>
<li>Click <strong>Stop Simulation</strong> before you add the meter. Drag in a <strong>Multimeter</strong>.</li>
<li>Delete the wire from the blue rail to battery −. Click the multimeter and set it to <strong>Current</strong> (A). Wire the blue rail to the meter’s red terminal, and the meter’s black terminal to battery −. Current enters at red and leaves at black. The meter is now part of the loop.</li>
<li>Click <strong>Start Simulation</strong> and read the meter. It should be about 15 mA.</li>
<li>The full meter clicks, including voltage and a swapped-lead reading, are in the <a href="meter.html">multimeter tutorial</a>.</li>
</ol>""",
4: """<ol class="clicks">
<li>Start a new circuit. Drag in an <strong>Arduino Uno R3</strong>, a breadboard, a resistor and an LED.</li>
<li>Set the resistor to 220 Ω. Wire pin 13 to the resistor, the resistor to the LED anode, and the LED cathode to GND.</li>
<li>Click <strong>Code</strong> at the top right. Leave the dropdown on <strong>Blocks</strong>.</li>
<li>Find the two wait blocks. Click each number and change it to <strong>0.2</strong>.</li>
<li>Click <strong>Start Simulation</strong>. Click <strong>Stop Simulation</strong> before you change the wiring.</li>
</ol>""",
5: """<ol class="clicks">
<li>Keep the pin 13 circuit from the previous level.</li>
<li>Click <strong>Code</strong>. Open the dropdown that says Blocks and choose <strong>Blocks + Text</strong>. The C++ appears beside the blocks.</li>
<li>Change the same dropdown to <strong>Text</strong>. If Tinkercad warns that the blocks will be lost, accept it. You are moving to text on purpose.</li>
<li>Select the code, delete it, and paste the blink program below.</li>
<li>Start the simulation. Stop it before you edit the code again.</li>
</ol>""",
6: """<ol class="clicks">
<li>On the same Uno circuit, drag in a <strong>Pushbutton</strong>.</li>
<li>A pushbutton has four legs. The two legs on one side are joined. Wire one leg to pin 2 and the opposite corner leg to GND. If the button does nothing, rotate it with <strong>R</strong> and try the other pair of legs.</li>
<li>Open <strong>Code</strong>, switch to Text, and replace the code with the program below.</li>
<li>Start the simulation. At the bottom of the Code panel, click <strong>Serial Monitor</strong>.</li>
<li>Click and hold the button. The monitor should print 1 while it is held.</li>
</ol>""",
7: """<ol class="clicks">
<li>Drag in a <strong>Potentiometer</strong>. It has three legs.</li>
<li>Wire the left leg to 5V, the right leg to GND, and the middle leg to <strong>A0</strong>.</li>
<li>Move the LED and its resistor to pin <strong>9</strong>. Pin 9 has a ~ beside it, which means it can dim an LED.</li>
<li>Replace the code with the program below. Start the simulation and drag the knob on the potentiometer.</li>
<li>To check the voltage, stop the simulation. Add a multimeter, set it to Voltage, wire red to the middle leg and black to GND, then start again. Turn the knob and watch both the meter and the Serial Monitor. The clicks are in the <a href="meter.html">multimeter tutorial</a>.</li>
</ol>""",
8: """<ol class="clicks">
<li>Drag in a <strong>Positional Micro Servo</strong>.</li>
<li>The servo has three wires. The orange or yellow signal wire goes to pin 9. The red wire goes to 5V. The brown or black wire goes to GND. Power comes from 5V, not from the signal pin.</li>
<li>Open Code, switch to Text, and paste the program below. <code>#include &lt;Servo.h&gt;</code> is already available in Tinkercad. You do not install a library.</li>
<li>Start the simulation. The horn should sweep from 0° to 180° and back.</li>
</ol>""",
9: """<ol class="clicks">
<li>Start a new circuit. Build one part at a time, and start the simulation after each part.</li>
<li>Photoresistor: one leg to 5V, the other leg to A0, and a 10 kΩ resistor from A0 to GND. Print the A0 reading in the Serial Monitor before you add anything else.</li>
<li>LED: resistor and LED on pin 9, the same way as the potentiometer level.</li>
<li>Button on pin 2, and a <strong>Piezo</strong> on pin 8. A piezo has a + and a −. + goes to the pin, − goes to GND.</li>
<li>Look up <code>tone(8, 1000)</code> in the Arduino reference when you reach the beep. 1000 is the pitch in hertz.</li>
<li>Only when each layer works on its own, join them in the code.</li>
</ol>""",
10: """<ol class="clicks">
<li>On the Tinkercad dashboard, open <strong>3D Designs</strong>, then <strong>Create new 3D Design</strong>.</li>
<li>Right-click and drag to orbit. Scroll to zoom. Hold Shift and right-drag, or drag with the middle button, to pan.</li>
<li>Click a face of the view cube at the top left to snap to Top, Front or Right. Click the house icon to go back to the starting view.</li>
<li>The blue grid is the workplane. The numbers are millimetres.</li>
</ol>""",
11: """<ol class="clicks">
<li>In the shapes panel on the right, open <strong>Basic Shapes</strong> and drag a <strong>Box</strong> onto the workplane.</li>
<li>Click the box. White handles appear. Click a size number and type the new size: 60, then 20, then 3.</li>
<li>Drag in <strong>Text</strong>. Click it, type your name, and set the height to 4 mm.</li>
<li>Click the black cone above the text and drag it up, or type 3 in the lift box, so the text sits on top of the tag.</li>
<li>Drag a selection box around both shapes. Press <strong>L</strong> and click the middle dots to centre them.</li>
<li>With both still selected, press <strong>Ctrl+G</strong> (Cmd+G on a Mac) to group them.</li>
</ol>""",
12: """<ol class="clicks">
<li>Drag in a Box and set it to 40 × 30 × 15 mm.</li>
<li>Drag in a second Box and set it to 36 × 26 × 15 mm.</li>
<li>Click the second box. In its panel, click <strong>Hole</strong>. It turns striped.</li>
<li>Lift the hole by 2 mm so it does not cut through the floor.</li>
<li>Select both, press L, centre them, then press Ctrl+G.</li>
</ol>""",
13: """<ol class="clicks">
<li>Drag the <strong>Ruler</strong> from the top right onto a corner of the box. Click a shape to see its distance from the ruler, then type the distance.</li>
<li>For the USB hole, drag a box, set it to 10 × 4 mm, turn it into a Hole, and place it through one wall, 3 mm above the floor.</li>
<li>Make the lid as a 40 × 30 × 1.5 mm box. Add a 35.6 × 25.6 × 2 mm lip under it and group them.</li>
<li>Click the lid and press <strong>Ctrl+D</strong> to duplicate it if you want a second size beside the first.</li>
</ol>""",
14: """<ol class="clicks">
<li>Make or download an SVG. Inkscape can save one.</li>
<li>In the 3D design, click <strong>Import</strong> at the top right, choose the SVG, and set the size. It becomes a shape you can stretch.</li>
<li>Select the shape. Click <strong>Export</strong>, then <strong>.STL</strong>. Save the file. A slicer opens the STL. Tinkercad’s own design stays in Tinkercad.</li>
</ol>""",
15: """<ol class="clicks">
<li>Measure the ESP32 board, the button and the cell, or use the sizes on their product pages. Add 1 mm on each side.</li>
<li>Build the case in the same order as the earlier levels: box, hole for the inside, ruler, then the USB, button and switch holes.</li>
<li>Add small posts inside, lined up with the board’s holes.</li>
<li>Make the lid as a separate body so you can export it on its own.</li>
<li>Export an STL of the bottom 5 mm first if you can print. Check the board fits before you print the whole case.</li>
</ol>""",
}

WOKWI = {
1: """<ol class="clicks">
<li>Open <a href="https://wokwi.com/" target="_blank" rel="noopener">wokwi.com</a> and sign in. A free account can save projects.</li>
<li>Start a new project and choose <strong>ESP32</strong>. Wokwi also has Arduino and Pico templates. This course uses the ESP32.</li>
<li>The left side is the code. The tabs are <code>sketch.ino</code>, your program, and <code>diagram.json</code>, the circuit written as text.</li>
<li>The right side is the simulation. The green <strong>▶</strong> button starts it. The same button stops it.</li>
<li>The blue <strong>+</strong> button adds a part. Click <strong>Save</strong> and name the project.</li>
</ol>
<p>Wokwi has no multimeter. It does not calculate LED current. When a step asks for a voltage or a current, build that circuit in Tinkercad and use the <a href="meter.html">multimeter tutorial</a>.</p>""",
2: """<ol class="clicks">
<li>Click the <code>sketch.ino</code> tab. Select the starter code and delete it.</li>
<li>Paste the hello-world program below.</li>
<li>Click <strong>▶</strong>. The Serial Monitor opens under the simulation. You should see Hello, world! and then a number.</li>
<li>Click <strong>■</strong> to stop.</li>
<li>For the LED: click <strong>+</strong>, add an <strong>LED</strong> and a <strong>Resistor</strong>. Click the resistor and set it to 220. Click the LED to change its colour.</li>
<li>Click a pin, then click the place it should join. Wire GPIO <strong>2</strong> to one end of the resistor, the other end to the LED leg marked <strong>A</strong>, and the LED leg marked <strong>C</strong> to <strong>GND</strong>.</li>
<li>Press <strong>R</strong> to rotate a selected part. Press <strong>Delete</strong> to remove it.</li>
<li>Replace the hello-world code with a blink: <code>pinMode(2, OUTPUT);</code> in <code>setup()</code>, then in <code>loop()</code> set the pin HIGH, <code>delay(500)</code>, set it LOW, and <code>delay(500)</code>. Start the simulation. The LED should blink.</li>
</ol>""",
3: """<ol class="clicks">
<li>Click the <code>diagram.json</code> tab.</li>
<li>Find the <code>parts</code> list. Each part has a type, an id, and a position.</li>
<li>Find the <code>connections</code> list. Each wire names two pins, a colour, and a route.</li>
<li>Change the LED colour in the text to <code>blue</code>, and the resistor value to <code>330</code>. The picture on the right updates.</li>
<li>Click one connection, then find both of its pins on the picture.</li>
</ol>""",
4: """<ol class="clicks">
<li>Open <a href="https://docs.wokwi.com/" target="_blank" rel="noopener">docs.wokwi.com</a> and open <strong>Parts</strong>. Or click a part in the simulation, then click the <strong>?</strong> icon.</li>
<li>Search <code>wokwi-pushbutton</code> and write down its pin names.</li>
<li>In <code>diagram.json</code>, add the button as text: one part line, then a wire from the button to pin 4 and a wire from the button to GND.</li>
<li>Paste the button-test code into <code>sketch.ino</code>, start the simulation, and click the button.</li>
</ol>""",
5: """<ol class="clicks">
<li>Click <strong>+</strong> and add three LEDs and three 220 Ω resistors.</li>
<li>Wire each LED through its resistor: pin 25 to red, pin 26 to amber, pin 27 to green, and each LED cathode to GND.</li>
<li>Paste the traffic-light code. Start the simulation.</li>
<li>Add a button on pin 4, the same way as the previous level, when you add the early-red press.</li>
</ol>""",
6: """<ol class="clicks">
<li>Keep one LED on pin 2 and a button on pin 4.</li>
<li>Paste the blink-without-delay code.</li>
<li>Start the simulation. Open the Serial Monitor under the simulation.</li>
<li>Click the button while the LED is blinking. The word button should appear at once.</li>
</ol>""",
7: """<ol class="clicks">
<li>Click the <strong>Library Manager</strong>. It is the books icon beside the code tabs.</li>
<li>Search <strong>Adafruit NeoPixel</strong> and add it. A <code>libraries.txt</code> tab appears.</li>
<li>Click <strong>+</strong> and add a NeoPixel. Wire DIN to pin 5, VDD to 3V3, and VSS to GND.</li>
<li>Paste the pixel code and start the simulation.</li>
</ol>""",
8: """<ol class="clicks">
<li>Wire an LED and resistor from pin 2 to GND.</li>
<li>Paste the serial-command code and start the simulation.</li>
<li>Click the input box of the Serial Monitor, type <strong>on</strong>, and press Enter. Then type <strong>off</strong> and press Enter.</li>
</ol>""",
9: """<ol class="clicks">
<li>Click <strong>+</strong>. Add an OLED, shown as <code>board-ssd1306</code>, and a <code>wokwi-dht22</code>.</li>
<li>OLED: SDA to pin 21, SCL to pin 22, VCC to 3V3, GND to GND. Those two pins are the ESP32’s default I²C pins.</li>
<li>DHT22: the data pin to pin 15, VCC to 3V3, GND to GND. If the part’s pin names differ, click the part and read the labels, or open its ? page.</li>
<li>In the Library Manager, add <strong>Adafruit SSD1306</strong>, <strong>Adafruit GFX Library</strong> and <strong>DHT sensor library</strong>.</li>
<li>Start the simulation, click the DHT22, and drag its temperature slider.</li>
</ol>""",
10: """<ol class="clicks">
<li>If the code will not build, read the first error in the log under the code. The number at the start of the line is the line to open.</li>
<li>Add a <code>Serial.printf</code> line, start the simulation, and read the value in the Serial Monitor.</li>
<li>To record a pin: click <strong>+</strong>, add a logic analyser, wire D0 to the pin and the analyser’s GND to GND, run, then stop. Wokwi downloads a recording you can open in PulseView.</li>
<li>Wokwi still has no multimeter. A wrong LED brightness is a calculation or a pin-voltage question, not a meter reading inside Wokwi.</li>
</ol>""",
11: """<ol class="clicks">
<li>Paste the Wi-Fi code.</li>
<li>Start the simulation. Wokwi’s simulated board joins the network named <code>Wokwi-GUEST</code>. You do not type your home Wi-Fi password.</li>
<li>Wait for the dots, then read the Serial Monitor. A status of 200 means the page arrived.</li>
</ol>""",
12: """<ol class="clicks">
<li>Start a new <strong>ESP32-C6</strong> project from the Wokwi home page.</li>
<li>Add three NeoPixels and a button by editing <code>diagram.json</code>. Use the pin names from each part’s ? page.</li>
<li>Add the NeoPixel library in the Library Manager.</li>
<li>Write the button timing with <code>millis()</code>, the same idea as Level 5. Keep any <code>delay()</code> at 10 ms or less.</li>
<li>Test the colours from the button, then type a colour name in the Serial Monitor.</li>
</ol>""",
}

KICAD = {
1: """<ol class="clicks">
<li>Install KiCad 9 or newer from <a href="https://www.kicad.org/download/" target="_blank" rel="noopener">kicad.org/download</a> and open it.</li>
<li>Choose <strong>File → New Project</strong>. Name it <code>learn-kicad</code> and save it in a folder you can find again.</li>
<li>In the project window, double-click <strong>Schematic Editor</strong>. This drawing is the connections.</li>
<li>Go back to the project window and double-click <strong>PCB Editor</strong>. This drawing is the copper.</li>
<li>In the schematic, open <strong>Inspect → Electrical Rules Checker</strong>. In the PCB editor, open <strong>Inspect → Design Rules Checker</strong>. You do not need to run them yet. You only need to know where they are.</li>
</ol>""",
2: """<ol class="clicks">
<li>Open the Schematic Editor.</li>
<li>Press <strong>A</strong>, or click the symbol icon on the right toolbar. Search <code>Battery_Cell</code> and place it. Press A again, search <code>R</code>, and place a resistor. Press A again, search <code>LED</code>, and place an LED.</li>
<li>Press <strong>W</strong> to start a wire. Click a pin, then click the next pin. Wire one loop: battery +, resistor, LED anode, LED cathode, battery −.</li>
<li>Press <strong>Esc</strong> to stop wiring.</li>
<li>Click the resistor, press <strong>E</strong>, and set the value to <code>100</code>.</li>
<li>KiCad does not measure current. To check the sum, build the same loop in Tinkercad with a 3 V cell and a 100 Ω resistor, and use the <a href="meter.html">multimeter tutorial</a>.</li>
</ol>""",
3: """<ol class="clicks">
<li>Open <strong>Inspect → Electrical Rules Checker</strong>.</li>
<li>Click <strong>Run ERC</strong>.</li>
<li>Click an error in the list. The schematic jumps to the pin it is talking about.</li>
<li>A pin that is meant to stay unused: select it and press <strong>Q</strong> to add a no-connect flag.</li>
<li>If a power pin is not driven, add a power symbol, or place <code>PWR_FLAG</code> on the battery + and on GND.</li>
<li>Run ERC again. Repeat until the error count is 0.</li>
</ol>""",
4: """<ol class="clicks">
<li>Open <strong>Tools → Assign Footprints</strong>.</li>
<li>Click the resistor row. In the footprint list, choose <code>Resistor_THT:R_Axial_DIN0207_L6.3mm_D2.5mm_P7.62mm_Horizontal</code>. The 7.62 mm is the hole spacing.</li>
<li>Click the LED row and choose <code>LED_THT:LED_D5.0mm</code>.</li>
<li>Click the battery row and choose the coin-cell holder you will actually buy.</li>
<li>Select the LED footprint and open the footprint viewer. Find the pad marked 1. That pad is the anode.</li>
<li>Click <strong>Apply, Save Schematic &amp; Continue</strong>, or the matching save button in your version, then close the tool.</li>
</ol>""",
5: """<ol class="clicks">
<li>Open the PCB Editor.</li>
<li>Press <strong>F8</strong>, or choose <strong>Tools → Update PCB from Schematic</strong>. Click <strong>Update PCB</strong>. The footprints appear, joined by thin ratsnest lines.</li>
<li>In the layer list on the right, click <strong>Edge.Cuts</strong>.</li>
<li>Choose the rectangle or line tool and draw a closed outline about 40 mm across. The outline must join up. A gap is a board with no edge.</li>
<li>Drag each footprint onto the board, inside the outline.</li>
<li>Press <strong>X</strong> and click a pad, then click the pad at the other end of a ratsnest line, to route a track. The thin line disappears when the copper joins those pads.</li>
<li>Set the track width to 0.5 mm in the track-width box before you route, or select a finished track and edit its width.</li>
</ol>""",
6: """<ol class="clicks">
<li>Open <strong>File → Board Setup</strong>. Open the design-rules page. Set minimum track width 0.15 mm, clearance 0.15 mm, via hole 0.3 mm and via diameter 0.6 mm. Click OK.</li>
<li>Open <strong>Inspect → Design Rules Checker</strong> and click <strong>Run DRC</strong>.</li>
<li>Click each error and fix that place on the board. Run DRC again until errors and unconnected items are both 0.</li>
<li>Choose <strong>File → Fabrication Outputs → Gerbers</strong>. Tick the copper layers, the solder mask, the silkscreen and Edge.Cuts. Click <strong>Plot</strong>.</li>
<li>In the same outputs window, click <strong>Generate Drill Files</strong> and generate them.</li>
<li>Open the Gerber viewer from the fabrication menu, or open KiCad’s GerbView, and load the plotted files. Check the outline, the pads and the holes.</li>
</ol>""",
7: """<ol class="clicks">
<li>Open the schematic. Click the resistor, press <strong>E</strong>, and change 100 to <strong>220</strong>.</li>
<li>Save the schematic. Run ERC again.</li>
<li>Open the PCB Editor and press F8. The footprint stays the same, because a 220 Ω resistor of this size uses the same holes. Update the PCB anyway, so the value on the board matches.</li>
<li>Work out the new current before you trust it: 1.0 V ÷ 220 Ω = 4.5 mA.</li>
<li>Build both resistor values in Tinkercad and measure the current with the <a href="meter.html">multimeter tutorial</a>. The meter is the check. KiCad will not measure it.</li>
</ol>""",
}

COURSES = {
    "tinkercad.html": TINK,
    "wokwi.html": WOKWI,
    "kicad.html": KICAD,
}


def insert_clicks(html, clicks_by_n):
    def repl(match):
        n = int(match.group(1))
        body = match.group(2)
        if 'class="clicks"' in body or n not in clicks_by_n:
            return match.group(0)
        return match.group(0).replace(
            '<div class="sc-body">',
            '<div class="sc-body">' + clicks_by_n[n],
            1,
        )

    pattern = re.compile(
        r'<li class="g-step" data-n="(\d+)">[\s\S]*?<div class="sc-body">([\s\S]*?)</div></li>'
    )
    return pattern.sub(repl, html)


def main():
    for name, clicks in COURSES.items():
        path = ROOT / name
        html = path.read_text()
        html = html.replace('href="index.html#learn-tools"', 'href="tutorials.html"')
        html = html.replace("← Learn the tools", "← Tutorials")
        html = html.replace("Tool course · 🧰 Learn the tools", "Tutorial · step by step")
        html = insert_clicks(html, clicks)
        path.write_text(html)
        missing = [n for n in clicks if f'class="clicks"' not in html]
        print(name, "updated", "missing" if missing else "ok")


if __name__ == "__main__":
    main()
