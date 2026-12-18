// Ghost meter: a handheld "paranormal" detector that really measures the magnetic field around it. Wave it
// near a fridge magnet, a speaker or mains cable and the needle swings, the LED bar climbs and it clicks
// faster, like a Geiger counter.
// Board: XIAO ESP32-S3 or C6. Library: ESP32Servo. Sensor: QMC5883L magnetometer (GY-271 board), read
// directly over I2C, so no extra library. Online: a knob stands in for the magnetic field.
#define ONLINE_PROTOTYPE 1
#include <Wire.h>
#include <ESP32Servo.h>

const int BAR[] = { D0, D1, D2, D3, D6, D7 };   // 6 LEDs: green, green, yellow, yellow, red, red
const int NEEDLE = D8, CLICK = D9, KNOB = D10;   // NEEDLE: the servo that raises the wings; D4/D5 are kept for I2C
Servo needle;
const uint8_t QMC = 0x0D;
float baseline = 0;                 // the Earth's own field where you switched it on, ignored

#if !ONLINE_PROTOTYPE
void qmcStart() {
  Wire.beginTransmission(QMC); Wire.write(0x0B); Wire.write(0x01); Wire.endTransmission();   // set/reset period
  Wire.beginTransmission(QMC); Wire.write(0x09); Wire.write(0x1D); Wire.endTransmission();   // continuous, 200 Hz, 8 gauss
}
#endif

// Field strength in microtesla (the Earth's field is about 50 uT in the UK)
float field() {
#if ONLINE_PROTOTYPE
  return 50 + analogRead(KNOB) / 4095.0 * 400;
#else
  Wire.beginTransmission(QMC); Wire.write(0x00); Wire.endTransmission();
  Wire.requestFrom(QMC, (uint8_t)6);
  int16_t x = Wire.read() | Wire.read() << 8, y = Wire.read() | Wire.read() << 8, z = Wire.read() | Wire.read() << 8;
  // At the 8 gauss range, 3000 counts = 1 gauss = 100 uT
  return sqrt((float)x * x + (float)y * y + (float)z * z) / 30.0;
#endif
}

void setup() {
  Serial.begin(115200);
  for (int p : BAR) pinMode(p, OUTPUT);
  pinMode(CLICK, OUTPUT);
  needle.attach(NEEDLE, 500, 2500);
  Wire.begin();
#if !ONLINE_PROTOTYPE
  qmcStart(); delay(50);
#endif
  for (int i = 0; i < 20; i++) { baseline += field(); delay(10); }   // average 20 readings: the "zero"
  baseline /= 20;
  Serial.printf("Baseline %.0f uT\n", baseline);
}

unsigned long nextClick = 0;
float level = 0;
void loop() {
  float extra = fabs(field() - baseline);                 // only the change matters
  // A log scale: 5 uT and 500 uT both need to show. log10(1 + x) squashes big numbers.
  float k = constrain(log10(1 + extra) / 2.7, 0, 1);      // 0..1 (2.7 = log10 of about 500)
  level += (k - level) * 0.3;
  needle.write(20 + level * 140);                         // the wings rise as the level rises
  for (int i = 0; i < 6; i++) digitalWrite(BAR[i], level * 6 > i);
  if (level > 0.08 && millis() > nextClick) {             // Geiger clicks: more often when stronger, a bit random
    digitalWrite(CLICK, HIGH); delayMicroseconds(800); digitalWrite(CLICK, LOW);
    nextClick = millis() + random(20, 60) + (1 - level) * 600;
  }
  static unsigned long lastPrint = 0;
  if (millis() - lastPrint > 500) { lastPrint = millis(); Serial.printf("Field change %.0f uT  level %.0f%%\n", extra, level * 100); }
  delay(5);
}
