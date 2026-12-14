// Step-by-step walkthroughs, keyed by project id (see data/projects.js).
// Each step: t = title, do = what to do (HTML), check = checkpoint, hint = nudge (hidden until opened), warn = safety note.
// Hints should guide, not hand over the answer.
window.GUIDES = {};

/* =====================================================================
   STAGE 1: FOUNDATIONS
   ===================================================================== */

GUIDES["breadboard-basics"] = {
  need: [
    "Breadboard (830-hole) and jumper wires",
    "LEDs (a few red, plus any other colours)",
    "Resistors: at least 220 Ω, 330 Ω, 1 kΩ and 10 kΩ (a mixed kit is ideal)",
    "A 5 V supply: a breadboard power module (MB102) on USB is easiest",
    "Digital multimeter with a continuity (beep) mode"
  ],
  intro: "This guide assumes a 5 V supply. If you use a 9 V battery instead, the method is the same, but your numbers will be different.",
  steps: [
    {
      t: "Find out how a breadboard is wired inside",
      do: "<p>Set your multimeter to <strong>continuity</strong> mode and touch the probes together so you know what the beep sounds like. Then poke the probe tips (or two short wires) into different holes and map out which holes are connected:</p><ul><li>two holes in the same short row of 5</li><li>holes in the same row but on opposite sides of the centre gap</li><li>holes along the long red and blue lines at the edges</li></ul>",
      check: "You can explain which groups of holes are connected and which aren't, without looking it up.",
      hint: "The continuity symbol usually looks like a sound wave or a small diode. The centre gap exists so a chip can sit across it with each leg in its own row. Some long boards have a break halfway along the power rails, so test both ends."
    },
    {
      t: "Power the rails and measure the voltage",
      do: "<p>Plug the power module onto one end of the breadboard and set its jumpers to <strong>5 V</strong>. Turn it on. Set the meter to <strong>DC volts</strong> (V with a straight line). Put the black probe on the blue (−) rail and the red probe on the red (+) rail.</p>",
      check: "The meter reads close to 5 V (anything from about 4.8 to 5.2 V is fine).",
      hint: "If you see a minus sign, your probes are swapped. Nothing is broken, but it tells you which rail is which. If it reads 0, check the module's power switch and that its pins are pushed fully into the rails."
    },
    {
      t: "Read some resistors",
      do: "<p>Pick out a 220 Ω, a 330 Ω and a 1 kΩ resistor. First work out each value from its <strong>colour bands</strong>. Then set the meter to <strong>Ω (ohms)</strong> and measure each one on the bench, not in the circuit.</p>",
      check: "Each measured value is within about 5% of the value you read from the bands.",
      hint: "On a 4-band resistor, the first two bands are digits and the third is how many zeros to add. Red = 2, so red-red-brown = 2, 2, one zero. Don't hold both legs with your fingers while measuring, because your body adds a path that skews the reading."
    },
    {
      t: "Work out the right resistor for one LED",
      do: "<p>An LED must always have a resistor to limit its current, or it burns out. Use <strong>Ohm's law</strong> to choose one. Here's what you know:</p><ul><li>Supply: 5 V</li><li>A red LED drops about 2 V across itself</li><li>You want about 10 mA through it</li></ul><p>Write down your working on paper, then pick the nearest resistor you own that's the <em>same or higher</em>.</p>",
      check: "Your answer is a few hundred ohms, and you can explain where each number came from.",
      hint: "The resistor only 'sees' the voltage that the LED doesn't use. Work that out first. Ohm's law is <span class='formula'>R = V ÷ I</span>, and 10 mA is 0.01 A."
    },
    {
      t: "Build the LED circuit",
      do: "<p>Build this loop: <strong>+ rail → your resistor → LED long leg</strong> (the anode) … <strong>LED short leg</strong> (the cathode) <strong>→ − rail</strong>. Each connection must share a row of 5.</p>",
      check: "The LED lights up steadily.",
      hint: "If it doesn't light: (1) Flip the LED. The cathode has the shorter leg and a flat edge on the rim. (2) Make sure the resistor and LED legs share a row, and that neither part has both legs in the same row (that shorts it out). (3) Measure 5 V on the rails again."
    },
    {
      t: "Measure the voltage across each part",
      do: "<p>With the LED on and the meter on DC volts, measure <em>across</em> the resistor (one probe on each leg). Then measure across the LED. Write both numbers down and add them together.</p>",
      check: "The two voltages add up to roughly your supply voltage.",
      hint: "That's Kirchhoff's voltage law: around a loop, the voltages used by the parts add up to the voltage supplied. Is the LED voltage close to the 2 V you assumed in Step 4?"
    },
    {
      t: "Measure the current",
      warn: "Never put a meter set to current mode straight across the supply. It acts like a wire and can blow the meter's fuse.",
      do: "<p>Current has to flow <em>through</em> the meter. Pull the LED's short leg out of the − rail. Move the meter's red lead to the <strong>mA</strong> socket and set the dial to mA. Connect the black probe to the − rail and the red probe to the LED's loose leg, so the meter completes the loop.</p>",
      check: "The LED lights again, and the meter reads close to the 10 mA you designed for. Then move the red lead back to the V socket.",
      hint: "Use your measured resistor voltage from Step 6 to predict the current with Ohm's law (<span class='formula'>I = V ÷ R</span>). Does it match the meter?"
    },
    {
      t: "Predict, then test: change the resistor",
      do: "<p>Before swapping anything, write down your <strong>predictions</strong> for the current and brightness with a 1 kΩ and then a 10 kΩ resistor. Then try each and measure.</p>",
      check: "Your predicted currents are within about 10–20% of what you measure, and you can describe how brightness changes.",
      hint: "The LED's voltage stays roughly the same, so the resistor still sees about the same voltage. Only R changes."
    },
    {
      t: "Series and parallel resistors",
      do: "<p>Take two 1 kΩ resistors. Predict the total resistance when they're <strong>end to end</strong> (series), then when they're <strong>side by side</strong> (parallel, sharing both rows). Measure each arrangement with the ohms setting, with the power off.</p>",
      check: "You can state a rule for each: what happens to the total in series, and what happens in parallel.",
      hint: "In series the current has one path through both resistors. In parallel it has two paths. More paths make it easier or harder for current to flow?"
    },
    {
      t: "Two LEDs: series vs parallel",
      do: "<p>Try lighting two LEDs <strong>in series</strong> with one resistor, then <strong>in parallel</strong>. For parallel, give each LED its <em>own</em> resistor. Recalculate the resistor for the series version first.</p><p>Then think about it: why shouldn't two parallel LEDs share one resistor?</p>",
      check: "Both versions work, and you can explain the reason for one resistor per LED in parallel.",
      hint: "In series, both LEDs' voltage drops come off the 5 V before the resistor gets its share. For the 'why': no two LEDs are exactly the same. If they shared a resistor, which one would take more of the current?"
    },
    {
      t: "Draw it and simulate it",
      do: "<p>Draw your single-LED circuit as a proper <strong>schematic</strong> on paper, using the standard symbols. Then build it in the <a href='https://www.falstad.com/circuit/' target='_blank' rel='noopener'>Falstad simulator</a> and compare its voltages and current with your real measurements.</p>",
      check: "The simulator's numbers are close to what your multimeter showed.",
      hint: "In Falstad: Draw menu → Inputs and Sources → Voltage Source (2-terminal); Outputs and Labels → LED. Hover over any part to see its voltage and current."
    }
  ],
  doneWhen: "You can choose a resistor for any LED from the supply voltage, measure voltage across and current through any part, and explain your circuit from its schematic. That's the core skill behind everything else on this roadmap."
};

GUIDES["soldering-kit"] = {
  need: [
    "Temperature-controlled iron, e.g. Pinecil with a USB-C PD power supply (45 W or more)",
    "Solder, 0.7–0.8 mm. Leaded 60/40 or 63/37 is easiest to learn with (wash hands afterwards); lead-free also works but needs a hotter iron",
    "Flux pen, brass tip cleaner, iron stand",
    "Side cutters, desoldering braid (wick), safety glasses",
    "A practice board (perfboard + spare resistors) and a beginner through-hole kit, e.g. a 555 LED flasher"
  ],
  steps: [
    {
      t: "Set up a safe bench",
      warn: "The tip is about 350 °C. Always put the iron back in its stand, and never catch a falling iron.",
      do: "<p>Clear a heatproof area. Put the stand where you can return the iron without looking. Wear safety glasses (leads can flick when you cut them). Set up a small fan or open a window so flux smoke blows <em>away</em> from your face.</p>",
      check: "You can put the iron down and pick it up again without looking away from the board.",
      hint: "If you're right-handed, put the stand on your right. Keep cables away from the hot end."
    },
    {
      t: "Set the temperature and tin the tip",
      do: "<p>Set about <strong>330 °C</strong> for leaded solder or <strong>350–370 °C</strong> for lead-free. Once it's hot, wipe the tip in the brass cleaner, then melt a little solder onto it.</p>",
      check: "The tip is coated in shiny silver solder.",
      hint: "A black, dull tip that solder won't stick to is oxidised. Clean it in the brass wool, add flux, and re-tin it. Always leave a blob of solder on the tip when you put the iron down for a while, because it protects the tip."
    },
    {
      t: "Make 20 practice joints",
      do: "<p>Push a few spare resistors through the perfboard and bend the legs slightly outwards to hold them. For each joint:</p><ol><li>Touch the iron to the <strong>pad and the leg together</strong> for 1–2 seconds.</li><li>Feed solder into the joint on the <em>opposite</em> side from the iron, not onto the iron itself.</li><li>Take the solder away, then take the iron away. The whole joint takes about 3 seconds.</li></ol>",
      check: "Your joints look like small shiny cones (volcanoes) that flow smoothly onto both the pad and the leg.",
      hint: "If you get a ball sitting on top, the pad wasn't hot enough. Hold the iron so it touches both pad and leg. If the joint is dull and grainy, something moved while it cooled. Add a dab of flux and reheat it."
    },
    {
      t: "Practise removing a part",
      do: "<p>Desolder one practice resistor. Lay the braid over the joint, press the iron on top of the braid, and let it soak up the solder. Then lift both away together.</p>",
      check: "The hole is clear and the copper pad is still attached to the board.",
      hint: "Fresh braid with a little flux works far better. Don't drag the braid sideways while it's stuck to the board, or you can rip the pad off."
    },
    {
      t: "Unpack the kit and check every part",
      do: "<p>Read the kit instructions all the way through before you heat anything. Lay out every part and tick it off against the parts list (BOM).</p>",
      check: "Every part in the list is identified, and you know where each one goes on the board.",
      hint: "Sort the resistors by measuring them with your multimeter. That's your Step 1 skill paying off. Colour bands are easy to misread under poor light."
    },
    {
      t: "Solder from lowest to tallest",
      do: "<p>Fit parts in height order: resistors and diodes first, then the IC socket, small capacitors, LEDs, and the tallest parts last. That way the board can rest flat while you solder. Before soldering each polarised part, check its direction:</p><ul><li><strong>Diode:</strong> the band matches the line on the board's symbol</li><li><strong>Electrolytic capacitor:</strong> the stripe marks the negative leg</li><li><strong>LED:</strong> the short leg and flat edge mark the cathode</li><li><strong>Chip or socket:</strong> the notch matches the board's silkscreen</li></ul>",
      check: "All parts sit flat, and every polarised part matches the board markings.",
      hint: "Solder just one leg, then check the part is flat and straight. If it isn't, reheat that one joint and press the part into place. Only then solder the remaining legs."
    },
    {
      t: "Trim and inspect",
      do: "<p>Cut the legs just above each joint. Then inspect every joint with a magnifier or your phone's camera zoomed in.</p>",
      check: "Every joint is a clean cone, and no solder bridges join neighbouring pads.",
      hint: "To clear a bridge, add flux and drag a clean iron tip between the pads. Or wick away the extra solder with braid."
    },
    {
      t: "Check for shorts before powering up",
      do: "<p>With the meter on continuity, touch the probes to the board's <strong>+</strong> and <strong>−</strong> power input points.</p>",
      check: "No continuous beep. A short chirp that stops is fine (capacitors charging up).",
      hint: "A solid beep means something is connecting + to −. Look for solder bridges near the power pins, and check that capacitors and diodes face the right way."
    },
    {
      t: "Power it up and test",
      do: "<p>Insert the chip into its socket if the kit has one, connect the battery, and test it.</p>",
      check: "The kit works as the instructions describe.",
      hint: "If it doesn't, work in this order: (1) measure the supply voltage across the chip's power pins; (2) check polarity of every LED, diode and capacitor again; (3) reheat any joints that look dull or lumpy; (4) check that the chip's notch faces the right way."
    },
    {
      t: "Review your work",
      do: "<p>Take a close-up photo of your best joint and your worst. Write down one thing you'll do differently next time.</p>",
      check: "You can tell a good joint from a bad one, and say what caused the bad one.",
      hint: "Common causes are not heating the pad, too much solder, or moving the part before the solder set."
    }
  ],
  doneWhen: "Your kit works, your joints are consistent shiny cones, and you can remove a part without damaging the board. You're ready to solder your own PCBs in Stage 3."
};

GUIDES["555-timer"] = {
  need: [
    "NE555 timer chip",
    "Resistors: 1 kΩ, 330 Ω, 100 Ω, 10 kΩ, and a few in the 10–100 kΩ range",
    "100 kΩ potentiometer",
    "Capacitors: 10 µF electrolytic, 100 nF and 10 nF ceramic",
    "LEDs, two 1N4148 signal diodes",
    "Logic-level N-channel MOSFET (IRLZ44N) and a 1N5819 or 1N4001 diode",
    "A load to switch: small 3–6 V DC motor or a short LED strip"
  ],
  intro: "You'll build a blinker, see how it works, then use it to switch a bigger load with a MOSFET, and finally turn it into a dimmer.",
  steps: [
    {
      t: "Learn the 555's pins",
      do: "<p>Find the NE555 datasheet (search 'NE555 datasheet TI'). Make a little pinout card: draw the chip, number pins 1–8, and write what each one does in your own words.</p>",
      check: "Without the card, you can say what pins 1, 2, 3, 4, 6, 7 and 8 do.",
      hint: "Pin 1 is next to the dot or notch, and numbers go anticlockwise when viewed from the top. The three you'll use most: pin 2 'trigger', pin 6 'threshold' and pin 7 'discharge'. They work together to charge and empty a capacitor."
    },
    {
      t: "Calculate your blink rate",
      do: "<p>For a 555 'astable' (free-running) circuit, the frequency is about:</p><p class='formula'>f = 1.44 ÷ ((R1 + 2 × R2) × C)</p><p>Aim for about <strong>1 blink per second</strong>. Use C = 10 µF and R1 = 1 kΩ, and solve for R2. Pick the nearest resistor you own.</p>",
      check: "Your R2 comes out in the tens of kilohms.",
      hint: "10 µF is 0.00001 F. Rearrange step by step: first find what (R1 + 2 × R2) must equal, then take R1 away and halve what's left."
    },
    {
      t: "Build the blinker",
      do: "<p>Place the 555 across the centre gap. Wire it like this:</p><ul><li>Pin 8 and pin 4 to +5 V. Pin 1 to ground.</li><li>R1 from +5 V to pin 7. R2 from pin 7 to pin 6.</li><li>Join pins 6 and 2 together. Connect the 10 µF capacitor from pin 6 to ground (stripe to ground).</li><li>A 10 nF capacitor from pin 5 to ground.</li><li>An LED with 330 Ω from pin 3 to ground.</li></ul>",
      check: "The LED blinks steadily.",
      hint: "If the LED is stuck on or off: is pin 4 connected to +5 V? (A floating reset pin causes random behaviour.) Is the electrolytic capacitor the right way round? Are pins 2 and 6 really joined?"
    },
    {
      t: "Time it and tune it",
      do: "<p>Count the blinks for 30 seconds and work out the real frequency. Then replace R2 with a fixed 1–4.7 kΩ resistor in series with the 100 kΩ pot, and turn the knob.</p>",
      check: "Your measured rate is within about 20–30% of the calculation, and the pot changes the speed.",
      hint: "Electrolytic capacitors often differ from their label by 20% or more, so a small mismatch is normal. Why keep a small fixed resistor in series with the pot? Think about what happens to the circuit at the pot's 0 Ω end."
    },
    {
      t: "Watch the capacitor work",
      do: "<p>Slow the blink right down. With the meter on DC volts, measure between pin 6 and ground while it runs. Note the highest and lowest readings.</p>",
      check: "The voltage rises and falls between about 1.7 V and 3.3 V (on a 5 V supply).",
      hint: "Those are one third and two thirds of the supply. The 555 is comparing the capacitor's voltage against those two levels. Which way does the output switch at each one?"
    },
    {
      t: "Switch a bigger load with a MOSFET",
      warn: "If you power a motor from a separate supply, connect its ground (−) to your circuit's ground, or the MOSFET won't switch.",
      do: "<p>The 555's output can only supply a limited current. A MOSFET lets that small signal control a much larger one. Look up the IRLZ44N's pinout (Gate, Drain, Source). Then wire it:</p><ul><li>555 pin 3 → 100 Ω → Gate</li><li>10 kΩ from Gate to ground</li><li>Source to ground</li><li>Load from + supply to Drain</li></ul>",
      check: "The load switches on and off in time with your LED.",
      hint: "The 10 kΩ resistor holds the gate low when nothing is driving it, so the load can't switch on by accident. Holding the MOSFET with the writing facing you, the pins are usually G, D, S from left to right, but confirm with the datasheet."
    },
    {
      t: "Protect it from the motor",
      do: "<p>If you're switching a motor, add a diode directly across the motor's terminals, with the band towards the + supply side.</p><p>Then figure out why: what does a coil do when its current is suddenly cut off?</p>",
      check: "You can explain in one sentence what the 'flyback' diode protects the MOSFET from.",
      hint: "A motor contains coils (inductors), and inductors resist sudden changes in current. When the MOSFET cuts the current, where does the coil's stored energy go if there's no diode?"
    },
    {
      t: "Turn the blinker into a dimmer (PWM)",
      do: "<p>Swap the 10 µF timing capacitor for 100 nF. The blinking is now too fast for your eye to see.</p><p>Brightness depends on how long the output is <em>on</em> compared with <em>off</em>, called the <strong>duty cycle</strong>. Your challenge: use the pot and two 1N4148 diodes so the capacitor <em>charges</em> through one side of the pot and <em>discharges</em> through the other side.</p>",
      check: "Turning the pot sweeps the load from dim (or slow) to bright (or fast).",
      hint: "Connect the pot's wiper to pin 7. Each end of the pot connects through a diode to pin 6, and the two diodes face opposite ways. If you're stuck, search '555 PWM two diodes potentiometer', or build it in the Falstad simulator first."
    },
    {
      t: "See PWM with your meter",
      do: "<p>Set the meter to DC volts across the load and turn the pot slowly.</p>",
      check: "The voltage changes smoothly as you turn the pot.",
      hint: "Your meter can't follow the fast switching, so it shows the <em>average</em>. A 50% duty cycle on 5 V averages about 2.5 V. This is exactly how microcontrollers dim LEDs and control motor speed."
    }
  ],
  doneWhen: "You can explain how the 555 times itself with a capacitor, switch a larger load with a MOSFET, protect it with a flyback diode, and control brightness or speed with PWM."
};

GUIDES["bench-psu"] = {
  need: [
    "Single-cell (1S) LiPo with a built-in protection circuit, 500–1000 mAh",
    "TP4056 charger board, the version with protection (6 pads: IN+, IN−, B+, B−, OUT+, OUT−)",
    "AMS1117-3.3 regulator module and an MP1584 (or similar) buck converter module",
    "USB power meter (inline tester)",
    "Your multimeter, breadboard and LEDs with resistors for test loads",
    "A 9 V battery or 9–12 V supply"
  ],
  intro: "Almost every wearable and armour build runs from a lithium battery and needs a regulator. This guide is about doing that safely and understanding the trade-offs.",
  steps: [
    {
      t: "Learn the lithium battery rules",
      warn: "A shorted or damaged lithium cell can catch fire. Never puncture, crush or short one. Charge it on a non-flammable surface and stay nearby while it charges.",
      do: "<p>Look up and write down three numbers for a 1S LiPo: its fully charged voltage, its nominal voltage, and the voltage it should never go below. Also note the signs that a cell is damaged.</p>",
      check: "You know the three voltages and can recognise a damaged ('puffy') cell.",
      hint: "Look up 'LiPo cell voltage range'. Damaged cells swell. A swollen cell goes to a battery recycling point, never in the household bin."
    },
    {
      t: "Check your battery's state",
      do: "<p>Measure the battery's voltage with your meter on DC volts.</p>",
      check: "You can say roughly how full it is from the voltage alone.",
      hint: "Compare your reading with the full and empty voltages from Step 1. The relationship isn't perfectly linear, but it's a good guide."
    },
    {
      t: "Set a safe charge current",
      do: "<p>Find the small <strong>PROG resistor</strong> on your TP4056 board (often labelled R3). Look up the TP4056 datasheet's table of PROG resistor values and charge currents. Work out what yours is set to, and whether that's safe for your battery.</p>",
      check: "You know your board's charge current, and you've confirmed it's no more than your battery's capacity in mA (the '1C' rule).",
      hint: "Most boards ship set to 1 A, which is too much for a 500 mAh cell. A 500 mAh cell at 1C is 500 mA. If you need to change it, the datasheet table tells you which resistor gives which current."
    },
    {
      t: "Charge with the TP4056",
      do: "<p>Connect the battery to <strong>B+ / B−</strong> (check polarity twice). Plug USB power in through your USB meter. Watch the board's LEDs and the meter's current reading as it charges.</p>",
      check: "The charging LED is on and the current matches your Step 3 figure. Later, the 'done' LED lights and the current drops close to zero.",
      hint: "Your project's load connects to <strong>OUT+ / OUT−</strong>, not directly to the battery. That way the protection chip can cut power if the battery runs too low or something shorts."
    },
    {
      t: "Try a linear regulator",
      do: "<p>Feed 5 V into the AMS1117-3.3 module and measure its output. Then add a load drawing about 100 mA (several LEDs, each with its own resistor). Measure the current, and calculate the power turned into heat:</p><p class='formula'>P = (Vin − Vout) × I</p>",
      check: "The output is about 3.3 V, and you've calculated the wasted power in watts.",
      hint: "A linear regulator works by 'burning off' the extra voltage as heat. Feel how warm the regulator gets compared with your calculation. Imagine the same regulator dropping from 12 V."
    },
    {
      t: "Try a buck converter",
      warn: "Set the output voltage <em>before</em> connecting anything to it. Many modules come set far higher than 3.3 V.",
      do: "<p>Power the MP1584 from 9–12 V. With nothing connected to its output, turn its small trimmer screw until the output reads 3.3 V. Then add your 100 mA load and measure the current going in and the current coming out.</p>",
      check: "Surprisingly, the input current is <em>lower</em> than the output current.",
      hint: "Power in ≈ power out, and <span class='formula'>P = V × I</span>. At a higher input voltage, less current is needed for the same power. Work out the efficiency: power out ÷ power in."
    },
    {
      t: "Compare: linear or buck?",
      do: "<p>For each regulator, work out how much power is wasted when dropping 5 V to 3.3 V at 300 mA. Then list one reason to choose each type.</p>",
      check: "You can say which one runs cooler and give one advantage of the other.",
      hint: "Think about cost, size, simplicity and electrical noise, not just efficiency. Why might a sensitive sensor or audio circuit prefer a linear regulator?"
    },
    {
      t: "Do a battery-life budget",
      do: "<p>Plan the power for Step 10, the arc-reactor chest light: 24 RGB LEDs averaging about 20 mA each, plus about 80 mA for the microcontroller. How long would a 1000 mAh battery last?</p>",
      check: "You have an answer in hours, with your working written down.",
      hint: "Add up the total current. Hours ≈ mAh ÷ mA. Then take off about 20%, because batteries and regulators aren't perfect. How could you make it last longer?"
    }
  ],
  doneWhen: "You can charge a LiPo safely, choose between a linear and a buck regulator, and estimate battery life for a project. Stage 1 is complete, and you're ready for microcontrollers."
};

/* =====================================================================
   STAGE 2: MICROCONTROLLERS (+ home automation alongside)
   Your boards: Seeed XIAO ESP32-S3 Sense, ESP32-C6 Super Mini.
   ===================================================================== */

GUIDES["arduino-starter"] = {
  need: [
    "A board: Arduino Uno R4 / Nano, <em>or</em> your XIAO ESP32-S3 Sense (this guide works with either)",
    "BME280 or SHT31 temperature/humidity breakout (I²C)",
    "0.96\" SSD1306 OLED (I²C, 4 pins)",
    "Light-dependent resistor (LDR) and a 10 kΩ resistor",
    "Breadboard, jumper wires, a USB data cable (some cables only charge)"
  ],
  intro: "Paul McWhorter's Arduino lessons go well with this project if you want a video alongside it.",
  steps: [
    {
      t: "Install the Arduino IDE and make an LED blink",
      do: "<p>Install Arduino IDE 2 from arduino.cc. If you're using the XIAO, first add ESP32 support: File → Preferences → Additional boards manager URLs, add <code>https://espressif.github.io/arduino-esp32/package_esp32_index.json</code>, then install <strong>esp32 by Espressif</strong> in the Boards Manager. Select your board and port, open File → Examples → Basics → <strong>Blink</strong> and upload it.</p>",
      check: "The board's built-in LED blinks once a second.",
      hint: "On the XIAO the board is called <strong>XIAO_ESP32S3</strong>. If uploading fails, hold the BOOT button while plugging in USB, then upload again. Try a different cable if no port appears, because many USB cables only carry power."
    },
    {
      t: "Make it your own: change the blink",
      do: "<p>Change the code so the LED gives two quick flashes, then pauses. Then add <code>Serial.begin(115200)</code> and print a message each time it blinks. Open the Serial Monitor to see it.</p>",
      check: "You get your own blink pattern, and the messages appear in the Serial Monitor.",
      hint: "The rhythm is just a series of <code>digitalWrite</code> and <code>delay</code> calls. Set the Serial Monitor's speed to match the number in <code>Serial.begin</code>. On the XIAO, also set Tools → USB CDC On Boot → Enabled."
    },
    {
      t: "Read light levels (analog input)",
      do: "<p>Build a <strong>voltage divider</strong>: the LDR from 3.3 V (or 5 V on an Uno) to an analog pin, and 10 kΩ from that same pin to ground. Use <code>analogRead()</code> and print the value every half a second. Cover the LDR with your hand.</p>",
      check: "The number changes smoothly as you cover and uncover the LDR.",
      hint: "Your Step 1 knowledge applies here: two resistances in series split the voltage between them, and the LDR's resistance changes with light. On the XIAO, use pin A0 (D0). The ESP32 reads 0–4095, while an Uno reads 0–1023."
    },
    {
      t: "Find your sensor on the I²C bus",
      do: "<p>Wire the BME280/SHT31: VCC to 3.3 V, GND to GND, SDA and SCL to your board's I²C pins. Search for and run an <strong>I²C scanner</strong> sketch.</p>",
      check: "The scanner prints an address (usually 0x76 or 0x77 for the BME280, 0x44 for the SHT31).",
      hint: "On the XIAO ESP32-S3, SDA is D4 and SCL is D5. On an Uno R4, they are labelled SDA/SCL near the AREF pin. If nothing is found, swap SDA and SCL. It's the most common mistake."
    },
    {
      t: "Read temperature and humidity",
      do: "<p>Install the Adafruit library for your sensor (Tools → Manage Libraries). Open its example sketch, get it working, then cut it down to just what you need inside your own sketch.</p>",
      check: "The Serial Monitor shows sensible readings. Breathe on the sensor and the humidity jumps.",
      hint: "If the example says 'sensor not found', it may be looking at the wrong address. Look for where the example calls <code>begin()</code>. You can usually pass your address from Step 4 into it."
    },
    {
      t: "Add the OLED",
      do: "<p>Wire the OLED to the <em>same</em> SDA and SCL pins. That's the point of I²C: many devices share two wires. Run the scanner again, then get the Adafruit SSD1306 example running.</p>",
      check: "The scanner shows two addresses (the OLED is usually 0x3C), and the example animation plays on the screen.",
      hint: "If the display stays blank, check the address in the example's <code>display.begin(...)</code> line, and whether your screen is 128×64 or 128×32."
    },
    {
      t: "Build the dashboard",
      do: "<p>Combine everything: show temperature, humidity and light level on the OLED, updated every second. Design a layout that's easy to read at a glance.</p>",
      check: "All three readings update live on the screen.",
      hint: "Each update loop: <code>clearDisplay()</code> → set cursor and text size → print → <code>display()</code>. Nothing appears until you call <code>display()</code>."
    },
    {
      t: "Stretch: make it react",
      do: "<p>Add an LED (with its resistor) that turns on when the room gets dark or too humid. Choose your own thresholds.</p>",
      check: "The LED switches on and off at the thresholds you set.",
      hint: "An <code>if</code> statement comparing a reading with a number is all you need. To stop it flickering when the reading hovers near the threshold, look up 'hysteresis'."
    }
  ],
  doneWhen: "You've used digital output, analog input and I²C, read a datasheet-backed sensor library, and built a working display. Those are the building blocks of nearly every later project."
};

GUIDES["ha-setup"] = {
  need: [
    "Home Assistant Green, <em>or</em> a Raspberry Pi 5 (4 GB+) with an SSD or a good microSD card",
    "Ethernet cable to your router",
    "A phone with the Home Assistant app"
  ],
  intro: "Home Assistant is the hub that later steps (ESPHome sensors, Zigbee, your voice assistant) all connect to.",
  steps: [
    {
      t: "Install Home Assistant OS",
      do: "<p>If you have a Green, just plug it in. On a Pi, use <strong>Raspberry Pi Imager</strong>: Choose OS → Other specific-purpose OS → Home assistants and home automation → Home Assistant, write it to the card or SSD, then boot the Pi with Ethernet connected.</p>",
      check: "After a few minutes, <code>http://homeassistant.local:8123</code> opens in your browser.",
      hint: "First boot can take up to 20 minutes while it downloads updates. If <code>homeassistant.local</code> doesn't work, find the Pi's IP address in your router's device list and use that instead."
    },
    {
      t: "Complete onboarding",
      do: "<p>Create your user account, set your home location (this gives you sunrise and sunset times), and let it find devices on your network.</p>",
      check: "You can log in, and the Overview dashboard shows at least the weather and sun.",
      hint: "Use a strong password and store it somewhere safe. You'll need it for the mobile app too."
    },
    {
      t: "Add your existing devices",
      do: "<p>Go to Settings → Devices &amp; services. Add any discovered devices (smart TVs, speakers, plugs) and install the phone app.</p>",
      check: "At least one real device can be controlled from Home Assistant, and your phone shows up as a device.",
      hint: "If something isn't discovered, click Add Integration and search for the brand by name."
    },
    {
      t: "Build your first automation",
      do: "<p>Settings → Automations &amp; scenes → Create automation. Make something useful, for example: <em>when the sun sets, if someone's home, turn on a lamp</em>, or <em>send a notification to my phone when…</em></p>",
      check: "The automation runs. Test it with its <strong>Run</strong> button, then wait for the real trigger.",
      hint: "Every automation has three parts: a <strong>trigger</strong> (when), <strong>conditions</strong> (only if) and <strong>actions</strong> (do). The automation's Traces view shows exactly what happened and why."
    },
    {
      t: "Make a dashboard of your own",
      do: "<p>Create a new dashboard and arrange the cards so the things you use most are easy to reach on your phone.</p>",
      check: "You'd actually use this dashboard day to day.",
      hint: "Start from an empty dashboard rather than editing the auto-generated one, so you choose what goes on it."
    },
    {
      t: "Install the ESPHome add-on and set up backups",
      do: "<p>Install the <strong>ESPHome Device Builder</strong> add-on (newer versions may call add-ons 'Apps'), ready for Step 9. Then go to Settings → System → Backups and set up automatic backups, ideally copied somewhere other than the Home Assistant box itself.</p>",
      check: "ESPHome appears in the sidebar, and at least one backup exists.",
      hint: "A backup stored only on the same SD card disappears with the card. Look at the backup location options, such as a network share or Google Drive."
    }
  ],
  doneWhen: "Home Assistant is running, controls at least one device, runs one automation, and is backed up. You'll add your own hardware to it from Step 9 onwards."
};

GUIDES["esp32-web"] = {
  need: [
    "Your <strong>ESP32-C6 Super Mini</strong> (or the XIAO ESP32-S3)",
    "1 m WS2812B LED strip (60 LEDs)",
    "5 V power supply, 4 A or more (barrel jack + screw-terminal adapter)",
    "74AHCT125 level shifter, a 330 Ω resistor, a 1000 µF capacitor (6.3 V or higher)"
  ],
  steps: [
    {
      t: "Work out the power before you plug anything in",
      do: "<p>Each WS2812B LED can draw up to about 60 mA at full white. Calculate the worst case for your strip. Is your supply big enough? Could the USB port on your computer supply it?</p>",
      check: "You have a maximum current figure in amps, and you know why the strip needs its own supply.",
      hint: "60 LEDs × 60 mA. A computer's USB port gives around 0.5–0.9 A. In practice you'll also cap the brightness in software."
    },
    {
      t: "Get the C6 working",
      do: "<p>In the Arduino IDE (with esp32 by Espressif installed), select <strong>ESP32C6 Dev Module</strong> and set Tools → USB CDC On Boot → Enabled. Upload Blink, changing the LED pin to the Super Mini's on-board LED.</p>",
      check: "The on-board LED blinks, and Serial Monitor messages work.",
      hint: "Search for your board's pinout: on most C6 Super Minis the plain LED is on GPIO15 and a tiny RGB LED is on GPIO8. If the upload hangs, hold BOOT while you plug in USB."
    },
    {
      t: "Wire the strip safely",
      do: "<p>Wire it like this:</p><ul><li>5 V supply + and − to the strip's 5 V and GND, with the 1000 µF capacitor across them at the strip end (stripe to GND)</li><li>Board GND to the strip's GND (a shared ground is essential)</li><li>Data: ESP32 pin → 74AHCT125 (powered from 5 V) → 330 Ω → strip's DIN</li></ul><p>Make sure the strip's arrows point <em>away</em> from your board.</p>",
      check: "Before powering up, your meter's continuity mode shows no short between the strip's 5 V and GND.",
      hint: "Why a level shifter? The ESP32's data signal is 3.3 V, and a strip running at 5 V wants at least about 3.5 V to read a reliable 'high'. On the 74AHCT125, tie that channel's OE pin to GND to enable it."
    },
    {
      t: "Light it up",
      do: "<p>Install the <strong>Adafruit NeoPixel</strong> library and run its <code>strandtest</code> example, with the pin and LED count changed to match your setup. Set the brightness to about 50 at first.</p>",
      check: "Colour wipes and rainbows run along the whole strip.",
      hint: "If the first LED flickers or shows random colours, check the shared ground and the level shifter. If the colours are wrong (red appears green), look at the colour-order flag in the strip setup line."
    },
    {
      t: "Write your own effect",
      do: "<p>Write a slow 'breathing' effect, where the whole strip gently fades up and down in one colour, without copying an example.</p>",
      check: "It fades smoothly, with no flicker or visible steps.",
      hint: "A loop that changes brightness up then down is fine to start with. For smoother breathing, look at how a sine wave rises and falls, and use <code>millis()</code> rather than <code>delay()</code> so your code can do other things at the same time."
    },
    {
      t: "Control it from your phone",
      do: "<p>Connect the C6 to your Wi-Fi and run a small web server (the <code>WebServer</code> library) with a page offering buttons for 'red', 'blue', 'rainbow' and 'off'.</p>",
      check: "Tapping a button on your phone's browser changes the strip.",
      hint: "Print the board's IP address to Serial once Wi-Fi connects, then browse to it. Each button can simply be a link to a different path, like <code>/red</code>, with a handler for each path."
    },
    {
      t: "Compare with ready-made firmware",
      do: "<p>Flash <strong>WLED</strong> onto a board from its web installer (kno.wled.ge) and explore its effects and app. Notice what it does that yours doesn't.</p>",
      check: "WLED is running and controllable from the WLED app.",
      hint: "Check WLED's install page for supported chips. If the C6 isn't listed, use your XIAO ESP32-S3 for this step. You can always reflash it afterwards."
    }
  ],
  doneWhen: "You can power a high-current LED strip safely, drive it from a 3.3 V microcontroller, write your own effects, and control them over Wi-Fi. You'll reuse all of this in the arc reactor and wearables."
};

GUIDES["pico-servo"] = {
  need: [
    "Raspberry Pi Pico 2 (or Pico) with header pins",
    "2× SG90 or MG90S micro servos",
    "28BYJ-48 stepper motor with a ULN2003 driver board",
    "A separate 5 V supply for the motors (e.g. a breadboard power module or a 4×AA pack)"
  ],
  intro: "This step uses MicroPython, so you'll learn a second language and a second board. The same ideas apply to your ESP32s.",
  steps: [
    {
      t: "Install MicroPython and Thonny",
      do: "<p>Hold the Pico's <strong>BOOTSEL</strong> button while plugging it in. It appears as a USB drive. Drag the MicroPython UF2 file for your exact board onto it. Install <strong>Thonny</strong> and select the MicroPython (Raspberry Pi Pico) interpreter.</p>",
      check: "Typing <code>print('hello')</code> into Thonny's shell prints hello.",
      hint: "The Pico 2 needs a different UF2 file from the original Pico. Download it from the Raspberry Pi MicroPython documentation page."
    },
    {
      t: "Blink in Python",
      do: "<p>Blink the on-board LED using <code>machine.Pin</code>, then save it as <code>main.py</code> on the Pico so it runs without the computer.</p>",
      check: "The LED blinks even when powered from a phone charger.",
      hint: "On the Pico, the on-board LED is available as <code>Pin('LED', Pin.OUT)</code>."
    },
    {
      t: "Understand the servo signal",
      do: "<p>A hobby servo expects a pulse 50 times a second. The pulse length (roughly 0.5–2.5 ms) sets the angle. Work out what fraction of each 20 ms period a 1.5 ms pulse is. Then convert that to a value between 0 and 65535 for <code>duty_u16()</code>.</p>",
      check: "You have a number for the centre position and can explain how you got it.",
      hint: "50 times a second means each period lasts 1 ÷ 50 seconds. Then the pulse time ÷ the period time gives the fraction. Multiply that by 65535."
    },
    {
      t: "Move a servo",
      warn: "Power the servos from the separate 5 V supply, not the Pico's 3.3 V pin. Connect the supply's ground to the Pico's ground.",
      do: "<p>Connect the servo's signal wire (orange or yellow) to a GPIO pin. Create a PWM at 50 Hz and send it your centre value, then values for each end of its travel.</p>",
      check: "The servo moves to centre, then to each end.",
      hint: "If it buzzes or strains at the ends, you're asking for a pulse it can't reach. Narrow the range a little. Write a function <code>angle(deg)</code> that converts 0–180 into a duty value, so you never do that maths again."
    },
    {
      t: "Make it move smoothly",
      do: "<p>Make the servo sweep slowly from one end to the other, like a faceplate opening, rather than snapping across. Then control two servos so they move together.</p>",
      check: "A slow, smooth sweep with both servos in step.",
      hint: "Move in small steps with a short pause between each. Think of a 'speed' as how many degrees you move per step."
    },
    {
      t: "Drive the stepper motor",
      do: "<p>Connect the ULN2003 board's IN1–IN4 to four GPIO pins, and power it from 5 V. Look up the 8-step 'half-step' sequence for the 28BYJ-48 and step through it in a loop.</p>",
      check: "The motor turns. Reversing the sequence makes it turn the other way.",
      hint: "If it just vibrates, the sequence or pin order is wrong. Check IN1–IN4 against your list. One full turn takes about 4096 half-steps, because of the gearbox inside."
    },
    {
      t: "Add a button",
      do: "<p>Add a push button that toggles the servos between 'open' and 'closed'. Each press should toggle exactly once.</p>",
      check: "One press gives one toggle, every time.",
      hint: "Use <code>Pin.PULL_UP</code> so you don't need an external resistor. If one press triggers several toggles, look up 'debouncing'."
    }
  ],
  doneWhen: "You can drive servos and steppers from a separate motor supply, move them smoothly, and trigger them with a button. That's the core of the motorised helmet in Step 21."
};

GUIDES["esphome-sensors"] = {
  need: [
    "Your <strong>ESP32-C6 Super Mini</strong>",
    "SHT40 (or BME280) temperature/humidity breakout",
    "LD2410 (or LD2410C) mmWave presence sensor",
    "USB power supply, jumper wires, and Home Assistant with the ESPHome add-on (Step 6)"
  ],
  intro: "ESPHome lets you describe what's connected in a short YAML file. You don't need to write C++, and the device appears in Home Assistant automatically.",
  steps: [
    {
      t: "Create the device in ESPHome",
      do: "<p>Open ESPHome in Home Assistant → New Device. Give it a name like <code>office-sensor</code> and choose ESP32-C6. For the first install, plug the board into the computer running your browser and choose 'Plug into this computer'.</p>",
      check: "The device shows as <strong>Online</strong> in ESPHome, and Home Assistant offers to add it.",
      hint: "If your browser can't see the serial port, use Chrome or Edge (Web Serial doesn't work in Firefox or Safari). Hold BOOT while plugging in if it won't connect."
    },
    {
      t: "Read the YAML",
      do: "<p>Click Edit on the device. Find the sections for the board, Wi-Fi, the API (link to Home Assistant) and OTA (over-the-air updates). Write a one-line comment above each section explaining what it does.</p>",
      check: "You can explain every section in the file.",
      hint: "ESPHome's documentation has a page for every section name. Search esphome.io for any line you're not sure about."
    },
    {
      t: "Add the temperature sensor",
      do: "<p>Wire the SHT40 to two free GPIO pins for I²C. Add an <code>i2c:</code> section and an <code>sht4x</code> sensor (find the exact name on esphome.io). Install it over Wi-Fi.</p>",
      check: "Temperature and humidity appear in Home Assistant and update.",
      hint: "On the C6, avoid GPIO8, GPIO9 and GPIO15 for sensors. They're 'strapping' pins that affect how the chip boots. Check the device logs for an I²C scan, which shows whether the sensor was found."
    },
    {
      t: "Add mmWave presence",
      do: "<p>Power the LD2410 from 5 V. Connect its TX to a C6 RX pin and its RX to a C6 TX pin. Add a <code>uart:</code> section and the <code>ld2410</code> component, following the ESPHome docs page.</p>",
      check: "A 'presence' sensor in Home Assistant turns on when you sit near it and off after you leave.",
      hint: "TX always connects to RX, crossed over. The LD2410's default baud rate is unusually high. Check the docs for the exact value. Unlike a PIR motion sensor, mmWave detects you even when you sit still."
    },
    {
      t: "Tune it",
      do: "<p>Add an <code>offset</code> filter if the temperature reads high (the board's own heat warms the sensor). Set the LD2410's detection distance to suit the room.</p>",
      check: "Readings match a thermometer within about 0.5 °C, and presence covers the room without triggering from the next room.",
      hint: "Moving the temperature sensor a few centimetres away from the ESP32 on a short lead often fixes the reading better than an offset does."
    },
    {
      t: "Use it in an automation",
      do: "<p>Make a Home Assistant automation that uses your sensor, for example: <em>turn the light off 5 minutes after nobody's in the room</em>.</p>",
      check: "The automation works in real life for a few days.",
      hint: "Most triggers have a 'for' option (e.g. 'not detected for 5 minutes'). It's far more reliable than adding a delay to the actions."
    }
  ],
  doneWhen: "Your own sensor board is live in Home Assistant, updates itself over Wi-Fi, and runs a real automation. Make one for each room."
};

GUIDES["arc-reactor"] = {
  need: [
    "Your <strong>XIAO ESP32-S3 Sense</strong> (it has a built-in LiPo charger) or the C6 Super Mini",
    "24-LED NeoPixel / WS2812 ring",
    "Small 1S LiPo (500–1000 mAh) with protection",
    "Frosted acrylic disc or printed diffuser, 3D-printed housing (or a jar lid to start)",
    "Fusion (free personal licence) for designing the housing"
  ],
  intro: "Your first wearable armour piece. Step 4's battery budget and Step 7's LED skills come together here.",
  steps: [
    {
      t: "Plan the power",
      do: "<p>Using your Step 4 calculation, decide on the maximum brightness and a battery size that gives the run time you want (e.g. a whole convention day, or 2 hours).</p>",
      check: "You have a target brightness, current draw and run time written down.",
      hint: "A ring that looks bright in a dim room is often only 20–30% of full brightness. Measure the actual current with your USB meter in Step 3."
    },
    {
      t: "Wire the ring",
      do: "<p>Connect the ring's power and ground, and its data input to a GPIO pin through a 330 Ω resistor. For testing, power everything from USB.</p>",
      check: "The NeoPixel strandtest runs on the ring.",
      hint: "Running from a single LiPo (3.7–4.2 V), the ring usually accepts 3.3 V data without a level shifter, unlike the 5 V strip in Step 7. Can you work out why from the 'high' threshold?"
    },
    {
      t: "Design the power-up animation",
      do: "<p>Write an animation: LEDs light one by one around the ring, then the whole ring brightens into a steady glow with a gentle pulse. Choose a colour that looks like your reference.</p>",
      check: "Your power-up sequence runs once at start-up, then settles into the idle pulse.",
      hint: "Use two stages in code: a 'startup' stage and an 'idle' stage. A variable that tracks which stage you're in (a simple state machine) keeps it tidy. Pale cyan-white usually comes from mixing a lot of blue and green with a little red."
    },
    {
      t: "Run it from the battery",
      warn: "Check polarity three times before connecting a LiPo. Reversing it can destroy the board instantly.",
      do: "<p>Connect the LiPo to the XIAO's battery pads on the underside. Power the ring from the battery as well, so it isn't limited by the board's regulator. Add a switch on the battery's + wire.</p>",
      check: "The reactor runs without USB, and it charges when you plug USB in.",
      hint: "Look up the XIAO ESP32-S3's battery pad positions on the Seeed wiki. Measure the real current draw and recheck your run time against Step 1."
    },
    {
      t: "Design the housing in Fusion",
      do: "<p>Measure the ring and board with calipers or a ruler, and model a round housing with a slot for the diffuser, a pocket for the battery and a hole for the USB port and switch.</p>",
      check: "The printed housing (or a cardboard mock-up) fits the parts first or second time.",
      hint: "Add 0.2–0.4 mm of clearance to every dimension you'll fit something into, because prints come out slightly tight. Paul McWhorter's Fusion 360 lessons are a good walkthrough if you're new to CAD."
    },
    {
      t: "Diffuse the light",
      do: "<p>Try different diffusers: frosted acrylic, a sheet of paper, white PLA printed thin, or sanded clear plastic. Vary the gap between the LEDs and the diffuser.</p>",
      check: "You can't see individual LED dots, just a smooth glowing ring.",
      hint: "The bigger the gap between the LEDs and the diffuser, the smoother the glow, but the dimmer it looks. Find the balance."
    },
    {
      t: "Make it wearable",
      do: "<p>Mount the reactor on a chest strap or into a shirt. Add strain relief so wires don't break where they flex, and make sure you can reach the switch and charge it without taking it apart.</p>",
      check: "You can wear it for an hour while moving around, and nothing comes loose.",
      hint: "Hot glue or a cable tie where each wire leaves a solder joint stops the joint fatiguing and snapping. Velcro makes mounting easy to adjust."
    }
  ],
  doneWhen: "A battery-powered, glowing arc reactor you can wear, with a power-up animation, that recharges over USB. Your first armour piece is done."
};

GUIDES["ble-remote"] = {
  need: [
    "Your <strong>ESP32-C6 Super Mini</strong> (it supports Bluetooth LE 5)",
    "Two push buttons, an LED with resistor",
    "The free <strong>nRF Connect</strong> app on your phone",
    "Optional: small LiPo for the low-power test"
  ],
  intro: "Bluetooth Low Energy (BLE) is how wearables and glasses talk to phones. Learn it here on a breadboard first.",
  steps: [
    {
      t: "Learn the BLE vocabulary",
      do: "<p>Look up these terms and write a one-line definition of each: <strong>peripheral</strong>, <strong>central</strong>, <strong>service</strong>, <strong>characteristic</strong>, <strong>UUID</strong>, <strong>read</strong>, <strong>write</strong>, <strong>notify</strong>.</p>",
      check: "You can explain how a phone would read a heart rate from a fitness band, using those words.",
      hint: "Adafruit's 'Introduction to Bluetooth Low Energy' guide (linked on this project) explains them in plain English. A service is like a folder; characteristics are the values inside it."
    },
    {
      t: "Advertise",
      do: "<p>Open the Arduino BLE examples for ESP32 and get a basic <strong>server</strong> example running on the C6, with your own device name.</p>",
      check: "Your device's name appears in nRF Connect's scanner.",
      hint: "Look under File → Examples → BLE. If it compiles but nothing appears, check that you selected ESP32C6 Dev Module and that the phone's Bluetooth and location permissions are on."
    },
    {
      t: "Control an LED from your phone (write)",
      do: "<p>Create your own service and a characteristic that the phone can <strong>write</strong>. When the phone writes 1, turn the LED on; when it writes 0, turn it off.</p>",
      check: "Writing values in nRF Connect toggles your LED.",
      hint: "You'll need a callback that runs when the characteristic is written. Generate your own random UUIDs online rather than copying the example's."
    },
    {
      t: "Send button presses to your phone (notify)",
      do: "<p>Add a second characteristic that <strong>notifies</strong> the phone with a number each time a button is pressed (e.g. 1 for button A, 2 for button B).</p>",
      check: "With notifications enabled in nRF Connect, each press shows up on the phone immediately.",
      hint: "Notify only reaches the phone after the phone subscribes. In nRF Connect, tap the triple-arrow icon on the characteristic."
    },
    {
      t: "Handle disconnects",
      do: "<p>Disconnect from the phone, then reconnect. Make sure the device starts advertising again automatically and keeps working.</p>",
      check: "You can disconnect and reconnect five times in a row without resetting the board.",
      hint: "Many examples stop advertising after the first connection. Look for a 'disconnect' callback and restart advertising inside it."
    },
    {
      t: "Make it last on a battery",
      do: "<p>Measure the current draw while advertising. Then make the board go into <strong>deep sleep</strong> after 30 seconds of no use, and wake when a button is pressed.</p>",
      check: "The current in sleep is a tiny fraction of the awake current, and a button press wakes it.",
      hint: "On the C6, only some pins (the low-power GPIOs) can wake it from deep sleep. Check the datasheet or Espressif's sleep-mode docs for which ones. After waking, the code starts again from <code>setup()</code>."
    }
  ],
  doneWhen: "A battery-friendly BLE gadget that your phone can control and that reports button presses. The same pattern powers the notification glasses and fitness band later."
};

GUIDES["zigbee"] = {
  need: [
    "Zigbee USB coordinator (e.g. SONOFF ZBDongle-E / -P or SMLIGHT SLZB) and a USB extension cable",
    "A few certified Zigbee devices: a door sensor, a button and a smart plug",
    "Your <strong>ESP32-C6 Super Mini</strong> for the final challenge (it has a Zigbee radio built in)"
  ],
  steps: [
    {
      t: "Plug in the coordinator",
      do: "<p>Connect the coordinator to your Home Assistant machine using a <strong>USB extension cable</strong>, so it sits about 50 cm away from the computer. Add the <strong>ZHA</strong> integration (simpler) or install Zigbee2MQTT (more control).</p>",
      check: "Home Assistant shows the Zigbee network as running.",
      hint: "USB 3 ports and SSDs give off radio noise at 2.4 GHz, which can ruin Zigbee range. The extension cable is not optional."
    },
    {
      t: "Pair your first device",
      do: "<p>Put the coordinator into pairing mode ('Add device'), then put the sensor into pairing mode, usually by holding its button for about 5 seconds.</p>",
      check: "The device appears in Home Assistant with a sensible name you gave it.",
      hint: "Pair battery devices close to the coordinator first. You can move them after they've joined."
    },
    {
      t: "Build the mesh",
      do: "<p>Pair the smart plugs next, placed between the coordinator and far-away rooms. Then open the network map.</p>",
      check: "The map shows the far sensors connecting <em>through</em> your plugs.",
      hint: "Mains-powered Zigbee devices act as <strong>routers</strong> that pass messages on. Battery devices don't route, to save power. This is why Zigbee gets more reliable as you add plugs."
    },
    {
      t: "Automate with a button",
      do: "<p>Make the Zigbee button do something useful: a single press toggles a lamp, a double press turns everything off.</p>",
      check: "Both press types do different things, reliably.",
      hint: "Look for the button's 'device triggers' in the automation editor. Many buttons report single, double and long presses as separate events."
    },
    {
      t: "Challenge: make your own Zigbee device",
      do: "<p>Your ESP32-C6 has a Zigbee radio. In the Arduino IDE, open the Zigbee examples (look for the On/Off Light example). Set Tools → Zigbee mode to <strong>End device</strong> and choose a Zigbee partition scheme. Flash it and pair it to your network.</p>",
      check: "Your C6 shows up in Home Assistant as a light, and turning it on lights its LED.",
      hint: "If pairing fails, erase the flash (Tools → Erase All Flash Before Sketch Upload → Enabled) and try again, with the C6 close to the coordinator. Read the example's comments carefully, because the required Tools menu settings are listed at the top."
    }
  ],
  doneWhen: "You have a reliable Zigbee mesh in Home Assistant with certified devices, a working button automation, and a Zigbee device you built yourself. Stage 2 is complete!"
};

/* =====================================================================
   STAGE 3: PCB DESIGN IN KICAD
   ===================================================================== */

GUIDES["kicad-led-badge"] = {
  need: [
    "KiCad (free, latest version) installed",
    "The parts from your Step 3 blinker, but use a <strong>TLC555</strong> (CMOS version) instead of the NE555",
    "CR2032 coin-cell holder (through-hole) and a CR2032 battery",
    "An account at a PCB fab: JLCPCB, PCBWay or Aisler"
  ],
  intro: "Why the TLC555? A coin cell gives 3 V, and the original NE555 needs at least 4.5 V. Checking minimum supply voltages in datasheets is a real design habit, so start it here.",
  steps: [
    {
      t: "Do the KiCad tutorial",
      do: "<p>Work through KiCad's official <strong>Getting Started</strong> guide (linked on this project). It walks you from schematic to Gerbers with a small example. Do it all the way through once, before your own design.</p>",
      check: "You've produced a set of Gerber files for the tutorial board.",
      hint: "Learn these hotkeys early: <strong>A</strong> add symbol, <strong>W</strong> wire, <strong>R</strong> rotate, <strong>M</strong> move, <strong>X</strong> route a track, <strong>E</strong> edit properties."
    },
    {
      t: "Draw the schematic",
      do: "<p>Create a new project and draw your blinker: TLC555, timing resistors and capacitor, LED and resistor, coin cell. Use power symbols (+3V and GND) rather than drawing long wires. Then run the <strong>Electrical Rules Check (ERC)</strong>.</p>",
      check: "ERC shows no errors, and the schematic is tidy enough for someone else to follow.",
      hint: "An ERC error about 'power input not driven' usually means KiCad doesn't know the battery supplies power. Look up the <strong>PWR_FLAG</strong> symbol. Recalculate R2 for your blink rate using the formula from Step 3."
    },
    {
      t: "Choose footprints",
      do: "<p>Open the footprint assignment tool and give every symbol a <strong>through-hole</strong> footprint that matches the parts you'll actually buy, e.g. DIP-8 for the chip and 'Axial, P10.16mm' for resistors.</p>",
      check: "Every symbol has a footprint, and you've checked the less obvious ones (battery holder, capacitor, LED) against the real part's datasheet dimensions.",
      hint: "The footprint viewer shows a preview, and you can measure your real parts with calipers or a ruler. The battery holder is the most likely to be wrong, so search for its exact part number."
    },
    {
      t: "Lay out the board with a fun shape",
      do: "<p>Update the PCB from the schematic. Draw the board outline on the <strong>Edge.Cuts</strong> layer. Make it a shape you like: a shield, a reactor, a helmet (or import a simple SVG outline). Place the parts, then route all the tracks.</p>",
      check: "No 'ratsnest' lines (thin unrouted connections) remain.",
      hint: "Place first, route second. Keep the LED somewhere visible, and the battery on the back. Use wider tracks (0.4–0.5 mm) for power. KiCad's 3D viewer (Alt+3) shows how it will look."
    },
    {
      t: "Check the design rules",
      do: "<p>Look up your fab's minimum track width, spacing and drill size, and set them in Board Setup. Then run the <strong>Design Rules Check (DRC)</strong>.</p>",
      check: "DRC passes with no errors.",
      hint: "Search for '[your fab name] KiCad design rules'. Some fabs publish a file you can import. Add your name and the date on the silkscreen layer so you can tell revisions apart."
    },
    {
      t: "Print it at 1:1 before ordering",
      do: "<p>Print the board layout at 100% scale on paper. Push the real parts' legs through the paper to check every footprint.</p>",
      check: "Every part fits its footprint on the paper.",
      hint: "This 5-minute test catches the most common first-board mistake: a footprint that doesn't match the real part."
    },
    {
      t: "Order your boards",
      do: "<p>Plot the Gerber and drill files (File → Fabrication Outputs). Zip them and upload them to your fab. Check the fab's preview carefully, then order 5 boards.</p>",
      check: "The fab's online viewer shows your board exactly as you designed it, and the order is placed.",
      hint: "Make sure Edge.Cuts is included in the plot, or the fab won't know your board's shape. Pick a colour you like, because it's your first board."
    },
    {
      t: "Assemble and test",
      do: "<p>When the boards arrive, solder one using your Step 2 skills, low parts first, and test it.</p>",
      check: "Your own badge blinks. You designed a working PCB!",
      hint: "If it doesn't work, compare the board against your schematic one connection at a time with the continuity mode on your meter. Note any fix needed in a 'Rev B changes' list, even if you never make Rev B."
    }
  ],
  doneWhen: "You've taken a circuit from schematic to a manufactured PCB that works. Wear the badge with pride."
};

GUIDES["smd-breakout"] = {
  need: [
    "An SHT40 temperature/humidity sensor and 0805-size resistors and capacitors",
    "A 3.3 V LDO in SOT-23-5 (e.g. ME6211 or AP2112K) and two JST-SH 4-pin (Qwiic / STEMMA QT) connectors",
    "Solder paste, a stencil (order one with the boards), a mini hotplate (or a hot-air station)",
    "Flux, fine tweezers, a magnifier or your phone camera"
  ],
  intro: "Surface-mount (SMD) parts are what almost all modern boards use. Your target: a small sensor board with plug-in Qwiic connectors that works with your XIAO or C6.",
  steps: [
    {
      t: "Study a professional board",
      do: "<p>Download the open-source KiCad or EAGLE files for an Adafruit or SparkFun SHT40 breakout. Study how they placed the decoupling capacitor, pull-up resistors and connectors.</p>",
      check: "You can explain why every part on their board is there.",
      hint: "Both companies publish design files on GitHub. Look for which parts sit closest to the sensor chip and ask why."
    },
    {
      t: "Read the sensor datasheet's layout advice",
      do: "<p>Read the SHT40 datasheet sections on the recommended circuit and PCB layout. Note what it says about decoupling and heat.</p>",
      check: "You have a short list of rules from the datasheet to apply to your board.",
      hint: "Temperature sensors are easily warmed by nearby parts. Look up why many sensor breakouts have slots cut in the PCB around the sensor."
    },
    {
      t: "Draw the schematic",
      do: "<p>Include: two Qwiic connectors (in and out, so boards can chain), the LDO, the sensor, I²C pull-up resistors, decoupling capacitors, and a power LED.</p>",
      check: "ERC is clean, and every part value comes from a datasheet or your own calculation.",
      hint: "Look up the Qwiic connector pin order (GND, 3.3 V, SDA, SCL). A standard decoupling value is 100 nF, placed as close to each chip's power pin as possible."
    },
    {
      t: "Lay out with a ground plane",
      do: "<p>Use 0805 footprints. Fill the back copper layer with a <strong>ground zone</strong>. Put decoupling caps right next to their pins, and keep the sensor away from the LDO.</p>",
      check: "DRC passes, and the board is under about 25 × 25 mm.",
      hint: "To add a ground plane, draw a zone on B.Cu, assign it to GND, and press B to fill it. Use vias to connect ground pads on the top layer to the plane."
    },
    {
      t: "Order boards and a stencil",
      do: "<p>Order 5 boards and a stainless-steel stencil for the top layer.</p>",
      check: "Your order includes the stencil and its preview shows openings over every pad.",
      hint: "If you'd rather skip the hand soldering, most fabs also offer assembly. But try doing one board yourself. It's a very useful skill."
    },
    {
      t: "Apply paste and reflow",
      warn: "Hotplates reach over 200 °C. Ventilate the room and let the board cool on the plate before touching it.",
      do: "<p>Tape the board down, line up the stencil, and spread solder paste across it with a card in one smooth pass. Place every part with tweezers. Heat on the hotplate and watch the paste turn shiny as it melts.</p>",
      check: "All parts sit straight on their pads after reflow, with shiny joints.",
      hint: "Too much paste causes bridges; too little leaves gaps. Watch the parts self-align as the solder melts, which is the satisfying part. Fix bridges afterwards with flux and a clean iron tip."
    },
    {
      t: "Test it with your board",
      do: "<p>Check for shorts between 3.3 V and GND first. Then plug it into your XIAO or C6 with a Qwiic cable and run the I²C scanner from Step 5, then the sensor example.</p>",
      check: "The sensor is found and gives sensible readings.",
      hint: "If it's not found, use your meter to check 3.3 V at the sensor's power pin, then check the I²C lines are connected to the right connector pins."
    }
  ],
  doneWhen: "You've designed and reflowed your own surface-mount board, and it works. You can now design compact boards for wearables."
};

GUIDES["led-cuffs"] = {
  need: [
    "Your XIAO ESP32-S3 Sense (it has a digital microphone built in) or the C6 with an INMP441 I²S microphone",
    "Short WS2812B strip or a flexible LED ring",
    "500 mAh LiPo with protection",
    "Printed or fabric wristband, Velcro"
  ],
  steps: [
    {
      t: "Read the microphone",
      do: "<p>Use the XIAO Sense's built-in microphone (see Seeed's wiki for the example) or wire an INMP441. Print the raw sound values to the Serial Plotter while you clap or play music.</p>",
      check: "The plotter shows big spikes when you clap and a wobbly waveform with music.",
      hint: "These microphones send digital audio over a protocol called I²S. The Seeed wiki page for the XIAO ESP32-S3 Sense has a working microphone example to start from."
    },
    {
      t: "Turn sound into loudness",
      do: "<p>Convert the waveform into a single 'loudness' number about 30 times a second, and print it.</p>",
      check: "The loudness number rises with volume and falls in silence.",
      hint: "Sound waves swing above and below zero, so averaging them gives about zero. Average how far each sample is from zero instead."
    },
    {
      t: "Make the LEDs react",
      do: "<p>Map the loudness onto the strip: a level meter, a brightness pulse or a colour change. Smooth it so it looks good, not jittery.</p>",
      check: "The cuff pulses clearly in time with music.",
      hint: "For smoothing, try: <span class='formula'>smooth = smooth × 0.8 + new × 0.2</span>. Rising fast and falling slowly looks the most natural."
    },
    {
      t: "Stretch: react to bass vs treble",
      do: "<p>Use an FFT library (e.g. arduinoFFT) to split the sound into frequency bands. Make the bass control one colour and the treble another.</p>",
      check: "A bass-heavy song looks different from a voice or a whistle.",
      hint: "An FFT turns a slice of audio into 'how much of each frequency'. You only need to group the output into a few bands."
    },
    {
      t: "Package it for your wrist",
      do: "<p>Design a slim case in Fusion for the board and battery. Fix the LEDs into the band with a diffuser. Add strain relief and a power switch.</p>",
      check: "You can wear it for an evening and it survives arm movement.",
      hint: "Flexible silicone wire bends far more times than standard PVC wire before breaking. Wrists flex constantly, so leave a loop of slack at each joint."
    }
  ],
  doneWhen: "A sound-reactive, battery-powered cuff you can wear. Your first real wearable."
};

GUIDES["repulsor"] = {
  need: [
    "XIAO ESP32-S3 or ESP32-C6, MPU6050 (or similar) IMU breakout, and/or a flex sensor",
    "NeoPixel Jewel (7 LEDs) or a high-power LED with a MOSFET (Step 3 skills)",
    "DFPlayer Mini, a microSD card, a small 4–8 Ω speaker",
    "LiPo battery from earlier steps, a glove"
  ],
  intro: "The palm glows, charges up when you raise your hand, and 'fires' with a sound. This is a great project for learning state machines.",
  steps: [
    {
      t: "Pick a trigger and test it",
      do: "<p>Decide how you'll fire: bending your fingers back (flex sensor), or raising your palm forwards (IMU). Read the sensor and print its values while you make the gesture.</p>",
      check: "The values clearly differ between 'relaxed hand' and your trigger gesture.",
      hint: "A flex sensor is a variable resistor, so use a voltage divider like the LDR in Step 5. For an IMU, the accelerometer axis pointing along your palm changes a lot when you raise your hand."
    },
    {
      t: "Get the sound working",
      do: "<p>Put sound files on the microSD card, wire the DFPlayer to your board's serial pins and the speaker, and play a file using the DFRobotDFPlayerMini library.</p>",
      check: "A sound plays when your code asks for it.",
      hint: "The DFPlayer is picky about file names and folders. Check its wiki (linked on this project). Put a 1 kΩ resistor in series with the line from your board to its RX pin to reduce noise."
    },
    {
      t: "Design the states",
      do: "<p>On paper, draw a <strong>state diagram</strong>: IDLE → CHARGING → READY → FIRING → COOLDOWN → IDLE. Write next to each arrow what causes the change.</p>",
      check: "Your diagram covers what happens if you lower your hand halfway through charging.",
      hint: "Each state has its own light and sound behaviour. The arrows are triggered by the sensor or by time running out."
    },
    {
      t: "Code the state machine",
      do: "<p>Implement your diagram using a variable that holds the current state, and a <code>switch</code> statement. Use <code>millis()</code> for timing, never <code>delay()</code>, so the lights, sensor and sound all keep running together.</p>",
      check: "Charge, fire and cooldown all work and feel responsive.",
      hint: "Store the time you entered each state. Then 'has 1.5 seconds passed?' becomes <span class='formula'>millis() − stateStart &gt; 1500</span>."
    },
    {
      t: "Make it dramatic",
      do: "<p>Tune the effect: a building glow while charging, a bright white flash and blast sound on firing, then a slow fade.</p>",
      check: "Other people say 'whoa' when they see it.",
      hint: "Timing matters more than brightness. Try a short dim moment just before the flash, which makes the flash feel brighter."
    },
    {
      t: "Stretch: design its PCB",
      do: "<p>Use your Stage 3 skills to design a small board that holds the microcontroller, DFPlayer, IMU connections and battery connector, shaped to fit the back of your hand.</p>",
      check: "A neat board replaces the breadboard wiring.",
      hint: "Use connectors (JST-PH for the battery, JST-SH or pin headers for sensors) so parts can be swapped without soldering."
    },
    {
      t: "Fit it into the glove",
      do: "<p>Mount the LED in the palm with a diffuser, the electronics on the back of the hand, and the battery at the wrist. Run cables along the fingers if you use flex sensors.</p>",
      check: "You can wear it, move your hand freely, and fire 20 times without anything coming loose.",
      hint: "Sew or glue small fabric channels for the wires so they can slide a little as your hand bends."
    }
  ],
  doneWhen: "A working repulsor glove with light, sound and gesture trigger, built around a clean state machine you can reuse for the helmet."
};

GUIDES["esp32-devboard"] = {
  need: [
    "KiCad and the Espressif ESP32-S3 hardware design guidelines (linked on this project)",
    "ESP32-S3-WROOM-1 module, USB-C connector (16-pin), 3.3 V LDO rated 500 mA+, MCP73831 charger",
    "Buttons (BOOT, RESET), LEDs, 0402/0603 passives",
    "A JLCPCB (or similar) account for assembled boards (PCBA)",
    "Ideally, a bench power supply with a current limit"
  ],
  intro: "This is the 'graduation project' for Stage 3: your own ESP32 board with USB-C and battery charging, which can be the brain of any later project.",
  steps: [
    {
      t: "Study reference designs",
      do: "<p>Read the relevant sections of Espressif's hardware design guidelines. Then look at the open-source schematics for an Espressif DevKit and a Seeed XIAO. Note what they all include.</p>",
      check: "You have a list of every block your board needs: power in, charging, regulator, ESP32 module, USB data, BOOT/RESET, LEDs, connectors.",
      hint: "Look especially at the EN (reset) pin circuit, how BOOT (GPIO0) is pulled up, and which GPIOs carry native USB D+ and D− on the S3."
    },
    {
      t: "Design the USB-C input",
      do: "<p>Draw the USB-C connector so it works with any USB-C charger, including C-to-C cables.</p>",
      check: "You can explain the purpose of each resistor on the CC pins.",
      hint: "A USB-C charger won't supply power until it sees the right resistors on the CC1 and CC2 pins. Search 'USB-C 5.1k CC resistors'."
    },
    {
      t: "Design the power path",
      do: "<p>Add the MCP73831 charger, the battery connector, and an LDO that can supply the ESP32's peak current. Work out how the board is powered from USB and from the battery, and what happens when both are connected.</p>",
      check: "Your schematic shows the board running from USB, from the battery, and charging the battery while running.",
      hint: "Wi-Fi transmissions cause short current peaks of several hundred mA, so check the LDO's maximum output current. Look up a simple 'load sharing' or power-path circuit using a P-channel MOSFET and diode."
    },
    {
      t: "Complete the schematic and pick parts",
      do: "<p>Add the module, buttons, a status LED, a battery-voltage divider to an ADC pin, and pin headers or castellated edges. Choose real part numbers available from your fab's assembly parts library.</p>",
      check: "ERC is clean, and every part has a real part number that's in stock.",
      hint: "JLCPCB splits parts into 'basic' (cheap) and 'extended' (extra fee per part type). Choosing basic parts where you can saves money."
    },
    {
      t: "Lay it out",
      do: "<p>Place the module with its antenna overhanging the board edge or over a copper-free area. Keep the USB data lines short and run them side by side. Decoupling caps go close to their pins. Use a solid ground plane.</p>",
      check: "DRC passes, the antenna area is free of copper on all layers, and the 3D view looks like a real product.",
      hint: "The module's datasheet shows the antenna keep-out area. USB D+ and D− should be routed as a pair of equal length."
    },
    {
      t: "Order assembled boards",
      do: "<p>Export Gerbers plus the BOM and placement (CPL) files, and order 5 assembled boards.</p>",
      check: "The fab's placement preview shows every part in the right place, the right way round.",
      hint: "Rotations in the placement preview are a common source of errors. Check every chip and diode's pin 1 marker against your design."
    },
    {
      t: "Bring the board to life",
      warn: "Power a new board through a current-limited supply first. If it draws far more current than expected, turn it off immediately.",
      do: "<p>Bring up one board in stages: (1) check for shorts; (2) power it with a current limit and check the 3.3 V rail; (3) plug in USB and see if it appears as a port; (4) upload Blink; (5) test charging and Wi-Fi.</p>",
      check: "Your own board runs Blink and connects to Wi-Fi.",
      hint: "Keep a bring-up log: what you tested, what you measured, what you fixed. If USB isn't detected, hold BOOT while plugging in, then check D+ and D− aren't swapped."
    }
  ],
  doneWhen: "You've designed, ordered and brought up your own ESP32 board. Stage 3 is complete. From now on, any project can have a custom brain."
};

GUIDES["energy-monitor"] = {
  need: [
    "An ESPHome-compatible energy monitor kit with CT clamps (e.g. one based on the ATM90E32 chip), or an ESP32 with an SCT-013 clamp and the parts for a DIY interface",
    "A 9 V AC plug-in transformer if your kit uses one for voltage sensing",
    "Home Assistant with ESPHome"
  ],
  intro: "A clamp sensor measures current without touching any bare wires. It just clips around an insulated cable.",
  steps: [
    {
      t: "Understand how a CT clamp works",
      do: "<p>Read about current transformers (CTs). Answer: why must the clamp go around only <em>one</em> conductor, not the whole cable?</p>",
      check: "You can explain what the clamp would read around both live and neutral together, and why.",
      hint: "In a cable, current flows out on one wire and back on the other. What happens to their magnetic fields when they're measured together?"
    },
    {
      t: "Plan safely where the clamp goes",
      warn: "Never remove covers from your consumer unit (fuse box) or meter. If the only place to clamp is inside, ask an electrician.",
      do: "<p>Find the 'meter tails', the thick insulated cables between your electricity meter and the consumer unit. Identify the live tail (usually brown or red) without opening anything.</p>",
      check: "You've found a place to clip the clamp around a single insulated tail, with no covers removed.",
      hint: "If the tails aren't accessible, a UK smart meter may let you read usage with a consumer access device (e.g. a Glow display) instead, with no wiring at all."
    },
    {
      t: "Set up the monitor in ESPHome",
      do: "<p>Flash the kit's board with ESPHome using its documentation. Plug in the CT clamp and the AC voltage transformer if it has one.</p>",
      check: "Current (A) and power (W) appear in Home Assistant.",
      hint: "A clamp alone can only estimate power, because it doesn't know the voltage or power factor. A voltage reference makes real-power readings accurate."
    },
    {
      t: "Calibrate it",
      do: "<p>Switch on a known load, e.g. a 2 kW kettle, and compare your monitor's reading with the kettle's rating and your smart meter display. Adjust the calibration values.</p>",
      check: "Your readings agree with the meter within about 5%.",
      hint: "Use a purely resistive load (kettle, heater) for calibration. Their power factor is close to 1, which makes the maths simpler."
    },
    {
      t: "Set up the Energy dashboard",
      do: "<p>Add an energy (kWh) sensor to Home Assistant's Energy dashboard and enter your electricity tariff.</p>",
      check: "After a day, the dashboard shows your hourly usage and its cost in £.",
      hint: "The Energy dashboard needs a total energy (kWh) sensor, not power (W). ESPHome's 'total_daily_energy' or 'integration' sensors convert one into the other."
    },
    {
      t: "Automate with it",
      do: "<p>Use the data: get a phone notification when the washing machine finishes, or find your 'always-on' baseline usage and hunt down what's causing it.</p>",
      check: "One useful automation or one real saving found.",
      hint: "'Washing machine finished' = power drops below a few watts <em>for</em> a couple of minutes after being high."
    }
  ],
  doneWhen: "Your home's energy use is live in Home Assistant, calibrated, and driving at least one useful automation."
};
