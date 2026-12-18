// Brainwave helmet: a consumer EEG headset (NeuroSky MindWave Mobile 2 or a TGAM board) reports
// "attention" and "meditation" levels (0-100). This reads them and turns them into light: focus hard and
// the crown glows hot white-blue, relax and it fades to slow purple waves. A firm blink flashes it.
// Board: XIAO ESP32-S3. Library: Adafruit NeoPixel.
// Online: two knobs are your attention and meditation.
#define ONLINE_PROTOTYPE 1
#include <Adafruit_NeoPixel.h>

const int CROWN = D0, ATT_KNOB = D1, MED_KNOB = D2, BLINK_BTN = D3;
Adafruit_NeoPixel crown(24, CROWN, NEO_GRB + NEO_KHZ800);
int attention = 0, meditation = 0, contact = 200;     // contact: 0 = good contact, 200 = off the head
unsigned long blinkAt = 0;

#if !ONLINE_PROTOTYPE
// ThinkGear packets: AA AA, length, payload, checksum. The checksum is the inverted low byte of the sum
// of the payload, so a corrupted packet (common on a radio link) is thrown away instead of shown.
// Payload codes: 0x02 contact quality, 0x04 attention, 0x05 meditation, 0x16 blink strength, 0x80 raw (skip).
void readHeadset() {
  static uint8_t buf[170]; static int n = 0, len = 0;
  while (Serial1.available()) {
    uint8_t b = Serial1.read();
    if (n < 2) { if (b == 0xAA) buf[n++] = b; else n = 0; continue; }
    if (n == 2) { if (b == 0xAA) continue; if (b > 169) { n = 0; continue; } len = b; n++; continue; }
    buf[n++] = b;
    if (n < 3 + len + 1) continue;
    uint8_t sum = 0; for (int i = 0; i < len; i++) sum += buf[3 + i];
    if ((uint8_t)~sum == buf[3 + len]) {
      for (int i = 3; i < 3 + len;) {
        uint8_t code = buf[i++];
        if (code >= 0x80) { i += 1 + buf[i]; continue; }        // multi-byte value: skip it
        uint8_t v = buf[i++];
        if (code == 0x02) contact = v;
        if (code == 0x04) attention = v;
        if (code == 0x05) meditation = v;
        if (code == 0x16 && v > 80) blinkAt = millis();
      }
    }
    n = 0;
  }
}
#endif

void setup() {
  Serial.begin(115200);
  pinMode(BLINK_BTN, INPUT_PULLUP);
  crown.begin(); crown.setBrightness(90);
#if !ONLINE_PROTOTYPE
  Serial1.begin(57600, SERIAL_8N1, D7, D6);    // MindWave over a Bluetooth serial module, or TGAM wired
#endif
}

void loop() {
#if ONLINE_PROTOTYPE
  attention = analogRead(ATT_KNOB) * 100 / 4095;
  meditation = analogRead(MED_KNOB) * 100 / 4095;
  contact = 0;
  if (digitalRead(BLINK_BTN) == LOW) blinkAt = millis();
#else
  readHeadset();
#endif
  static unsigned long lastPrint = 0;
  if (millis() - lastPrint > 1000) { lastPrint = millis(); Serial.printf("attention %d  meditation %d  signal %d\n", attention, meditation, contact); }

  if (contact > 50) {                           // poor contact: a slow amber "adjust me" pulse
    crown.fill(crown.Color(40 + 40 * sin(millis() / 300.0), 20, 0)); crown.show(); delay(20); return;
  }
  if (millis() - blinkAt < 120) { crown.fill(crown.Color(255, 255, 255)); crown.show(); delay(20); return; }

  float a = attention / 100.0, m = meditation / 100.0;
  for (int i = 0; i < 24; i++) {
    // Attention: a fast, bright blue-white chase. Meditation: a slow purple wave. Both blend together.
    float chase = 0.5 + 0.5 * sin(millis() / (200 - 150 * a) + i * 0.8);
    float wave = 0.5 + 0.5 * sin(millis() / 1200.0 + i * 0.26);
    int r = 120 * m * wave + 150 * a * a * chase;
    int g = 150 * a * a * chase;
    int b = 160 * m * wave + 255 * a * chase;
    crown.setPixelColor(i, crown.Color(min(r, 255), min(g, 255), min(b, 255)));
  }
  crown.show();
  delay(20);
}
