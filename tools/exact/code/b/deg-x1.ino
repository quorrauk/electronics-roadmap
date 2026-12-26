// Straight from the datasheet: temperature and tilt from an MPU6050, without any library.
// Board: Arduino Uno. MPU6050: VCC to 5V, GND to GND, SDA to A4, SCL to A5. All numbers come from its register map.
#include <Wire.h>
const byte ADDRESS = 0x68;                        // when the pin AD0 is at 0

void writeRegister(byte r, byte v) { Wire.beginTransmission(ADDRESS); Wire.write(r); Wire.write(v); Wire.endTransmission(); }
int readTwo(byte r) {                             // two bytes, the high one first
  Wire.beginTransmission(ADDRESS); Wire.write(r); Wire.endTransmission(false);
  Wire.requestFrom(ADDRESS, (byte)2);
  int high = Wire.read(), low = Wire.read();
  return (high << 8) | low;
}

void setup() {
  Serial.begin(9600); Wire.begin();
  Serial.print("Who am I (register 0x75): 0x"); Serial.println(readTwo(0x75) >> 8 & 0xFF, HEX);
  writeRegister(0x6B, 0);
  delay(100);
}

void loop() {
  int t = readTwo(0x41), z = readTwo(0x3F);
  float celsius = t / 340.0 + 36.53;
  float g = z / 16384.0;
  Serial.print(celsius, 1); Serial.print(" C   up and down: "); Serial.print(g, 2); Serial.println(" g");
  delay(500);
}
