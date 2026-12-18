// Haunted portrait: the eyes follow you across the room, and blink and glow if you stop and stare.
// Board: Seeed XIAO ESP32-S3 (or XIAO ESP32-C6), ESP32 core 3.x. Library: ESP32Servo
// Online, two knobs pretend to be a person: where they are left/right, and how far away (all the way down = nobody).

#define ONLINE_PROTOTYPE 1

#include <ESP32Servo.h>

// ---------- Pins ----------
const int EYES_PIN = D0;        // servo that turns both eyes left/right
const int LID_PIN  = D1;        // servo that drops the eyelids
const int GLOW_PIN = D2;        // the red LEDs in the pupils (through a transistor if you use more than 2)
#if ONLINE_PROTOTYPE
const int X_KNOB = D3, DIST_KNOB = D4;
#else
const int RADAR_RX = D7, RADAR_TX = D6;
#endif

// ---------- Your settings (find these with the servo test step) ----------
const int EYES_CENTRE = 90, EYES_RANGE = 35;   // servo degrees: centre, and how far each way
const int LID_OPEN = 20, LID_SHUT = 95;
const unsigned long STARE_AFTER = 4000;        // standing still this long = staring

Servo eyes, lid;
enum Mood { IDLE, FOLLOWING, STARING };
const char *MOOD_NAMES[] = { "IDLE", "FOLLOWING", "STARING" };
Mood mood = IDLE;
unsigned long moodStart = 0, stillSince = 0, nextDrift = 0;
float eyeAngle = 0, target = 0, stillAngle = 0;   // degrees, negative = left
bool someone = false;
int px = 0, py = 0;                               // the nearest person, millimetres

void setMood(Mood m) { mood = m; moodStart = millis(); Serial.printf("Mood: %s\n", MOOD_NAMES[m]); }

#if !ONLINE_PROTOTYPE
int decodeRadar(uint16_t raw) { int v = raw & 0x7FFF; return (raw & 0x8000) ? v : -v; }
#endif

// Who's there, and where? Keeps the nearest person in px, py.
void sense() {
#if ONLINE_PROTOTYPE
  py = analogRead(DIST_KNOB) * 5000L / 4095;          // 0-5 m
  px = (analogRead(X_KNOB) - 2048) * 3000L / 2048;    // -3 to +3 m
  someone = py > 300;
#else
  static uint8_t buf[30];
  static int n = 0;
  const uint8_t HEAD[4] = { 0xAA, 0xFF, 0x03, 0x00 };
  while (Serial1.available()) {
    uint8_t b = Serial1.read();
    if (n < 4 && b != HEAD[n]) { n = (b == HEAD[0]) ? 1 : 0; continue; }
    buf[n++] = b;
    if (n < 30) continue;
    n = 0;
    if (buf[28] != 0x55 || buf[29] != 0xCC) continue;
    someone = false;
    long best = 1e9;
    for (int i = 0; i < 3; i++) {
      uint8_t *p = buf + 4 + i * 8;
      uint16_t rx = p[0] | (p[1] << 8), ry = p[2] | (p[3] << 8);
      if (rx == 0 && ry == 0) continue;                // empty slot
      int x = decodeRadar(rx), y = decodeRadar(ry);
      long d = (long)x * x + (long)y * y;
      if (d < best) { best = d; px = x; py = y; someone = true; }   // nearest person wins
    }
  }
#endif
}

void setup() {
  Serial.begin(115200);
  eyes.attach(EYES_PIN);
  lid.attach(LID_PIN);
  lid.write(LID_OPEN);
  analogReadResolution(12);
#if !ONLINE_PROTOTYPE
  Serial1.begin(256000, SERIAL_8N1, RADAR_RX, RADAR_TX);
#endif
  setMood(IDLE);
}

void loop() {
  unsigned long now = millis();
  unsigned long t = now - moodStart;
  sense();
  float personAngle = atan2(px, py) * 180 / PI;        // 0 = straight ahead, + = to the portrait's left
  int glow = 10;

  switch (mood) {
    case IDLE:                                          // nobody: let the eyes wander
      if (now > nextDrift) { target = random(-EYES_RANGE, EYES_RANGE + 1); nextDrift = now + random(3000, 7000); }
      if (someone) { setMood(FOLLOWING); stillAngle = personAngle; stillSince = now; }
      break;
    case FOLLOWING:
      target = personAngle;
      glow = 40;
      if (fabs(personAngle - stillAngle) > 6) { stillAngle = personAngle; stillSince = now; }   // they moved
      if (!someone) setMood(IDLE);
      else if (now - stillSince > STARE_AFTER) setMood(STARING);
      break;
    case STARING:                                       // they stopped to look: blink, then glow
      target = personAngle;
      lid.write(t > 200 && t < 350 ? LID_SHUT : LID_OPEN);   // one slow blink
      glow = t < 400 ? 0 : min(255, (int)(40 + (t - 400) / 4));
      if (!someone) setMood(IDLE);
      else if (fabs(personAngle - stillAngle) > 10) { stillAngle = personAngle; stillSince = now; setMood(FOLLOWING); }
      break;
  }

  target = constrain(target, -EYES_RANGE, EYES_RANGE);
  eyeAngle += (target - eyeAngle) * (mood == IDLE ? 0.03 : 0.12);   // glide, don't jump
  eyes.write(EYES_CENTRE + eyeAngle);
  analogWrite(GLOW_PIN, glow);
  delay(20);
}
