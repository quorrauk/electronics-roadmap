// Learns your gestures while you wait: show each one five times, and it recognises them from then on.
// Board: XIAO ESP32-S3. MPU6050: VCC to 3V3, GND to GND, SDA to D4, SCL to D5. LED with 330 ohm on D2.
// Type 1, 2 or 3 to teach the next five gestures. 0 forgets everything.

#include <Wire.h>
#define SIMULATE 1                             // 1: pretend motion, for Wokwi. 0: the real sensor

const int MPU = 0x68, LAMP = D2;
const int STEPS = 15, D = STEPS * 3, ROOM = 30, K = 3;
int8_t known[ROOM][D]; uint8_t labels[ROOM]; int have = 0;
int teaching = 0, left_ = 0;
int pretendKind = 1;

void readMotion(float v[3]) {
  if (SIMULATE) {                              // every 3 s a gesture: 1 a circle, 2 a stab, 3 a shake
    static int last = -1; int turn = millis() / 3000;
    float t = (millis() % 3000) / 1000.0 - 1.5;
    if (turn != last) { last = turn; pretendKind = turn < 15 ? turn / 5 + 1 : random(1, 4); }
    v[0] = v[1] = 0; v[2] = 1;
    if (t > 0 && t < 0.75) {
      float w = 6.283 * t / 0.75;
      if (pretendKind == 1) { v[0] += sin(w); v[1] += cos(w); }
      if (pretendKind == 2) v[1] += 1.8 * exp(-sq((t - 0.3) * 9)) - exp(-sq((t - 0.48) * 9));
      if (pretendKind == 3) { v[0] += 0.9 * sin(4 * w); v[2] += 0.9 * sin(4 * w); }
    }
    for (int i = 0; i < 3; i++) v[i] += random(-80, 81) / 1000.0;
    return;
  }
  Wire.beginTransmission(MPU); Wire.write(0x3B); Wire.endTransmission(false);
  Wire.requestFrom(MPU, 6);
  for (int i = 0; i < 3; i++) { int hi = Wire.read(), lo = Wire.read(); v[i] = (int16_t)(hi << 8 | lo) / 8192.0; }
}

long far(const int8_t *a, const int8_t *b) { long s = 0; for (int i = 0; i < D; i++) { int d = a[i] - b[i]; s += (long)d * d; } return s; }

// The K nearest vote. Returns 0 if they don't agree, or if even the nearest one is far away.
int recognise(const int8_t *g) {
  long best[K]; int who[K];
  for (int k = 0; k < K; k++) { best[k] = 2000000000; who[k] = 0; }
  for (int i = 0; i < have; i++) {
    long d = far(g, known[i]);
    for (int k = 0; k < K; k++) if (d < best[k]) {
      for (int j = K - 1; j > k; j--) { best[j] = best[j - 1]; who[j] = who[j - 1]; }
      best[k] = d; who[k] = labels[i]; break;
    }
  }
  if (sqrt(best[0] / (float)D) > 22) return 0;            // on average more than 0.7 g off: that's nothing I know
  int votes[4] = {0};
  for (int k = 0; k < K; k++) votes[who[k]]++;
  for (int l = 1; l < 4; l++) if (votes[l] * 2 > K) return l;
  return 0;
}

void setup() {
  Serial.begin(115200);
  pinMode(LAMP, OUTPUT);
  if (!SIMULATE) {
    Wire.begin();
    Wire.beginTransmission(MPU); Wire.write(0x6B); Wire.write(0); Wire.endTransmission();
    Wire.beginTransmission(MPU); Wire.write(0x1C); Wire.write(0x08); Wire.endTransmission();
  }
  Serial.println("Type 1, 2 or 3, then make that gesture five times.");
}

void loop() {
  if (SIMULATE && left_ == 0 && have < 15) { teaching = have / 5 + 1; left_ = 5; Serial.printf("(pretend) teaching %d\n", teaching); }
  if (Serial.available()) {
    char c = Serial.read();
    if (c >= '1' && c <= '3') { teaching = c - '0'; left_ = 5; Serial.printf("show me %d, five times\n", teaching); }
    if (c == '0') { have = 0; Serial.println("forgotten"); }
  }
  static float rest[3] = {0, 0, 1};                        // where “down” is right now
  float v[3]; readMotion(v);
  float moved = 0;
  for (int i = 0; i < 3; i++) moved += sq(v[i] - rest[i]);
  if (moved < sq(0.35)) { for (int i = 0; i < 3; i++) rest[i] += (v[i] - rest[i]) * 0.1; delay(10); return; }

  int8_t g[D]; unsigned long next = millis();              // 15 points in 0.75 s
  for (int s = 0; s < STEPS; s++) {
    float sum[3] = {0, 0, 0};
    for (int k = 0; k < 5; k++) { readMotion(v); for (int i = 0; i < 3; i++) sum[i] += v[i] - rest[i]; next += 10; while ((long)(millis() - next) < 0) delay(1); }
    for (int i = 0; i < 3; i++) g[s * 3 + i] = constrain(sum[i] / 5 * 32, -127, 127);          // 32 steps for each g
  }
  if (left_ > 0) {
    if (have < ROOM) { memcpy(known[have], g, D); labels[have++] = teaching; }
    left_--;
    Serial.printf("learnt %d (%d to go)\n", teaching, left_);
  } else if (have >= K) {
    int r = recognise(g);
    if (r) Serial.printf("that's %d\n", r); else Serial.println("don't know that one");
    for (int i = 0; i < r; i++) { digitalWrite(LAMP, HIGH); delay(120); digitalWrite(LAMP, LOW); delay(120); }
    if (SIMULATE) Serial.printf("   (it was %d)\n", pretendKind);
  }
  delay(400);
}
