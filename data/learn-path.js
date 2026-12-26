// The learning path: one milestone build per section, in skill order.
// Do the software pass first, then the real build. Practice projects use the same new skill
// and are optional. `required` builds are skills the milestone depends on.
// `appMilestone` is used by Sparkbench when the milestone is not in the app catalogue.
window.LEARN_PATH = [
  {
    id: "circuits",
    title: "Circuits, before code",
    milestone: "breadboard-basics",
    software: "Build the LED circuit in Tinkercad Circuits, then check the current in Falstad. Repeat it on a real breadboard and compare the meter readings.",
    tool: { href: "tinkercad.html", label: "Tinkercad Circuits, levels 0–2" },
    required: [],
    practice: ["logic-switches", "rgb-mixer", "morse-key", "steady-hand", "touch-sensor", "paper-circuit"]
  },
  {
    id: "switching",
    title: "Switching and power",
    milestone: "555-timer",
    software: "Build the 555 blinker and the MOSFET switch in Tinkercad. Use Falstad to watch the capacitor charge. Soldering and charging a real cell stay on the bench.",
    tool: { href: "tinkercad.html", label: "Tinkercad Circuits" },
    required: ["soldering-kit", "bench-psu"],
    practice: ["wall-detector", "deg-m1", "deg-c1", "deg-a1", "deg-d1"]
  },
  {
    id: "code",
    title: "Hello world and first sketches",
    milestone: "arduino-starter",
    software: "Start in Wokwi with Serial.println(\"Hello, world!\"), then the sensor dashboard. Read each new line before you run it, then flash the real board.",
    tool: { href: "wokwi.html", label: "Wokwi, levels 0–5" },
    required: [],
    practice: ["scene-timer", "paw-pads", "pocket-synth", "radar-sense-band", "deg-x1", "deg-m2", "deg-c2"]
  },
  {
    id: "leds",
    title: "Addressable LEDs",
    milestone: "esp32-web",
    software: "Build the status band in Wokwi (hold a button to show its colour), then rebuild the scene colour band at Wokwi level 11. Then do the Wi-Fi LED effects in Wokwi. Phone control needs the real board.",
    tool: { href: "wokwi.html", label: "Wokwi, levels 6–11" },
    featured: { href: "scene-colour.html", label: "Status band bracelet and pendant" },
    required: [],
    practice: ["status-band", "mood-lighting", "weather-cloud", "hologram-projector", "club-harness"]
  },
  {
    id: "servos",
    title: "Servos and moving parts",
    milestone: "pico-servo",
    software: "Drive the servo and buttons in Wokwi. The separate motor supply is a real-bench job.",
    tool: { href: "wokwi.html", label: "Wokwi" },
    required: [],
    practice: ["tail-step-counter", "crow-skull", "fursuit-tech", "optic-visor", "steampunk-bracer", "deg-m3", "deg-c3", "deg-a2", "deg-d2", "deg-s1", "deg-p1", "deg-e1", "deg-x2"]
  },
  {
    id: "home",
    title: "Home sensors",
    milestone: "esphome-sensors",
    software: "Try the Home Assistant demo and draft the ESPHome YAML. The sensors and your own install need real hardware.",
    tool: { href: "https://demo.home-assistant.io/", label: "Home Assistant demo" },
    required: ["ha-setup"],
    practice: ["dnd-sign", "fursuit-cooling", "ghost-meter", "gothic-chandelier", "haunted-cabinet", "laser-harp", "terrarium", "motion-tracker", "tricorder", "radar-screen", "smart-mirror", "thermal-vision", "time-lock-box", "wall-ghost"]
  },
  {
    id: "wearable",
    title: "Wearable light",
    milestone: "arc-reactor",
    software: "Write the power-up animation in Wokwi. Design the housing in Tinkercad 3D. Battery, diffuser and wearing it need the real build.",
    tool: { href: "tinkercad.html", label: "Tinkercad 3D Design" },
    required: [],
    practice: ["goth-pendant", "mood-clips", "proton-pack"]
  },
  {
    id: "phone",
    title: "Phone link and the real scene colour band",
    milestone: "signal-band",
    appMilestone: "ble-remote",
    software: "Plan the button logic in Wokwi. Bluetooth needs a real board. Then build the scene colour bracelet or pendant and change its colour from your phone.",
    appSoftware: "Plan the button logic in Wokwi. Bluetooth needs a real board. Build the Bluetooth remote, then use the same phone link on the later wearables.",
    tool: { href: "scene-colour.html", label: "Scene colour exact build" },
    appTool: { href: "wokwi.html", label: "Wokwi" },
    required: ["ble-remote"],
    practice: ["pet-translator", "checkin-buzzers", "safeword-band", "brainwave-helmet", "comm-hub", "flip-communicator", "emote-glove", "morse-ring", "tap-badge", "team-badge", "status-checkin", "zigbee", "utility-belt", "robot-skull", "sonic-tool"]
  },
  {
    id: "boards",
    title: "First boards in KiCad",
    milestone: "kicad-led-badge",
    software: "Draw the schematic, assign footprints, lay out the board and export Gerbers in KiCad before you order. Soldering the board is the real check.",
    tool: { href: "kicad.html", label: "KiCad course" },
    required: [],
    practice: ["deg-m4", "deg-m5", "deg-m6", "deg-m7", "deg-m8", "deg-m9", "deg-m10", "deg-m11", "deg-m12", "deg-m13", "deg-m14", "deg-m15", "deg-m16", "deg-d5", "deg-d6", "deg-d7", "deg-d8", "deg-d9", "deg-v1", "deg-v2", "deg-v3", "deg-v4", "deg-v5", "deg-v6", "deg-v8", "deg-g1", "deg-g2", "deg-g3", "deg-g5", "deg-g6", "deg-r1", "deg-r2", "deg-n1", "deg-n2", "deg-n3", "deg-n4", "deg-s5", "deg-s6", "deg-s7", "deg-a5", "deg-a6", "deg-a7", "deg-d10", "deg-d11", "deg-t1", "deg-t2", "deg-t3", "deg-t4", "deg-t5", "deg-w1", "deg-w2", "deg-w3", "deg-w4", "deg-w5", "deg-f1", "deg-f2", "deg-f3", "deg-f4", "deg-f5", "deg-f6", "deg-f8", "deg-q1", "deg-q2", "deg-q3", "deg-q4", "deg-q5", "deg-q6", "deg-y1", "deg-y2", "deg-y3", "deg-h1", "deg-h2", "deg-h3", "deg-h4", "deg-h5", "deg-i1", "deg-i2", "deg-i3", "deg-i4", "deg-i5", "deg-j1", "deg-j2", "deg-j3", "deg-j4", "deg-j5", "deg-k1", "deg-k2", "deg-k3", "deg-k4", "deg-k5", "deg-l1", "deg-l2", "deg-o1", "deg-o2", "deg-o3", "deg-o4", "deg-u1", "deg-u2", "deg-u3", "deg-u4", "deg-u5", "deg-z1", "deg-z2", "deg-sen1", "deg-sen2", "deg-sen3", "deg-sen4", "deg-rob1", "deg-rob2", "deg-rob3", "deg-rob4", "deg-soc1", "deg-soc2", "deg-soc3", "deg-soc4", "deg-cvp1", "deg-cvp2", "deg-cvp3", "deg-cvp4", "deg-rfs1", "deg-rfs2", "deg-rfs3", "deg-rfs4", "deg-ssn1", "deg-ssn2", "deg-ssn3", "deg-ssn4", "deg-prf2", "deg-spe1", "deg-spe2", "deg-ddf1", "deg-asp1", "deg-fci1", "deg-fci2", "deg-hma1", "deg-hap1", "deg-imr1", "deg-imr2", "deg-rkd1", "deg-sec1", "deg-sec2", "deg-ens1", "deg-rtc1", "deg-grn1", "deg-bsd1", "deg-pho1", "deg-qco1", "deg-mfl1", "deg-nan1", "deg-c4", "deg-c5", "deg-a3", "deg-d3", "deg-s2", "deg-s3", "deg-p2", "deg-e2", "deg-b1", "smd-breakout", "status-band-pcb", "led-cuffs", "muzzle-lights", "batwing-cape", "charge-card", "cyber-mask", "led-jacket", "deg-a4", "deg-s4", "deg-p3", "deg-e3", "deg-b2", "esp32-devboard", "badge-v2", "deg-d4", "deg-p4", "deg-e4", "deg-b3", "deg-x3", "energy-monitor", "deg-b4"]
  },
  {
    id: "props",
    title: "Gloves and props",
    milestone: "repulsor",
    software: "Test the gesture, the state machine and the light show in Wokwi. Sound and the glove are built for real.",
    tool: { href: "wokwi.html", label: "Wokwi" },
    required: [],
    practice: ["phaser-prop", "web-shooters", "prop-blaster", "haunted-portrait", "gem-gauntlet", "storm-hammer"]
  },
  {
    id: "gesture",
    title: "Gesture and the wrist",
    milestone: "light-blade",
    software: "Ignition, swing and clash work in Wokwi with the motion sensor. Train other gestures on your phone in Edge Impulse, then run them on a real board.",
    tool: { href: "wokwi.html", label: "Wokwi" },
    required: ["gesture-ml"],
    practice: ["animatronic-tail", "spell-gloves", "gesture-home", "fitness-band", "heartbeat-reactor", "mourning-locket", "partner-heartrate", "pet-tether", "wrist-terminal", "deg-x4"]
  },
  {
    id: "mechanism",
    title: "Mechanisms and fitted cases",
    milestone: "servo-helmet",
    software: "Design the hinge in Fusion and test the servo code in Wokwi. Print and fit the mechanism for real.",
    tool: { href: "https://www.autodesk.com/products/fusion-360/personal", label: "Fusion" },
    required: [],
    practice: ["led-wings", "wake-word", "desk-companion", "notify-glasses", "vision-pi", "flex-pcb", "custom-ha-pcb", "smartwatch"]
  },
  {
    id: "finish",
    title: "Glasses, AI and the suit",
    milestone: "suit-network",
    software: "Mock up each display and AI step on the computer. Optics, cameras and joining the props you have built are real.",
    tool: { href: "wokwi.html", label: "Wokwi" },
    required: [],
    practice: ["hud-glasses", "subtitle-glasses", "engineer-visor", "flight-goggles", "object-hud", "head-tracker", "goggles-flight", "scout-drone", "hud-helmet", "smart-visor", "local-assistant", "ai-glasses"]
  }
];
