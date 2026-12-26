// An air monitor that tells you how often the air changes. Talks to the SCD40/SCD41 without a library.
// Board: XIAO ESP32-S3. Sensor: 3V3, GND, SDA to D4, SCL to D5. Lamp with 330 ohm on D2.
#include <Wire.h>
const bool PRETEND = true;                        // true: a room that airs out, one minute in each second. false: the sensor
const byte ADDRESS = 0x62;
const float OUTSIDE = 425;

byte crc8(const byte* d, int n) {                 // the sensor sends a check byte after every two bytes
  byte c = 0xFF;
  for (int i = 0; i < n; i++) {
    c ^= d[i];
    for (int b = 0; b < 8; b++) c = c & 0x80 ? (c << 1) ^ 0x31 : c << 1;
  }
  return c;
}

void command(uint16_t c) { Wire.beginTransmission(ADDRESS); Wire.write(c >> 8); Wire.write(c & 255); Wire.endTransmission(); }

bool readSensor(float& co2, float& temperature, float& humidity) {
  byte d[9];
  if (PRETEND) {                                  // the same nine bytes that a sensor would send
    static float t = 0; t++;
    uint16_t raw[3] = { (uint16_t)(OUTSIDE + 1375 * exp(-1.6 * t / 60) + random(-10, 11)), 25200, 32100 };
    for (int i = 0; i < 3; i++) { d[3 * i] = raw[i] >> 8; d[3 * i + 1] = raw[i] & 255; d[3 * i + 2] = crc8(d + 3 * i, 2); }
    if ((int)t % 25 == 0) d[1] ^= 4;              // now and then, noise on the wire
  } else {
    command(0xE4B8); delay(1);                    // is there something new?
    if (Wire.requestFrom(ADDRESS, (byte)3) != 3) return false;
    int ready = Wire.read() << 8 | Wire.read(); Wire.read();
    if (!(ready & 0x7FF)) return false;
    command(0xEC05); delay(1);                    // then give it to me
    if (Wire.requestFrom(ADDRESS, (byte)9) != 9) return false;
    for (byte& b : d) b = Wire.read();
  }
  for (int i = 0; i < 9; i += 3) if (crc8(d + i, 2) != d[i + 2]) { Serial.println("a check byte is wrong: thrown away"); return false; }
  co2 = d[0] << 8 | d[1];
  temperature = -45 + 175.0 * (d[3] << 8 | d[4]) / 65535;
  humidity = 100.0 * (d[6] << 8 | d[7]) / 65535;
  return true;
}

const int KEEP = 12;                              // the last twelve readings
float level[KEEP], when_[KEEP]; int count = 0;

float changesAnHour() {                           // the slope of ln(c - OUTSIDE) over the time in hours
  float mt = 0, my = 0, up = 0, down = 0;
  for (int i = 0; i < KEEP; i++) { mt += when_[i] / KEEP; my += log(max(level[i] - OUTSIDE, 10.0f)) / KEEP; }
  for (int i = 0; i < KEEP; i++) { up += (when_[i] - mt) * (log(max(level[i] - OUTSIDE, 10.0f)) - my); down += (when_[i] - mt) * (when_[i] - mt); }
  return -up / down;
}

void setup() {
  Serial.begin(115200); pinMode(D2, OUTPUT); Wire.begin(); delay(1000);
  if (!PRETEND) { command(0x3F86); delay(500); command(0x21B1); }           // stop, and measure every 5 s
}

void loop() {
  float c, t, h; static int minute = 0; minute++;
  if (readSensor(c, t, h)) {
    float hours = PRETEND ? minute / 60.0 : millis() / 3.6e6;
    for (int i = 1; i < KEEP; i++) { level[i - 1] = level[i]; when_[i - 1] = when_[i]; }
    level[KEEP - 1] = c; when_[KEEP - 1] = hours; count++;
    digitalWrite(D2, c > 1000);
    Serial.printf("%5.0f ppm  %.1f C  %.0f %%", c, t, h);
    if (count >= KEEP && level[0] - c > 60) Serial.printf("   the air changes %.1f times an hour", changesAnHour());
    Serial.println();
  }
  delay(PRETEND ? 1000 : 5000);
}
