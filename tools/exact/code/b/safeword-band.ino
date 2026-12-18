// Stop-alert wristband: a big, easy-to-find button. HOLD it for 1 second and your partner's band vibrates
// hard and flashes red, and keeps going until they hold THEIR button to say "I've stopped, I'm here".
// The bands also check on each other every 2 seconds; if the link drops, both warn you, so you always
// know whether the alert would get through.
// Board: XIAO ESP32-C6 (one per band). Library: Adafruit NeoPixel.
// Online there is one board, so it runs BOTH bands.
#define ONLINE_PROTOTYPE 1
#include <WiFi.h>
#include <esp_now.h>
#include <Adafruit_NeoPixel.h>

const uint8_t PAIR_ID = 7;
enum Msg : uint8_t { HEARTBEAT = 1, STOP = 2, STOPPED = 3 };
const unsigned long HOLD_MS = 1000, LINK_TIMEOUT = 10000;

struct Band {
  const char *name; int btn, motor, led;
  bool alarm = false;                 // we've received STOP and must respond
  bool sentStop = false;              // we've sent STOP and are waiting for STOPPED
  unsigned long pressedAt = 0, lastHeard = 0; bool was = false, held = false;
};
#if ONLINE_PROTOTYPE
Band bands[2] = { { "You", D0, D2, 0 }, { "Partner", D1, D3, 1 } };
const int NUM_BANDS = 2;
bool linkOn = true;                   // online: the LINK switch pretends the radio drops out
const int LINK_SW = D7;
#else
Band bands[1] = { { "You", D0, D2, 0 } };
const int NUM_BANDS = 1;
#endif
Adafruit_NeoPixel leds(2, D6, NEO_GRB + NEO_KHZ800);
const uint8_t BROADCAST[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };

void receive(Band &b, uint8_t msg) {
  b.lastHeard = millis();             // any message proves the link works
  if (msg == STOP && !b.alarm) { b.alarm = true; Serial.printf("%s: STOP ALERT RECEIVED\n", b.name); }
  if (msg == STOPPED && b.sentStop) { b.sentStop = false; Serial.printf("%s: partner has stopped and is with you\n", b.name); }
}

void send(int from, uint8_t msg) {
#if ONLINE_PROTOTYPE
  if (linkOn) receive(bands[1 - from], msg);
#else
  uint8_t pkt[3] = { 0xB1, PAIR_ID, msg };
  esp_now_send(BROADCAST, pkt, 3);
#endif
}

#if !ONLINE_PROTOTYPE
volatile uint8_t inbox = 0;
void onRecv(const esp_now_recv_info_t *info, const uint8_t *d, int len) {
  if (len == 3 && d[0] == 0xB1 && d[1] == PAIR_ID) { if (d[2] != HEARTBEAT || !inbox) inbox = d[2]; }
}
#endif

void update(int i) {
  Band &b = bands[i];
  bool down = digitalRead(b.btn) == LOW;
  if (down && !b.was) { b.pressedAt = millis(); b.held = false; }
  // A HOLD, not a tap, so a knock can't set it off. Holding while an alarm is on answers it instead.
  if (down && !b.held && millis() - b.pressedAt > HOLD_MS) {
    b.held = true;
    if (b.alarm) { b.alarm = false; send(i, STOPPED); Serial.printf("%s: answered the alert\n", b.name); }
    else { b.sentStop = true; Serial.printf("%s: STOP sent\n", b.name); }
  }
  b.was = down;

  // Keep repeating STOP every 300 ms until they answer: a lost packet can't lose the alert
  static unsigned long lastSend[2] = { 0, 0 };
  if (millis() - lastSend[i] > (b.sentStop ? 300 : 2000)) {
    lastSend[i] = millis();
    send(i, b.sentStop ? STOP : HEARTBEAT);
  }

  bool linkLost = millis() - b.lastHeard > LINK_TIMEOUT;
  int t = millis() % 1000;
  uint32_t c = leds.Color(0, 6, 0);                          // dim green: linked and calm
  bool motor = false;
  if (b.alarm) { c = t < 500 ? leds.Color(255, 0, 0) : 0; motor = true; }          // flashing red, constant buzz
  else if (b.sentStop) { c = leds.Color(255, 0, 0); }                               // solid red: sent, waiting
  else if (linkLost) { c = t < 100 ? leds.Color(200, 100, 0) : 0; motor = t < 100 && (millis() / 1000) % 5 == 0; }   // amber blink, a tick every 5 s
  leds.setPixelColor(b.led, c); leds.show();
  digitalWrite(b.motor, motor);

  static bool wasLost[2] = { false, false };
  if (linkLost != wasLost[i]) { wasLost[i] = linkLost; Serial.printf("%s: %s\n", b.name, linkLost ? "LINK LOST: alerts won't get through" : "link OK"); }
}

void setup() {
  Serial.begin(115200);
  leds.begin(); leds.setBrightness(60);
  for (auto &b : bands) { pinMode(b.btn, INPUT_PULLUP); pinMode(b.motor, OUTPUT); b.lastHeard = millis(); }
#if ONLINE_PROTOTYPE
  pinMode(LINK_SW, INPUT_PULLUP);
#else
  WiFi.mode(WIFI_STA);
  esp_now_init();
  esp_now_peer_info_t p = {}; memcpy(p.peer_addr, BROADCAST, 6); esp_now_add_peer(&p);
  esp_now_register_recv_cb(onRecv);
#endif
}

void loop() {
#if ONLINE_PROTOTYPE
  linkOn = digitalRead(LINK_SW) == HIGH;
#else
  if (inbox) { uint8_t m = inbox; inbox = 0; receive(bands[0], m); }
#endif
  for (int i = 0; i < NUM_BANDS; i++) update(i);
  delay(10);
}
