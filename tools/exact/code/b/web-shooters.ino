// Wrist web shooters: press the pad in your palm with two fingers to "fire". A quick tap fires a single
// shot (LED streak and thwip), a long hold fires a stream, and firing both wrists within half a second
// does a combo burst. The two wrists talk over ESP-NOW.
// Board: XIAO ESP32-C6 (or S3) per wrist. Library: Adafruit NeoPixel. Sensor: a force-sensitive resistor (FSR).
// Online: one wrist, a knob instead of the FSR, and the button pretends the other wrist fired.
#define ONLINE_PROTOTYPE 1
#include <WiFi.h>
#include <esp_now.h>
#include <Adafruit_NeoPixel.h>

const int PAD = D0, STREAK = D1, BUZZ = D2, OTHER_BTN = D3;
const int LEDS = 10;
Adafruit_NeoPixel streak(LEDS, STREAK, NEO_GRB + NEO_KHZ800);
const int PRESS = 1800;             // pad reading that counts as pressed (calibrate: see the page)
const uint8_t BROADCAST[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };
volatile unsigned long otherFired = 0;
unsigned long iFired = 0;
int shots = 0;                      // the shot counter

void onRecv(const esp_now_recv_info_t *info, const uint8_t *d, int len) { if (len == 1 && d[0] == 0x5A) otherFired = millis(); }

void thwip(int r, int g, int b) {           // a dot races along the strip with a quick falling chirp
  for (int i = 0; i < LEDS; i++) {
    streak.clear(); streak.setPixelColor(i, streak.Color(r, g, b));
    if (i > 0) streak.setPixelColor(i - 1, streak.Color(r / 4, g / 4, b / 4));
    streak.show(); tone(BUZZ, 2500 - i * 150); delay(12);
  }
  noTone(BUZZ); streak.clear(); streak.show();
}

void setup() {
  Serial.begin(115200);
  pinMode(OTHER_BTN, INPUT_PULLUP);
  streak.begin(); streak.setBrightness(150);
  WiFi.mode(WIFI_STA);
  esp_now_init();
  esp_now_peer_info_t p = {}; memcpy(p.peer_addr, BROADCAST, 6); esp_now_add_peer(&p);
  esp_now_register_recv_cb(onRecv);
}

void loop() {
#if ONLINE_PROTOTYPE
  if (digitalRead(OTHER_BTN) == LOW) { otherFired = millis(); Serial.println("(other wrist fired)"); delay(200); }
#endif
  if (analogRead(PAD) > PRESS) {
    unsigned long start = millis();
    uint8_t msg = 0x5A; esp_now_send(BROADCAST, &msg, 1);     // tell the other wrist
    iFired = start;
    shots++; Serial.printf("Shots fired: %d\n", shots);
    if (millis() - otherFired < 500) {                         // both wrists within half a second: COMBO
      Serial.println("COMBO!");
      for (int k = 0; k < 3; k++) thwip(255, 255, 255);
    } else {
      thwip(200, 220, 255);                                    // single shot
    }
    while (analogRead(PAD) > PRESS) {                          // still holding: a continuous stream
      if (millis() - start > 400) { Serial.println("stream..."); thwip(120, 140, 255); }
      delay(5);
    }
  }
  delay(5);
}
