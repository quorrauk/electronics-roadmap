// Quizzes, challenges and extra "why" notes for the side quests.
(function () {
  const Q = (q, options, answer, why) => ({ q, options, answer, why });
  const E = (id, quiz, challenge, steps) => enrich(id, { quiz: [quiz], challenge, steps });

  // Step 1 spin-offs: fuller treatment, because these are first.
  enrich("logic-switches", {
    learn: ["Explain AND, OR, NOT and XOR", "Write truth tables", "See how switches become computer logic"],
    steps: {
      1: { why: "Every microcontroller is built from billions of tiny switches doing exactly this.", lookup: ["AND gate truth table", "logic gates explained"] },
      2: { quiz: Q("Two buttons in parallel make which gate?", ["AND", "OR", "NOT"], 1, "Either path lets current through, so either button lights the LED.") },
      3: { why: "A NOT gate (inverter) flips a signal. It's how one input can turn something off.", lookup: ["NOT gate inverter"] },
      5: { why: "Two-way switching is in most homes. Now you know why it works.", lookup: ["two way light switch wiring explained", "XOR gate truth table"] }
    },
    quiz: [Q("A truth table for 2 inputs has how many rows?", ["2", "4", "8"], 1, "00, 01, 10, 11.")],
    challenge: "Build a 'majority vote' circuit: three buttons, and the LED lights only when at least two are pressed."
  });
  enrich("rgb-mixer", {
    steps: { 3: { why: "A pot as a variable resistor is the simplest way to control current, and Ohm's law tells you exactly how." , lookup: ["potentiometer as variable resistor rheostat"] }, 4: { lookup: ["additive colour mixing RGB"], quiz: Q("Red and green light together make…", ["Brown", "Yellow", "Blue"], 1, "Light mixing is additive: red + green = yellow.") } },
    quiz: [Q("Why keep the 220 Ω resistor with the pot?", ["To make it brighter", "So current is still limited when the pot is at 0 Ω", "For colour"], 1, "At 0 Ω the pot adds nothing, so the fixed resistor protects the LED.")],
    challenge: "Make 'warm white' and 'cool white' and record the knob positions. Then explain why they differ."
  });
  enrich("morse-key", { steps: { 3: { lookup: ["International Morse code chart", "Morse code timing rules"] } }, quiz: [Q("In Morse, a dash lasts…", ["The same as a dot", "Three dots", "Five dots"], 1, "A dash is three dot-lengths.")], challenge: "Send 'HELLO WORLD' to someone at the correct timing, and have them decode it without errors." });
  enrich("steady-hand", { quiz: [Q("In this game, the wire and loop together act as…", ["A resistor", "A switch", "A capacitor"], 1, "Touching closes the circuit, like pressing a button.")], challenge: "Add a third light that shows when the player is halfway along the course." });
  enrich("touch-sensor", { steps: { 1: { lookup: ["NPN transistor explained", "BC547 pinout"] }, 3: { why: "Combining stages to multiply gain is a core idea in amplifiers and sensors.", lookup: ["Darlington pair explained"], quiz: Q("Two transistors with a gain of 100 each give a total gain of about…", ["200", "10,000", "100"], 1, "Gains multiply: 100 × 100.") } }, quiz: [Q("Why does a single transistor barely light the LED from a fingertip?", ["Skin resistance is very high, so the base current is tiny", "The LED is broken", "Wrong voltage"], 0, "More gain is needed, hence the second transistor.")], challenge: "Turn it into a plant moisture alarm that lights when the soil is dry (hint: invert the logic)." });
  enrich("paper-circuit", { quiz: [Q("Why does a coin cell not need a resistor with small LEDs?", ["Coin cells are 1.5 V", "Its internal resistance limits the current", "LEDs don't need resistors"], 1, "This only works with coin cells; never with a bench supply.")], challenge: "Make a card where folding it open closes the switch and lights the LEDs." });

  // Showcase and sci-fi
  E("smart-mirror", Q("Why does the mirror effect only work where the screen is black?", ["Black pixels emit no light, so the mirror reflection dominates there", "Black is brighter", "It's a software setting"], 0, "Bright pixels shine through the two-way mirror."), "Add a 'good morning' message that greets each person by name, using presence and the time of day.");
  E("radar-screen", Q("Radar gives x = 1000 mm, y = 1000 mm. Distance is about…", ["1000 mm", "1414 mm", "2000 mm"], 1, "√(1000² + 1000²) ≈ 1414 mm."), "Add a trail behind each blip showing the last 5 seconds of movement.");
  E("thermal-vision", Q("Why does shiny metal read the wrong temperature?", ["It's too cold", "It reflects heat from elsewhere instead of emitting its own", "The sensor is broken"], 1, "Shiny surfaces have low 'emissivity'."), "Add an alarm that flashes when anything in view goes above 60 °C.");
  E("gesture-home", Q("Why add a 'wake' gesture?", ["To save power", "So everyday movements don't trigger actions by accident", "It's required"], 1, "It's like a wake word for your hands."), "Control three different rooms by pointing in different directions before the gesture.");
  E("led-jacket", Q("Why inject power at both ends of a long strip?", ["Looks better", "To stop the far end dimming and changing colour from voltage drop", "Required by WLED"], 1, "Thin strip copper drops voltage along its length."), "Add an IMU so the jacket's lights react to your dance moves, not just the music.");
  E("heartbeat-reactor", Q("Which is a better input for 'pulse on each beat'?", ["Average BPM", "The moment each beat is detected", "Temperature"], 1, "Each beat should trigger a pulse."), "Add a 'calm down' breathing animation that plays if your heart rate stays high.");
  enrich("wrist-terminal", {
    steps: { 2: { why: "Designing the UI before wiring saves huge amounts of time, and Wokwi lets you do it for free.", lookup: ["LVGL tabview example", "LVGL rotary encoder input", "Wokwi ILI9341 ESP32"] }, 3: { why: "Adding one sensor at a time means when something breaks, you know what broke it.", lookup: ["NEO-6M GPS Arduino TinyGPS++"] } },
    quiz: [Q("Why add sensors one at a time?", ["Saves money", "So any problem is clearly caused by the last change", "Faster"], 1, "Small steps make debugging easy.")],
    challenge: "Add a 'scanner' tab that lists nearby Bluetooth and Wi-Fi devices with signal strength bars."
  });
  E("desk-companion", Q("Why keep the API key on the server, not the ESP32?", ["The ESP32 is too slow", "Anyone with the device could extract it and run up your bill", "It's required"], 1, "Secrets belong on machines you control."), "Give your companion a memory: save short notes about you that it uses in later conversations.");
  E("badge-v2", Q("Which finish keeps exposed copper art shiny?", ["HASL", "ENIG (gold)", "Bare copper"], 1, "ENIG doesn't tarnish."), "Add an infrared link so two badges can 'high-five' and swap colours.");
  E("subtitle-glasses", Q("Why show interim results straight away?", ["Lower delay: you see words as they're recognised", "More accurate", "Saves battery"], 0, "Correct them when the final text arrives."), "Add translation: show subtitles in English when someone speaks another language.");
  E("object-hud", Q("Why collect training photos with the glasses' own camera?", ["Better quality", "The model learns what that camera actually sees", "Faster training"], 1, "Different cameras produce different-looking images."), "Make the HUD tell you how many of each object it can see.");
  E("smart-visor", Q("What's the most important rule for a HUD you walk in?", ["Bright colours", "Never block your forward view", "Lots of information"], 1, "Safety first."), "Add a 'proximity warning' that flashes when someone approaches from behind, using the rear camera or radar.");
  E("led-wings", Q("Why keep the wing tips light?", ["Looks", "Weight far from the pivot needs much more torque", "Cheaper"], 1, "Torque = weight × distance."), "Add an IMU so the wings flap automatically when you jump.");
  E("cyber-mask", Q("Why keep the mic away from the speaker?", ["Looks", "To stop feedback squeal", "Saves power"], 1, "Sound looping from speaker to mic causes feedback."), "Add a 'glitch' expression that triggers randomly with a static sound.");
  E("wall-detector", Q("Metal near the coil changes…", ["The battery voltage", "The coil's inductance, and so the oscillator frequency", "Nothing"], 1, "That frequency shift is what you detect."), "Make the detector estimate how deep a stud is by comparing two plate sizes.");
  E("goth-pendant", Q("What makes a flicker look real?", ["Pure random numbers", "Mostly steady with small smoothed dips and the odd gutter", "Flashing on and off"], 1, "Real flames are mostly steady."), "Make the flicker react to breath: blow on it and it 'gutters'.");
  E("haunted-cabinet", Q("Why add a cooldown?", ["To save power", "So the haunting stays surprising rather than repeating constantly", "Required by the sensor"], 1, "Rarity makes it scarier."), "Make the haunting escalate if someone stays for more than a minute.");
  E("mourning-locket", Q("What makes a replayed heartbeat feel alive?", ["Perfectly regular timing", "The small natural variation between beats", "Bright light"], 1, "Real hearts vary slightly beat to beat."), "Store several heartbeats and choose one with a touch pattern.");
  E("gothic-chandelier", Q("Why give each candle its own state?", ["To save memory", "So they flicker independently", "Required by ESPHome"], 1, "Independent flames look real."), "Make the candles 'blow out' one by one at bedtime.");
  E("batwing-cape", Q("Why leave slack in wires across joints?", ["Looks", "So movement bends the slack, not the joints", "Saves power"], 1, "Tension at joints breaks solder."), "Make the veins pulse with your heartbeat.");
  E("crow-skull", Q("atan2(x, y) gives you…", ["Distance", "The angle to the target", "Speed"], 1, "It converts x and y into an angle."), "Make it track the person who is closest when several are in view.");
  E("fursuit-cooling", Q("Why does humidity matter for comfort?", ["It doesn't", "Humid air stops sweat cooling you", "It makes fans faster"], 1, "Sweat cools by evaporating."), "Log temperature over a whole day and graph it in Home Assistant.");
  E("emote-glove", Q("Why ESP-NOW for the glove?", ["It needs no router and is very fast", "It's encrypted", "It's long range"], 0, "Direct board-to-board links work anywhere."), "Add an 'auto blink' that pauses while you're choosing an expression.");
  E("paw-pads", Q("An FSR is a kind of…", ["Capacitor", "Variable resistor", "Diode"], 1, "Resistance drops as pressure rises."), "Make a secret squeeze pattern that unlocks a special expression.");
  E("muzzle-lights", Q("How can you ignore background music?", ["Use a threshold above the room's noise level", "Turn the LEDs down", "Use a bigger battery"], 0, "React only to sound much louder than the background."), "Colour the lights by how loud you're speaking.");
  E("animatronic-tail", Q("Why add randomness to the wag?", ["To save power", "So it looks alive rather than mechanical", "It's required"], 1, "Living things are never perfectly regular."), "Make the tail curl when you sit down.");
  E("tail-step-counter", Q("Why not save the count to flash on every step?", ["It's slow", "Flash wears out after many writes", "It's not allowed"], 1, "Save occasionally instead."), "Show a daily step goal with a celebration wag when you reach it.");
  E("status-checkin", Q("Nobody answers the question. What should the bracelet show?", ["Nothing, to save power", "Its own warning, different from every answer", "Green, because they're probably fine"], 1, "Silence means you don't know, so it needs its own signal. It must never look like OK."), "Make the bracelet ask by itself every 15 minutes until you hold it to stop.");
  E("morse-ring", Q("Why must a vibration motor have a flyback diode?", ["It's an LED", "It's a coil, so switching it off causes a voltage spike", "For speed"], 1, "Same as any motor."), "Let the ring tap out the time every hour, in Morse.");
  E("mood-clips", Q("Why broadcast the colour from one clip?", ["Faster", "So all the clips receive it at once", "Saves power"], 1, "One message, every clip."), "Add a 'mirror' mode where the clips match your phone's current wallpaper colour.");
  E("pocket-synth", Q("Going up one semitone multiplies the frequency by about…", ["1.06", "2", "1.5"], 0, "The twelfth root of 2, about 1.0595."), "Add a loop recorder: record 8 notes and play them back while you play over the top.");
  E("terrarium", Q("Why add a minimum off time for the mister?", ["Save water", "To stop it overshooting into a swamp", "Required by the module"], 1, "Humidity takes time to spread and settle."), "Add a camera that takes a daily photo, and make a growth time-lapse.");
  E("spell-gloves", Q("Why retrain with the finished glove?", ["Faster", "The sensor's position changes what the data looks like", "More spells"], 1, "Models learn the data they're given."), "Add a 'combo' spell: two gestures in a row trigger something special.");
  E("steampunk-bracer", Q("Why smooth gauge readings?", ["To save power", "So needles move gracefully instead of twitching", "Required by servos"], 1, "Real gauges have damping."), "Add a 'pressure release' button that drops the needles and plays a hiss.");
  E("prop-blaster", Q("Which states does an ammo system need?", ["READY, FIRING, EMPTY, RELOADING", "Only FIRING", "ON and OFF"], 0, "A state machine keeps it tidy."), "Add team colours so hits from your own team don't count.");
  E("dnd-sign", Q("Why is e-paper good for this?", ["Brighter", "It keeps its image with no power", "Cheaper"], 1, "Power is only used when it changes."), "Add a 'back at…' time you can set from your phone.");
  E("mood-lighting", Q("Why set a current limit in WLED?", ["Brighter colours", "To protect the power supply and wiring", "Required"], 1, "It caps the total current the strips can draw."), "Make the lights slowly fade to a sunrise at a set time.");
  E("checkin-buzzers", Q("Why acknowledge every message?", ["Faster", "So the sender always knows it arrived", "Saves power"], 1, "Reliability matters most here."), "Add a 'no reply in 20 seconds' alert that escalates.");
  E("safeword-band", Q("Why require a long press?", ["Saves power", "To prevent accidental triggers while keeping it easy to activate deliberately", "Required"], 1, "Easy on purpose, hard by accident."), "Add a self-test that runs automatically when both bands power on.");
  E("scene-timer", Q("Why use millis() for the timer?", ["It's more colourful", "So the display and buttons keep working while timing", "Required"], 1, "delay() would freeze everything."), "Add a 'pause' with a gentle reminder if it stays paused for over 5 minutes.");
  E("partner-heartrate", Q("Why show a colour instead of numbers?", ["Easier to read at a glance in dim light", "More accurate", "Saves power"], 0, "Colour is quicker to understand."), "Add a gentle buzz if the other person's heart rate rises suddenly.");
  E("time-lock-box", Q("Why save the unlock time rather than the time remaining?", ["Smaller number", "A reset can't extend or shorten the countdown", "Required"], 1, "The target time stays correct whatever happens."), "Add a log of every lock and unlock, shown on the display.");
  enrich("optic-visor", {
    steps: { 2: { why: "MOSFETs let a tiny pin drive a bright LED bar. Same skill as Step 3.", lookup: ["MOSFET LED strip PWM"] }, 3: { lookup: ["Arduino state machine sound and light"] } },
    quiz: [Q("Which way must the beam LEDs face?", ["Towards your eyes", "Outwards, away from your eyes", "Upwards"], 1, "Never shine bright LEDs into your own eyes.")],
    challenge: "Add a power meter on the side of the visor that drains with each blast and recharges slowly."
  });
  enrich("charge-card", {
    steps: {
      1: { why: "PWM (analogWrite) switches the LED on and off very fast. The longer it's on in each blink, the brighter it looks. A ramp plus random noise is how most fire, spark and energy effects are made.", lookup: ["Arduino analogWrite fade", "Arduino random flicker LED"], code: "const int LED = 9;   // must be a PWM pin (marked ~ on an Uno)\nconst int BTN = 2;\nunsigned long start = 0;\nbool charging = false;\n\nvoid setup() {\n  pinMode(LED, OUTPUT);\n  pinMode(BTN, INPUT_PULLUP);   // pressed reads LOW\n}\n\nvoid loop() {\n  if (digitalRead(BTN) == LOW && !charging) {\n    charging = true;\n    start = millis();\n  }\n  if (charging) {\n    unsigned long t = millis() - start;   // how long we've been charging\n    int base = 0;      // TODO: rise from 0 to 255 over 1500 ms (hint: map, then constrain)\n    int wobble = 0;    // TODO: a random wobble that grows as base grows\n    analogWrite(LED, constrain(base + wobble, 0, 255));\n    // TODO: when should charging stop?\n  }\n}" },
      2: { why: "A state machine means each part of the effect only has to worry about itself, and adding a new stage never breaks the others.", lookup: ["Arduino state machine enum switch", "Arduino blink without delay"] },
      3: { lookup: ["SW-200D tilt switch Arduino", "TTP223 touch sensor Arduino"], quiz: Q("Why count several tilt-switch changes before starting?", ["To save power", "A single change happens just by carrying it; a flick makes several quickly", "The switch needs it"], 1, "You're telling a deliberate flick from everyday movement.") },
      4: { why: "Light travels along inside clear acrylic, bouncing off the smooth faces. A scratch or engraving breaks that, so light escapes there and the pattern glows.", lookup: ["edge lit acrylic LED how it works", "LED filament flexible 3V"] },
      5: { why: "Battery life is just capacity divided by current: a 220 mAh coin cell at 10 mA lasts about 22 hours of glowing, if it can supply the current at all.", lookup: ["CR2032 internal resistance pulse current", "ATtiny85 sleep wake on pin change", "ATtiny412 UPDI programming"], quiz: Q("Why can a CR2032 struggle with a long LED filament?", ["It's the wrong colour", "Its internal resistance makes the voltage sag under high current", "It's AC"], 1, "Coin cells are made for small, steady currents.") }
    },
    quiz: [
      Q("Why drive the LEDs through a MOSFET instead of straight from the chip's pin?", ["It looks neater", "A pin can only supply a small current; the MOSFET switches the bigger LED current", "It makes the LEDs a different colour"], 1, "The pin just tells the MOSFET when to switch."),
      Q("Which battery would you NOT put inside a card you might bend or throw?", ["A LiPo", "Nothing; any battery is fine", "A capacitor"], 0, "A damaged LiPo can swell or catch fire.")
    ],
    challenge: "Design the card's LEDs, chip and tilt switch as a flex PCB in KiCad (Step 25), so the whole circuit is one thin sheet that fits in the core."
  });
  enrich("comm-hub", {
    steps: { 2: { why: "Sending audio as small packets is how every digital radio, phone and video call works.", lookup: ["ESP-NOW audio streaming", "audio sample rate explained"], quiz: Q("8-bit audio at 8 kHz is how many bytes per second?", ["800", "8,000", "64,000"], 1, "8,000 samples per second × 1 byte each.") }, 3: { why: "A hub gives you features like direct calls and groups, like a phone exchange.", lookup: ["message relay hub architecture"] } },
    quiz: [Q("Why can't LoRa carry live voice?", ["It's too short range", "Its data rate is too low", "It's illegal"], 1, "LoRa trades speed for range.")],
    challenge: "Add 'voicemail': the hub records a message for anyone offline and plays it when they come back."
  });
  E("flip-communicator", Q("What does a reed switch respond to?", ["Light", "A magnet", "Sound"], 1, "It closes when a magnet comes near."), "Add a 'hail' melody that plays on the person you're calling.");
  E("tap-badge", Q("How do you stop clothes brushing from triggering it?", ["Require a firm, short tap", "Use a bigger battery", "Louder speaker"], 0, "Filter by how the touch looks."), "Add 'who's calling' by playing a different chirp for each person.");
  E("team-badge", Q("Why use your own emblem?", ["It's cheaper", "Original designs are yours to share and make freely", "It's brighter"], 1, "Copying official logos can cause problems when shared publicly."), "Add a 'rally' mode where every badge flashes when the leader holds their badge for 3 seconds.");
  E("engineer-visor", Q("Why mount the camera and thermal sensor close together?", ["Cheaper", "So their views line up", "Less power"], 1, "Close sensors see nearly the same view."), "Overlay the thermal image on the camera image in the HUD.");
  enrich("robot-skull", {
    steps: { 1: { why: "Every LED needs its current limited. This is the same sum you did in your very first circuits.", lookup: ["LED resistor calculator", "Arduino analogWrite fade"] }, 3: { why: "millis() lets one program do several things at once: move the eyes, fade the LEDs and watch the sensor.", lookup: ["Arduino blink without delay", "random() Arduino"], code: "unsigned long nextMove = 0;\n\nvoid loop() {\n  if (millis() >= nextMove) {\n    int x = random(40, 140);       // a random spot to look at\n    int y = random(70, 110);\n    // TODO: move the left-right and up-down servos to x and y\n    nextMove = millis() + random(300, 2000);  // rest, then look somewhere else\n  }\n  // TODO: check the radar here. If someone is there, follow them instead.\n}" }, 4: { lookup: ["LD2450 Arduino library", "Arduino map function"], quiz: Q("Why smooth the radar position before moving the eyes?", ["It's required", "Raw readings jump about, so the eyes would twitch", "It saves power"], 1, "A little averaging gives calm, steady movement.") } },
    quiz: [Q("Why give the servos their own 5 V supply?", ["They need AC", "They draw bursts of current that can reset the board", "It's cheaper"], 1, "Join the grounds, but keep the servo current off the board's regulator.")],
    challenge: "Add a 'sleep' mode: after a minute with nobody around, the eyes dim and slowly close (tilt down), then snap awake when someone appears."
  });
  enrich("flight-goggles", {
    steps: { 2: { why: "A state machine keeps each mode separate, so adding a new mode never breaks the others. Games, menus and gadgets all work this way.", lookup: ["Arduino state machine enum switch"], code: "enum Mode { CLOCK, BATTERY, COMPASS, COUNT };\nMode mode = CLOCK;\n\nvoid loop() {\n  if (modePressed()) {\n    // TODO: move to the next mode, wrapping back to the first\n  }\n  switch (mode) {\n    case CLOCK:   drawClock();   break;\n    // TODO: a case for each mode\n  }\n}" }, 5: { why: "Gestures need a threshold and a time, or ordinary movement triggers them.", lookup: ["IMU tilt detection Arduino roll angle"] } },
    quiz: [Q("Why only read the thermal sensor when its mode is showing?", ["It's required", "To save power and time for the modes you can see", "It gets hot"], 1, "Do work only when it matters.")],
    challenge: "Add a 'night' mode that turns the whole HUD red and dim, to keep your night vision."
  });
  enrich("head-tracker", {
    steps: { 2: { why: "A gyro only knows how fast it is turning. Adding speeds up over time to get an angle is called integration, and small errors add up too.", lookup: ["gyroscope drift explained", "gyro integration angle Arduino"] }, 5: { why: "The same sensor can feel twitchy, sluggish or natural. The difference is a design choice, not a better part.", lookup: ["joystick response curve"] } },
    quiz: [Q("Why must you hold a button for head steering to work?", ["It saves power", "So letting go always gives control back to your hands", "The gyro needs it"], 1, "A control you hold down switches itself off when you let go.")],
    challenge: "Fly the same course five times by hand and five times by head, and compare your times."
  });
  enrich("goggles-flight", {
    steps: { 2: { why: "Faults are cheap on the bench and expensive in the air. Real pilots check the same list every time, however often they've flown.", lookup: ["FPV drone pre-flight checklist", "drone failsafe explained"], quiz: Q("Why do the lost-signal test with the propellers off first?", ["It saves battery", "If the motors misbehave, nothing can fly off or cut you", "The signal is stronger"], 1, "Remove the danger, then test the fault.") } },
    quiz: [Q("You fly outdoors through goggles. Who must watch the drone itself?", ["Nobody, the camera sees enough", "A person standing next to you", "Anyone in the park"], 1, "UK rules need an observer beside you who can see the drone and talk to you.")],
    challenge: "Teach your spotter to fly, then be their spotter. Which words did you wish you had agreed?"
  });
  enrich("scout-drone", {
    steps: { 1: { why: "PID control is everywhere: drones, 3D printer heaters, cruise control and robot arms.", lookup: ["PID controller explained simply", "quadcopter PID tuning"], quiz: Q("Which PID term stops wobble by reacting to how fast the error changes?", ["P", "I", "D"], 2, "D (derivative) damps quick changes.") }, 5: { why: "A fail-safe is designed for the moment things go wrong. Real products are judged on what happens when they fail.", lookup: ["Betaflight failsafe setup"] } },
    quiz: [Q("Why use a proven flight controller instead of your own code?", ["It's cheaper", "Keeping a drone stable is hard and safety-critical; build your own ideas on top", "It's the only legal way"], 1, "Stand on proven work for the hard, risky part.")],
    challenge: "Make the drone follow a coloured marker on your glove using its camera."
  });
  E("tricorder", Q("Two sensors share an I²C address. What can fix it?", ["A different address pin setting, or an I²C multiplexer", "A bigger battery", "A faster clock"], 0, "Many sensors offer an address-select pin."), "Add a 'log' mode that records a reading every minute and graphs it.");
  E("sonic-tool", Q("How do you find your TV's IR code?", ["Guess", "Point the remote at an IR receiver and read the code with the IRremote example", "Look it up on the TV"], 1, "Receive, then replay."), "Add a mode that 'scans' a room and reports Wi-Fi signal strength with rising tones.");
  enrich("hologram-projector", {
    steps: { 1: { why: "Angle and clean edges control how sharp the floating image looks.", lookup: ["Pepper's ghost pyramid template"] }, 3: { lookup: ["hologram pyramid video layout 4 views"], quiz: Q("Why must the background be black?", ["Black pixels give off no light, so nothing shows except the object", "It's brighter", "It's required by the plastic"], 0, "Only bright pixels reflect visibly.") }, 4: { why: "Combining a live camera with screen layout is the same idea as video calls and streaming overlays.", lookup: ["OpenCV rotate and place image Python", "ESP32-CAM stream to Python OpenCV"], code: "import cv2, numpy as np\n\ncap = cv2.VideoCapture(\"http://<xiao-ip>:81/stream\")   # TODO: your camera's stream URL\nS = 200                       # size of each view in pixels\n\nwhile True:\n    ok, frame = cap.read()\n    if not ok:\n        continue\n    view = cv2.resize(frame, (S, S))\n    canvas = np.zeros((3 * S, 3 * S, 3), np.uint8)   # black background\n    # TODO: place 'view' above the centre (top), and rotated copies on\n    # the left, right and bottom, each facing outwards.\n    # hint: cv2.rotate(view, cv2.ROTATE_90_CLOCKWISE)\n    cv2.imshow(\"hologram\", canvas)\n    if cv2.waitKey(1) == 27:   # Esc to quit\n        break" } },
    quiz: [Q("Is a Pepper's ghost pyramid a true hologram?", ["Yes", "No, it's a reflection illusion", "Only with a laser"], 1, "True holograms record light interference. This is a reflection.")],
    challenge: "Make the plant 'hologram' rotate slowly by itself, using a turntable recording that loops seamlessly."
  });
  E("phaser-prop", Q("How do you stop a pot jittering between two settings?", ["Add a dead zone between bands", "Use a bigger pot", "Faster loop"], 0, "A gap between bands stops flicker."), "Add a 'stun' mode that sends an IR code to make a target's lights flash.");
  E("web-shooters", Q("Why require a double tap to fire?", ["Saves power", "So making a fist doesn't fire by accident", "Louder"], 1, "Deliberate patterns avoid accidents."), "Make the shot sound pan from one wrist to the other.");
  E("light-blade", Q("Which sensor reading best detects a swing?", ["Gyroscope rotation speed", "Temperature", "Accelerometer at rest"], 0, "Swings are rotation."), "Add a 'lock-up' effect: hold the blade still after a clash for a sustained crackle.");
  E("ghost-meter", Q("Why measure a background level first?", ["To detect changes from normal", "To save power", "It's required"], 0, "Changes matter more than absolute values."), "Log 'activity' with timestamps and show the spookiest moment of the night.");
  E("proton-pack", Q("Why keep the battery low and close to your back?", ["Easier to reach", "Comfort and balance", "Shorter wires"], 1, "Weight close to your body feels lighter."), "Add an 'overheat' sequence after firing for 10 seconds, with venting sounds.");
  E("motion-tracker", Q("How should ping rate change as something approaches?", ["Slower", "Faster", "Stay the same"], 1, "Faster pings feel more urgent."), "Show direction with a pointer as well as distance.");
  E("utility-belt", Q("Why fuse each branch?", ["To make it lighter", "So a fault in one pouch can't overheat the wiring", "Required by law"], 1, "Fuses protect wiring."), "Add a battery-level indicator on the buckle.");
  E("brainwave-helmet", Q("Why smooth EEG readings heavily?", ["They're noisy", "To save battery", "They're too slow"], 0, "Raw readings jump around a lot."), "Make a two-player 'focus duel' with two headbands.");
  E("radar-sense-band", Q("Several VL53L1X sensors share one address. How do you fix it?", ["Use their shutdown pins to assign new addresses at start-up", "Use longer wires", "Use a bigger battery"], 0, "Start them one at a time and give each a new address."), "Add a 'scan' mode that sweeps vibration across your forehead to show where things are.");
  E("club-harness", Q("Why put the strip on the outside face of the strap?", ["Brighter", "Away from skin and sweat, and less flexing", "Cheaper"], 1, "Protects both you and the LEDs."), "Add a 'heartbeat' mode that pulses with your real heart rate from the fitness band.");
  E("signal-band", Q("Why avoid relying on red versus green alone?", ["They're dim", "Many colour-blind people can't tell them apart", "They use more power"], 1, "Pick colours that differ in brightness too."), "Add a pattern (steady, slow pulse) as well as colour, so the signal reads even in coloured club lighting.");
  E("fursuit-tech", Q("Why do blower fans suit a fursuit head?", ["Quieter", "They push air through tight spaces better than flat fans", "Cheaper"], 1, "They build more pressure."), "Make the eyes look towards whoever is talking, using two microphones.");
})();

// Hero armour props
(function () {
  const Q = (q, options, answer, why) => ({ q, options, answer, why });
  enrich("gem-gauntlet", {
    steps: { 3: { why: "Spotting a short, loud spike is the same idea as clap switches and gunshot detectors: look at how fast a sound starts and stops, not just how loud it is.", lookup: ["ESP32 PDM microphone", "clap detection Arduino"] } },
    quiz: [Q("What makes a snap different from talking, to a microphone?", ["It's quieter", "It's a very short, very loud spike", "It's lower pitched"], 1, "Speech is loud for a long time; a snap is over in a few milliseconds.")],
    challenge: "Give each gem a power: tap a gem's button to make the snap do something different (lights, music, a scene, a notification to your phone)."
  });
  enrich("weather-cloud", {
    steps: { 2: { why: "Almost every online service answers in JSON. Once you can read one weather reply, you can read sports scores, bus times or space weather the same way.", lookup: ["Open-Meteo API weather_code", "ArduinoJson HTTPClient"] } },
    quiz: [Q("Why check the forecast every 30 minutes, not every second?", ["The cloud would overheat", "Forecasts change slowly, and it's polite not to flood a free service", "Wi-Fi only works twice an hour"], 1, "Ask only as often as the data really changes.")],
    challenge: "Add a 'how hot will it be' mode: the cloud's base colour shifts from blue (cold) to orange (hot) with tomorrow's top temperature."
  });
  enrich("wall-ghost", {
    steps: { 5: { why: "Our brains notice patterns quickly. Randomness and rarity stop people working out the trick.", lookup: ["Arduino random randomSeed"] } },
    quiz: [Q("Why does the solenoid need a diode across it?", ["To make the knock louder", "To soak up the voltage spike when it switches off", "To slow it down"], 1, "A coil kicks back when switched off.")],
    challenge: "Make the ghost 'follow' someone: if they trigger sensors in order down the hall, the effects get closer and more frequent."
  });
  enrich("pet-tether", {
    steps: { 1: { why: "Signal strength is a quick, cheap guess at distance, but anything in the way changes it. Knowing its limits is why you then move to UWB.", lookup: ["BLE RSSI distance", "ESP32 BLE beacon"] }, 3: { lookup: ["UWB DW3000 ranging"] }, 6: { why: "Every AR marker, from games to fighter-jet HUDs, is the same trick: work out where something is relative to where you're looking, then draw it there.", lookup: ["compass calibration", "GPS bearing formula"] } },
    quiz: [Q("Why does the glasses' marker need a compass?", ["To make it brighter", "To know which way you're facing, so the marker can be placed over the pet", "To measure distance"], 1, "Bearing to the pet minus your heading gives where it is in your view.")],
    challenge: "Add a 'home' marker too, and make the tag's alert get stronger the further it goes beyond your set distance."
  });
  enrich("laser-harp", {
    quiz: [Q("MIDI note 69 is 440 Hz. What's note 81?", ["460 Hz", "880 Hz", "220 Hz"], 1, "12 notes up is one octave, which doubles the frequency.")],
    challenge: "Add a button that switches between three scales (major, minor and a spooky one of your own)."
  });
  enrich("haunted-portrait", {
    quiz: [Q("Why does smoothing make the eyes look more alive?", ["It saves power", "Real eyes glide and settle rather than teleporting", "Servos need it"], 1, "Sudden jumps look mechanical.")],
    challenge: "Make it notice two people and look from one to the other as if listening to their conversation."
  });
  enrich("pet-translator", {
    quiz: [Q("Why is the speaker on a base, not the collar?", ["Cheaper", "A voice right by its ear could startle or stress your pet", "Bluetooth needs it"], 1, "Your pet's comfort comes first.")],
    challenge: "Keep a daily log of zoomies, naps and scratches, and show it as a chart on a web page."
  });
  enrich("storm-hammer", {
    steps: { 5: { why: "Every coil (motors, relays, solenoids, electromagnets) fights being switched off with a voltage spike. The flyback diode gives that energy somewhere safe to go.", lookup: ["flyback diode MOSFET", "R503 fingerprint Arduino"] } },
    quiz: [Q("Why does the electromagnet need a diode across it?", ["To make it stronger", "To soak up the voltage spike when it's switched off", "To stop it getting warm"], 1, "Switching off a coil makes a high voltage kick that could destroy the MOSFET.")],
    challenge: "Add a 'summon' mode: press a button on your wrist and the hammer's lightning flickers faster and faster, as if it's coming to you."
  });
})();
