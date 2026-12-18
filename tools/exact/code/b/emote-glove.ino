// Emote glove and LED face: four buttons in a glove send emotes to the head, which shows them on an LED
// matrix (hearts, question marks, sleepy, angry) for a few seconds, then goes back to normal eyes.
// Flash the same program to both: set ROLE to GLOVE or HEAD. They talk over ESP-NOW.
// Board: two XIAO ESP32-S3 / C6. Library: Adafruit NeoPixel.
// Online one board is both glove and head.
#define ONLINE_PROTOTYPE 1

#include <WiFi.h>
#include <esp_now.h>
#include <Adafruit_NeoPixel.h>

#define GLOVE 0
#define HEAD 1
const int ROLE = HEAD;                   // online this board is both
const int BTN[4] = { D0, D1, D2, D3 };
const int MATRIX_PIN = D6, W = 16, H = 8;    // a 16 x 8 area of the face for the eyes
Adafruit_NeoPixel face(W * H, MATRIX_PIN, NEO_GRB + NEO_KHZ800);
uint8_t BROADCAST[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };

// Each emote is one 8x8 picture (shown on both eyes) and a colour
const uint8_t PICS[5][8] = {
  { 0x00, 0x3C, 0x7E, 0x7E, 0x7E, 0x7E, 0x3C, 0x00 },   // 0 normal eye
  { 0x00, 0x66, 0xFF, 0xFF, 0xFF, 0x7E, 0x3C, 0x18 },   // 1 heart
  { 0x3C, 0x66, 0x06, 0x0C, 0x18, 0x00, 0x18, 0x18 },   // 2 question mark
  { 0x00, 0x00, 0x00, 0x7E, 0x7E, 0x00, 0x00, 0x00 },   // 3 sleepy
  { 0xC0, 0x70, 0x3C, 0x7E, 0x7E, 0x7E, 0x3C, 0x00 },   // 4 angry
};
const uint32_t COL[5] = { 0x00C8FF, 0xFF1060, 0xFFD000, 0x4040FF, 0xFF2000 };
const char *NAMES[5] = { "normal", "love", "confused", "sleepy", "angry" };
int emote = 0;
unsigned long emoteAt = 0;

struct __attribute__((packed)) Msg { uint16_t magic; uint8_t emote; };

void show(int e) {
  face.clear();
  for (int eye = 0; eye < 2; eye++)
    for (int y = 0; y < 8; y++)
      for (int x = 0; x < 8; x++)
        if (PICS[e][y] & (0x80 >> (eye ? 7 - x : x)))         // right eye mirrored
          face.setPixelColor(y * W + eye * 8 + x, COL[e]);
  face.show();
}

void receive(int e) { emote = e; emoteAt = millis(); Serial.printf("Head shows: %s\n", NAMES[e]); show(e); }

void onRecv(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
  if (len != sizeof(Msg)) return;
  Msg m; memcpy(&m, data, sizeof(m));
  if (m.magic == 0xE307 && m.emote < 5 && ROLE == HEAD) receive(m.emote);
}

void setup() {
  Serial.begin(115200);
  for (int i = 0; i < 4; i++) pinMode(BTN[i], INPUT_PULLUP);
  face.begin(); face.setBrightness(40);
  WiFi.mode(WIFI_STA);
  esp_now_init();
  esp_now_register_recv_cb(onRecv);
  esp_now_peer_info_t peer = {}; memcpy(peer.peer_addr, BROADCAST, 6); esp_now_add_peer(&peer);
  show(0);
}

bool was[4];
void loop() {
  for (int i = 0; i < 4; i++) {
    bool down = digitalRead(BTN[i]) == LOW;
    if (down && !was[i] && (ROLE == GLOVE || ONLINE_PROTOTYPE)) {
      Msg m = { 0xE307, (uint8_t)(i + 1) };
      esp_now_send(BROADCAST, (uint8_t *)&m, sizeof(m));
      Serial.printf("Glove sends: %s\n", NAMES[i + 1]);
#if ONLINE_PROTOTYPE
      receive(i + 1);
#endif
    }
    was[i] = down;
  }
  if (ROLE == HEAD && emote != 0 && millis() - emoteAt > 4000) { emote = 0; show(0); }   // back to normal after 4 s
  delay(10);
}
