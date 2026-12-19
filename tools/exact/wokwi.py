from lib import *
S = Steps(); st = S.step

A = [
st("Level 0: Find your way around", '''<ol>
<li>Go to <a href="https://wokwi.com/" target="_blank" rel="noopener">wokwi.com</a>, sign in (free), and start a new <strong>ESP32</strong> project from the home page (Wokwi has templates for each board).</li>
<li>On the left is the <strong>code editor</strong> with tabs: <code>sketch.ino</code> (your program) and <code>diagram.json</code> (your circuit, as text). On the right is the <strong>simulation</strong>: the board drawn on a bench.</li>
<li>Find the green <strong>▶ Start</strong> button above the simulation, and the blue <strong>+</strong> button for adding parts.</li>
<li>Click <strong>Save</strong> and give the project a name.</li></ol>
<p class="check"><strong>✅ Done when:</strong> You can point to sketch.ino, diagram.json, the simulation, ▶ and +.</p>
<p class="why">🤔 <strong>Why two tabs?</strong> Tinkercad stores your circuit in pictures; Wokwi stores it as text in diagram.json. Text can be copied, shared and checked line by line, which is why the exact builds give you a diagram.json to paste. By Level 3 you'll be able to read one.</p>'''),
st("Level 1: Hello world, two ways", '''<p>First the software hello world. Replace <code>sketch.ino</code> with this and press ▶.</p>''' + snip("Hello, world", '''
void setup() {
  Serial.begin(115200);
  Serial.println("Hello, world!");
}

void loop() {
  Serial.println(millis());
  delay(1000);
}''') + explain([
  ("Serial.begin(115200);", "Open a text link to the Serial Monitor at 115,200 bits a second (the usual speed for ESP32)."),
  ('Serial.println("Hello, world!");', "Print text and move to a new line. Text goes in double quotes."),
  ("millis()", "How many milliseconds since the board started. A handy clock."),
  ("delay(1000);", "Pause for 1000 ms = 1 second.")]) +
  '''<p class="check"><strong>✅ Done when:</strong> The Serial Monitor opens under the simulation showing "Hello, world!" then a number going up by about 1000 each second.</p>
<p>Now the hardware hello world: click <strong>+</strong>, add an <strong>LED</strong> and a <strong>Resistor</strong>. Click a part to see its settings (try changing the LED's colour). Wire them: click the end of a pin, then click where it should go. Connect a GPIO pin (try <strong>2</strong>) → resistor → LED anode (the bent leg, marked A), and the LED cathode (C) → a <strong>GND</strong> pin. Then blink it with <code>pinMode(2, OUTPUT)</code> and <code>digitalWrite</code>.</p>
<p class="check"><strong>✅ Done when:</strong> Your LED blinks. Click a part and press <strong>R</strong> to rotate it, or <strong>Delete</strong> to remove it.</p>'''),
st("Level 2: Read diagram.json (the circuit as text)", '''<p>Open the <code>diagram.json</code> tab. Everything you just built is written there. A cut-down example:</p>''' + snip("A small diagram.json", '''
{
  "version": 1,
  "author": "You",
  "editor": "wokwi",
  "parts": [
    { "type": "board-esp32-devkit-c-v4", "id": "esp", "top": 0, "left": 0, "attrs": {} },
    { "type": "wokwi-resistor", "id": "r1", "top": 80, "left": 150, "attrs": { "value": "220" } },
    { "type": "wokwi-led", "id": "led1", "top": 20, "left": 200, "attrs": { "color": "red" } }
  ],
  "connections": [
    [ "esp:TX", "$serialMonitor:RX", "", [] ],
    [ "esp:RX", "$serialMonitor:TX", "", [] ],
    [ "esp:2", "r1:1", "green", [] ],
    [ "r1:2", "led1:A", "green", [] ],
    [ "led1:C", "esp:GND.1", "black", [] ]
  ],
  "dependencies": {}
}''') + explain([
  ("{ } and [ ]", "JSON: curly brackets hold named settings (<code>\"name\": value</code>); square brackets hold a list."),
  ('"parts": [ ... ]', "The list of everything on the bench, one line per part."),
  ('"type": "wokwi-led"', "Which part it is. Every part type is listed in Wokwi's docs, with its pin names."),
  ('"id": "led1"', "Your own nickname for this part. Connections use it."),
  ('"top", "left"', "Where it's drawn, in pixels. Only affects the picture, not the circuit."),
  ('"attrs": { "color": "red" }', "The part's settings, the same ones you change by clicking it."),
  ('"connections": [ ... ]', "The wires. Each wire is a list of four things."),
  ('[ "esp:2", "r1:1", "green", [] ]', "From the part called <code>esp</code>, pin <code>2</code>, to <code>r1</code>, pin <code>1</code>, in a green wire. The last <code>[]</code> is the wire's route on screen (empty = Wokwi decides)."),
  ('"$serialMonitor:RX"', "A special built-in part: the Serial Monitor. These two lines connect the board's serial pins to it."),
  ('"esp:GND.1"', "Boards have several GND pins, so they're numbered: GND.1, GND.2…")]) +
  '<p class="check"><strong>✅ Done when:</strong> Without touching the picture, edit diagram.json to change the LED to blue and the resistor to 330. The simulation updates to match.</p><p class="why">🤔 <strong>Why learn this?</strong> When you paste an exact build\'s diagram.json, you can now read it like a wiring table, and spot a wire going to the wrong pin before you build it for real.</p>'),
st("Level 3: Find any part's pins (the docs)", '''<ol><li>Open <a href="https://docs.wokwi.com/" target="_blank" rel="noopener">docs.wokwi.com</a> → <strong>Parts</strong> (or click a part, then the <strong>?</strong> icon).</li>
<li>Look up <code>wokwi-pushbutton</code>: its pins are <code>1.l</code>, <code>1.r</code>, <code>2.l</code>, <code>2.r</code> (left and right side of each contact).</li>
<li>Look up <code>wokwi-neopixel</code> and <code>board-ssd1306</code> and note their pin names.</li></ol>
<p class="check"><strong>✅ Done when:</strong> Add a button to diagram.json <em>by typing</em>: a part line and two connection lines (pin 4 and GND), then check it works with the code below.</p>''' + snip("Button test", '''
void setup() {
  Serial.begin(115200);
  pinMode(4, INPUT_PULLUP);
}

void loop() {
  Serial.println(digitalRead(4) == LOW ? "pressed" : "-");
  delay(200);
}''')),
]

B = [
st("Level 4: Variables, if and functions", snip("Traffic light, step by step", '''
const int RED = 25, AMBER = 26, GREEN = 27;   // pin numbers, named

void show(bool r, bool a, bool g) {           // a function that sets all three
  digitalWrite(RED, r);
  digitalWrite(AMBER, a);
  digitalWrite(GREEN, g);
}

void setup() {
  pinMode(RED, OUTPUT);
  pinMode(AMBER, OUTPUT);
  pinMode(GREEN, OUTPUT);
}

void loop() {
  show(1, 0, 0); delay(3000);
  show(1, 1, 0); delay(1000);
  show(0, 0, 1); delay(3000);
  show(0, 1, 0); delay(1000);
}''') + explain([
  ("const int RED = 25", "A named constant. If you rewire, you change one number at the top instead of hunting through the code."),
  ("bool r", "A true/false value (1 or 0)."),
  ("void show(...)", "Your own function. Three lines become one call, which makes <code>loop()</code> read like the sequence itself.")]) +
  '<p class="check"><strong>✅ Done when:</strong> Wire three LEDs (with resistors) to pins 25, 26 and 27 and it runs the UK sequence. Then add a button that makes it go to red early (use <code>if</code>).</p>'),
st("Level 5: Timing without delay()", '''<p>With <code>delay()</code> the board can't do anything else while it waits, so buttons get missed. The fix used in every exact build:</p>''' + snip("Blink without delay", '''
const int LED = 2;
unsigned long lastChange = 0;
bool ledOn = false;

void setup() { pinMode(LED, OUTPUT); pinMode(4, INPUT_PULLUP); Serial.begin(115200); }

void loop() {
  unsigned long now = millis();
  if (now - lastChange >= 500) {      // has half a second passed?
    lastChange = now;
    ledOn = !ledOn;                    // flip it
    digitalWrite(LED, ledOn);
  }
  if (digitalRead(4) == LOW) Serial.println("button!");   // still checked every loop
}''') + explain([
  ("unsigned long", "A big whole number that's never negative. millis() needs it because it gets large."),
  ("now - lastChange >= 500", "Has it been 500 ms since the last change? Checking, not waiting."),
  ("ledOn = !ledOn;", "<code>!</code> means NOT: true becomes false and false becomes true.")]) +
  '<p class="check"><strong>✅ Done when:</strong> The LED blinks steadily and every button press is printed instantly. Then make a second LED blink at a different speed at the same time.</p>'),
st("Level 6: Libraries and the Library Manager", '''<ol><li>Click the <strong>Library Manager</strong> (books icon) and add <strong>Adafruit NeoPixel</strong>. A <code>libraries.txt</code> file appears: it lists every library the project needs.</li>
<li>Add a <code>wokwi-neopixel</code> part: DIN to pin 5, VDD to 3V3 (Wokwi is forgiving; real ones want 5 V), VSS to GND.</li></ol>''' + snip("One colourful pixel", '''
#include <Adafruit_NeoPixel.h>

Adafruit_NeoPixel pixel(1, 5, NEO_GRB + NEO_KHZ800);   // 1 LED on pin 5

void setup() { pixel.begin(); }

void loop() {
  for (long hue = 0; hue < 65536; hue += 256) {
    pixel.setPixelColor(0, pixel.ColorHSV(hue));
    pixel.show();
    delay(10);
  }
}''') + explain([
  ("#include <...>", "Use a library. It must also be listed in libraries.txt (Wokwi) or installed (Arduino IDE)."),
  ("Adafruit_NeoPixel pixel(1, 5, ...)", "Create an object: how many LEDs, which pin, which LED type."),
  ("setPixelColor(0, ...)", "Set LED number 0 (counting starts at 0)."),
  ("ColorHSV(hue)", "Pick a colour by position round the colour wheel (0–65535) instead of mixing red, green and blue."),
  ("pixel.show()", "Send the colours to the LED. Nothing changes until you call it.")]) +
  '<p class="check"><strong>✅ Done when:</strong> A rainbow. Change it to a 7-LED <code>wokwi-led-ring</code> with <code>"pixels": "7"</code> and make the rainbow move round it.</p>'),
st("Level 7: Talk to the simulation through the Serial Monitor", '''<p>You can type into the Serial Monitor too. This is how the communicator's online prototype fakes a teammate.</p>''' + snip("Commands from the keyboard", '''
void setup() { Serial.begin(115200); pinMode(2, OUTPUT); Serial.println("Type on or off"); }

void loop() {
  if (Serial.available()) {
    String cmd = Serial.readStringUntil('\\n');
    cmd.trim();
    if (cmd == "on")  { digitalWrite(2, HIGH); Serial.println("LED on"); }
    else if (cmd == "off") { digitalWrite(2, LOW); Serial.println("LED off"); }
    else Serial.println("Unknown: " + cmd);
  }
}''') + explain([
  ("Serial.available()", "How many characters are waiting to be read. Non-zero means you typed something."),
  ("readStringUntil('\\n')", "Read until the Enter key (a newline character)."),
  ("cmd.trim()", "Remove stray spaces and the invisible return character from the ends.")]) +
  '<p class="check"><strong>✅ Done when:</strong> Typing on and off (then Enter) in the monitor\'s input box controls the LED. Add a "blink 5" command.</p>'),
]

C = [
st("Level 8: Sensors over I²C and a screen", '''<ol><li>Add a <code>board-ssd1306</code> OLED and a <code>wokwi-dht22</code> temperature sensor. OLED SDA → pin 21, SCL → pin 22 (the ESP32's default I²C pins), VCC → 3V3, GND → GND. DHT22 SDA → pin 15.</li>
<li>Add libraries <strong>Adafruit SSD1306</strong>, <strong>Adafruit GFX Library</strong> and <strong>DHT sensor library</strong>.</li>
<li>Write a program that shows the temperature on the screen in big text. Use the library examples as a starting point (they're in the libraries' documentation), then simplify them.</li></ol>
<p class="check"><strong>✅ Done when:</strong> Click the DHT22 during the simulation and drag its temperature slider: the screen follows.</p>
<p class="why">🤔 <strong>Why I²C?</strong> Two wires (data and clock) can carry many devices, each with its own address. That's how the visor shares one pair of wires between its screen and thermal camera.</p>'''),
st("Level 9: Debug like a pro", '''<ul>
<li><strong>Print as you go:</strong> add <code>Serial.printf("x=%d y=%d\\n", x, y);</code> lines to see what the program is really doing. Remove them when it works.</li>
<li><strong>Read the error:</strong> if it won't compile, the build log under the code shows the line number. Fix the <em>first</em> error first: later ones are often knock-on effects.</li>
<li><strong>Change one thing at a time</strong>, then run again.</li>
<li><strong>Check the wiring in diagram.json</strong>: a wire to <code>esp:GND.1</code> vs <code>esp:D2</code> is easy to see in text.</li>
<li><strong>Logic analyser:</strong> add a <code>wokwi-logic-analyzer</code> part, connect its D0 to a signal pin (for example the NeoPixel data line) and run. When you stop, Wokwi saves a recording (a VCD file) you can open in PulseView to see the actual pulses.</li></ul>
<p class="check"><strong>✅ Done when:</strong> Break your Level 8 project on purpose three ways (wrong pin, missing library, typo) and fix each from the messages alone.</p>'''),
st("Level 10: Wi-Fi and the internet", '''<p>Wokwi simulates Wi-Fi: connect to the network called <code>Wokwi-GUEST</code> with no password, and your simulated ESP32 can reach the real internet.</p>''' + snip("Fetch a web page", '''
#include <WiFi.h>
#include <HTTPClient.h>

void setup() {
  Serial.begin(115200);
  WiFi.begin("Wokwi-GUEST", "");
  while (WiFi.status() != WL_CONNECTED) { delay(250); Serial.print("."); }
  Serial.println(" connected");

  HTTPClient http;
  http.begin("http://worldtimeapi.org/api/timezone/Europe/London.txt");
  int code = http.GET();
  Serial.printf("HTTP %d\\n", code);
  Serial.println(http.getString());
  http.end();
}

void loop() {}''') + explain([
  ("WiFi.begin(name, password)", "Start joining a network. It happens in the background."),
  ("while (... != WL_CONNECTED)", "Wait, printing dots, until it's joined."),
  ("http.GET()", "Ask a web server for a page. The number back is the status: 200 means OK."),
  ("http.getString()", "The page's contents as text.")]) +
  '<p class="check"><strong>✅ Done when:</strong> It prints the time in London. (If that site is down, any simple http address works.) This is the same pattern the visor uses to ask the AI.</p>'),
st("Level 11: Complex project, rebuild the scene colour band from scratch (no copying)", '''<p>Without looking at the exact build page, build a wearable signal light in Wokwi:</p>
<ul><li>An ESP32-C6 (start a new ESP32-C6 project), 3 NeoPixels and a button, wired by editing <code>diagram.json</code> by hand.</li>
<li>Short press: next colour from a list. Long press: brightness.</li>
<li>No <code>delay()</code> longer than 10 ms, so the button never misses a press.</li>
<li>Typing a colour name in the Serial Monitor (like "green") sets it too.</li></ul>
<p class="hint">💡 You've used every piece: diagram.json (Level 2–3), timing (5), NeoPixels (6), serial commands (7). Build them one at a time and test each.</p>
<p class="check"><strong>✅ Done when:</strong> It works. Now open the <a href="scene-colour.html">exact build</a> and compare: what did you do differently, and which version do you prefer?</p>'''),
]

HOWTO = '''<h2>How this course works</h2>
<ul><li>Wokwi simulates the <strong>ESP32 boards you own</strong> (and Arduino, Raspberry Pi Pico and more) in your browser, including Wi-Fi.</li>
<li>Each level adds one idea and explains every line in a "this bit means" table, so you know what you're typing. Each ends with a ✅ check that asks you to change something yourself.</li>
<li>The last level gives you a project with <strong>nothing to copy</strong>.</li>
<li>Works best on a computer or tablet.</li></ul>
<p class="muted">New to circuits? Do the <a href="tinkercad.html">Tinkercad course</a> first: it's gentler and shows the electronics more visually.</p>'''

MORE = '''<section class="challenge"><h2>🏆 Where next</h2><ul>
<li>Climb the <a href="hero.html">Zero to mega hero</a> ladder: motors, light, sensors, repair and big builds.</li>
<li>Open the <a href="team-communicator.html">team communicator</a> online prototype and read its diagram.json and code before reading the explanations.</li>
<li>Try Wokwi's ESP32-S3 and Raspberry Pi Pico templates and port your Level 11 project to them (only the pin numbers should change).</li>
<li>Install the <strong>Wokwi for VS Code</strong> extension and simulate projects from your own computer, using the same diagram.json files.</li></ul></section>'''

page("wokwi.html", "Learn Wokwi", "index.html#learn-tools", "Learn the tools",
     "Tool course · 🧰 Learn the tools",
     "From printing hello world to wiring circuits by hand in diagram.json, using libraries, Wi-Fi and a logic analyser, so you understand everything you paste from an exact build.",
     HOWTO,
     [("🧭 Part A: The basics", "", A), ("⌨️ Part B: Code that does more", "", B), ("🚀 Part C: Real-project skills", "", C)],
     MORE, "wokwi")
print("steps", S.n)
