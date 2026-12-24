// Walkthroughs for the sci-fi prop side quests.
(function () {
  const WK = '<a href="https://wokwi.com/" target="_blank" rel="noopener">Wokwi</a>';
  const S = (t, d, c, h, w) => ({ t, do: `<p>${d}</p>`, check: c, hint: h, warn: w });

  GUIDES["comm-hub"] = {
    intro: "Build this first: every communicator talks through it at home. Outdoors, communicators talk to each other directly.",
    steps: [
      S("Send a chirp between two boards", "Pair two ESP32 boards with ESP-NOW. A button on one plays a chirp on the other.", "Press on board A, chirp on board B, every time.", "Start with a tiny message (just a number) before you try audio."),
      S("Push-to-talk voice, point to point", "While the button is held, record from the mic at 8–16 kHz, send the audio in small ESP-NOW packets, and play it on the other board.", "You can hear yourself from the other room, a little crackly but clear.", "ESP-NOW packets hold up to about 250 bytes, so split the audio into chunks and send them quickly. 8-bit samples at 8 kHz sound like a classic radio, which suits the style."),
      S("Make the hub", "Make a third board the hub: communicators send to the hub, and it relays to everyone, or to a named device for a direct call.", "Three devices: one talks, the other two hear it through the hub.", "Give every device a short name and keep a table in the hub of who's online (each device sends a 'hello' every few seconds)."),
      S("Channels and direct calls", "Add group channels (e.g. 'all', 'team') and direct calls by name. Chirp differently for each.", "A direct call only rings the person called.", "Put a 'to' field and a 'channel' field in every message, like an address on an envelope."),
      S("Outdoor mode", "When a communicator can't find the hub, switch to talking directly with ESP-NOW. Optionally add LoRa modules for long-range text pings and alerts.", "Two communicators talk across a garden or park without the hub.", "LoRa reaches much further but is far too slow for voice, so use it for short messages like 'where are you?'. ESP-NOW's long-range mode helps voice go further."),
      S("Status page", "Serve a web page from the hub showing who's online, battery levels and recent calls.", "You can see your whole network on your phone.", "For phone users to join calls too, a Raspberry Pi hub is easier, because the browser's microphone needs more processing than an ESP32 has.")
    ],
    doneWhen: "A working communicator network: push-to-talk around the house through the hub, and direct talk outdoors."
  };

  GUIDES["flip-communicator"] = { steps: [
    S("Detect the lid", "Fit a reed switch in the body and a magnet in the lid, and print 'open' and 'closed'.", "Reliable open and closed detection.", "A reed switch closes when a magnet comes near. Use INPUT_PULLUP, so you need no extra resistor."),
    S("Chirp on open", "Play the 'opening' chirp when the lid opens and a closing sound when it shuts.", "The right sound every time.", "Make your own chirp from a quick rising tone sequence, so it's yours rather than a copied sound."),
    S("Talk through the hub", "Open = start talking to the hub (or a set person). Closed = end the call. Incoming calls play an alert, and you open the lid to answer.", "Full calls work by flipping the lid.", "Reuse the push-to-talk code from the hub build. The lid becomes the talk button."),
    S("Lights and shell", "Add LEDs behind a grille that animate while talking. Design the shell in Fusion with a hinged lid.", "It looks and feels like a real prop.", "A printed living hinge breaks easily. Use a metal pin through the hinge instead.")
  ], doneWhen: "A flip communicator you open to talk and close to hang up." };

  GUIDES["tap-badge"] = { steps: [
    S("Detect a tap", "Detect a tap on the badge using a touch pin or a small button behind a flexible front.", "A tap is detected every time, and brushing against clothes doesn't trigger it.", "The ESP32-S3 has touch pins. Require a firm, short tap and ignore long contact."),
    S("Chirp and talk", "On tap: chirp, then talk until silence for 2 seconds, or until a second tap.", "Tap, chirp, talk works smoothly.", "Detect silence with the loudness code from Step 15."),
    S("Fit it in a badge", "Design your own badge shape and fit the board, speaker and battery behind it.", "A badge small and light enough to wear on your chest.", "The speaker needs a few small holes or a gap to be heard."),
    S("Magnetic mount", "Mount it with magnets through the fabric, so it doesn't damage clothes.", "Stays on while you walk.", "Keep the magnets away from the speaker's own magnet, or they'll pull on each other.")
  ], doneWhen: "A badge you tap to talk to the rest of your network." };

  GUIDES["team-badge"] = { intro: "<strong>Want exact steps?</strong> The <a href=\"team-communicator.html\">team emblem communicator build</a> has the full circuit, complete code with the why, a Wokwi prototype, and how to build the badge.", steps: [
    S("Design your emblem", "Design your own team emblem. Plan where the press button and LEDs go.", "An emblem you're proud to wear.", "An original design is yours to share and make anywhere. Make it bold and simple so it lights well."),
    S("Broadcast to the team", "Press the centre to talk to everyone on the 'team' channel of your hub.", "Pressing the emblem reaches every teammate's badge.", "Each badge just joins the 'team' channel from the hub build."),
    S("Light when someone talks", "Light the emblem in each teammate's colour when they're speaking.", "You can see who's talking at a glance.", "Send the speaker's name with each message, and look up their colour."),
    S("Make it a PCB", "Make the emblem a PCB, with LEDs behind the artwork (Badge v2 skills).", "A professional-looking emblem.", "Artwork in exposed copper with LEDs behind the solder mask glows beautifully.")
  ], doneWhen: "Team badges: press your emblem to talk to the whole team." };

  GUIDES["optic-visor"] = { intro: "Safety first: every LED faces outwards, away from your eyes, and the beam must never be bright enough to dazzle other people. This is a light effect, not a laser.", steps: [
    S("Make sure you can see", "Choose a red tinted lens you can see through comfortably, and design a visor that fits your head.", "You can walk around safely wearing it.", "Lighter red tints are easier to see through, especially indoors."),
    S("The beam effect", "Mount a bright red LED bar along the visor's front edge, facing out, behind a diffuser. Drive it with a MOSFET (Step 3).", "A strong red glow along the visor.", "PWM lets you charge up the glow, flash to full, then fade."),
    S("Charge, fire and sound", "Hidden button: humming charge-up sound with growing glow, then a blast sound with a bright flash, then cooldown.", "Light and sound feel like one effect.", "Reuse your repulsor state machine from Step 16."),
    S("Sliding lens", "Add a micro servo that slides or flips the lens up when you're not 'firing'.", "The lens moves smoothly on command.", "Make sure the moving lens can't pinch you, and that it stays still while you're walking.")
  ], doneWhen: "A visor that charges up and fires a red beam effect, with a moving lens." };

  GUIDES["engineer-visor"] = { intro: "<strong>Want exact steps?</strong> The <a href=\"smart-visor.html\">smart sensor visor build</a> adds a people radar and an AI that tells you what it sees, with full code, the why, and a Wokwi prototype.", steps: [
    S("A slatted visor you can see through", "Design a slatted visor that you can see through well. Test a cardboard version first.", "You can see well enough to walk around safely.", "Thin slats with wide gaps give the look while keeping your vision clear."),
    S("Scanning LED bar", "Add a thin LED bar along the front that sweeps side to side when scanning.", "A smooth scanning effect.", "A bright dot with a fading tail looks best."),
    S("Camera and thermal", "Add the XIAO S3 Sense camera and an MLX90640 (thermal vision build) looking forward.", "Both work while mounted on the visor.", "Mount them close together so their views line up."),
    S("HUD", "Add a small HUD in one eye (Step 28 optics) to show thermal images, distance and temperature readings.", "Readable sensor data in your view.", "Keep the HUD small and off to one side so it doesn't block where you're going.")
  ], doneWhen: "A slatted sensor visor with scanning lights, thermal view and a HUD." };

  GUIDES["robot-skull"] = { intro: "This is a 'put it all together' build: LEDs and resistors, PWM, servos, sensors and code without delay(). It's inspired by film robots, but make the skull your own design. Servos draw big bursts of current, so give them their own 5 V supply and join its ground to the board's.", steps: [
    S("Glowing eyes", "Fit two red LEDs, each with its own resistor, and fade them up with PWM like a robot powering on. Work out the resistor values yourself (Ohm's law).", "Both eyes fade up smoothly and glow evenly.", "R = (supply − LED voltage) ÷ current. Try 10 mA."),
    S("An eye that looks around", "Build or print a two-axis eye gimbal: one servo turns the eyes left and right, one tilts them up and down. Drive both from a PCA9685 servo board.", "You can point the eyes anywhere from code.", "Link both eyes to one mechanism so they always look the same way. Find each servo's safe limits before fixing it in place."),
    S("Roving eyes", "Make the eyes rove on their own: pick a random spot, move quickly, pause for a random time, repeat. Use millis(), not delay(), so the eyes, LEDs and sensors all keep working together.", "It looks alive, not like a machine on a loop.", "Real eyes jump quickly between points (saccades) and rest in between. Fast move, random pause."),
    S("Lock on and follow", "Add the LD2450 radar. When someone walks in, stop roving, flash the eyes brighter, and follow their position.", "The eyes follow you as you walk across the room.", "The radar gives an x and y position for each person. Turn x into a left-right angle with map(), and smooth it so the eyes don't twitch."),
    S("A jaw that talks", "Add a jaw servo and a DFPlayer with a few recorded lines. Open the jaw in time with the sound.", "It greets you with a line and the jaw moves as it speaks.", "Simplest way: open and close the jaw in a rhythm while a track plays. Advanced: measure the audio's loudness and open the jaw wider when it's louder."),
    S("Finish the skull", "Print the skull, paint it metallic (a black base, then silver dry-brushed on top), and hide the electronics inside.", "A finished piece that makes people jump.", "Leave a removable panel so you can get to the board and the SD card.")
  ], doneWhen: "A robot skull whose eyes rove the room, lock on to people, and talk." };

  GUIDES["flight-goggles"] = { intro: "Inspired by a winged hero's flight goggles, but your own design. The brain is the same mode-switching HUD as the <a href=\"smart-visor.html\">smart sensor visor build</a>: get that working first, then add modes. Keep the HUD small and to one side, and never wear it while cycling or driving.", steps: [
    S("Goggles you can see through", "Pick red tinted goggles that seal comfortably, and test that you can walk around safely in them. Plan where the HUD, board and battery will sit.", "You can wear them for 20 minutes without discomfort.", "Put the battery at the back of the strap to balance the weight."),
    S("A HUD with modes", "Build the HUD from Step 28 and write a state machine: each mode has its own draw() function, and a MODE button moves to the next one. Start with two simple modes: a clock and a battery meter.", "Pressing MODE flips between the screens with no flicker.", "Use an enum for the modes and a switch in loop(). This is exactly how the smart visor build does it."),
    S("Compass and speed mode", "Add an IMU with a compass and draw a heading tape across the top, like a fighter jet's HUD. Calibrate it away from metal.", "The heading follows your head as you turn.", "Smooth the reading with a little averaging, or it jitters."),
    S("Radar and thermal modes", "Add the LD2450 people radar and the MLX90640 thermal view as two more modes (both are in the smart visor build).", "Radar shows dots for people nearby; thermal shows warm shapes.", "Only update the slow sensors when their mode is showing, to save power."),
    S("Switch modes hands-free", "Add a head-tilt gesture (tilt left for back, right for next) using the IMU, so you don't need to touch the button.", "A firm tilt changes mode; normal looking around doesn't.", "Require the tilt to last about 300 ms, and ignore tilts for a second after a change."),
    S("Drone feed mode", "Add a mode that shows the live picture from your scout drone's camera (next build).", "You see what the drone sees.", "A small, low-resolution feed (e.g. 160 × 120) keeps the picture smooth.")
  ], doneWhen: "Goggles with a HUD you switch between compass, radar, thermal and drone views, by button or head tilt." };

  GUIDES["head-tracker"] = { intro: "This is the first stage of the scout drone, and nothing leaves the ground. You build a USB controller for a drone simulator, learn to fly with your hands, and then design how your head should steer.", steps: [
    S("Two thumbsticks and a sensor", "Connect two thumbsticks and an MPU6050 to the XIAO ESP32-S3. Print all four stick values and how fast the sensor is turning.", "Each number moves on its own, and the sticks read 0 when you let go.", "Sticks never rest in exactly the same place. Measure where they rest when the board starts."),
    S("Turn speed into an angle", "Add up the gyro's readings to get a heading. Leave it still for a minute and write down how far it drifts.", "Turning the sensor a quarter turn reads about 90.", "Measure the gyro's resting error for a second at the start, and take it away."),
    S("Become a game controller", "Send the four values over USB as a gamepad and check them in your computer's controller settings.", "The computer shows both sticks moving.", "Set USB Mode to USB-OTG (TinyUSB) in the Tools menu."),
    S("Fly with your hands", "Set up a simulator and practise hovering, squares and landings in the self-levelling mode.", "You can hover, circle a room and land ten times in a row.", "Small, slow stick movements. Most crashes come from pushing too far."),
    S("Design your head steering", "Decide how head angle becomes a turn, what happens when you sneeze, and how you reset straight ahead. Write down what you want before you write code.", "You can explain each choice and show it working.", "Draw a graph of stick against head angle before you change the code.")
  ], doneWhen: "You can fly a square in the simulator with your head turning the corners, and letting go of the button gives control straight back to your hands." };

  GUIDES["goggles-flight"] = { intro: "Stage 2 of the scout drone: a small ready-made drone and goggles, flown indoors. Do the <a href=\"build-head-tracker.html\">simulator stage</a> first, because crashes there are free.", steps: [
    S("Plan before you buy", "Finish the simulator stage, pick a kit under 100 g with propeller guards, and write a one-page plan for how every flight ends.", "You can say when you'll land and what your spotter will say.", "Look for what the drone does when it loses the controller. If a shop page doesn't say, read the manual."),
    S("Bench checks, propellers off", "Charge with the kit's own charger, set the video power to 25 mW, practise the off switch, then turn the controller off and see what the drone does.", "The video power is still 25 mW after a restart, and the drone notices the lost signal.", "Some kits leave the factory set well above the UK's 25 mW limit.", "Take the propellers off before you connect a battery."),
    S("Fly it by eye", "Indoors, in the mode that holds its own height: hover, fly a square and land on a sheet of paper. Then test the lost signal at knee height.", "It lands by itself when the controller goes off.", "Stand behind the drone so its left is your left."),
    S("Fly through the goggles", "Sit down, have a spotter next to you, and start with a 30 second hover.", "One lap of the room and a landing where you meant to, three times in a row.", "If the picture goes, lift the goggles and land by eye.")
  ], doneWhen: "You can fly a lap indoors through the goggles, land where you meant to, and say what the drone does if anything goes wrong." };

  GUIDES["scout-drone"] = { intro: "Safety and the law come first. In the UK the CAA sets the rules: check its current requirements (Flyer ID and Operator ID) before you fly, keep it in sight, away from people and buildings, and fit prop guards. Don't try to write your own flight controller: use a proven one (Betaflight) and build the clever parts on top.", steps: [
    S("Learn how drones stay level", "Read how a quadcopter balances: a gyro measures tilt hundreds of times a second and a PID loop adjusts each motor. Try a PID simulator online.", "You can explain what P, I and D each do.", "Get the P (how hard it pushes back) right first, then D to stop wobble, then I for drift."),
    S("Fly a ready-made tiny whoop", "Build or buy a sub-250 g tiny-whoop kit with a flight controller, bind it to your transmitter and configure it in Betaflight. Practise on a free simulator first, then fly indoors with guards.", "You can hover and land it gently.", "Crashes are normal. Tiny whoops survive them; your furniture also survives them."),
    S("Add the camera payload", "Mount the XIAO ESP32-S3 Sense on the frame, powered from the flight battery through a regulator, and stream low-resolution JPEG frames over Wi-Fi.", "A phone or laptop shows the drone's view.", "Weigh everything: every gram shortens the flight. Keep the total under the weight your rules allow."),
    S("Send it to the goggles", "Send the frames to your flight goggles (previous build) and show them in the drone feed mode.", "The goggles show the drone's view.", "ESP-NOW or a direct Wi-Fi link avoids a router. Small frames keep the delay low."),
    S("Fail-safes", "Set Betaflight's fail-safe so the drone lands if the radio link drops, and warn on low battery in the goggles.", "Switching off the transmitter makes it land gently.", "Test fail-safe with the props off first."),
    S("Launch and return (advanced)", "Add a GPS module and set up Betaflight's GPS Rescue so it can fly back to where it took off.", "In an open field, it flies back and lands near you.", "Only test this in a big empty space with plenty of satellites locked, and be ready to take over.")
  ], doneWhen: "A small scout drone that streams its camera to your goggles and lands safely if anything goes wrong." };

  GUIDES["tricorder"] = { steps: [
    S("Connect the sensors", "Connect your sensors to one I²C bus and run the scanner (Step 5).", "Every sensor's address appears.", "If two sensors share an address, check if one has an address-select pin, or use an I²C multiplexer."),
    S("Build the menu", "Make a menu on the display to choose a scan: ATMOS, LIGHT, COLOUR, RANGE, MAG, THERMAL.", "You can move through the menu with buttons.", "Prototype the whole UI in Wokwi first."),
    S("Scans with style", "For each scan, show a scanning animation and beeps, then the reading with a little graph.", "Each scan feels like a real gadget.", "A few seconds of animation before the result makes it feel more like a scan."),
    S("Flip-open shell", "Design a flip-open shell with the display in the lid and buttons in the base.", "Opens smoothly, and the sensors face forward.", "The sensors need a clear view through holes in the shell.")
  ], doneWhen: "A pocket scanner that measures the world around you with style." };

  GUIDES["sonic-tool"] = { steps: [
    S("Light and sound", "Make the tip glow and play your signature sound when the button is pressed.", "A satisfying glow and sound.", "Design your own sound: a warbling tone made by quickly changing frequency."),
    S("Learn IR codes", "Use an IR receiver to record your TV remote's power code. Then send it from an IR LED in the tip.", "The wand turns your TV off.", "Run the IRremote 'receive' example and point your TV remote at it to see the code."),
    S("Control the house", "Add a mode that triggers a Home Assistant webhook: toggle the lights or unlock a smart device.", "A wave and press toggles your lights.", "Use the webhook trigger from the gesture-controlled home build."),
    S("Scan NFC tags", "Add an NFC reader, and stick NFC tags around the house that each do something when scanned.", "Scanning a tag does something useful.", "NFC only reads at very short range, a few centimetres, so it works best at the very tip.")
  ], doneWhen: "A wand that really does things: TV, lights and NFC tags, with style." };

  Object.assign(ONLINE, {
    "comm-hub": { mode: "parts", parts: "all", note: `Needs two or more real boards, because Wokwi can't link boards together by radio. Plan your channels and message format any time.` },
    "flip-communicator": { mode: "mixed", parts: [3, 4], note: `${WK} can do the lid (use a switch) and chirps (on a buzzer), so steps 1–2 work online.` },
    "tap-badge": { mode: "mixed", parts: [2, 3, 4], note: `Practise the tap detection logic (step 1) in ${WK} with a button.` },
    "team-badge": { mode: "mixed", parts: [2, 4], note: `Design your emblem (step 1) on your computer, and test talking-light colours (step 3) in ${WK}.` },
    "optic-visor": { mode: "mixed", parts: [1, 2, 4], note: `The charge-and-fire effect (step 3) works in ${WK} with a red LED and a buzzer.` },
    "engineer-visor": { mode: "mixed", parts: [1, 3, 4], note: `The scanning bar (step 2) works in ${WK} with a NeoPixel strip.` },
    "robot-skull": { mode: "mixed", parts: [2, 4, 6], note: `The glowing eyes, the roving-eye code with servos, and the talking jaw (steps 1, 3 and 5) all work in ${WK}, using a potentiometer to pretend to be a person walking past.` },
    "flight-goggles": { mode: "mixed", parts: [1, 3, 4, 6], note: `The whole mode-switching HUD (steps 2 and 5) works in ${WK}: an ESP32, an OLED, a button and an MPU6050 stand in for the real goggles.` },
    "head-tracker": { mode: "mixed", parts: [3, 4], note: `The sticks, the sensor and your head-steering design (steps 1, 2 and 5) work in ${WK}, with a servo as a dial. The USB controller and the simulator need the real board.` },
    "goggles-flight": { mode: "mixed", parts: [2, 3, 4], note: `Planning and practice (step 1) happen on your computer, in a drone simulator. The checks and flights need the real drone.` },
    "scout-drone": { mode: "mixed", parts: [2, 3, 4, 5, 6], note: `Learn PID and practise flying on a free drone simulator first. The goggles' drone-feed screen can be mocked up in ${WK}.` },
    "tricorder": { mode: "mixed", parts: [1, 4], note: `Build the whole menu and scan animations (steps 2–3) in ${WK}, which has several of the sensors and displays.` },
    "sonic-tool": { mode: "mixed", parts: [2, 3, 4], note: `Light and sound (step 1) work in ${WK}. IR, Home Assistant and NFC need real parts.` }
  });
})();

(function () {
  const WK = '<a href="https://wokwi.com/" target="_blank" rel="noopener">Wokwi</a>';
  const TK = '<a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a>';
  const S = (t, d, c, h, w) => ({ t, do: `<p>${d}</p>`, check: c, hint: h, warn: w });

  GUIDES["hologram-projector"] = {
    intro: "It isn't a true hologram: it's the 'Pepper's ghost' illusion. A clear sheet at 45° reflects a screen, and because the sheet is see-through, the reflection appears to float in the air behind it. A four-sided pyramid lets you see it from all sides.",
    steps: [
      S("Cut the pyramid", "Cut four identical trapezoids from clear PET or thin acrylic and tape them into an upside-down pyramid (small end down). Sides at 45° work best.", "A neat pyramid that sits flat on a screen.", "For a phone: a top width of about 6 cm, a bottom of about 1 cm and a height of about 3.5 cm is a good start. Score and snap acrylic; scissors work for PET.", "Cut acrylic away from your body, and file sharp edges."),
      S("Try a ready-made video", "Put the pyramid on your phone, small end down in the centre, and play a 'hologram pyramid' video (search for one). Watch in a dim room.", "An object seems to float inside the pyramid.", "The video shows the same object four times, one facing each side. The darker the room and the blacker the background, the better it works."),
      S("Make your own 4-view layout", "Take any image or video with a black background and arrange four copies, each rotated to face one side (0°, 90°, 180°, 270°). Use a free video editor or a short Python script.", "Your own object floats in the pyramid.", "Each copy must be the same distance from the centre. If it looks upside down, flip each copy."),
      S("Live plant hologram: one camera", "Stream the XIAO ESP32-S3 Sense camera to a computer or Pi, place your plant against a black backdrop, and have a script arrange the live feed into the four views on a screen under the pyramid.", "Your live plant appears floating in the pyramid, moving as it moves.", "This shows the same side of the plant from every direction, which still looks great. A Python script with OpenCV can read the camera stream, rotate copies and place them in the four positions."),
      S("Live plant hologram: true sides", "For the real effect, show the actual front, back and sides: either use four cameras (one per side), or put the plant on a slow turntable and record one full turn, then play the four views from four points in the rotation.", "Walking round the pyramid shows different sides of the plant.", "With a turntable, the four views are just the same video started a quarter-turn apart. Lighting the plant well against black is the most important part."),
      S("Make it bigger", "Build a larger pyramid for a tablet or monitor, in a black box with the top open, for a display piece.", "A display people want to walk around.", "Block stray light from the room hitting the pyramid, which washes out the image.")
    ],
    doneWhen: "A floating 'hologram' of a live object, seen from all sides of a pyramid."
  };

  GUIDES["phaser-prop"] = { intro: "Make it obviously a prop (bright colours), and never carry it where it could be mistaken for a real weapon.", steps: [
    S("Read the setting dial", "Read a rotary switch or potentiometer and turn it into 3–5 settings, from 'stun' to 'full'. Show the setting on LEDs.", "Turning the dial changes the setting cleanly.", "With a potentiometer, split the reading into bands. Add a little dead zone between bands so it doesn't jump around."),
    S("Charge and fire", "On trigger: a short charge-up sound, then a beam flash and firing sound, with stronger light and sound at higher settings.", "Each setting looks and sounds different.", "Reuse the state machine from Step 16."),
    S("Overload effect", "If you hold the trigger at the top setting, play a rising 'overload' whine with flashing lights.", "A dramatic overload warning.", "Track how long the trigger has been held."),
    S("Build the shell", "Design a compact shell in Fusion with the dial, trigger and emitter at the front.", "Fits your hand, and the battery is easy to change.", "Design it in two halves held with screws.")
  ], doneWhen: "A hand blaster prop with settings, charge-up and an overload effect." };

  GUIDES["web-shooters"] = { steps: [
    S("Palm trigger", "Use an FSR in the palm as the trigger, with a firm double tap to 'fire', so it can't go off when you make a fist.", "Fires only on the trigger press.", "Look for two presses within about 400 ms."),
    S("Effects", "Play a 'thwip' sound and a quick flash on each shot, and count the shots.", "Every shot sounds and looks good.", "Make your own 'thwip' by recording a quick rubbing or whooshing sound and speeding it up."),
    S("Wrist gadget", "Design a slim wrist housing with a cartridge-style battery that slots in and out.", "Comfortable to wear, and the battery swaps quickly.", "Put the weight on the back of the wrist, not underneath."),
    S("Make a pair", "Build the second one. Link them so a shot counter shows the total from both wrists.", "Both wrists work, and the total adds up.", "ESP-NOW between the two wrists works well.")
  ], doneWhen: "A pair of wrist gadgets with palm triggers, sound and light." };

  GUIDES["light-blade"] = { intro: "For display and gentle light duelling. Use a thick polycarbonate tube, and never swing it at anyone's head.", steps: [
    S("Ignition animation", "Light the blade from the hilt to the tip with a rising sound, and retract it from tip to hilt.", "A smooth ignition and retraction.", "The speed of the light should match the length of the sound."),
    S("Swing sounds", "Use the IMU's gyroscope to detect swings, and play swoosh sounds that get louder with faster swings.", "Swooshes follow your swings naturally.", "Rotation speed from the gyroscope is better for swings than acceleration."),
    S("Clash detection", "Detect a sudden hit with the accelerometer, and play a clash sound with a white flash.", "Clashes trigger reliably, but swings don't.", "A clash is a very short, very large spike in acceleration."),
    S("Power and hilt", "Power the strips from protected cells with enough current for full brightness. Design a hilt with a switch and charging port.", "A full blade at full brightness without dimming.", "Two strips back to back in the tube make the blade look solid from every angle.")
  ], doneWhen: "A light-blade that ignites, hums, swooshes and clashes." };

  GUIDES["ghost-meter"] = { steps: [
    S("Detect 'activity'", "Read a magnetometer and turn changes in the magnetic field into an 'activity' level. Add the LD2410 for presence as well, if you like.", "Moving near a magnet or a running appliance raises the level.", "Measure the normal background first, then react to changes from it."),
    S("Rising wings", "Mount two servos as wings that rise as the level increases.", "Wings rise and fall smoothly with the level.", "Smooth the readings so the wings don't twitch."),
    S("Lights and sound", "Add an LED bar graph that climbs and a buzzer that clicks faster as the level rises.", "A satisfying build-up as you approach 'activity'.", "Faster clicks feel more urgent than louder ones."),
    S("Handheld shell", "Design the shell with the wings at the front and a handle below.", "Comfortable to hold, and the wings don't hit anything.", "Paint and weathering make it look like a real piece of equipment.")
  ], doneWhen: "A ghost meter that really responds to magnetic fields, with rising wings." };

  GUIDES["proton-pack"] = { steps: [
    S("Cyclotron lights", "Animate four light groups in a circle, spinning faster when powering up and when firing.", "A convincing spinning cyclotron.", "Fade each light as the next one comes on, for a smooth spin."),
    S("Power cell bar graph", "Add a bar-graph that rises and falls in a loop, and speeds up when firing.", "Bar graph and cyclotron work together.", "Use millis() so both animations run at the same time."),
    S("Sound and wand", "Add power-up, idle hum and firing sounds. Run a cable to a wand with a trigger and tip light.", "Pressing the wand trigger fires with light and sound.", "A multi-core cable with a connector at the pack lets you take the wand off."),
    S("Frame and weight", "Build the pack on a backpack frame and spread the weight well. Wear it for 30 minutes.", "Comfortable for 30 minutes.", "Keep heavy parts (battery) low and close to your back.")
  ], doneWhen: "A backpack prop with spinning lights, sound and a working wand." };

  GUIDES["motion-tracker"] = { steps: [
    S("Find the nearest target", "Read the LD2450 and find the nearest moving target's distance and angle.", "The distance number goes down as you walk towards it.", "Distance from x and y: √(x² + y²)."),
    S("Pings", "Play a ping that repeats faster and higher as the target gets closer.", "You can 'hear' someone approaching.", "Map distance to the time between pings, e.g. 1.5 s far away down to 0.1 s up close."),
    S("Screen", "Show blips on a display, with range arcs and the distance in metres.", "Blips move as people move.", "Reuse the radar-screen drawing code."),
    S("Handheld build", "Design a handheld shell with the radar facing forward.", "Works when held and pointed.", "Radar passes through plastic, but not your hand, so keep fingers off the front.")
  ], doneWhen: "A motion tracker that pings faster as things approach." };

  GUIDES["utility-belt"] = { steps: [
    S("Central power", "Put the battery in one pouch and run power to the others through small connectors.", "All pouches powered from one battery.", "Fuse each branch (Step 32 ideas) and use connectors that can't go in the wrong way."),
    S("Torch pouch", "Build a bright torch pouch with a button and two brightness levels.", "A useful torch on your belt.", "Bright LEDs get hot. Add a small heatsink and limit the current."),
    S("Grapple sound prop", "Build a launcher prop that plays a 'fire and whirr' sound with a light.", "A fun effect on demand.", "Keep it a sound and light prop, with nothing launched."),
    S("NFC and comms", "Add an NFC scanner pouch and a pouch for your communicator (team badge build).", "Several working gadgets on one belt.", "Label pouches clearly so you can find each gadget quickly.")
  ], doneWhen: "A belt of working gadgets from one battery." };

  GUIDES["brainwave-helmet"] = { intro: "Consumer EEG headbands give rough 'focus' and 'calm' estimates. Treat it as a fun light show, not a medical or mind-reading device.", steps: [
    S("Get the data", "Connect to your headband (Bluetooth) and read its focus and calm values, following its developer documentation or a library for it.", "Values change when you concentrate (e.g. mental arithmetic) and when you relax.", "Look for an Arduino or Python library for your exact headband model before buying, so you know it shares its data."),
    S("Map it to light", "Map focus to one colour and calm to another, blending across the helmet's LEDs.", "Concentrating visibly changes the lights.", "Smooth the values heavily, because EEG readings are noisy."),
    S("Build the helmet", "Fit LED strips in channels around a helmet, with the board and power bank at the back.", "Comfortable, with the headband sensor touching your forehead.", "Make sure the helmet doesn't press on the headband's sensor."),
    S("Make it a game", "Add a game: hold focus to fill the helmet with light, or relax to make it pulse slowly.", "A game other people want to try.", "A short challenge (30 seconds) works best.")
  ], doneWhen: "A helmet whose lights react to your focus and calm." };

  GUIDES["radar-sense-band"] = { intro: "A fun sensory experiment. Don't rely on it to avoid hazards.", steps: [
    S("Measure distance", "Read a VL53L1X time-of-flight sensor and print the distance in millimetres.", "Accurate distances up to about 2–3 m.", "The sensor uses an invisible infrared light beam, so very dark or shiny surfaces can read oddly."),
    S("Distance to vibration", "Drive a vibration motor (via transistor and diode) stronger as things get closer.", "You can feel a wall getting closer as you approach.", "Use PWM to set the strength. Closer = stronger, beyond 2 m = off."),
    S("Several directions", "Add 2–4 sensors and motors pointing in different directions (front, left, right, back).", "You can tell which side something is on.", "Sensors share the same I²C address by default. Use their shutdown pins to give each one a new address at start-up."),
    S("Make the band", "Fit it to a headband or wristband, with each motor on the same side as its sensor.", "Comfortable, and the directions feel natural.", "Try it in a familiar room with someone else present first.")
  ], doneWhen: "A band that lets you feel how close things are around you." };

  Object.assign(ONLINE, {
    "hologram-projector": { mode: "mixed", parts: [1, 4, 5, 6], note: "Steps 2–3 only need a phone (or tablet), clear plastic and a free video editor, so you can start today. The live camera steps need the XIAO." },
    "phaser-prop": { mode: "mixed", parts: [4], note: `Steps 1–3 work in ${WK} with a potentiometer, a button, LEDs and a buzzer.` },
    "web-shooters": { mode: "mixed", parts: [3, 4], note: `Steps 1–2 work in ${WK} with a potentiometer as the palm pad.` },
    "light-blade": { mode: "mixed", parts: [4], note: `${WK} has the MPU6050 and NeoPixels, so ignition, swing and clash logic (steps 1–3) work online, with a buzzer for sound.` },
    "ghost-meter": { mode: "mixed", parts: [4], note: `Steps 1–3 work in ${WK}, using a potentiometer in place of the magnetometer.` },
    "proton-pack": { mode: "mixed", parts: [3, 4], note: `The cyclotron and bar graph animations (steps 1–2) work in ${WK} with NeoPixels.` },
    "motion-tracker": { mode: "mixed", parts: [1, 4], note: `Pings and screen (steps 2–3) work in ${WK} with made-up target positions.` },
    "utility-belt": { mode: "mixed", parts: [1, 2, 4], note: `The grapple sound and light logic (step 3) works in ${WK}.` },
    "brainwave-helmet": { mode: "mixed", parts: [1, 3], note: `The light mapping and game (steps 2 and 4) work in ${WK}, with potentiometers in place of focus and calm.` },
    "radar-sense-band": { mode: "mixed", parts: [4], note: `${WK} has distance sensors (e.g. the HC-SR04), so you can practise steps 1–3 there, using LEDs in place of motors. ${TK} works for the transistor and motor circuit.` }
  });
})();

// Hero armour props, plus extra steps for the repulsor, helmet, blaster and wrist terminal.
(function () {
  const WK = '<a href="https://wokwi.com/" target="_blank" rel="noopener">Wokwi</a>';
  const S = (t, d, c, h, w) => ({ t, do: `<p>${d}</p>`, check: c, hint: h, warn: w });

  GUIDES["arc-reactor"].intro += ' <strong>Want exact steps?</strong> The <a href="reactor.html">chest reactor build</a> has the full circuit, complete code with the why (power-up, heartbeat, spin, colour cores, chest blast and a battery guard), a Wokwi prototype, and how to build and wear it.';

  GUIDES["gem-gauntlet"] = {
    intro: "<strong>Want exact steps?</strong> The <a href=\"gem-gauntlet.html\">Six-gem power gauntlet exact build</a> has the full circuit, complete code with the why, a Wokwi prototype, and how to build it. Fan-inspired, but design your own gauntlet and gems. The fun part is that it really does something: your snap is a smart-home trigger. Never use it to switch anything that matters for safety, such as heating or locks.",
    steps: [
      S("Six gems, one data line", "Chain six NeoPixels (one under each gem) from one pin. Give each gem its own colour and light them one at a time with a button press: 'collecting' the gems.", "Each press lights the next gem, in its own colour, with a short chime.", "Store the six colours in an array and keep a count of how many are collected. The gem number is the LED number."),
      S("The full-power surge", "When all six are lit, play a surge: all gems brighten together, flicker, then pulse in a slow wave from the thumb gem to the little finger and back.", "The surge plays once, then settles into a gentle glow.", "A wave is just each gem using the same sine wave, shifted a little in time: sin((t / 300.0) − gem × 0.8)."),
      S("Hear a snap", "Use the XIAO S3 Sense microphone. A snap is a short, very loud spike: louder than speech, and over in under 50 ms. Print the loudness and snap near it.", "Snaps are detected; talking, clapping far away and music mostly aren't.", "Look for a sudden jump above a threshold, then quiet again within 50 ms. Ignore anything for 1 second after a snap so one snap can't count twice."),
      S("Make the snap do something", "When all six gems are lit and you snap, send a web request to a Home Assistant webhook. In Home Assistant, make an automation that dims half your lights, plays a sound or starts a scene.", "Snap, and half the room goes dark.", "Home Assistant webhook triggers need no password but have a secret, long ID in the URL: treat that URL like a password. Pick 'every other light' in the automation."),
      S("A fist-clench backup", "Add a flex sensor along your middle finger as a second trigger, for noisy places where the mic can't hear a snap.", "Clenching your fist fires the same effect.", "A flex sensor is a variable resistor: use a voltage divider like the LDR in Step 5, and a threshold with a gap (hysteresis) so it doesn't flicker."),
      S("Build the gauntlet", "Cast or print translucent gems, set them in your own gauntlet design over a glove, and fit the board and battery on the back of the hand.", "You can wear it, bend your fingers, and the gems glow evenly.", "Sand the back of each gem and add a dab of white paint or a paper disc behind it: it spreads the LED into the whole gem.")
    ],
    doneWhen: "A six-gem gauntlet that lights gem by gem, surges with power, and changes your home with a snap."
  };

  GUIDES["storm-hammer"] = {
    intro: "<strong>Want exact steps?</strong> The <a href=\"storm-hammer.html\">Storm hammer exact build</a> has the full circuit, complete code with the why, a Wokwi prototype, and how to build it. A hammer prop must be light and soft enough to be safe: a hollow printed or foam head, never a real heavy hammer. Don't swing it near people. The optional electromagnet trick uses a 12 V magnet: low voltage, but read the safety notes.",
    steps: [
      S("Lightning in the head", "Line the inside of a translucent head with LEDs (a short NeoPixel strip, or white 'filament' LEDs). Write a lightning effect: random bright white flashes of random length, with a blue flicker between them.", "It looks like a storm inside the head, never like a regular pattern.", "Real lightning flashes 2–4 times in quick bursts. Use random() for the gap (50–150 ms), the number of flashes and which LEDs flash."),
      S("Raise and strike", "Add an MPU6050 in the handle. Detect two gestures: raising the hammer overhead (it points up for half a second) and a strike (a sudden big jolt).", "Raising and striking are each detected, and walking around with it isn't.", "Raised: the accelerometer axis along the handle reads about +1 g. Strike: the total acceleration jumps above about 3 g for a moment."),
      S("Thunder", "Add a DFPlayer and a speaker. Raising it plays a building rumble with a storm in the head; a strike plays a thunder crack with a huge flash.", "Light and sound feel like one effect.", "Start the flash and the sound in the same line of code. Sound travels slower than light, so a tiny 50 ms delay before the crack even feels more real."),
      S("Power in the handle", "Fit a 2-cell or 1-cell Li-ion pack and a charge port in the handle, with a switch hidden in the pommel.", "It runs a whole event and charges without opening it.", "The speaker and flashes draw big bursts of current. Add a large capacitor by the LEDs, like the chest reactor."),
      S("Optional: the 'only you can lift it' trick", "Put a 12 V electromagnet in the base of the head and a steel plate on a table. Switch the magnet with a logic-level MOSFET, with a diode across the magnet. A fingerprint sensor in the handle switches it off only for your finger.", "Nobody else can lift it off the plate. Your fingerprint releases it.", "A magnet is a coil: when you switch it off, it kicks back a high voltage spike, and the diode soaks it up (like the motor in Step 3). Make sure power failing <em>releases</em> the hammer, never traps a hand.", "Keep fingers out from between the magnet and the plate, and keep strong magnets away from anyone with a pacemaker."),
      S("Build the hammer", "Design the head and handle in Fusion, in parts that screw together, with a translucent panel for the lightning and a grille for the speaker.", "A hammer that looks heavy but is light and safe to carry.", "Print the head hollow with thin walls, and wrap the handle in leather or grip tape.")
    ],
    doneWhen: "A storm hammer that crackles with lightning and thunder when you raise it or strike."
  };

  GUIDES["weather-cloud"] = {
    intro: "<strong>Want exact steps?</strong> The <a href=\"weather-cloud.html\">Mood weather cloud exact build</a> has the full circuit, complete code with the why, a Wokwi prototype, and how to build it. Uses Open-Meteo, a free weather service that needs no account or key. Look up your town's latitude and longitude first.",
    steps: [
      S("Animate the weathers", "Hang the LED strip inside the lantern and write one animation for each weather: SUN (warm gold, slow glow), CLOUD (grey-white light drifting slowly), RAIN (blue drops running down the strands), STORM (dark blue with random lightning flashes), SNOW (white sparkles).", "A button cycles through all five, and each is obvious from across the room.", "Rain is a dot that moves down a strand and fades. Lightning is 2–4 quick random white flashes, then a pause of a few seconds."),
      S("Get the forecast", "Connect to Wi-Fi and ask Open-Meteo for tomorrow's (or the next few hours') weather code. Print it in the Serial Monitor.", "You see a weather code number that matches the forecast on your phone.", "Ask for <code>hourly=weather_code</code> for your latitude and longitude. The reply is JSON: use the ArduinoJson library to pick out the number."),
      S("Codes to moods", "Turn the weather code into one of your five animations, and fetch a fresh forecast every 30 minutes.", "The cloud shows the same weather your phone forecasts.", "Weather codes are grouped (0 clear, 1–3 cloudy, 51–67 rain, 71–77 snow, 95–99 thunderstorm). A switch statement with ranges keeps it short. Use millis() for the 30-minute timer."),
      S("Thunder", "Add a DFPlayer and a small speaker, and play a quiet rumble a moment after each lightning flash. Add a 'night' setting so it stays silent and dim after 10 pm.", "Storms flash and rumble; at night the cloud just glows softly.", "Get the time from the internet (NTP) to know when it's night."),
      S("Make it fluffy", "Glue pillow fibre fill all over a paper lantern, then hang the clear strands below for the rain.", "The light looks like it's coming from inside a real cloud.", "Pull the fibre thin in places so more light comes through: it gives the cloud depth.")
    ],
    doneWhen: "A cloud lamp that shows the real forecast: sun, cloud, rain, snow and thunderstorms."
  };

  GUIDES["wall-ghost"] = {
    intro: "<strong>Want exact steps?</strong> The <a href=\"wall-ghost.html\">Ghost in the walls exact build</a> has the full circuit, complete code with the why, a Wokwi prototype, and how to build it. Keep it fun: only haunt people who'll enjoy it, never someone who might be really frightened, and don't hide anything where people could trip or bump into it.",
    steps: [
      S("Notice someone", "Wire a PIR or LD2410 presence sensor to an ESP32 and print 'someone's here' when a person walks past.", "It reliably notices you walking past, and doesn't trigger when the room is empty.", "PIR sensors need about a minute to settle after power-up, and only see movement. The LD2410 radar notices people standing still too."),
      S("Build the knocker", "Mount a small push-pull solenoid so it taps the back of a door, a cupboard or a wall panel. Switch it with a MOSFET and put a diode across the solenoid.", "Three slow knocks, on command.", "Pulse it for about 30 ms per knock. The diode soaks up the spike when the coil switches off, like the motor in Step 3."),
      S("Give it a voice", "Add a DFPlayer and a small speaker with some whispers, sighs and creaks you've recorded yourself.", "A whisper plays from a hidden corner on command.", "Quiet sounds are creepier than loud ones. Record them close to the mic and play them back quietly."),
      S("Link the rooms", "Put each sensor and each effect on its own ESP32 and link them with ESP-NOW. When a sensor sees someone, a <em>different</em> spot answers: a knock behind them, or a whisper in the next room.", "Walking down the hall triggers something somewhere else.", "Give each board a name, and keep a list in the code of which sensor sets off which effect."),
      S("Make it feel alive", "Don't react every time. Use random(): sometimes nothing, sometimes a knock, rarely a whisper, with random delays. Add a cool-down so it can't repeat for a few minutes.", "People can't predict it, and it doesn't get annoying.", "A rare effect is far scarier than a constant one."),
      S("Hide it all", "Hide the boards in plug-in USB chargers' boxes, behind skirting boards or inside books, running from USB power banks.", "Visitors can't spot where any of it is.", "Make an 'off' switch on your phone (a web page on one of the boards) for when the fun is over.")
    ],
    doneWhen: "A room that notices people and answers with knocks and whispers from somewhere else."
  };

  GUIDES["laser-harp"] = {
    intro: "<strong>Want exact steps?</strong> The <a href=\"light-harp.html\">Light-beam harp exact build</a> has the full circuit, complete code with the why, a Wokwi prototype, and how to build it. Start with infrared break-beams: they're invisible and eye-safe. If you add visible laser beams later, use only low-power Class 2 (under 1 mW) modules, point them straight up at the ceiling, and never at eye height or at people.",
    steps: [
      S("One string", "Wire one IR break-beam pair (an emitter and a receiver facing each other). Print 'broken' when your hand goes through, and play a tone.", "Your hand in the beam plays a note; out of the beam, silence.", "The receiver's output goes LOW when the beam is broken. Use INPUT_PULLUP."),
      S("Eight strings, a real scale", "Add more beams and give each a note of a scale (for example C major: C D E F G A B C). Play the note while the beam is broken.", "You can play a simple tune.", "Store the frequencies in an array. Note n of an equal-tempered scale is 440 × 2^((n − 69) ÷ 12) Hz, where n is the MIDI note number."),
      S("Better sound", "Swap the buzzer for a MAX98357A amp and speaker, and generate a softer tone (a sine wave with a gentle fade in and out) so it sounds like an instrument.", "Notes start and stop smoothly, with no clicks.", "Clicks come from a sound starting or stopping suddenly. A 10–20 ms fade (an 'envelope') removes them."),
      S("Become a USB MIDI instrument", "Use the XIAO S3's native USB to appear as a MIDI device. Send note-on when a beam breaks and note-off when it's whole again, and play any instrument in a free synth app on your computer.", "Your computer sees a MIDI keyboard, and the harp plays real instrument sounds.", "Look up the Adafruit TinyUSB MIDI examples. Set USB Mode to TinyUSB in the Tools menu."),
      S("Height control (stretch)", "Replace one beam with a VL53L0X distance sensor pointing up: the height of your hand bends the pitch or changes the volume.", "Raising your hand changes the sound smoothly.", "The sensor gives millimetres. map() a comfortable range, like 50–400 mm, onto your effect."),
      S("Build the frame and the beam effect", "Build a frame that holds the beams in line. For visible beams, add your low-power laser modules pointing up beside each IR beam, and a little haze (a fog machine) so the light shows.", "A frame you can play standing up, with glowing strings in the haze.", "Keep every visible beam pointing upwards, above the frame, so no one can look down it.", "Never look into a laser module, even a low-power one, and keep them away from children.")
    ],
    doneWhen: "A light-beam harp that plays notes through a speaker or as a USB MIDI instrument."
  };

  GUIDES["haunted-portrait"] = {
    intro: "<strong>Want exact steps?</strong> The <a href=\"haunted-portrait.html\">Haunted portrait exact build</a> has the full circuit, complete code with the why, a Wokwi prototype, and how to build it. Use a portrait you've made or one that's out of copyright (very old paintings are), and print it yourself. The eyes are cut out and replaced by moving eyeballs behind the canvas.",
    steps: [
      S("The eye mechanism", "Print or buy two eyeballs and link them with a bar so they always look the same way. One micro servo turns them left and right; a second tilts them up and down (optional).", "Moving the servo makes both eyes look the same way, smoothly.", "Find each servo's safe limits before fixing it, so it never strains against the frame."),
      S("Find the person", "Add the LD2450 radar under the frame, facing the room. Read each person's x and y position and work out the angle to them.", "The Serial Monitor shows your angle as you walk across the room.", "angle = atan2(x, y). The robot skull and smart visor builds read this radar the same way."),
      S("Follow them", "Turn the angle into a servo position and smooth it, so the eyes glide after you instead of jumping.", "The eyes follow you across the room.", "Smoothing: each frame, move the servo 10% of the way from where it is to where it should be."),
      S("Be creepy", "If someone stands still and stares for 5 seconds, blink (a printed eyelid on a third servo, or fade the eyes dark) and let red LEDs glow in the pupils. When nobody's there, let the eyes slowly drift.", "People jump when it blinks.", "Use a state machine: IDLE, FOLLOWING, STARING. Rare events are scarier."),
      S("Hide it", "Mount the mechanism behind the canvas in a deep frame, with the radar hidden in the bottom moulding.", "From the front, nothing gives it away.", "Radar sees through thin wood and fabric, so it can hide completely. A camera can't.")
    ],
    doneWhen: "A portrait whose eyes follow people around the room, and blink if they stare back."
  };

  GUIDES["pet-tether"] = {
    intro: "<strong>Want exact steps?</strong> The <a href=\"pet-collar.html\">Pet distance collar exact build</a> has the full circuit, complete code with the why, a Wokwi prototype, and how to build it. A big one. Your pet comes first: the whole tag must be light (under about 3% of your pet's weight; for a cat, under 15 g is a good target), on a break-away collar, and the alert is a gentle buzz or light, never a shock. Get your pet used to it slowly with treats. The 'see through walls' part works like a real tracker: the glasses know the tag's distance and direction, and draw a marker where it is.",
    steps: [
      S("Rough distance with Bluetooth", "Make the collar tag send a Bluetooth beacon every second. On your phone or a second board, read its signal strength (RSSI) and print it while you walk away from the tag.", "The number falls as you walk away, even if it jumps about.", "RSSI is in dBm: −40 is very close, −90 is far. Walls, bodies and even your pet lying on the tag change it a lot, so smooth it (average the last few readings)."),
      S("Set a distance and alert", "Pick a threshold (for example 'further than about 20 m'). When the tag is past it for more than 10 seconds, light the tag's LED, buzz your phone or wristband, and (optional) give the tag a short, gentle buzz.", "Walk away from the tag: you both get an alert, and it stops when you come back.", "Use two thresholds (hysteresis), e.g. alert at −85 dBm, clear at −75 dBm, so it doesn't flicker on and off at the edge."),
      S("Accurate distance with UWB", "Swap Bluetooth for a pair of UWB (ultra-wideband) boards, one in the tag and one on you. UWB measures how long radio takes to travel, so it gives distance to within about 10 cm.", "The distance on screen matches a tape measure to within about 10–20 cm.", "Look up 'two-way ranging'. Radio travels 30 cm in a nanosecond, which is why UWB needs very precise timing chips."),
      S("Which way? Direction", "Get a direction to the tag. Either use a UWB board with two antennas (it measures the 'angle of arrival'), or, for far away, use GPS on both ends and work out the compass bearing.", "Your board prints 'pet: 14 m, 40° right'.", "Bearing between two GPS points uses atan2 on the differences in latitude and longitude. For short distances you can treat the Earth as flat."),
      S("Far mode: send its location", "Add a small GPS module and LoRa radio to the tag (or use a ready-made phone tracker tag). When it's beyond Bluetooth range, it wakes the GPS and sends its position every minute; a map page or Home Assistant shows where it is.", "Its position appears on a map when it's out of range.", "GPS is the biggest battery drain. Only turn it on when the pet is out of range, and sleep in between."),
      S("See it through walls in your glasses", "On your HUD glasses or visor, add a magnetometer (compass) so the glasses know which way you're facing. Draw a marker where the tag is: subtract your heading from the tag's bearing, and if it's in front of you, place a dot at that position on the HUD with the distance. If it's behind you, show an arrow at the edge.", "Turn your head and the marker stays over where your pet is, even behind a hedge or a wall.", "This is what 'see-through' modes in games do: they don't see through anything, they draw a marker where the radio says it is. Calibrate the compass by turning it in a figure of eight."),
      S("A radar-style view", "Add a top-down radar view to the HUD: you in the middle, your pet as a dot, with distance rings, like the smart visor's people radar.", "You can switch between the marker view and the radar view.", "Reuse the smart visor's radar drawing code: it already turns a distance and direction into a dot."),
      S("Make the tag tiny and tough", "Fit the tag into a small, rounded, splash-proof case on a break-away collar. Measure the battery life, and aim for at least a few days.", "It weighs what you planned, survives a walk in the rain, and the collar snaps open if it gets caught.", "Sleep between beacons (deep sleep on the ESP32-C6, or use the nRF52840, which sips far less power).", "Check your pet's neck regularly for rubbing, and never leave a collar on a pet that could get it stuck on something.")
    ],
    doneWhen: "A collar tag that alerts you when your pet wanders too far, sends its location when it's further away, and shows up as a marker in your glasses wherever it is."
  };

  GUIDES["pet-translator"] = {
    intro: "<strong>Want exact steps?</strong> The <a href=\"pet-translator.html\">Pet &#39;translator&#39; collar exact build</a> has the full circuit, complete code with the why, a Wokwi prototype, and how to build it. Just for fun: it guesses from movement, not your pet's thoughts. The speaker lives on a base near you or on your phone, not on the collar, so your pet isn't startled by a voice right by its ear.",
    steps: [
      S("Record movement", "Fit the motion sensor tag to the collar and log the accelerometer while your pet walks, runs, sits, lies down, shakes and scratches. Note down what it was doing and when.", "You have a few minutes of labelled movement for each activity.", "Film your pet at the same time so you can match the data to what really happened."),
      S("Simple rules first", "Write rules: a big burst of shaking = 'shake', steady fast bouncing = 'running', almost no movement = 'resting'.", "At least three activities are recognised most of the time.", "Use the total acceleration √(x² + y² + z²). Shaking has very high values for a second; resting stays close to 1 g."),
      S("Teach a small model (stretch)", "Upload your labelled data to Edge Impulse and train a small motion model (like the gesture build in Step 19), then run it on the tag.", "The model gets more activities right than your rules did.", "More varied examples beat more of the same. Record on different days."),
      S("Say something silly", "Send the activity over Bluetooth to a base with a DFPlayer and speaker (or your phone). Play a random line for each: zoomies = 'I HAVE NO BRAKES', sitting = 'I am a very good dog, treat please'.", "Your pet's antics get funny commentary.", "Record several lines per activity and pick at random, so it stays funny.")
    ],
    doneWhen: "A collar tag that recognises what your pet is up to and makes a speaker nearby say something silly about it."
  };

  // Extra steps for builds that already existed
  GUIDES["repulsor"].steps.push({
    t: "Bonus: fire with an open palm",
    do: "<p>Make the blast fire when you snap your hand open, like pushing energy out of your palm. Put flex sensors along two fingers: a relaxed or closed hand reads 'bent', and flinging your fingers straight fires.</p>",
    check: "Close your hand to charge, open it sharply to fire. Slowly opening your hand doesn't fire.",
    hint: "Fire only if the fingers go from bent to straight <em>quickly</em> (within about 200 ms). Measure how fast the reading changes, not just its value. Combine it with your palm-forward tilt so waving doesn't fire it."
  });
  GUIDES["servo-helmet"].steps.push({
    t: "Bonus: eyes that boot up and a moving visor",
    do: "<p>Make the eyes power up like a machine: a flicker, a dim glow, then full brightness just as the faceplate locks closed. Then add a small second servo that slides or flips a tinted eye visor down over the eyes, with a click sound.</p>",
    check: "Closing the faceplate plays the eye boot-up in time with the movement, and the visor moves smoothly on its own command.",
    hint: "Let the faceplate's state machine start the eye animation, so they always match. A micro servo (SG90/MG90S) is enough for a light visor, but it needs the same pinch-safe design as the faceplate."
  });
  GUIDES["prop-blaster"].steps.push(S("Bonus: real recoil kick", "Swap the vibration buzz for a small push-pull solenoid that knocks a weight inside the grip on each shot, switched by a MOSFET with a diode across it.", "Each shot gives a short, sharp kick in your hand.", "Pulse the solenoid for only 20–40 ms: long pulses make it hot and drain the battery. The diode protects the MOSFET, just like the motor in Step 3."));
  GUIDES["wrist-terminal"].steps.push({
    t: "Bonus: make it talk",
    do: "<p>Give your terminal a voice: it greets you on start-up, reads out alerts ('heart rate high', 'battery low'), and answers questions. Start with recorded phrases on the microSD card, then add an AI voice through a small server on your computer, like the <a href=\"guide.html?p=desk-companion\">desk companion</a>.</p>",
    check: "It speaks at least three alerts at the right moments, and the screen shows what it said.",
    hint: "Recorded phrases work anywhere with no internet. Keep any AI API key on the server, never on the wrist."
  });

  Object.assign(ONLINE, {
    "gem-gauntlet": { mode: "mixed", parts: [3, 4, 6], note: `The gem lights, the surge and the fist-clench trigger (steps 1, 2 and 5) work in ${WK} with NeoPixels, a button and a potentiometer for the flex sensor.` },
    "weather-cloud": { mode: "mixed", parts: [4, 5], note: `The five weather animations, the forecast download and choosing the mood (steps 1–3) all work in ${WK}, which has Wi-Fi and NeoPixels.` },
    "wall-ghost": { mode: "mixed", parts: [2, 3, 4, 6], note: `Sensing someone and the random 'alive' logic (steps 1 and 5) work in ${WK} with a PIR sensor and an LED standing in for each effect. Linking boards needs real ones.` },
    "laser-harp": { mode: "mixed", parts: [4, 6], note: `Use buttons in place of beams in ${WK} to build the notes, scale and smooth sound logic (steps 1–3); the distance sensor (step 5) is in Wokwi too.` },
    "haunted-portrait": { mode: "mixed", parts: [1, 5], note: `The follow-and-stare logic (steps 2–4) works in ${WK} with servos and a potentiometer standing in for the person's position.` },
    "pet-tether": { mode: "mixed", parts: [1, 2, 3, 4, 5, 8], note: `The HUD marker and radar views (steps 6–7) work in ${WK} with an OLED, an MPU6050-style sensor and potentiometers standing in for the pet's distance and direction. Radio and GPS need real parts.` },
    "pet-translator": { mode: "mixed", parts: [1, 3, 4], note: `Practise the activity rules (step 2) in ${WK} with an MPU6050, shaking and tilting it with the sliders.` },
    "storm-hammer": { mode: "mixed", parts: [3, 4, 5, 6], note: `The lightning effect and the raise and strike detection (steps 1–2) work in ${WK} with a NeoPixel strip and an MPU6050.` }
  });
  ONLINE["servo-helmet"].parts.push(7);
  ONLINE["prop-blaster"].parts.push(5);
  ONLINE["wrist-terminal"].parts.push(8);

  GUIDES["charge-card"] = {
    intro: "A card that 'charges up' with crackling energy when you flick it. Use your own card face design (your own suit, symbol and colours) rather than copying a film's artwork. It's a light prop: if you want to throw cards, throw a plain one, never a card with a battery in it, and never at anyone.",
    steps: [
      S("Make the charge-up glow (online)", `In ${WK}, wire an LED (with a 220 Ω resistor) to a PWM pin and a push button to another pin. When the button is pressed, make the LED rise from off to full over about 1.5 seconds, with a random flicker on top, like energy building up.`, "Press the button: the LED crackles and swells to full brightness.", "Brightness = a smooth ramp + a random wobble. Make the wobble bigger as the ramp rises, so it gets more unstable the more it charges."),
      S("Charge, hold, fade", "Turn it into a state machine: IDLE, CHARGING, CHARGED (a fast angry pulse with crackle) and FADE. Use millis() instead of delay(), and drop back to IDLE by itself after about 10 seconds.", "One press runs the whole sequence, and the board ignores the button until it's finished.", "Write down the four states and what moves you from one to the next before you write any code. Step 16's repulsor uses the same idea."),
      S("A flick or a pinch starts it", "Swap the button for a real trigger: a SW-200D tilt switch (a tiny ball that rolls and makes contact) so a flick of the wrist starts the charge, or a TTP223 touch pad under the corner where your thumb pinches.", "A deliberate flick or pinch starts the charge, but just carrying the card doesn't.", "A tilt switch chatters when it moves. Count changes in a short window (say 3 changes within 300 ms) to tell a flick from a gentle wobble. In Wokwi, a button pressed quickly stands in for it."),
      S("Choose your glow (real parts)", "On a breadboard, try two looks. 1: flexible LED filament (a thin bendy strip that lights along its length) laid round the card's edge. 2: edge-lit acrylic: a 1 mm clear acrylic card with a pattern sanded or engraved into it, lit from one edge by 2–3 small SMD LEDs. Drive the LEDs from your board through an AO3400 MOSFET.", "You've measured each option's current with your multimeter and picked the one you like.", "Engraved lines in acrylic catch the light from the edge and glow, while the smooth parts stay clear. Pink or magenta LEDs give the classic look.", "LED filament usually needs around 3 V and can draw 50–100 mA or more. Check the listing and measure before you trust a coin cell with it."),
      S("Power it from something tiny", "Work out how long a CR2032 coin cell and a slim LiPo (e.g. a 301230, about 3 mm thick) would last with your LEDs. Then move your code onto an ATtiny85 (SOIC) or ATtiny412 and put it to sleep between charges, waking it when the tilt switch moves.", "The chip sleeps using microamps, and wakes and charges up on a flick.", "Coin cells can't give big bursts of current: their voltage sags. Fine for a few SMD LEDs at a few mA, not for a long filament. Program an ATtiny85 with an Arduino as ISP, and an ATtiny412 over UPDI.", "Never bend, cut, pierce or crush a LiPo, and never put one in a card you throw or flex. Use a protected cell and a proper charger."),
      S("Build the card sandwich", "Make a card the size of a playing card (63 × 88 mm) from three layers: a front face, a core with pockets cut out for the chip, battery and wires, and a back face. Print your own card faces on thin paper or sticker film, and leave the glowing parts clear.", "It looks like a slightly thick card (2–3 mm) with nothing showing, and it lights up from inside.", "Cut the core from 1–2 mm PETG, card stock or a 3D-printed frame. Kapton tape keeps the wires flat and insulated. Put the switch or touch pad where your fingers naturally hold it."),
      S("Bigger version: brain in a glove", "For a brighter, longer show, keep only the LEDs in the card and move the brain and battery to a fingerless glove or wristband: a XIAO with an IMU detects a real flick of the wrist, and the card picks up power from two small magnets on your fingertips.", "You hold the card, flick your wrist, and it charges. Let go, and the card goes dark.", "The magnets do two jobs: they hold the card and carry the current. Mark which side is + so it can't be fitted backwards, or add a diode.")
    ],
    doneWhen: "A card that crackles into a full glow from a flick or a pinch, then fades by itself, with nothing visible from outside."
  };

  ONLINE["charge-card"] = { mode: "mixed", parts: [4, 5, 6, 7], note: `The whole charge-up effect and trigger logic (steps 1–3) work in ${WK} with an LED, a resistor and a button. The glow, power and card build need real parts.` };
})();
