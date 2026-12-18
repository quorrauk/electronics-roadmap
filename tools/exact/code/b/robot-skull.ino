// Animatronic robot skull with roving eyes: the eyes track the nearest person (left-right and up-down),
// the jaw "talks" while a sound plays, and the eye LEDs glow red. When nobody's there, the eyes rove about.
// Board: XIAO ESP32-S3 or C6. Library: ESP32Servo (or a PCA9685 board for many servos).
// Online two knobs are where you're standing; the TALK button makes it speak.
#define ONLINE_PROTOTYPE 1
#include <ESP32Servo.h>

const int EYE_X = D0, EYE_Y = D1, JAW = D2, EYE_LEDS = D3, TALK = D6, KNOB_X = D9, KNOB_Y = D10;
Servo eyeX, eyeY, jaw;
float ex = 90, ey = 90;
const char *LINES[] = { "I see you.", "Come closer, human.", "Scanning... threat level: adorable." };

void dfPlay(int track) {
#if !ONLINE_PROTOTYPE
  uint8_t f[10] = { 0x7E, 0xFF, 0x06, 0x03, 0x00, 0x00, (uint8_t)track, 0, 0, 0xEF };
  int16_t sum = 0; for (int i = 1; i < 7; i++) sum -= f[i];
  f[7] = sum >> 8; f[8] = sum & 0xFF; Serial1.write(f, 10);
#endif
}

// Where is the nearest person? x: -1 (left) .. 1 (right), y: -1 (low) .. 1 (high). False if nobody.
bool target(float &x, float &y) {
#if ONLINE_PROTOTYPE
  x = analogRead(KNOB_X) / 2047.5 - 1;
  y = analogRead(KNOB_Y) / 2047.5 - 1;
  return fabs(x) < 0.95;                       // knob turned fully to either end = nobody there
#else
  // Real: an LD2450 radar gives each person's x/y on the floor in mm. Height isn't measured, so the eyes
  // look slightly up, at about face height. Frame: AA FF 03 00, 3 targets x 8 bytes, 55 CC.
  static uint8_t f[30]; static int n = 0; static float lastX = 0; static unsigned long seenAt = 0;
  const uint8_t HEAD[4] = { 0xAA, 0xFF, 0x03, 0x00 };
  while (Serial2.available()) {
    uint8_t b = Serial2.read();
    if (n < 4 && b != HEAD[n]) { n = 0; continue; }
    f[n++] = b;
    if (n < 30) continue;
    n = 0;
    if (f[28] != 0x55 || f[29] != 0xCC) continue;
    float best = 1e9;
    for (int i = 0; i < 3; i++) {
      uint8_t *d = f + 4 + i * 8;
      int16_t tx = (d[1] & 0x7F) << 8 | d[0]; if (!(d[1] & 0x80)) tx = -tx;   // top bit set = positive
      int16_t ty = (d[3] & 0x7F) << 8 | d[2]; if (!(d[3] & 0x80)) ty = -ty;
      if (ty > 0 && ty < best) { best = ty; lastX = constrain(atan2(tx, ty) / 0.8, -1, 1); seenAt = millis(); }
    }
  }
  x = lastX; y = 0.3;
  return millis() - seenAt < 1500;               // forget someone 1.5 s after they vanish
#endif
}

void speak(int line) {
  Serial.printf("Skull says: %s\n", LINES[line]);
  dfPlay(line + 1);
  unsigned long start = millis();
  while (millis() - start < 1800) {            // chatter the jaw while the sound plays: random open amounts look like speech
    jaw.write(90 + random(0, 35));
    ledcWrite(EYE_LEDS, 150 + random(105));    // eyes flicker as it talks
    delay(random(80, 160));
  }
  jaw.write(90);
}

void setup() {
  Serial.begin(115200);
  pinMode(TALK, INPUT_PULLUP);
  eyeX.attach(EYE_X, 500, 2500); eyeY.attach(EYE_Y, 500, 2500); jaw.attach(JAW, 500, 2500);
  ledcAttach(EYE_LEDS, 5000, 8);
#if !ONLINE_PROTOTYPE
  Serial1.begin(9600, SERIAL_8N1, D7, D8);      // DFPlayer
  Serial2.begin(256000, SERIAL_8N1, D9, D10);    // LD2450 radar (its TX to D9), on the pins the knobs used
#endif
}

unsigned long nextRove = 0, lastSpoke = 0;
void loop() {
  float x, y;
  bool seen = target(x, y);
  float wantX, wantY;
  if (seen) { wantX = 90 + x * 35; wantY = 90 + y * 20; ledcWrite(EYE_LEDS, 255); }
  else {
    ledcWrite(EYE_LEDS, 60);
    if (millis() > nextRove) { nextRove = millis() + random(700, 2500); ex = 90 + random(-30, 31); ey = 90 + random(-15, 16); }
    wantX = ex; wantY = ey;
  }
  // Eyes: move quickly but not instantly ("saccades" are fast; robots that snap look wrong)
  static float cx = 90, cy = 90;
  cx += (wantX - cx) * 0.25; cy += (wantY - cy) * 0.25;
  eyeX.write(cx); eyeY.write(cy);

  if (digitalRead(TALK) == LOW || (seen && millis() - lastSpoke > 20000)) { speak(random(3)); lastSpoke = millis(); }
  delay(20);
}
