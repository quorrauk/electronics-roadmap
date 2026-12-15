// Deeper guidance for Stages 3-5.
(function () {
  const Q = (q, options, answer, why) => ({ q, options, answer, why });
  const KICAD_BRIDGE = "<p>KiCad is your 'online' design space: you can design, check (ERC/DRC) and view the board in 3D with no parts at all. Moving across means ordering the boards and parts. Before you order, print the layout at 1:1 and check every footprint against a real part or its datasheet drawing.</p>";

  enrich("kicad-led-badge", {
    learn: ["Draw a schematic in KiCad", "Choose footprints that match real parts", "Lay out, route and check a PCB", "Order boards from a fab"],
    steps: {
      2: { why: "The schematic is the source of truth. KiCad copies every connection from it into the PCB, so mistakes here become mistakes in copper.", lookup: ["KiCad PWR_FLAG", "KiCad ERC errors explained"],
        quiz: Q("Why does the badge use a TLC555 instead of an NE555?", ["It's brighter", "The NE555 needs at least 4.5 V, and a coin cell gives 3 V", "It's smaller"], 1, "Always check the minimum supply voltage in the datasheet.") },
      3: { why: "A symbol is what a part does; a footprint is the copper pattern it solders to. Picking the wrong footprint is the most common first-board mistake.", lookup: ["KiCad assign footprints", "through hole resistor footprint pitch"] },
      4: { why: "Layout is where electronics meets physical design. Good placement makes routing easy.", lookup: ["KiCad custom board shape SVG", "PCB track width calculator"] },
      5: { why: "Fabs have limits on how thin and close tracks can be. DRC checks your design against them before you pay.", lookup: ["JLCPCB capabilities", "KiCad DRC"] },
      7: { why: "Gerbers are the universal format fabs use. Every board you ever order goes through this step.", lookup: ["KiCad export Gerber and drill files"] }
    },
    quiz: [
      Q("What is a footprint?", ["The schematic symbol", "The copper pads and outline a part solders to", "The part's 3D model"], 1, "Symbols are for schematics, footprints for the board."),
      Q("Which layer defines the board's shape?", ["F.Cu", "Edge.Cuts", "F.Silkscreen"], 1, "Edge.Cuts tells the fab where to cut.")
    ],
    bridge: KICAD_BRIDGE,
    challenge: "Design a second badge with two LEDs that blink alternately, using only one 555. Work out how from the 555's output behaviour."
  });

  enrich("smd-breakout", {
    learn: ["Design with surface-mount parts", "Use ground planes and decoupling", "Reflow solder with paste and a stencil"],
    steps: {
      3: { why: "Decoupling capacitors supply quick bursts of current right next to a chip, keeping its power steady.", lookup: ["decoupling capacitor placement", "Qwiic connector pinout"],
        quiz: Q("Where should a decoupling capacitor go?", ["Anywhere on the board", "As close as possible to the chip's power pin", "Next to the connector"], 1, "Short paths mean it can react quickly to the chip's needs.") },
      4: { why: "A ground plane gives every part a short, low-noise return path and makes routing simpler.", lookup: ["PCB ground plane why", "KiCad zone fill"] },
      6: { why: "Reflow is how factories solder millions of boards. Doing it yourself unlocks tiny parts.", lookup: ["solder paste stencil technique", "hotplate reflow PCB"] }
    },
    quiz: [Q("Why cut slots around a temperature sensor on a PCB?", ["To save weight", "To stop heat from other parts travelling through the board to it", "For mounting"], 1, "FR4 conducts heat. Slots isolate the sensor.")],
    bridge: KICAD_BRIDGE,
    challenge: "Add a second sensor of your choice to the board, keeping it chainable over Qwiic."
  });

  enrich("led-cuffs", {
    steps: {
      2: { why: "Turning a waveform into one 'loudness' number is the basis of every sound-reactive project.", lookup: ["RMS audio level Arduino", "I2S microphone ESP32"],
        quiz: Q("Why can't you just average the raw audio samples?", ["They're too big", "They swing above and below zero, so they average to about zero", "It's too slow"], 1, "Average the distance from zero (absolute value or RMS) instead.") },
      4: { why: "An FFT lets you react to bass and treble separately, which looks much more musical.", lookup: ["FFT explained simply", "arduinoFFT example"] }
    },
    quiz: [Q("Rise fast, fall slowly. Why does that look good?", ["It saves power", "It matches how we perceive beats: a sharp hit and a fading decay", "It's random"], 1, "It mimics how sound decays naturally.")],
    bridge: "<p>Wokwi has no microphone, so test your LED logic with a potentiometer as 'loudness' online. On the real XIAO Sense, start with the Seeed microphone example, then replace the potentiometer reading with your loudness value.</p>",
    challenge: "Make the cuff detect the beat (not just loudness) and flash on each beat."
  });

  enrich("repulsor", {
    steps: {
      3: { why: "Drawing the states first stops your code becoming a tangle of if statements.", lookup: ["finite state machine diagram"] },
      4: { why: "Non-blocking code lets the light, sound and sensor run together, which makes props feel responsive.", lookup: ["Arduino switch case state machine millis"],
        code: "enum State { IDLE, CHARGING, READY, FIRING, COOLDOWN };\nState state = IDLE;\nunsigned long since = 0;\n\nvoid enter(State s) { state = s; since = millis(); }\n\nvoid loop() {\n  bool raised = false;   // TODO: read your flex sensor or IMU\n  unsigned long t = millis() - since;\n  switch (state) {\n    case IDLE:\n      if (raised) enter(CHARGING);\n      break;\n    case CHARGING:\n      // TODO: brighten the LED over 1.5 s\n      // TODO: if the hand drops, go back to IDLE\n      // TODO: after 1.5 s, go to READY\n      break;\n    // TODO: READY, FIRING, COOLDOWN\n  }\n}" }
    },
    quiz: [Q("Why store the time you entered each state?", ["To measure how long you've been in that state without blocking", "To save memory", "For the sound module"], 0, "millis() − since gives time in the current state.")],
    bridge: "<p>Your Wokwi state machine copies across unchanged. On the real glove, re-tune the sensor thresholds, because a real flex sensor or IMU on your hand reads differently from a simulated one.</p>",
    challenge: "Add a 'double tap' trigger that fires a bigger blast, and a cooldown that grows if you fire too often."
  });

  enrich("esp32-devboard", {
    steps: {
      2: { why: "Without the CC resistors, USB-C chargers won't supply power. It's the most common USB-C design mistake.", lookup: ["USB-C CC resistor 5.1k sink"],
        quiz: Q("What do 5.1 kΩ resistors on CC1 and CC2 tell a charger?", ["'I'm a device; please give me 5 V'", "'Charge fast'", "Nothing"], 0, "They identify the board as a power sink.") },
      3: { why: "Wi-Fi bursts draw big current spikes. An undersized regulator causes random resets that are hard to debug.", lookup: ["ESP32 peak current Wi-Fi", "load sharing circuit LiPo"] },
      5: { why: "Copper near the antenna blocks the radio. Respecting the keep-out area is the difference between good and terrible Wi-Fi.", lookup: ["ESP32 module antenna keep out", "USB differential pair routing KiCad"] },
      7: { why: "Bringing up in stages means when something fails, you know exactly which stage broke.", lookup: ["PCB bring-up checklist"] }
    },
    quiz: [Q("Your new board resets whenever Wi-Fi connects. Most likely?", ["Bad code", "The regulator can't supply the current spike", "Wrong USB cable"], 1, "Check the regulator's current rating and its capacitors.")],
    bridge: KICAD_BRIDGE,
    challenge: "Add a battery fuel-gauge chip to your design and show the battery percentage over Wi-Fi."
  });

  enrich("energy-monitor", {
    steps: {
      1: { why: "Knowing how a CT works stops you making the most common mistake: clamping the whole cable and reading zero.", lookup: ["current transformer how it works"] },
      4: { why: "Calibration turns 'roughly right' into numbers you can trust and act on.", lookup: ["CT clamp calibration ESPHome"] }
    },
    quiz: [Q("A clamp around the whole cable (live and neutral) reads…", ["Double", "About zero", "The same"], 1, "Equal and opposite currents cancel their magnetic fields.")],
    bridge: "<p>Real parts only, and safety comes first. Never open your consumer unit.</p>",
    challenge: "Detect when the oven is left on for over 2 hours and send a reminder."
  });

  enrich("gesture-ml", {
    steps: {
      2: { why: "A model is only as good as its data. Varied, balanced samples matter more than clever settings.", lookup: ["Edge Impulse data forwarder", "machine learning training data balance"] },
      3: { why: "Spectral features summarise motion (how fast, how strong) so a small model can learn from them.", lookup: ["Edge Impulse spectral analysis", "neural network classifier explained"] },
      4: { why: "Testing on unseen data is the only honest measure of a model.", lookup: ["overfitting explained"],
        quiz: Q("98% accuracy on training data, 60% on new data. This is…", ["Great", "Overfitting: the model memorised rather than learned", "Underfitting"], 1, "Collect more varied data, or simplify the model.") },
      5: { why: "Running the model on the board itself means instant responses, no internet and full privacy.", lookup: ["Edge Impulse Arduino library deploy"] }
    },
    quiz: [Q("Why include an 'idle' class?", ["It's required", "So normal movement isn't forced into one of your gestures", "To save memory"], 1, "Without idle, the model always picks a gesture.")],
    bridge: "<p>Train with your phone online, then collect a fresh set with the real IMU, mounted where it will be used. Models trained on phone data won't transfer perfectly to a sensor on your wrist.</p>",
    challenge: "Add a fifth gesture of your own design, and get the overall accuracy back above 85%."
  });

  enrich("fitness-band", {
    steps: {
      1: { why: "Optical heart-rate sensing (how smartwatches work) shines light into skin and watches the blood pulse.", lookup: ["PPG heart rate sensor how it works", "MAX30102 Arduino"] },
      2: { why: "Step counting is peak detection, a technique you'll use for beats, gestures and vibrations.", lookup: ["pedometer algorithm accelerometer"] },
      4: { why: "Standard Bluetooth profiles mean any app can use your device, not just your own.", lookup: ["BLE heart rate service 0x180D", "heart rate measurement characteristic format"],
        quiz: Q("Why use the standard Heart Rate Service UUID?", ["It's faster", "So existing fitness apps understand your device", "It's required by law"], 1, "Standard UUIDs are a shared language between devices.") }
    },
    quiz: [Q("The biggest power users in a smartwatch are usually…", ["The microcontroller", "The screen backlight and the radio", "The heart rate sensor"], 1, "Switch them off when not needed.")],
    bridge: "<p>Wokwi lets you build the step counter and screens. The heart-rate sensor and Bluetooth need real parts.</p>",
    challenge: "Detect when you've been sitting still for an hour and buzz a reminder to move."
  });

  enrich("servo-helmet", {
    steps: {
      2: { why: "Too little torque and the servo stalls, overheats and draws huge current. Engineers always check with a margin.", lookup: ["servo torque calculation kg cm"],
        quiz: Q("Faceplate weighs 200 g, centre of mass 5 cm from the hinge. Torque needed (before margin)?", ["1 kg·cm", "10 kg·cm", "0.04 kg·cm"], 0, "0.2 kg × 5 cm = 1 kg·cm. With 2× margin, choose a servo rated over 2 kg·cm.") },
      3: { why: "Servo current spikes are the number one cause of random resets in props.", lookup: ["UBEC servo power", "servo stall current"] },
      4: { why: "Soft limits protect the mechanism and your face if something goes wrong.", lookup: ["servo detach to stop jitter"] }
    },
    quiz: [Q("Why must you be able to open the helmet by hand?", ["Looks", "Safety if the power or code fails", "Speed"], 1, "Never depend on electronics to free your face.")],
    bridge: "<p>Test the motion code in Wokwi, then on the real servos with the faceplate <em>removed</em>. Only fit the faceplate once the limits are set correctly.</p>",
    challenge: "Make the faceplate close automatically when you nod twice, using the IMU."
  });

  enrich("wake-word", {
    steps: {
      2: { why: "On-device wake words mean the microphone isn't streaming to anyone until you say the word.", lookup: ["ESPHome micro_wake_word", "ESPHome voice assistant ESP32-S3"] },
      3: { why: "Every wake word system trades missed detections against false triggers. Measuring both is how you tune it.", lookup: ["false accept false reject rate"],
        quiz: Q("Raising the detection cutoff gives…", ["More false triggers", "Fewer false triggers but more missed words", "No change"], 1, "Stricter means fewer false alarms, but more misses.") }
    },
    quiz: [Q("Why does on-chip wake word detection help privacy?", ["It's encrypted", "Audio isn't sent anywhere until the wake word is heard", "It's quieter"], 1, "Only after waking does audio go to the speech pipeline.")],
    bridge: "<p>Real parts only: wake words need a real microphone. Write and validate the ESPHome YAML while you wait.</p>",
    challenge: "Add a second wake word that does something different (e.g. one for the house, one for your helmet)."
  });

  enrich("notify-glasses", {
    steps: { 3: { why: "Going direct to the phone over BLE means the glasses work anywhere, with very little power.", lookup: ["Apple ANCS explained", "Adafruit Bluefruit nRF52 ANCS example", "Gadgetbridge"] } },
    quiz: [Q("Why put the battery on the opposite arm to the board?", ["Shorter wires", "Balance, so the glasses sit level", "Better Bluetooth"], 1, "Weight balance makes them wearable for a full day.")],
    bridge: "<p>Plan the layout in Fusion first, including weight. Then prototype on a breadboard before shrinking it down.</p>",
    challenge: "Give each app its own blink pattern, and add 'do not disturb' hours."
  });

  enrich("vision-pi", {
    steps: {
      2: { why: "Running a known demo first proves your hardware works before you write your own code.", lookup: ["Raspberry Pi AI camera object detection", "Raspberry Pi AI HAT+ getting started"] },
      4: { why: "MQTT is the common language between your devices and Home Assistant.", lookup: ["MQTT explained", "paho-mqtt publish example", "Home Assistant MQTT binary sensor"],
        code: "import paho.mqtt.client as mqtt\n\nclient = mqtt.Client()\nclient.username_pw_set(\"user\", \"password\")   # TODO: your Mosquitto login\nclient.connect(\"homeassistant.local\", 1883)\n\nlast = None\ndef report(person_seen):\n    global last\n    # TODO: only publish when the value CHANGES (not every frame)\n    # client.publish(\"camera/porch/person\", \"ON\" or \"OFF\", retain=True)\n    pass" }
    },
    quiz: [Q("Why publish only when the state changes?", ["To avoid flooding the network and Home Assistant with repeated messages", "MQTT requires it", "It's faster"], 0, "Change-only updates keep everything efficient and readable.")],
    bridge: "<p>You can try YOLO on your own computer first with a webcam, using the same Python ideas. Moving to the Pi mostly changes the camera code and speed.</p>",
    challenge: "Count how many times a person passes the camera each day and graph it in Home Assistant."
  });

  enrich("flex-pcb", { quiz: [Q("Why no vias in a bend area?", ["They look bad", "They crack when the board flexes", "Fabs don't allow vias at all"], 1, "Plated holes are rigid points that crack under bending.")], bridge: KICAD_BRIDGE, challenge: "Design a flex board that wraps around a 20 mm tube with LEDs on the outside." });

  enrich("custom-ha-pcb", { quiz: [Q("Why write requirements before designing?", ["It's required by fabs", "So you can check the finished design against clear goals and avoid endless feature creep", "To get a discount"], 1, "Requirements make 'done' measurable.")], bridge: KICAD_BRIDGE, challenge: "Design the board so it can be powered either from USB-C or a 5 V wall-box cable, selected automatically." });

  enrich("smartwatch", { quiz: [Q("Why prototype the UI in a PC simulator?", ["It's prettier", "It's much faster to try changes than uploading to the device each time", "The watch can't run LVGL"], 1, "Fast iteration makes better designs.")], bridge: "<p>Build the UI in the LVGL simulator, then move it to the real display. Expect to resize fonts and spacing, because real screens look smaller than on a monitor.</p>", challenge: "Add a stopwatch app and a 'find my phone' button." });

  enrich("hud-glasses", { quiz: [Q("Why must HUD text be mirrored?", ["Style", "The beam-splitter reflection flips the image", "The display is upside down"], 1, "A single reflection reverses left and right.")], bridge: "<p>Optics can't be simulated here: you'll learn most by trying different distances by hand with real parts.</p>", challenge: "Show turn-by-turn arrows from your phone's maps app." });

  enrich("hud-helmet", { quiz: [Q("Why limit the camera resolution on a Pi Zero 2 W?", ["Better colours", "Less heat and smoother frame rates", "It's required"], 1, "Lower resolution means less processing.")], bridge: "<p>Develop the overlay code on any computer with a webcam using Python and OpenCV, then move it to the Pi.</p>", challenge: "Add a 'night mode' that boosts brightness and turns the overlay red." });

  enrich("local-assistant", {
    steps: { 3: { why: "A local language model means your conversations never leave your house.", lookup: ["Ollama Home Assistant integration", "choosing an Ollama model RAM"] } },
    quiz: [Q("What usually limits which local AI model you can run?", ["Internet speed", "Your computer's RAM (and GPU memory)", "The microphone"], 1, "Models must fit in memory.")],
    bridge: "<p>Try Ollama on your own computer first, typing questions to it, before connecting it to Home Assistant and voice.</p>",
    challenge: "Give your assistant a 'morning briefing' command that reads the weather, calendar and any open windows."
  });

  enrich("ai-glasses", { quiz: [Q("Why resize photos before sending them to the AI?", ["Better quality", "Faster and cheaper, and the model doesn't need many pixels", "Required by Wi-Fi"], 1, "Smaller images are quicker to send and process.")], bridge: "<p>Build and test the server on your computer with photos from your phone. Only then point the glasses' camera at it.</p>", challenge: "Add a 'remember this' mode that saves a photo and description to a diary page." });

  enrich("suit-network", { quiz: [Q("Why send higher voltage through the harness and convert locally?", ["Brighter LEDs", "Lower current, so thinner and lighter wires", "Easier to fuse"], 1, "Power = voltage × current: more volts means fewer amps for the same power.")], bridge: "<p>Test ESP-NOW messaging between two bare boards on the desk before putting anything in the suit.</p>", challenge: "Add a 'diagnostics' mode that checks every part of the suit and reports any that don't reply." });
})();
