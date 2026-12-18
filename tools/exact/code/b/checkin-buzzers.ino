// Consent check-in buzzer pair: two linked wristbands. Tap yours and your partner's band gives a gentle
// "are you OK?" buzz. They answer with taps: ONE tap = "I'm good", TWO taps = "slow down".
// Your band shows the answer with a buzz pattern and a colour. No answer in 20 seconds: it asks again.
// Board: XIAO ESP32-C6 (one per band). Library: Adafruit NeoPixel.
// Online there is one board, so it runs BOTH bands: your button and LED, and your partner's.
#define ONLINE_PROTOTYPE 1
#include <WiFi.h>
#include <esp_now.h>
#include <Adafruit_NeoPixel.h>

const uint8_t PAIR_ID = 42;                  // give each pair its own number so other pairs don't mix in
enum Msg : uint8_t { MSG_ASK = 1, MSG_OK = 2, MSG_SLOW = 3, MSG_ACK = 9 };

struct Band {
  const char *name; int btn, motor, ledIndex;
  bool asked = false;                         // has our partner asked us? (we owe an answer)
  bool waiting = false;                       // have we asked and not heard back?
  unsigned long askedAt = 0;
  int taps = 0; unsigned long lastTap = 0; bool was = false;
};
#if ONLINE_PROTOTYPE
Band bands[2] = { { "You", D0, D2, 0 }, { "Partner", D1, D3, 1 } };
const int NUM_BANDS = 2;
#else
Band bands[1] = { { "You", D0, D2, 0 } };
const int NUM_BANDS = 1;
#endif
Adafruit_NeoPixel leds(2, D6, NEO_GRB + NEO_KHZ800);
const uint8_t BROADCAST[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };

// ---- Feel and colour ----
void buzz(Band &b, int onMs, int offMs, int times) {
  for (int i = 0; i < times; i++) { digitalWrite(b.motor, HIGH); delay(onMs); digitalWrite(b.motor, LOW); delay(offMs); }
}
void colour(Band &b, uint8_t r, uint8_t g, uint8_t bl) { leds.setPixelColor(b.ledIndex, leds.Color(r, g, bl)); leds.show(); }

// ---- Messages ----
void receive(Band &b, uint8_t msg);

void send(int from, uint8_t msg) {
  Serial.printf("%s sends %s\n", bands[from].name, msg == MSG_ASK ? "ARE YOU OK?" : msg == MSG_OK ? "I'M GOOD" : "SLOW DOWN");
#if ONLINE_PROTOTYPE
  receive(bands[1 - from], msg);              // straight to the other band
#else
  // Send up to 5 times until the other band acknowledges: radio packets can be lost
  extern volatile bool acked;
  uint8_t pkt[3] = { 0xB0, PAIR_ID, msg };
  for (int i = 0; i < 5; i++) {
    acked = false;
    esp_now_send(BROADCAST, pkt, 3);
    unsigned long t = millis(); while (!acked && millis() - t < 150) delay(5);
    if (acked) return;
  }
  Serial.println("No answer from the other band: out of range?");
  buzz(bands[from], 80, 80, 6);               // a fast rattle: the link isn't working
  colour(bands[from], 255, 0, 0);
#endif
}

void receive(Band &b, uint8_t msg) {
  if (msg == MSG_ASK) { b.asked = true; colour(b, 0, 0, 120); buzz(b, 200, 300, 2); }   // two soft pulses: "are you OK?"
  if (msg == MSG_OK) { b.waiting = false; colour(b, 0, 150, 0); buzz(b, 120, 0, 1); }    // one short pulse, green
  if (msg == MSG_SLOW) { b.waiting = false; colour(b, 200, 120, 0); buzz(b, 600, 300, 2); } // two long pulses, amber
}

#if !ONLINE_PROTOTYPE
volatile bool acked = false;
volatile uint8_t inbox = 0;
void onRecv(const esp_now_recv_info_t *info, const uint8_t *d, int len) {
  if (len != 3 || d[0] != 0xB0 || d[1] != PAIR_ID) return;
  if (d[2] == MSG_ACK) { acked = true; return; }
  uint8_t ack[3] = { 0xB0, PAIR_ID, MSG_ACK };
  esp_now_send(BROADCAST, ack, 3);
  inbox = d[2];                               // handle it in loop(), not here
}
#endif

// ---- Taps: count taps, and act 700 ms after the last one ----
void handleTaps(int i) {
  Band &b = bands[i];
  bool down = digitalRead(b.btn) == LOW;
  if (down && !b.was) { b.taps++; b.lastTap = millis(); }
  b.was = down;
  if (b.taps && millis() - b.lastTap > 700) {
    if (b.asked) { send(i, b.taps == 1 ? MSG_OK : MSG_SLOW); b.asked = false; colour(b, 0, 0, 0); }
    else { send(i, MSG_ASK); b.waiting = true; b.askedAt = millis(); colour(b, 60, 0, 60); }
    b.taps = 0;
  }
  // No answer after 20 s: ask again (they may not have felt it)
  if (b.waiting && millis() - b.askedAt > 20000) { Serial.println("No reply yet: asking again"); send(i, MSG_ASK); b.askedAt = millis(); }
}

void setup() {
  Serial.begin(115200);
  leds.begin(); leds.setBrightness(40);
  for (auto &b : bands) { pinMode(b.btn, INPUT_PULLUP); pinMode(b.motor, OUTPUT); }
#if !ONLINE_PROTOTYPE
  WiFi.mode(WIFI_STA);
  esp_now_init();
  esp_now_peer_info_t p = {}; memcpy(p.peer_addr, BROADCAST, 6); esp_now_add_peer(&p);
  esp_now_register_recv_cb(onRecv);
#endif
  Serial.println("Tap to check in. When asked: 1 tap = good, 2 taps = slow down.");
}

void loop() {
  for (int i = 0; i < NUM_BANDS; i++) handleTaps(i);
#if !ONLINE_PROTOTYPE
  if (inbox) { uint8_t m = inbox; inbox = 0; receive(bands[0], m); }
#endif
  delay(10);
}
