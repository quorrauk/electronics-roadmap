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
  home: { name: "Home automation", icon: "🏠", blurb: "Home Assistant, ESPHome, Zigbee and sensors around the house." }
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
    id: "arc-reactor", track: "armour", level: 1, title: "Arc-reactor chest light",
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
    id: "repulsor", track: "armour", level: 2, title: "Repulsor glove with sound",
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
    id: "servo-helmet", track: "armour", level: 3, title: "Motorised helmet faceplate",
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
