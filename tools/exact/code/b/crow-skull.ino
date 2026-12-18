// Crow skull that watches you: an HLK-LD2450 radar finds where you are, a servo turns the skull to face you,
// its red eyes glow brighter as you come closer, and it caws when you get too near.
// Board: XIAO ESP32-S3 or C6. Library: ESP32Servo. Online two knobs are where you are (left-right, distance).
#define ONLINE_PROTOTYPE 1

#include <ESP32Servo.h>

const int SERVO_PIN = D2, EYES = D3, BUZZ = D6, KNOB_X = D0, KNOB_Y = D1;
Servo neck;
float neckAngle = 90;

// ---- Where is the nearest person? Returns false if nobody. x and y in mm. ----
bool nearest(int &x, int &y) {
#if ONLINE_PROTOTYPE
  x = map(analogRead(KNOB_X), 0, 4095, -2000, 2000);
  y = map(analogRead(KNOB_Y), 0, 4095, 300, 5000);
  return y < 4800;                                    // knob fully up = nobody there
#else
  // Read one LD2450 frame (see the radar screen build for the full explanation)
  static uint8_t f[30]; static int got = 0;
  while (Serial1.available()) {
    uint8_t b = Serial1.read();
    const uint8_t start[4] = { 0xAA, 0xFF, 0x03, 0x00 };
    if (got < 4 && b != start[got]) { got = (b == 0xAA) ? 1 : 0; continue; }
    f[got++] = b;
    if (got == 30) {
      got = 0;
      if (f[28] != 0x55 || f[29] != 0xCC) return false;
      int bestY = 99999;
      for (int i = 0; i < 3; i++) {
        uint8_t *t = f + 4 + i * 8;
        int tx = (t[0] | t[1] << 8) & 0x7FFF; if (!(t[1] & 0x80)) tx = -tx;
        int ty = (t[2] | t[3] << 8) & 0x7FFF; if (!(t[3] & 0x80)) ty = -ty;
        if (ty > 0 && ty < bestY) { bestY = ty; x = tx; y = ty; }
      }
      return bestY != 99999;
    }
  }
  return false;
#endif
}

void caw() {
  Serial.println("CAW!");
  for (int i = 0; i < 2; i++) {                       // two harsh, falling squawks
    for (int f = 1400; f > 700; f -= 50) { tone(BUZZ, f + random(-80, 80)); delay(12); }
    noTone(BUZZ); delay(120);
  }
}

void setup() {
  Serial.begin(115200);
  neck.attach(SERVO_PIN, 500, 2500);
  neck.write(90);
  ledcAttach(EYES, 5000, 8);
#if !ONLINE_PROTOTYPE
  Serial1.begin(256000, SERIAL_8N1, D7, D8);          // radar TX -> D7
#endif
}

unsigned long lastSeen = 0, lastCaw = 0;
void loop() {
  int x, y;
  bool someone = nearest(x, y);
  if (someone) {
    lastSeen = millis();
    float target = 90 + atan2(x, y) * 57.3;           // angle to the person: straight ahead = 90
    target = constrain(target, 30, 150);
    neckAngle += (target - neckAngle) * 0.08;          // turn smoothly, a bit at a time: birds are twitchy, but not robotic
    neck.write(neckAngle);
    float close = constrain(1 - (y - 300) / 3000.0, 0, 1);
    ledcWrite(EYES, 20 + 235 * close);                 // eyes brighter as you approach
    if (y < 800 && millis() - lastCaw > 8000) { caw(); lastCaw = millis(); }
  } else if (millis() - lastSeen > 3000) {
    // Nobody: look around now and then, eyes dim
    if (random(200) == 0) { neckAngle = random(50, 130); neck.write(neckAngle); }
    ledcWrite(EYES, 8);
  }
  delay(20);
}
