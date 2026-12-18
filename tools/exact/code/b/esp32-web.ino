// Wi-Fi controlled LED strip: a web page on your phone picks the effect, colour and brightness.
// You can also type commands into the Serial Monitor (that's how you test it in Wokwi).
// Board: XIAO ESP32-S3 (Wokwi and real; an ESP32-C6 works too, just change LED_PIN).
// Library: Adafruit NeoPixel. WiFi and WebServer come with the ESP32 boards.
#include <WiFi.h>
#include <WebServer.h>
#include <Adafruit_NeoPixel.h>

const char *WIFI_NAME = "Wokwi-GUEST";   // your 2.4 GHz Wi-Fi name for the real thing
const char *WIFI_PASS = "";              // and its password
const int LED_PIN = D1;
const int NUM_LEDS = 60;
const int MAX_BRIGHT = 80;               // out of 255: keeps current (and heat) sensible

Adafruit_NeoPixel strip(NUM_LEDS, LED_PIN, NEO_GRB + NEO_KHZ800);
WebServer server(80);

enum Effect { SOLID, RAINBOW, CHASE, BREATHE, OFF };
const char *NAMES[] = { "solid", "rainbow", "chase", "breathe", "off" };
Effect effect = RAINBOW;
uint8_t R = 255, G = 80, B = 0;          // the chosen colour (amber)
int bright = 40;

const char PAGE[] = R"HTML(<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width">
<title>LED strip</title><style>body{font-family:sans-serif;background:#111;color:#eee;text-align:center}
button{font-size:1.2em;margin:.3em;padding:.6em 1em;border-radius:.5em}</style></head><body>
<h1>LED strip</h1>
<p><button onclick="go('fx=solid')">Solid</button><button onclick="go('fx=rainbow')">Rainbow</button>
<button onclick="go('fx=chase')">Chase</button><button onclick="go('fx=breathe')">Breathe</button>
<button onclick="go('fx=off')">Off</button></p>
<p><input type="color" value="#ff5000" oninput="go('c='+this.value.slice(1))"></p>
<p>Brightness <input type="range" min="1" max="80" value="40" oninput="go('b='+this.value)"></p>
<script>function go(q){fetch('/set?'+q)}</script></body></html>)HTML";

void apply(String key, String val) {
  if (key == "fx") for (int i = 0; i < 5; i++) if (val == NAMES[i]) effect = (Effect)i;
  if (key == "c" && val.length() == 6) {
    long v = strtol(val.c_str(), nullptr, 16);   // "ff5000" -> one number, then split into bytes
    R = v >> 16; G = (v >> 8) & 0xFF; B = v & 0xFF;
    if (effect == OFF || effect == RAINBOW) effect = SOLID;
  }
  if (key == "b") bright = constrain(val.toInt(), 1, MAX_BRIGHT);
  Serial.printf("effect %s, colour %02X%02X%02X, brightness %d\n", NAMES[effect], R, G, B, bright);
}

void handleSet() {
  for (int i = 0; i < server.args(); i++) apply(server.argName(i), server.arg(i));
  server.send(200, "text/plain", "ok");
}

void draw() {
  unsigned long t = millis();
  strip.setBrightness(bright);
  for (int i = 0; i < NUM_LEDS; i++) {
    uint32_t c = 0;
    switch (effect) {
      case SOLID:   c = strip.Color(R, G, B); break;
      case RAINBOW: c = strip.gamma32(strip.ColorHSV((i * 65536L / NUM_LEDS + t * 20) & 0xFFFF)); break;
      case CHASE:   c = ((i + t / 60) % 10 < 3) ? strip.Color(R, G, B) : 0; break;
      case BREATHE: { float k = 0.5 + 0.5 * sin(t / 600.0); c = strip.Color(R * k, G * k, B * k); break; }
      case OFF:     c = 0; break;
    }
    strip.setPixelColor(i, c);
  }
  strip.show();
}

void setup() {
  Serial.begin(115200);
  strip.begin();
  strip.show();                                   // start with every LED off
  WiFi.begin(WIFI_NAME, WIFI_PASS);
  Serial.print("Connecting to Wi-Fi");
  for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) { delay(250); Serial.print("."); }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.print("\nOpen http://"); Serial.print(WiFi.localIP()); Serial.println(" on your phone");
  } else {
    Serial.println("\nNo Wi-Fi: Serial Monitor control only");
  }
  server.on("/", []() { server.send(200, "text/html", PAGE); });
  server.on("/set", handleSet);
  server.begin();
  Serial.println("Type: fx=rainbow, fx=chase, c=00ff80, b=60 ...");
}

void loop() {
  server.handleClient();                          // answer any phone that's asking
  if (Serial.available()) {                       // or take a command like "fx=chase"
    String line = Serial.readStringUntil('\n');
    line.trim();
    int eq = line.indexOf('=');
    if (eq > 0) apply(line.substring(0, eq), line.substring(eq + 1));
  }
  draw();
  delay(15);
}
