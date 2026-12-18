// Pet distance collar: the tag on the collar. Says "I'm here" (and where, if it has GPS) every second,
// and glows and gives one gentle buzz when the owner's unit says it's too far away.
// Board: Seeed XIAO ESP32-C6 (or your ESP32-C6 Super Mini for testing), ESP32 core 3.x
// Library (only if you fit a GPS): TinyGPSPlus

#define HAS_GPS 0            // 1 when you've fitted the small GPS module

#include <WiFi.h>
#include <esp_now.h>
#if HAS_GPS
#include <TinyGPSPlus.h>
TinyGPSPlus gps;
const int GPS_RX = D7, GPS_TX = D6;
#endif

const int LED_PIN = D2;          // bright LED (through its resistor), facing out
const int MOTOR_PIN = D3;        // coin vibration motor, through a transistor
const int BATTERY_PIN = D0;      // battery + through a 100k/100k divider
const int BUZZ_MS = 200;         // one short, gentle buzz. Never more.

struct TagMsg { char magic[4]; uint16_t batteryMv; uint8_t hasFix; double lat, lon; };
struct OwnerMsg { char magic[4]; uint8_t tooFar; };
uint8_t BROADCAST[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };
volatile bool tooFar = false;
volatile unsigned long lastHeard = 0;

void onReceive(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
  if (len != sizeof(OwnerMsg) || memcmp(data, "PETO", 4) != 0) return;
  tooFar = ((OwnerMsg *)data)->tooFar;
  lastHeard = millis();
}

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  pinMode(MOTOR_PIN, OUTPUT);
  analogReadResolution(12);
#if HAS_GPS
  Serial1.begin(9600, SERIAL_8N1, GPS_RX, GPS_TX);
#endif
  WiFi.mode(WIFI_STA);
  if (esp_now_init() != ESP_OK) Serial.println("ESP-NOW failed");
  esp_now_peer_info_t peer = {};
  memcpy(peer.peer_addr, BROADCAST, 6);
  esp_now_add_peer(&peer);
  esp_now_register_recv_cb(onReceive);
}

void loop() {
  static unsigned long lastSend = 0;
  static bool wasFar = false;
  unsigned long now = millis();
#if HAS_GPS
  while (Serial1.available()) gps.encode(Serial1.read());
#endif
  if (now - lastSend > 1000) {                       // "I'm here", once a second
    lastSend = now;
    TagMsg m = { { 'P', 'E', 'T', 'T' }, (uint16_t)(analogReadMilliVolts(BATTERY_PIN) * 2), 0, 0, 0 };
#if HAS_GPS
    if (gps.location.isValid()) { m.hasFix = 1; m.lat = gps.location.lat(); m.lon = gps.location.lng(); }
#endif
    esp_now_send(BROADCAST, (uint8_t *)&m, sizeof(m));
  }
  bool far = tooFar || now - lastHeard > 10000;      // can't hear the owner = also too far
  if (far && !wasFar) {                              // only buzz once, as it goes out of range
    digitalWrite(MOTOR_PIN, HIGH); delay(BUZZ_MS); digitalWrite(MOTOR_PIN, LOW);
  }
  wasFar = far;
  digitalWrite(LED_PIN, far && (now / 250) % 2);     // blinks while too far, so you can spot it
  delay(20);
}
