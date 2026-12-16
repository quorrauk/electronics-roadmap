// Walkthroughs and online notes for the side quests (see window.SIDE in data/projects.js).
(function () {
  const L = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
  const TK = L("https://www.tinkercad.com/circuits", "Tinkercad Circuits");
  const WK = L("https://wokwi.com/", "Wokwi");
  const FS = L("https://www.falstad.com/circuit/", "Falstad");

  /* ---------------- Step 1 spin-offs ---------------- */

  GUIDES["logic-switches"] = {
    intro: "Computers are built from logic gates. Here you make them from nothing but switches, using the series and parallel ideas from Step 1.",
    steps: [
      { t: "AND gate: both buttons", do: "<p>Make an LED light only when button A <strong>and</strong> button B are both pressed.</p>", check: "The LED lights only with both buttons pressed.", hint: "Think about Step 1's series circuits. If either break in the loop is open, can current flow?" },
      { t: "OR gate: either button", do: "<p>Now make the LED light when A <strong>or</strong> B (or both) is pressed.</p>", check: "Either button lights the LED.", hint: "Give the current two different routes." },
      { t: "NOT gate: press to turn off", do: "<p>Make the LED stay on <em>until</em> you press a button, without using any switch that is 'normally closed'.</p>", check: "The LED is on, and pressing the button turns it off. Nothing gets warm.", hint: "A pressed button can give the current an easier path that skips the LED. Make sure the resistor is still in the loop when the button is pressed, or you'd short the supply." },
      { t: "Write truth tables", do: "<p>For each gate, draw a table of every combination of inputs (0 = not pressed, 1 = pressed) and the output.</p>", check: "Three truth tables that match how your circuits behave.", hint: "Two inputs have four possible combinations: 00, 01, 10, 11." },
      { t: "The staircase light (XOR)", do: "<p>Use two <strong>slide switches</strong> (SPDT, three pins each) so that either switch can turn the LED on <em>or</em> off, whatever position the other is in. That's how a light at the top and bottom of the stairs works.</p>", check: "Flipping either switch always changes the LED.", hint: "Each slide switch connects its middle pin to one of its two outer pins. Connect the two switches' outer pins to each other with two wires, and put the supply and LED on the middle pins." }
    ],
    doneWhen: "You've built AND, OR, NOT and XOR from switches and can explain each with a truth table. These are the same building blocks inside every microcontroller."
  };

  GUIDES["rgb-mixer"] = {
    steps: [
      { t: "Meet the RGB LED", do: "<p>An RGB LED is three LEDs in one package. Look at its pinout: which leg is common, and is yours common cathode or common anode?</p>", check: "You can say which leg is red, green, blue and common.", hint: "The longest leg is the common one. In Tinkercad, hover over each leg to see its name." },
      { t: "Light each colour", do: "<p>Light red, then green, then blue, each with its own 220 Ω resistor.</p>", check: "Each colour lights on its own.", hint: "Each colour is a separate LED with its own forward voltage, so each needs its own resistor, just like the parallel LEDs in Step 1." },
      { t: "Add a brightness knob to each", do: "<p>Put a 10 kΩ potentiometer in series with each colour's resistor, using it as a variable resistor (middle pin and one end).</p>", check: "Each knob fades its colour from bright to dim.", hint: "Why keep the 220 Ω resistor as well? Think about what happens when the knob is turned to 0 Ω." },
      { t: "Mix colours", do: "<p>Try to make yellow, purple, cyan, orange and white. Write down roughly where each knob was for each colour.</p>", check: "You can make at least four colours on purpose.", hint: "Light mixes differently from paint. Red and green light make yellow. All three together make (roughly) white." },
      { t: "Predict with Ohm's law", do: "<p>Calculate the current through the red LED with the knob at 0 Ω and at its halfway point (5 kΩ). Then measure both.</p>", check: "Your predictions are close to the measurements.", hint: "Total resistance = fixed resistor + knob. Voltage across them = supply − LED voltage." }
    ],
    doneWhen: "You can mix any colour on purpose and explain why the knob changes the brightness. That's the idea behind the colour control of every RGB light you'll program later."
  };

  GUIDES["morse-key"] = {
    steps: [
      { t: "Build the signal lamp", do: "<p>Wire a push button so it lights a bright LED (with its resistor) while pressed.</p>", check: "Press = light, release = dark.", hint: "This is the same single-LED loop from Step 1, with a button as a gap you can close." },
      { t: "Add the buzzer", do: "<p>Add an <strong>active buzzer</strong> so it sounds at the same time as the light.</p>", check: "The light and the sound come on together.", hint: "Should the buzzer go in series or parallel with the LED and its resistor? Try one, and think about what each part needs. Note: in Tinkercad, a piezo on a steady DC supply may stay silent, so the LED alone is fine online. A real active buzzer has its own oscillator inside." },
      { t: "Learn some Morse", do: "<p>Look up the Morse alphabet. Learn the letters of your name and SOS (· · · — — — · · ·).</p>", check: "You can send your name without looking it up.", hint: "A dash is three times as long as a dot. The gap between letters is three dots long." },
      { t: "Send a message", do: "<p>Send a short word to a friend or family member across the room, and have them decode it.</p>", check: "They decode your word correctly.", hint: "Start slowly. Rhythm matters more than speed." },
      { t: "Stretch: two stations", do: "<p>Build a second button so two people can signal each other, each with their own lamp colour.</p>", check: "Two-way signalling works.", hint: "Each person's button should light the <em>other</em> person's lamp. Long wires are fine at these low currents." }
    ],
    doneWhen: "You've built a working signal lamp and sent a real message with it. Later, in Stage 2, you could make a microcontroller decode Morse for you."
  };

  GUIDES["steady-hand"] = {
    steps: [
      { t: "Prototype the circuit", do: "<p>Build an LED and buzzer circuit that turns on when two wires touch. Online, use a push button to stand in for the touch.</p>", check: "Touching (or pressing) sets off the light and buzzer.", hint: "The bent wire is one side of a switch, and the handheld loop is the other side." },
      { t: "Bend the course", do: "<p>Bend thick bare wire (or a straightened coat hanger) into a wiggly course and fix both ends into a base. Make a small loop on a handle from more wire, threaded around the course before fixing the second end.</p>", check: "The loop can travel the whole course, but it's tricky.", hint: "Sand off any coating where the wire needs to make contact. Coat-hanger wire is often painted." },
      { t: "Wire it up", do: "<p>Connect the course to one side of your circuit and the loop's handle wire to the other.</p>", check: "Every touch triggers the buzzer.", hint: "Use a long, flexible wire from the handle so it doesn't pull the loop around." },
      { t: "Add start and finish", do: "<p>Wrap insulating tape around both ends of the course as 'safe zones'. Add a green LED that lights when the loop touches a bare metal 'finish' pad.</p>", check: "Red and buzzer for a mistake, green for a finish.", hint: "The finish pad is just a second switch, connected to a different LED." },
      { t: "Play and tune", do: "<p>Play it with someone else. Make it easier or harder by changing the loop size.</p>", check: "Someone else can play it without instructions.", hint: "Later (Stage 2) you could add a microcontroller to time each run and count mistakes." }
    ],
    doneWhen: "A finished, playable buzz-wire game that other people enjoy."
  };

  GUIDES["touch-sensor"] = {
    intro: "This introduces the transistor a little before Step 3. A transistor lets a tiny current control a much larger one.",
    steps: [
      { t: "Meet the NPN transistor", do: "<p>Find the BC547 pinout (collector, base, emitter). Write one sentence on what each pin does.</p>", check: "You can say which pin controls the transistor and which pins the main current flows through.", hint: "A small current into the base allows a much bigger current to flow from collector to emitter, around 100 times bigger for a BC547." },
      { t: "One transistor switch", do: "<p>Build: LED + 220 Ω from + to the collector, emitter to −, and a 1 kΩ resistor from the base to a bare wire. A second bare wire goes to +. Touch both wires with one finger.</p>", check: "The LED glows a little, or not at all. One transistor isn't sensitive enough for skin.", hint: "Your skin has a very high resistance, so only a tiny base current flows. In Tinkercad, put a 1 MΩ resistor between the two wires to act as your finger." },
      { t: "Add a second transistor (Darlington pair)", do: "<p>Use the first transistor's output to drive the base of a second one, so the gain multiplies.</p>", check: "Touching the wires now lights the LED brightly.", hint: "The first transistor's emitter feeds the second transistor's base. Their collectors both connect to the LED side. If each multiplies by about 100, what do two together give?" },
      { t: "Make a rain sensor", do: "<p>Make a pad from two interleaved bare tracks (a piece of stripboard works well). Drip water onto it.</p>", check: "A single drop of water lights the LED.", hint: "Tap water conducts because of the minerals dissolved in it. Try distilled water too. What happens?" },
      { t: "Measure the tiny current", do: "<p>Use your meter (or Tinkercad's) to measure the current through your finger and through the LED. Work out the gain.</p>", check: "The LED current is thousands of times bigger than the finger current.", hint: "Gain = output current ÷ input current. Your finger current may be in microamps (µA)." }
    ],
    doneWhen: "You've built a sensor that responds to a fingertip or a raindrop, and you understand why two transistors are more sensitive than one."
  };

  GUIDES["paper-circuit"] = {
    steps: [
      { t: "Design on paper first", do: "<p>Draw your card or badge design: where the LEDs go, and pencil lines for the + and − tracks. Keep the + and − tracks from ever crossing.</p>", check: "A design where every LED connects to both tracks, the right way round.", hint: "It's just Step 1's parallel LED circuit, flattened onto paper." },
      { t: "Lay the copper tape", do: "<p>Stick copper tape along your pencil lines. At corners, fold the tape rather than cutting it.</p>", check: "Your meter's continuity mode beeps from one end of each track to the other.", hint: "Cutting and overlapping the tape often breaks the connection, because the glue doesn't always conduct well. Folding keeps one continuous piece." },
      { t: "Add the LEDs", do: "<p>Place each LED across the gap between the tracks, longer leg (or + mark) on the + track. Press them down firmly with a small piece of tape on top.</p>", check: "Each LED sits on both tracks the right way round.", hint: "Bend through-hole LED legs flat and splay them out, one on each track." },
      { t: "Battery and switch", do: "<p>Place the coin cell on one track. Fold a flap of card over it with copper tape underneath, so pressing the flap closes the circuit. Use a binder clip to keep it on permanently.</p>", check: "Pressing the flap lights every LED.", hint: "Why no resistor? A coin cell has a high internal resistance that limits the current, enough for small LEDs. This only works with coin cells." },
      { t: "Make it a badge", do: "<p>Make a mini arc-reactor badge: a circle of LEDs around the battery, with a translucent paper layer on top as a diffuser. Pin it to a jacket.</p>", check: "It glows, looks good and survives a day of wear.", hint: "Add a layer of tape over the tracks so they can't rub through."
      }
    ],
    doneWhen: "A glowing paper badge or card, made without soldering, and a feel for how flat, flexible circuits work."
  };

  /* ---------------- Showcase builds ---------------- */

  GUIDES["smart-mirror"] = {
    steps: [
      { t: "Choose the screen and glass", do: "<p>Pick a screen (an old monitor works well) and a two-way mirror material. Decide on the frame size.</p>", check: "A screen and mirror material chosen, with measurements.", hint: "The mirror effect only works where the screen behind it is black. Bright UI elements show through; dark areas look like a mirror. Glass gives a better reflection than acrylic." },
      { t: "Set up MagicMirror²", do: "<p>Install Raspberry Pi OS on the Pi, then install MagicMirror² following its docs. Get the default clock, weather and calendar showing.</p>", check: "The default modules display on the screen.", hint: "Use a white-on-black layout. Anything grey looks washed out through the mirror." },
      { t: "Add your own info", do: "<p>Add your weather location, your calendar (via its iCal link) and a Home Assistant module showing your sensors from Step 9.</p>", check: "Information you actually want each morning.", hint: "MagicMirror² has a big list of third-party modules. Search for a Home Assistant one." },
      { t: "Show the doorbell", do: "<p>Make the doorbell camera pop up on the mirror when someone rings, then disappear after 30 seconds.</p>", check: "Ringing the bell shows the camera feed.", hint: "Home Assistant can trigger this through a notification or a module that shows a camera feed on an event." },
      { t: "Save energy with presence", do: "<p>Turn the screen off when nobody is in front of it, using a motion or mmWave sensor.</p>", check: "The screen wakes as you walk up and sleeps when you leave.", hint: "Your Step 9 mmWave sensor already reports presence to Home Assistant. Use it to switch the display on and off." },
      { t: "Build the frame", do: "<p>Build a wooden frame that holds the mirror, with the screen pressed against the back, vents for heat and a tidy cable exit.</p>", check: "It looks like a mirror, not a monitor.", hint: "Block light leaking around the edges of the screen with black tape or card."
      }
    ],
    doneWhen: "A mirror that shows your day, your home and your doorbell, and switches itself off when you walk away."
  };

  GUIDES["radar-screen"] = {
    steps: [
      { t: "Read the radar", do: "<p>Connect the LD2450 to the C6 over UART and print each target's x and y position (in mm).</p>", check: "Walking around the room changes the numbers in the way you'd expect.", hint: "Its default baud rate is high, so check the datasheet. Search for an existing LD2450 Arduino library to save decoding the raw data frames yourself." },
      { t: "Draw a radar screen", do: "<p>On the round display, draw range rings, a centre point, and a line that sweeps round like a radar.</p>", check: "A smooth sweeping radar animation.", hint: "Points on a circle: x = r × cos(angle), y = r × sin(angle). Don't forget the screen's (0,0) is the top-left corner, not the centre." },
      { t: "Plot people as blips", do: "<p>Convert each target's x and y into screen coordinates and draw a blip that fades after a few seconds.</p>", check: "Your blip moves on screen as you move around the room.", hint: "Scale millimetres to pixels: if the radar range is 6 m and the screen radius is 120 px, then 50 mm = 1 px." },
      { t: "Send zones to Home Assistant", do: "<p>Alternatively (or as well), use ESPHome's LD2450 support to define zones, e.g. 'sofa' and 'desk', so Home Assistant knows where people are, not just that someone's there.</p>", check: "Home Assistant shows which zone is occupied.", hint: "Zones are rectangles in the radar's x/y coordinates. Measure where your sofa is from the sensor." },
      { t: "Case it", do: "<p>Design a case in Fusion with the display at the front and the radar behind a thin plastic window.</p>", check: "Looks good on a shelf, and tracking still works through the case.", hint: "Radar passes through thin plastic but not metal or metallic paint." }
    ],
    doneWhen: "A real radar screen that shows people moving in the room, and zone presence in Home Assistant."
  };

  GUIDES["thermal-vision"] = {
    steps: [
      { t: "Read the sensor", do: "<p>Wire the MLX90640 over I²C and run the Adafruit example to print the 32 × 24 grid of temperatures.</p>", check: "Your hand shows up as a patch of higher numbers.", hint: "Set the I²C speed to 400 kHz or higher. The sensor sends a lot of data, so the default speed is too slow." },
      { t: "Draw it in false colour", do: "<p>Map each temperature to a colour (cold = blue, warm = red/white) and draw the grid as blocks on your display.</p>", check: "A blocky, colourful heat image of your hand or face.", hint: "Find the minimum and maximum temperature in each frame and scale every pixel between them. This 'auto range' keeps the image contrasty." },
      { t: "Make it smooth", do: "<p>Upscale the image so it looks smooth rather than blocky.</p>", check: "A smooth thermal image.", hint: "Look up 'bilinear interpolation'. Each new pixel is a weighted blend of its four nearest real pixels." },
      { t: "Add a crosshair reading", do: "<p>Show the temperature at the centre of the image, plus the hottest spot.</p>", check: "Pointing at a mug of tea shows its temperature.", hint: "The sensor reads surface temperature. Shiny metal surfaces read wrong because they reflect heat rather than giving it off." },
      { t: "Put it in the helmet", do: "<p>Send the thermal image to your helmet HUD (Step 29) and blend it over the normal camera view.</p>", check: "A thermal overlay in your HUD.", hint: "The two cameras see slightly different views. Line them up by pointing at a warm object and adjusting the offset."
      }
    ],
    doneWhen: "A working thermal camera, ready to become the thermal mode of your helmet."
  };

  GUIDES["gesture-home"] = {
    steps: [
      { t: "Choose your approach", do: "<p>Decide: a <strong>gesture ring or band</strong> (IMU + your Step 19 model), or a <strong>radar</strong> on the wall that sees your hand swipe (LD2450). Write down two pros and cons for each.</p>", check: "A choice, with a reason.", hint: "Wearables need charging but work anywhere. Radar needs no battery but only works in one spot." },
      { t: "Recognise the gestures", do: "<p>Ring: train swipe-left, swipe-right, twist and idle with Edge Impulse. Radar: track your hand's x position over time and detect quick left or right movement.</p>", check: "Your gestures are recognised reliably at your desk.", hint: "For radar, a swipe = x changing by more than about 30 cm in under half a second." },
      { t: "Send them to Home Assistant", do: "<p>Send each gesture to Home Assistant as an event, using MQTT or a webhook.</p>", check: "Home Assistant's event or MQTT tool shows your gestures arriving.", hint: "A webhook trigger in a Home Assistant automation is the simplest receiver: just an HTTP request with the gesture name." },
      { t: "Map gestures to actions", do: "<p>Swipe right = lights on, swipe left = lights off, twist = dim. Keep it to a few gestures.</p>", check: "You can control the lights without touching anything.", hint: "Add a 'wake' gesture first, so ordinary movements don't switch things by accident." },
      { t: "Live with it", do: "<p>Use it for a week and count false triggers and misses. Tune until it's genuinely useful.</p>", check: "Fewer than one accidental trigger a day.", hint: "Raising the confidence threshold and adding a cool-down period are the usual fixes." }
    ],
    doneWhen: "You control your home with a wave of the hand."
  };

  GUIDES["led-jacket"] = {
    steps: [
      { t: "Plan the layout and power", do: "<p>Sketch where LEDs go (seams, back panel, cuffs). Count the LEDs and calculate the maximum current, then a realistic one at 25% brightness.</p>", check: "A layout and a power budget that a power bank can supply.", hint: "Use the method from Steps 4 and 7. A 5 V 3 A power bank is plenty for a few hundred LEDs at low brightness." },
      { t: "Prototype the brain", do: "<p>Start from your Step 15 cuff code, or flash <strong>WLED</strong> (its sound-reactive features are built in) onto the XIAO S3.</p>", check: "A test strip pulses to music.", hint: "WLED lets you split a strip into 'segments', so each zone of the jacket can have its own effect."
      },
      { t: "Split into zones", do: "<p>Wire the strips as zones (left sleeve, right sleeve, back) with connectors between them so the jacket can be taken apart.</p>", check: "Each zone can show a different effect.", hint: "For long runs, inject power at both ends of a strip, not just the start, or the far end turns dim and orange." },
      { t: "Attach to the jacket", do: "<p>Sew or stick channels inside the seams to hold the strips. Use silicone wire for everything that bends. Put the power bank in an inside pocket.</p>", check: "You can put the jacket on and take it off without strain on any joint.", hint: "Mount strips on the outside of a bend, not across it. Elbows are the hardest place." },
      { t: "Phone control", do: "<p>Control modes and brightness from your phone with the WLED app, or your own web page from Step 7.</p>", check: "You can switch modes from your phone while wearing it.", hint: "WLED can create its own Wi-Fi network when there's no router around, which is handy at events." },
      { t: "Wear-test", do: "<p>Wear it out for an evening. Note anything that flickers, fails or gets uncomfortable.</p>", check: "It survives an evening out.", hint: "Hot glue or heat-shrink on every solder joint stops the most common failures."
      }
    ],
    doneWhen: "A sound-reactive jacket that you can wear out for an evening."
  };

  GUIDES["heartbeat-reactor"] = {
    intro: "This is a light show, not a medical device. Don't rely on it for any health decision.",
    steps: [
      { t: "Detect each beat", do: "<p>Using your Step 20 code, detect the moment of each heartbeat (not just the average BPM).</p>", check: "An LED flashes once on each beat while you hold the sensor.", hint: "The library's beat-detection function returns true at each beat. Print it to check timing against your pulse." },
      { t: "Pulse the reactor", do: "<p>Make the arc reactor 'thump' brighter on each beat, then fade back down.</p>", check: "The reactor visibly pulses with your heartbeat.", hint: "On each beat, set brightness to maximum. Then, every loop, reduce it a little. A quick rise and a slow fade feels like a real pulse." },
      { t: "Colour by heart rate", do: "<p>Shift the colour from calm blue (resting) to amber to red as your heart rate rises.</p>", check: "Doing ten star jumps turns the reactor from blue to red.", hint: "Pick a resting and a maximum BPM, and blend between colours according to where the current BPM sits between them." },
      { t: "Make the sensor wearable", do: "<p>Put the sensor in an ear clip or a finger clip with a cable to the reactor.</p>", check: "Readings stay steady while you walk around.", hint: "Movement is the enemy of this sensor. An earlobe moves much less than a finger." }
    ],
    doneWhen: "An arc reactor that beats with your heart."
  };

  GUIDES["wrist-terminal"] = {
    intro: "Design your own retro-futuristic wrist computer. Give it your own name, colours and style: chunky and industrial, sleek and military, or anything else you like.",
    steps: [
      { t: "Write a design brief", do: "<p>Give it a name. Choose a colour scheme and font style. Decide on 4–5 tabs, for example: VITALS (heart rate, steps), ENV (temperature, air), MAP (GPS), RADIO (music), HOME (Home Assistant).</p>", check: "A one-page brief with a name, a look, and your tabs.", hint: "Sketch the screens on paper first. It's much faster than designing in code." },
      { t: "Prototype the UI online", do: "<p>In Wokwi, set up an ESP32-S3 with an ILI9341 display, a rotary encoder and three buttons. Build the tab bar and switch tabs with the dial.</p>", check: "Turning the dial moves between your tabs, and a button selects.", hint: "LVGL has ready-made tab, list and gauge widgets, and supports encoders as an input device. A single accent colour on black gives a strong retro look." },
      { t: "Fill the tabs with real data", do: "<p>On real hardware, connect sensors one tab at a time: heart rate (Step 20), temperature (Step 5), then GPS coordinates over UART.</p>", check: "At least three tabs show live data.", hint: "Add one sensor, get it working, commit your code, then add the next. Don't wire everything at once." },
      { t: "Add the radio", do: "<p>Add an I²S amplifier and speaker, and play internet radio or MP3 files from a microSD card.</p>", check: "Music plays from your wrist.", hint: "Search for the 'ESP32-audioI2S' library. Internet radio needs Wi-Fi; microSD works anywhere." },
      { t: "Link to your home", do: "<p>Show Home Assistant data on the HOME tab, and let a button toggle a light.</p>", check: "You can switch a light from your wrist.", hint: "Home Assistant's REST API or MQTT both work. Keep the access token in a separate file that you never share." },
      { t: "Design the shell", do: "<p>Design a forearm shell in Fusion: screen bezel, dial, buttons, a battery compartment and a strap. Make it look like your design brief.</p>", check: "It fits your arm, and every control is easy to reach.", hint: "Build it in parts (top shell, base, strap mounts) so each fits your printer's bed. Pad the inside where it touches your arm." },
      { t: "Stretch: a custom PCB", do: "<p>Replace the wiring with one board that holds the ESP32, charger, amp and connectors (Step 17 skills).</p>", check: "A tidy, reliable build.", hint: "Shape the board to the curve of the shell, or use the flex PCB ideas from Step 25." }
    ],
    doneWhen: "Your own wrist computer, with your own design, showing live data from your body, the world and your home."
  };

  GUIDES["desk-companion"] = {
    intro: "Keep the API key on your computer's server, never on the ESP32. Set a monthly spending limit in your Anthropic account before you start.",
    steps: [
      { t: "Give it a face", do: "<p>Draw two animated eyes on the round display that blink at random and look left and right.</p>", check: "The eyes feel alive.", hint: "Random blink timing (every 2–6 seconds) looks far more natural than a fixed rhythm. Prototype the animation in Wokwi." },
      { t: "Wake it up", do: "<p>Reuse your Step 22 wake word. When it hears 'Hey Jarvis', the eyes widen and it starts listening.</p>", check: "The face reacts to the wake word.", hint: "Make every state visible on the face: sleeping, listening, thinking, talking." },
      { t: "Build the brain server", do: "<p>Write a small Python server on your computer. It receives audio from the ESP32, turns it into text (e.g. Whisper), sends the text to the Claude API with a personality prompt, and turns the reply into speech (e.g. Piper).</p>", check: "Asking a question gets a spoken reply.", hint: "Test each stage on its own with saved files before linking them. Look up the current model names in Anthropic's API docs." },
      { t: "Let it see", do: "<p>Add a 'what am I holding?' mode: the ESP32 takes a photo and the server sends it to Claude with your question.</p>", check: "It correctly describes an object you hold up.", hint: "Claude accepts images alongside text. Resize photos to something modest before sending to keep it fast and cheap." },
      { t: "Let it act", do: "<p>Let it control your home through Home Assistant: give the server a short list of allowed actions, and have Claude choose from them.</p>", check: "'Turn off the desk lamp' works, and requests outside your list are politely refused.", hint: "Look up 'tool use' in the Claude API docs. You describe each action, and Claude replies with which one to run." },
      { t: "Give it a body", do: "<p>Design a small desk body in Fusion: a head for the display and camera, a grille for the speaker. Optional: a servo so it turns to look at you.</p>", check: "Looks like a character, not a circuit board.", hint: "Your Step 8 servo skills apply. A head that tilts slightly while listening adds a lot of personality."
      }
    ],
    doneWhen: "A desk companion with a face, a voice, eyes that see, and Claude as its brain."
  };

  GUIDES["badge-v2"] = {
    steps: [
      { t: "Design your emblem", do: "<p>Design your own emblem or logo as a simple black-and-white image. Decide which parts will be bare copper, silkscreen, or LED-lit.</p>", check: "Artwork with clear shapes and no very thin lines.", hint: "PCBs have three visible 'inks': silkscreen (white), solder mask (the board colour) and exposed copper/gold. Using all three makes artwork pop." },
      { t: "Import the artwork into KiCad", do: "<p>Use KiCad's <strong>Image Converter</strong> to turn your artwork into footprints for the silkscreen and copper layers. Use the outline as the board shape.</p>", check: "The 3D viewer shows your emblem on the board.", hint: "Create separate images for each layer: one for the outline (Edge.Cuts), one for silkscreen, one for exposed copper (copper + solder mask opening)." },
      { t: "Design the electronics", do: "<p>Reuse your Step 17 USB-C and charging design. Add an ESP32-C3 or C6 module, a chain of small addressable LEDs placed to light up the emblem, and two buttons.</p>", check: "ERC and DRC are clean, and LEDs sit where they light the artwork best.", hint: "Addressable LEDs connect in a chain (data out to data in), so place them in the order you'll animate them." },
      { t: "Order assembled boards", do: "<p>Order assembled boards with gold (ENIG) finish so the exposed copper art shines.</p>", check: "Order placed, and the placement preview checked part by part.", hint: "ENIG finish doesn't tarnish, unlike the cheaper standard finish." },
      { t: "Write the firmware", do: "<p>Write animations, and use the buttons to switch between them. Add a 'battery low' warning animation.</p>", check: "A badge you'd wear to an event.", hint: "Read the battery voltage with an ADC pin through a voltage divider (Step 1 again!)." }
    ],
    doneWhen: "A professional-looking badge with your own emblem, lit by LEDs you programmed."
  };

  GUIDES["subtitle-glasses"] = {
    intro: "Subtitles help in noisy places and can help people with hearing loss. Respect privacy: tell people when you're transcribing them.",
    steps: [
      { t: "Get live speech-to-text", do: "<p>On an Android phone, make a simple web page that uses the browser's speech recognition to show live text as you talk. Or run Whisper on your computer with a microphone.</p>", check: "Your speech appears as text within a second or two.", hint: "Chrome on Android supports the Web Speech API. Search 'webkitSpeechRecognition continuous interim results'." },
      { t: "Send the text to the glasses", do: "<p>Add Web Bluetooth to the page so it sends each new line of text to your HUD glasses' BLE characteristic (your Step 11 skills).</p>", check: "Text from the page appears on the glasses' display.", hint: "BLE packets are small (often around 20 bytes), so split long text into chunks, or raise the MTU." },
      { t: "Make subtitles readable", do: "<p>Show two short lines that scroll smoothly, with the newest words at the bottom. Remember to mirror the text for the beam-splitter.</p>", check: "You can read a conversation comfortably.", hint: "Large text with fewer words beats small text with lots. Clear the display after a few seconds of silence." },
      { t: "Measure and cut the delay", do: "<p>Time the delay from a spoken word to it appearing in the glasses. Try to get it under 2 seconds.</p>", check: "The delay is short enough to follow a conversation.", hint: "Show 'interim' (in-progress) results straight away, then correct them when the final result arrives." }
    ],
    doneWhen: "Live subtitles of real conversations, floating in your view."
  };

  GUIDES["object-hud"] = {
    steps: [
      { t: "Collect images", do: "<p>Use the XIAO S3 Sense camera to collect 50+ images each of 3–5 objects you want to recognise. Vary angles, backgrounds and lighting.</p>", check: "A labelled set of varied images in Edge Impulse.", hint: "Take the photos with the same camera the model will use. Images from your phone look different to the model." },
      { t: "Train a small detector", do: "<p>In Edge Impulse, label the objects with bounding boxes and train a <strong>FOMO</strong> object-detection model at a small image size (e.g. 96 × 96).</p>", check: "The model finds your objects in test images.", hint: "FOMO is designed for microcontrollers. It finds where objects are rather than drawing exact boxes, which is fine for labels." },
      { t: "Run it on the XIAO", do: "<p>Deploy the model to the XIAO S3 Sense and print detections to Serial.</p>", check: "It names objects in front of the camera a few times per second.", hint: "Make sure PSRAM is enabled. The camera frame must be resized to the model's input size." },
      { t: "Label them in the HUD", do: "<p>Show the name of each detected object on your HUD glasses' OLED, positioned roughly where it is in view.</p>", check: "Looking at an object shows its name in your HUD.", hint: "Map the object's position in the camera image to the HUD's coordinates. They won't line up perfectly, so a rough position is enough." },
      { t: "Mount and tune", do: "<p>Mount the camera on the glasses pointing where you look, and test in different rooms and lighting.</p>", check: "It works in at least two different places.", hint: "If it fails somewhere new, add images from that place to your dataset and retrain." }
    ],
    doneWhen: "Glasses that recognise and label objects by themselves, with no internet."
  };

  GUIDES["smart-visor"] = {
    steps: [
      { t: "Plan the visor layout", do: "<p>Sketch the HUD layout: where the rear-view feed, status icons and alerts appear, without blocking your forward view.</p>", check: "A layout sketch that keeps the centre clear.", hint: "Car head-up displays keep information low and to the edges. Look at a few for ideas." },
      { t: "Add a rear-view camera", do: "<p>Add a second camera facing backwards: a second Pi camera, or an ESP32-S3 camera streaming over Wi-Fi to the Pi.</p>", check: "The rear view appears in a small window in your HUD.", hint: "A small, low-resolution rear view is enough, and keeps the Pi cool." },
      { t: "Add voice commands", do: "<p>Connect your Step 22 wake-word board so commands like 'rear view', 'thermal' or 'visor off' switch HUD modes.</p>", check: "Voice commands switch HUD modes, even without Wi-Fi.", hint: "The wake-word board can send a simple serial message to the Pi for each command." },
      { t: "Show suit status", do: "<p>Show battery levels and states from the rest of the suit (Step 32), with warning alerts when something needs attention.</p>", check: "Low battery in any part triggers a visible warning.", hint: "Only flash an alert when something changes. Constant movement in your view gets tiring quickly." },
      { t: "Heat, power and safety test", do: "<p>Wear the helmet for an hour with everything running. Check temperatures, battery drain and how easy it is to see.</p>", check: "An hour of comfortable use, and you can always see clearly ahead.", hint: "Never block your forward vision when walking. Add a voice command and a button that both clear the HUD instantly." }
    ],
    doneWhen: "A smart visor with rear view, voice control and suit status, comfortable enough to wear for an hour."
  };

  /* ---------------- Online-or-parts notes ---------------- */
  Object.assign(ONLINE, {
    "logic-switches": { mode: "online", parts: [], note: `Fully online in ${TK}. It has push buttons and slide switches.` },
    "rgb-mixer": { mode: "online", parts: [], note: `Fully online in ${TK}. It has RGB LEDs, potentiometers and a multimeter.` },
    "morse-key": { mode: "online", parts: [5], note: `Steps 1–4 work in ${TK} (the LED is enough online). The two-person version is more fun with real parts.` },
    "steady-hand": { mode: "mixed", parts: [2, 3, 4, 5], note: `Prototype the circuit in ${TK}, using a push button for the touch. The game itself needs wire and a base.` },
    "touch-sensor": { mode: "online", parts: [4], note: `Works in ${TK} (use a 1 MΩ resistor as your finger) or ${FS}. Real water needs the real circuit.` },
    "paper-circuit": { mode: "parts", parts: "all", note: "Needs copper tape, a coin cell and LEDs (about £10). Step 1 can be done with just paper and a pencil." },
    "smart-mirror": { mode: "mixed", parts: [1, 2, 4, 5, 6], note: `You can install MagicMirror² on any computer to try its modules. The mirror needs real parts.` },
    "radar-screen": { mode: "mixed", parts: [1, 4, 5], note: `Draw the radar screen and blips (steps 2–3) in ${WK} with an ESP32-C6 and a display, using made-up target positions. The radar sensor itself needs real parts.` },
    "thermal-vision": { mode: "mixed", parts: [1, 4, 5], note: `Practise false colour and smoothing (steps 2–3) in ${WK} using a made-up 32 × 24 grid of numbers. The sensor needs real parts.` },
    "gesture-home": { mode: "mixed", parts: [3, 4, 5], note: `Train gestures with your phone as the sensor in Edge Impulse (step 2). Home Assistant and the hardware need real parts.` },
    "led-jacket": { mode: "mixed", parts: [2, 3, 4, 5, 6], note: `Plan the power and test effects in ${WK} with a NeoPixel strip. The jacket needs real parts.` },
    "heartbeat-reactor": { mode: "mixed", parts: [1, 3, 4], note: `Write the pulse and colour code in ${WK}, using a button to fake each heartbeat. The sensor needs real parts.` },
    "wrist-terminal": { mode: "mixed", parts: [3, 4, 5, 7], note: `The whole interface (step 2) can be built online in ${WK}, which has the ESP32-S3, ILI9341 display, rotary encoder and buttons. Design the shell in Fusion. Sensors, radio and the build need real parts.` },
    "desk-companion": { mode: "mixed", parts: [2, 6], note: `Animate the eyes in ${WK} and build the brain server (steps 3–5) on your computer. The wake word and body need real parts.` },
    "badge-v2": { mode: "mixed", parts: [4, 5], note: "Artwork and the PCB design (steps 1–3) happen on your computer in KiCad. Boards and firmware testing need real parts." },
    "subtitle-glasses": { mode: "mixed", parts: [2, 3, 4], note: "Step 1 works on any Android phone with Chrome, or on your computer. The glasses need real parts." },
    "object-hud": { mode: "parts", parts: "all", note: "Needs the XIAO ESP32-S3 Sense and your HUD glasses." },
    "smart-visor": { mode: "parts", parts: "all", note: "Builds on your helmet HUD. Step 1 (the layout sketch) can be done any time." }
  });
})();

(function () {
  const L = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
  const TK = L("https://www.tinkercad.com/circuits", "Tinkercad Circuits");
  const WK = L("https://wokwi.com/", "Wokwi");
  const FS = L("https://www.falstad.com/circuit/", "Falstad");

  GUIDES["led-wings"] = {
    steps: [
      { t: "Design the mechanism", warn: "Wings are big levers. Keep fingers and other people clear when testing, and add a physical off switch you can reach.", do: "<p>In Fusion, design one wing as a few rigid 'bones' joined at pivots, driven by a servo near your back. Animate it with joints to check it spreads and folds.</p>", check: "A wing that spreads and folds in Fusion without collisions.", hint: "A servo near the pivot pushing a short arm gives big tip movement but needs lots of torque. Look up 'four-bar linkage' for multiplying movement." },
      { t: "Work out the forces", do: "<p>Estimate each wing's weight and where its centre of mass is. Work out the torque the servo needs (Step 21 method), then double it.</p>", check: "A servo choice with plenty of spare torque.", hint: "Every gram at the wing tip counts many times more than a gram near the pivot. Keep the tips light: foam, fabric, thin carbon rods." },
      { t: "Build the frame and harness", do: "<p>Build a backpack-style mount that spreads the load across your shoulders and hips. Fit one wing and test it by hand.</p>", check: "One wing moves freely, and the harness stays put when it moves.", hint: "Aluminium tube with 3D-printed joints is light and easy to adjust." },
      { t: "Power and motion", do: "<p>Power the servos from a 2S pack through a UBEC (Step 21). Code a slow, smooth spread and fold, with both wings in sync.</p>", check: "Both wings spread and fold smoothly with no resets.", hint: "Large servos can draw several amps each while moving. Give them their own power line and a big capacitor." },
      { t: "Add the light", do: "<p>Run LED strips along the bones or into fabric 'feathers'. Use WLED or your own effects so the light sweeps outwards as the wings open.</p>", check: "Light and movement are synchronised.", hint: "Trigger the light animation from the same code that moves the servos, so they always match." },
      { t: "Phone control", do: "<p>Add a web page or BLE control (Steps 7 and 11) with buttons for open, close, flap and light modes.</p>", check: "You can control everything from your phone while wearing it.", hint: "Include an 'emergency fold and stop' button at the top of the page." }
    ],
    doneWhen: "Glowing wings that open and close on command, light enough to wear for an evening."
  };

  GUIDES["cyber-mask"] = {
    steps: [
      { t: "Design the mask", do: "<p>Design a mask shape in Fusion (or adapt one) with space for an LED matrix mouth, two eye panels, the board, a speaker and <strong>ventilation</strong>.</p>", check: "A design that leaves room to breathe and for your glasses if you wear them.", hint: "Prioritise airflow. A small fan from the fursuit project can help on long wears." },
      { t: "Animate the mouth", do: "<p>Drive the LED matrix and create mouth shapes (closed, half open, open). Switch between them based on microphone loudness (your Step 15 code).</p>", check: "The mouth moves when you talk and stays still when you don't.", hint: "Use three or four mouth frames chosen by loudness level. Add smoothing so it doesn't flicker on every syllable." },
      { t: "Add expressive eyes", do: "<p>Add eye animations: blink, happy, angry, scanning. Switch with a button or a phone page.</p>", check: "Four eye expressions you can switch quickly.", hint: "Store each expression as a small image (array of pixels). Use a button press to step through them." },
      { t: "Add the voice changer", do: "<p>Choose an approach: a ready-made voice changer module (easiest), or a Pi Zero 2 W with a USB sound card running a pitch-shift and robot effect.</p>", check: "Speaking into the mask comes out sounding robotic through its speaker.", hint: "Keep the microphone away from the speaker, or it will squeal with feedback. Point the speaker outwards, and keep the volume moderate." },
      { t: "Wear-test", do: "<p>Wear it for 30 minutes. Note heat, fogging, battery life and comfort.</p>", check: "30 comfortable minutes with everything working.", hint: "Fogging means warm breath has nowhere to go. More vents low down near the mouth help." }
    ],
    doneWhen: "A cyber mask with a talking LED mouth, expressive eyes and a robot voice."
  };

  GUIDES["wall-detector"] = {
    intro: "A fun way to learn three sensing tricks. Treat it as a learning tool: before drilling into walls, always confirm with a commercial detector.",
    steps: [
      { t: "Detect live cables", warn: "Never open sockets or touch mains wiring. This sensor works through the wall, without contact.", do: "<p>Reuse your touch-sensor Darlington pair (or a third transistor for more gain) with a short wire 'antenna' on the input. Hold it near a lamp's mains cable, with the lamp on and off.</p>", check: "The LED flickers near a live cable and stays dark when the lamp is unplugged.", hint: "Live cables give off a 50 Hz electric field, and a super-sensitive amplifier picks it up. A longer antenna is more sensitive but also more 'jumpy'." },
      { t: "Build a metal detector coil", do: "<p>Wind a coil (around 30–50 turns of enamelled wire on a 5–8 cm former) and make it part of an oscillator. Measure the oscillator's frequency with the ESP32.</p>", check: "A steady frequency reading that changes when you bring a coin near the coil.", hint: "Metal near the coil changes its inductance, which changes the frequency. Try the LC oscillator in Falstad first. The ESP32's pulse counter (PCNT) can count frequency precisely." },
      { t: "Detect studs with capacitance", do: "<p>Make a sense plate from copper foil on card. Measure how long it takes to charge through a large resistor, or use the ESP32's touch pins. Slide it along a wall.</p>", check: "The reading changes when you pass over a stud or a denser part of the wall.", hint: "Wood, plaster and air hold electric charge differently. The plate and the wall form a capacitor whose value changes with what's behind it." },
      { t: "Calibrate and display", do: "<p>Add a calibration button (press it with the detector on a clear part of the wall). Show each sensor's change from that baseline on an LED bar and a beeper.</p>", check: "All three modes give clear, repeatable signals.", hint: "Sensors drift with temperature and your hand position. Calibrating against a known 'nothing here' reading is what real detectors do too." },
      { t: "Package it", do: "<p>Put everything in a handheld case with a mode switch: METAL, STUD, LIVE.</p>", check: "A handheld scanner you can use around the house.", hint: "Keep the coil away from the battery and other metal in the case, or it'll detect itself." }
    ],
    doneWhen: "A three-mode scanner that finds metal, studs and live cables, and a solid understanding of how each sensing method works."
  };

  GUIDES["goth-pendant"] = {
    steps: [
      { t: "Design the look", do: "<p>Sketch the piece: a pendant, choker centrepiece or ring. Choose the glow colour and the setting (resin, metal frame, printed filigree).</p>", check: "A sketch with real dimensions.", hint: "Deep red and violet look best through smoky or tinted resin." },
      { t: "Write a realistic flicker", do: "<p>Write a candle-flicker effect that looks natural, not random. Then add a slow 'heartbeat' mode.</p>", check: "Someone glancing at it thinks it's a real flame.", hint: "Real flames mostly hover around one brightness with small, quick dips, and occasional bigger gutters. Random numbers with smoothing look better than pure random." },
      { t: "Make it last all night", do: "<p>Measure the current draw, then reduce it: lower brightness, sleep between updates, and turn off anything unused.</p>", check: "It lasts at least 6 hours on its battery.", hint: "At this size, the microcontroller can use more power than the LED. Sleeping the chip between frames makes a big difference." },
      { t: "Build it small", do: "<p>Wire the parts as compactly as possible. Embed the LED in resin or put it behind a diffuser, with a hidden charging point or a battery hatch.</p>", check: "It looks like jewellery, not electronics.", hint: "Test the glow through your chosen material before sealing anything." }
    ],
    doneWhen: "A glowing piece of gothic jewellery that flickers like a real flame all night."
  };

  GUIDES["club-harness"] = {
    intro: "Low-voltage only (5 V USB). Everything should come off quickly and easily.",
    steps: [
      { t: "Plan the light lines", do: "<p>Plan which straps light up, and where the power bank and board sit (usually a small pouch at the back).</p>", check: "A layout with LED lengths measured and a power budget (Step 4).", hint: "Flexible 'neon' LED strip diffuses beautifully and is tougher than bare strip." },
      { t: "Get the effects right", do: "<p>Flash WLED (or your own code) onto the XIAO S3 Sense. Choose a slow ambient glow and a sound-reactive mode for the dance floor.</p>", check: "Two modes that look good in a dark room.", hint: "In a club, slow effects often look better than fast ones. Keep brightness low to save power and not dazzle people." },
      { t: "Mount it on the straps", do: "<p>Attach the strip along the straps with clips, stitching or silicone sleeves. Use connectors at each buckle so pieces can come apart.</p>", check: "You can take the harness off normally, and nothing pulls on solder joints.", hint: "Put the strip on the outside face of the strap, away from skin and sweat." },
      { t: "Make it tough and safe", do: "<p>Cover every joint with heat-shrink. Make sure the power bank can be unplugged in one movement and doesn't get hot.</p>", check: "Unplugs instantly, and survives a night of dancing.", hint: "A magnetic USB connector makes a great quick-release." }
    ],
    doneWhen: "A light-up harness that looks great on the dance floor and comes off as easily as a normal one."
  };

  GUIDES["signal-band"] = {
    intro: "Design it around consent and privacy: the wearer chooses exactly what it shows, it's easy to switch off, and it stores nothing about anyone. <strong>Want exact steps instead?</strong> The <a href=\"scene-colour.html\">scene colour bracelet and pendant build</a> gives the full circuit, complete code and a Wokwi simulation to start from.",
    steps: [
      { t: "Define the signals", do: "<p>Decide what each colour means (following an event's own colour scheme if it has one), and choose a clear 'off' state.</p>", check: "A short colour key that's easy to read in low light.", hint: "Pick colours that look different under club lighting, and that colour-blind people can tell apart (avoid relying only on red versus green)." },
      { t: "Build the band", do: "<p>Wire 2–6 small RGB LEDs behind a diffuser along a band, with the board and a small LiPo.</p>", check: "An even glow in each colour.", hint: "A strip of white silicone or frosted printed TPU works well as a diffuser." },
      { t: "Discreet control", do: "<p>Add a hidden button that cycles colours, a long press for 'off', and BLE control from your phone (Step 11 skills).</p>", check: "You can change it without anyone noticing, by button or phone.", hint: "Use BLE pairing (bonding) so only your phone can change it." },
      { t: "Battery life", do: "<p>Make it last a whole night: low brightness, sleeping between updates.</p>", check: "8+ hours on one charge.", hint: "A steady colour needs almost no processor time. Let the chip sleep and wake only for button presses and BLE." }
    ],
    doneWhen: "A wristband that shows your chosen signal clearly and changes discreetly whenever you want."
  };

  GUIDES["fursuit-tech"] = {
    intro: "Fursuit heads get hot, so cooling comes first: it's a comfort and safety feature, not just a gadget.",
    steps: [
      { t: "Cool the head", do: "<p>Fit one or two small 5 V blower fans to move air through the head, with an intake and an exhaust. Run them from a power bank, with a speed control.</p>", check: "You can feel airflow, and the head stays comfortable for 30 minutes.", hint: "Blower fans push air through tight spaces better than normal flat fans. Use PWM through a MOSFET (Step 3) to make them quieter at low speed." },
      { t: "Animated eyes", do: "<p>Run animated eyes on two round displays (search for Adafruit's 'Uncanny Eyes' as a starting point), or LED eyes behind mesh.</p>", check: "Eyes that blink and look around.", hint: "Make sure you can still see out through the head. Eyes on displays usually go where your view isn't." },
      { t: "Moving ears", do: "<p>Mount a micro servo in the base of each ear. Make them perk up, droop or twitch (Step 8 smooth motion).</p>", check: "Ears move smoothly and quietly.", hint: "Lighter ears need smaller servos. Small, random twitches look surprisingly alive." },
      { t: "Expression control", do: "<p>Add a hidden button in a paw, or phone control, to switch moods: happy (bright eyes, ears up), sad (droopy ears), surprised.</p>", check: "You can switch moods while in suit.", hint: "Each mood is just a set of settings for eyes, ears and fan. Store them together." },
      { t: "Wear-test", do: "<p>Wear the head for an hour. Check heat, noise, battery and comfort.</p>", check: "An hour comfortably, with everything working.", hint: "Fan noise near your ears is the most common complaint. Rubber mounts reduce vibration." }
    ],
    doneWhen: "A cooler, more expressive fursuit head with animated eyes and moving ears."
  };

  Object.assign(ONLINE, {
    "led-wings": { mode: "mixed", parts: [3, 4, 5, 6], note: `Design the mechanism in Fusion, and test servo and light code in ${WK}. The wings need real parts.` },
    "cyber-mask": { mode: "mixed", parts: [4, 5], note: `Animate the mouth and eyes in ${WK} with a LED matrix, using a potentiometer as the 'loudness' input. The voice changer needs real parts.` },
    "wall-detector": { mode: "mixed", parts: [1, 5], note: `Try the amplifier in ${TK} and the coil oscillator in ${FS}. Detecting real walls needs real parts.` },
    "goth-pendant": { mode: "mixed", parts: [3, 4], note: `Perfect the flicker effect in ${WK} with a single NeoPixel. Building the piece needs real parts.` },
    "club-harness": { mode: "mixed", parts: [3, 4], note: `Try effects in ${WK} with a NeoPixel strip. Building it needs real parts.` },
    "signal-band": { mode: "mixed", parts: [2, 3, 4], note: `Plan colours and test the button logic in ${WK}. Bluetooth and the band need real parts.` },
    "fursuit-tech": { mode: "mixed", parts: [1, 3, 5], note: `Animate the eyes in ${WK} with a display, and test ear servo motion there too. Fans and fitting need real parts.` }
  });
})();
