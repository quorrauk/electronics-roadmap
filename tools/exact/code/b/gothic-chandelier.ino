// Gothic flame chandelier: every candle has its own flickering flame. Change the colour and brightness from
// your phone, and press GUST to make the flames dip one after another as if a door opened.
// Board: XIAO ESP32-S3 or C6. Library: Adafruit NeoPixel. Online, GUST and COLOUR buttons replace the web page.
#define ONLINE_PROTOTYPE 1

#include <Adafruit_NeoPixel.h>
#include <WiFi.h>
#include <WebServer.h>

const char *WIFI_NAME = "your-wifi";
const char *WIFI_PASS = "your-password";
const int LED_PIN = D1, GUST_BTN = D0, COLOUR_BTN = D2, CANDLES = 12;
Adafruit_NeoPixel candles(CANDLES, LED_PIN, NEO_GRB + NEO_KHZ800);
WebServer server(80);

// Flame colours: [r, g, b] at full brightness
const uint8_t PALETTES[][3] = { { 255, 100, 12 }, { 200, 0, 10 }, { 40, 120, 255 }, { 60, 255, 60 } };
const char *NAMES[] = { "candlelight", "blood red", "ghost blue", "witch green" };
int palette = 0;
float brightness = 0.7;
float flame[CANDLES];
unsigned long gustAt = 0;

void gust() { gustAt = millis(); Serial.println("Whoosh!"); }

const char PAGE[] PROGMEM = R"html(<!doctype html><meta name=viewport content="width=device-width">
<body style="background:#111;color:#eee;font:18px sans-serif">
<h2>Chandelier</h2>
<p><button onclick="fetch('/c?p=0')">Candle</button> <button onclick="fetch('/c?p=1')">Blood</button>
<button onclick="fetch('/c?p=2')">Ghost</button> <button onclick="fetch('/c?p=3')">Witch</button></p>
<p>Brightness <input type=range min=5 max=100 value=70 oninput="fetch('/c?b='+this.value)"></p>
<p><button onclick="fetch('/gust')">Gust of wind</button></p>)html";

void setup() {
  Serial.begin(115200);
  pinMode(GUST_BTN, INPUT_PULLUP); pinMode(COLOUR_BTN, INPUT_PULLUP);
  candles.begin();
  for (int i = 0; i < CANDLES; i++) flame[i] = 0.8;
#if !ONLINE_PROTOTYPE
  WiFi.begin(WIFI_NAME, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  Serial.print("Chandelier at http://"); Serial.println(WiFi.localIP());
  server.on("/", []() { server.send_P(200, "text/html", PAGE); });
  server.on("/c", []() {
    if (server.hasArg("p")) palette = constrain(server.arg("p").toInt(), 0, 3);
    if (server.hasArg("b")) brightness = constrain(server.arg("b").toInt(), 5, 100) / 100.0;
    server.send(200, "text/plain", "ok");
  });
  server.on("/gust", []() { gust(); server.send(200, "text/plain", "ok"); });
  server.begin();
#endif
}

bool gWas = false, cWas = false;
void loop() {
  bool g = digitalRead(GUST_BTN) == LOW, c = digitalRead(COLOUR_BTN) == LOW;
  if (g && !gWas) gust();
  if (c && !cWas) { palette = (palette + 1) % 4; Serial.printf("Colour: %s\n", NAMES[palette]); }
  gWas = g; cWas = c;
  server.handleClient();

  for (int i = 0; i < CANDLES; i++) {
    flame[i] += random(-70, 71) / 1000.0;               // each flame wanders on its own
    flame[i] += (0.8 - flame[i]) * 0.1;
    float l = constrain(flame[i], 0.3, 1.0);
    // The gust travels round the chandelier: candle i dips i x 80 ms after the gust starts
    long dt = (long)(millis() - gustAt) - i * 80;
    if (gustAt && dt > 0 && dt < 700) l *= 0.15 + 0.85 * (dt / 700.0);
    l *= brightness;
    const uint8_t *p = PALETTES[palette];
    candles.setPixelColor(i, p[0] * l, p[1] * l * l, p[2] * l);   // squaring green makes dim flames redder, like real ones
  }
  candles.show();
  delay(35);
}
