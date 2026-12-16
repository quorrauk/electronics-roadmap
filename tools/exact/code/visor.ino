// Smart sensor visor: thermal view, people radar, and an AI that tells you what it sees
// Board: Seeed XIAO ESP32-S3 Sense (Arduino board: "XIAO_ESP32S3", PSRAM: "OPI PSRAM"), ESP32 core 3.x
// Libraries: Adafruit SSD1306, Adafruit GFX Library, ArduinoJson (v7), and for the real visor Adafruit MLX90640

// 1 = online prototype in Wokwi (pretend sensors). 0 = the real visor.
#define ONLINE_PROTOTYPE 1

#include <Wire.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#if !ONLINE_PROTOTYPE
#include <Adafruit_MLX90640.h>
#include "esp_camera.h"
#include <base64.h>
#endif

// ---------- Your settings ----------
const char *WIFI_NAME = "Wokwi-GUEST";      // on the real visor: your phone's hotspot name
const char *WIFI_PASS = "";                 // ...and its password
const char *API_KEY   = "";                 // your Claude API key. Empty = a pretend answer
const char *MODEL     = "claude-opus-5-5";
const bool MIRROR_FOR_REFLECTION = false;   // true when the HUD is seen in a beam-splitter

// ---------- Pins ----------
const int MODE_PIN = D0;    // next view: THERMAL -> RADAR -> AI
const int ASK_PIN  = D1;    // short press: "what am I looking at?"  long press: "read the text"
const int RADAR_RX = D7;    // from the radar's TX
const int RADAR_TX = D6;    // to the radar's RX

// ---------- Data ----------
Adafruit_SSD1306 hud(128, 64, &Wire, -1);
#if !ONLINE_PROTOTYPE
Adafruit_MLX90640 mlx;
#endif
float thermal[32 * 24];                          // 768 temperatures, row by row
struct Person { bool seen; int x, y; };          // millimetres: x = left(-)/right(+), y = ahead
Person people[3];
enum Mode { THERMAL, RADAR, AI };
Mode mode = THERMAL;
String aiText = "Press ASK and I'll tell you what I see.";
unsigned long askPressStart = 0, lastThermal = 0;
bool askWasDown = false, modeWasDown = false;

// ---------- Sensors ----------
void readThermal() {
#if ONLINE_PROTOTYPE
  float t = millis() / 1000.0;
  float hx = 16 + 10 * sin(t * 0.7), hy = 12 + 6 * cos(t * 0.5);   // a warm "person" drifting about
  for (int y = 0; y < 24; y++)
    for (int x = 0; x < 32; x++) {
      float d2 = (x - hx) * (x - hx) + (y - hy) * (y - hy);
      thermal[y * 32 + x] = 21 + 14 * exp(-d2 / 18.0);                // 21 C room, 35 C body
    }
#else
  if (mlx.getFrame(thermal) != 0) Serial.println("Thermal read failed");
#endif
}

int decodeRadar(uint16_t raw) {                  // top bit set = positive, clear = negative
  int v = raw & 0x7FFF;
  return (raw & 0x8000) ? v : -v;
}

void readRadar() {
#if ONLINE_PROTOTYPE
  float t = millis() / 1000.0;
  people[0] = { true, (int)(1200 * sin(t * 0.4)), 2500 };
  people[1] = { true, -800, (int)(3000 + 1500 * sin(t * 0.3)) };
  people[2] = { false, 0, 0 };
#else
  static uint8_t buf[30];
  static int n = 0;
  const uint8_t HEAD[4] = { 0xAA, 0xFF, 0x03, 0x00 };
  while (Serial1.available()) {
    uint8_t b = Serial1.read();
    if (n < 4 && b != HEAD[n]) { n = (b == HEAD[0]) ? 1 : 0; continue; }   // wait for the header
    buf[n++] = b;
    if (n < 30) continue;
    n = 0;
    if (buf[28] != 0x55 || buf[29] != 0xCC) continue;                       // bad ending: ignore
    for (int i = 0; i < 3; i++) {
      uint8_t *p = buf + 4 + i * 8;
      uint16_t rx = p[0] | (p[1] << 8), ry = p[2] | (p[3] << 8);
      people[i].seen = rx != 0 || ry != 0;
      people[i].x = decodeRadar(rx);
      people[i].y = decodeRadar(ry);
    }
  }
#endif
}

// ---------- HUD drawing ----------
void header(const char *title) {
  hud.setTextSize(1);
  hud.setTextColor(SSD1306_WHITE);
  hud.setCursor(0, 0);
  hud.print(title);
  hud.setCursor(110, 0);
  hud.print(WiFi.status() == WL_CONNECTED ? "AI" : "--");
}

void drawThermal() {
  float lo = thermal[0], hi = thermal[0];
  int hot = 0;
  for (int i = 1; i < 768; i++) {
    if (thermal[i] < lo) lo = thermal[i];
    if (thermal[i] > hi) { hi = thermal[i]; hot = i; }
  }
  float range = max(hi - lo, 1.0f);
  for (int y = 0; y < 24; y++)
    for (int x = 0; x < 32; x++) {
      int level = (thermal[y * 32 + x] - lo) / range * 4.99;   // 0 (coldest) to 4 (hottest)
      int px = x * 2, py = 16 + y * 2;                          // each reading = a 2x2 block
      if (level >= 1) hud.drawPixel(px, py, SSD1306_WHITE);
      if (level >= 2) hud.drawPixel(px + 1, py + 1, SSD1306_WHITE);
      if (level >= 3) hud.drawPixel(px + 1, py, SSD1306_WHITE);
      if (level >= 4) hud.drawPixel(px, py + 1, SSD1306_WHITE);
    }
  header("THERMAL");
  hud.setCursor(70, 18); hud.printf("max %.1fC", hi);
  hud.setCursor(70, 30); hud.printf("min %.1fC", lo);
  int hx = hot % 32;
  hud.setCursor(70, 46); hud.print(hx < 11 ? "hot: LEFT" : hx > 20 ? "hot: RIGHT" : "hot: AHEAD");
}

void drawRadar() {
  const int cx = 64, cy = 63;
  const float scale = 56.0 / 6000;               // 6 m fills the screen
  for (int r = 2; r <= 6; r += 2) hud.drawCircle(cx, cy, r * 1000 * scale, SSD1306_WHITE);
  float a = (millis() % 3000) / 3000.0 * PI;     // sweeping line, just for looks
  hud.drawLine(cx, cy, cx - cos(a) * 56, cy - sin(a) * 56, SSD1306_WHITE);
  int count = 0;
  for (auto &p : people) {
    if (!p.seen) continue;
    count++;
    hud.fillCircle(cx + p.x * scale, cy - p.y * scale, 3, SSD1306_WHITE);
  }
  hud.fillRect(0, 0, 128, 9, SSD1306_BLACK);
  header("RADAR");
  hud.setCursor(50, 0); hud.printf("%d near", count);
}

void drawAI() {
  header("AI");
  // Word-wrap aiText into 21-character lines, scrolling if it's long
  const int W = 21;
  String lines[12];
  int n = 0;
  String word, line;
  String text = aiText + " ";
  for (unsigned i = 0; i < text.length() && n < 12; i++) {
    char c = text[i];
    if (c != ' ' && c != '\n') { word += c; continue; }
    if (line.length() + word.length() + 1 > W && line.length()) { lines[n++] = line; line = ""; }
    line += (line.length() ? " " : "") + word;
    word = "";
    if (c == '\n' && n < 12) { lines[n++] = line; line = ""; }
  }
  if (line.length() && n < 12) lines[n++] = line;
  int first = n > 6 ? (millis() / 2500) % (n - 5) : 0;
  for (int i = 0; i < 6 && first + i < n; i++) {
    hud.setCursor(0, 12 + i * 9);
    hud.print(lines[first + i]);
  }
}

void drawHud() {
  hud.clearDisplay();
  if (mode == THERMAL) drawThermal();
  else if (mode == RADAR) drawRadar();
  else drawAI();
  hud.display();
}

// ---------- AI ----------
String sensorSummary() {
  int hot = 0;
  for (int i = 1; i < 768; i++) if (thermal[i] > thermal[hot]) hot = i;
  int hx = hot % 32;
  String s = "Visor sensors. Thermal camera: hottest " + String(thermal[hot], 1) + " C, to the " +
             (hx < 11 ? "left" : hx > 20 ? "right" : "front") + ". Radar: ";
  int count = 0;
  for (auto &p : people) {
    if (!p.seen) continue;
    count++;
    s += "a person " + String(p.y / 1000.0, 1) + " m ahead and " + String(abs(p.x) / 1000.0, 1) +
         " m to the " + (p.x < 0 ? "left" : "right") + "; ";
  }
  if (count == 0) s += "nobody detected.";
  return s;
}

void askAI(bool readText) {
  mode = AI;
  aiText = "Thinking...";
  drawHud();
  String question = readText ? "Read out any text you can see, briefly."
                             : "What am I looking at? Mention anything useful or unusual.";
  if (strlen(API_KEY) == 0) {
    aiText = "(Pretend answer) Two people ahead, nearest 2.5 m. A warm object on your left, maybe a mug of tea.";
    return;
  }
  if (WiFi.status() != WL_CONNECTED) { aiText = "No Wi-Fi. Check the hotspot."; return; }

  JsonDocument req;
  req["model"] = MODEL;
  req["max_tokens"] = 2000;
  req["output_config"]["effort"] = "low";        // quick answers suit a HUD
  req["fallbacks"] = "default";                  // if declined, retry on a suitable fallback model
  req["system"] = "You are the heads-up display inside a wearable visor. Reply in plain text under 150 characters, "
                  "no markdown. The wearer cannot reply, so never ask questions.";
  JsonObject msg = req["messages"].add<JsonObject>();
  msg["role"] = "user";
  JsonArray content = msg["content"].to<JsonArray>();
#if !ONLINE_PROTOTYPE
  camera_fb_t *fb = esp_camera_fb_get();         // throw away the first, possibly old, frame
  if (fb) esp_camera_fb_return(fb);
  fb = esp_camera_fb_get();
  if (fb) {
    JsonObject img = content.add<JsonObject>();
    img["type"] = "image";
    img["source"]["type"] = "base64";
    img["source"]["media_type"] = "image/jpeg";
    img["source"]["data"] = base64::encode(fb->buf, fb->len);
    esp_camera_fb_return(fb);
  }
#endif
  JsonObject txt = content.add<JsonObject>();
  txt["type"] = "text";
  txt["text"] = sensorSummary() + "\n" + question;
  String body;
  serializeJson(req, body);

  WiFiClientSecure tls;
  tls.setInsecure();                             // see "Security" in the why section
  HTTPClient http;
  http.setTimeout(30000);
  http.begin(tls, "https://api.anthropic.com/v1/messages");
  http.addHeader("content-type", "application/json");
  http.addHeader("x-api-key", API_KEY);
  http.addHeader("anthropic-version", "2026-10-21");
  http.addHeader("anthropic-beta", "server-side-fallback-2026-07-01");
  int code = http.POST(body);
  String reply = http.getString();
  http.end();
  if (code != 200) {
    aiText = "AI error " + String(code) + ". See the Serial Monitor.";
    Serial.println(reply);
    return;
  }
  JsonDocument res;
  if (deserializeJson(res, reply)) { aiText = "Couldn't read the answer."; return; }
  if (res["stop_reason"] == "refusal") { aiText = "The AI declined that one."; return; }
  for (JsonObject block : res["content"].as<JsonArray>()) {
    if (block["type"] == "text") { aiText = block["text"].as<String>(); return; }
  }
  aiText = "No answer came back.";
}

// ---------- Start-up ----------
#if !ONLINE_PROTOTYPE
void startCamera() {
  camera_config_t c = {};
  c.ledc_channel = LEDC_CHANNEL_0; c.ledc_timer = LEDC_TIMER_0;
  c.pin_d0 = 15; c.pin_d1 = 17; c.pin_d2 = 18; c.pin_d3 = 16;
  c.pin_d4 = 14; c.pin_d5 = 12; c.pin_d6 = 11; c.pin_d7 = 48;
  c.pin_xclk = 10; c.pin_pclk = 13; c.pin_vsync = 38; c.pin_href = 47;
  c.pin_sccb_sda = 40; c.pin_sccb_scl = 39; c.pin_pwdn = -1; c.pin_reset = -1;
  c.xclk_freq_hz = 20000000;
  c.pixel_format = PIXFORMAT_JPEG;
  c.frame_size = FRAMESIZE_VGA;                  // 640 x 480: enough detail, small enough to send
  c.jpeg_quality = 12;
  c.fb_count = 1;
  c.fb_location = CAMERA_FB_IN_PSRAM;
  c.grab_mode = CAMERA_GRAB_LATEST;
  if (esp_camera_init(&c) != ESP_OK) Serial.println("Camera failed");
}
#endif

void setup() {
  Serial.begin(115200);
  pinMode(MODE_PIN, INPUT_PULLUP);
  pinMode(ASK_PIN, INPUT_PULLUP);
  Wire.begin();
  Wire.setClock(400000);
  if (!hud.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("HUD not found");
  if (MIRROR_FOR_REFLECTION) hud.ssd1306_command(0xA0);   // flip left-right
  hud.clearDisplay(); hud.setTextColor(SSD1306_WHITE); hud.setCursor(0, 0);
  hud.print("Visor starting..."); hud.display();
#if !ONLINE_PROTOTYPE
  if (!mlx.begin(MLX90640_I2CADDR_DEFAULT, &Wire)) Serial.println("Thermal camera not found");
  mlx.setMode(MLX90640_CHESS);
  mlx.setResolution(MLX90640_ADC_18BIT);
  mlx.setRefreshRate(MLX90640_4_HZ);
  Serial1.begin(256000, SERIAL_8N1, RADAR_RX, RADAR_TX);
  startCamera();
#endif
  WiFi.begin(WIFI_NAME, WIFI_PASS);              // connects in the background
  readThermal();
}

void loop() {
  unsigned long now = millis();
  readRadar();
  if (mode == THERMAL && now - lastThermal > 250) { lastThermal = now; readThermal(); }

  bool modeDown = digitalRead(MODE_PIN) == LOW;
  if (modeDown && !modeWasDown) { mode = (Mode)((mode + 1) % 3); delay(30); }
  modeWasDown = modeDown;

  bool askDown = digitalRead(ASK_PIN) == LOW;
  if (askDown && !askWasDown) askPressStart = now;
  if (!askDown && askWasDown && now - askPressStart > 30) {
    readThermal();                               // fresh readings for the AI
    askAI(now - askPressStart > 800);            // long press = read text
  }
  askWasDown = askDown;

  drawHud();
  delay(20);
}
