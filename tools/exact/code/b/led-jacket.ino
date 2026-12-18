// Sound-reactive LED jacket: four zones of LEDs (left arm, right arm, back, collar) that pulse to music,
// with modes and brightness you pick from a web page on your phone.
// Board: XIAO ESP32-S3 Sense (built-in microphone). Library: Adafruit NeoPixel.
// Online (Wokwi): a knob stands in for the music, and you can type commands in the Serial Monitor.
#define ONLINE_PROTOTYPE 1
#include <Adafruit_NeoPixel.h>
#include <WiFi.h>
#include <WebServer.h>
#if !ONLINE_PROTOTYPE
  #include <ESP_I2S.h>
  I2SClass mic;
#endif

// The jacket wants its own Wi-Fi so it works anywhere: your phone joins "LED-JACKET".
const char *AP_NAME = "LED-JACKET", *AP_PASS = "glow12345";   // at least 8 characters
const int LED_PIN = D1, KNOB = D0;

// One long chain of LEDs, split into zones by position along the chain.
struct Zone { const char *name; int first, count; };
const Zone ZONES[] = { { "left arm", 0, 30 }, { "back", 30, 40 }, { "right arm", 70, 30 }, { "collar", 100, 12 } };
const int NUM_ZONES = 4, NUM_LEDS = 112;
const int MAX_BRIGHT = 90;            // keeps the worst case under ~3 A for a 5 V 3 A power bank

Adafruit_NeoPixel strip(NUM_LEDS, LED_PIN, NEO_GRB + NEO_KHZ800);
WebServer web(80);
const char *MODES[] = { "pulse", "vu", "chase", "calm" };
int mode = 0, bright = 50;
float level = 0, peak = 0.05;
uint16_t hue = 0;

const char PAGE[] = R"HTML(<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width">
<style>body{font-family:sans-serif;background:#000;color:#eee;text-align:center}button{font-size:1.3em;margin:.3em;padding:.6em 1.2em}</style></head><body>
<h1>LED jacket</h1><p><button onclick="f('m=0')">Pulse</button><button onclick="f('m=1')">VU</button>
<button onclick="f('m=2')">Chase</button><button onclick="f('m=3')">Calm</button></p>
<p>Brightness <input type="range" min="5" max="90" value="50" oninput="f('b='+this.value)"></p>
<script>function f(q){fetch('/set?'+q)}</script></body></html>)HTML";

float loudness() {
#if ONLINE_PROTOTYPE
  return analogRead(KNOB) / 4095.0;
#else
  int16_t buf[256];
  size_t n = mic.readBytes((char *)buf, sizeof(buf)) / 2;
  if (!n) return 0;
  long mean = 0; for (size_t i = 0; i < n; i++) mean += buf[i]; mean /= (long)n;
  double s = 0; for (size_t i = 0; i < n; i++) { double d = buf[i] - mean; s += d * d; }
  return sqrt(s / n) / 4000.0;
#endif
}

void set(String k, String v) {
  if (k == "m") mode = constrain(v.toInt(), 0, 3);
  if (k == "b") bright = constrain(v.toInt(), 5, MAX_BRIGHT);
  Serial.printf("mode %s, brightness %d\n", MODES[mode], bright);
}

void drawZone(const Zone &z, int zi, unsigned long t) {
  for (int i = 0; i < z.count; i++) {
    int p = z.first + i;
    uint32_t c = 0;
    if (mode == 0) c = strip.ColorHSV(hue + zi * 16384, 255, 30 + level * 225);                 // every zone pulses, each its own colour
    if (mode == 1) c = (i < level * z.count) ? strip.ColorHSV(21000 - i * 21000L / z.count) : 0; // a VU meter up each arm
    if (mode == 2) c = ((i + t / 40) % 12 < 2 + level * 6) ? strip.ColorHSV(hue + i * 800) : 0;   // chase, longer when louder
    if (mode == 3) c = strip.ColorHSV(30000 + 6000 * sin(t / 3000.0 + zi), 200, 60);           // calm: slow teal drift, ignores music
    strip.setPixelColor(p, c);
  }
}

void setup() {
  Serial.begin(115200);
  strip.begin(); strip.show();
  WiFi.softAP(AP_NAME, AP_PASS);          // the jacket makes its own little network
  Serial.printf("Join Wi-Fi %s and open http://%s\n", AP_NAME, WiFi.softAPIP().toString().c_str());
  web.on("/", []() { web.send(200, "text/html", PAGE); });
  web.on("/set", []() { for (int i = 0; i < web.args(); i++) set(web.argName(i), web.arg(i)); web.send(200, "text/plain", "ok"); });
  web.begin();
#if !ONLINE_PROTOTYPE
  mic.setPinsPdmRx(42, 41);
  mic.begin(I2S_MODE_PDM_RX, 16000, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO);
#endif
}

void loop() {
  web.handleClient();
  if (Serial.available()) { String l = Serial.readStringUntil('\n'); int e = l.indexOf('='); if (e > 0) set(l.substring(0, e), l.substring(e + 1)); }
  float now = loudness();
  peak = max(peak * 0.995f, now);
  float x = constrain(now / peak, 0, 1);
  level = x > level ? x : level * 0.88 + x * 0.12;
  hue += 30 + level * 300;
  strip.setBrightness(bright);
  for (int z = 0; z < NUM_ZONES; z++) drawZone(ZONES[z], z, millis());
  strip.show();
#if ONLINE_PROTOTYPE
  delay(16);
#endif
}
