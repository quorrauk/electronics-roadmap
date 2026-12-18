// Pet distance collar: the owner's side. Shows your pet on a HUD as a marker or on a radar,
// and warns you when it's further than you allow.
// Board: Seeed XIAO ESP32-S3 (your visor board), ESP32 core 3.x
// Libraries: Adafruit SSD1306, Adafruit GFX Library, and for the real build TinyGPSPlus

// 1 = online prototype in Wokwi (knobs pretend to be the pet and the compass). 0 = the real thing.
#define ONLINE_PROTOTYPE 1

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#if !ONLINE_PROTOTYPE
#include <WiFi.h>
#include <esp_now.h>
#include <TinyGPSPlus.h>
#endif

// ---------- Your settings ----------
const float LIMIT_M = 20;                 // alert when your pet is further than this (metres)
const float CLEAR_M = 15;                 // ...and stop when it's back within this
const unsigned long ALERT_AFTER = 5000;   // it must stay too far this long (ms) before alerting
const unsigned long LOST_AFTER = 10000;   // no message from the tag for this long = signal lost
const float FIELD_OF_VIEW = 60;           // degrees of the world the HUD covers, left to right
const bool MIRROR_FOR_REFLECTION = false; // true when the HUD is seen in a beam-splitter
const float RSSI_AT_1M = -45, PATH_LOSS = 2.5;   // tune these in step "Calibrate the signal"

// ---------- Pins ----------
const int VIEW_PIN = D3, BUZZER_PIN = D10;
#if ONLINE_PROTOTYPE
const int DIST_KNOB = D0, BEARING_KNOB = D1, HEADING_KNOB = D2;
#else
const int GPS_RX = D7, GPS_TX = D6;       // your own GPS module (optional)
#endif

Adafruit_SSD1306 hud(128, 64, &Wire, -1);

// ---------- What we know about the pet ----------
struct Pet {
  float distance = -1;        // metres, -1 = unknown
  float bearing = -1;         // degrees from north, -1 = unknown (needs GPS on both)
  bool fromGps = false;       // true = GPS distance, false = a guess from signal strength
  int rssi = 0, batteryMv = 0;
  unsigned long lastSeen = 0;
} pet;
float heading = 0;            // which way you're facing, degrees from north
bool radarView = false, tooFar = false, alerting = false;
unsigned long farSince = 0;

#if !ONLINE_PROTOTYPE
// ---------- Radio: messages from the tag ----------
struct TagMsg { char magic[4]; uint16_t batteryMv; uint8_t hasFix; double lat, lon; };
struct OwnerMsg { char magic[4]; uint8_t tooFar; };
volatile bool fresh = false;
TagMsg last;
volatile int lastRssi = 0;
uint8_t BROADCAST[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };
TinyGPSPlus gps;

void onReceive(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
  if (len != sizeof(TagMsg) || memcmp(data, "PETT", 4) != 0) return;   // not our tag
  memcpy(&last, data, sizeof(TagMsg));
  lastRssi = info->rx_ctrl->rssi;
  fresh = true;
}

// Distance and bearing between two GPS points (fine for short distances)
void gpsDistance(double lat1, double lon1, double lat2, double lon2, float &dist, float &bearing) {
  const double M_PER_DEG = 111320.0;
  double dy = (lat2 - lat1) * M_PER_DEG;
  double dx = (lon2 - lon1) * M_PER_DEG * cos(lat1 * PI / 180);
  dist = sqrt(dx * dx + dy * dy);
  bearing = fmod(atan2(dx, dy) * 180 / PI + 360, 360);
}

// ---------- Compass (QMC5883L at 0x0D) ----------
int16_t mx, my, minX = 32767, maxX = -32768, minY = 32767, maxY = -32768;
void compassBegin() {
  Wire.beginTransmission(0x0D); Wire.write(0x0B); Wire.write(0x01); Wire.endTransmission();
  Wire.beginTransmission(0x0D); Wire.write(0x09); Wire.write(0x1D); Wire.endTransmission();
}
void readCompass() {
  Wire.beginTransmission(0x0D); Wire.write(0x00); Wire.endTransmission();
  if (Wire.requestFrom(0x0D, 6) != 6) return;
  mx = Wire.read() | (Wire.read() << 8);
  my = Wire.read() | (Wire.read() << 8);
  Wire.read(); Wire.read();                                // z, not used
  minX = min(minX, mx); maxX = max(maxX, mx); minY = min(minY, my); maxY = max(maxY, my);
  float x = mx - (minX + maxX) / 2.0, y = my - (minY + maxY) / 2.0;   // remove the offset
  heading = fmod(atan2(y, x) * 180 / PI + 360, 360);
}
#endif

// ---------- Update what we know ----------
void update(unsigned long now) {
#if ONLINE_PROTOTYPE
  pet.distance = analogRead(DIST_KNOB) * 60.0 / 4095;     // 0-60 m
  pet.bearing  = analogRead(BEARING_KNOB) * 359.0 / 4095;
  heading      = analogRead(HEADING_KNOB) * 359.0 / 4095;
  pet.fromGps = pet.distance > 15;
  pet.rssi = RSSI_AT_1M - 10 * PATH_LOSS * log10(max(pet.distance, 1.0f));
  pet.batteryMv = 3900;
  pet.lastSeen = now;
#else
  while (Serial1.available()) gps.encode(Serial1.read());
  readCompass();
  if (fresh) {
    fresh = false;
    pet.lastSeen = now;
    pet.rssi = lastRssi;
    pet.batteryMv = last.batteryMv;
    float guess = pow(10, (RSSI_AT_1M - lastRssi) / (10 * PATH_LOSS));   // signal strength -> metres
    float gd, gb;
    if (last.hasFix && gps.location.isValid()) {
      gpsDistance(gps.location.lat(), gps.location.lng(), last.lat, last.lon, gd, gb);
      pet.bearing = gb;
      pet.fromGps = gd > 15;           // GPS is only good to a few metres, so trust the radio up close
      pet.distance = pet.fromGps ? gd : guess;
    } else {
      pet.bearing = -1;
      pet.fromGps = false;
      pet.distance = pet.distance < 0 ? guess : pet.distance * 0.7 + guess * 0.3;   // smooth
    }
  }
#endif
  bool lost = now - pet.lastSeen > LOST_AFTER;
  bool far = lost || pet.distance > LIMIT_M;
  bool back = !lost && pet.distance < CLEAR_M;
  if (far && !tooFar) { tooFar = true; farSince = now; }      // just went too far: start the clock
  if (back) { tooFar = false; alerting = false; }             // safely back: all clear
  if (tooFar && now - farSince > ALERT_AFTER) alerting = true;
}

// ---------- Drawing ----------
float relative() {                            // where the pet is compared with where you face
  float r = fmod(pet.bearing - heading + 540, 360) - 180;   // -180..180, negative = left
  return r;
}

void drawPaw(int x, int y) {
  hud.fillCircle(x, y + 2, 3, SSD1306_WHITE);
  hud.fillCircle(x - 4, y - 3, 1, SSD1306_WHITE);
  hud.fillCircle(x, y - 5, 1, SSD1306_WHITE);
  hud.fillCircle(x + 4, y - 3, 1, SSD1306_WHITE);
}

void drawMarker() {
  hud.drawFastHLine(0, 44, 128, SSD1306_WHITE);              // the horizon
  for (int a = -30; a <= 30; a += 10) hud.drawFastVLine(64 + a * 64 / (FIELD_OF_VIEW / 2), 42, 5, SSD1306_WHITE);
  if (pet.bearing < 0) {                                      // no direction, only distance
    hud.setCursor(10, 26); hud.print("direction unknown");
    return;
  }
  float r = relative();
  if (fabs(r) <= FIELD_OF_VIEW / 2) {
    int x = 64 + r * 64 / (FIELD_OF_VIEW / 2);
    int y = 14 + constrain((int)(20 - pet.distance / 3), 0, 20);  // nearer = lower on the HUD
    drawPaw(x, y);
    hud.drawFastVLine(x, y + 6, 44 - (y + 6), SSD1306_WHITE);     // a stalk down to the horizon
  } else if (r < 0) {
    hud.fillTriangle(2, 30, 10, 24, 10, 36, SSD1306_WHITE);  hud.setCursor(14, 27); hud.print("turn left");
  } else {
    hud.fillTriangle(125, 30, 117, 24, 117, 36, SSD1306_WHITE); hud.setCursor(60, 27); hud.print("turn right");
  }
}

void drawRadar() {
  const int cx = 64, cy = 38;
  const float scale = 24.0 / 40;                              // 40 m = 24 pixels
  hud.drawCircle(cx, cy, 6, SSD1306_WHITE);                   // 10 m
  hud.drawCircle(cx, cy, 15, SSD1306_WHITE);                  // 25 m
  hud.drawCircle(cx, cy, LIMIT_M * scale, SSD1306_WHITE);     // your limit
  hud.fillTriangle(cx, cy - 3, cx - 2, cy + 2, cx + 2, cy + 2, SSD1306_WHITE);   // you, facing up
  if (pet.bearing < 0) {                                      // only distance: draw a ring
    for (int a = 0; a < 360; a += 20)
      hud.drawPixel(cx + sin(a * PI / 180) * min(pet.distance * scale, 25.0f), cy - cos(a * PI / 180) * min(pet.distance * scale, 25.0f), SSD1306_WHITE);
    return;
  }
  float r = relative() * PI / 180, d = min(pet.distance * scale, 25.0f);
  drawPaw(cx + sin(r) * d, cy - cos(r) * d);
}

void draw(unsigned long now) {
  hud.clearDisplay();
  hud.setTextSize(1);
  hud.setTextColor(SSD1306_WHITE);
  hud.setCursor(0, 0);
  hud.print(radarView ? "RADAR " : "SEEK  ");
  bool lost = now - pet.lastSeen > LOST_AFTER;
  if (lost) hud.print("SIGNAL LOST");
  else {
    hud.print(pet.fromGps ? "" : "~");                        // ~ = a guess from the signal
    hud.print((int)pet.distance); hud.print(" m");
    hud.setCursor(92, 0); hud.print(pet.batteryMv / 1000.0, 1); hud.print("V");
  }
  if (alerting && (now / 300) % 2) hud.drawRect(0, 9, 128, 55, SSD1306_WHITE);   // flashing frame
  if (!lost) radarView ? drawRadar() : drawMarker();
  hud.setCursor(0, 56); hud.print(pet.rssi); hud.print("dBm  face "); hud.print((int)heading);
  hud.display();
}

void setup() {
  Serial.begin(115200);
  pinMode(VIEW_PIN, INPUT_PULLUP);
  Wire.begin();
  if (!hud.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("HUD not found");
  if (MIRROR_FOR_REFLECTION) hud.ssd1306_command(0xA0);
#if ONLINE_PROTOTYPE
  analogReadResolution(12);
#else
  Serial1.begin(9600, SERIAL_8N1, GPS_RX, GPS_TX);
  compassBegin();
  WiFi.mode(WIFI_STA);
  if (esp_now_init() != ESP_OK) Serial.println("ESP-NOW failed");
  esp_now_peer_info_t peer = {};
  memcpy(peer.peer_addr, BROADCAST, 6);
  esp_now_add_peer(&peer);
  esp_now_register_recv_cb(onReceive);
#endif
}

void loop() {
  static unsigned long lastPress = 0, lastTell = 0, lastBeep = 0;
  unsigned long now = millis();
  if (digitalRead(VIEW_PIN) == LOW && now - lastPress > 300) { lastPress = now; radarView = !radarView; }
  update(now);
  if (alerting && now - lastBeep > 2000) { lastBeep = now; tone(BUZZER_PIN, 1800, 150); }   // a beep every 2 s
#if !ONLINE_PROTOTYPE
  if (now - lastTell > 1000) {                                // tell the tag whether to light up
    lastTell = now;
    OwnerMsg m = { { 'P', 'E', 'T', 'O' }, alerting };
    esp_now_send(BROADCAST, (uint8_t *)&m, sizeof(m));
  }
#endif
  draw(now);
  delay(30);
}
