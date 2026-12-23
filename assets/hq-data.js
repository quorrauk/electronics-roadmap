// Data for Player HQ: parts categories, the fault-finder tree and the daily-challenge bank.

// Each part category matches the free-text parts lists in data/projects.js.
// A project needs a category when one of its parts lines matches the pattern.
window.PART_CATS = [
  ["mcu", "🧠", "Microcontroller board", "ESP32, XIAO, Pico or Arduino", /ESP32|XIAO|Pico|Arduino|nRF52|Uno|Nano|microcontroller|dev board|ESP8266|Feather|Qt Py/i],
  ["s3cam", "📸", "Camera board", "XIAO ESP32-S3 Sense, ESP32-CAM or a camera module", /Sense|camera|ESP32-CAM|OV2640|OV5640|OV3660/i],
  ["pi", "🖥️", "Raspberry Pi computer", "Pi 4, Pi 5 or Pi Zero (not the Pico)", /Raspberry Pi (?!Pico)|Pi [45]|Pi Zero|Jetson|mini PC/i],
  ["bread", "🍞", "Breadboard and jumper wires", "", /breadboard|jumper|dupont/i],
  ["passives", "🟫", "Resistors, capacitors, diodes", "A mixed kit", /resistor|capacitor|diode|passives|\bcaps?\b/i],
  ["leds", "💡", "Plain LEDs", "", /\bLEDs?\b(?! strip| ring| matrix)|LEDs and/i],
  ["pixels", "🌈", "Addressable LEDs", "WS2812B / NeoPixel / APA102 strips, rings or matrices", /WS2812|NeoPixel|SK6812|APA102|DotStar|addressable|LED (strip|ring|matrix)|pixel/i],
  ["meter", "📏", "Multimeter", "", /multimeter/i],
  ["iron", "🔥", "Soldering iron and solder", "", /soldering|solder(?! paste)|Pinecil|\biron\b/i],
  ["lipo", "🔋", "Battery", "LiPo, 18650 or coin cell", /LiPo|battery|18650|CR2032|coin cell|AAA?\b/i],
  ["charger", "🔌", "Battery charger board", "Its charge current (mA) must not be more than the battery's mAh", /TP4056|charger|MCP73831/i],
  ["power", "⚡", "Power supply or regulators", "USB supply, buck module, LDO", /supply|USB power|PSU|buck|boost|AMS1117|LDO|regulator|power bank/i],
  ["display", "🖼️", "Small screen", "SSD1306 OLED, TFT or e-paper", /OLED|SSD1306|TFT|display|LCD|ILI9341|ST77|e-paper|e-ink|round screen|GC9A01/i],
  ["servo", "🦾", "Servos", "SG90 / MG90S", /servo|SG90|MG90/i],
  ["motor", "⚙️", "Motors and drivers", "DC, stepper, vibration motor, driver boards", /motor|stepper|28BYJ|ULN2003|A4988|DRV8|L298|TB6612/i],
  ["fet", "🚦", "MOSFETs and transistors", "", /MOSFET|transistor|IRLZ|2N2222|BC547|AO3400/i],
  ["audio", "🔊", "Speaker and amp", "MAX98357A, DFPlayer, buzzer", /speaker|\bamp\b|MAX98357|DFPlayer|buzzer|I²S amp|piezo/i],
  ["mic", "🎙️", "Microphone", "INMP441 or a PDM mic", /\bmic\b(?! built)|microphone|INMP441|PDM/i],
  ["env", "🌡️", "Temperature and air sensors", "BME280, SHT40, DHT22", /BME|SHT|DHT|temperature|humidity|CO₂|SCD4|air quality|gas sensor/i],
  ["imu", "🧭", "Motion sensor (IMU)", "MPU6050, BNO085, LSM6DS3", /MPU|IMU|accelero|BNO|LSM6|gyro|tilt/i],
  ["range", "📡", "Distance and presence sensors", "HC-SR04, VL53L0X, radar", /radar|LD2450|LD2410|HC-SR04|ToF|VL53|lidar|ultrasonic|PIR|presence/i],
  ["thermal", "🌡️", "Thermal camera", "MLX90640", /MLX90640|MLX90614|thermal/i],
  ["input", "🔘", "Buttons, knobs and switches", "Including potentiometers and encoders", /button|switch|encoder|keypad|joystick|touch|potentiometer/i],
  ["body", "❤️", "Body sensors", "MAX30102 heart rate, FSR pressure pads", /MAX30102|FSR|heart|pulse|EEG|EMG/i],
  ["light", "🌗", "Light and colour sensors", "LDR, TCS34725", /LDR|light sensor|colour sensor|TCS34725|photo/i],
  ["hall", "🧲", "Hall sensors and magnets", "", /hall|magnet|reed/i],
  ["rfid", "🏷️", "NFC / RFID", "", /NFC|RFID|PN532|RC522/i],
  ["gps", "🛰️", "GPS module", "", /GPS|GNSS/i],
  ["ic555", "⏱️", "555 timer and logic chips", "", /555|74HC|74AHCT|logic chip|level shifter/i],
  ["printer", "🖨️", "3D printer (or a print service)", "", /print|PLA|PETG|resin/i],
  ["pcb", "🟩", "PCB order", "From JLCPCB, PCBWay or Aisler", /PCBs? from|PCBA|flex PCB|JLC|PCBWay|Aisler|stencil|solder paste/i]
];

// Common components for the wishlist, grouped like a shop's aisles.
// Each item: [id, name, quantity to suggest, parts-inventory category (or ""), note].
// When you tick an item as bought, its category is ticked in your parts inventory too.
window.COMMON_PARTS = [
  ["🍞 Prototyping", [
    ["bb830", "Full-size breadboard (830 holes)", 2, "bread", "One for the build, one for trying things"],
    ["bb400", "Half-size breadboard (400 holes)", 2, "bread", "Small enough for wearables tests"],
    ["jmm", "Jumper wires, male to male (pack of 65)", 1, "bread", ""],
    ["jmf", "Dupont jumpers, male to female (pack of 40)", 1, "bread", "For sensor boards with pins"],
    ["wire22", "Solid-core hookup wire, 22 AWG, 6 colours", 1, "bread", "Cuts to length for tidy breadboards"],
    ["wiresil", "Stranded silicone wire, 26 AWG, 6 colours", 1, "", "Flexible, for wearables and props"],
    ["perf", "Solder boards (perfboard / stripboard), assorted sizes", 5, "", "Where a breadboard build goes to live"],
    ["headers", "Pin headers, male and female, 2.54 mm strips", 10, "", "Snap to length"],
    ["jst", "JST-PH 2-pin battery leads", 10, "", "Plug batteries in and out"],
    ["bbpsu", "Breadboard power module (5 V / 3.3 V)", 1, "power", ""]
  ]],
  ["🟫 Passives", [
    ["reskit", "Resistor kit, 1/4 W, 10 Ω to 1 MΩ", 1, "passives", "600 or more pieces"],
    ["r220", "220 Ω resistors", 20, "passives", "The everyday LED resistor"],
    ["r10k", "10 kΩ resistors", 20, "passives", "Pull-ups and pull-downs"],
    ["capcer", "Ceramic capacitor kit (10 pF to 100 nF)", 1, "passives", "Includes the 100 nF decoupling caps"],
    ["capel", "Electrolytic capacitor kit (1 µF to 1000 µF)", 1, "passives", "1000 µF goes across every LED strip"],
    ["diodes", "Diode kit (1N4007, 1N5819, 1N4148)", 1, "passives", "Flyback and reverse-polarity protection"],
    ["pots", "10 kΩ potentiometers", 5, "input", ""]
  ]],
  ["💡 Lights", [
    ["led5", "Assorted 5 mm LEDs", 1, "leds", "A kit of 5 colours"],
    ["led3", "Assorted 3 mm LEDs", 1, "leds", "Smaller, for props and badges"],
    ["rgbcc", "RGB LEDs, common cathode, 5 mm", 10, "leds", "Check it says common cathode"],
    ["ws1m", "WS2812B strip, 1 m, 60 LEDs/m", 2, "pixels", "IP30 for indoors, IP65 if it might get wet"],
    ["ws832", "WS2812B 8x32 flexible matrix", 1, "pixels", "Scrolling text and pixel art. Needs a 5 V 4 A+ supply"],
    ["ring16", "WS2812B ring, 16 or 24 LEDs", 2, "pixels", "Arc reactor, eyes, lenses"],
    ["jewel", "WS2812B 7-LED jewel", 2, "pixels", "Tiny and bright, for small props"]
  ]],
  ["🔘 Inputs and outputs", [
    ["btn", "Tactile push buttons, 6 mm, assorted caps", 20, "input", ""],
    ["slide", "Slide switches (SPDT)", 5, "input", "On/off for battery builds"],
    ["enc", "Rotary encoder with push button", 2, "input", ""],
    ["buzz", "Active buzzers, 5 V", 3, "audio", ""],
    ["vib", "Coin vibration motors", 3, "motor", "Wearables and the team communicator"],
    ["sg90", "SG90 micro servos", 4, "servo", ""],
    ["oled", "0.96\" SSD1306 OLED, I²C", 2, "display", ""]
  ]],
  ["🧠 Boards", [
    ["c6", "ESP32-C6 Super Mini", 2, "mcu", "Cheap Wi-Fi brain for most builds"],
    ["xiaos3", "Seeed XIAO ESP32-S3", 1, "mcu", "Small enough for wearables"],
    ["pico", "Raspberry Pi Pico 2", 1, "mcu", "Great for servos and robots"],
    ["uno", "Arduino Uno R4 Minima (or a Nano clone)", 1, "mcu", "Easiest board to start on"]
  ]],
  ["📡 Sensors", [
    ["bme", "BME280 temperature / humidity / pressure", 1, "env", ""],
    ["mpu", "MPU6050 motion sensor", 2, "imu", "Tilt and gesture builds"],
    ["hcsr", "HC-SR04 ultrasonic distance sensor", 1, "range", ""],
    ["pir", "PIR motion sensor", 1, "range", "Halloween scares and alarms"],
    ["ldr", "LDRs (light-dependent resistors)", 5, "light", ""]
  ]],
  ["⚡ Power", [
    ["tp4056", "TP4056 USB-C charger boards with protection", 3, "charger", "Charges at 1 A: only for cells of 1000 mAh or more, unless you change its R3 resistor"],
    ["charger100", "100 mA USB-C LiPo charger board (MCP73831 type)", 1, "charger", "For small cells of about 150 to 500 mAh. Check it says 100 mA"],
    ["lipo500", "1S LiPo, 500 mAh, with protection", 2, "lipo", "Check the plug polarity. Charge at 500 mA or less, not with a standard 1 A TP4056"],
    ["holder18", "18650 battery holders", 2, "lipo", ""],
    ["buck", "MP1584 buck converter modules", 3, "power", ""],
    ["psu5v4", "5 V 4 A power supply with barrel jack", 1, "power", "For LED strips and the 8x32 matrix"],
    ["usbmeter", "USB-C power meter", 1, "power", "Shows volts and amps your build really draws"]
  ]],
  ["🚦 Chips", [
    ["irlz", "IRLZ44N logic-level MOSFETs", 5, "fet", "Switch strips and motors from a 3.3 V pin"],
    ["npn", "BC547 / 2N2222 NPN transistors", 10, "fet", ""],
    ["ne555", "NE555 timers", 5, "ic555", ""],
    ["ahct", "74AHCT125 level shifters", 3, "ic555", "3.3 V data to 5 V NeoPixels"]
  ]],
  ["🧰 Tools", [
    ["meter", "Digital multimeter with continuity beep", 1, "meter", "Auto-ranging is easiest"],
    ["iron", "Temperature-controlled soldering iron (e.g. Pinecil)", 1, "iron", ""],
    ["solder", "Solder, 0.8 mm, with flux core", 1, "iron", ""],
    ["flux", "Flux pen or paste", 1, "", ""],
    ["cutters", "Side cutters and wire strippers", 1, "", ""],
    ["hands", "Helping hands with magnifier", 1, "", ""],
    ["shrink", "Heat-shrink tube kit", 1, "", ""],
    ["tweez", "Fine tweezers", 1, "", ""]
  ]]
];

// Fault finder. Each node is a question with answers, or a leaf with a fix.
// Leaf fields: t (title), likely, test (how to check with a multimeter), fix, why.
window.FAULTS = {
  start: { q: "What is it doing?", a: [
    ["Nothing at all. Totally dead.", "dead"],
    ["Code won't upload", "upload"],
    ["Runs, but resets or freezes", "reset"],
    ["LEDs or NeoPixels look wrong", "pixels"],
    ["A sensor reads nothing or nonsense", "sensor"],
    ["Motor or servo jitters or won't move", "motor"],
    ["Wi-Fi, Bluetooth or ESP-NOW won't connect", "radio"],
    ["Worked on the breadboard, not after soldering", "solder"],
    ["Something is hot, smells or a battery looks puffy", "hot"]
  ] },
  dead: { q: "Is the power light on the board lit?", a: [["No", "dead-nolight"], ["Yes, but my code does nothing", "dead-light"]] },
  "dead-nolight": { q: "Set the multimeter to DC volts. Black probe on GND, red on 3V3. What does it read?", a: [
    ["About 0 V", "leaf-nopower"], ["About 3.3 V", "leaf-deadled"], ["Something odd, like 1.8 V or jumping about", "leaf-brownout"]] },
  "leaf-nopower": { t: "No power is reaching the board", likely: "A charge-only USB cable, a dead battery, a wrong-way battery, or a short that the supply has shut off.",
    test: "Try a cable that you know moves data (one that works with a phone and a computer). On battery, measure the battery itself: a 1S LiPo should be 3.5–4.2 V. Unplug everything except the board and test again. If it comes back, a part you unplugged has a short.",
    fix: "Swap the cable or charge the battery. Add parts back one at a time until the fault comes back. The last part you added has the short.",
    why: "Half-splitting: removing parts until the fault goes away halves the search each time. It's the fastest way to find any fault." },
  "leaf-deadled": { t: "Power is fine; only the light is out", likely: "Some boards (like the ESP32-C6 Super Mini) have no power light, or it's tiny and dim.",
    test: "Plug in USB and look for a new serial port on the computer. If one appears, the board is alive.", fix: "Carry on as if the light were on: go back and choose 'Yes, but my code does nothing'.",
    why: "A light is a hint, not proof. The meter reading is proof." },
  "leaf-brownout": { t: "The supply can't keep up (brownout)", likely: "Too much current for the supply: LEDs at full white, motors, or Wi-Fi start-up spikes. Or a thin or long wire dropping voltage.",
    test: "Measure 3V3 while the problem happens. If it dips below about 3.0 V, it's a brownout. The serial monitor often says 'Brownout detector was triggered'.",
    fix: "Use a stronger supply. Power LEDs and motors straight from 5 V, not from the board. Put a 470–1000 µF capacitor across the LED or motor power. Use thicker, shorter wires.",
    why: "A wire has resistance, so big currents lose voltage along it (V = I × R). The chip resets when its voltage sags." },
  "dead-light": { q: "Open the serial monitor at the right baud rate (usually 115200). Do you see any text?", a: [
    ["Nothing at all", "leaf-noserial"], ["Gibberish characters", "leaf-baud"], ["Yes, my messages appear", "leaf-logic"]] },
  "leaf-noserial": { t: "The sketch isn't talking", likely: "On ESP32-S3 / C6 / C3, 'USB CDC On Boot' is off, so Serial goes nowhere. Or Serial.begin() is missing, or the board is stuck in boot mode.",
    test: "Press RESET once with the monitor open. Check Tools → USB CDC On Boot → Enabled. Add Serial.println(\"hello\") as the very first line of setup().",
    fix: "Turn on USB CDC On Boot and upload again. Add delay(1500) after Serial.begin() so you don't miss the first lines.",
    why: "Newer ESP32s have USB built into the chip. The Arduino core only routes Serial to it when that option is on." },
  "leaf-baud": { t: "The speeds don't match", likely: "The monitor's baud rate is different from Serial.begin(...).", test: "Look at the number in Serial.begin and at the drop-down in the monitor.",
    fix: "Make them the same, usually 115200.", why: "Serial sends bits at an agreed speed. At the wrong speed the receiver slices bits in the wrong places, so you see garbage." },
  "leaf-logic": { t: "The code runs. The bug is in the logic or the wiring of one part.", likely: "A pin number that doesn't match the wiring, a condition that's never true, or a part wired to the wrong pin.",
    test: "Add Serial.println() lines before and after the part that doesn't work, printing the values you expect. Check the pin label in your code against the board's pinout (D2 is not GPIO2 on a XIAO).",
    fix: "Fix whichever line prints something you didn't expect. Then pick the matching symptom in the fault finder for that part.",
    why: "Printing values turns a guess into a fact. Professionals do exactly this; they just call it logging." },
  upload: { q: "What does the error say?", a: [["No port, or 'port not found'", "leaf-port"], ["'Failed to connect' or 'wrong boot mode'", "leaf-boot"], ["It's a compile error (red text before uploading)", "leaf-compile"]] },
  "leaf-port": { t: "The computer can't see the board", likely: "A charge-only cable, a missing driver (CH340 or CP210x on cheap boards), or the board stuck in a crashed state.",
    test: "Unplug and plug in while watching the port list. If nothing new appears, it's the cable or the driver.",
    fix: "Try another cable. Install the CH340 or CP210x driver. For XIAO and Super Mini boards, hold BOOT while plugging in.", why: "The port only exists while the USB chip, the cable's data wires and the driver all work." },
  "leaf-boot": { t: "The board didn't enter upload mode", likely: "Something holds the boot pin, or the auto-reset didn't fire.",
    test: "Unplug any wires on GPIO0 / GPIO9 (the boot pins) and try again.", fix: "Hold BOOT, tap RESET, release BOOT, then upload. Press RESET afterwards to run the new code.",
    why: "At start-up the chip reads the boot pin to decide between running your code and waiting for a new upload." },
  "leaf-compile": { t: "The code itself has an error", likely: "A missing library, the wrong board selected, or a typo. Read the first red error, not the last.",
    test: "Find the first line that says 'error:'. It names a file and line number.", fix: "Missing .h file: install that library. 'not declared': a typo or a missing #include. Pick the exact board under Tools → Board.",
    why: "One early mistake causes a cascade of later errors. Fix the first, then compile again." },
  reset: { q: "When does it reset or freeze?", a: [["When LEDs go bright or a motor starts", "leaf-brownout"], ["When Wi-Fi starts", "leaf-brownout"], ["At random, or after a while", "leaf-crash"]] },
  "leaf-crash": { t: "The code is crashing", likely: "A 'Guru Meditation' panic from reading past the end of an array, running out of memory, or a long loop that starves the watchdog.",
    test: "Watch the serial monitor. A panic prints a backtrace. Note what the code was doing just before.",
    fix: "Check array sizes and indexes. Avoid String concatenation in loops. Add delay(1) or yield() inside long loops.", why: "The watchdog resets the chip if a task hogs it for too long, as a safety net for frozen code." },
  pixels: { q: "What do the LEDs do?", a: [["Wrong colours (red shows green)", "leaf-grb"], ["The first works, the rest don't", "leaf-chain"], ["Flicker, random colours or none at all", "leaf-data"], ["Colours fade to orange or brown along the strip", "leaf-inject"]] },
  "leaf-grb": { t: "Colour order mismatch", likely: "Most WS2812B LEDs expect green, red, blue (GRB), not RGB.", test: "Set pixel 0 to pure red. If it shows green, the order is swapped.",
    fix: "Use NEO_GRB + NEO_KHZ800 in Adafruit_NeoPixel, or GRB in FastLED.", why: "The LED just takes the first byte as green. It doesn't know what you meant." },
  "leaf-chain": { t: "The data chain is broken after the first LED", likely: "Data wired into DOUT instead of DIN, or a broken joint between LED 1 and LED 2.",
    test: "Follow the arrows printed on the strip: data must enter the arrow's tail. Check continuity from LED 1's DOUT pad to LED 2's DIN pad with the meter's beep mode.",
    fix: "Rewire to DIN, or reflow the joint. A dead first pixel can also block the chain: cut it out and re-join.", why: "Each LED keeps its own colour and passes the rest of the data on. One bad link stops everything after it." },
  "leaf-data": { t: "The data signal is weak or there's no shared ground", likely: "Strip power and board power have no common GND, a 3.3 V signal is too weak for a 5 V strip, or the data wire is long.",
    test: "Measure between board GND and strip GND: it should beep in continuity mode.", fix: "Join all grounds. Add a 330 Ω resistor in the data line, a 1000 µF capacitor across the strip power, and a 74AHCT125 level shifter if it still flickers.",
    why: "A signal is a voltage compared to ground. Without a shared ground, 'high' and 'low' mean nothing to the strip." },
  "leaf-inject": { t: "Voltage is dropping along the strip", likely: "A long strip at high brightness. The thin copper loses voltage, and blue and green die first.",
    test: "Measure 5 V and GND at the far end with everything on white. Below about 4.5 V is too low.", fix: "Feed 5 V and GND into both ends (power injection) or every 1–2 m. Lower the brightness in code.",
    why: "Each LED can draw up to 60 mA on white. 60 LEDs is 3.6 A, and the strip's copper has real resistance." },
  sensor: { q: "Is it an I²C sensor (SDA and SCL pins)?", a: [["Yes", "sensor-i2c"], ["No, it's analogue or a single data pin", "leaf-analog"]] },
  "sensor-i2c": { q: "Run an I²C scanner sketch. Does it find an address?", a: [["No devices found", "leaf-i2c-none"], ["Found one, but readings are 0, NaN or -999", "leaf-i2c-addr"]] },
  "leaf-i2c-none": { t: "The sensor isn't answering on I²C", likely: "SDA and SCL swapped, the wrong pins in Wire.begin(), no power, or no pull-up resistors.",
    test: "Measure the sensor's VCC to GND (3.3 V?). Measure SDA and SCL to GND with nothing running: both should sit near 3.3 V because of the pull-ups.",
    fix: "Swap SDA and SCL, use the board's real I²C pins or pass them to Wire.begin(sda, scl), and add 4.7 kΩ pull-ups if the lines read 0 V.",
    why: "I²C lines are only ever pulled low by chips. Resistors pull them high. No pull-ups means the lines stay low and nothing can talk." },
  "leaf-i2c-addr": { t: "The code is asking the wrong address, or the wrong chip", likely: "The library expects 0x77 but the board is set to 0x76, or it's a look-alike chip (BMP280 sold as BME280).",
    test: "Compare the scanner's address with the one in your code. Check the chip's markings.", fix: "Pass the address to begin(), for example bme.begin(0x76). Use the library for the chip you actually have.",
    why: "Many sensors have a solder jumper that changes their address so two can share the bus." },
  "leaf-analog": { t: "The reading doesn't change, or jumps about", likely: "The wrong pin type (ESP32 ADC2 pins stop working when Wi-Fi is on), a floating input, or a sensor powered from 5 V into a 3.3 V pin.",
    test: "Measure the sensor's output pin with the meter while changing what it senses. If the meter moves and the code doesn't, it's the pin or the code.",
    fix: "Use an ADC1 pin on ESP32. Add a pull-down or pull-up so the input never floats. Use a voltage divider to bring 5 V signals down to 3.3 V.",
    why: "A floating input picks up noise like an aerial. A resistor gives it a defined resting voltage." },
  motor: { q: "What kind of motor?", a: [["Servo", "leaf-servo"], ["DC motor", "leaf-dc"], ["Stepper", "leaf-stepper"]] },
  "leaf-servo": { t: "The servo isn't getting clean power", likely: "Powered from the board's 3.3 V, or a shared supply that sags when the servo moves.",
    test: "Measure the servo's red to brown wires while it jitters. Under 4.5 V is too low.", fix: "Power servos from a separate 5 V supply (2 A or more), join its GND to the board GND, and add a 470 µF capacitor across the servo power.",
    why: "A servo can pull 500 mA or more when it starts moving. The sag resets the board or confuses the servo's own controller." },
  "leaf-dc": { t: "The driver or transistor isn't switching the motor", likely: "A non-logic-level MOSFET, no flyback diode, or the motor wired straight to a GPIO pin (never do this).",
    test: "Measure across the motor while the pin is HIGH. If it's well under the supply voltage, the MOSFET isn't fully on.", fix: "Use a logic-level MOSFET (IRLZ44N, AO3400) or a driver board (TB6612, DRV8833). Fit a diode across the motor, stripe to +.",
    why: "A GPIO pin gives about 20 mA; a motor wants hundreds. When the motor stops, its coil kicks back a voltage spike that the diode soaks up." },
  "leaf-stepper": { t: "The stepper hums but doesn't turn", likely: "The coil pairs are mixed up, the step rate is too fast, or the A4988 current limit is too low.",
    test: "With power off, use beep mode across the four wires: the two that beep together are one coil.", fix: "Put each coil pair on 1A/1B and 2A/2B. Start slower and speed up. Set the A4988's Vref with the meter.",
    why: "A stepper moves by energising coils in order. Swap a pair and the order becomes back-and-forth, so it just buzzes." },
  radio: { q: "Which kind?", a: [["Wi-Fi", "leaf-wifi"], ["ESP-NOW between two boards", "leaf-espnow"], ["Bluetooth", "leaf-ble"]] },
  "leaf-wifi": { t: "Wi-Fi won't join", likely: "A 5 GHz-only network (ESP32s only do 2.4 GHz), a typo in the password, or WPA3-only security.",
    test: "Print WiFi.status() every second. 1 means no network found, 4 means connect failed (usually the password).", fix: "Use the 2.4 GHz network, or a phone hotspot to test. Copy the SSID exactly, including capital letters.",
    why: "The ESP32's radio is 2.4 GHz only, so it can't see 5 GHz networks at all." },
  "leaf-espnow": { t: "ESP-NOW messages aren't arriving", likely: "The boards are on different Wi-Fi channels, or the receiver's callback signature doesn't match the core version.",
    test: "Print WiFi.channel() on both boards. Print something at the very top of the receive callback.", fix: "Set the same channel on both (esp_wifi_set_channel). With ESP32 core 3.x, use the new callback form that takes esp_now_recv_info.",
    why: "ESP-NOW rides on the Wi-Fi radio, which can only listen on one channel at a time." },
  "leaf-ble": { t: "The phone can't find or keep the Bluetooth link", likely: "The board doesn't support it (some C6/S3 features differ), the phone's app needs location permission, or advertising stopped after the first connection.",
    test: "Use a generic scanner app like nRF Connect and look for the device name.", fix: "Restart advertising in the disconnect callback. Give the app Bluetooth and location permission.",
    why: "BLE devices only show up while advertising. Many examples stop advertising once connected and never start again." },
  solder: { q: "Do you know which part stopped working?", a: [["Yes, one part", "leaf-joint"], ["No, the whole thing is dead or weird", "leaf-split"]] },
  "leaf-joint": { t: "A bad joint or a bridge near that part", likely: "A cold joint (dull, lumpy), a solder bridge between two pins, or a wire on the wrong pad.",
    test: "Power off. Beep from the board pin to the part's pin: no beep is an open joint. Beep between neighbouring pins: a beep where there shouldn't be one is a bridge.",
    fix: "Reflow with flux until the joint is shiny and shaped like a small volcano. Wick away bridges.", why: "Continuity mode turns 'it looks fine' into a yes or no." },
  "leaf-split": { t: "Find it by half-splitting", likely: "A short circuit across power, or one bad joint upsetting the rest.",
    test: "Power off. Measure resistance between 3V3 (or 5 V) and GND. Near 0 Ω is a short. Then disconnect half the circuit and measure again, and keep halving.",
    fix: "When the short disappears, it's in the half you just removed. Look for whiskers of wire and solder blobs.", why: "Halving finds one fault in 100 joints in about 7 checks." },
  hot: { t: "Stop. Unplug it now.", likely: "A short circuit, a part in backwards, or a damaged LiPo. A puffy LiPo can catch fire.",
    test: "Don't test it powered. Let it cool. Put a puffy battery outside on a non-flammable surface, and take it to a battery recycling point. Never charge or puncture it.",
    fix: "Check every polarised part (electrolytic capacitors, diodes, batteries, regulators) against the schematic. Look for scorch marks. Use the half-split method with the power off.",
    why: "Heat means power going somewhere it shouldn't. Find out why before you power it again." }
};

// Daily challenge: generators make a fresh question from the day's seed.
// Each returns { q, options, answer, hint, why }.
window.DAILY_GEN = [
  (r) => { const v = r.pick([3.3, 5, 9, 12]), R = r.pick([100, 220, 330, 470, 1000]), I = v / R * 1000;
    return { q: `A ${R} Ω resistor sits across ${v} V. What current flows?`, num: I, unit: "mA", hint: "Ohm's law: I = V ÷ R. Then × 1000 for milliamps.", why: `${v} ÷ ${R} = ${(v / R).toFixed(4)} A = ${I.toFixed(1)} mA.` }; },
  (r) => { const vs = r.pick([5, 3.3, 9]), vf = r.pick([2.0, 2.0, 3.0]), mA = r.pick([10, 15, 20]), R = (vs - vf) / (mA / 1000);
    return { q: `An LED drops ${vf} V and you want ${mA} mA from a ${vs} V supply. What resistor?`, num: R, unit: "Ω", hint: "The resistor takes the leftover voltage: R = (supply − LED) ÷ current in amps.", why: `(${vs} − ${vf}) ÷ ${mA / 1000} = ${R.toFixed(0)} Ω. Pick the next standard value up.` }; },
  (r) => { const vin = r.pick([5, 9, 12]), r1 = r.pick([1000, 2200, 4700, 10000]), r2 = r.pick([1000, 2200, 3300, 10000]), vo = vin * r2 / (r1 + r2);
    return { q: `A voltage divider has R1 = ${r1} Ω on top and R2 = ${r2} Ω on the bottom, fed with ${vin} V. What's the output?`, num: vo, unit: "V", hint: "Vout = Vin × R2 ÷ (R1 + R2).", why: `${vin} × ${r2} ÷ ${r1 + r2} = ${vo.toFixed(2)} V.` }; },
  (r) => { const a = r.pick([100, 220, 330, 470, 1000]), b = r.pick([100, 220, 330, 470, 1000]);
    return { q: `${a} Ω and ${b} Ω in parallel. Total resistance?`, num: a * b / (a + b), unit: "Ω", hint: "Two in parallel: (A × B) ÷ (A + B). It's always less than the smallest.", why: `${a * b} ÷ ${a + b} = ${(a * b / (a + b)).toFixed(1)} Ω.` }; },
  (r) => { const mah = r.pick([500, 1000, 2000, 3000]), ma = r.pick([25, 50, 80, 120, 200]);
    return { q: `A ${mah} mAh battery runs a gadget drawing ${ma} mA. Roughly how many hours?`, num: mah / ma, unit: "h", hint: "Hours = capacity (mAh) ÷ current (mA). Real life gives about 80% of that.", why: `${mah} ÷ ${ma} = ${(mah / ma).toFixed(1)} h, so plan on about ${(mah / ma * 0.8).toFixed(1)} h.` }; },
  (r) => { const n = r.pick([8, 12, 16, 24, 30, 60]), ma = 60;
    return { q: `${n} WS2812B LEDs all on full white, at about 60 mA each. Total current?`, num: n * ma, unit: "mA", hint: "Multiply. Then check your supply can give it.", why: `${n} × 60 = ${n * 60} mA, which is ${(n * 0.06).toFixed(2)} A.` }; },
  (r) => { const v = r.pick([3.7, 5, 12]), ma = r.pick([100, 250, 500, 1000]);
    return { q: `A ${v} V device draws ${ma} mA. How much power is that?`, num: v * ma / 1000, unit: "W", hint: "P = V × I, with I in amps.", why: `${v} × ${ma / 1000} = ${(v * ma / 1000).toFixed(2)} W.` }; },
  (r) => { const R = r.pick([10000, 47000, 100000]), C = r.pick([10, 47, 100]), t = R * C / 1e6;
    return { q: `A ${R / 1000} kΩ resistor charges a ${C} µF capacitor. What's the time constant, τ = R × C (roughly how long it takes to get two-thirds full)?`, num: t, unit: "s", hint: "τ = R × C, with C in farads (µF ÷ 1,000,000).", why: `${R} × ${C}e-6 = ${t.toFixed(2)} s. After about 5τ it's fully charged.` }; },
  (r) => { const d = r.pick([25, 50, 75, 10, 90]), v = r.pick([3.3, 5]);
    return { q: `PWM switches a pin on and off very fast. If it's on ${d}% of the time (the duty cycle) from a ${v} V pin, What average voltage does an LED 'see'?`, num: v * d / 100, unit: "V", hint: "Average = supply × duty cycle.", why: `${v} × ${d / 100} = ${(v * d / 100).toFixed(2)} V. That's why analogWrite dims an LED.` }; },
  (r) => { const n = r.int(5, 250);
    return { q: `What is ${n} in binary? (answer as the decimal number of 1s in it)`, num: n.toString(2).split("").filter((c) => c === "1").length, unit: "ones", hint: `Write ${n} in binary by halving and noting remainders, then count the 1s.`, why: `${n} = 0b${n.toString(2)}, which has ${n.toString(2).split("").filter((c) => c === "1").length} ones.` }; },
  (r) => { const bits = r.pick([8, 10, 12]), v = 3.3, raw = r.int(10, (1 << bits) - 10);
    return { q: `A microcontroller's ADC (analogue-to-digital converter: it turns a voltage into a number) is ${bits}-bit, so it counts from 0 to ${(1 << bits) - 1} on a ${v} V board. It reads ${raw}. What voltage is that?`, num: v * raw / ((1 << bits) - 1), unit: "V", hint: `Voltage = reading ÷ max reading (${(1 << bits) - 1}) × ${v}.`, why: `${raw} ÷ ${(1 << bits) - 1} × ${v} = ${(v * raw / ((1 << bits) - 1)).toFixed(2)} V.` }; }
];
// Which player levels see each question: 1 = from Level 1 (no jargon),
// 2 = from Level 4, 3 = from Level 8. Order matches the arrays.
window.DAILY_GEN_TIER = [1, 2, 2, 2, 1, 2, 1, 3, 3, 3, 3];
// Hard mode (Level 10+): two steps.
window.DAILY_HARD = [
  (r) => { const n = r.pick([10, 20, 30]), vs = 5, R = r.pick([220, 330]), vf = 2;
    const each = (vs - vf) / R * 1000;
    return { q: `${n} plain LEDs, each with its own ${R} Ω resistor on 5 V (LED drop 2 V). Total current from the supply?`, num: each * n, unit: "mA", hint: "Find one LED's current with (5 − 2) ÷ R, then multiply.", why: `Each: ${each.toFixed(1)} mA. Total: ${(each * n).toFixed(0)} mA.` }; },
  (r) => { const mah = r.pick([1000, 2000]), sleep = 0.02, active = r.pick([80, 120]), secs = r.pick([2, 5, 10]);
    const avg = (active * secs + sleep * (60 - secs)) / 60;
    return { q: `A sensor wakes once a minute for ${secs} s at ${active} mA, then sleeps at 0.02 mA. Average current?`, num: avg, unit: "mA", hint: "Weighted average: (active × time awake + sleep × time asleep) ÷ 60.", why: `(${active}×${secs} + 0.02×${60 - secs}) ÷ 60 = ${avg.toFixed(2)} mA, so a ${mah} mAh cell lasts about ${(mah / avg / 24).toFixed(0)} days.` }; },
  (r) => { const vin = r.pick([5, 12]), vout = 3.3, ma = r.pick([200, 500]);
    return { q: `A linear regulator drops ${vin} V to 3.3 V at ${ma} mA. How much heat does it make?`, num: (vin - vout) * ma / 1000, unit: "W", hint: "Heat = (Vin − Vout) × current. All the dropped voltage becomes heat.", why: `(${vin} − 3.3) × ${ma / 1000} = ${((vin - vout) * ma / 1000).toFixed(2)} W. Over about 0.5 W, use a buck converter instead.` }; }
];
// Concept questions (multiple choice).
window.DAILY_MCQ = [
  { q: "Which way does an LED go in?", options: ["Long leg to +", "Long leg to −", "Either way"], answer: 0, why: "The long leg is the anode (+). Backwards, it just stays dark." },
  { q: "Why do LEDs need a resistor?", options: ["To limit current", "To raise the voltage", "To make them blink"], answer: 0, why: "An LED's current shoots up with a tiny voltage change. The resistor sets a safe current." },
  { q: "What does a flyback diode across a motor do?", options: ["Soaks up the voltage spike when it switches off", "Makes it spin faster", "Reverses it"], answer: 0, why: "A coil fights changes in current, so switching it off makes a spike that can kill the transistor." },
  { q: "Two power supplies drive one circuit. What must they share?", options: ["Ground", "Voltage", "Nothing"], answer: 0, why: "Signals are measured against ground. Without a common ground, they mean nothing." },
  { q: "What's the safe way to test for a short with a multimeter?", options: ["Power off, resistance or beep mode", "Power on, current mode", "Power on, beep mode"], answer: 0, why: "Resistance and beep modes send their own tiny current; external power can give wrong readings or damage the meter." },
  { q: "An I²C bus has SDA and SCL. What do they need?", options: ["Pull-up resistors", "Pull-down resistors", "Capacitors to ground"], answer: 0, why: "Chips only pull the lines low. Resistors bring them back high." },
  { q: "Which ESP32 band does Wi-Fi use?", options: ["2.4 GHz only", "5 GHz only", "Both"], answer: 0, why: "ESP32s have a 2.4 GHz radio. Phones that are on 5 GHz networks can confuse this." },
  { q: "What does 'debouncing' a button fix?", options: ["One press counting as many", "A button that's too stiff", "Static shocks"], answer: 0, why: "Metal contacts bounce for a few milliseconds, which looks like several presses." },
  { q: "A 1S LiPo's safe range is about…", options: ["3.0–4.2 V", "1.2–1.5 V", "5–9 V"], answer: 0, why: "Below about 3.0 V it's damaged; above 4.2 V it's dangerous. That's what protection boards are for." },
  { q: "Chips have a small capacitor (a \"decoupling\" cap) right next to their power pin. What does it do?", options: ["Smooths quick dips in its supply", "Stores code", "Blocks all DC"], answer: 0, why: "Chips draw current in short bursts. A nearby 100 nF cap supplies them instantly." },
  { q: "Why use a MOSFET instead of a GPIO pin to drive a motor?", options: ["A pin can only give about 20 mA", "MOSFETs are cheaper than wire", "Pins are AC only"], answer: 0, why: "The pin only controls the MOSFET's gate. The MOSFET carries the big current." },
  { q: "On a schematic, what does a dot where two wires cross mean?", options: ["They're connected", "They're not connected", "A test point"], answer: 0, why: "No dot means they just pass over each other." },
  { q: "What does persistence of vision let a spinning strip of LEDs do?", options: ["Draw a whole image", "Use less power", "Change colour"], answer: 0, why: "Your eye blends quick flashes in different places into one picture." },
  { q: "A sketch uses millis() instead of delay(). Why?", options: ["So the code can do other things while it waits", "It's more accurate", "delay() is broken"], answer: 0, why: "delay() freezes everything. millis() lets you check the time and carry on." },
  { q: "What's the first step of good fault-finding?", options: ["Check the power", "Rewrite the code", "Buy a new board"], answer: 0, why: "Most faults are power or ground. Measure them first." }
];
window.DAILY_MCQ_TIER = [1, 1, 3, 2, 1, 3, 3, 2, 2, 2, 3, 1, 3, 2, 1];
