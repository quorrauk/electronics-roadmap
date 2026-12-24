// Project catalogue. Add a project by copying one entry and editing it.
// level: 1 = Beginner, 2 = Improver, 3 = Intermediate, 4 = Advanced, 5 = Stretch goal
// cost: rough GBP estimate for parts (not tools), as of late 2026. Check current prices.
window.TRACKS = {
  foundations: { name: "Foundations", icon: "⚡", blurb: "Voltage, current, resistance, reading schematics, using a multimeter and soldering." },
  mcu: { name: "Microcontrollers", icon: "🧠", blurb: "Arduino, ESP32 and Raspberry Pi Pico: sensors, displays, motors and Wi-Fi." },
  pcb: { name: "PCB design", icon: "🟩", blurb: "Drawing schematics and laying out your own boards in KiCad, then getting them made." },
  wearables: { name: "Wearables", icon: "⌚", blurb: "Small, battery-powered, body-worn electronics: LEDs, sensors and flexible builds." },
  armour: { name: "Armour & props", icon: "🦾", blurb: "Iron Man–style builds: glowing reactors, servo faceplates, repulsors and sound." },
  glasses: { name: "Smart glasses", icon: "🕶️", blurb: "Tiny displays, optics, cameras and heads-up interfaces." },
  ai: { name: "AI & edge ML", icon: "🤖", blurb: "Running models on microcontrollers and small computers: voice, vision, gestures." },
  home: { name: "Home automation", icon: "🏠", blurb: "Home Assistant, ESPHome, Zigbee and sensors around the house." },
  goth: { name: "Goth", icon: "🦇", blurb: "Candlelight, haunted objects, dark jewellery and dramatic wearables." },
  furry: { name: "Furry", icon: "🐾", blurb: "Fursuit tech: cooling, expressive eyes and faces, moving ears and tails." },
  scifi: { name: "Sci-fi props", icon: "📡", blurb: "Fan-inspired communicators, visors, scanners and gadgets that really work." },
  alt: { name: "Adult lifestyle", icon: "🖤", blurb: "Tasteful, safety-first gadgets for BDSM, swinger and club scenes. Low voltage only; nothing passes current through the body." }
};

window.PROJECTS = [
  // ---------- Foundations ----------
  {
    id: "breadboard-basics", track: "foundations", level: 1, title: "Breadboard LED & resistor lab",
    summary: "Light LEDs, work out resistor values with Ohm's law, and measure everything with a multimeter until the numbers make sense.",
    skills: ["Ohm's law", "Series & parallel", "Multimeter use", "Reading a schematic"],
    parts: ["Breadboard + jumper wires", "Assorted LEDs and resistors", "9 V battery or USB breadboard PSU", "Digital multimeter"],
    cost: "£15–25", time: "1 weekend",
    links: [
      { label: "SparkFun: What is electricity?", url: "https://learn.sparkfun.com/tutorials/what-is-electricity" },
      { label: "Falstad circuit simulator", url: "https://www.falstad.com/circuit/" }
    ]
  },
  {
    id: "soldering-kit", track: "foundations", level: 1, title: "Solder your first kit",
    summary: "Build a through-hole kit (a 555 flasher, a sound-to-light or a small game) to learn clean soldering before you ever need it on your own boards.",
    skills: ["Through-hole soldering", "Desoldering", "Component polarity", "Following a BOM"],
    parts: ["Temperature-controlled iron (e.g. Pinecil)", "Leaded or lead-free solder + flux", "Through-hole kit", "Brass tip cleaner, side cutters"],
    cost: "£35–60 (iron is the main cost)", time: "1 evening",
    links: [
      { label: "Adafruit Guide to Excellent Soldering", url: "https://learn.adafruit.com/adafruit-guide-excellent-soldering" },
      { label: "Pinecil (PINE64)", url: "https://pine64.com/product/pinecil-smart-mini-portable-soldering-iron/" }
    ]
  },
  {
    id: "555-timer", track: "foundations", level: 2, title: "555 timer & transistor switching",
    summary: "Build a blinker and a PWM dimmer with a 555, then switch a bigger load (motor or LED strip) with a MOSFET. This is the bridge from LEDs to real loads.",
    skills: ["RC timing", "Transistors & MOSFETs", "Flyback diodes", "Datasheet reading"],
    parts: ["NE555", "Logic-level N-channel MOSFET (e.g. IRLZ44N)", "Small DC motor or LED strip", "Capacitors, diodes"],
    cost: "£10–15", time: "1 weekend",
    links: [
      { label: "Ben Eater: 555 timer videos", url: "https://eater.net/8bit/clock" },
      { label: "SparkFun: Transistors", url: "https://learn.sparkfun.com/tutorials/transistors" }
    ]
  },
  {
    id: "bench-psu", track: "foundations", level: 2, title: "Power, regulators & batteries",
    summary: "Compare linear regulators and buck/boost converters, and learn to charge and protect a single-cell LiPo safely. Every wearable and armour build depends on this.",
    skills: ["Voltage regulation", "Buck/boost converters", "LiPo charging & protection", "Current budgets"],
    parts: ["AMS1117 and MP1584 buck modules", "TP4056 charger board with protection", "1S LiPo (with protection circuit)", "USB power meter"],
    cost: "£15–25", time: "1 weekend",
    links: [
      { label: "Adafruit: Li-Ion & LiPoly batteries", url: "https://learn.adafruit.com/li-ion-and-lipoly-batteries" },
      { label: "SparkFun: Voltage regulators", url: "https://learn.sparkfun.com/tutorials/how-to-power-a-project" }
    ]
  },

  // ---------- Microcontrollers ----------
  {
    id: "arduino-starter", track: "mcu", level: 1, title: "Arduino sensor dashboard",
    summary: "Read a temperature/humidity sensor and a light sensor, then show the values on a small OLED. Covers digital, analog and I²C in one project.",
    skills: ["Arduino IDE", "Analog vs digital I/O", "I²C", "Libraries"],
    parts: ["Arduino Uno R4 or Nano", "BME280 or SHT31 sensor", "0.96\" SSD1306 OLED", "LDR + resistor"],
    cost: "£20–35", time: "1 weekend",
    links: [
      { label: "Arduino docs", url: "https://docs.arduino.cc/" },
      { label: "Random Nerd Tutorials", url: "https://randomnerdtutorials.com/" },
      { label: "Paul McWhorter: Arduino lessons", url: "https://toptechboy.com/arduino-lessons/" }
    ]
  },
  {
    id: "esp32-web", track: "mcu", level: 2, title: "ESP32 Wi-Fi controlled LEDs",
    summary: "Drive a strip of addressable LEDs (WS2812/NeoPixel) from an ESP32 and control colours from your phone over Wi-Fi.",
    skills: ["ESP32", "Addressable LEDs", "Wi-Fi & web servers", "Level shifting & power injection"],
    parts: ["ESP32-C6 Super Mini (you have one)", "1 m WS2812B strip", "5 V 4 A supply", "74AHCT125 level shifter, 1000 µF cap"],
    cost: "£20–30", time: "1–2 weekends",
    links: [
      { label: "Adafruit NeoPixel Überguide", url: "https://learn.adafruit.com/adafruit-neopixel-uberguide" },
      { label: "WLED (ready-made firmware)", url: "https://kno.wled.ge/" }
    ]
  },
  {
    id: "pico-servo", track: "mcu", level: 2, title: "Pico servo & motor controller",
    summary: "Use a Raspberry Pi Pico with MicroPython to drive servos and a small stepper. This is the motion-control groundwork for moving armour parts.",
    skills: ["MicroPython", "PWM", "Servo control", "Separate logic & motor power"],
    parts: ["Raspberry Pi Pico 2", "2× SG90 / MG90S servos", "28BYJ-48 stepper + ULN2003", "PCA9685 servo driver (optional)"],
    cost: "£15–25", time: "1 weekend",
    links: [
      { label: "Raspberry Pi Pico docs", url: "https://www.raspberrypi.com/documentation/microcontrollers/" },
      { label: "Adafruit PCA9685 guide", url: "https://learn.adafruit.com/16-channel-pwm-servo-driver" }
    ]
  },
  {
    id: "ble-remote", track: "mcu", level: 3, title: "Bluetooth LE remote & phone app link",
    summary: "Make an ESP32 BLE peripheral that talks to your phone (nRF Connect or a simple web-Bluetooth page). You'll reuse this for wearables and glasses.",
    skills: ["Bluetooth Low Energy", "GATT services", "Low-power sleep modes", "Web Bluetooth"],
    parts: ["ESP32-C6 Super Mini (you have one)", "Buttons", "Small LiPo"],
    cost: "£10–20", time: "2 weekends",
    links: [
      { label: "Adafruit: Intro to BLE", url: "https://learn.adafruit.com/introduction-to-bluetooth-low-energy" },
      { label: "Seeed XIAO wiki", url: "https://wiki.seeedstudio.com/SeeedStudio_XIAO_Series_Introduction/" }
    ]
  },

  // ---------- PCB design ----------
  {
    id: "kicad-led-badge", track: "pcb", level: 2, title: "First PCB: LED badge in KiCad",
    summary: "Redraw your 555 blinker as a schematic, lay it out as a small through-hole badge with a fun board shape, and order 5 boards. The classic first board.",
    skills: ["KiCad schematic", "Footprints & symbols", "PCB layout & DRC", "Gerbers & ordering"],
    parts: ["Your 555 circuit parts (TLC555 version for 3 V)", "CR2032 holder", "5× PCBs from JLCPCB/PCBWay/Aisler"],
    cost: "£10–20 incl. shipping", time: "2 weekends + 1–2 weeks shipping",
    links: [
      { label: "KiCad Getting Started", url: "https://docs.kicad.org/9.0/en/getting_started_in_kicad/getting_started_in_kicad.html" },
      { label: "Aisler (EU fab, fast to UK)", url: "https://aisler.net/" }
    ]
  },
  {
    id: "smd-breakout", track: "pcb", level: 3, title: "SMD sensor breakout board",
    summary: "Design a small surface-mount board for an I²C sensor with its regulator and decoupling. Learn SMD soldering with a hotplate or hot air, or use factory assembly.",
    skills: ["SMD footprints (0603/0805)", "Decoupling & ground planes", "Hot-air/hotplate soldering", "Stencils & paste"],
    parts: ["Sensor IC + passives", "Solder paste + stencil", "Mini hotplate or hot-air station", "Flux, tweezers, magnifier"],
    cost: "£40–90 (mostly tools)", time: "2–3 weekends",
    links: [
      { label: "Phil's Lab (YouTube)", url: "https://www.youtube.com/@PhilsLab" },
      { label: "KiCad documentation", url: "https://docs.kicad.org/" }
    ]
  },
  {
    id: "esp32-devboard", track: "pcb", level: 4, title: "Your own ESP32 board",
    summary: "Design a custom ESP32-S3 module board with USB-C, battery charging and a few LEDs. Once you can do this you can design the brains of any project here.",
    skills: ["USB-C & native USB", "LiPo charger ICs", "RF keep-out zones", "JLCPCB assembly (PCBA)", "Board bring-up"],
    parts: ["ESP32-S3-WROOM module", "USB-C connector", "MCP73831 charger", "LDO, passives", "PCBA from JLCPCB"],
    cost: "£30–60 for 5 assembled", time: "3–5 weekends",
    links: [
      { label: "Espressif hardware design guidelines", url: "https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/" },
      { label: "JLCPCB assembly", url: "https://jlcpcb.com/" }
    ]
  },
  {
    id: "flex-pcb", track: "pcb", level: 4, title: "Flex PCB & tiny form factors",
    summary: "Make a flexible PCB that wraps round a wrist or sits in a glasses arm. Teaches bend radii, stiffeners and 4-layer stack-ups.",
    skills: ["Flex & rigid-flex rules", "4-layer stack-ups", "Fine-pitch parts", "Mechanical constraints (STEP export)"],
    parts: ["Flex PCB order", "Small MCU (e.g. nRF52840 or ESP32-C3 module)", "FPC connectors"],
    cost: "£30–70", time: "3–4 weekends",
    links: [
      { label: "Robert Feranec (YouTube)", url: "https://www.youtube.com/@RobertFeranec" },
      { label: "KiCad 3D / STEP export", url: "https://docs.kicad.org/" }
    ]
  },

  // ---------- Wearables ----------
  {
    id: "led-cuffs", track: "wearables", level: 2, title: "Glowing sound-reactive cuff",
    summary: "A wristband with NeoPixels that react to music via a small microphone. First taste of sewable/wearable electronics and battery packaging.",
    skills: ["Wearable power", "Microphone input & FFT basics", "Strain relief", "3D-printed enclosures"],
    parts: ["XIAO ESP32-S3 or Adafruit QT Py", "NeoPixel strip or ring", "I²S mic (INMP441)", "500 mAh LiPo"],
    cost: "£20–35", time: "1–2 weekends",
    links: [
      { label: "Adafruit wearables", url: "https://learn.adafruit.com/category/wearables" },
      { label: "Printables (models)", url: "https://www.printables.com/" }
    ]
  },
  {
    id: "fitness-band", track: "wearables", level: 3, title: "DIY fitness band",
    summary: "Heart-rate and step counting on your wrist with a small display, synced to your phone over BLE.",
    skills: ["IMU sensors", "Pulse-oximetry sensors", "Low-power design", "BLE data sync"],
    parts: ["nRF52840 or ESP32-C3 board", "MAX30102 heart-rate sensor", "LSM6DS3 IMU", "0.96\" round TFT", "Small LiPo"],
    cost: "£25–40", time: "3–4 weekends",
    links: [
      { label: "SparkFun heart-rate sensor guide", url: "https://learn.sparkfun.com/tutorials/sparkfun-pulse-oximeter-and-heart-rate-monitor-hookup-guide" },
      { label: "Seeed XIAO nRF52840 Sense", url: "https://wiki.seeedstudio.com/XIAO_BLE/" }
    ]
  },
  {
    id: "smartwatch", track: "wearables", level: 4, title: "Custom smartwatch on your own PCB",
    summary: "Put the fitness band on a custom round PCB with charger, vibration motor and touch display. Run open-source watch firmware or your own.",
    skills: ["Compact PCB layout", "Display drivers (SPI)", "Haptics", "Firmware architecture", "Enclosure CAD"],
    parts: ["Custom PCB (4-layer)", "1.28\" round touch display", "Vibration motor", "RTC, IMU", "Printed or resin case"],
    cost: "£50–100", time: "1–2 months",
    links: [
      { label: "InfiniTime (open watch firmware)", url: "https://github.com/InfiniTimeOrg/InfiniTime" },
      { label: "Fusion personal use", url: "https://www.autodesk.com/products/fusion-360/personal" }
    ]
  },

  // ---------- Armour & props ----------
  {
    id: "arc-reactor", exact: "reactor.html", track: "armour", level: 1, title: "Arc-reactor chest light", tags: ["chest reactor", "iron man", "tony stark", "heart", "unibeam", "chest blast"],
    summary: "A 3D-printed chest piece with a NeoPixel ring, diffuser and a slow 'power-up' animation. Easy first armour win.",
    skills: ["LED animation", "Diffusers & light pipes", "Battery packs", "Prop finishing"],
    parts: ["NeoPixel 24-ring", "XIAO ESP32-S3 Sense (you have one)", "LiPo + charger or USB power bank", "Printed housing + frosted acrylic"],
    cost: "£20–35", time: "1 weekend",
    links: [
      { label: "Adafruit cosplay & props", url: "https://learn.adafruit.com/category/costuming" },
      { label: "Printables", url: "https://www.printables.com/" }
    ]
  },
  {
    id: "repulsor", track: "armour", level: 2, title: "Repulsor glove with sound", tags: ["iron man", "open palm", "palm blast", "gauntlet"],
    summary: "Palm light that charges up and 'fires' with a sound effect when you flex your hand (flex sensor or IMU gesture).",
    skills: ["Flex/IMU sensing", "Audio playback (DFPlayer / I²S amp)", "Wiring through gloves", "State machines in code"],
    parts: ["ESP32 or Pico", "High-power LED or NeoPixel jewel", "Flex sensor or MPU6050", "DFPlayer Mini + small speaker", "2S/1S battery"],
    cost: "£25–45", time: "2 weekends",
    links: [
      { label: "DFPlayer Mini wiki", url: "https://wiki.dfrobot.com/DFPlayer_Mini_SKU_DFR0299" },
      { label: "Random Nerd Tutorials: MPU6050", url: "https://randomnerdtutorials.com/arduino-mpu-6050-accelerometer-gyroscope/" }
    ]
  },
  {
    id: "servo-helmet", track: "armour", level: 3, title: "Motorised helmet faceplate", tags: ["iron man", "helmet eyes", "visor", "faceplate", "light-up eyes"],
    summary: "Servo-driven faceplate that opens and closes on a button, voice command or head gesture, with LED eyes. Mechanics matter as much as electronics here.",
    skills: ["Servo linkages & torque", "Power for motors vs logic", "Mechanical design in CAD", "Debouncing & safety stops"],
    parts: ["2× MG996R or DS3218 metal-gear servos", "Pico / ESP32", "LED eye panels", "5–6 V BEC / UBEC", "Printed helmet + hinges"],
    cost: "£40–80 (+ filament)", time: "1–2 months",
    links: [
      { label: "Adafruit servo motors guide", url: "https://learn.adafruit.com/adafruit-motor-selection-guide" },
      { label: "Fusion personal use", url: "https://www.autodesk.com/products/fusion-360/personal" },
      { label: "Paul McWhorter: Fusion 360 tutorial", url: "https://toptechboy.com/3d-cad-design-tutorials/fusion-360-tutorial/" }
    ]
  },
  {
    id: "hud-helmet", track: "armour", level: 4, title: "Helmet HUD with camera",
    summary: "Add a small display inside the helmet showing a camera feed, battery levels and sensor overlays from a Raspberry Pi Zero 2 W or Pi 5.",
    skills: ["Linux on Pi", "Camera pipelines", "Overlay graphics (Python/pygame)", "Heat & power management"],
    parts: ["Raspberry Pi Zero 2 W", "Pi camera module", "Small round/rectangular display", "5 V 3 A power bank or custom pack"],
    cost: "£60–110", time: "1–2 months",
    links: [
      { label: "Raspberry Pi camera docs", url: "https://www.raspberrypi.com/documentation/computers/camera_software.html" },
      { label: "Hackaday.io (HUD builds)", url: "https://hackaday.io/" }
    ]
  },
  {
    id: "suit-network", track: "armour", level: 5, title: "Networked suit: one brain, many limbs",
    summary: "Link chest, gloves and helmet boards over ESP-NOW or CAN with a central controller, a custom battery-management PCB and voice control.",
    skills: ["ESP-NOW / CAN bus", "Battery management (BMS)", "System architecture", "Custom PCBs for each limb"],
    parts: ["4–6 custom ESP32 boards", "2S/3S Li-ion pack + BMS", "Wiring harness & connectors (JST/XT30)", "Voice module or Pi"],
    cost: "£150–300", time: "3–6 months",
    links: [
      { label: "ESP-NOW (Espressif)", url: "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/network/esp_now.html" },
      { label: "Hackaday.io", url: "https://hackaday.io/" }
    ]
  },

  // ---------- Smart glasses ----------
  {
    id: "notify-glasses", track: "glasses", level: 3, title: "LED notification glasses",
    summary: "Tiny LEDs in the frame edge, out of your direct view, that blink for phone notifications over BLE. A gentle start on glasses.",
    skills: ["Miniaturisation", "BLE notifications (ANCS/companion app)", "Thin wiring & flex", "Weight & balance"],
    parts: ["XIAO nRF52840", "0402/0603 LEDs on thin wire or flex", "100–150 mAh LiPo", "Printed frame arm"],
    cost: "£20–35", time: "2–3 weekends",
    links: [
      { label: "Seeed XIAO nRF52840", url: "https://wiki.seeedstudio.com/XIAO_BLE/" },
      { label: "Adafruit BLE guides", url: "https://learn.adafruit.com/category/bluefruit-le" }
    ]
  },
  {
    id: "hud-glasses", track: "glasses", level: 4, title: "Clip-on HUD display",
    summary: "A micro OLED plus a beam-splitter (or small prism) clipped to glasses, showing time, messages or sensor data. The core optics challenge of smart glasses.",
    skills: ["Basic optics & focus distance", "Micro-display drivers", "Mirroring text for reflections", "Enclosure CAD"],
    parts: ["0.49\"–0.96\" micro OLED", "Beam-splitter glass / acrylic or prism", "ESP32-C3 or nRF52840", "Small LiPo"],
    cost: "£30–60", time: "1 month",
    links: [
      { label: "Hackaday.io (DIY HUD projects)", url: "https://hackaday.io/" },
      { label: "Adafruit OLED guides", url: "https://learn.adafruit.com/monochrome-oled-breakouts" }
    ]
  },
  {
    id: "ai-glasses", track: "glasses", level: 5, title: "AI camera glasses",
    summary: "Camera in the frame sends images to your phone or a local AI model that describes the scene, reads text or answers questions, with audio through a bone-conduction or small speaker.",
    skills: ["Camera modules on MCUs", "Streaming to phone/server", "Vision-language models", "Privacy-aware design"],
    parts: ["XIAO ESP32-S3 Sense (camera + mic, you have one)", "Small speaker or bone-conduction transducer", "Custom flex/rigid PCB", "Printed frame"],
    cost: "£40–90", time: "2–3 months",
    links: [
      { label: "XIAO ESP32-S3 Sense", url: "https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/" },
      { label: "Ollama (local models)", url: "https://ollama.com/" }
    ]
  },

  // ---------- AI & edge ML ----------
  {
    id: "gesture-ml", track: "ai", level: 3, title: "Gesture recognition on a microcontroller",
    summary: "Train a tiny model on IMU data to recognise gestures (swipe, punch, circle) and run it on the board. Great trigger for repulsors and helmets.",
    skills: ["Data collection", "Training small models", "Deploying to MCU (TFLite Micro)", "Model accuracy vs size"],
    parts: ["XIAO nRF52840 Sense or Arduino Nano 33 BLE Sense", "USB cable"],
    cost: "£15–35", time: "2 weekends",
    links: [
      { label: "Edge Impulse docs", url: "https://docs.edgeimpulse.com/" },
      { label: "Arduino ML guides", url: "https://docs.arduino.cc/" },
      { label: "Paul McWhorter: 9-axis IMU lessons", url: "https://toptechboy.com/arduino-based-9-axis-inertial-measurement-unit-imu-based-on-bno055-sensor/" }
    ]
  },
  {
    id: "wake-word", track: "ai", level: 3, title: "Offline wake word & voice commands",
    summary: "\"Jarvis, open faceplate\": run a wake-word and command model locally on an ESP32-S3, with no cloud needed.",
    skills: ["Audio ML", "I²S microphones", "Keyword spotting", "Integrating with other projects"],
    parts: ["ESP32-S3 board with PSRAM", "INMP441 mic", "Small speaker + MAX98357A amp"],
    cost: "£15–30", time: "2–3 weekends",
    links: [
      { label: "Espressif ESP-SR", url: "https://github.com/espressif/esp-sr" },
      { label: "Edge Impulse keyword spotting", url: "https://docs.edgeimpulse.com/" }
    ]
  },
  {
    id: "vision-pi", track: "ai", level: 3, title: "Object-detecting camera",
    summary: "A Raspberry Pi 5 with an AI accelerator or AI camera that recognises people, pets or parcels and triggers actions.",
    skills: ["Python on Linux", "Object detection models", "AI accelerators (Hailo / IMX500)", "MQTT messaging"],
    parts: ["Raspberry Pi 5 (4–8 GB)", "Raspberry Pi AI Camera or AI HAT+", "Official PSU + cooler"],
    cost: "£110–170", time: "2–3 weekends",
    links: [
      { label: "Raspberry Pi AI docs", url: "https://www.raspberrypi.com/documentation/accessories/ai-camera.html" },
      { label: "Frigate NVR", url: "https://frigate.video/" },
      { label: "Paul McWhorter: AI on the Edge with Pi 5", url: "https://toptechboy.com/ai-on-the-edge-with-the-raspberry-pi-5/" },
      { label: "Paul McWhorter: YOLO on Raspberry Pi", url: "https://toptechboy.com/yolo-on-raspberry-pi-lessons/" }
    ]
  },
  {
    id: "local-assistant", track: "ai", level: 4, title: "Local AI home assistant",
    summary: "Your own voice assistant: wake word on an ESP32 satellite, speech-to-text and a local LLM on a mini PC, controlling Home Assistant. Private, no subscriptions.",
    skills: ["Home Assistant voice pipeline", "Local LLMs", "Speech-to-text / text-to-speech", "Networking"],
    parts: ["Mini PC or Pi 5 (more RAM = bigger models)", "ESP32-S3 voice satellite", "Speaker + mic"],
    cost: "£80–300 (depends on the PC)", time: "1 month",
    links: [
      { label: "Home Assistant voice control", url: "https://www.home-assistant.io/voice_control/" },
      { label: "Ollama", url: "https://ollama.com/" }
    ]
  },

  // ---------- Home automation ----------
  {
    id: "ha-setup", track: "home", level: 1, title: "Set up Home Assistant",
    summary: "Install Home Assistant on a Pi or mini PC, add your existing smart devices, and build a first dashboard and automation.",
    skills: ["Home Assistant", "Automations", "Dashboards", "Backups"],
    parts: ["Raspberry Pi 5 + SSD, or Home Assistant Green", "Ethernet cable"],
    cost: "£70–120", time: "1 weekend",
    links: [
      { label: "Home Assistant: get started", url: "https://www.home-assistant.io/installation/" }
    ]
  },
  {
    id: "esphome-sensors", track: "home", level: 2, title: "ESPHome room sensors",
    summary: "Cheap ESP32 boards with temperature, humidity, light and mmWave presence sensors, configured in YAML and added to Home Assistant automatically.",
    skills: ["ESPHome YAML", "Presence detection (mmWave)", "OTA updates", "Small enclosures"],
    parts: ["ESP32-C6 Super Mini (you have one)", "SHT40 / BME280", "LD2410 mmWave sensor", "USB power"],
    cost: "£10–20 per room", time: "1 weekend",
    links: [
      { label: "ESPHome", url: "https://esphome.io/" },
      { label: "Random Nerd Tutorials (ESPHome)", url: "https://randomnerdtutorials.com/" }
    ]
  },
  {
    id: "zigbee", track: "home", level: 2, title: "Zigbee network & smart switches",
    summary: "Add a Zigbee coordinator and run certified smart plugs, buttons, door sensors and bulbs locally via ZHA or Zigbee2MQTT.",
    skills: ["Zigbee mesh", "MQTT", "Device pairing", "Reliable automations"],
    parts: ["Zigbee USB coordinator (e.g. SONOFF ZBDongle / SLZB)", "Door/motion sensors", "Certified smart plugs"],
    cost: "£40–80", time: "1 weekend",
    links: [
      { label: "Zigbee2MQTT", url: "https://www.zigbee2mqtt.io/" },
      { label: "Home Assistant ZHA", url: "https://www.home-assistant.io/integrations/zha/" }
    ]
  },
  {
    id: "energy-monitor", track: "home", level: 3, title: "Whole-home energy monitor",
    summary: "Clamp-on current transformers (no mains wiring) read live energy use into Home Assistant's energy dashboard.",
    skills: ["CT clamps & safe isolation", "ADCs & calibration", "Energy dashboards", "Custom ESPHome components"],
    parts: ["ESP32 + CT sensor board (e.g. a kit designed for ESPHome)", "SCT-013 clamps", "Enclosure"],
    cost: "£40–70", time: "2 weekends",
    links: [
      { label: "Home Assistant energy", url: "https://www.home-assistant.io/docs/energy/" },
      { label: "ESPHome sensors", url: "https://esphome.io/" }
    ]
  },
  {
    id: "custom-ha-pcb", track: "home", level: 4, title: "Custom multi-sensor PCB",
    summary: "Combine your ESPHome room sensor into one tidy board of your own: ESP32, presence, air quality, temperature and an LED, in a printed wall case.",
    skills: ["Full PCB design → assembly", "Sensor placement & heat isolation", "Production thinking (BOMs, panels)"],
    parts: ["Custom PCBA", "SCD40 CO₂ sensor", "LD2410 mmWave", "SHT40"],
    cost: "£50–100 for 5", time: "1 month",
    links: [
      { label: "KiCad", url: "https://www.kicad.org/" },
      { label: "ESPHome", url: "https://esphome.io/" }
    ]
  }
];

// The step-by-step journey: every project in the order to build it, grouped by roadmap stage.
window.PATH = [
  ["breadboard-basics", "soldering-kit", "555-timer", "bench-psu"],
  ["arduino-starter", "ha-setup", "esp32-web", "pico-servo", "esphome-sensors", "arc-reactor", "ble-remote", "zigbee"],
  ["kicad-led-badge", "smd-breakout", "led-cuffs", "repulsor", "esp32-devboard", "energy-monitor"],
  ["gesture-ml", "fitness-band", "servo-helmet", "wake-word", "notify-glasses", "vision-pi", "flex-pcb", "custom-ha-pcb"],
  ["smartwatch", "hud-glasses", "hud-helmet", "local-assistant", "ai-glasses", "suit-network"]
];

// ---------- Side quests: optional projects outside the main path ----------
// after = the main-path step to finish first.
window.PROJECTS.push(
  // Step 1 spin-offs
  { id: "logic-switches", track: "foundations", level: 1, after: 1, side: true, title: "Logic gates with switches",
    summary: "Make AND, OR and NOT gates from push buttons and an LED, then wire a light you can switch from two places, just like a staircase light.",
    skills: ["Series & parallel switching", "Logic (AND/OR/NOT/XOR)", "Two-way switching"], parts: ["Breadboard, LEDs, resistors", "2 push buttons, 2 slide switches (SPDT)"],
    cost: "£0–5 (online: free)", time: "1 evening", links: [{ label: "Tinkercad Circuits", url: "https://www.tinkercad.com/circuits" }] },
  { id: "rgb-mixer", track: "foundations", level: 1, after: 1, side: true, title: "RGB colour mixer",
    summary: "Mix any colour with an RGB LED and three knobs. You'll see Ohm's law control brightness in real time.",
    skills: ["Potentiometers as variable resistors", "Minimum-resistance safety", "Colour mixing"], parts: ["Common-cathode RGB LED", "3× 10 kΩ potentiometers", "3× 220 Ω resistors"],
    cost: "£3–5 (online: free)", time: "1 evening", links: [{ label: "Tinkercad Circuits", url: "https://www.tinkercad.com/circuits" }] },
  { id: "morse-key", track: "foundations", level: 1, after: 1, side: true, title: "Morse code signal lamp",
    summary: "A button-operated signal lamp and buzzer. Learn to tap out your name, and send messages across a room.",
    skills: ["Switches", "Active buzzers", "Current sharing between parts"], parts: ["Push button", "Bright LED + resistor", "5 V active buzzer"],
    cost: "£2–4 (online: free)", time: "1 evening", links: [{ label: "Tinkercad Circuits", url: "https://www.tinkercad.com/circuits" }] },
  { id: "steady-hand", track: "foundations", level: 1, after: 1, side: true, title: "Steady-hand game",
    summary: "The classic buzz-wire game: guide a loop along a bent wire. Touch it and the LED and buzzer go off. Add a green 'finish' light.",
    skills: ["Circuits as switches", "Bare-wire contacts", "Building a usable object"], parts: ["Thick bare copper wire or a coat hanger", "LEDs, resistors, active buzzer", "Wood or cardboard base"],
    cost: "£3–8", time: "1 afternoon", links: [{ label: "Tinkercad Circuits", url: "https://www.tinkercad.com/circuits" }] },
  { id: "touch-sensor", track: "foundations", level: 2, after: 1, side: true, title: "Touch & rain sensor",
    summary: "Two transistors make an amplifier so sensitive it lights an LED when you touch two wires, or when a raindrop lands on them.",
    skills: ["Transistors as amplifiers (Darlington pair)", "Very small currents", "Sensors from bare wire"], parts: ["2× BC547 NPN transistors", "LED, 220 Ω and 1 kΩ resistors", "Two bare wires or a strip of stripboard"],
    cost: "£2–4 (online: free)", time: "1 evening", links: [{ label: "SparkFun: Transistors", url: "https://learn.sparkfun.com/tutorials/transistors" }] },
  { id: "paper-circuit", track: "wearables", level: 1, after: 1, side: true, title: "Light-up paper badge",
    summary: "Copper tape, a coin cell and stick-on LEDs make a glowing card or a mini paper arc-reactor badge. Your first wearable, no soldering needed.",
    skills: ["Flat circuits", "Coin cells", "Making switches from paper"], parts: ["Copper tape with conductive adhesive", "CR2032 + paper or a binder clip", "Flat 'sticker' LEDs or 3 mm LEDs", "Card"],
    cost: "£8–12", time: "1 evening", links: [{ label: "Adafruit wearables", url: "https://learn.adafruit.com/category/wearables" }] },

  // Showcase builds
  { id: "radar-screen", track: "home", level: 3, after: 9, side: true, title: "Room radar screen",
    summary: "An LD2450 radar tracks up to three people, and a round display shows them as blips on a sweeping radar screen. It also feeds room zones to Home Assistant.",
    skills: ["UART sensor data", "Polar ↔ x/y maths", "Round displays", "ESPHome zones"], parts: ["ESP32-C6 Super Mini (you have one)", "HLK-LD2450 radar", "1.28\" GC9A01 round display"],
    cost: "£20–30", time: "2–3 weekends", links: [{ label: "ESPHome", url: "https://esphome.io/" }] },
  { id: "thermal-vision", track: "armour", level: 3, after: 9, side: true, title: "Thermal vision camera",
    summary: "An MLX90640 thermal sensor sees heat. Show it as a false-colour image on a screen, then put it in your helmet HUD.",
    skills: ["I²C at high speed", "Colour maps", "Image upscaling (interpolation)"], parts: ["MLX90640 thermal camera breakout (55° or 110°)", "ESP32-S3 (your XIAO)", "ILI9341 or round display"],
    cost: "£50–70", time: "2–3 weekends", links: [{ label: "Adafruit MLX90640 guide", url: "https://learn.adafruit.com/adafruit-mlx90640-ir-thermal-camera" }] },
  { id: "wrist-terminal", track: "wearables", level: 4, after: 20, side: true, title: "Wrist terminal (your own wrist computer)", tags: ["pip-boy", "pipboy", "talking wrist computer", "fallout"],
    summary: "A retro-futuristic computer for your forearm: big screen, a dial and buttons, tabs for vitals, sensors, map, radio and home control. Your own name, look and style.",
    skills: ["UI design (LVGL)", "Rotary encoders", "GPS, audio, sensors together", "Large wearable enclosures"], parts: ["XIAO ESP32-S3 or an ESP32-S3 board with PSRAM", "2.8\"–3.5\" SPI TFT (ILI9341 / ST7796)", "Rotary encoder + 3 buttons", "GPS module, MAX98357A amp + speaker", "2000 mAh LiPo, printed shell"],
    cost: "£50–90", time: "1–2 months", links: [{ label: "LVGL", url: "https://lvgl.io/" }, { label: "Wokwi (prototype the UI online)", url: "https://wokwi.com/" }] },
  { id: "heartbeat-reactor", track: "armour", level: 3, after: 20, side: true, title: "Heartbeat arc reactor",
    summary: "Your arc reactor pulses in time with your real heartbeat, and shifts colour from calm blue to red as your heart rate rises.",
    skills: ["Beat detection", "Mapping data to light", "Combining two projects"], parts: ["Your arc reactor (Step 10)", "MAX30102 sensor on a finger or earlobe clip"],
    cost: "£5–10 extra", time: "1–2 weekends", links: [{ label: "SparkFun MAX3010x library", url: "https://github.com/sparkfun/SparkFun_MAX3010x_Sensor_Library" }] },
  { id: "gesture-home", track: "home", level: 3, after: 19, side: true, title: "Gesture-controlled home",
    summary: "Wave to control your lights. Either a gesture ring with a motion sensor, or a radar that sees your hand swipe, sending commands to Home Assistant.",
    skills: ["Gesture models", "MQTT / webhooks", "Radar tracking"], parts: ["Option A: small ESP32 + IMU + LiPo (a ring or wristband)", "Option B: HLK-LD2450 radar + ESP32-C6"],
    cost: "£15–30", time: "2–3 weekends", links: [{ label: "Edge Impulse", url: "https://docs.edgeimpulse.com/" }, { label: "Home Assistant", url: "https://www.home-assistant.io/" }] },
  { id: "desk-companion", track: "ai", level: 4, after: 22, side: true, title: "Desk AI companion",
    summary: "A little desk robot with animated eyes on a round screen. Say 'Hey Jarvis', ask it anything, show it things with its camera, and let it control your home. Its brain is Claude.",
    skills: ["Animated faces on displays", "Voice pipelines", "Calling an AI API from a server", "Vision prompts"], parts: ["XIAO ESP32-S3 Sense (camera + mic)", "1.28\" round display, MAX98357A amp + speaker", "A computer to run a small Python server", "An Anthropic API key (pay per use)"],
    cost: "£20–35 + small API cost", time: "1 month", links: [{ label: "Claude API docs", url: "https://docs.anthropic.com/" }] },
  { id: "badge-v2", track: "pcb", level: 4, after: 17, side: true, title: "Custom KiCad badge v2",
    summary: "Your own emblem as a PCB: custom shape, artwork in copper and silkscreen, addressable LEDs, USB-C charging and buttons. A board you'll be proud to wear.",
    skills: ["PCB artwork", "SMD LEDs", "USB-C + charging (from Step 17)", "PCBA"], parts: ["ESP32-C3 or C6 module", "8–16 small WS2812-style LEDs", "USB-C, charger IC, small LiPo", "Assembled boards from your fab"],
    cost: "£30–60 for 5", time: "1 month", links: [{ label: "KiCad", url: "https://www.kicad.org/" }] },
  { id: "subtitle-glasses", track: "glasses", level: 4, after: 28, side: true, title: "Live subtitle glasses",
    summary: "What people say appears as subtitles in your HUD. Speech-to-text runs on your phone or computer and sends the words to your glasses.",
    skills: ["Speech-to-text", "Web Bluetooth", "Scrolling text on tiny displays", "Latency"], parts: ["Your HUD glasses (Step 28)", "An Android phone with Chrome, or a computer running Whisper"],
    cost: "£0–10 extra", time: "2–3 weekends", links: [{ label: "Web Speech API (MDN)", url: "https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API" }] },
  { id: "object-hud", track: "glasses", level: 5, after: 28, side: true, title: "Object-recognising HUD glasses",
    summary: "A camera on your glasses runs an object-detection model on the chip and labels what you're looking at on the HUD, with no internet needed.",
    skills: ["Object detection (FOMO)", "Running vision models on an ESP32-S3", "Camera + display together"], parts: ["XIAO ESP32-S3 Sense", "Your HUD optics and OLED (Step 28)"],
    cost: "£10–20 extra", time: "1 month", links: [{ label: "Edge Impulse object detection", url: "https://docs.edgeimpulse.com/" }] }  ,
  { id: "led-jacket", track: "wearables", level: 3, after: 15, side: true, title: "Sound-reactive LED jacket",
    summary: "Your Step 15 cuff, scaled up to a whole jacket: LED strips along the seams and back panel that pulse to music, with modes you switch from your phone.",
    skills: ["Power for many LEDs on the body", "Sewing in electronics", "Multiple LED zones", "Phone control"], parts: ["XIAO ESP32-S3 Sense (mic built in)", "2–4 m flexible WS2812B strip (60/m) or LED fibre", "USB power bank (5 V, 3 A)", "Silicone wire, connectors, a jacket"],
    cost: "£35–70", time: "2–4 weekends", links: [{ label: "WLED (sound-reactive builds)", url: "https://kno.wled.ge/" }, { label: "Adafruit wearables", url: "https://learn.adafruit.com/category/wearables" }] },
  { id: "smart-mirror", track: "home", level: 3, after: 9, side: true, title: "Smart mirror",
    summary: "A mirror that shows the time, weather, your calendar and Home Assistant info, and pops up the doorbell camera when someone rings.",
    skills: ["Raspberry Pi kiosk setup", "Two-way mirrors", "Modular dashboards (MagicMirror²)", "Home Assistant integration"], parts: ["Raspberry Pi 4/5 (or an old laptop board)", "Old monitor or TV panel", "Two-way mirror acrylic or glass", "Wooden frame, motion or mmWave sensor"],
    cost: "£60–150", time: "2–4 weekends", links: [{ label: "MagicMirror²", url: "https://magicmirror.builders/" }] },
  { id: "smart-visor", track: "armour", level: 5, after: 29, side: true, title: "Smart helmet visor",
    summary: "Upgrade your helmet HUD into a smart visor: a rear-view camera, voice commands, and status readouts from the whole suit.",
    skills: ["Multiple camera streams", "Voice commands offline", "HUD layout", "Heat & power in a sealed helmet"], parts: ["Your helmet HUD (Step 29)", "Second camera (rear view) or an ESP32-S3 camera streaming over Wi-Fi", "Wake word board from Step 22"],
    cost: "£30–60 extra", time: "1–2 months", links: [{ label: "Raspberry Pi camera docs", url: "https://www.raspberrypi.com/documentation/computers/camera_software.html" }] }  ,
  { id: "led-wings", track: "armour", level: 4, after: 21, side: true, title: "Moving LED wings",
    summary: "Wings on a backpack frame that spread and fold with servos and glow with addressable LEDs, controlled from your phone.",
    skills: ["Linkages & leverage", "High-current servo power", "Lightweight structures", "Phone control"], parts: ["2–4 high-torque servos (or linear actuators)", "Aluminium/carbon tube frame on a backpack harness", "WS2812B strip or LED feathers", "ESP32, UBEC, 2S Li-ion pack"],
    cost: "£80–160", time: "1–2 months", links: [{ label: "WLED", url: "https://kno.wled.ge/" }] },
  { id: "cyber-mask", track: "armour", level: 3, after: 15, side: true, title: "Cyber mask with voice changer",
    summary: "A mask with an LED-matrix mouth that moves when you talk, glowing eye panels, and a voice changer for a robotic voice.",
    skills: ["LED matrices", "Sound-reactive animation", "Real-time audio effects", "Breathable mask design"], parts: ["XIAO ESP32-S3 Sense (mic)", "8×32 WS2812B matrix or MAX7219 panels", "Voice changer module, or a Pi Zero 2 W with a USB sound card", "Small speaker + amp, printed mask"],
    cost: "£35–70", time: "1 month", links: [{ label: "Adafruit cosplay & props", url: "https://learn.adafruit.com/category/costuming" }] },
  { id: "wall-detector", track: "foundations", level: 2, after: 3, side: true, title: "Hidden-object detector",
    summary: "A three-in-one scanner: finds metal (pipes, nails), studs behind plasterboard, and live mains cables, built from oscillators, capacitance and a super-sensitive amplifier.",
    skills: ["LC oscillators", "Capacitive sensing", "Non-contact voltage detection", "Calibration"], parts: ["ESP32 (C6 or XIAO)", "Enamelled wire for a search coil", "Copper-foil sense plate", "BC547 transistors, LED bar, buzzer"],
    cost: "£10–20", time: "2–3 weekends", links: [{ label: "Falstad (oscillators)", url: "https://www.falstad.com/circuit/" }] },
  { id: "goth-pendant", track: "goth", level: 2, after: 10, side: true, title: "Candle-flicker jewellery & corset lights",
    summary: "A pendant, choker or corset with candle-flicker glow in deep red or violet, small and efficient enough to run all night.",
    skills: ["Realistic flicker effects", "Ultra-low power", "Tiny boards", "Jewellery-scale enclosures"], parts: ["XIAO ESP32-C6 / Seeed XIAO or an ATtiny", "1–3 small WS2812 or red LEDs", "Small LiPo or coin cell", "Resin, metal findings or a printed setting"],
    cost: "£10–20", time: "1–2 weekends", links: [{ label: "Adafruit jewellery projects", url: "https://learn.adafruit.com/category/wearables" }] },
  { id: "club-harness", track: "alt", level: 2, after: 7, side: true, title: "Light-up harness (clubwear)",
    summary: "LED strip or EL-style lighting built into a leather or webbing harness, with sound-reactive and slow-glow modes, and quick-release safety in mind.",
    skills: ["Body-safe wearable power", "Sound-reactive light", "Durable mounting on straps", "Quick-release design"], parts: ["Harness (leather or webbing)", "Flexible neon LED strip or silicone-sleeved WS2812B", "XIAO ESP32-S3 Sense", "USB power bank"],
    cost: "£25–50", time: "2 weekends", links: [{ label: "WLED", url: "https://kno.wled.ge/" }] },
  { id: "status-band", exact: "scene-colour.html", track: "wearables", level: 2, after: 11, side: true, title: "Status band (bracelet or pendant)",
    summary: "Three lights on your wrist or round your neck that tell people how you feel about company: green for happy to chat, yellow for ask me first, red for not now. Hold a button to change colour, and it lasts all day on a tiny battery.",
    skills: ["Long-press buttons", "Light sleep", "LED resistor maths", "3D-printed pods"], parts: ["ESP32-C6 Super Mini", "3 frosted 3 mm LEDs + resistors", "3 tactile buttons", "150 mAh LiPo with protection + 100 mA USB-C charger board (MCP73831 type)"],
    cost: "£20–25", time: "1 evening + a weekend", links: [{ label: "Exact build: status band", url: "scene-colour.html" }], tags: ["scene colour", "status band", "social battery", "bracelet", "pendant"] },
  { id: "status-checkin", track: "wearables", level: 3, after: 11, side: true, title: "Scene jewels with \"are you OK?\"",
    summary: "A round bracelet jewel and a droplet necklace that glow in colours you choose: come and talk, ask me first, not now. Press the bracelet to ask \"are you OK?\", and the necklace answers with a press for yes or a hold for no. If nobody answers, it tells you that too. Set the colours from your phone.",
    skills: ["ESP-NOW radio", "Press and hold", "Settings web page", "Receipts and timeouts", "Fail-safe design", "Battery sums"], parts: ["2 Seeed XIAO ESP32-C6", "2 WS2812B LEDs, 2 firm tactile switches", "2 coin vibration motors + MOSFETs", "2 × 300 mAh LiPo with protection", "Printed jewel cases with clear gem tops"],
    cost: "£40–50 for two", time: "1 evening + 2 weekends", links: [{ label: "Status band", url: "scene-colour.html" }, { label: "ESP-NOW docs", url: "https://docs.espressif.com/projects/esp-idf/en/stable/esp32c6/api-reference/network/esp_now.html" }], tags: ["scene colour", "status band", "are you ok", "check in", "hot tub", "jewel", "droplet", "necklace", "bracelet"] },
  { id: "status-band-pcb", exact: "status-band-pcb.html", track: "pcb", level: 3, after: 13, side: true, title: "Design your own Status Band PCB",
    summary: "Turn the status band into a small circuit board you designed yourself. You get a brief, limits and a reviewer that reads your KiCad files: it says what works, asks about what doesn't, and only gives an answer if you ask for it.",
    skills: ["Design from a brief", "Battery power paths", "Reading datasheets", "Design review", "Board bring-up"], parts: ["KiCad (free)", "ESP32-C6 Super Mini", "150 mAh LiPo with protection", "Your own PCB from a board factory", "SMD resistors, capacitors, LEDs and buttons"],
    cost: "Free to design", time: "A few weekends to design", links: [{ label: "Design challenge: Status Band PCB", url: "status-band-pcb.html" }], tags: ["status band", "kicad", "design challenge", "review"] },
  { id: "signal-band", exact: "scene-colour.html", track: "alt", level: 2, after: 11, side: true, title: "Signal-colour wristbands",
    summary: "A wristband whose colour you set to signal your status or preferences at events, like the coloured wristbands some clubs and lifestyle events use. Change it discreetly with a button or your phone.",
    skills: ["BLE phone control", "Low-power design", "Clear, readable signals", "Privacy by design"], parts: ["ESP32-C6 Super Mini or XIAO nRF52840", "2–6 small RGB LEDs + diffuser", "Small LiPo, silicone band"],
    cost: "£10–20", time: "1–2 weekends", links: [{ label: "Exact build: status band (bracelet and pendant)", url: "scene-colour.html" }, { label: "nRF Connect app", url: "https://www.nordicsemi.com/Products/Development-tools/nRF-Connect-for-mobile" }], tags: ["scene colour", "bracelet", "pendant"] },
  { id: "fursuit-tech", track: "furry", level: 3, after: 8, side: true, title: "Fursuit tech: cooling, eyes & ears",
    summary: "Make a fursuit head cooler and more expressive: a quiet cooling fan, animated LED or screen eyes, and ears that move with servos.",
    skills: ["Quiet airflow and cooling", "Animated eyes on displays", "Lightweight servo mechanisms", "Head-mounted power"], parts: ["Small 5 V blower fans", "2× round GC9A01 displays or LED eyes", "2× micro servos (SG90) for ears", "ESP32, power bank"],
    cost: "£30–60", time: "1 month", links: [{ label: "Adafruit animated eyes (Uncanny Eyes)", url: "https://learn.adafruit.com/animated-electronic-eyes" }] }  ,
  // Goth
  { id: "haunted-cabinet", track: "goth", level: 2, after: 9, side: true, title: "Haunted cabinet",
    summary: "A curiosity cabinet that wakes when someone approaches: candles flicker, a light glows behind the glass, and something whispers.",
    skills: ["Presence sensing", "Sound playback", "Timed light sequences", "Hiding electronics"], parts: ["ESP32-C6 Super Mini", "PIR or LD2410 sensor", "DFPlayer Mini + small speaker", "Flame-effect LEDs"],
    cost: "£15–30", time: "2 weekends", links: [{ label: "DFPlayer Mini wiki", url: "https://wiki.dfrobot.com/DFPlayer_Mini_SKU_DFR0299" }] },
  { id: "mourning-locket", track: "goth", level: 3, after: 20, side: true, title: "Heartbeat mourning locket",
    summary: "A Victorian-style locket that softly glows in the rhythm of a recorded heartbeat: yours, or someone you love. Touch it to replay.",
    skills: ["Recording and replaying sensor data", "Touch sensing", "Tiny low-power builds"], parts: ["XIAO nRF52840 or ESP32-C6", "1 small LED + diffuser", "MAX30102 (only to record the heartbeat)", "Locket, small LiPo"],
    cost: "£15–30", time: "2 weekends", links: [{ label: "SparkFun MAX3010x library", url: "https://github.com/sparkfun/SparkFun_MAX3010x_Sensor_Library" }] },
  { id: "gothic-chandelier", track: "goth", level: 2, after: 9, side: true, title: "Gothic flame chandelier",
    summary: "An iron-look chandelier with an LED 'flame' in every candle, each flickering on its own, dimmable from Home Assistant.",
    skills: ["Independent LED animation", "Power distribution", "ESPHome lights"], parts: ["ESP32-C6", "One WS2812 LED per candle", "Faux candles or printed candle tubes", "5 V supply"],
    cost: "£25–50", time: "2–3 weekends", links: [{ label: "ESPHome light effects", url: "https://esphome.io/" }] },
  { id: "batwing-cape", track: "goth", level: 3, after: 15, side: true, title: "Bat-wing cape with LED veins",
    summary: "A cape with bat-wing ribs and glowing 'veins' that pulse slowly, or throb to music.",
    skills: ["Fibre optics / thin LED strips", "Sound-reactive animation", "Lightweight costume structure"], parts: ["XIAO ESP32-S3 Sense", "Side-glow fibre optic or 2–3 mm WS2812 strips", "Cape fabric, boning or thin rods", "Power bank"],
    cost: "£30–60", time: "1 month", links: [{ label: "Adafruit wearables", url: "https://learn.adafruit.com/category/wearables" }] },
  { id: "crow-skull", track: "goth", level: 3, after: 8, side: true, title: "Crow skull that watches you",
    summary: "A crow skull on a stand whose glowing eyes and head turn to follow anyone who walks past, with the occasional caw.",
    skills: ["Tracking with radar", "Servo motion", "Making motion feel alive"], parts: ["ESP32-C6", "HLK-LD2450 radar (or 2 PIR sensors)", "Micro servo", "2 small red LEDs, printed crow skull"],
    cost: "£20–35", time: "2 weekends", links: [{ label: "Printables (skull models)", url: "https://www.printables.com/" }] },

  // Furry
  { id: "fursuit-cooling", track: "furry", level: 2, after: 9, side: true, title: "Fursuit cooling & heat monitor",
    summary: "Fans that speed up automatically as your head heats up, plus a vibrating alert and phone warning before you overheat.",
    skills: ["Closed-loop control", "Temperature & humidity sensing", "Alerts"], parts: ["ESP32-C6 Super Mini", "SHT40 sensor", "2 small 5 V blower fans + MOSFET", "Vibration motor, power bank"],
    cost: "£15–25", time: "1–2 weekends", links: [{ label: "ESPHome", url: "https://esphome.io/" }] },
  { id: "emote-glove", track: "furry", level: 3, after: 11, side: true, title: "Emote glove & LED face panel",
    summary: "Buttons hidden in your paw glove switch expressions on an LED face panel inside the head: happy, angry, sleepy, love-hearts.",
    skills: ["Wireless links (ESP-NOW)", "LED matrix graphics", "Hidden controls"], parts: ["2 ESP32 boards (glove + head)", "LED matrix panel (e.g. 8×32 WS2812B or HUB75)", "4 small buttons", "Small LiPo for the glove"],
    cost: "£35–60", time: "3–4 weekends", links: [{ label: "ESP-NOW docs", url: "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/network/esp_now.html" }] },
  { id: "paw-pads", track: "furry", level: 2, after: 5, side: true, title: "Pressure-sensing paw pads",
    summary: "Force sensors under your paw pads: squeeze for squeaks or boops, and use them as hidden controls for your other suit tech.",
    skills: ["Force-sensitive resistors", "Analog thresholds", "Sound effects"], parts: ["4 small FSRs", "ESP32-C6 or XIAO", "DFPlayer Mini + speaker or a piezo", "Paw gloves"],
    cost: "£15–25", time: "1–2 weekends", links: [{ label: "Adafruit FSR guide", url: "https://learn.adafruit.com/force-sensitive-resistor-fsr" }] },
  { id: "muzzle-lights", track: "furry", level: 2, after: 15, side: true, title: "Voice-reactive muzzle lights",
    summary: "LEDs in the muzzle light up and pulse as you speak, so people can see your character talking.",
    skills: ["Microphone loudness", "Smoothing", "Fitting LEDs into foam"], parts: ["XIAO ESP32-S3 Sense (mic built in)", "Short WS2812B strip or LED dots", "Small LiPo or power bank"],
    cost: "£15–25", time: "1 weekend", links: [{ label: "Adafruit wearables", url: "https://learn.adafruit.com/category/wearables" }] },
  { id: "animatronic-tail", track: "furry", level: 3, after: 19, side: true, title: "Animatronic ears & tail with moods",
    summary: "A tail that wags and ears that move, driven by a motion sensor: wag faster when you're bouncing, droop when you sit still, perk up when you turn.",
    skills: ["Mood from motion data", "Tail mechanisms", "Battery-powered servos"], parts: ["ESP32-C6 + MPU6050 IMU", "2 micro servos (ears), 1–2 stronger servos (tail)", "Tail spine (printed segments or cable-driven)", "2S pack + UBEC or power bank"],
    cost: "£35–70", time: "1 month", links: [{ label: "Edge Impulse", url: "https://docs.edgeimpulse.com/" }] },
  { id: "tail-step-counter", track: "furry", level: 2, after: 8, side: true, title: "Tail-wag step counter",
    summary: "Your tail wags with every step and keeps count, so you can see how far you walked at a convention.",
    skills: ["Step detection", "Syncing motion to data", "Saving data across power-offs"], parts: ["ESP32-C6 + MPU6050", "Tail servo", "Small display or phone readout"],
    cost: "£15–30", time: "2 weekends", links: [{ label: "Random Nerd Tutorials: MPU6050", url: "https://randomnerdtutorials.com/arduino-mpu-6050-accelerometer-gyroscope/" }] },
  { id: "morse-ring", track: "wearables", level: 3, after: 11, side: true, title: "Morse-code notification ring",
    summary: "A chunky ring with a tiny vibration motor that taps out notifications or the time in Morse code against your finger.", skills: ["Haptics", "Morse encoding", "Tiny BLE builds"], parts: ["XIAO nRF52840 or ESP32-C6", "Coin vibration motor + transistor", "Tiny LiPo, printed ring"], cost: "£15–25", time: "2 weekends", links: [{"label": "Seeed XIAO nRF52840", "url": "https://wiki.seeedstudio.com/XIAO_BLE/"}] },
  { id: "mood-clips", track: "wearables", level: 2, after: 10, side: true, title: "Mood hair clips",
    summary: "A set of tiny glowing hair clips that change colour together, from a button or your phone, or to match your mood.", skills: ["Tiny LED builds", "Syncing devices (ESP-NOW)", "Colour palettes"], parts: ["2–4 tiny ESP32-C3/C6 boards", "1–3 WS2812 LEDs each", "Tiny LiPos, hair clips, resin or printed covers"], cost: "£20–40", time: "2 weekends", links: [{"label": "ESP-NOW docs", "url": "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/network/esp_now.html"}] },
  { id: "pocket-synth", track: "mcu", level: 2, after: 5, side: true, title: "Touch-pad pocket synth",
    summary: "A pocket synthesiser with copper touch pads as keys, a few sound modes and a tiny speaker.", skills: ["Capacitive touch", "Generating sound (I²S)", "Musical notes and frequencies"], parts: ["XIAO ESP32-S3 (has touch pins)", "Copper tape or PCB pads", "MAX98357A amp + small speaker"], cost: "£10–20", time: "1–2 weekends", links: [{"label": "Wokwi", "url": "https://wokwi.com/"}] },
  { id: "terrarium", track: "home", level: 2, after: 9, side: true, title: "Smart glowing terrarium",
    summary: "A terrarium that keeps its own humidity with an ultrasonic mister, runs a day/night light cycle, and glows softly at night.", skills: ["Closed-loop humidity control", "Light schedules", "ESPHome automations"], parts: ["ESP32-C6", "SHT40 sensor", "Ultrasonic mist module + MOSFET", "Plant grow LEDs + WS2812 night glow"], cost: "£25–45", time: "2 weekends", links: [{"label": "ESPHome", "url": "https://esphome.io/"}] },
  { id: "spell-gloves", track: "wearables", level: 3, after: 19, side: true, title: "Gesture spell gloves",
    summary: "Cast 'spells' with hand gestures: a flick throws light, a twist changes colour, a circle turns on the room lights.", skills: ["Gesture recognition", "Wearable LEDs", "Home Assistant triggers"], parts: ["XIAO ESP32-S3 or C6 + IMU", "NeoPixel jewel in the palm", "Glove, small LiPo"], cost: "£20–35", time: "3 weekends", links: [{"label": "Edge Impulse", "url": "https://docs.edgeimpulse.com/"}] },
  { id: "steampunk-bracer", track: "wearables", level: 3, after: 8, side: true, title: "Steampunk gauge bracer",
    summary: "A brass-look forearm bracer with real moving gauge needles showing temperature, battery and heart rate, plus glowing valves.", skills: ["Servo-driven gauges", "Sensor scaling", "Prop finishing (paint, weathering)"], parts: ["ESP32-C6", "2–3 micro servos as gauge needles", "SHT40, MAX30102", "Printed bracer + brass paint"], cost: "£25–45", time: "3 weekends", links: [{"label": "Printables", "url": "https://www.printables.com/"}] },
  { id: "prop-blaster", track: "armour", level: 3, after: 16, side: true, title: "Cosplay prop blaster", tags: ["sci-fi blaster", "recoil", "muzzle flash", "ammo counter"],
    summary: "A prop blaster with a muzzle flash, firing sound, vibration 'recoil', an ammo counter and infrared 'hits' you can score against a friend's target.", skills: ["Trigger state machines", "Haptic recoil", "Infrared send/receive", "Small displays"], parts: ["ESP32-C6", "Trigger switch, vibration motor + transistor", "NeoPixel, DFPlayer + speaker", "IR LED + IR receiver, small OLED"], cost: "£25–45", time: "3–4 weekends", links: [{"label": "IRremote library", "url": "https://github.com/Arduino-IRremote/Arduino-IRremote"}] },
  { id: "dnd-sign", track: "alt", level: 2, after: 9, side: true, title: "Discreet door sign",
    summary: "A small sign for a hotel or party room door that shows OPEN, OCCUPIED or DO NOT DISTURB, changed from your phone or a hidden button.", skills: ["E-paper or LED displays", "Phone control", "Battery life"], parts: ["ESP32-C6", "2.9\" e-paper display or small LED matrix", "Button, small LiPo, case with a hook"], cost: "£20–35", time: "1–2 weekends", links: [{"label": "ESPHome displays", "url": "https://esphome.io/"}] },
  { id: "mood-lighting", track: "alt", level: 1, after: 7, side: true, title: "Music-reactive room mood lighting",
    summary: "Room lighting with saved scenes (warm, dark red, slow pulse) and a music-reactive mode, switched from a phone or a remote.", skills: ["Scenes and presets", "Sound-reactive light", "Safe LED power"], parts: ["ESP32 board", "WS2812B strips", "5 V supply sized for the strips", "Optional mic (XIAO S3 Sense)"], cost: "£25–50", time: "1–2 weekends", links: [{"label": "WLED", "url": "https://kno.wled.ge/"}] },
  { id: "checkin-buzzers", track: "alt", level: 2, after: 11, side: true, title: "Consent check-in buzzer pair",
    summary: "Two wristbands linked together. Tap yours and your partner's vibrates a gentle 'are you OK?'; they reply with a tap: once for yes, twice to slow down.", skills: ["Device pairing (ESP-NOW/BLE)", "Haptic patterns", "Reliable messaging"], parts: ["2 small ESP32-C6 or XIAO boards", "2 vibration motors + transistors", "Buttons, small LiPos, bands"], cost: "£20–35", time: "2 weekends", links: [{"label": "ESP-NOW docs", "url": "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/network/esp_now.html"}] },
  { id: "safeword-band", track: "alt", level: 2, after: 11, side: true, title: "Safeword alert wristband",
    summary: "A wristband with a big, easy-to-find button. A long press sends a 'stop' alert: the partner's band vibrates hard and flashes, and their phone gets a notification.", skills: ["Fail-safe design", "Unmissable alerts", "Phone notifications"], parts: ["2 ESP32-C6 boards (or one band + phone)", "Large tactile button, vibration motor, LED", "Small LiPos, bands"], cost: "£20–35", time: "2 weekends", links: [{"label": "Home Assistant notifications", "url": "https://www.home-assistant.io/integrations/notify/"}] },
  { id: "scene-timer", track: "alt", level: 1, after: 5, side: true, title: "Scene timer & aftercare reminder",
    summary: "A bedside timer that tracks how long a scene has lasted, gives gentle check-in reminders, then switches to an aftercare mode with soft light and a reminder checklist (water, warmth, talk).", skills: ["Timers with millis()", "Displays and menus", "Gentle light and sound cues"], parts: ["ESP32 board", "Small OLED or round display", "Rotary encoder or buttons", "Soft LED + buzzer"], cost: "£15–25", time: "1–2 weekends", links: [{"label": "Wokwi", "url": "https://wokwi.com/"}] },
  { id: "partner-heartrate", track: "alt", level: 3, after: 20, side: true, title: "Shared heart-rate display",
    summary: "Your heart rate shown live on your partner's wristband or a bedside display, so you can see how each other is doing.", skills: ["BLE Heart Rate Service", "Relaying data between devices", "Clear data display"], parts: ["Your fitness band (Step 20) or a chest strap", "ESP32 + display for the partner", "Small LiPo"], cost: "£20–40", time: "2 weekends", links: [{"label": "nRF Connect app", "url": "https://www.nordicsemi.com/Products/Development-tools/nRF-Connect-for-mobile"}] },
  { id: "time-lock-box", track: "alt", level: 3, after: 9, side: true, title: "Time-lock box with emergency release",
    summary: "A lockable box (for keys, phone or toys) that opens only after a set time, with a mechanical emergency release that always works, even with dead batteries.", skills: ["Solenoid/servo latches", "Fail-safe mechanical design", "Timers that survive resets"], parts: ["ESP32-C6", "Servo or solenoid latch + MOSFET", "Display + buttons", "Wooden or printed box with a hidden key override"], cost: "£20–40", time: "2–3 weekends", links: [{"label": "Lock-style solenoid (Adafruit)", "url": "https://www.adafruit.com/product/1512"}] },
  {"id": "comm-hub", "track": "scifi", "level": 3, "after": 11, "side": true, "title": "Communicator home hub", "summary": "The heart of your communicator network: a hub that relays push-to-talk voice between communicators around the house, keeps track of who's online, and handles direct calls and group channels.", "skills": ["Audio over ESP-NOW / Wi-Fi", "Relaying and channels", "Device registry"], "parts": ["XIAO ESP32-S3 (or a Raspberry Pi for phone access)", "Optional: LoRa module (SX1262) for outdoor text pings", "USB power"], "cost": "£10–40", "time": "3–4 weekends", "links": [{"label": "ESP-NOW docs", "url": "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/network/esp_now.html"}]},
  {"id": "flip-communicator", "track": "scifi", "level": 3, "after": 11, "side": true, "title": "Flip-open communicator (classic style)", "summary": "A handheld communicator with a flip-up lid: open it and it chirps and opens a channel, talk, then flip it shut to end. Fan-inspired by classic sci-fi.", "skills": ["Lid switches (magnets / reed switches)", "Push-to-talk audio", "Sound effects", "Shell design"], "parts": ["XIAO ESP32-S3 Sense (mic built in)", "MAX98357A amp + small speaker", "Reed switch + magnet, LEDs", "Printed shell with a hinged lid, LiPo"], "cost": "£20–35", "time": "3 weekends", "links": [{"label": "Wokwi", "url": "https://wokwi.com/"}]},
  {"id": "tap-badge", "track": "scifi", "level": 3, "after": 11, "side": true, "title": "Tap badge communicator (modern style)", "summary": "A chest badge you tap to talk: tap, chirp, speak, and your voice comes out of the other badges. Fan-inspired by newer sci-fi.", "skills": ["Tap / touch detection", "Tiny audio builds", "Magnetic mounting", "Battery life"], "parts": ["XIAO ESP32-S3 Sense", "Small speaker + MAX98357A", "Tiny LiPo", "Printed or cast badge in your own design, magnets"], "cost": "£20–35", "time": "3 weekends", "links": [{"label": "Seeed XIAO ESP32-S3 Sense", "url": "https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/"}]},
  {"id": "team-badge", "exact": "team-communicator.html", "track": "scifi", "level": 3, "after": 11, "side": true, "title": "Team emblem communicator", "summary": "A chest emblem badge for a team of 3–4. Hold to talk to everyone or call one teammate, show each other's status colours on a light ring, and send an SOS. Badge to badge over ESP-NOW with a team PIN: no hub, so it works away from home.", "skills": ["ESP-NOW voice", "Encryption with a PIN", "LED ring status"], "parts": ["XIAO ESP32-S3 Sense", "MAX98357A amp + speaker, 1200 mAh LiPo", "12-LED ring behind your own emblem"], "cost": "£35–45 per badge", "time": "3 weekends", "links": [{"label": "Exact build: team emblem communicator", "url": "team-communicator.html"}, {"label": "KiCad", "url": "https://www.kicad.org/"}]},
  {"id": "optic-visor", "track": "scifi", "level": 3, "after": 8, "side": true, "title": "Ruby-lens 'optic blast' visor", "tags": ["cyclops", "visor"], "summary": "A wraparound visor with a ruby lens. Press a hidden button: it charges with a hum, then fires a bright red beam effect with sound. The lens can slide open with a servo.", "skills": ["Bright LED effects (pointing away from the eyes)", "Sound + light sync", "Servo mechanisms", "Visor optics"], "parts": ["ESP32-C6 or XIAO", "Bright red LED strip or a COB LED bar + MOSFET", "Red tinted acrylic lens", "DFPlayer + speaker, micro servo, LiPo"], "cost": "£25–45", "time": "3–4 weekends", "links": [{"label": "Adafruit cosplay & props", "url": "https://learn.adafruit.com/category/costuming"}]},
  {"id": "robot-skull", "track": "scifi", "level": 3, "after": 12, "side": true, "title": "Animatronic robot skull with roving eyes", "tags": ["terminator", "endoskeleton", "animatronic", "robot", "eyes"], "summary": "A metal-look robot skull whose glowing red eyes rove around the room on their own, then lock on and follow whoever walks in, with a jaw that moves when it talks. Everything you've learnt so far, in one build.", "skills": ["Two-axis eye mechanism with servos", "Lifelike random movement (millis, no delay)", "Tracking people with radar", "Sound with a synced jaw"], "parts": ["ESP32-C6 or XIAO ESP32-S3", "3 micro servos (eyes left-right, up-down, jaw) + a PCA9685 servo board", "HLK-LD2450 radar (or 2 PIR sensors)", "2 red LEDs + resistors, DFPlayer + speaker", "Printed skull and eye gimbal, 5 V 3 A supply"], "cost": "£35–60", "time": "3–4 weekends", "links": [{"label": "Printables (eye mechanism models)", "url": "https://www.printables.com/"}]},
  {"id": "flight-goggles", "track": "scifi", "level": 4, "after": 28, "side": true, "title": "Winged flight goggles with a mode-switching HUD", "tags": ["falcon", "goggles", "hud", "redwing"], "summary": "Red-lens flight goggles with a small HUD that switches modes at the press of a button or a head tilt: compass and speed, a radar of people nearby, a thermal view, and a live feed from your scout drone.", "skills": ["HUD modes and menus (a state machine)", "Sensor fusion: compass + IMU", "Receiving a live camera stream", "Head-worn power and comfort"], "parts": ["XIAO ESP32-S3 Sense", "Small OLED or round TFT + beam-splitter (Step 28)", "IMU with compass (e.g. BNO085)", "LD2450 radar, MLX90640 thermal (optional)", "Red tinted goggles, LiPo + charger"], "cost": "£50–90", "time": "1–2 months", "links": [{"label": "Exact build: smart sensor visor (the same HUD modes)", "url": "smart-visor.html"}]},
  {"id": "head-tracker", "track": "scifi", "level": 3, "after": 19, "side": true, "title": "Head tracker for a drone simulator", "tags": ["drone", "goggles", "simulator", "head steering", "design challenge"], "summary": "Learn to fly a drone on your computer, then steer it by turning your head. Two thumbsticks and a motion sensor become one USB game controller, and you design how the head steering feels.", "skills": ["Reading a gyro and dealing with drift", "USB game controllers", "Designing a control that feels right", "Safe hand-over between head and hands"], "parts": ["XIAO ESP32-S3 (you have one)", "MPU6050 motion sensor", "2× KY-023 thumbstick modules", "Push button, thin 4-wire cable", "A drone simulator (free to start)"], "cost": "£5–15", "time": "1–2 weekends", "links": [{"label": "FPV.SkyDive simulator (free to start)", "url": "https://store.steampowered.com/app/1278060/FPV.SkyDive"}]},
  {"id": "goggles-flight", "track": "scifi", "level": 3, "after": 19, "side": true, "title": "First flights through goggles", "tags": ["drone", "goggles", "fpv", "tiny whoop"], "summary": "See what a drone sees. Check over a small ready-made drone on the bench, fly it indoors by eye, then fly it through goggles that show its camera live.", "skills": ["Bench checks with the propellers off", "Testing what happens when the signal is lost", "Looking after lithium batteries", "Flying by live video, and the UK rules"], "parts": ["A small ready-to-fly drone kit with goggles, under 100 g", "Spare batteries for that drone", "Fire-resistant battery bag", "Safety glasses"], "cost": "£180–300", "time": "A few weeks of short flights", "links": [{"label": "CAA: flying by goggles (FPV)", "url": "https://www.caa.co.uk/drones/open-category/moving-on-to-more-advanced-flying/first-person-view-fpv/"}]},
  {"id": "scout-drone", "track": "scifi", "level": 5, "after": 28, "side": true, "title": "Wingmate scout drone", "tags": ["redwing", "falcon", "drone"], "summary": "A small scout drone that launches from your kit, streams its camera to your goggles' HUD, and flies home on command. You build the payload and the link; a proven flight controller keeps it in the air.", "skills": ["How drones stay level (PID control)", "Flight controller set-up", "Low-latency video links", "Fail-safes and the law"], "parts": ["Sub-250 g tiny-whoop frame with a ready flight controller (Betaflight)", "XIAO ESP32-S3 Sense as the camera payload", "1S LiPos + charger", "Radio transmitter (ELRS)", "Prop guards"], "cost": "£80–150", "time": "2–3 months", "links": [{"label": "UK CAA: drone and model aircraft rules", "url": "https://register-drones.caa.co.uk/"}, {"label": "Betaflight docs", "url": "https://betaflight.com/docs/wiki"}]},
  {"id": "engineer-visor", "exact": "smart-visor.html", "track": "scifi", "level": 4, "after": 28, "side": true, "title": "Slatted engineer's sensor visor", "summary": "A slatted visor you can see through, with a scanning LED bar on the front, and real sensing behind it: camera, thermal view and a small HUD.", "skills": ["See-through visor design", "Thermal + camera together", "HUD display", "Head-worn power"], "parts": ["XIAO ESP32-S3 Sense (camera)", "MLX90640 thermal sensor", "Small OLED + beam-splitter (Step 28)", "Thin LED bar, printed slatted visor"], "cost": "£60–100", "time": "1–2 months", "links": [{"label": "Exact build: smart sensor visor", "url": "smart-visor.html"}, {"label": "Adafruit MLX90640 guide", "url": "https://learn.adafruit.com/adafruit-mlx90640-ir-thermal-camera"}]},
  {"id": "tricorder", "track": "scifi", "level": 3, "after": 9, "side": true, "title": "Pocket science scanner", "summary": "A flip-open handheld scanner with a screen and real sensors: temperature, humidity, light, colour, distance, magnetic field and a thermal 'scan', with beeps and a scanning animation.", "skills": ["Many I²C sensors on one bus", "Menu UI", "Handheld design"], "parts": ["ESP32-S3 board", "2.0\"–2.8\" display", "BME280, TCS34725 colour, VL53L1X distance, magnetometer, optional MLX90640", "Buttons, LiPo, flip-open shell"], "cost": "£40–80", "time": "1 month", "links": [{"label": "Adafruit sensors", "url": "https://learn.adafruit.com/category/sensors"}]},
  {"id": "sonic-tool", "track": "scifi", "level": 3, "after": 12, "side": true, "title": "Sonic multi-tool wand", "summary": "A handheld wand with a glowing tip and a signature sound that really does things: turns the TV off by infrared, toggles your lights, scans NFC tags, and lights up dark corners.", "skills": ["IR remote codes", "Home Assistant triggers", "NFC", "Handheld prop design"], "parts": ["ESP32-C6", "Bright LED tip + diffuser, small speaker", "IR LED + receiver (to learn codes)", "PN532 NFC module, buttons, LiPo"], "cost": "£25–45", "time": "3 weekends", "links": [{"label": "IRremote library", "url": "https://github.com/Arduino-IRremote/Arduino-IRremote"}]},
  {"id": "hologram-projector", "track": "scifi", "level": 2, "after": 7, "side": true, "title": "'Hologram' pyramid projector", "summary": "A clear pyramid on top of a screen reflects four views so an image seems to float in mid-air (the Pepper's ghost illusion). Then feed it a live camera view, such as a plant, to make a live floating 'hologram'.", "skills": ["Pepper's ghost optics", "Video layout for 4 views", "Live camera streaming"], "parts": ["Old phone/tablet or a small HDMI screen", "Clear acrylic or PET sheet (to cut the pyramid)", "XIAO ESP32-S3 Sense camera (for the live stage)", "A computer or Raspberry Pi to arrange the views"], "cost": "£0–40", "time": "1–3 weekends", "links": [{"label": "Pepper's ghost (Wikipedia)", "url": "https://en.wikipedia.org/wiki/Pepper%27s_ghost"}], "tags": ["hologram", "pepper's ghost"]},
  {"id": "phaser-prop", "track": "scifi", "level": 2, "after": 16, "side": true, "title": "Hand blaster with setting dial", "summary": "A compact hand-blaster prop with a setting dial (from 'stun' to 'full'), charge-up sound, beam light and a power-level display.", "skills": ["Rotary switches / potentiometers", "Sound and light sync", "Prop design"], "parts": ["ESP32-C6", "Rotary switch or potentiometer", "Bright LED or NeoPixel stick in the emitter", "DFPlayer + speaker, trigger switch, LiPo"], "cost": "£20–35", "time": "2–3 weekends", "links": [{"label": "DFPlayer Mini wiki", "url": "https://wiki.dfrobot.com/DFPlayer_Mini_SKU_DFR0299"}], "tags": ["phaser"]},
  {"id": "web-shooters", "track": "scifi", "level": 2, "after": 16, "side": true, "title": "Wrist web-shooter gadgets", "summary": "Wrist gadgets triggered by a pressure pad in your palm: a 'thwip' sound, a flash of light, and a shot counter. Sound and light only.", "skills": ["Palm pressure triggers", "Compact wrist mounting", "Matching pair of devices"], "parts": ["2 small ESP32 boards (one per wrist) or one with long wires", "2 FSRs for the palm pads", "Small speaker, LEDs, LiPos"], "cost": "£20–35", "time": "2 weekends", "links": [{"label": "Adafruit FSR guide", "url": "https://learn.adafruit.com/force-sensitive-resistor-fsr"}], "tags": ["web shooter", "spider"]},
  {"id": "light-blade", "track": "scifi", "level": 3, "after": 19, "side": true, "title": "Light-blade with swing sounds", "summary": "A glowing blade prop that ignites with a rising animation, hums, swooshes when swung and flashes and crackles on impact, using a motion sensor.", "skills": ["Swing and clash detection with an IMU", "Sound layering", "LED strips in a tube", "Hilt design"], "parts": ["ESP32-S3 + MPU6050", "WS2812B strip (two strips back to back) in a polycarbonate tube", "I²S amp + speaker", "2S Li-ion or 18650 cells with protection, hilt shell"], "cost": "£40–80", "time": "1 month", "links": [{"label": "Adafruit prop guides", "url": "https://learn.adafruit.com/category/costuming"}], "tags": ["lightsaber"]},
  {"id": "ghost-meter", "track": "scifi", "level": 2, "after": 9, "side": true, "title": "Ghost-hunting meter", "summary": "A handheld ghost meter whose wings rise and lights climb as it 'detects' something. Underneath, it really measures magnetic fields and nearby presence.", "skills": ["Magnetometers", "Servo 'wings'", "LED bar graphs"], "parts": ["ESP32-C6", "Magnetometer (e.g. LIS3MDL) and/or LD2410", "2 micro servos", "LED bar graph, buzzer, printed shell"], "cost": "£20–35", "time": "2–3 weekends", "links": [{"label": "Printables", "url": "https://www.printables.com/"}], "tags": ["pke", "ghostbusters"]},
  {"id": "proton-pack", "track": "scifi", "level": 3, "after": 10, "side": true, "title": "Ghost-catching backpack", "summary": "A backpack prop with a spinning 'cyclotron' light ring, a power-cell bar graph, power-up and firing sounds, and a wand linked to the pack.", "skills": ["Multi-zone LED animation", "Sound effects", "Backpack frame weight", "Pack-to-wand wiring"], "parts": ["ESP32-S3", "4 cyclotron LED groups + WS2812 bar graph", "I²S amp + speaker", "Backpack frame (ALICE or printed), wand shell, battery pack"], "cost": "£60–150", "time": "1–2 months", "links": [{"label": "WLED", "url": "https://kno.wled.ge/"}], "tags": ["proton pack", "ghostbusters"]},
  {"id": "motion-tracker", "track": "scifi", "level": 3, "after": 9, "side": true, "title": "Motion tracker", "summary": "A handheld tracker that pings faster as something gets closer, with blips showing direction and distance on screen. It uses a real radar, so it works through thin walls.", "skills": ["Radar tracking", "Distance-to-sound mapping", "Handheld UI"], "parts": ["ESP32-C6", "HLK-LD2450 radar", "Display (round or rectangular)", "Buzzer or speaker, LiPo, shell"], "cost": "£25–40", "time": "2 weekends", "links": [{"label": "ESPHome", "url": "https://esphome.io/"}], "tags": ["motion tracker"]},
  {"id": "utility-belt", "track": "scifi", "level": 2, "after": 12, "side": true, "title": "Utility-belt gadget pouches", "summary": "A belt of gadget pouches: a torch, a 'grapple' launcher sound prop, an NFC scanner and your communicator, all powered from one battery pouch.", "skills": ["Modular power on a belt", "Connectors between pouches", "Several small gadgets"], "parts": ["ESP32-C6 boards", "Bright LED torch module, speaker", "NFC module (PN532)", "Belt, pouches, a central battery pack"], "cost": "£40–70", "time": "3–4 weekends", "links": [{"label": "Adafruit wearables", "url": "https://learn.adafruit.com/category/wearables"}], "tags": ["bat belt", "utility belt"]},
  {"id": "brainwave-helmet", "track": "scifi", "level": 3, "after": 11, "side": true, "title": "Brainwave light helmet", "summary": "A helmet full of lights that react to your focus and calm, read from a consumer EEG headband. For fun only: it's not a medical or mind-reading device.", "skills": ["Reading data from a headband over Bluetooth", "Mapping data to light", "Helmet wiring"], "parts": ["Consumer EEG headband that shares its data (e.g. NeuroSky-based)", "ESP32 board", "WS2812B strips", "Helmet shell, power bank"], "cost": "£60–120", "time": "3–4 weekends", "links": [{"label": "NeuroSky developer docs", "url": "https://developer.neurosky.com/"}], "tags": ["cerebro", "eeg"]},
  {"id": "weather-cloud", "exact": "weather-cloud.html", "track": "home", "level": 2, "after": 7, "side": true, "title": "Mood weather cloud", "tags": ["cloud lamp", "forecast", "weather lamp", "lightning", "rain"], "summary": "A fluffy cloud lamp that shows tomorrow's real forecast: soft gold for sun, grey drifting light for cloud, blue 'rain' falling down a curtain of LED strands, and lightning flashes with a thunder rumble when a storm is coming.", "skills": ["Reading a weather API (JSON)", "Mapping data to light", "Lightning and rain animations", "Diffusing light with fibre fill"], "parts": ["ESP32-C6 Super Mini (you have one)", "1 m WS2812B strip + a few short strands hanging below", "Paper lantern + pillow fibre fill", "Optional: small speaker + DFPlayer for thunder", "5 V USB supply"], "cost": "£15–30", "time": "1–2 weekends", "links": [{"label": "Open-Meteo (free weather API, no key)", "url": "https://open-meteo.com/"}]},
  {"id": "wall-ghost", "exact": "wall-ghost.html", "track": "goth", "level": 2, "after": 9, "side": true, "title": "Ghost in the walls", "tags": ["haunted house", "poltergeist", "halloween", "knocking", "whisper"], "summary": "Hidden sensors around a room notice when someone walks past, and somewhere else a knock, a whisper or a cold breath of air answers, so the 'ghost' seems to follow them.", "skills": ["Motion sensing (PIR and mmWave)", "Boards talking over ESP-NOW", "Solenoid knockers", "Making effects feel random"], "parts": ["2–4 ESP32-C6 boards", "PIR or LD2410 presence sensors", "Small push-pull solenoid + MOSFET + diode (the knocker)", "DFPlayer + small speaker (whispers)", "Optional: small fan for a cold breath, USB power banks"], "cost": "£25–50", "time": "2–3 weekends", "links": [{"label": "ESP-NOW (Espressif docs)", "url": "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/network/esp-now.html"}]},
  {"id": "laser-harp", "exact": "light-harp.html", "track": "mcu", "level": 2, "after": 9, "side": true, "title": "Light-beam harp", "tags": ["laser harp", "music", "midi", "instrument"], "summary": "A harp with strings made of light: break a beam with your hand and it plays a note. Starts with safe infrared beams, then adds a visible beam effect, and plays through a speaker or as a USB MIDI instrument on your computer.", "skills": ["Break-beam sensing", "Reading many sensors fast", "Sound and MIDI", "Making a playable instrument"], "parts": ["XIAO ESP32-S3 (native USB, so it can be a MIDI device)", "6–8 IR break-beam sensor pairs (or VL53L0X distance sensors)", "Optional: low-power (Class 2) red laser modules or bright LEDs + haze for visible beams", "Small speaker + MAX98357A amp", "Wooden or printed frame"], "cost": "£25–45", "time": "2–3 weekends", "links": [{"label": "Adafruit TinyUSB (USB MIDI)", "url": "https://github.com/adafruit/Adafruit_TinyUSB_Arduino"}]},
  {"id": "haunted-portrait", "exact": "haunted-portrait.html", "track": "goth", "level": 3, "after": 16, "side": true, "title": "Haunted portrait with eyes that follow you", "tags": ["haunted house", "halloween", "painting", "eyes follow you", "creepy portrait"], "summary": "A gloomy portrait whose eyes really turn to follow you as you walk across the room, then blink and glow if you stop and stare. A radar (or the camera) finds where you are; two servos move the eyes behind the canvas.", "skills": ["People tracking with radar", "Linked servo eye mechanism", "Smooth, lifelike movement", "Hiding mechanics in a frame"], "parts": ["ESP32-C6 or XIAO ESP32-S3 Sense", "HLK-LD2450 radar (or the Sense camera)", "2 micro servos + printed eye mechanism", "Printed or resin eyeballs, red LEDs", "Old picture frame and a printed portrait of your own design"], "cost": "£25–45", "time": "2–3 weekends", "links": [{"label": "LD2450 (Hi-Link)", "url": "https://www.hlktech.net/"}]},
  {"id": "pet-tether", "exact": "pet-collar.html", "track": "wearables", "level": 4, "after": 20, "side": true, "title": "Pet distance collar you can see through walls", "tags": ["dog collar", "cat collar", "pet tracker", "gps", "uwb", "find my pet", "see through walls"], "summary": "A light collar tag that knows how far it is from you. It glows and gives a gentle buzz when your pet wanders past a distance you set, sends its location when it's further away, and shows up on your smart glasses as a marker with an arrow and distance, so you can 'see' your pet through walls and hedges.", "skills": ["Radio distance (BLE, then UWB)", "GPS and LoRa for longer range", "Low-power design for a tiny battery", "HUD markers from direction and distance", "Pet-safe design"], "parts": ["Collar tag: XIAO ESP32-C6 or nRF52840, tiny LiPo, LED, small coin vibration motor", "Upgrade: UWB module pair (e.g. DW3000 boards) for accurate distance", "Far mode: small GPS module + LoRa (or a phone tracker tag)", "Your HUD glasses or visor, with a compass (magnetometer)", "Printed, light, break-away tag case"], "cost": "£30–80", "time": "1–2 months", "links": [{"label": "Qorvo DW3000 UWB", "url": "https://www.qorvo.com/products/p/DW3000"}, {"label": "The Things Network (LoRa)", "url": "https://www.thethingsnetwork.org/"}]},
  {"id": "pet-translator", "exact": "pet-translator.html", "track": "wearables", "level": 2, "after": 9, "side": true, "title": "Pet 'translator' collar", "tags": ["dog translator", "cat translator", "talking collar", "funny"], "summary": "A just-for-fun collar tag that guesses what your pet is up to from how it moves (running, sitting, shaking, scratching, zoomies) and says a silly line about it from a speaker near you, not on the pet.", "skills": ["Recognising activities from motion", "BLE between a tag and a base", "Playing sound clips", "Pet-friendly design"], "parts": ["Collar tag: XIAO nRF52840 Sense (built-in motion sensor) or XIAO ESP32-C6 + tiny IMU", "Tiny LiPo, light case", "Base: an ESP32 with a DFPlayer and speaker, or your phone"], "cost": "£20–35", "time": "2 weekends", "links": [{"label": "Edge Impulse (train motion models)", "url": "https://edgeimpulse.com/"}]},
  {"id": "gem-gauntlet", "exact": "gem-gauntlet.html", "track": "armour", "level": 3, "after": 16, "side": true, "title": "Six-gem power gauntlet", "tags": ["infinity gauntlet", "thanos", "infinity stones", "snap"], "summary": "A gauntlet with six glowing gems that light up one by one as you 'collect' them, then a full-power surge. A finger snap (or a fist clench) triggers your smart home: dim half the lights, play a sound, or start a scene.", "skills": ["Several LED zones from one data line", "Detecting a snap with a microphone", "Home Assistant webhooks", "Gauntlet construction"], "parts": ["XIAO ESP32-S3 Sense (its microphone hears the snap)", "6 NeoPixels (one per gem) or 6 small jewels", "Resin or printed translucent gems in six colours", "Flex sensor (optional), small LiPo, a glove base"], "cost": "£25–45", "time": "3–4 weekends", "links": [{"label": "Home Assistant webhook triggers", "url": "https://www.home-assistant.io/docs/automation/trigger/#webhook-trigger"}]},
  {"id": "storm-hammer", "exact": "storm-hammer.html", "track": "armour", "level": 3, "after": 16, "side": true, "title": "Storm hammer with lightning and thunder", "tags": ["thor", "mjolnir", "hammer", "lightning", "worthy"], "summary": "A war hammer prop whose head crackles with lightning LEDs and rumbles with thunder when you raise it or strike. Optional party trick: an electromagnet holds it to a steel plate and only lets go for your fingerprint.", "skills": ["Random 'lightning' animation", "Strike and raise detection with an IMU", "Layered sound effects", "Electromagnets and flyback diodes"], "parts": ["ESP32-C6 or XIAO ESP32-S3", "LED strip or filament-style LEDs inside a translucent head", "MPU6050, DFPlayer Mini + 3 W speaker", "Optional: 12 V electromagnet, MOSFET, diode, fingerprint sensor (R503)", "Li-ion pack in the handle"], "cost": "£35–70", "time": "1–2 months", "links": [{"label": "R503 fingerprint sensor (Adafruit library)", "url": "https://learn.adafruit.com/adafruit-optical-fingerprint-sensor"}]},
  {"id": "radar-sense-band", "track": "scifi", "level": 2, "after": 5, "side": true, "title": "Radar-sense haptic band", "summary": "A headband or wristband that vibrates more strongly as objects get closer, so you can 'feel' your surroundings. A fun experiment, not a safety or mobility aid.", "skills": ["Distance sensors", "Mapping distance to vibration", "Multiple sensor directions"], "parts": ["ESP32-C6", "2–4 VL53L1X time-of-flight sensors", "2–4 vibration motors + transistors", "Band, LiPo"], "cost": "£25–45", "time": "2 weekends", "links": [{"label": "Adafruit VL53L1X guide", "url": "https://learn.adafruit.com/adafruit-vl53l1x"}], "tags": ["daredevil", "radar sense"]},
  {"id": "charge-card", "track": "scifi", "level": 3, "after": 15, "side": true, "title": "Charge-up energy playing card", "tags": ["gambit", "playing card", "card", "kinetic", "charge", "cajun"], "summary": "A playing card prop that crackles into life when you flick it or pinch its corner: a flickering glow builds across the face and round the edges until the whole card blazes with energy, then pulses, ready to 'throw'. Thin LED filament or side-lit acrylic, a tiny chip and a coin cell or slim LiPo, all hidden inside a card-sized sandwich.", "skills": ["Charge-up light animation (state machine, millis)", "Tilt, touch and flick triggers", "Edge-lit acrylic and flexible LED filament", "Tiny power: coin cell vs slim LiPo", "Fitting electronics in a 2–3 mm thick prop"], "parts": ["ATtiny85 (SOIC) or ATtiny412, or a XIAO in a glove for the bigger version", "Flexible LED filament (3 V) or 0603 SMD LEDs, pink/magenta", "1 mm clear acrylic or PETG sheet cut to card size", "SW-200D tilt switch or TTP223 touch pad", "AO3400 logic-level MOSFET (SOT-23) + resistors", "CR2032 holder or a slim 3.7 V LiPo (e.g. 301230) + charger", "Printed card faces (your own design), thin wire, Kapton tape"], "cost": "£10–25", "time": "2–3 weekends", "links": [{"label": "Adafruit cosplay & props", "url": "https://learn.adafruit.com/category/costuming"}, {"label": "Wokwi (prototype the charge-up)", "url": "https://wokwi.com/"}]}
);

window.SIDE = [
  { title: "Step 1 spin-offs", blurb: "Quick, fun builds using what you learned in Step 1. Each adds one new idea. Most work fully online.", ids: ["logic-switches", "rgb-mixer", "morse-key", "steady-hand", "touch-sensor", "paper-circuit"] },
  { title: "Showcase builds", blurb: "Bigger projects that combine several steps. Each one says which step to finish first.", ids: ["smart-mirror", "radar-screen", "thermal-vision", "gesture-home", "led-jacket", "heartbeat-reactor", "wrist-terminal", "desk-companion", "badge-v2", "subtitle-glasses", "object-hud", "smart-visor", "led-wings", "cyber-mask", "wall-detector"] },
  { title: "🦇 Goth builds", blurb: "Candlelight, haunted objects, dark jewellery and dramatic wearables.", ids: ["goth-pendant", "haunted-cabinet", "gothic-chandelier", "crow-skull", "mourning-locket", "batwing-cape", "wall-ghost", "haunted-portrait"] },
  { title: "🐾 Furry builds", blurb: "Make your fursuit cooler, more expressive and more alive.", ids: ["paw-pads", "muzzle-lights", "fursuit-cooling", "tail-step-counter", "fursuit-tech", "emote-glove", "animatronic-tail"] },
  { title: "✨ More fun builds", blurb: "Props, gadgets and wearables that mix skills from across the path.", ids: ["status-band", "status-band-pcb", "status-checkin", "morse-ring", "mood-clips", "pocket-synth", "terrarium", "spell-gloves", "steampunk-bracer", "prop-blaster", "weather-cloud", "laser-harp"] },
  { title: "📡 Sci-fi props", blurb: "Fan-inspired communicators, visors and gadgets that really work. Use your own designs and emblems rather than copying official logos. (The repulsor glove is on the main path at Step 16.)", ids: ["optic-visor", "comm-hub", "flip-communicator", "tap-badge", "team-badge", "hologram-projector", "radar-sense-band", "phaser-prop", "web-shooters", "sonic-tool", "ghost-meter", "motion-tracker", "utility-belt", "tricorder", "brainwave-helmet", "proton-pack", "light-blade", "engineer-visor", "robot-skull", "flight-goggles", "head-tracker", "goggles-flight", "scout-drone", "charge-card"] },
  { title: "🐾 Pet tech", blurb: "Gadgets for your dog or cat. Keep everything light, comfortable and gentle: a soft buzz or a light, never a shock, and a break-away collar.", ids: ["pet-tether", "pet-translator"] },
  { title: "🦾 Hero armour props", blurb: "Power gems, a storm hammer and more for your suit. Start with the chest reactor (Step 10, which has an exact build) and the repulsor glove (Step 16). Use your own designs rather than official logos.", ids: ["gem-gauntlet", "storm-hammer"] },
  { title: "🖤 Adult lifestyle builds", blurb: "For BDSM, swinger and club scenes. Kept tasteful and safety-first: low voltage, consent built in, and nothing passes current through the body.", ids: ["signal-band", "dnd-sign", "mood-lighting", "club-harness", "checkin-buzzers", "safeword-band", "scene-timer", "partner-heartrate", "time-lock-box"] }
];
