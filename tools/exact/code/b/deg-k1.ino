// Records gestures with their labels, as lines that you can paste into a file.
// Board: XIAO ESP32-S3. MPU6050: VCC to 3V3, GND to GND, SDA to D4, SCL to D5.
// Type a person and a label, for example "2 wave". Then make the gesture. Each one starts by itself.

#include <Wire.h>
#define SIMULATE 1                             // 1: pretend motion, for Wokwi. 0: the real sensor

const int MPU = 0x68;
const int POINTS = 50;                         // one second
int person = 1, count = 0;
char label[12] = "wave";

void readMotion(float v[3]) {
  if (SIMULATE) {
    float t = millis() / 1000.0; bool busy = fmod(t, 4) > 2.5 && fmod(t, 4) < 3.6;
    v[0] = (busy ? 0.9 * sin(6.28 * 3 * t) : 0) + random(-50, 51) / 1000.0;
    v[1] = random(-50, 51) / 1000.0; v[2] = 1 + random(-50, 51) / 1000.0;
    return;
  }
  Wire.beginTransmission(MPU); Wire.write(0x3B); Wire.endTransmission(false);
  Wire.requestFrom(MPU, 6);
  for (int i = 0; i < 3; i++) { int hi = Wire.read(), lo = Wire.read(); v[i] = (int16_t)(hi << 8 | lo) / 8192.0; }   // in g
}

void setup() {
  Serial.begin(115200);
  if (!SIMULATE) {
    Wire.begin();
    Wire.beginTransmission(MPU); Wire.write(0x6B); Wire.write(0); Wire.endTransmission();        // wake up
    Wire.beginTransmission(MPU); Wire.write(0x1C); Wire.write(0x08); Wire.endTransmission();     // up to 4 g
  }
  Serial.println("person,label,number, then 50 times x y z");
}

void loop() {
  if (Serial.available()) {
    String line = Serial.readStringUntil('\n'); line.trim();
    int space = line.indexOf(' ');
    if (space > 0) { person = line.substring(0, space).toInt(); line.substring(space + 1).toCharArray(label, sizeof label); count = 0; }
    Serial.printf("# now recording person %d, %s\n", person, label);
  }
  float v[3]; readMotion(v);
  float size = sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
  delay(20);
  if (fabs(size - 1) < 0.3 && fabs(v[0]) < 0.4) return;           // resting: about 1 g, whichever way it points
  Serial.printf("%d,%s,%d", person, label, ++count);
  unsigned long next = millis();
  for (int n = 0; n < POINTS; n++) {
    readMotion(v);
    Serial.printf(",%.2f,%.2f,%.2f", v[0], v[1], v[2]);
    next += 20;
    while ((long)(millis() - next) < 0) delay(1);
  }
  Serial.println();
  delay(800);                                                      // so that you can get back to rest
}
