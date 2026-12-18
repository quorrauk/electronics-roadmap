// Mood hair clips: every clip glows the same colour. Press the button on any clip and they all change together.
// Board: XIAO ESP32-S3 (or ESP32-C3/C6 boards). Library: Adafruit NeoPixel.
// The clips talk to each other with ESP-NOW: short radio messages straight between boards, no Wi-Fi network needed.
// Online (Wokwi) it's one clip on its own; the radio part runs but has nobody to talk to.
#include <Adafruit_NeoPixel.h>
#include <WiFi.h>
#include <esp_now.h>

const int LED_PIN = D1, NUM_LEDS = 3, BTN = D0;
Adafruit_NeoPixel leds(NUM_LEDS, LED_PIN, NEO_GRB + NEO_KHZ800);

// Mood palettes: each is two colours the clip gently drifts between.
struct Mood { const char *name; uint8_t r1, g1, b1, r2, g2, b2; };
const Mood MOODS[] = {
  { "calm",      0, 40, 120,   0, 120, 90 },
  { "happy",   255, 120,  0, 255, 200, 20 },
  { "romantic", 200,  0, 60, 120,  0, 140 },
  { "focused",   0, 160, 40,  20, 60, 160 },
  { "party",   255,  0, 120,  0, 200, 255 },
  { "off",       0,  0,  0,   0,  0,  0 },
};
const int NUM_MOODS = 6;
int mood = 0;

struct Msg { uint8_t magic; uint8_t mood; uint32_t sent; };   // what one clip tells the others
const uint8_t MAGIC = 0xC1;                                   // ignore any ESP-NOW message that isn't ours
uint8_t BROADCAST[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF }; // "to everyone in range"

void onReceive(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
  if (len != sizeof(Msg)) return;
  Msg m; memcpy(&m, data, sizeof(m));
  if (m.magic != MAGIC || m.mood >= NUM_MOODS) return;
  mood = m.mood;
  Serial.printf("Another clip says: %s\n", MOODS[mood].name);
}

void send() {
  Msg m = { MAGIC, (uint8_t)mood, millis() };
  esp_now_send(BROADCAST, (uint8_t *)&m, sizeof(m));
}

void setup() {
  Serial.begin(115200);
  pinMode(BTN, INPUT_PULLUP);
  leds.begin();
  leds.setBrightness(60);
  WiFi.mode(WIFI_STA);                     // ESP-NOW uses the Wi-Fi radio, but doesn't join any network
  if (esp_now_init() == ESP_OK) {
    esp_now_register_recv_cb(onReceive);
    esp_now_peer_info_t peer = {};
    memcpy(peer.peer_addr, BROADCAST, 6);
    peer.channel = 0;                      // 0 = whatever channel the radio is on (all clips default to the same)
    esp_now_add_peer(&peer);
  }
  Serial.println("Mood clip ready: press the button to change every clip's mood.");
}

bool was = false;
void loop() {
  bool down = digitalRead(BTN) == LOW;
  if (down && !was) {
    mood = (mood + 1) % NUM_MOODS;
    Serial.printf("Mood: %s\n", MOODS[mood].name);
    for (int i = 0; i < 3; i++) { send(); delay(5); }   // send 3 times: radio messages can get lost
  }
  was = down;

  const Mood &m = MOODS[mood];
  for (int i = 0; i < NUM_LEDS; i++) {
    float k = 0.5 + 0.5 * sin(millis() / 1500.0 + i * 1.2);   // each LED drifts a little out of step
    leds.setPixelColor(i, leds.Color(m.r1 + (m.r2 - m.r1) * k, m.g1 + (m.g2 - m.g1) * k, m.b1 + (m.b2 - m.b1) * k));
  }
  leds.show();
  delay(20);
}
