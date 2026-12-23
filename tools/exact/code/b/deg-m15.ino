// Tilt meter: the angle between two directions, from a dot product.
// Board: Arduino Uno
// MPU6050: VCC -> 5V, GND -> GND, SDA -> A4, SCL -> A5.

#include <Wire.h>

const int MPU = 0x68;
struct Vec { float x, y, z; };
Vec start;                                   // which way gravity pointed at power-up

float dot(Vec a, Vec b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
float size(Vec a) { return sqrt(dot(a, a)); }
Vec cross(Vec a, Vec b) {
  Vec c = { a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x };
  return c;
}

int16_t next16() {
  byte high = Wire.read();                   // the high byte comes first
  byte low = Wire.read();
  return (int16_t)((high << 8) | low);
}

Vec readG() {                                // average of 20 readings, in g
  Vec sum = {0, 0, 0};
  for (int i = 0; i < 20; i++) {
    Wire.beginTransmission(MPU);
    Wire.write(0x3B);                        // first acceleration register
    Wire.endTransmission(false);
    Wire.requestFrom(MPU, 6);
    sum.x += next16() / 16384.0;             // 16384 counts = 1 g on the 2 g range
    sum.y += next16() / 16384.0;
    sum.z += next16() / 16384.0;
    delay(5);
  }
  Vec mean = { sum.x / 20, sum.y / 20, sum.z / 20 };
  return mean;
}

void setup() {
  Serial.begin(115200);
  Wire.begin();
  Wire.beginTransmission(MPU);
  Wire.write(0x6B); Wire.write(0);           // wake it up
  if (Wire.endTransmission() != 0) {
    Serial.println("No MPU6050 found. Check SDA, SCL and power.");
    while (true) { }
  }
  delay(100);
  start = readG();
}

void loop() {
  Vec g = readG();
  float c = dot(g, start) / (size(g) * size(start));
  float tilt = acos(constrain(c, -1.0, 1.0)) * 180 / PI;
  Vec axis = cross(start, g);
  Serial.print("g = (");  Serial.print(g.x, 2);
  Serial.print(", ");     Serial.print(g.y, 2);
  Serial.print(", ");     Serial.print(g.z, 2);
  Serial.print(")  size "); Serial.print(size(g), 2);
  Serial.print("  tilt ");  Serial.print(tilt, 1);
  if (tilt > 3) {
    Serial.print("  mostly about ");
    Serial.print(fabs(axis.x) > fabs(axis.y) ? "x" : "y");
  }
  Serial.println();
  delay(400);
}
