# Level C5: ESP32 and wireless, on the XIAO ESP32-S3. New pins and 12-bit readings, Wi-Fi without freezing,
# a web page for a prop, settings that survive a power cut, ESP-NOW messages with acknowledgements, and battery checks.
# Sketches are raw strings (r'''...''') so C escapes like \n stay as written.
from ct.common import L, Boss, join, xled, xbutton, xpot, xring

LEVEL = dict(
    id='c5', title='C5 · ESP32 and wireless', icon='📡', board='xiao',
    blurb='Move up to the XIAO ESP32-S3, the board in most of your builds: 3.3 V pins and 12-bit readings, Wi-Fi that never freezes the prop, a web page on your phone, settings that survive a power cut, badge-to-badge messages over ESP-NOW, and how much battery is left.',
    lessons=[
L('c5-1', 'New brain: the XIAO ESP32-S3',
  idea='''<p>Everything you learned on the Uno still works: <code>setup()</code>, <code>loop()</code>, <code>millis()</code>, buttons and state machines. Three things change on the ESP32:</p>
<ul><li><strong>Pin names.</strong> Use the names printed on the XIAO: <code>D0</code> to <code>D10</code>. The numbers underneath are different, so always write <code>D2</code>, never just <code>2</code>.</li>
<li><strong>3.3 V, not 5 V.</strong> A pin's HIGH is 3.3 V, and <strong>more than 3.3 V into a pin can kill the chip</strong>. Knobs and sensors go to the <code>3V3</code> pin, not <code>5V</code>.</li>
<li><strong>Finer readings.</strong> <code>analogRead()</code> gives 0 to <strong>4095</strong> (12 bits) instead of 0 to 1023, and <code>analogReadMilliVolts()</code> gives the voltage directly.</li></ul>
<p>PWM is done with <code>ledcAttach(pin, frequency, bits)</code> once, then <code>ledcWrite(pin, level)</code>. With 8 bits, level is 0 to 255, just like <code>analogWrite</code>.</p>''',
  why='The ESP32 has Wi-Fi, Bluetooth and two fast cores for about the price of an Uno, which is why your props use it. Getting the pin names and voltages right first saves boards later.',
  predict=('''// Knob on D2, turned all the way up (3.3 V on the pin)
Serial.println(analogRead(D2));''', 'What does it print on the ESP32?', ['4095', '1023', '255', '3.3'], 0,
     'The ESP32 reads in 12 bits, so full scale is 2¹² − 1 = 4095. On the Uno the same line prints 1023 (10 bits).'),
  sketch=r'''// Lesson C5-1: the same skills on a new brain
// Board: XIAO ESP32-S3 (in Wokwi and for real)

const int LED = D0, BUTTON = D1, KNOB = D2;
int level = 0;

void setup() {
  Serial.begin(115200);              // the ESP32's usual speed
  pinMode(BUTTON, INPUT_PULLUP);
  ledcAttach(LED, 5000, 8);          // PWM on the LED pin: 5 kHz, 8 bits (0-255)
}

void loop() {
  int raw = analogRead(KNOB);        // 0-4095 on the ESP32 (12 bits)

  //@TODO scale raw (0 to 4095) to a brightness level (0 to 255)
  level = map(raw, 0, 4095, 0, 255);
  //@END

  if (digitalRead(BUTTON) == LOW) level = 255;   // hold the button for full power
  ledcWrite(LED, level);

  static unsigned long last = 0;
  if (millis() - last >= 500) {
    last = millis();
    Serial.printf("raw %4d  level %3d  pin %4d mV\n", raw, level, analogReadMilliVolts(KNOB));
  }
}''',
  circuit=join(xled('led', 'D0', 'yellow'), xbutton('btn', 'D1', 'green', 'BOOST'), xpot('knob', 'D2')),
  explain=[('const int LED = D0', 'Use the XIAO\'s printed names. D0 is really GPIO 1 inside the chip; the name keeps you from mixing them up.'),
           ('Serial.begin(115200)', 'ESP32 boards usually talk at 115200 baud. Set the Serial Monitor to match on a real board.'),
           ('ledcAttach(LED, 5000, 8)', 'Turns on PWM for that pin: 5000 pulses a second, 8 bits of resolution (0 to 255).'),
           ('analogReadMilliVolts(KNOB)', 'The voltage on the pin in millivolts, corrected for this chip. Handy for batteries in lesson C5-6.'),
           ('Serial.printf(...)', 'Print with a pattern: %d is a whole number, %4d pads it to 4 characters, \\n ends the line. The ESP32 has printf; the Uno doesn\'t.')],
  done='Turning the knob dims the LED smoothly from off to full across the whole turn, the button forces full brightness, and the Serial Monitor shows raw values up to 4095.',
  challenges=[dict(t='Make the LED blink every {ms} ms at the knob\'s brightness, without delay().', v=dict(ms=[150, 600]), done='It blinks steadily, and the knob still sets the brightness while it blinks.'),
              dict(t='Change the PWM to 10 bits (0 to 1023) and fix the map() to match.', v={}, done='The LED still goes from off to full over the whole turn of the knob.'),
              dict(t='Print a warning when the knob voltage goes over {mv} mV.', v=dict(mv=[2000, 3000]), done='The warning appears only past that point on the knob.')],
  bug=(r'''const int LED = D0, KNOB = D2;

void setup() {
  ledcAttach(LED, 5000, 8);
}

void loop() {
  int raw = analogRead(KNOB);
  int level = map(raw, 0, 4095, 0, 255);
  ledcWrite(LED, constrain(level, 0, 255));
}''', 'map(raw, 0, 4095, 0, 255)', 'map(raw, 0, 1023, 0, 255)',
       'Ported from an Uno sketch: the LED reaches full brightness a quarter of the way round the knob and stays there.',
       'The Uno reads 0 to 1023, but the ESP32 reads 0 to 4095. Mapping as if the top were 1023 makes everything past a quarter turn "more than full", and constrain() clips it to 255.'),
  quiz=[('What is the highest voltage you may put on an ESP32 pin?', ['3.3 V', '5 V', '12 V', '1 V'], 0, 'The ESP32 runs at 3.3 V. Feeding a pin 5 V can damage it, so sensors are powered from 3V3.'),
        ('A pin reads 2048 with analogRead() on the ESP32. Roughly what voltage is that?', ['About 1.65 V', 'About 3.3 V', 'About 5 V', 'About 0.5 V'], 0, '2048 is about half of 4095, and half of 3.3 V is about 1.65 V.'),
        ('Why write D2 rather than 2 in an ESP32 sketch for the XIAO?', ['D2 is the name on the board; plain 2 means GPIO 2, a different pin', 'It runs faster', 'Numbers are not allowed', 'D2 is the only analog pin'], 0, 'The XIAO\'s labels and the chip\'s GPIO numbers are different. The D names match what you wire.')],
  look='Look up the Seeed Studio XIAO ESP32-S3 pinout diagram. Find which D pins can read analog voltages and which ones are used for I²C (D4, D5) and SPI (D8, D9, D10).',
  libs=[]),

L('c5-2', 'Online: Wi-Fi without freezing',
  idea='''<p>Joining Wi-Fi takes <strong>seconds</strong>, and networks drop out. The beginner way, <code>while (WiFi.status() != WL_CONNECTED) delay(500);</code>, freezes the whole prop until Wi-Fi appears, which might be never.</p>
<p>The professional way is the same as lesson C2-1: start the connection with <code>WiFi.begin()</code>, then <strong>check the status each loop</strong> and react when it changes. The prop keeps working the whole time, and if Wi-Fi drops it tries again on a timer.</p>
<p>Once online you can ask the internet the time with <code>configTime()</code>: the chip fetches it from a time server (NTP) in the background, and <code>getLocalTime()</code> reads it.</p>
<p>In Wokwi the network is called <code>Wokwi-GUEST</code>, with no password. On your real board, put your own Wi-Fi name and password in (2.4 GHz only: the ESP32 can't see 5 GHz networks).</p>''',
  why='A prop that hangs at a party because the venue Wi-Fi is down is worse than one without Wi-Fi at all. Online features must be extras that never stop the basics working.',
  predict=('''WiFi.begin("Wokwi-GUEST", "");
if (WiFi.status() == WL_CONNECTED) Serial.println("yes");
else Serial.println("no");''', 'What prints?', ['no', 'yes', 'Nothing: it waits until connected', 'It depends on the password'], 0,
     'WiFi.begin() only starts connecting and returns at once. A microsecond later the connection isn\'t up yet, so it prints "no". That\'s why you check again in loop().'),
  sketch=r'''// Lesson C5-2: join Wi-Fi without ever freezing, then ask the internet the time
// Board: XIAO ESP32-S3

#include <WiFi.h>
#include <time.h>

const char *WIFI_NAME = "Wokwi-GUEST";   // your 2.4 GHz Wi-Fi name on a real board
const char *WIFI_PASS = "";              // and its password
const int LED = D0;

bool online = false;
unsigned long lastTry = 0, lastBlink = 0, lastClock = 0;

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  WiFi.mode(WIFI_STA);                   // a normal Wi-Fi device, not an access point
  WiFi.begin(WIFI_NAME, WIFI_PASS, 6);   // channel 6 makes Wokwi connect faster
  Serial.println("Connecting...");
}

void loop() {
  unsigned long now = millis();
  bool up = WiFi.status() == WL_CONNECTED;

  //@TODO the moment the connection comes up (up, but not online yet): set online, print the IP address and signal strength, and start the clock with configTime(0, 0, "pool.ntp.org")
  if (up && !online) {
    online = true;
    Serial.print("Online at ");
    Serial.print(WiFi.localIP());
    Serial.printf("  signal %d dBm\n", WiFi.RSSI());
    configTime(0, 0, "pool.ntp.org");
  }
  //@END

  if (!up && online) { online = false; Serial.println("Lost Wi-Fi, will retry"); }
  if (!up && now - lastTry >= 10000) { lastTry = now; WiFi.reconnect(); }

  // The LED blinks while connecting and stays on when online. Nothing here ever waits.
  if (!online && now - lastBlink >= 200) { lastBlink = now; digitalWrite(LED, !digitalRead(LED)); }
  if (online) digitalWrite(LED, HIGH);

  struct tm t;
  if (online && now - lastClock >= 5000 && getLocalTime(&t, 0)) {
    lastClock = now;
    Serial.printf("UTC %02d:%02d:%02d\n", t.tm_hour, t.tm_min, t.tm_sec);
  }
}''',
  circuit=join(xled('led', 'D0', 'blue')),
  explain=[('WiFi.begin(WIFI_NAME, WIFI_PASS, 6)', 'Start joining the network and return straight away. The third number is the Wi-Fi channel; leave it out on a real board.'),
           ('WiFi.status() == WL_CONNECTED', 'Asks "are we connected right now?" Checked every loop, so you notice both when it comes up and when it drops.'),
           ('up && !online', 'Edge detection again (lesson C1-3): this is true only on the one loop where Wi-Fi has just come up.'),
           ('WiFi.RSSI()', 'Signal strength in dBm. Closer to 0 is stronger: −50 is great, −80 is weak, −90 barely works.'),
           ('configTime(0, 0, "pool.ntp.org")', 'Ask a time server for the time (UTC, no daylight saving). It updates in the background.'),
           ('getLocalTime(&t, 0)', 'Fill t with the current time. The 0 means "don\'t wait": it returns false if the time hasn\'t arrived yet.')],
  done='The LED blinks, then goes steady; the Serial Monitor prints "Online at" with an IP address and signal strength once, then the UTC time every 5 seconds.',
  challenges=[dict(t='Show the signal strength as bars: print 4 bars above −55 dBm, 3 above −65, 2 above −75, 1 otherwise, every {s} seconds.', v=dict(s=[3, 10]), done='The bars print on a timer and the LED still behaves.'),
              dict(t='Print the time in UK time instead of UTC, using configTzTime("GMT0BST,M3.5.0/1,M10.5.0", "pool.ntp.org").', v={}, done='The printed hour matches the clock on your wall.'),
              dict(t='Give up after {n} failed tries and say "Running offline", but keep the LED working.', v=dict(n=[3, 6]), done='With a wrong Wi-Fi name it says "Running offline" and the prop still runs.')],
  bug=(r'''#include <WiFi.h>

bool online = false;

void setup() {
  Serial.begin(115200);
  WiFi.begin("Wokwi-GUEST", "", 6);
}

void loop() {
  bool up = WiFi.status() == WL_CONNECTED;
  if (up && !online) {
    online = true;
    Serial.print("Online at ");
    Serial.println(WiFi.localIP());
  }
  if (!up) online = false;
}''', '  if (up && !online) {', '  if (up) {',
       'Once Wi-Fi connects, the Serial Monitor floods with "Online at ..." thousands of times a second.',
       'Without "&& !online" the test is true on every loop while connected, not just the first one. Checking that the old state was different is what turns a level into a single event.'),
  quiz=[('Why not wait for Wi-Fi with while (...) delay(500); in setup()?', ['If Wi-Fi never comes, the prop never starts', 'It uses more memory', 'delay() doesn\'t work on the ESP32', 'Wi-Fi needs loop() to be empty'], 0, 'A prop must work without Wi-Fi. Waiting in setup() makes every feature depend on the network.'),
        ('Which signal is strongest?', ['−48 dBm', '−67 dBm', '−82 dBm', '−91 dBm'], 0, 'dBm values are negative; closer to zero means more signal reached the antenna.'),
        ('Your home router has 2.4 GHz and 5 GHz networks. Which can the ESP32 join?', ['Only 2.4 GHz', 'Only 5 GHz', 'Both', 'Neither without a module'], 0, 'The ESP32-S3 radio works on 2.4 GHz only.')],
  look='Look up "ESP32 WiFi events" (WiFi.onEvent). It\'s another way to hear about connecting and disconnecting, without checking in loop().',
  libs=[]),

L('c5-3', 'A web page for every prop',
  idea='''<p>An ESP32 can be a tiny <strong>web server</strong>: your phone opens the board's address and gets a page with buttons. Pressing one asks the board for an address like <code>/set?level=90</code>, and the board runs a function for it.</p>
<p>The trick that makes it testable: write <strong>one function</strong>, <code>apply(key, value)</code>, that understands commands, and feed it from <strong>two places</strong>: the web page and the Serial Monitor. In Wokwi your phone can't reach the simulated board, so you test with typed commands like <code>level=90</code>. On the real board the page sends exactly the same commands.</p>''',
  why='Phone control turns a prop into something you can adjust mid-event without opening it up: brightness, mode, sound. The comms hub and LED projects all use this pattern.',
  predict=('''// The page asks for:  /set?on=1&level=200
void handleSet() {
  for (int i = 0; i < server.args(); i++)
    apply(server.argName(i), server.arg(i));
  server.send(200, "text/plain", "ok");
}''', 'How many times does apply() run for that one request?', ['2', '1', '3', '0'], 0,
     'The address carries two arguments, on=1 and level=200, so the loop calls apply() twice: ("on", "1") then ("level", "200").'),
  sketch=r'''// Lesson C5-3: a phone page and the Serial Monitor share one set of commands
// Board: XIAO ESP32-S3. In Wokwi, type commands like level=90 into the Serial Monitor.

#include <WiFi.h>
#include <WebServer.h>

const int LED = D0;
WebServer server(80);
int level = 40;
bool on = true;

const char PAGE[] = R"HTML(<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width">
<title>Prop light</title></head><body style="font-family:sans-serif;text-align:center">
<h1>Prop light</h1>
<p><button onclick="go('on=1')">On</button> <button onclick="go('on=0')">Off</button></p>
<p><input type="range" min="0" max="255" oninput="go('level='+this.value)"></p>
<script>function go(q){fetch('/set?'+q)}</script></body></html>)HTML";

void show() {
  ledcWrite(LED, on ? level : 0);
  Serial.printf("on=%d level=%d\n", on, level);
}

// The one place that understands commands. The web page and the Serial Monitor both call it.
void apply(String key, String val) {
  //@TODO "on" sets on (any number but 0 means on); "level" sets level, kept between 0 and 255; anything else prints "unknown: " and the key and stops. Then call show().
  if (key == "on") on = val.toInt() != 0;
  else if (key == "level") level = constrain(val.toInt(), 0, 255);
  else { Serial.println("unknown: " + key); return; }
  show();
  //@END
}

void handleSet() {
  for (int i = 0; i < server.args(); i++) apply(server.argName(i), server.arg(i));
  server.send(200, "text/plain", "ok");
}

void setup() {
  Serial.begin(115200);
  ledcAttach(LED, 5000, 8);
  WiFi.begin("Wokwi-GUEST", "", 6);       // your own Wi-Fi on the real board
  server.on("/", []() { server.send(200, "text/html", PAGE); });
  server.on("/set", handleSet);
  server.begin();
  show();
}

void loop() {
  server.handleClient();                  // answer any waiting web request
  static bool told = false;
  if (!told && WiFi.status() == WL_CONNECTED) {
    told = true;
    Serial.print("Page at http://");
    Serial.println(WiFi.localIP());
  }
  if (Serial.available()) {               // typed commands: key=value
    String line = Serial.readStringUntil('\n');
    line.trim();
    int eq = line.indexOf('=');
    if (eq > 0) apply(line.substring(0, eq), line.substring(eq + 1));
  }
}''',
  circuit=join(xled('led', 'D0', 'white')),
  explain=[('WebServer server(80);', 'A web server listening on port 80, the door every browser knocks on.'),
           ('server.on("/set", handleSet);', '"When someone asks for /set, run handleSet." The page itself is served at "/".'),
           ('R"HTML( ... )HTML"', 'A raw string: the whole web page pasted as text, quotes and new lines included, without escaping each one.'),
           ("fetch('/set?'+q)", 'The page\'s buttons quietly ask the board for /set?on=1 without reloading the page.'),
           ('server.handleClient();', 'Answers any waiting request. It must run often, so loop() must never block.'),
           ('apply(key, val)', 'One set of rules, two ways in. Test it by typing, and the phone page is tested too.')],
  done='Typing level=200, on=0, on=1 and level=999 into the Serial Monitor changes the LED each time and prints the new settings, with level kept at 255; typing colour=red prints "unknown: colour".',
  challenges=[dict(t='Add a "blink" command: blink=1 makes the LED blink every {ms} ms at its level, blink=0 stops it.', v=dict(ms=[200, 800]), done='blink=1 and blink=0 work from the Serial Monitor, and the page could send the same.'),
              dict(t='Add a button to the page that sets level to {lv}, and test the same command by typing it.', v=dict(lv=[20, 120]), done='Typing the command does exactly what the new button will.'),
              dict(t='Add a "/status" address that replies with the current settings as text, like on=1 level=40.', v={}, done='On a real board, opening /status in a browser shows the settings.')],
  bug=(r'''#include <WiFi.h>
#include <WebServer.h>

WebServer server(80);

void setup() {
  WiFi.begin("Wokwi-GUEST", "", 6);
  server.on("/", []() { server.send(200, "text/plain", "hello"); });
  server.begin();
}

void loop() {
  server.handleClient();
}''', '  server.handleClient();\n', '',
       'On the real board, the phone finds the address but the page never loads: it spins until it times out.',
       'server.begin() opens the door, but nothing answers the knock. handleClient() has to run again and again in loop() to read each request and reply.'),
  quiz=[('Why test the commands from the Serial Monitor in Wokwi?', ['Your phone can\'t reach a simulated board, and the page sends the same commands', 'Wokwi has no Wi-Fi', 'The page is slower', 'Serial is more secure'], 0, 'Same commands, same apply(): if typing works, the page will work on the real board.'),
        ('What does the ? in /set?level=90 start?', ['The list of arguments', 'A question for the user', 'A comment', 'A new page'], 0, 'Everything after ? is name=value pairs, separated by &.'),
        ('What happens if loop() contains delay(5000)?', ['Each web request can wait up to 5 seconds for an answer', 'Nothing changes', 'Wi-Fi disconnects', 'The page loads faster'], 0, 'handleClient() only runs between delays, so the page feels frozen.')],
  look='Look up "ESPmDNS" for the ESP32. With it you can open http://prop.local instead of typing an IP address.',
  libs=[]),

L('c5-4', 'Remember me: settings that survive a power cut',
  idea='''<p>Variables live in RAM, which forgets everything when the power goes. The ESP32 also has <strong>flash</strong>, which keeps data with no power, and the <code>Preferences</code> library makes it easy: a named "drawer" holding values by name.</p>
<ul><li><code>prefs.begin("band", false)</code> opens the drawer called band (false means read <em>and</em> write).</li>
<li><code>prefs.getInt("mode", 0)</code> reads mode, or gives 0 if it was never saved.</li>
<li><code>prefs.putInt("mode", mode)</code> saves it.</li></ul>
<p>Flash wears out after roughly 100,000 writes to the same spot, so save when something <strong>changes</strong>, never every loop.</p>''',
  why='A status band that forgets its colour every time the battery is swapped, or a prop that always wakes on full brightness, feels cheap. Remembering settings is what makes gear feel finished.',
  predict=(r'''prefs.begin("band", false);
int boots = prefs.getInt("boots", 0) + 1;
prefs.putInt("boots", boots);
Serial.printf("Boot %d\n", boots);''', 'This is in setup(). The board is switched on for the first time ever, then reset twice. What does the last line say?', ['Boot 3', 'Boot 1', 'Boot 2', 'Boot 0'], 0,
     'First power-up: nothing saved, so 0 + 1 = 1, saved. Each reset reads the saved number and adds one: 2, then 3.'),
  sketch=r'''// Lesson C5-4: a three-colour status band that remembers its colour
// Board: XIAO ESP32-S3. Type reboot in the Serial Monitor to restart the chip.

#include <Preferences.h>

Preferences prefs;
const int BUTTON = D1;
const int LEDS[3] = { D2, D3, D4 };      // green, yellow, red
const char *NAMES[3] = { "green", "yellow", "red" };
int mode = 0;
bool was = false;

void show() {
  for (int i = 0; i < 3; i++) digitalWrite(LEDS[i], i == mode);
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON, INPUT_PULLUP);
  for (int p : LEDS) pinMode(p, OUTPUT);
  prefs.begin("band", false);            // open the "band" drawer for reading and writing
  int boots = prefs.getInt("boots", 0) + 1;
  prefs.putInt("boots", boots);

  //@TODO read the saved mode (key "mode", 0 if never saved) into mode
  mode = prefs.getInt("mode", 0);
  //@END

  Serial.printf("Boot %d, showing %s\n", boots, NAMES[mode]);
  show();
}

void loop() {
  bool down = digitalRead(BUTTON) == LOW;
  if (down && !was) {
    mode = (mode + 1) % 3;
    //@TODO save mode under the key "mode", only here where it changes
    prefs.putInt("mode", mode);
    //@END
    show();
    Serial.printf("Now %s (saved)\n", NAMES[mode]);
    delay(30);                           // simple debounce: nothing else needs to run
  }
  was = down;

  if (Serial.available() && Serial.readStringUntil('\n').indexOf("reboot") >= 0) {
    Serial.println("Rebooting...");
    delay(100);
    ESP.restart();
  }
}''',
  circuit=join(xbutton('btn', 'D1', 'blue', 'MODE'), xled('g', 'D2', 'green'), xled('y', 'D3', 'yellow'), xled('r', 'D4', 'red')),
  explain=[('Preferences prefs;', 'The library that stores named values in the ESP32\'s flash, which keeps them with the power off.'),
           ('prefs.begin("band", false)', 'Open a named drawer. Different sketches can use different drawers without mixing up their settings.'),
           ('prefs.getInt("mode", 0)', 'Read a saved number, or 0 the first time, when nothing has been saved yet.'),
           ('prefs.putInt("mode", mode)', 'Save it. Only when it changes: flash wears out after about 100,000 writes.'),
           ('ESP.restart()', 'Restart the chip, as if you pressed reset. Variables are wiped; flash isn\'t.')],
  done='Pressing MODE steps green, yellow, red; after typing reboot, the band comes back on the same colour and the boot count has gone up by one.',
  challenges=[dict(t='Also save a brightness level: a long press (over {ms} ms) steps it down, and it is remembered after a reboot.', v=dict(ms=[600, 1200]), done='After reboot both the colour and the brightness are as you left them.'),
              dict(t='Add a "factory reset": hold the button while typing reboot (or just type reset) to clear the drawer with prefs.clear().', v={}, done='After a reset it starts on green with boot count 1.'),
              dict(t='Count how many times each colour has been chosen and print the totals at boot.', v={}, done='The totals keep growing across reboots.')],
  bug=(r'''#include <Preferences.h>

Preferences prefs;
int mode = 0;

void setup() {
  Serial.begin(115200);
  prefs.begin("band", false);
  mode = prefs.getInt("mode", 0);
  Serial.printf("Starting on mode %d\n", mode);
  mode = (mode + 1) % 3;
  prefs.putInt("mode", mode);
}

void loop() {}''', '  prefs.begin("band", false);', '  prefs.begin("band", true);',
       'Every reboot says "Starting on mode 0", even though the code saves the next mode each time.',
       'The second argument is "read only". With true, putInt() quietly does nothing, so nothing is ever saved. Use false when you need to write.'),
  quiz=[('Why not call prefs.putInt() every time round loop()?', ['Flash wears out after about 100,000 writes to the same spot', 'It is too slow to work', 'It deletes other settings', 'It only works once'], 0, 'loop() runs thousands of times a second: it would wear the flash out in minutes. Save on change.'),
        ('What does prefs.getInt("speed", 5) return if speed was never saved?', ['5', '0', '-1', 'It crashes'], 0, 'The second number is the default, used when the key isn\'t there.'),
        ('Which survives ESP.restart()?', ['Values saved with Preferences', 'Normal variables', 'Both', 'Neither'], 0, 'Restart wipes RAM, where variables live. Flash keeps its contents.')],
  look='Look up the ESP32 "NVS" (non-volatile storage). Preferences is a friendly front end to it. Find out how much space it has by default.',
  libs=[]),

L('c5-5', 'Whisper net: ESP-NOW badge to badge',
  idea='''<p><strong>ESP-NOW</strong> lets ESP32s send short messages straight to each other, with <strong>no router and no phone</strong>, up to about 250 bytes at a time, at house-and-garden range. It's what your communicator badges, suit limbs and glove-to-head props use.</p>
<p>Radio packets get lost, so good gear sends a <strong>message number</strong> (seq) with each packet and waits for an <strong>ACK</strong> (acknowledgement) carrying the same number. No ACK within a short time? Send again, a few times, then report "out of range".</p>
<p>A message is a <code>struct</code> (lesson C4-6): a few fields packed into bytes. The receiver checks it got the right number of bytes, then copies them back into the same struct.</p>
<p>Wokwi runs one chip per project, so this sketch simulates <strong>two badges in one</strong> (<code>SIMULATE 1</code>): its "radio" hands packets from one to the other and loses 30% on purpose, so you can watch the resends work. For real boards, set <code>SIMULATE 0</code> and flash the same code to each badge.</p>''',
  why='Every multi-gadget build, from team badges to a suit with many limbs, depends on messages that arrive or clearly fail. Acknowledgements are how real radios earn trust.',
  predict=('''struct Packet {
  uint8_t type;
  uint8_t from;
  uint16_t seq;
};
Serial.println(sizeof(Packet));''', 'What prints?', ['4', '3', '2', '8'], 0,
     'Two 1-byte fields and one 2-byte field: 1 + 1 + 2 = 4 bytes. That\'s the whole message on the air.'),
  sketch=r'''// Lesson C5-5: two badges send PINGs and ACKs over ESP-NOW, and resend lost packets
// Board: XIAO ESP32-S3. In Wokwi both badges run in this one sketch (SIMULATE 1).
// For real boards: SIMULATE 0, and flash the same code to each badge.
#define SIMULATE 1

#include <WiFi.h>
#include <esp_now.h>

enum : uint8_t { MSG_PING = 1, MSG_ACK = 2 };
struct Packet { uint8_t type; uint8_t from; uint16_t seq; };

struct Badge {
  const char *name; int button, led;
  bool was; uint16_t waitingFor; unsigned long sentAt, flashUntil; int tries;
};
#if SIMULATE
Badge badges[2] = { { "A", D1, D0 }, { "B", D2, D3 } };
const int NUM = 2;
#else
Badge badges[1] = { { "ME", D1, D0 } };
const int NUM = 1;
#endif
const uint8_t BROADCAST[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };
uint16_t nextSeq = 1;

void receive(int to, const Packet &p);

void radioSend(int from, const Packet &p) {
#if SIMULATE
  if (random(100) < 30) { Serial.printf("   (radio lost %s's packet)\n", badges[from].name); return; }
  receive(1 - from, p);                  // straight to the other badge
#else
  esp_now_send(BROADCAST, (const uint8_t *)&p, sizeof p);
#endif
}

void sendPing(int i) {
  Badge &b = badges[i];
  Packet p = { MSG_PING, (uint8_t)i, b.waitingFor };
  b.sentAt = millis();
  b.tries++;
  Serial.printf("%s sends PING #%u (try %d)\n", b.name, p.seq, b.tries);
  radioSend(i, p);
}

void receive(int to, const Packet &p) {
  Badge &b = badges[to];
  //@TODO a PING: flash this badge's LED for 80 ms, print it, and send back an ACK with the same seq. An ACK whose seq is the one we're waiting for: print how many tries it took, stop waiting (waitingFor = 0) and light the LED for 600 ms.
  if (p.type == MSG_PING) {
    Serial.printf("%s got PING #%u, sends ACK\n", b.name, p.seq);
    b.flashUntil = millis() + 80;
    Packet ack = { MSG_ACK, (uint8_t)to, p.seq };
    radioSend(to, ack);
  } else if (p.type == MSG_ACK && p.seq == b.waitingFor) {
    Serial.printf("%s: PING #%u delivered after %d tries\n", b.name, p.seq, b.tries);
    b.waitingFor = 0;
    b.flashUntil = millis() + 600;
  }
  //@END
}

#if !SIMULATE
void onRecv(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
  if (len != sizeof(Packet)) return;     // not one of ours
  Packet p;
  memcpy(&p, data, sizeof p);
  receive(0, p);
}
#endif

void setup() {
  Serial.begin(115200);
  for (int i = 0; i < NUM; i++) { pinMode(badges[i].button, INPUT_PULLUP); pinMode(badges[i].led, OUTPUT); }
#if !SIMULATE
  WiFi.mode(WIFI_STA);                   // ESP-NOW uses the Wi-Fi radio, but no network
  esp_now_init();
  esp_now_peer_info_t peer = {};
  memcpy(peer.peer_addr, BROADCAST, 6);  // send to everyone in range
  esp_now_add_peer(&peer);
  esp_now_register_recv_cb(onRecv);
#endif
  Serial.println("Press a badge's button to send a PING");
}

void loop() {
  for (int i = 0; i < NUM; i++) {
    Badge &b = badges[i];
    bool down = digitalRead(b.button) == LOW;
    if (down && !b.was && !b.waitingFor) { b.waitingFor = nextSeq++; b.tries = 0; sendPing(i); }
    b.was = down;
    // No ACK within 300 ms? Send again, up to 5 tries, then give up.
    if (b.waitingFor && millis() - b.sentAt >= 300) {
      if (b.tries < 5) sendPing(i);
      else { Serial.printf("%s: no answer. Out of range?\n", b.name); b.waitingFor = 0; }
    }
    digitalWrite(b.led, millis() < b.flashUntil);
  }
}''',
  circuit=join(xbutton('btnA', 'D1', 'green', 'BADGE A'), xled('ledA', 'D0', 'green'), xbutton('btnB', 'D2', 'blue', 'BADGE B'), xled('ledB', 'D3', 'blue')),
  explain=[('struct Packet { ... };', 'The message layout: type, who sent it and its number. Both ends must use exactly the same struct.'),
           ('esp_now_send(BROADCAST, ...)', 'Real boards: send the bytes of the struct to every ESP-NOW device in range. FF:FF:FF:FF:FF:FF means "everyone".'),
           ('if (len != sizeof(Packet)) return;', 'Ignore anything that isn\'t exactly our size: it isn\'t ours, or it arrived damaged.'),
           ('b.waitingFor', 'The number of the message still waiting for an ACK. 0 means "not waiting", so new presses are ignored until it\'s settled.'),
           ('millis() - b.sentAt >= 300', 'The resend timer (lesson C2-3). Lost packets are normal; giving up after 5 tries tells the wearer something is wrong.'),
           ('#if SIMULATE ... #else ... #endif', 'The compiler keeps only one side. One file works both in Wokwi and on real badges.')],
  done='Pressing either badge\'s button sends a PING; the other badge\'s LED flicks and it ACKs; lost packets are resent, and every PING ends either "delivered after N tries" (with a long flash) or "no answer".',
  challenges=[dict(t='Raise the lost-packet chance to {pc}% and change the number of tries so most messages still get through.', v=dict(pc=[50, 70]), done='You can explain why more tries help, and what it costs in waiting time.'),
              dict(t='Add a third message type, MSG_SOS: holding a button for {s} seconds sends it, and the other badge blinks its LED fast until its own button is pressed.', v=dict(s=[2, 4]), done='SOS arrives (with ACK and resends), and the other badge can stop it.'),
              dict(t='Ignore duplicate PINGs: if a resend arrives with a seq you\'ve already seen, ACK it again but don\'t flash or print "got PING" twice.', v={}, done='When an ACK is lost, the receiver doesn\'t count the same message twice.')],
  bug=(r'''#define SIMULATE 1
int tries = 0;
unsigned long sentAt = 0;
bool waiting = false;

void sendPing() {
  sentAt = millis();
  tries++;
  Serial.printf("PING (try %d)\n", tries);
}

void setup() {
  Serial.begin(115200);
  waiting = true;
  sendPing();
}

void loop() {
  if (waiting && millis() - sentAt >= 300) {
    if (tries < 5) sendPing();
    else { Serial.println("No answer"); waiting = false; }
  }
}''', '  sentAt = millis();\n', '',
       'Without any answer, it should try every 300 ms. Instead all 5 tries go out in the same instant and it gives up at once.',
       'The resend timer is never restarted, so after the first 300 ms the test is true on every loop and the retries fire back to back. Each send must note its time.'),
  quiz=[('What does ESP-NOW need to work between two badges?', ['Just the two ESP32s in range', 'A Wi-Fi router', 'A phone app', 'An internet connection'], 0, 'ESP-NOW talks radio to radio. That\'s why it works in a field or a car park.'),
        ('Why send a sequence number with each message?', ['So the ACK can say which message arrived', 'To make the packet bigger', 'Because ESP-NOW requires it', 'To encrypt it'], 0, 'Without a number, an ACK for an old message could be mistaken for the new one.'),
        ('A message gets no ACK after 5 tries. What should the badge do?', ['Tell the wearer it might be out of range', 'Keep trying forever', 'Pretend it was delivered', 'Restart'], 0, 'Clear failure is better than silent failure. Your team needs to know a message didn\'t land.')],
  look='Look up how to find a board\'s MAC address (WiFi.macAddress()) and how to add one badge as a peer instead of broadcasting. That\'s how "call one badge" works.',
  libs=[]),

L('c5-6', 'How much battery is left?',
  idea='''<p>A LiPo cell is <strong>4.2 V</strong> full and about <strong>3.3 V</strong> empty. That's too high for a 3.3 V pin, so you read it through a <strong>voltage divider</strong>: two equal resistors halve it (maths track M7). The sketch reads the pin's millivolts and doubles them.</p>
<p>LiPo voltage doesn't fall in a straight line, so percentage comes from a small <strong>table</strong> of voltage and percent, and you work out the in-between values (linear interpolation).</p>
<p>Use big resistors, like 100 kΩ each: the divider is always connected, so it drains the battery too. 4.2 V across 200 kΩ is 21 µA; across 2 kΩ it would be 2.1 mA, all day.</p>
<p>In Wokwi a knob stands in for the divider's middle point. Half a turn is about 1.65 V on the pin, which means a 3.3 V battery.</p>''',
  why='A status band that dies without warning in the middle of an evening is worse than no band. A low-battery warning, and knowing roughly how long you\'ve got, comes from this.',
  predict=('''// Two 100 kΩ resistors from the battery to GND, the pin in the middle.
// The battery is at 4.0 V.''', 'What voltage does the pin see?', ['2.0 V', '4.0 V', '1.0 V', '3.3 V'], 0,
     'Equal resistors share the voltage equally: half of 4.0 V is 2.0 V, safely under 3.3 V. The code doubles it back.'),
  sketch=r'''// Lesson C5-6: battery voltage, percentage and a low-battery warning
// Board: XIAO ESP32-S3. In Wokwi the knob stands in for the divider (battery / 2).

const int BATT = D2, OK_LED = D0, LOW_LED = D1;

// LiPo voltage (mV) and roughly how full it is at that voltage. Highest first.
const int MV[]  = { 4200, 4000, 3850, 3750, 3650, 3500, 3300 };
const int PCT[] = {  100,   80,   60,   40,   20,    5,    0 };
const int N = 7;

int percentFrom(int mv) {
  if (mv >= MV[0]) return 100;
  if (mv <= MV[N - 1]) return 0;
  //@TODO find the two table rows mv lies between, and work out the percent in between (linear interpolation)
  for (int i = 1; i < N; i++) {
    if (mv >= MV[i]) {
      // mv is between MV[i] (lower) and MV[i-1] (higher)
      return PCT[i] + (long)(mv - MV[i]) * (PCT[i - 1] - PCT[i]) / (MV[i - 1] - MV[i]);
    }
  }
  //@END
  return 0;
}

int readBatteryMv() {
  long total = 0;
  for (int i = 0; i < 16; i++) total += analogReadMilliVolts(BATT);   // average 16 readings: less jitter
  int pinMv = total / 16;
  int battery = pinMv * 2;               // the divider halved it
  return battery;
}

void setup() {
  Serial.begin(115200);
  pinMode(OK_LED, OUTPUT);
  pinMode(LOW_LED, OUTPUT);
  setCpuFrequencyMhz(80);                // a slower clock uses less power, and is plenty here
}

void loop() {
  static unsigned long lastRead = 0, lastBlink = 0;
  static int mv = 0, pct = 0;
  if (millis() - lastRead >= 1000) {
    lastRead = millis();
    mv = readBatteryMv();
    pct = percentFrom(mv);
    Serial.printf("Battery %d mV, about %d%%%s\n", mv, pct, pct <= 10 ? "  LOW!" : "");
  }
  digitalWrite(OK_LED, pct > 10);
  // Low battery: blink the red LED, briefly, so the warning itself doesn't drain it.
  if (pct <= 10 && millis() - lastBlink >= 2000) lastBlink = millis();
  digitalWrite(LOW_LED, pct <= 10 && millis() - lastBlink < 100);
}''',
  circuit=join(xpot('batt', 'D2', 'Knob (stands in for the battery divider)'), xled('ok', 'D0', 'green'), xled('low', 'D1', 'red')),
  explain=[('pinMv * 2', 'Undo the divider: the pin sees half the battery voltage, so double it back.'),
           ('analogReadMilliVolts(BATT)', 'The pin voltage in millivolts, corrected using calibration stored in the chip. Better than doing maths on analogRead().'),
           ('total / 16', 'Averaging 16 readings smooths out noise, so the percentage doesn\'t jump around.'),
           ('PCT[i] + (mv - MV[i]) * ... / ...', 'Linear interpolation: how far mv is between the two rows, applied to the two percentages. The (long) stops the multiplication overflowing.'),
           ('setCpuFrequencyMhz(80)', 'Run the chip at 80 MHz instead of 240. It draws less current, and blinking LEDs doesn\'t need the speed.'),
           ('%%', 'In printf, % starts a pattern, so %% prints a real percent sign.')],
  done='Turning the knob changes the battery reading between about 0 and 6600 mV; the percentage follows the table (3850 mV gives about 60%); below 10% the green LED goes out and the red one blips every 2 seconds.',
  challenges=[dict(t='Your band draws {ma} mA from a {cap} mAh battery. Print roughly how many hours are left at the current percentage.', v=dict(ma=[8, 25], cap=[150, 500]), done='At 100% it prints capacity ÷ current; at 50% about half that.'),
              dict(t='Only print when the percentage changes by {d} or more, so the Serial Monitor stays quiet.', v=dict(d=[2, 5]), done='Small knob wobbles print nothing; real changes print once.'),
              dict(t='Add hysteresis: the warning turns on at 10% but only turns off again above 15%.', v={}, done='Hovering around 10% doesn\'t make the warning flicker on and off.')],
  bug=(r'''const int BATT = D2;

int readBatteryMv() {
  int pinMv = analogReadMilliVolts(BATT);
  int battery = pinMv * 2;
  return battery;
}

void setup() { Serial.begin(115200); }

void loop() {
  int mv = readBatteryMv();
  Serial.printf("Battery %d mV%s\n", mv, mv < 3500 ? "  LOW!" : "");
  delay(1000);
}''', '  int battery = pinMv * 2;', '  int battery = pinMv;',
       'A freshly charged battery reads about 2100 mV and the band says LOW all the time.',
       'The divider halves the battery voltage before the pin sees it. Forgetting to double it back makes every battery look half empty, or worse.'),
  quiz=[('Why can\'t a LiPo connect straight to an ESP32 pin?', ['Up to 4.2 V is more than the pin\'s 3.3 V limit', 'It would drain too fast', 'LiPos are AC', 'The pin only reads current'], 0, 'A full cell is 4.2 V, which can damage a 3.3 V pin. The divider brings it down to 2.1 V.'),
        ('Your band draws 12 mA from a 150 mAh battery. Roughly how long does it last?', ['About 12 hours', 'About 1.25 hours', 'About 150 hours', 'About 1800 hours'], 0, '150 mAh ÷ 12 mA = 12.5 hours (a bit less in practice).'),
        ('Why 100 kΩ resistors for the divider instead of 1 kΩ?', ['They waste 100 times less current from the battery', 'They are more accurate', 'The pin needs 100 kΩ', '1 kΩ would be too quiet'], 0, 'The divider is always connected. Higher resistance means less current drained, all day long.')],
  look='Look up a LiPo discharge curve. Notice the flat middle and the steep drop at the end: that\'s why a table beats a straight-line guess.',
  libs=[]),
    ],
    boss=Boss('tap-badge', 'Boss build: Team channel',
  brief='''<p>Write the brain of a team communicator badge. In Wokwi, two badges run in one sketch (as in lesson C5-5): <strong>badge A</strong> has three status buttons and a 12-LED ring; <strong>badge B</strong> has a ring and one SEEN button.</p>
<ul><li>A's buttons set A's status: <strong>green</strong> (free to chat), <strong>yellow</strong> (ask first), <strong>red</strong> (busy). A's ring shows its own status softly.</li>
<li>Each change is sent to B as a message with a sequence number. B's ring shows A's status, and B sends an ACK.</li>
<li>No ACK within 300 ms: resend, up to 5 tries. When the ACK arrives, A's ring sparkles white for a moment; with no ACK at all, A's ring blinks its colour to say "not delivered".</li>
<li><strong>SOS:</strong> holding red for 2 seconds sends an SOS. B's ring flashes red until B's SEEN button is pressed, which sends SEEN back, and A's ring pulses white twice.</li>
<li>A's status survives a reboot (lesson C5-4). Nothing may block: no delay() in loop().</li></ul>''',
  hints=['Reuse C5-5\'s Packet with a fourth field for the status colour, and message types STATUS, ACK, SOS and SEEN.', 'Keep, for each badge, what its ring should be showing and until when (like flashUntil), and draw the ring from that every loop.', 'SOS is a long-press (lesson C2-5) on the red button: start a timer on press, fire once when it passes 2000 ms while still held.', 'Save the status with Preferences only when a button changes it.'],
  circuit=join(xring('ringA', 'D0', 12, 'Badge A ring (12 NeoPixels)'), xbutton('gA', 'D1', 'green', 'A GREEN'), xbutton('yA', 'D2', 'yellow', 'A YELLOW'), xbutton('rA', 'D3', 'red', 'A RED'),
               xring('ringB', 'D6', 12, 'Badge B ring (12 NeoPixels)'), xbutton('seenB', 'D7', 'blue', 'B SEEN')),
  libs=['Adafruit NeoPixel'],
  starter=r'''// Boss C5: team channel. Badge A: ring D0, buttons D1 green, D2 yellow, D3 red. Badge B: ring D6, SEEN button D7.
// Board: XIAO ESP32-S3. Both badges run in this one sketch (SIMULATE 1), as in lesson C5-5.
#define SIMULATE 1

#include <WiFi.h>
#include <esp_now.h>
#include <Preferences.h>
#include <Adafruit_NeoPixel.h>

Adafruit_NeoPixel ringA(12, D0, NEO_GRB + NEO_KHZ800), ringB(12, D6, NEO_GRB + NEO_KHZ800);
Preferences prefs;
const int BTN_A[3] = { D1, D2, D3 };   // green, yellow, red
const int SEEN_B = D7;

enum : uint8_t { MSG_STATUS = 1, MSG_ACK, MSG_SOS, MSG_SEEN };
struct Packet { uint8_t type; uint8_t from; uint16_t seq; uint8_t status; };

void setup() {
  Serial.begin(115200);
  for (int p : BTN_A) pinMode(p, INPUT_PULLUP);
  pinMode(SEEN_B, INPUT_PULLUP);
  ringA.begin(); ringB.begin();
  prefs.begin("badge", false);
  // TODO: load A's saved status, show it, and send it to B
}

void loop() {
  // TODO: buttons, long-press SOS, sending with ACK and resends, and both rings, all without delay()
}''',
  solution=r'''// Boss C5 reference solution: team channel, two badges in one sketch.
#define SIMULATE 1

#include <WiFi.h>
#include <esp_now.h>
#include <Preferences.h>
#include <Adafruit_NeoPixel.h>

Adafruit_NeoPixel ringA(12, D0, NEO_GRB + NEO_KHZ800), ringB(12, D6, NEO_GRB + NEO_KHZ800);
Preferences prefs;
const int BTN_A[3] = { D1, D2, D3 };
const int SEEN_B = D7;
const uint32_t COLOURS[3] = { 0x00FF00, 0xFFB000, 0xFF0000 };

enum : uint8_t { MSG_STATUS = 1, MSG_ACK, MSG_SOS, MSG_SEEN };
struct Packet { uint8_t type; uint8_t from; uint16_t seq; uint8_t status; };

int statusA = 0, shownOnB = -1;
bool wasA[3], wasSeen, sosSent, bSos;
unsigned long pressAt[3], sentAt, sparkleUntil, pulseUntil, failUntil;
uint16_t waitingFor = 0, nextSeq = 1;
int tries = 0;
Packet pending;

void receiveA(const Packet &p);
void receiveB(const Packet &p);

void radio(int to, const Packet &p) {
  if (random(100) < 25) { Serial.println("   (packet lost)"); return; }
  if (to == 0) receiveA(p); else receiveB(p);
}

void sendFromA(uint8_t type) {
  pending = { type, 0, nextSeq++, (uint8_t)statusA };
  waitingFor = pending.seq; tries = 0;
  sentAt = millis(); tries++;
  Serial.printf("A sends %s #%u\n", type == MSG_SOS ? "SOS" : "STATUS", pending.seq);
  radio(1, pending);
}

void receiveB(const Packet &p) {
  if (p.type == MSG_STATUS) shownOnB = p.status;
  if (p.type == MSG_SOS) bSos = true;
  Packet ack = { MSG_ACK, 1, p.seq, 0 };
  radio(0, ack);
}

void receiveA(const Packet &p) {
  if (p.type == MSG_ACK && p.seq == waitingFor) { waitingFor = 0; sparkleUntil = millis() + 250; Serial.printf("A: delivered after %d tries\n", tries); }
  if (p.type == MSG_SEEN) { pulseUntil = millis() + 800; Serial.println("A: B has seen the SOS"); }
}

void fill(Adafruit_NeoPixel &r, uint32_t c, int bright) {
  uint8_t R = (c >> 16) * bright / 255, G = ((c >> 8) & 0xFF) * bright / 255, B = (c & 0xFF) * bright / 255;
  for (int i = 0; i < 12; i++) r.setPixelColor(i, R, G, B);
  r.show();
}

void setup() {
  Serial.begin(115200);
  for (int p : BTN_A) pinMode(p, INPUT_PULLUP);
  pinMode(SEEN_B, INPUT_PULLUP);
  ringA.begin(); ringB.begin();
  prefs.begin("badge", false);
  statusA = prefs.getInt("status", 0);
  sendFromA(MSG_STATUS);
}

void loop() {
  unsigned long now = millis();
  for (int i = 0; i < 3; i++) {
    bool down = digitalRead(BTN_A[i]) == LOW;
    if (down && !wasA[i]) { pressAt[i] = now; sosSent = false; if (statusA != i) { statusA = i; prefs.putInt("status", i); sendFromA(MSG_STATUS); } }
    if (i == 2 && down && !sosSent && now - pressAt[i] >= 2000) { sosSent = true; sendFromA(MSG_SOS); }
    wasA[i] = down;
  }
  bool seen = digitalRead(SEEN_B) == LOW;
  if (seen && !wasSeen && bSos) { bSos = false; Packet s = { MSG_SEEN, 1, 0, 0 }; radio(0, s); }
  wasSeen = seen;

  if (waitingFor && now - sentAt >= 300) {
    if (tries < 5) { sentAt = now; tries++; Serial.printf("A resends #%u (try %d)\n", pending.seq, tries); radio(1, pending); }
    else { waitingFor = 0; failUntil = now + 3000; Serial.println("A: not delivered"); }
  }

  if (now < sparkleUntil || (now < pulseUntil && (pulseUntil - now) % 400 < 200)) fill(ringA, 0xFFFFFF, 120);
  else if (now < failUntil && now % 400 < 200) fill(ringA, 0, 0);
  else fill(ringA, COLOURS[statusA], 40);

  if (bSos) fill(ringB, 0xFF0000, now % 300 < 150 ? 255 : 0);
  else if (shownOnB >= 0) fill(ringB, COLOURS[shownOnB], 60);
  else fill(ringB, 0, 0);
}''',
  done='A\'s buttons change both rings, every change shows "delivered" or blinks "not delivered", a 2-second red hold makes B flash until SEEN is pressed, and after a reboot A comes back on the same status.',
  real='On real badges the radio is ESP-NOW (lesson C5-5 with SIMULATE 0), the ring sits behind the chest emblem, and the build page adds push-to-talk voice, the speaker amplifier and the battery.'),
)
