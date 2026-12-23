// Walkthroughs for the goth, furry, "more fun" and adult lifestyle side quests.
(function () {
  const L = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
  const TK = L("https://www.tinkercad.com/circuits", "Tinkercad Circuits");
  const WK = L("https://wokwi.com/", "Wokwi");
  const S = (t, d, c, h, w) => ({ t, do: `<p>${d}</p>`, check: c, hint: h, warn: w });

  /* ---------------- Goth ---------------- */
  GUIDES["haunted-cabinet"] = { steps: [
    S("Sense a visitor", "Connect a PIR or LD2410 presence sensor and print when someone approaches.", "The board reliably notices you walking up, and not much else.", "A PIR needs movement and can take a minute to settle after power-up. The LD2410 also notices people standing still."),
    S("Candles that flicker", "Add flame-effect LEDs (WS2812) inside the cabinet with a natural flicker (reuse the jewellery flicker code).", "Convincing candlelight.", "Give each candle its own random timing so they don't flicker in sync."),
    S("Whispers", "Record or find creepy whisper and creak sounds, put them on a microSD card, and play a random one with the DFPlayer when someone approaches.", "A different whisper plays each time.", "Quiet sounds are creepier than loud ones. Keep the volume low."),
    S("Choreograph the haunting", "Write a sequence: lights dim, a pause, a whisper, a single candle flares, then everything returns to calm. Add a cooldown so it doesn't repeat constantly.", "The whole sequence feels deliberate and spooky.", "A state machine (Step 16) keeps sequences tidy. Silence before a sound makes it much more effective."),
    S("Hide everything", "Hide the electronics in a false bottom or behind objects, with the sensor peeking out discreetly.", "Visitors can't see how it works.", "A sensor behind thin fabric or a small hole in a carving is nearly invisible.")
  ], doneWhen: "A cabinet that reacts to visitors with flickering light and whispers." };

  GUIDES["mourning-locket"] = { intro: "A sentimental piece. Recording someone's heartbeat is a lovely keepsake, but always ask first.", steps: [
    S("Record a heartbeat", "With the MAX30102 (Step 20 code), record the times between beats for about 30 seconds. Save them as a list of numbers.", "A list of beat intervals, roughly 600–1000 ms each.", "You only need the timing between beats, not the full waveform. Copy the numbers from the Serial Monitor."),
    S("Replay it as light", "Store the list in the locket's code and pulse an LED to it: a quick double 'lub-dub' glow on each beat.", "The glow feels like a real heartbeat, not a metronome.", "A real heartbeat is two close pulses, the second softer. The small variations between beats are what make it feel alive."),
    S("Touch to play", "Use a touch pin or a tiny button so a touch plays the heartbeat for 30 seconds, then sleeps.", "A touch starts the heartbeat, and it fades to sleep afterwards.", "Deep sleep with wake-on-touch keeps the battery going for weeks."),
    S("Fit it in the locket", "Fit the LED, board and battery into the locket, with the glow shining through a photo, glass or engraved panel.", "Closed, it looks like an ordinary locket.", "Hollow lockets are tiny. A thin LiPo and a bare board (no headers) are the only way it fits.")
  ], doneWhen: "A locket that glows with a heartbeat that means something to you." };

  GUIDES["gothic-chandelier"] = { steps: [
    S("Plan candles and power", "Count your candles (one LED each) and work out the power and wiring from the board to each candle.", "A wiring plan and power budget.", "WS2812 LEDs can be chained, so one data wire runs from candle to candle along the arms."),
    S("Make independent flames", "Write a flicker effect where every candle flickers on its own. Add a 'gust of wind' effect where all of them dip briefly together.", "Each candle looks alive, and the gust makes you look round.", "Give each candle its own state (brightness, target, speed) in an array."),
    S("Home Assistant control", "Run it with ESPHome so you can dim it and switch effects from Home Assistant.", "Dimming and effects work from your phone.", "ESPHome's addressable light component has a flicker effect to start from, and you can write your own with a lambda."),
    S("Build the chandelier", "Make or modify a chandelier frame, fit candle tubes, run wires inside the arms, and finish it in black or iron-look paint.", "It looks like a real candle chandelier.", "Warm white and amber flames look more real than pure yellow.", "If you hang it from a ceiling, use a proper fixing that can hold well over its weight.")
  ], doneWhen: "A dramatic chandelier full of flickering candles, controlled from your phone." };

  GUIDES["batwing-cape"] = { steps: [
    S("Design the wings", "Design bat-wing ribs that attach to your arms or a shoulder frame, so the cape spreads when you raise your arms.", "A cape that opens into wing shape.", "Plastic boning or thin fibreglass rods are light and springy."),
    S("Lay out the veins", "Plan glowing 'veins' along the ribs and branching across the fabric, using side-glow fibre optic or thin LED strip.", "A layout sketch with LED lengths.", "Side-glow fibre is fed by a single LED at one end, so fewer electronics are needed."),
    S("Pulse and react", "Program a slow pulsing glow, plus a sound-reactive mode (Step 15 code) for music.", "Two modes that look great in the dark.", "A pulse that travels outwards along the veins looks like blood flowing."),
    S("Make it wearable", "Mount the board and power bank at the neck or a belt, with flexible wiring along the ribs.", "You can move, raise your arms and walk without damage.", "Leave slack in every wire that crosses a joint.")
  ], doneWhen: "A bat-wing cape with veins that pulse and glow." };

  GUIDES["crow-skull"] = { steps: [
    S("Find people", "Read the LD2450 radar (or two PIRs, left and right) and work out which direction a person is in.", "You get an angle (or left/right) that follows you as you walk.", "The angle from the radar's x and y: angle = atan2(x, y)."),
    S("Turn the head", "Mount the skull on a servo and turn it towards the person, slowly and smoothly.", "The skull follows you across the room.", "Real birds move in quick little jerks, then hold still. Try that instead of a smooth turn."),
    S("Glowing eyes", "Add red eyes that brighten when it's watching someone and dim when the room is empty.", "The eyes 'wake up' as you approach.", "Fade the eyes rather than switching them, which is much creepier."),
    S("Add a caw", "Occasionally play a caw sound (DFPlayer) when someone stops in front of it.", "It caws at the right moment, not constantly.", "A random chance plus a cooldown keeps it surprising.")
  ], doneWhen: "A crow skull that watches people walk by, with glowing eyes and the occasional caw." };

  /* ---------------- Furry ---------------- */
  GUIDES["fursuit-cooling"] = { steps: [
    S("Measure the heat", "Put an SHT40 inside the head and log temperature and humidity while you wear it for 20 minutes.", "A record of how hot and humid it gets.", "Humidity matters as much as temperature: humid air stops sweat cooling you."),
    S("Fans with speed control", "Drive two blower fans through a MOSFET with PWM (Step 3), so you can set their speed.", "Speed changes smoothly from quiet to full.", "Some fans won't start at very low PWM. Find the minimum that reliably spins."),
    S("Automatic cooling", "Make fan speed rise automatically with temperature and humidity.", "The fans speed up as the head warms, with no input from you.", "Start with a simple rule: below 25 °C slow, above 32 °C full, and a straight line in between."),
    S("Overheat alert", "Add a vibration motor that buzzes if it gets too hot, and send a warning to your phone or handler.", "Too hot = a buzz you can't miss.", "Feeling unwell beats any reading: take the head off if you feel dizzy or sick, whatever the sensor says.")
  ], doneWhen: "A fursuit head that cools itself and warns you before you overheat." };

  GUIDES["emote-glove"] = { steps: [
    S("Drive the face panel", "Get the LED matrix showing simple faces: happy, angry, sleepy, love-hearts.", "Four clear expressions on the panel.", "Draw faces on squared paper first, then turn each into an array of pixels."),
    S("Hide buttons in the glove", "Sew small buttons into the glove where your fingertips can press them through the paw.", "You can press each button without looking.", "Thumb-to-finger presses are easiest. Put buttons on the side of the fingers."),
    S("Link glove and head wirelessly", "Use ESP-NOW to send the button number from the glove board to the head board.", "Pressing a glove button changes the face within a fraction of a second.", "ESP-NOW needs no router. Each board needs the other's MAC address."),
    S("Animate the expressions", "Add blinking, transitions between faces, and an idle animation.", "Expressions feel alive, not like still images.", "Random blinking every few seconds brings any face to life.")
  ], doneWhen: "A face panel you control with hidden buttons in your paw." };

  GUIDES["paw-pads"] = { steps: [
    S("Read a force sensor", "Wire an FSR as a voltage divider (like the LDR in Step 5) and print its readings as you press.", "The reading changes smoothly with pressure.", "Try different fixed resistors in the divider to get the best range for a gentle squeeze."),
    S("Detect a 'boop'", "Turn the reading into events: a light tap, a firm squeeze, and a long hold.", "Each kind of press is recognised separately.", "Track how long the reading stays above the threshold."),
    S("Add sounds", "Play a squeak or boop sound for each pad (DFPlayer or a piezo).", "Squeezing a pad squeaks.", "Different pads with different sounds feel playful."),
    S("Fit into the paws", "Fit the FSRs under the paw pads, with thin wires to a small board at the wrist.", "Pads still feel soft, and sensors work through them.", "Place a small hard disc on top of each FSR to spread the pressure evenly.")
  ], doneWhen: "Paw pads that squeak and work as hidden controls." };

  GUIDES["muzzle-lights"] = { steps: [
    S("Get loudness from the mic", "Use your Step 15 code to measure voice loudness with the XIAO S3 Sense.", "The number jumps when you talk and drops when you stop.", "Your own voice is very close to the mic inside a head, so turn the gain down."),
    S("Light the muzzle", "Map loudness to brightness on LEDs around the muzzle.", "The muzzle lights up as you talk.", "Smooth it so it follows syllables but doesn't flicker on every tiny sound."),
    S("Ignore background noise", "Make it react to your voice but not music from the convention hall.", "Loud background noise doesn't set it off.", "Set a threshold above the room noise, or measure the background level and react only to sounds much louder than it."),
    S("Fit into the head", "Fit the LEDs behind thin fabric or mesh in the muzzle, with the board and battery in the head.", "It looks good in daylight and dark rooms.", "Diffuse the LEDs so they glow rather than show as dots.")
  ], doneWhen: "A muzzle that lights up as your character speaks." };

  GUIDES["animatronic-tail"] = { steps: [
    S("Build the tail mechanism", "Build a tail spine (printed segments or a cable-driven spine) that a servo can wag. Test it by hand first.", "The tail swings freely and looks natural.", "A cable-driven spine, where the servo pulls two cables, gives a much more natural curve than a rigid tail on a servo."),
    S("Ears on servos", "Add a micro servo to each ear (from the fursuit tech build) with perk, droop and twitch positions.", "Ears move between positions smoothly.", "Ear servos only need a small range of movement."),
    S("Read your mood from motion", "Use the IMU to tell standing still, walking and bouncing apart, either with simple rules or a Step 19 model.", "The board correctly says what you're doing.", "How much the acceleration changes over a second is a good measure of activity."),
    S("Map moods to motion", "Still = slow, occasional wag and relaxed ears. Walking = steady wag. Bouncing = fast wag and perked ears.", "The tail and ears react to how you move.", "Add a little randomness so it doesn't look mechanical."),
    S("Power and wear-test", "Power it from a 2S pack via a UBEC or a power bank. Wear it for an hour.", "An hour of wagging without resets or loose parts.", "Tail servos work hard. Make sure they're not straining, by checking if they get hot.")
  ], doneWhen: "A tail and ears that react to how you move." };

  GUIDES["tail-step-counter"] = { steps: [
    S("Count steps", "Use your step-counting code from Step 20 with the MPU6050 worn at your hip.", "Your count is within about 10% over 100 steps.", "Hip-worn sensors see a clear bump with each step."),
    S("Wag with each step", "Wag the tail once on each step, alternating left and right.", "The tail swings in time with your walking.", "Trigger the wag from the step detection directly, so they stay in sync."),
    S("Keep the count", "Save the step count to flash memory so it survives switching off.", "The count is still there after a restart.", "Use the Preferences library on the ESP32. Don't save every step, or you'll wear out the flash; save every minute or on power-off."),
    S("Show the total", "Show the day's steps on a small display, or serve them on a web page for your phone.", "You can check your steps at any time.", "A con-day total is fun to share, so make it easy to read.")
  ], doneWhen: "A tail that wags with every step and counts your convention mileage." };

  /* ---------------- More fun builds ---------------- */
  GUIDES["status-checkin"] = { intro: "A convenience, not a safety device. White, or no light at all, means you don't know: go and look. A colour is an invitation to ask, never a yes. Keep both jewels out of the water.", steps: [
    S("Two linked boards", "Send a question from one board to the other with ESP-NOW, and have the other board confirm that it arrived.", "The first board can tell whether the question got through.", "Repeat the question a few times a second until the receipt comes back."),
    S("One button, two answers", "Tell a press from a hold: press for OK, hold for not OK. Show each one with its own colour, pattern and buzz.", "You can give either answer with your eyes shut.", "Act on a press when the finger lifts, and on a hold while it's still down."),
    S("Add scene colours", "Let each wearer pick a still, dim colour. Make every check-in light move, and let a check-in take over until it's dealt with.", "Nobody can mistake a green scene colour for a green answer.", "Leave the light dark for a second between the two."),
    S("Plan for silence and accidents", "Decide what the bracelet shows when nobody answers, when the radio can't get through, and when the gem gets knocked.", "Switch one off and ask: you get a clear warning, never green.", "If a press is unclear, make sure it can't count as OK."),
    S("Make them jewels", "Measure the current with the radio listening, choose the battery, and hide everything under a round gem and a droplet.", "Pressing anywhere on the gem works, and nothing else shows.", "Stack your real parts and measure them before you draw the case.")
  ], doneWhen: "You can ask, get an answer, and always know when you haven't had one." };

  GUIDES["morse-ring"] = { steps: [
    S("Make a tiny vibration", "Drive a coin vibration motor through a transistor (with a flyback diode, Step 3).", "Short, crisp buzzes.", "Coin motors are motors, so they need the flyback diode too."),
    S("Morse encoder", "Write code that turns any text into dots and dashes and taps them out.", "Your name comes out correctly in Morse.", "Store the Morse table as an array of strings like \".-\" for A."),
    S("Send notifications", "Send short text from your phone over BLE (Step 11) and tap it out: the time, or the first letter of each notification's app.", "You can 'feel' messages arrive.", "Keep messages very short. A single letter per app is plenty."),
    S("Make it a ring", "Design a chunky ring in Fusion with the motor touching your finger and the battery on top.", "Comfortable to wear, and the taps are clear.", "Put the motor in direct contact with the skin for the clearest feel.")
  ], doneWhen: "A ring that taps out messages in Morse." };

  GUIDES["mood-clips"] = { steps: [
    S("One glowing clip", "Make one clip: a tiny board, 1–3 LEDs and a tiny battery, with a nice colour fade.", "A glowing clip that lasts an evening.", "Keep brightness low. Even 10% is bright at this distance."),
    S("Sync them", "Use ESP-NOW so changing the colour on one clip changes them all.", "All clips change together.", "Broadcast the colour from one clip to all the others."),
    S("Mood palettes", "Create palettes like calm (blue fade), party (rainbow) and spooky (purple flicker), and switch with a button or phone.", "Three palettes you're happy to wear.", "Palettes with 2–3 related colours look more stylish than full rainbow."),
    S("Make them pretty", "Cover the electronics with resin, flowers, crystals or printed shapes on the clips.", "They look like accessories, not gadgets.", "Test the glow through the cover before gluing.")
  ], doneWhen: "A set of hair clips that glow and change colour together." };

  GUIDES["pocket-synth"] = { steps: [
    S("Touch pads", "Connect copper pads to the XIAO S3's touch pins and print the readings as you touch each one.", "Each pad's reading changes clearly when touched.", "Use touchRead() on the touch-capable pins. The ESP32-C6 doesn't have touch pins, so use the S3."),
    S("Play a tone", "Use I²S and the MAX98357A amp to play a tone at a chosen frequency.", "A clean tone from the speaker.", "A sine or square wave is just a list of numbers sent quickly. Middle A is 440 Hz."),
    S("Map pads to notes", "Give each pad a note of a scale and play it while touched.", "You can play a simple tune.", "Each note up is the frequency × 1.0595 (the twelfth root of 2)."),
    S("Sound modes", "Add a mode button: square, sine, a 'chiptune' arpeggio, and a drum.", "Four different sounds.", "An arpeggio plays the notes of a chord quickly one after another.")
  ], doneWhen: "A pocket synth you can actually play a tune on." };

  GUIDES["terrarium"] = { steps: [
    S("Sense the climate", "Put the SHT40 inside the terrarium and log temperature and humidity for a day.", "A day of readings in Home Assistant.", "Keep the sensor away from the mister nozzle, or it will read 100% all the time."),
    S("Control the mist", "Switch the ultrasonic mister with a MOSFET and turn it on when humidity drops below your target.", "Humidity stays near your target.", "Add a minimum off time between bursts so it doesn't turn into a swamp."),
    S("Day and night lighting", "Run grow lights on a daily schedule and a soft glow at night.", "Lights follow your schedule automatically.", "Home Assistant's sun triggers let lights follow real sunrise and sunset."),
    S("Safety and alerts", "Get a phone alert if the water runs out or humidity goes far outside its range.", "A test alert arrives on your phone.", "Water and electronics: keep connections above the water line and away from splashes.")
  ], doneWhen: "A terrarium that looks after its own climate and glows at night." };

  GUIDES["spell-gloves"] = { steps: [
    S("Train your spells", "Train 3–4 gestures (flick, twist, circle) plus idle with Edge Impulse, like Step 19.", "Over 85% accuracy on test data.", "Exaggerated, distinct gestures are easiest to tell apart, and they look more magical too."),
    S("Light effects in the palm", "Give each spell a light effect in the palm: a fireball flash, an ice shimmer, a lightning flicker.", "Each spell has its own effect.", "Short and punchy effects work best, under a second."),
    S("Cast spells at your house", "Send each spell to Home Assistant: the circle turns on the lights, the flick turns them off.", "Spells control real things.", "Use a webhook trigger, like the gesture-controlled home build."),
    S("Build the glove", "Fit the board, IMU and battery on the back of the hand, and the LED in the palm.", "Comfortable, and spells still recognised while wearing it.", "Retrain with data collected while wearing the finished glove, because the sensor's position changes.")
  ], doneWhen: "Gloves that cast spells with light and control your home." };

  GUIDES["steampunk-bracer"] = { steps: [
    S("Servo gauges", "Make a servo act as a gauge needle: map a value (0–100) to an angle range.", "The needle points accurately across a printed dial.", "Limit the servo to the dial's range, e.g. 30° to 150°."),
    S("Connect real data", "Drive one gauge from temperature (SHT40), one from battery voltage, one from heart rate (MAX30102).", "Three live gauges.", "Smooth the readings so the needles move gracefully, like real gauges."),
    S("Glowing valves", "Add amber LEDs in 'valves' or 'vacuum tubes' that glow and flicker.", "A warm, vintage glow.", "Amber or warm white looks most steampunk."),
    S("Build and finish", "Print the bracer, paint it brass with weathering, and mount the gauges behind glass or clear plastic.", "It looks like a Victorian instrument.", "Dry-brush dark paint into the recesses to make it look aged.")
  ], doneWhen: "A steampunk bracer with real moving gauges." };

  GUIDES["prop-blaster"] = { intro: "Make it obviously a prop: bright colours or an orange tip, and never carry it anywhere it could be mistaken for a real weapon.", steps: [
    S("Trigger and effects", "Wire the trigger. On each pull: muzzle flash (NeoPixel), firing sound (DFPlayer), and a short buzz (vibration motor via transistor).", "A satisfying shot every pull.", "Fire all three effects at exactly the same moment, or it feels wrong."),
    S("Ammo and reload", "Add an ammo counter on the OLED, and a reload button with its own sound.", "Runs out of ammo, then reloads.", "This is a perfect state machine: READY, FIRING, EMPTY, RELOADING."),
    S("Infrared hits", "Send an IR code on each shot. Build a target (or a second blaster) with an IR receiver that counts hits.", "Hits register from a few metres away.", "The IRremote library sends and receives. A small tube in front of the IR LED makes aiming matter."),
    S("Build the shell", "Design the blaster shell in Fusion with room for the electronics and an easy battery hatch.", "It looks great, and the battery is easy to swap.", "Design it in halves that screw together, so you can get inside.")
  ], doneWhen: "A prop blaster with flash, sound, recoil buzz, ammo and IR hit scoring." };

  /* ---------------- Adult lifestyle ---------------- */
  GUIDES["dnd-sign"] = { steps: [
    S("Drive the display", "Get the e-paper display (or LED matrix) showing three messages: OPEN, OCCUPIED, DO NOT DISTURB.", "All three show clearly.", "E-paper keeps its image with the power off, so it only uses power when it changes."),
    S("Change it discreetly", "Change the message with a hidden button, or from your phone via a web page or Home Assistant.", "You can change it from inside the room.", "Short press = next message, long press = blank."),
    S("Battery life", "Make it last a whole weekend on one charge: deep sleep, waking only to change the message.", "Two days or more on one charge.", "With e-paper and deep sleep, the battery can last weeks."),
    S("Make it look good", "Design a slim case with a door-handle hook or a magnet.", "Looks neat and hangs securely.", "Plain, elegant text is more discreet than flashing lights.")
  ], doneWhen: "A discreet sign you can change from inside the room." };

  GUIDES["mood-lighting"] = { steps: [
    S("Plan and power", "Plan where the LED strips go and work out the power supply (Step 7).", "A layout and a supply big enough for it.", "Uplighting walls and behind furniture gives soft, indirect light."),
    S("Install WLED", "Flash WLED onto the board and connect the strips.", "Control from the WLED app.", "Set a maximum current in WLED to protect your supply."),
    S("Save scenes", "Create presets: warm low light, deep red, slow purple pulse, and music-reactive.", "Four presets you can switch instantly.", "Low brightness and warm colours set a relaxed mood; fast colour changes do the opposite."),
    S("Easy control", "Add a simple remote: a phone shortcut, a Zigbee button (Step 12) or a voice command.", "Anyone in the room can change the mood easily.", "Map one button press to cycle presets.")
  ], doneWhen: "Room lighting with mood presets and a music mode, controlled by one tap." };

  GUIDES["checkin-buzzers"] = { intro: "This supports communication, but never replaces it. Agree what each signal means before you use them, and stop if a reply doesn't come.", steps: [
    S("Two linked boards", "Pair two boards with ESP-NOW so a button on one makes the other vibrate.", "Each board can buzz the other.", "Store each other's MAC address, so the pair only talks to each other."),
    S("Check-in and reply patterns", "Design patterns: one gentle double-buzz = 'are you OK?'. Replies: one tap = yes, two taps = slow down, a long press = stop.", "Both people can tell the patterns apart without looking.", "Make 'stop' completely different from the others: long and strong."),
    S("Make it reliable", "Have each message acknowledged, so the sender knows it arrived. If a reply doesn't come, buzz the sender.", "You always know if a message didn't get through.", "Resend a few times if there's no acknowledgement."),
    S("Wearable and comfortable", "Fit each board, motor and battery into a soft band.", "Comfortable to wear for hours, with buttons easy to find by touch.", "A raised button you can find blind is better than a flush one.")
  ], doneWhen: "A pair of wristbands for quiet, reliable check-ins." };

  GUIDES["safeword-band"] = { intro: "A backup to your spoken safeword, never a replacement. Test it before every use, and agree that any failure means stop.", steps: [
    S("A button you can't miss", "Fit a large button that's easy to find and press by feel, even with restricted movement. Require a long press, so it can't trigger by accident.", "A firm 1-second press always triggers, and brushes against it don't.", "Test pressing it with your eyes closed and in different positions."),
    S("Unmissable alert", "When triggered, the partner's band vibrates hard and flashes, and keeps going until acknowledged.", "The alert is impossible to miss.", "Repeat the alert until the partner presses their acknowledge button."),
    S("Phone notification", "Also send a notification to the partner's phone through Home Assistant.", "The phone shows the alert too.", "Use a high-priority notification, so it shows even in do-not-disturb mode."),
    S("Self-test and battery warning", "Add a quick self-test (press both buttons to check the link) and a low-battery warning.", "The test confirms the link, and low battery is announced.", "If the link is lost, both bands should warn, so you never think it's working when it isn't.")
  ], doneWhen: "A tested, fail-safe alert band that backs up your spoken safeword." };

  GUIDES["scene-timer"] = { steps: [
    S("A clear timer", "Show elapsed time in large digits on the display. Start and pause with the dial or buttons.", "Readable across a dimly lit room.", "Use millis() so the time stays accurate while the code does other things."),
    S("Gentle check-in reminders", "Add a soft chime or light at a chosen interval (e.g. every 15 minutes) as a reminder to check in.", "Reminders arrive on time and aren't jarring.", "A soft colour fade is less disruptive than a sound."),
    S("Aftercare mode", "When you end the session, switch to aftercare mode: warm soft light and a short checklist (water, blanket, snack, talk).", "A calm aftercare screen with your checklist.", "Let each person customise the checklist items."),
    S("Bedside case", "Design a small bedside case with an easy dial or big buttons.", "Simple to use without fiddling.", "A single dial with press-to-select is the easiest interface.")
  ], doneWhen: "A bedside timer that keeps check-ins on track and prompts proper aftercare." };

  GUIDES["partner-heartrate"] = { intro: "Share only with consent, and remember it's a mood indicator, not a medical device.", steps: [
    S("Read a heart rate over BLE", "Have a board connect to your Step 20 fitness band, or a standard BLE chest strap, and read its heart rate.", "The board prints the live heart rate.", "Standard heart-rate devices use the Heart Rate Service (0x180D), so any of them works."),
    S("Show it to your partner", "Show the heart rate on a small display or as a colour on a wristband: calm blue to excited red.", "Your partner can see your heart rate at a glance.", "A colour is easier to read in a dim room than numbers."),
    S("Both ways", "Make it work in both directions so each person can see the other's.", "Two-way sharing works.", "Each device both reads its wearer's heart rate and displays the partner's."),
    S("Privacy", "Add an easy way to pause sharing, and don't store the data.", "One press pauses sharing.", "Show clearly when sharing is paused, so nobody is misled.")
  ], doneWhen: "A way to see each other's heart rate live, with easy pause and nothing stored." };

  GUIDES["time-lock-box"] = { intro: "For objects only: never use it to restrain a person. The mechanical override is not optional.", steps: [
    S("Design a fail-safe latch", "Design the box and latch so a hidden mechanical key or release always opens it, even with no power.", "You can open it with the override when the electronics are off.", "Build and test the override first, before any electronics.", "Test the emergency release every time before use."),
    S("Drive the latch", "Drive a servo or solenoid latch through a MOSFET (Step 3). Lock and unlock with buttons.", "Locks and unlocks reliably.", "A solenoid needs a flyback diode, just like a motor."),
    S("A timer that survives resets", "Set a lock time on the display. Save the unlock time to flash so a reset or battery swap doesn't change it.", "After pulling the power and reconnecting, the countdown continues correctly.", "Save the target time, not the remaining time. Use an RTC module or internet time to know the real time after a reset."),
    S("Safety features", "Add a low-battery warning, and make the box unlock (not stay locked) when the battery is critically low.", "Low battery opens the box safely.", "Failing open is the safe choice for this kind of device.")
  ], doneWhen: "A time-lock box with a countdown that survives resets and a mechanical override that always works." };

  /* ---------------- Online-or-parts notes ---------------- */
  Object.assign(ONLINE, {
    "haunted-cabinet": { mode: "mixed", parts: [3, 5], note: `Prototype the sensor (a button stands in for motion) and flickering candles in ${WK}. Sound and building it need real parts.` },
    "mourning-locket": { mode: "mixed", parts: [1, 4], note: `Make the heartbeat glow and touch logic in ${WK} with made-up beat timings. Recording a real heartbeat and the locket need real parts.` },
    "gothic-chandelier": { mode: "mixed", parts: [3, 4], note: `Build the flame effects in ${WK} with a chain of NeoPixels. Home Assistant and the chandelier need real parts.` },
    "batwing-cape": { mode: "mixed", parts: [1, 4], note: `Program the pulsing veins in ${WK}. The cape needs real parts.` },
    "crow-skull": { mode: "mixed", parts: [1, 4], note: `${WK} has PIR sensors, servos and LEDs, so steps 2–3 work online with two PIRs. The radar and sound need real parts.` },
    "fursuit-cooling": { mode: "mixed", parts: [1, 4], note: `Steps 2–3 work in ${WK}: use a potentiometer as the temperature, and an LED's brightness as the fan speed. Fans and wearing it need real parts.` },
    "emote-glove": { mode: "mixed", parts: [3], note: `Draw and animate faces on an LED matrix in ${WK}, with buttons on the same board. The wireless link and glove need real parts.` },
    "paw-pads": { mode: "mixed", parts: [3, 4], note: `Use a potentiometer in place of the force sensor in ${WK} or ${TK} to build steps 1–2. Sounds and paws need real parts.` },
    "muzzle-lights": { mode: "mixed", parts: [1, 3, 4], note: `Practise step 2 in ${WK} with a potentiometer as 'loudness'. The microphone needs the real XIAO.` },
    "animatronic-tail": { mode: "mixed", parts: [1, 5], note: `${WK} has the MPU6050 and servos, so steps 2–4 work online. The tail mechanism needs real parts.` },
    "tail-step-counter": { mode: "mixed", parts: [4], note: `${WK} has the MPU6050 and servos for steps 1–3. The display step is fine online too; wearing it needs real parts.` },
    "status-checkin": { mode: "mixed", parts: [5], note: `Steps 1–4 work in ${WK}, with one board playing both jewels. The real radio, battery and cases need real parts.` },
    "morse-ring": { mode: "mixed", parts: [3, 4], note: `Steps 1–2 work in ${WK} (an LED can stand in for the motor). BLE and the ring need real parts.` },
    "mood-clips": { mode: "mixed", parts: [2, 4], note: `Design palettes in ${WK} with a few NeoPixels. Syncing and the clips need real parts.` },
    "pocket-synth": { mode: "mixed", parts: [1, 2], note: `${WK} can play tones on a buzzer, so practise steps 3–4 there with buttons as keys. Touch pads and the I²S speaker need real parts.` },
    "terrarium": { mode: "parts", parts: "all", note: "Needs the real sensor, mister and Home Assistant. You can plan the schedule and automations any time." },
    "spell-gloves": { mode: "mixed", parts: [3, 4], note: `Train gestures with your phone in Edge Impulse (step 1), and design light effects in ${WK} (step 2).` },
    "steampunk-bracer": { mode: "mixed", parts: [2, 4], note: `Servo gauges and glowing valves (steps 1 and 3) work in ${WK}, using potentiometers for the data.` },
    "prop-blaster": { mode: "mixed", parts: [3, 4], note: `${WK} has buttons, NeoPixels and an OLED, so the trigger, flash and ammo logic (steps 1–2) work online.` },
    "dnd-sign": { mode: "mixed", parts: [3, 4], note: `Prototype the messages and button logic in ${WK} with an OLED standing in for the e-paper.` },
    "mood-lighting": { mode: "mixed", parts: [1, 2, 4], note: `Design your scenes in ${WK} with a NeoPixel strip before buying anything.` },
    "checkin-buzzers": { mode: "mixed", parts: [1, 3, 4], note: `Design the buzz patterns (step 2) in ${WK} on one board, with LEDs in place of motors. Linking two real bands needs real parts.` },
    "safeword-band": { mode: "mixed", parts: [2, 3, 4], note: `Design the long-press button logic (step 1) in ${WK}. The rest needs real parts, and testing.` },
    "scene-timer": { mode: "online", parts: [4], note: `Fully buildable in ${WK} with an OLED, a rotary encoder and an LED. Only the case needs real parts.` },
    "partner-heartrate": { mode: "parts", parts: "all", note: "Needs real BLE heart-rate hardware. Step 2's colour display can be practised in Wokwi with a potentiometer." },
    "time-lock-box": { mode: "mixed", parts: [1, 2, 4], note: `Program the countdown and saved-time logic (step 3) in ${WK} with a servo and an OLED. The box and override need real parts.` }
  });
})();
