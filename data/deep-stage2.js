// Deeper guidance for Stage 2, including starter code with TODOs.
(function () {
  const Q = (q, options, answer, why) => ({ q, options, answer, why });

  enrich("arduino-starter", {
    learn: ["Read and write Arduino C++: setup/loop, variables, if, for and functions", "Use digital outputs, analog inputs and I²C sensors", "Read a library's example and adapt it", "Build a live sensor display"],
    insert: [{ after: 1, step: {
      t: "Coding crash course: the shape of every sketch",
      do: "<p>Every Arduino program (a 'sketch') has two parts: <code>setup()</code> runs once at power-up, and <code>loop()</code> runs again and again forever. Inside them you'll use:</p><ul><li><strong>Variables</strong> to store numbers: <code>int light = 0;</code></li><li><strong>if</strong> to make decisions: <code>if (light &lt; 500) { … }</code></li><li><strong>for</strong> to repeat: <code>for (int i = 0; i &lt; 3; i++) { … }</code></li><li><strong>Functions</strong> to name a job you'll reuse: <code>void flash(int times) { … }</code></li></ul><p>Open the Blink example and label each line with a comment saying what it does.</p>",
      why: "These four ideas are 90% of the code on this whole site. Learn them once here and every later project is easier.",
      lookup: ["Arduino setup and loop explained", "Arduino variables int float", "Arduino for loop", "Arduino functions tutorial"],
      quiz: Q("How many times does code inside setup() run?", ["Once, at start-up", "Forever", "Every second"], 0, "setup() runs once. loop() repeats forever."),
      check: "You can explain every line of Blink in your own words.",
      hint: "Paul McWhorter's Arduino lessons 1–5 cover exactly this, slowly and clearly."
    } }],
    steps: {
      1: { why: "Getting a board to blink proves the whole toolchain works: cable, drivers, board settings and upload. Always start here with a new board.", lookup: ["Arduino IDE 2 install", "XIAO ESP32S3 Arduino setup"] },
      3: { why: "Making your own pattern forces you to understand the code instead of just running it.", lookup: ["Arduino Serial.println", "Arduino delay vs millis"],
        code: "// Your own blink pattern\nconst int LED = LED_BUILTIN;   // XIAO ESP32-S3: pin 21, and LOW turns it ON\n\nvoid setup() {\n  pinMode(LED, OUTPUT);\n  Serial.begin(115200);\n}\n\n// TODO: write a function that flashes the LED 'times' times\nvoid flash(int times) {\n  // hint: a for loop, with digitalWrite and delay inside\n}\n\nvoid loop() {\n  flash(2);\n  Serial.println(\"blink!\");\n  // TODO: pause before repeating\n}" },
      4: { why: "Most sensors (light, temperature, pressure, bend) are really variable resistors. A voltage divider turns resistance into a voltage your board can read.", lookup: ["voltage divider explained", "LDR voltage divider Arduino", "ESP32 analogRead resolution"],
        code: "const int LDR_PIN = A0;\n\nvoid setup() {\n  Serial.begin(115200);\n}\n\nvoid loop() {\n  int light = analogRead(LDR_PIN);\n  // TODO: print the value so the Serial Plotter can graph it\n  // TODO: wait half a second\n}",
        quiz: Q("You swap the LDR and the 10 kΩ resistor in the divider. What happens to the readings?", ["Nothing", "They go the opposite way (dark gives high, light gives low or vice versa)", "The board resets"], 1, "Swapping the two halves of a divider inverts the response.") },
      5: { why: "I²C lets dozens of sensors share two wires, each with its own address. You'll use it in almost every later project.", lookup: ["I2C explained simply", "Arduino I2C scanner", "I2C pull-up resistors"],
        code: "#include <Wire.h>\n\nvoid setup() {\n  Serial.begin(115200);\n  Wire.begin();   // XIAO ESP32-S3 defaults: SDA = D4, SCL = D5\n}\n\nvoid loop() {\n  for (byte addr = 1; addr < 127; addr++) {\n    Wire.beginTransmission(addr);\n    if (Wire.endTransmission() == 0) {\n      // TODO: print \"Found 0x\" followed by the address in hexadecimal\n      // hint: Serial.println(addr, HEX)\n    }\n  }\n  delay(3000);\n}" },
      6: { why: "Libraries save you from writing low-level code for each sensor. Learning to read and trim an example is how you'll learn every new part.", lookup: ["Adafruit BME280 library example", "Adafruit SHT31 library"] },
      8: { why: "A display turns a gadget into a product. The pattern clear → draw → display() is the same on every screen.", lookup: ["Adafruit SSD1306 tutorial", "Adafruit GFX text size cursor"],
        code: "#include <Wire.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n// TODO: include your sensor's library too\n\nAdafruit_SSD1306 display(128, 64, &Wire, -1);\n\nvoid setup() {\n  Wire.begin();\n  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);   // TODO: check your address\n  // TODO: start your sensor\n}\n\nvoid loop() {\n  float temp = 0;      // TODO: read from your sensor\n  int light = 0;       // TODO: analogRead your LDR\n\n  display.clearDisplay();\n  display.setTextSize(2);\n  display.setTextColor(SSD1306_WHITE);\n  display.setCursor(0, 0);\n  display.print(temp, 1);\n  display.println(\" C\");\n  // TODO: show humidity and light on the next lines\n  display.display();\n  delay(1000);\n}" },
      9: { why: "Decisions based on sensor readings are the heart of automation: the same idea runs a thermostat or a smart light.", lookup: ["hysteresis thermostat explained"],
        quiz: Q("Your 'dark' LED flickers when the light level is right at the threshold. What fixes it?", ["A faster loop", "Two thresholds: turn on below one, off above a higher one (hysteresis)", "A bigger resistor"], 1, "Hysteresis gives a gap between the on and off points so small wobbles don't toggle it.") }
    },
    quiz: [
      Q("Which function reads a voltage on an analog pin?", ["digitalRead()", "analogRead()", "Serial.read()"], 1, "analogRead() returns a number that represents the voltage."),
      Q("Two I²C devices can share SDA and SCL because…", ["They take turns randomly", "Each has its own address", "They use different voltages"], 1, "The board calls each device by address."),
      Q("What does display.display() do on an SSD1306?", ["Clears the screen", "Sends everything you drew to the screen", "Turns the screen off"], 1, "Drawing happens in memory. display() sends it to the screen.")
    ],
    bridge: "<p>Your Wokwi sketch runs unchanged on real hardware: copy the code into the Arduino IDE. What changes is the <strong>pins and wiring</strong>. Check your board's pinout for SDA, SCL and analog pins (they differ between Wokwi's generic ESP32-S3 and the XIAO), and swap the DHT22 code for your real sensor's library. Real wires also come loose, so if a sensor 'disappears', check connections first. Look up: <em>XIAO ESP32S3 pinout</em>.</p>",
    challenge: "Add a button that cycles the display between three screens: temperature, humidity and light, each with a big number and a small bar graph."
  });

  enrich("ha-setup", {
    learn: ["Install and maintain Home Assistant", "Build automations from triggers, conditions and actions", "Design a useful dashboard", "Keep backups"],
    steps: {
      1: { why: "Home Assistant is the 'brain' for every home project on this site. It runs locally, so it keeps working without the internet.", lookup: ["Home Assistant installation Raspberry Pi 5", "Home Assistant Green"] },
      4: { why: "Trigger, condition, action is how all automation works, from a light to a factory. Get comfortable with it here.", lookup: ["Home Assistant automation trigger condition action", "Home Assistant automation traces"],
        quiz: Q("'At sunset, if someone is home, turn on the lamp.' Which part is the condition?", ["At sunset", "If someone is home", "Turn on the lamp"], 1, "Sunset is the trigger, the lamp is the action, and 'someone is home' is the condition.") },
      6: { why: "A failed SD card can wipe months of setup. Backups stored somewhere else make it a 10-minute fix.", lookup: ["Home Assistant backup location options"] }
    },
    quiz: [Q("Where should backups be stored?", ["Only on the Home Assistant device", "Somewhere else as well, like a NAS or cloud drive", "Nowhere"], 1, "If the device fails, backups on it are lost too.")],
    bridge: "<p>Explore the online demo to learn the editors, then recreate one of your demo automations on your real install. The menus are the same.</p>",
    challenge: "Create a 'Goodnight' button on your dashboard that turns off every light except one, and sends your phone a summary of what's still on."
  });

  enrich("esp32-web", {
    learn: ["Power LED strips safely", "Use non-blocking timing with millis()", "Serve a web page from a microcontroller", "Compare your code with mature open-source firmware"],
    steps: {
      1: { why: "Underpowered strips flicker, show wrong colours and can overheat wires. Power maths comes before wiring.", lookup: ["WS2812B current per LED", "LED strip power injection"],
        quiz: Q("60 LEDs at 60 mA each at full white draw about…", ["360 mA", "3.6 A", "36 A"], 1, "60 × 0.06 A = 3.6 A.") },
      3: { why: "Level shifting and a shared ground solve most 'my strip does random things' problems.", lookup: ["74AHCT125 level shifter NeoPixel", "why common ground"] },
      5: { why: "delay() freezes the whole program. millis() lets animations, buttons and Wi-Fi all run at once, which every bigger project needs.", lookup: ["Arduino millis instead of delay", "blink without delay"],
        code: "#include <Adafruit_NeoPixel.h>\n#define PIN 4          // TODO: your data pin\n#define COUNT 60\nAdafruit_NeoPixel strip(COUNT, PIN, NEO_GRB + NEO_KHZ800);\n\nvoid setup() {\n  strip.begin();\n  strip.setBrightness(60);\n}\n\nvoid loop() {\n  float t = millis() / 1000.0;          // seconds since start\n  // TODO: make 'level' rise and fall smoothly between 0 and 255\n  // hint: sin(t) goes from -1 to 1. How do you turn that into 0..255?\n  int level = 0;\n  for (int i = 0; i < COUNT; i++) {\n    strip.setPixelColor(i, strip.Color(0, level / 2, level));\n  }\n  strip.show();\n}",
        quiz: Q("Why use millis() instead of delay() for animations?", ["It's more accurate", "The program keeps running other code while waiting", "It uses less power"], 1, "delay() blocks everything. With millis() you check the time and carry on.") },
      6: { why: "A board that serves its own web page needs no app: any phone can control it.", lookup: ["ESP32 WebServer library example", "ESP32 Wi-Fi station mode"],
        code: "#include <WiFi.h>\n#include <WebServer.h>\n\nconst char* SSID = \"your-wifi\";      // TODO\nconst char* PASS = \"your-password\";  // TODO (don't share this file)\nWebServer server(80);\n\nString page() {\n  return \"<h1>Strip</h1><a href='/red'>Red</a> <a href='/off'>Off</a>\";\n  // TODO: add blue and rainbow links\n}\n\nvoid handleRed() {\n  // TODO: set the whole strip red\n  server.send(200, \"text/html\", page());\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  WiFi.begin(SSID, PASS);\n  while (WiFi.status() != WL_CONNECTED) delay(250);\n  Serial.println(WiFi.localIP());\n  server.on(\"/\", [] { server.send(200, \"text/html\", page()); });\n  server.on(\"/red\", handleRed);\n  // TODO: add handlers for /off, /blue and /rainbow\n  server.begin();\n}\n\nvoid loop() {\n  server.handleClient();   // must run often, so no long delays!\n}" }
    },
    quiz: [
      Q("Why add a 330 Ω resistor in the data line?", ["To dim the LEDs", "To reduce ringing and protect the first LED's input", "It isn't needed"], 1, "It damps reflections on the data line and limits current if the strip is unpowered."),
      Q("In your web server, what must loop() call often?", ["WiFi.begin()", "server.handleClient()", "strip.begin()"], 1, "handleClient() checks for and answers web requests.")
    ],
    bridge: "<p>Your Wokwi strip code runs on the real C6, but in real life you also need the <strong>power supply, level shifter, capacitor and shared ground</strong>, which Wokwi doesn't need. Wire those first, test with a low brightness, and only then raise it. Look up: <em>NeoPixel best practices</em>.</p>",
    challenge: "Add a brightness slider and a colour picker to your web page, using an HTML form that sends the values to your board."
  });

  enrich("pico-servo", {
    learn: ["Write MicroPython", "Control servos with PWM pulse widths", "Drive a stepper with a step sequence", "Debounce a button"],
    steps: {
      1: { why: "Learning a second language shows you that the ideas (pins, loops, timing) matter more than the syntax.", lookup: ["MicroPython Raspberry Pi Pico getting started", "Thonny MicroPython"] },
      4: { why: "Servos are how props move: faceplates, wings, ears and gauges. Pulse width sets the angle.", lookup: ["servo PWM pulse width 50Hz", "MicroPython PWM duty_u16"],
        code: "from machine import Pin, PWM\nimport time\n\nservo = PWM(Pin(15))\nservo.freq(50)            # 50 pulses a second = 20 ms each\n\ndef angle(deg):\n    # TODO: 0 degrees = 0.5 ms pulse, 180 degrees = 2.5 ms pulse.\n    # 1. Work out the pulse length in ms for 'deg'\n    # 2. Turn it into a fraction of 20 ms\n    # 3. Multiply by 65535 and pass it to servo.duty_u16()\n    pass\n\nwhile True:\n    angle(0)\n    time.sleep(1)\n    angle(180)\n    time.sleep(1)",
        quiz: Q("What pulse length puts a typical servo in the centre?", ["0.5 ms", "1.5 ms", "20 ms"], 1, "About 1.5 ms is the centre. 20 ms is the gap between pulses.") },
      6: { why: "Steppers move in exact steps, so you can position things precisely without a sensor.", lookup: ["28BYJ-48 half step sequence", "ULN2003 stepper Pico"] },
      7: { why: "Mechanical buttons bounce, sending many on/off signals per press. Every button in every project needs debouncing.", lookup: ["button debounce explained", "MicroPython button debounce"],
        quiz: Q("Why does one button press sometimes count as three?", ["The Pico is too fast", "The contacts physically bounce for a few milliseconds", "The pull-up is wrong"], 1, "Metal contacts bounce. Ignore changes for about 20–50 ms after the first one.") }
    },
    quiz: [Q("Why power servos from a separate supply?", ["They need more current than the board can give, and they cause voltage dips", "They need AC", "To make them faster"], 0, "Servo current spikes can reset a microcontroller.")],
    bridge: "<p>Wokwi's servo never stalls or draws too much current. Real servos do. When moving to real parts, use the separate 5 V supply, join the grounds, and add a large capacitor (470–1000 µF) across the servo supply.</p>",
    challenge: "Make a servo act as a gauge needle showing a potentiometer's position, moving smoothly instead of jumping."
  });

  enrich("esphome-sensors", {
    learn: ["Describe hardware in ESPHome YAML", "Add I²C and UART sensors", "Calibrate sensor readings", "Use your own sensors in automations"],
    steps: {
      2: { why: "Reading and commenting YAML teaches you its structure. Indentation matters, as in Python.", lookup: ["ESPHome getting started", "YAML indentation basics"] },
      3: { why: "Adding a sensor is just describing it. ESPHome writes the code for you, which is why it's so popular for home sensors.", lookup: ["ESPHome sht4x", "ESPHome i2c"],
        code: "# Add to your device's YAML (keep the existing sections)\ni2c:\n  sda: GPIO?     # TODO: the pin you wired to SDA\n  scl: GPIO?     # TODO: the pin you wired to SCL\n  scan: true\n\nsensor:\n  - platform: sht4x\n    temperature:\n      name: \"Office temperature\"\n    humidity:\n      name: \"Office humidity\"\n    update_interval: 30s" },
      4: { why: "mmWave presence knows you're there even when you're sitting still, which fixes 'lights turn off while I'm reading'.", lookup: ["ESPHome ld2410", "mmWave vs PIR sensor"],
        code: "uart:\n  tx_pin: GPIO?      # TODO: C6 TX -> LD2410 RX\n  rx_pin: GPIO?      # TODO: C6 RX <- LD2410 TX\n  baud_rate: ???     # TODO: look it up in the ESPHome ld2410 docs\n\nld2410:\n\nbinary_sensor:\n  - platform: ld2410\n    has_target:\n      name: \"Office presence\"",
        quiz: Q("The LD2410's TX pin connects to the C6's…", ["TX pin", "RX pin", "GND"], 1, "One side transmits, the other receives, so TX goes to RX.") },
      5: { why: "Every sensor has some error. Calibrating against a trusted reference is how you make your data trustworthy.", lookup: ["ESPHome sensor filters offset"] }
    },
    quiz: [Q("What does ESPHome turn your YAML into?", ["A web page", "Firmware for the ESP32", "A Home Assistant dashboard"], 1, "It generates and compiles C++ firmware from your description.")],
    bridge: "<p>This one needs real parts, but you can write the YAML while you wait. ESPHome checks it ('Validate') before installing, so mistakes show up early.</p>",
    challenge: "Add a 'comfort' text sensor in ESPHome that says 'Too hot', 'Too dry' or 'Comfortable' based on your readings."
  });

  enrich("arc-reactor", {
    learn: ["Plan power for a wearable", "Write animations with a state machine", "Design and print an enclosure", "Make a prop survive being worn"],
    steps: {
      3: { why: "A state machine (a variable that says 'what am I doing now?') is how you keep complex behaviour simple. Every prop from here uses one.", lookup: ["Arduino state machine tutorial", "switch case Arduino"],
        code: "enum State { STARTUP, IDLE };\nState state = STARTUP;\nunsigned long stateStart = 0;\n\nvoid setup() {\n  // TODO: start the NeoPixel ring\n  stateStart = millis();\n}\n\nvoid loop() {\n  unsigned long t = millis() - stateStart;   // time in this state\n  switch (state) {\n    case STARTUP:\n      // TODO: light LED number (t / 80), one by one\n      // TODO: when all 24 are lit, change state to IDLE and reset stateStart\n      break;\n    case IDLE:\n      // TODO: gentle pulse, using your breathing code from Step 7\n      break;\n  }\n}",
        quiz: Q("Why store stateStart?", ["To know how long we've been in the current state", "To save power", "It's needed by the NeoPixel library"], 0, "millis() − stateStart tells you time since the state began.") },
      5: { why: "Good enclosures turn a circuit into a prop. Clearances matter because printers aren't perfectly accurate.", lookup: ["3D printing tolerance clearance fit", "Fusion 360 beginner tutorial"] }
    },
    quiz: [Q("Why add strain relief where wires leave a joint?", ["To look tidy", "So flexing bends the wire, not the solder joint", "To insulate it"], 1, "Repeated bending at the joint cracks it. Strain relief moves the bending elsewhere.")],
    bridge: "<p>Your Wokwi animation copies straight across. Real LEDs look much brighter than the simulator, so start with brightness around 30 and adjust. Add the battery last, after everything works on USB.</p>",
    challenge: "Add a 'battery low' animation that plays when the battery drops below 3.5 V, measured through a voltage divider."
  });

  enrich("ble-remote", {
    learn: ["Explain BLE services and characteristics", "Make a device phones can control", "Send live data to a phone", "Use deep sleep to save battery"],
    steps: {
      3: { why: "Write characteristics are how a phone sends commands to a gadget: change modes, colours, settings.", lookup: ["ESP32 BLE server characteristic write callback", "UUID generator"],
        code: "#include <BLEDevice.h>\n#include <BLEServer.h>\n\n#define SERVICE_UUID \"\"   // TODO: generate your own\n#define LED_UUID     \"\"   // TODO: generate your own\nconst int LED = 15;        // TODO: your LED pin\n\nclass LedWrite : public BLECharacteristicCallbacks {\n  void onWrite(BLECharacteristic* c) override {\n    String v = c->getValue();\n    // TODO: if v is \"1\" turn the LED on, if \"0\" turn it off\n  }\n};\n\nvoid setup() {\n  pinMode(LED, OUTPUT);\n  BLEDevice::init(\"MyRemote\");\n  BLEServer* server = BLEDevice::createServer();\n  BLEService* service = server->createService(SERVICE_UUID);\n  BLECharacteristic* led = service->createCharacteristic(LED_UUID, BLECharacteristic::PROPERTY_WRITE);\n  led->setCallbacks(new LedWrite());\n  service->start();\n  BLEDevice::startAdvertising();\n}\n\nvoid loop() {}" },
      4: { why: "Notify pushes data the moment it changes, instead of the phone asking again and again. That saves battery on both sides.", lookup: ["BLE notify vs read", "ESP32 BLE notify example"] },
      6: { why: "A wearable that's awake all the time is dead by lunchtime. Deep sleep is how small batteries last days or weeks.", lookup: ["ESP32-C6 deep sleep wake up GPIO", "ESP32 deep sleep current"] }
    },
    quiz: [
      Q("Which would you use to send button presses to the phone as they happen?", ["Read", "Write", "Notify"], 2, "Notify pushes new values to a subscribed phone."),
      Q("After waking from deep sleep, the ESP32's code…", ["Continues where it left off", "Starts again from setup()", "Stays asleep"], 1, "Deep sleep is like a reset. Use RTC memory if you need to remember something.")
    ],
    bridge: "<p>No simulator supports Bluetooth, so this is a real-parts project. You can still write and compile the code in the Arduino IDE while you wait, which catches mistakes early.</p>",
    challenge: "Make a simple web page using Web Bluetooth (Chrome on Android or a computer) with two buttons that control your LED, with no app needed."
  });

  enrich("zigbee", {
    learn: ["Build a reliable Zigbee mesh", "Use device triggers in automations", "Make your own Zigbee device"],
    steps: {
      1: { why: "Zigbee is low-power and doesn't use your Wi-Fi, which is why most battery sensors use it.", lookup: ["Zigbee vs Wi-Fi vs Thread", "Zigbee USB interference"] },
      3: { why: "A mesh gets stronger as you add powered devices, because they relay messages for each other.", lookup: ["Zigbee router vs end device"],
        quiz: Q("Which devices relay Zigbee messages?", ["Battery sensors", "Mains-powered devices like plugs", "Only the coordinator"], 1, "Mains-powered devices act as routers. Battery devices sleep to save power.") },
      5: { why: "Making your own Zigbee device means you can add anything to your home network, not just what you can buy.", lookup: ["ESP32-C6 Arduino Zigbee example", "Zigbee end device"] }
    },
    quiz: [Q("Why use a USB extension for the coordinator?", ["Neater", "To keep it away from USB 3 and PC radio noise", "For more power"], 1, "USB 3 ports and SSDs emit 2.4 GHz noise that interferes with Zigbee.")],
    bridge: "<p>Real parts only. Plan your mesh on paper first: mark where plugs (routers) and sensors will go, room by room.</p>",
    challenge: "Make your C6 a Zigbee temperature sensor using the SHT40, and add it to your Energy or climate dashboard."
  });
})();
