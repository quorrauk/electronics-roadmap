// Suit network: one "brain" board sends commands to every limb board over ESP-NOW, and each limb reports back
// its battery and status. Flash the same program to every board; change ROLE and LIMB_ID per board.
// Board: XIAO ESP32-S3 (or C6). Library: Adafruit NeoPixel.
// Online there's only one board, so it plays the brain AND one limb at once and talks to itself.
#define ONLINE_PROTOTYPE 1

#include <WiFi.h>
#include <esp_now.h>
#include <Adafruit_NeoPixel.h>

#define BRAIN 0
#define LIMB 1
const int ROLE = BRAIN;        // set to LIMB on the arm, leg and back boards
const int LIMB_ID = 1;         // 1 = left arm, 2 = right arm, 3 = back, 4 = helmet...

const int LED_PIN = D1, MODE_BTN = D0, BATT = D2;
Adafruit_NeoPixel leds(12, LED_PIN, NEO_GRB + NEO_KHZ800);

// Every message starts with the same header so boards can ignore anything that isn't from the suit.
enum Kind : uint8_t { CMD_MODE = 1, REPORT = 2 };
struct __attribute__((packed)) Packet {
  uint16_t magic;      // 0x5175: "this is our suit"
  uint8_t kind;        // CMD_MODE or REPORT
  uint8_t from;        // 0 = brain, otherwise the limb id
  uint8_t mode;        // for CMD_MODE: which mode everyone should be in
  uint16_t battery_mv; // for REPORT
  uint32_t seq;        // counts up, to spot lost messages
};
const uint16_t MAGIC = 0x5175;
uint8_t BROADCAST[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };

const char *MODES[] = { "standby", "power-up", "combat", "stealth" };
const uint32_t MODE_COL[] = { 0x000814, 0x2060FF, 0xFF2000, 0x000000 };
int mode = 0;
uint32_t seq = 0;
unsigned long lastHeard[8];    // brain: when each limb last reported

void handle(const Packet &p) {
  if (p.magic != MAGIC) return;
  if (p.kind == CMD_MODE && (ROLE == LIMB || ONLINE_PROTOTYPE)) {
    mode = p.mode % 4;
    Serial.printf("[limb %d] mode -> %s\n", LIMB_ID, MODES[mode]);
  }
  if (p.kind == REPORT && ROLE == BRAIN && p.from < 8) {
    lastHeard[p.from] = millis();
    Serial.printf("[brain] limb %d ok, battery %.2f V\n", p.from, p.battery_mv / 1000.0);
  }
}

void onRecv(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
  if (len == sizeof(Packet)) { Packet p; memcpy(&p, data, sizeof(p)); handle(p); }
}

void send(Packet p) {
  p.magic = MAGIC; p.seq = ++seq;
  esp_now_send(BROADCAST, (uint8_t *)&p, sizeof(p));
#if ONLINE_PROTOTYPE
  handle(p);                   // online: deliver it to ourselves
#endif
}

void setup() {
  Serial.begin(115200);
  pinMode(MODE_BTN, INPUT_PULLUP);
  leds.begin(); leds.setBrightness(60);
  WiFi.mode(WIFI_STA);
  if (esp_now_init() == ESP_OK) {
    esp_now_register_recv_cb(onRecv);
    esp_now_peer_info_t peer = {};
    memcpy(peer.peer_addr, BROADCAST, 6);
    esp_now_add_peer(&peer);
  }
  Serial.printf("Suit network: I am the %s\n", ROLE == BRAIN ? "brain" : "limb");
}

bool was = false;
void loop() {
  // Brain: the MODE button changes the whole suit's mode
  bool down = digitalRead(MODE_BTN) == LOW;
  if (ROLE == BRAIN && down && !was) {
    Packet p = {}; p.kind = CMD_MODE; p.from = 0; p.mode = (mode + 1) % 4;
    send(p);
    mode = p.mode;
  }
  was = down;

  // Limbs (and online, us too): report every 2 s, so the brain knows we're alive
  static unsigned long lastReport = 0;
  if ((ROLE == LIMB || ONLINE_PROTOTYPE) && millis() - lastReport > 2000) {
    lastReport = millis();
    Packet p = {}; p.kind = REPORT; p.from = LIMB_ID;
    p.battery_mv = analogReadMilliVolts(BATT) * 2;   // battery through a 1:1 divider
    send(p);
  }

  // Brain: warn if a limb goes quiet for 5 s
  static unsigned long lastCheck = 0;
  if (ROLE == BRAIN && millis() - lastCheck > 1000) {
    lastCheck = millis();
    for (int i = 1; i < 8; i++)
      if (lastHeard[i] && millis() - lastHeard[i] > 5000) { Serial.printf("[brain] WARNING: lost limb %d\n", i); lastHeard[i] = 0; }
  }

  // Every board shows the mode on its LEDs; power-up is a spinning ring
  for (int i = 0; i < 12; i++) {
    uint32_t c = MODE_COL[mode];
    if (mode == 1) c = ((millis() / 60 + i) % 12 < 4) ? 0x80C0FF : 0x102040;
    leds.setPixelColor(i, c);
  }
  leds.show();
  delay(10);
}
