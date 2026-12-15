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

  GUIDES["team-badge"] = { steps: [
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

  GUIDES["engineer-visor"] = { steps: [
    S("A slatted visor you can see through", "Design a slatted visor that you can see through well. Test a cardboard version first.", "You can see well enough to walk around safely.", "Thin slats with wide gaps give the look while keeping your vision clear."),
    S("Scanning LED bar", "Add a thin LED bar along the front that sweeps side to side when scanning.", "A smooth scanning effect.", "A bright dot with a fading tail looks best."),
    S("Camera and thermal", "Add the XIAO S3 Sense camera and an MLX90640 (thermal vision build) looking forward.", "Both work while mounted on the visor.", "Mount them close together so their views line up."),
    S("HUD", "Add a small HUD in one eye (Step 28 optics) to show thermal images, distance and temperature readings.", "Readable sensor data in your view.", "Keep the HUD small and off to one side so it doesn't block where you're going.")
  ], doneWhen: "A slatted sensor visor with scanning lights, thermal view and a HUD." };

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
    "tricorder": { mode: "mixed", parts: [1, 4], note: `Build the whole menu and scan animations (steps 2–3) in ${WK}, which has several of the sensors and displays.` },
    "sonic-tool": { mode: "mixed", parts: [2, 3, 4], note: `Light and sound (step 1) work in ${WK}. IR, Home Assistant and NFC need real parts.` }
  });
})();
