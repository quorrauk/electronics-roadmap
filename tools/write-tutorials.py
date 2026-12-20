#!/usr/bin/env python3
"""Write the Tutorials hub and the click-by-click tool pages.
Course pages keep their step numbers. This script only writes the new pages.
"""
import html
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def step(n, title, body):
    return (
        f'<li class="g-step" data-n="{n}"><label class="tick">'
        f'<input type="checkbox" data-step="{n}"> <strong>{title}</strong></label>'
        f'<div class="sc-body">{body}</div></li>'
    )


def page(filename, title, lede, howto, sections, key, nxt):
    body = []
    start = 1
    for heading, steps in sections:
        items = "".join(step(start + i, t, b) for i, (t, b) in enumerate(steps))
        body.append(f'<h2>{heading}</h2><ol class="sc-steps" start="{start}">{items}</ol>')
        start += len(steps)
    doc = f"""<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{html.escape(title)} · Electronics Roadmap</title>
  <meta name="theme-color" content="#0b0f17">
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="icon" href="assets/icons/icon-192.png">
  <link rel="apple-touch-icon" href="assets/icons/icon-192.png">
  <link rel="stylesheet" href="assets/style.css">
</head>
<body class="guide-page">
  <header class="guide-head">
    <a class="back" href="tutorials.html">← Tutorials</a>
    <div class="meta"><span class="tag">Tutorial · step by step</span></div>
    <h1>{html.escape(title)}</h1>
    <p class="lede-left">{lede}</p>
    <div class="progress-wrap left" aria-live="polite"><div class="progress-bar"><div id="g-fill"></div></div><span id="g-progress"></span></div>
  </header>
  <main class="guide-main">
    <section class="card howto">{howto}</section>
    {''.join(body)}
    <nav class="g-nav"><a class="btn ghost" href="tutorials.html">← Tutorials</a><a class="btn" href="{nxt[0]}">{nxt[1]}</a></nav>
  </main>
  <script>
  (function () {{
    var KEY = "electronics-roadmap-steps-{key}";
    var done = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
    var boxes = document.querySelectorAll("input[data-step]");
    function upd() {{
      document.getElementById("g-fill").style.width = (100 * done.size / boxes.length) + "%";
      document.getElementById("g-progress").textContent = done.size + " of " + boxes.length + " steps done";
    }}
    boxes.forEach(function (b) {{
      b.checked = done.has(b.dataset.step);
      b.closest("li").classList.toggle("done", b.checked);
      b.addEventListener("change", function () {{
        b.checked ? done.add(b.dataset.step) : done.delete(b.dataset.step);
        b.closest("li").classList.toggle("done", b.checked);
        localStorage.setItem(KEY, JSON.stringify(Array.from(done)));
        upd();
      }});
    }});
    upd();
  }})();
  </script>
  <script src="assets/game.js"></script>
</body>
</html>
"""
    path = os.path.join(ROOT, filename)
    open(path, "w").write(doc)
    print(filename, start - 1, "steps")


METER_A = [
("Find the Multimeter in Tinkercad", """<ol>
<li>Open <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> and sign in. A personal account is free.</li>
<li>On the dashboard, open <strong>Circuits</strong>, then <strong>Create new Circuit</strong>. A blank workplane opens. If the button says <strong>Create → Circuit</strong>, that is the same thing.</li>
<li>Look at the right-hand panel. That is the parts drawer. Click the search box at the top of it and type <strong>Multimeter</strong>.</li>
<li>Drag the <strong>Multimeter</strong> onto the empty workplane, to the right of where the circuit will go.</li>
<li>Click the multimeter once. A small panel opens. That panel is where you choose what the meter measures. Tinkercad calls the choices voltage, current and resistance. On the panel they may be written <strong>Voltage</strong>, <strong>Current</strong> and <strong>Resistance</strong>, or <strong>V</strong>, <strong>A</strong> and <strong>Ω</strong>.</li>
<li>Find the two terminals on the meter. The red one is <strong>+</strong>. The black one is <strong>−</strong>. You wire those two terminals into the circuit. There are no separate probe leads to plug in.</li>
</ol>
<p class="check"><strong>✅ Done when:</strong> A multimeter is on the workplane, you have opened its panel, and you can point to the red terminal and the black terminal.</p>
<p class="why">🤔 <strong>Why click the meter?</strong> A meter left on the wrong mode gives a number that answers a different question. Voltage, current and resistance are three different jobs.</p>"""),
("Measure a voltage: red on the higher side", """<p>Voltage is the difference between two points. The meter sits <em>across</em> those two points. The rest of the circuit stays wired as it was.</p>
<ol>
<li>Build a tiny test circuit: drag in a <strong>9V Battery</strong>. Do not add anything else yet.</li>
<li>Click the multimeter and set the mode to <strong>Voltage</strong> (V).</li>
<li>Click the battery's <strong>+</strong> terminal, then click the meter's <strong>red</strong> terminal. A wire appears.</li>
<li>Click the battery's <strong>−</strong> terminal, then click the meter's <strong>black</strong> terminal.</li>
<li>Click <strong>Start Simulation</strong> at the top right. The meter display only shows a reading while the simulation is running.</li>
<li>Read the display. It should say about <strong>9 V</strong>. If it says about <strong>−9 V</strong>, the red and black wires are swapped. Stop the simulation, swap them, and start again. A minus sign means the leads are the wrong way round. It does not mean the battery is broken.</li>
</ol>
<p class="check"><strong>✅ Done when:</strong> The meter reads about 9 V with red on battery + and black on battery −, and about −9 V when you swap the two meter wires.</p>
<p class="why">🤔 <strong>Why across?</strong> Voltage is measured between two points. The meter compares them. It does not need to be cut into the path.</p>"""),
("Measure a current: the meter becomes part of the wire", """<p>Current is how much charge flows along one path. The meter has to sit <em>in</em> that path, so the current flows through the meter. This is the step the shorter courses used to skip.</p>
<ol>
<li>Click <strong>Stop Simulation</strong> before you move any wire.</li>
<li>Delete the two meter wires. Click a wire, then press <strong>Delete</strong>, or use the bin on the toolbar.</li>
<li>Drag in a <strong>Resistor</strong>. Click the resistor and set it to <strong>470</strong> Ω. Check the unit says Ω, not kΩ.</li>
<li>Drag in a red <strong>LED</strong>. Hover a leg: the bent leg is the anode (+). The straight leg is the cathode (−).</li>
<li>Wire the loop in this order, one click on each end:
  <ol>
  <li>Battery + → resistor, one end.</li>
  <li>Resistor, other end → LED anode.</li>
  <li>LED cathode → meter <strong>red</strong> terminal. Current enters the meter at the red terminal.</li>
  <li>Meter <strong>black</strong> terminal → battery −. Current leaves the meter at the black terminal and returns to the battery.</li>
  </ol>
  The meter is now the last piece of the loop. Current has to pass through it to get back to the battery.</li>
<li>Click the multimeter and set the mode to <strong>Current</strong> (A).</li>
<li>Click <strong>Start Simulation</strong>. Read the display. It should be a few milliamps, often written like <strong>14.9 mA</strong>. If it shows amps, multiply by 1000 to get milliamps: 0.015 A is 15 mA.</li>
<li>Stop the simulation. Change the resistor to <strong>1</strong> kΩ. Start again. The current should roughly halve, and the LED should look dimmer.</li>
</ol>
<p class="warn"><strong>Do not</strong> leave the meter on Current and wire it straight across the battery, from + to −. On current, the meter is nearly a plain wire. That is a short circuit. On a real meter it blows the meter's fuse.</p>
<p class="check"><strong>✅ Done when:</strong> With 470 Ω the meter shows a current near 15 mA, and with 1 kΩ it shows about half of that. You can say why the meter had to be in the loop.</p>
<details class="worked" open><summary>What you're looking for, and the worked example</summary>
<p><strong>What you're looking for.</strong> A current you predicted, with the LED still under about 20 mA.</p>
<p><strong>Worked example.</strong></p>
<ol>
<li>Battery 9 V. A red LED uses about 2 V. The resistor gets 9 − 2 = 7 V.</li>
<li>470 Ω: I = 7 ÷ 470 = 0.0149 A = 14.9 mA.</li>
<li>1 kΩ = 1000 Ω: I = 7 ÷ 1000 = 0.007 A = 7 mA.</li>
</ol>
<p>Predict the number, then start the simulation and compare. A reading within about 1 mA is the LED's real forward voltage being a little off 2 V.</p>
</details>"""),
("Measure a resistance with the power off", """<ol>
<li>Click <strong>Stop Simulation</strong>.</li>
<li>Delete the resistor's wires so the resistor is not connected to the battery or the LED. A resistance reading is only meaningful when the part is not being powered by the rest of the circuit.</li>
<li>Click the multimeter and set the mode to <strong>Resistance</strong> (Ω).</li>
<li>Wire the meter's red terminal to one leg of the resistor, and the black terminal to the other leg.</li>
<li>Start the simulation and read the display. A resistor set to 470 Ω should read 470. A resistor set to 1 kΩ should read 1000, or 1 kΩ.</li>
<li>Stop the simulation. Click the resistor, set it back to 470 Ω, and measure again.</li>
</ol>
<p class="check"><strong>✅ Done when:</strong> The meter shows the same resistance you typed into the resistor's box.</p>
<p class="why">🤔 <strong>Why unplug it?</strong> If the resistor is still in a powered loop, the meter is no longer measuring that resistor alone.</p>"""),
("Measure one part in a finished LED circuit", """<p>Use this whenever a later page says “measure the voltage” or “measure the current” and does not repeat the clicks.</p>
<ol>
<li>Stop the simulation.</li>
<li><strong>Voltage across the LED:</strong> leave the circuit wired. Set a multimeter to Voltage. Red terminal to the LED anode (bent leg). Black terminal to the LED cathode (straight leg). Start the simulation. A lit red LED usually reads about 1.8 V to 2.2 V.</li>
<li><strong>Voltage across the resistor:</strong> leave the circuit wired. Red on the resistor leg nearer the battery +, black on the other resistor leg. The two voltages, LED plus resistor, should add up to the battery voltage.</li>
<li><strong>Current in the loop:</strong> stop. Delete the wire from the LED cathode back to battery −. Click the meter and set it to <strong>Current</strong>. Wire the LED cathode to the meter’s <strong>red</strong> terminal, and the meter’s <strong>black</strong> terminal to battery −. Current enters at red and leaves at black. Start the simulation.</li>
<li>Write the reading down before you change anything. Then do the sum and compare.</li>
</ol>
<p class="check"><strong>✅ Done when:</strong> You have one voltage reading across the LED and one current reading through the loop, and you can say which meter mode and which two points each reading used.</p>"""),
]

METER_B = [
("Set up a real meter before the first reading", """<p>A real meter has leads you plug in, and a dial you turn. The labels differ a little between meters. Read the labels on <em>your</em> meter before you turn the dial. Do this with the meter switched off.</p>
<ol>
<li>Find the sockets along the bottom.
  <ul>
  <li><strong>COM</strong> is the common socket. The <strong>black</strong> lead stays here for every measurement in this tutorial.</li>
  <li><strong>VΩmA</strong> (sometimes marked V/Ω/mA) is where the <strong>red</strong> lead goes for voltage, resistance, continuity, and small currents.</li>
  <li><strong>10A</strong> or <strong>20A</strong> is only for large currents. Leave it empty for these circuits. The LED circuits here are milliamps, so the red lead stays in VΩmA.</li>
  </ul></li>
<li>Push the black lead into COM and the red lead into VΩmA. Tug each lead gently. It should stay in.</li>
<li>Switch the meter on. If the screen stays blank, check the battery hatch on the back.</li>
<li>Find the dial symbols you will use:
  <ul>
  <li><strong>V</strong> with a straight line and a dashed line under it: DC voltage. Use this, not the V with a wavy line. The wavy line is AC, for mains, and these builds do not use it.</li>
  <li><strong>mA</strong> or <strong>A</strong>: current. Pick the range that is bigger than the current you expect. For an LED, 200 mA is a safe starting range if your meter has ranges. If the screen shows 1 or OL, the range is too small: stop and choose the next range up.</li>
  <li><strong>Ω</strong>: resistance.</li>
  <li>The sound-wave or speaker symbol: continuity. It beeps when the two probes are connected by metal.</li>
  </ul></li>
<li>Touch the two metal probe tips together with the dial on continuity. It should beep. That proves the leads, the fuse for that socket, and the meter.</li>
</ol>
<p class="warn">Nothing in this course uses mains electricity. Do not measure a wall socket, a plug, or anything wired into the house. If a meter has a 10A socket, a mistake there can still damage the meter. Keep the red lead in VΩmA unless a later page tells you otherwise.</p>
<p class="check"><strong>✅ Done when:</strong> Black is in COM, red is in VΩmA, and the meter beeps when the probes touch on continuity.</p>"""),
("Measure a real DC voltage", """<p>Same idea as Tinkercad: voltage is across two points. The circuit stays powered and stays wired.</p>
<ol>
<li>Turn the dial to DC voltage. If your meter has ranges, start at 20 V. A 5 V rail and a 9 V battery both fit under 20 V.</li>
<li>Power the circuit. For the breadboard lab, that is the USB power module set to 5 V, with its jumpers on 5 V.</li>
<li>Hold the probes by the plastic handles. Do not touch the metal tips.</li>
<li>Touch the <strong>black</strong> probe to the point you are treating as 0 V. On a breadboard that is the blue (−) rail.</li>
<li>Touch the <strong>red</strong> probe to the point you want to measure. On the red (+) rail, the meter should read about 5 V.</li>
<li>To measure across one part, put one probe on each leg of that part. Red on the leg nearer the supply +, black on the other leg. A minus reading means the probes are swapped.</li>
<li>Write the number down, including the unit on the screen: V or mV. 200 mV is 0.2 V.</li>
</ol>
<p class="check"><strong>✅ Done when:</strong> You have measured the supply, then the voltage across the resistor, then the voltage across the LED, and the two part voltages add up to about the supply.</p>"""),
("Measure a real current without blowing the fuse", """<p>Current is the measurement that punishes a guess. The meter must be in the path, and the red lead must be in the current socket that matches the dial.</p>
<ol>
<li>Switch the circuit off, or unplug the USB. Do not move meter leads in a live current measurement if you can avoid it.</li>
<li>Check the red lead is in <strong>VΩmA</strong>, not in the 10A socket, and not left in the voltage habit while the dial says mA. On many meters the dial and the socket have to agree. If yours has a separate mA socket, use that socket and put the red lead there.</li>
<li>Turn the dial to <strong>mA</strong>. Choose a range above the current you expect. For the 330 Ω LED circuit, expect about 9 mA, so a 20 mA or 200 mA range is fine.</li>
<li>Break the loop at one point. On the breadboard, pull the wire that returns from the LED to the blue rail.</li>
<li>Put the meter in that gap. A short jumper from the LED cathode to the <strong>red</strong> probe, and the <strong>black</strong> probe to the blue rail. Current enters at the red lead and leaves at the black lead. A minus reading means the probes are swapped.</li>
<li>Power the circuit and read the screen. Write down the unit. 9.1 mA is the reading you want. 0.009 A is the same current.</li>
<li>Switch off before you take the meter out and put the original wire back.</li>
</ol>
<p class="warn"><strong>Never</strong> put the probes across a battery or a power rail while the dial is on current. That shorts the supply through the meter and blows the fuse. If the meter later reads nothing on current but still works on voltage, the current fuse is the first thing to suspect.</p>
<p class="check"><strong>✅ Done when:</strong> You measured the LED current with the meter in the loop, then put the wire back, and the LED still lights.</p>"""),
("Measure a resistor, and use the beep test", """<ol>
<li>Take the resistor out of the circuit, or at least disconnect the power. A resistor still soldered into a powered board will not read its own value.</li>
<li>Turn the dial to <strong>Ω</strong>. If there are ranges, start on the range above the value you expect. 470 Ω fits a 2 kΩ range. 10 kΩ needs a 20 kΩ range.</li>
<li>Red lead stays in VΩmA. Black stays in COM.</li>
<li>Touch one probe to each leg of the resistor. Hold the resistor body, not the metal legs, so your fingers do not sit across the probes and add their own resistance.</li>
<li>Read the screen. 0.47 kΩ and 470 Ω are the same value. OL or 1 on the left means the range is too small, or a probe is not touching.</li>
<li>For the breadboard beep test, turn the dial to continuity. Touch the probes together: beep. Poke a jumper into two holes and probe the jumpers. Same short row: beep. Across the centre gap: silence. Along a rail: beep, unless that rail is split in the middle.</li>
</ol>
<p class="check"><strong>✅ Done when:</strong> You measured one loose resistor, and the breadboard beep test told you which holes are joined.</p>"""),
]

FALSTAD = [
("Open a blank circuit and find the menus", """<ol>
<li>Open the <a href="https://www.falstad.com/circuit/circuitjs.html" target="_blank" rel="noopener">Falstad circuit simulator</a>. It runs in the browser. No account.</li>
<li>Along the top, find the menus <strong>Circuits</strong>, <strong>Draw</strong>, <strong>Scopes</strong> and <strong>Options</strong>.</li>
<li>Open <strong>Circuits → Blank Circuit</strong>. The work area clears.</li>
<li>The moving yellow dots are current. Faster dots mean more current. The dots show direction as well as speed.</li>
<li>Hover the pointer over a part after the circuit is running. Falstad shows that part's voltage and current.</li>
</ol>
<p class="check"><strong>✅ Done when:</strong> You have a blank circuit, and you can open the Draw menu.</p>"""),
("Draw a 5 V resistor loop and watch the current", """<ol>
<li>Choose <strong>Draw → Inputs and Sources → Add DC Voltage Source</strong>.</li>
<li>Drag on the work area to place it. A short drag makes a small source. The + end is marked.</li>
<li>Double-click the source. Set the voltage to <strong>5</strong>. Close the box.</li>
<li>Choose <strong>Draw → Passive Components → Add Resistor</strong>. Drag to place it beside the source.</li>
<li>Double-click the resistor. Set resistance to <strong>330</strong>. Falstad uses ohms. Close the box.</li>
<li>Choose <strong>Draw → Outputs and Labels → Add Ground</strong>. Place a ground on the bottom wire of the source. Falstad treats ground as 0 V.</li>
<li>Drag from the end of one part to the end of the next to draw a wire. Ends that touch are joined. A wire that only crosses another wire is not joined unless the ends meet.</li>
<li>Join the loop: source + to one end of the resistor, the other end of the resistor back to source −, and ground on the − side.</li>
<li>Watch the yellow dots. Hover the resistor. Write down the current.</li>
</ol>
<p class="check"><strong>✅ Done when:</strong> Dots move round one closed loop, and the resistor current is close to 5 ÷ 330 = 0.015 A, which is 15 mA.</p>
<details class="worked" open><summary>What you're looking for, and the worked example</summary>
<p><strong>What you're looking for.</strong> Current set by the resistor, because this first loop has no LED.</p>
<p><strong>Worked example.</strong></p>
<ol>
<li>Voltage 5 V. Resistance 330 Ω.</li>
<li>I = V ÷ R = 5 ÷ 330 = 0.0152 A = 15.2 mA.</li>
<li>Change the resistor to 1000 Ω. I = 5 ÷ 1000 = 0.005 A = 5 mA. The dots slow down.</li>
</ol>
<p>Change one value, predict the new current, then hover the resistor and compare.</p>
</details>"""),
("Add an LED and read each part", """<ol>
<li>Delete the plain resistor loop, or start <strong>Circuits → Blank Circuit</strong> again.</li>
<li>Place a DC source set to 5 V, a resistor set to 330 Ω, and <strong>Draw → Outputs and Labels → Add LED</strong>.</li>
<li>Wire them in one loop: source + → resistor → LED anode → LED cathode → source −. Double-click the LED if you need to check which end is the anode.</li>
<li>Add a ground on the source −.</li>
<li>Hover the LED and write down its voltage and current. Hover the resistor and write down its voltage.</li>
<li>The LED voltage plus the resistor voltage should be about 5 V. That is the same check as the multimeter tutorial, without placing a meter.</li>
</ol>
<p class="check"><strong>✅ Done when:</strong> The LED is lit, the dots move, and the two part voltages add up to about 5 V.</p>
<p class="why">🤔 <strong>Why Falstad here?</strong> Tinkercad is where you place a meter and read it. Falstad is where you watch the current move and hover a part to see its numbers.</p>"""),
]

FUSION = [
("Start a design and set millimetres", """<ol>
<li>Install Fusion from <a href="https://www.autodesk.com/products/fusion-360/personal" target="_blank" rel="noopener">Autodesk Fusion for personal use</a>, or open it if it is already installed. Sign in.</li>
<li>Choose <strong>File → New Design</strong>. If Fusion asks for a design type, choose a plain design, not an assembly.</li>
<li>Look at the top toolbar. The workspace name should be <strong>Design</strong>. If it says something else, open the workspace menu at the left of the toolbar and choose Design.</li>
<li>Open <strong>Document Settings</strong> in the Browser on the left. Click <strong>Units</strong>, then <strong>Change Active Units</strong>, and set the length to <strong>millimetre</strong>. The cases on this course are drawn in millimetres.</li>
<li>The Browser lists the parts of the design. The ViewCube at the top right snaps the view to Front, Top and Right. The Home icon beside it returns to the starting view.</li>
<li>Hold the middle mouse button to pan. Roll the wheel to zoom. Hold Shift and the middle button to orbit. On a trackpad, use the Fusion orbit control if the middle button is awkward.</li>
</ol>
<p class="check"><strong>✅ Done when:</strong> A new design is open, the units are millimetres, and you can orbit back to the home view.</p>
<p class="hint">If a menu name on your copy is slightly different, press <strong>S</strong> and type the command name, for example <strong>Extrude</strong>. Fusion's search runs the command.</p>"""),
("Sketch a rectangle and give it a size", """<ol>
<li>Click <strong>Create Sketch</strong> on the toolbar.</li>
<li>Click the bottom plane. Fusion names the planes XY, XZ and YZ. The bottom, flat plane is the one to start on. The view turns to look straight at it.</li>
<li>Click <strong>Create → Rectangle → 2-Point Rectangle</strong>, or press <strong>R</strong> if that is the shortcut shown in the menu.</li>
<li>Click once for the first corner, move, and click for the opposite corner. A rectangle appears.</li>
<li>Press <strong>D</strong> for Sketch Dimension. Click the bottom edge, move the pointer away, click to place the dimension, and type <strong>60</strong>. Press Enter. That edge is now 60 mm.</li>
<li>Press D again. Click the side edge, place the dimension, and type <strong>40</strong>. Press Enter.</li>
<li>Click <strong>Finish Sketch</strong> on the toolbar. The rectangle stays, and the sketch tools leave.</li>
</ol>
<p class="check"><strong>✅ Done when:</strong> A 60 mm by 40 mm rectangle is in the Browser as a sketch, and you can see both dimensions.</p>"""),
("Extrude the sketch into a solid", """<ol>
<li>Click <strong>Create → Extrude</strong>, or press <strong>E</strong>.</li>
<li>Click the rectangle if it is not already highlighted. The profile is selected when it shades.</li>
<li>In the Extrude box, set the distance to <strong>8</strong> mm. The preview rises off the sketch.</li>
<li>Leave Operation as <strong>New Body</strong>.</li>
<li>Click <strong>OK</strong>. You now have a solid block, 60 × 40 × 8 mm.</li>
<li>Orbit the view and check the height. If it went the wrong way, undo and extrude again with the direction flipped.</li>
</ol>
<p class="check"><strong>✅ Done when:</strong> One solid body is in the Browser, and its height is 8 mm.</p>"""),
("Cut a hole, then save a file a printer can open", """<ol>
<li>Click <strong>Create → Hole</strong>.</li>
<li>Click the top face of the block. A hole preview appears.</li>
<li>Drag the hole toward the centre, or set its position from the edges if the Hole box shows those distances. A first practice hole can sit in the middle.</li>
<li>Set the hole diameter to <strong>3</strong> mm and the depth so it goes right through the 8 mm block.</li>
<li>Click <strong>OK</strong>. Orbit underneath and check you can see through the hole.</li>
<li>To keep the design, choose <strong>File → Save</strong> and name it.</li>
<li>To make a print file, choose <strong>File → Export</strong>, set the type to <strong>STL</strong> or <strong>3MF</strong>, and save it. That file is what a slicer opens. Fusion's own design file is not the print file.</li>
</ol>
<p class="check"><strong>✅ Done when:</strong> The block has a 3 mm hole through it, and you have an STL or 3MF file of that body.</p>
<p class="why">🤔 <strong>Why this order?</strong> Sketch, size, extrude, then cut. The helmet and the cases later use the same order, with more sketches.</p>"""),
]

def main():
    page(
        "meter.html",
        "Use a multimeter",
        "The clicks for a meter in Tinkercad, then the same three jobs on a real meter: voltage across a part, current in the loop, resistance with the power off.",
        """<h2>How this tutorial works</h2>
<ul>
<li>Do the Tinkercad half first. Every later page that says “measure” means these clicks.</li>
<li>Voltage: meter across the part, circuit still wired, simulation running.</li>
<li>Current: stop, break one wire, put the meter in the gap, then start.</li>
<li>Resistance: part disconnected from power, meter across the part.</li>
<li>Wokwi has no multimeter. It does not calculate the current in an LED. Measure that circuit in Tinkercad.</li>
</ul>""",
        [("📟 Part A: The meter in Tinkercad", METER_A), ("🔧 Part B: A real meter on the bench", METER_B)],
        "meter",
        ("tinkercad.html", "Tinkercad tutorial →"),
    )
    page(
        "falstad.html",
        "Learn Falstad",
        "Draw a circuit, run it, and read the voltage and current by hovering a part. The yellow dots are the current.",
        """<h2>How this tutorial works</h2>
<ul>
<li>Falstad runs in the browser. Use it when a section says to watch the current flow.</li>
<li>Each step is a menu path, then a check.</li>
<li>Falstad does not replace the multimeter tutorial. It is the place to see the current move.</li>
</ul>""",
        [("〰 Draw it, then hover a part", FALSTAD)],
        "falstad",
        ("meter.html", "Multimeter tutorial →"),
    )
    page(
        "fusion.html",
        "Learn Fusion",
        "Start a design in millimetres, sketch a sized rectangle, extrude it, cut a hole, and export a file a printer can open.",
        """<h2>How this tutorial works</h2>
<ul>
<li>Fusion is the tool for cases, hinges and armour parts. Boards stay in KiCad.</li>
<li>The free personal-use licence is enough for these shapes.</li>
<li>Each step names the menu. If your copy uses a slightly different name, press S and type the command.</li>
<li>After this tutorial, the helmet section asks you to design the hinge the same way.</li>
</ul>""",
        [("🧊 From a blank design to a print file", FUSION)],
        "fusion",
        ("kicad.html", "KiCad tutorial →"),
    )

    hub = """<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tutorials · Electronics Roadmap</title>
  <meta name="theme-color" content="#161a1f">
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="icon" href="assets/icons/icon-192.png">
  <link rel="apple-touch-icon" href="assets/icons/icon-192.png">
  <link rel="stylesheet" href="assets/style.css">
</head>
<body>
  <header class="hero">
    <nav class="topnav">
      <a href="index.html">Home</a>
      <a href="tutorials.html">Tutorials</a>
      <a href="app/">Sparkbench app</a>
    </nav>
    <h1>Tutorials</h1>
    <p class="lede">One page for each program. Each step says what to click, what to look at, and how you know it worked. Start with the multimeter if a page has told you to measure and not said how.</p>
  </header>
  <main>
    <section>
      <h2>Start here</h2>
      <div class="exact-grid">
        <a class="card exact-card" href="meter.html"><span class="exact-icon">📟</span><h3>Use a multimeter</h3><p class="muted">Tinkercad first: voltage across a part, current in the loop, resistance with the power off. Then the same jobs on a real meter, including which socket the red lead goes in.</p><span class="exact-go">9 steps · Open →</span></a>
        <a class="card exact-card" href="tinkercad.html"><span class="exact-icon">⚡</span><h3>Tinkercad</h3><p class="muted">Circuits, the meter, Arduino code, then 3D design for cases. Each level lists the clicks.</p><span class="exact-go">15 levels · Open →</span></a>
        <a class="card exact-card" href="wokwi.html"><span class="exact-icon">🧪</span><h3>Wokwi</h3><p class="muted">ESP32 projects, diagram.json, libraries, serial, Wi-Fi and debugging. Wokwi has no multimeter: measure current in Tinkercad.</p><span class="exact-go">12 levels · Open →</span></a>
        <a class="card exact-card" href="falstad.html"><span class="exact-icon">〰</span><h3>Falstad</h3><p class="muted">Draw a loop, watch the current move, and hover a part to read its voltage and current.</p><span class="exact-go">3 steps · Open →</span></a>
        <a class="card exact-card" href="kicad.html"><span class="exact-icon">🟩</span><h3>KiCad</h3><p class="muted">Schematic, footprints, layout, ERC, DRC and the files a board factory reads.</p><span class="exact-go">7 levels · Open →</span></a>
        <a class="card exact-card" href="fusion.html"><span class="exact-icon">🧊</span><h3>Fusion</h3><p class="muted">Millimetres, a sized sketch, extrude, a hole, and an STL or 3MF for printing.</p><span class="exact-go">4 steps · Open →</span></a>
      </div>
    </section>
    <section>
      <h2>Which one do I open?</h2>
      <div class="card">
        <ul>
          <li>A page says measure, meter, voltage or current: <a href="meter.html">Use a multimeter</a>.</li>
          <li>A breadboard circuit or an Arduino with wires you can see: <a href="tinkercad.html">Tinkercad</a>.</li>
          <li>An ESP32, Pico, or a diagram.json from an exact build: <a href="wokwi.html">Wokwi</a>.</li>
          <li>Watch current flow and hover a part: <a href="falstad.html">Falstad</a>.</li>
          <li>A circuit board you will order: <a href="kicad.html">KiCad</a>.</li>
          <li>A case, hinge or helmet part: <a href="fusion.html">Fusion</a>.</li>
        </ul>
        <p>The <a href="index.html#roadmap">step-by-step path</a> is still the order of the builds. These tutorials are the place to learn the program that build uses.</p>
      </div>
    </section>
  </main>
  <script src="assets/game.js"></script>
</body>
</html>
"""
    open(os.path.join(ROOT, "tutorials.html"), "w").write(hub)
    print("tutorials.html")


if __name__ == "__main__":
    main()
