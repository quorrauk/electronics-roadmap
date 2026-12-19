from lib import *
S = Steps(); st = S.step

circ = [
st("Level 0: Find your way around", '''<ol>
<li>Go to <a href="https://www.tinkercad.com/" target="_blank" rel="noopener">tinkercad.com</a> and make a free account (a personal account is fine).</li>
<li>On your dashboard, choose <strong>Create → Circuit</strong>. A blank workplane opens.</li>
<li>Find the four areas: the <strong>workplane</strong> in the middle (your bench), the <strong>components panel</strong> on the right (your parts drawer), the <strong>toolbar</strong> along the top (rotate, delete, undo, wire colour), and the <strong>Start Simulation</strong> and <strong>Code</strong> buttons at the top right.</li>
<li>Click the project's random name at the top left and rename it "Hello LED".</li></ol>
<p class="check"><strong>✅ Done when:</strong> You can point to the workplane, the parts panel, Start Simulation and Code.</p>
<p class="why">🤔 <strong>Why start here?</strong> Every Tinkercad circuit uses these four areas. Knowing them means you'll never hunt for a button again.</p>'''),
st("Level 1: Hello world, an LED and a battery", '''<p>No code yet. In electronics, "hello world" is making a light come on.</p>
<ol>
<li>In the components panel, make sure the dropdown says <strong>Basic</strong>. Drag in a <strong>Coin Cell Battery 3V</strong> and a <strong>LED</strong>.</li>
<li>Hover over the LED's legs: Tinkercad names each one. The bent leg is the <strong>anode (+)</strong>, the straight one the <strong>cathode (−)</strong>.</li>
<li>Click the battery's + terminal, then the LED's anode: a wire appears. Click the battery's − and the LED's cathode.</li>
<li>Click a wire and use the colour picker in the toolbar to make + red and − black.</li>
<li>Press <strong>Start Simulation</strong>.</li></ol>
<p class="check"><strong>✅ Done when:</strong> The LED lights. Stop the simulation, reverse the battery, start again: it doesn't. That's a diode only letting current flow one way.</p>
<p class="why">🤔 <strong>Why no resistor here?</strong> A coin cell can't push much current, so it's safe. With a stronger supply, the LED would burn out (Tinkercad shows a little explosion). That's Level 2.</p>'''),
st("Level 2: Resistors, a breadboard and a multimeter", '''<ol>
<li>New circuit. Drag in a <strong>Breadboard small</strong>, a <strong>9V Battery</strong>, a <strong>Resistor</strong> and an <strong>LED</strong>.</li>
<li>Click the resistor and set its resistance to <strong>470 Ω</strong> in the little box that appears.</li>
<li>Push the parts into the breadboard. Hover over a hole: holes in the same short column glow green, showing they're connected inside.</li>
<li>Wire: battery + → top red rail; rail → resistor → LED anode; LED cathode → blue rail → battery −.</li>
<li>Drag in a <strong>Multimeter</strong>, set it to <strong>A</strong> (current), and put it <em>in the loop</em> between the battery and the rail.</li>
<li>Start Simulation.</li></ol>
<p class="check"><strong>✅ Done when:</strong> The LED glows and the meter shows about 15 mA. Change the resistor to 1 kΩ: the current roughly halves and the LED dims.</p>
<p class="why">🤔 <strong>Why in the loop?</strong> An ammeter measures current flowing <em>through</em> it, so it must be part of the path. A voltmeter (V) goes <em>across</em> a part. Put an ammeter across something and you short it out.</p>'''),
st("Level 3: Your first Arduino program (blocks)", '''<ol>
<li>New circuit. Drag in an <strong>Arduino Uno R3</strong>. Put a 220 Ω resistor and an LED on a breadboard, from <strong>pin 13</strong> through the resistor and LED to <strong>GND</strong>.</li>
<li>Click <strong>Code</strong>. You'll see colourful <strong>Blocks</strong>. Tinkercad may already have put a blink program there.</li>
<li>Read it: "set built-in LED to HIGH, wait 1 second, set to LOW, wait 1 second".</li>
<li>Change both waits to 0.2 seconds. Start Simulation.</li></ol>
<p class="check"><strong>✅ Done when:</strong> Your LED and the little "L" LED on the board blink fast. (The board's L LED is also on pin 13.)</p>
<p class="why">🤔 <strong>Why blocks first?</strong> Blocks show the <em>shape</em> of a program (do this, then this, forever) without typos getting in the way. Next you'll see the same thing as real code.</p>'''),
st("Level 4: See the real code (Blocks + Text, then Text)", '''<p>In the Code panel, change the dropdown from <strong>Blocks</strong> to <strong>Blocks + Text</strong>. The C++ appears beside the blocks. Then switch to <strong>Text</strong> (Tinkercad warns that your blocks will be lost: that's fine).</p>''' + snip("The blink program as code", '''
void setup()
{
  pinMode(13, OUTPUT);
}

void loop()
{
  digitalWrite(13, HIGH);
  delay(200);
  digitalWrite(13, LOW);
  delay(200);
}''') + explain([
  ("void setup() { ... }", "Runs once, when the board powers up. For getting things ready."),
  ("pinMode(13, OUTPUT);", "Pin 13 will <em>send</em> voltage out (to light the LED), not read it."),
  ("void loop() { ... }", "Runs again and again, forever, after setup."),
  ("digitalWrite(13, HIGH);", "Put 5 V on pin 13: LED on."),
  ("delay(200);", "Wait 200 milliseconds (0.2 s). Nothing else happens meanwhile."),
  ("digitalWrite(13, LOW);", "Put 0 V on pin 13: LED off."),
  ("; and { }", "Every instruction ends with a semicolon. Curly brackets group the instructions that belong together.")]) +
  '<p class="check"><strong>✅ Done when:</strong> Change the code to blink SOS (3 short, 3 long, 3 short) without looking anything up.</p>'),
st("Level 5: Inputs and the Serial Monitor", '''<ol><li>Add a <strong>Pushbutton</strong> on the breadboard. One leg to <strong>pin 2</strong>, the opposite corner leg to <strong>GND</strong>.</li>
<li>Replace your code with this, then Start Simulation and click <strong>Serial Monitor</strong> at the bottom of the Code panel.</li></ol>''' + snip("Button + Serial Monitor", '''
void setup()
{
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop()
{
  int pressed = digitalRead(2) == LOW;
  digitalWrite(13, pressed);
  Serial.println(pressed);
  delay(100);
}''') + explain([
  ("INPUT_PULLUP", "Pin 2 reads voltage in, and a resistor inside the chip holds it HIGH until the button pulls it to GND."),
  ("Serial.begin(9600);", "Start talking to the computer at 9600 bits a second, so you can print messages."),
  ("int pressed = ...;", "Make a variable (a named box) holding a whole number, here 1 if pressed, 0 if not."),
  ("digitalRead(2) == LOW", "Read pin 2. <code>==</code> asks 'is it equal?'. Pressed = LOW, because the button connects it to GND."),
  ("Serial.println(pressed);", "Print the value and start a new line in the Serial Monitor.")]) +
  '<p class="check"><strong>✅ Done when:</strong> Clicking and holding the button lights the LED and the monitor shows 1s. Click the graph icon in the Serial Monitor to see it as a chart.</p>'),
st("Level 6: Analogue: a potentiometer dims an LED", '''<ol><li>Add a <strong>Potentiometer</strong>: outer legs to 5V and GND, middle leg (the wiper) to <strong>A0</strong>.</li>
<li>Move the LED to <strong>pin 9</strong> (it has a ~ next to it, meaning it can do PWM).</li>
<li>Write this code. While simulating, drag the pot's knob.</li></ol>''' + snip("Pot dims LED", '''
void setup()
{
  pinMode(9, OUTPUT);
  Serial.begin(9600);
}

void loop()
{
  int reading = analogRead(A0);          // 0 to 1023
  int brightness = map(reading, 0, 1023, 0, 255);
  analogWrite(9, brightness);            // 0 (off) to 255 (full)
  Serial.println(reading);
  delay(20);
}''') + explain([
  ("analogRead(A0)", "Measure the voltage on A0 and turn 0–5 V into a number from 0 to 1023."),
  ("map(x, 0, 1023, 0, 255)", "Rescale a number from one range into another."),
  ("analogWrite(9, ...)", "PWM: switch pin 9 on and off very fast. More 'on' time looks brighter."),
  ("// ...", "A comment. The computer ignores it; it's a note for humans.")]) +
  '<p class="check"><strong>✅ Done when:</strong> The LED dims smoothly. Put a multimeter (V) across the pot\'s middle leg and GND: the voltage matches the reading × 5 ÷ 1023.</p>'),
st("Level 7: Make your own functions and use a library", '''<p>Bigger programs are split into named pieces (functions). Tinkercad also includes some libraries: add a <strong>Positional Micro Servo</strong> (signal to pin 9, power to 5V, ground to GND).</p>''' + snip("Servo sweep with a function", '''
#include <Servo.h>

Servo arm;

void moveSlowly(int from, int to)
{
  int step = (to > from) ? 1 : -1;
  for (int angle = from; angle != to; angle += step) {
    arm.write(angle);
    delay(10);
  }
}

void setup()
{
  arm.attach(9);
}

void loop()
{
  moveSlowly(0, 180);
  moveSlowly(180, 0);
}''') + explain([
  ("#include <Servo.h>", "Bring in someone else's ready-made code (a library) that knows how to drive servos."),
  ("Servo arm;", "Make one servo object called <code>arm</code>. You could have several."),
  ("void moveSlowly(int from, int to)", "Your own function: give it a start and end angle, and it does the work. <code>void</code> means it doesn't give back a value."),
  ("(to > from) ? 1 : -1", "A short if/else: if <code>to</code> is bigger, count up (1), otherwise down (−1)."),
  ("for (...; ...; ...)", "A loop: start value; keep going while this is true; change it each time round."),
  ("arm.attach(9);", "Tell the servo object which pin it's on.")]) +
  '<p class="check"><strong>✅ Done when:</strong> The servo sweeps smoothly both ways. Change it so the pot from Level 6 sets the angle.</p>'),
st("Level 8: Complex project, a night-light alarm (no copying)", '''<p>Build this from scratch, using only what you learned above. No code is given: that's the point.</p>
<ul><li>A <strong>photoresistor</strong> (in a voltage divider with a 10 kΩ resistor) to A0, measures light.</li>
<li>When it gets dark, an LED on pin 9 fades up slowly.</li>
<li>A <strong>Piezo</strong> on pin 8 beeps if the button on pin 2 is pressed while it's dark (look up <code>tone()</code>).</li>
<li>The Serial Monitor prints the light level and "DARK" or "LIGHT".</li></ul>
<p class="hint">💡 Work in layers: wire and test the light sensor alone (print the number), then add the LED, then the button and piezo. Test after each layer. Professionals call this incremental development.</p>
<p class="check"><strong>✅ Done when:</strong> Drag the photoresistor's light slider during simulation and everything responds correctly. Share it from the Share button if you're proud of it.</p>'''),
]

d3 = [
st("3D Level 0: Move around the workplane", '''<ol><li><strong>Create → 3D Design</strong>.</li>
<li>Right-click and drag to orbit. Scroll to zoom. Hold Shift and right-drag (or middle-drag) to pan.</li>
<li>The <strong>view cube</strong> at the top left snaps to Top, Front and so on. The house icon goes back to the start.</li>
<li>The blue grid is the <strong>workplane</strong>; the measurements are in millimetres.</li></ol>
<p class="check"><strong>✅ Done when:</strong> You can look at the workplane from above, the front and the side, and come back home.</p>'''),
st("3D Level 1: Hello world, a name tag", '''<ol><li>Drag a <strong>Box</strong> from Basic Shapes. Click it: white handles appear. Drag the corner handles, or click a dimension and type, to make it 60 × 20 × 3 mm.</li>
<li>Drag in <strong>Text</strong>, type your name in the panel, make it 4 mm tall, and lift it 3 mm (the black cone above a shape moves it up).</li>
<li>Select both (drag a box round them), press <strong>L</strong> for Align, and click the middle dots to centre them.</li>
<li>Press <strong>Ctrl+G</strong> (Cmd+G) to group them.</li></ol>
<p class="check"><strong>✅ Done when:</strong> One object: a tag with raised letters.</p>
<p class="why">🤔 <strong>Why group?</strong> Grouping fuses shapes into one solid. Until then, they're just overlapping, which a 3D printer handles badly.</p>'''),
st("3D Level 2: Holes, the most important idea", '''<ol><li>Drag a Box, 40 × 30 × 15 mm.</li>
<li>Drag another Box, 36 × 26 × 15 mm, and in its panel click <strong>Hole</strong> (it turns see-through and striped).</li>
<li>Lift the hole 2 mm, align both centres (L), and group.</li></ol>
<p class="check"><strong>✅ Done when:</strong> An open box with 2 mm walls and a 2 mm floor. This is exactly how every case in the exact builds starts.</p>
<p class="why">🤔 <strong>Why holes?</strong> Tinkercad builds everything by adding solids and subtracting holes. A cut-out for a USB port, a button hole or a speaker grille is just a hole shape grouped in.</p>'''),
st("3D Level 3: Accurate placement and a lid", '''<ol><li>Drag the <strong>Ruler</strong> (top right) onto a corner of your box. Clicking any shape now shows its distance from the ruler, and you can type exact numbers.</li>
<li>Add a 10 × 4 mm hole through one wall for a USB-C port, exactly 3 mm above the floor.</li>
<li>Make a lid: a 40 × 30 × 1.5 mm box, plus a 35.6 × 25.6 × 2 mm lip underneath so it press-fits (0.2 mm smaller than the inside on each side).</li>
<li>Duplicate with <strong>Ctrl+D</strong> to try different sizes side by side.</li></ol>
<p class="why">🤔 <strong>Why 0.2 mm smaller?</strong> 3D prints come out slightly bigger than designed. That small gap (the 'tolerance') is the difference between a lid that fits and one you can't press on.</p>'''),
st("3D Level 4: Import a shape and export for printing", '''<ol><li>Draw a simple emblem in any app that saves SVG (Inkscape is free), or find a free SVG.</li>
<li>In Tinkercad: <strong>Import</strong>, pick the SVG, and set its size. It becomes a 3D shape you can stretch to any thickness.</li>
<li>Select what you want to print and click <strong>Export → .STL</strong>. That's the file a 3D printer's slicer software opens.</li></ol>
<p class="check"><strong>✅ Done when:</strong> An STL file of your emblem. (No printer? Many libraries and makerspaces have one.)</p>'''),
st("3D Level 5: Complex project, design a case for real parts (no copying)", '''<p>Design a case for the ESP32-C6 Super Mini, a button and a small LiPo:</p>
<ul><li>Measure the parts (or look up their sizes) and add 1 mm clearance on every side.</li>
<li>Holes for USB-C, the button and a slide switch.</li>
<li>Small posts inside to hold the board in place.</li>
<li>A press-fit lid with a translucent window for an LED.</li></ul>
<p class="hint">💡 Build it in the same order as Levels 2–3: box, hole, ruler, port holes, lid. Print just the bottom 5 mm first to check the board fits before printing the whole thing.</p>'''),
]

HOWTO = '''<h2>How this course works</h2>
<ul><li>Two halves: <strong>Circuits</strong> (simulating electronics and Arduino code) and <strong>3D Design</strong> (making cases and props to print).</li>
<li>Each level adds one new idea, explains what every piece means, and ends with a ✅ check. The last level of each half gives you a project with <strong>no code or steps to copy</strong>, so you prove you understand it.</li>
<li>Tinkercad is free and runs in your browser, on a computer or tablet (a phone screen is too small to build comfortably).</li></ul>
<p class="muted">Time: about 1 evening per 2 levels. When you finish, do the <a href="wokwi.html">Wokwi course</a>: Wokwi simulates the ESP32 boards you own.</p>'''

MORE = '''<section class="challenge"><h2>🏆 Where next</h2><ul>
<li>Climb the <a href="hero.html">Zero to mega hero</a> ladder: motors, light, sensors, repair and big builds.</li>
<li>Rebuild Steps 1–5 of the main path in Tinkercad Circuits.</li>
<li>Open someone else's project from Tinkercad's Gallery, and before running it, predict what it does from the wiring and code.</li>
<li>Move on to the <a href="wokwi.html">Wokwi course</a>, then try an <a href="index.html#exact-builds">exact build</a> and see how much of the code you can now read without the explanations.</li></ul></section>'''

page("tinkercad.html", "Learn Tinkercad", "index.html#learn-tools", "Learn the tools",
     "Tool course · 🧰 Learn the tools",
     "From lighting your first LED to designing your own circuits and 3D-printed cases, one small idea at a time, so you understand what every wire and every line of code does.",
     HOWTO,
     [("⚡ Part A: Tinkercad Circuits", "", circ), ("🧊 Part B: Tinkercad 3D Design", "", d3)],
     MORE, "tinkercad")
print("steps", S.n)
