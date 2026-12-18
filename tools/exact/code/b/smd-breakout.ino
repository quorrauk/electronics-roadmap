// SHT40 breakout test: finds your board on the I2C bus, checks its serial number, then reads it every second.
// Board: XIAO ESP32-S3 (any ESP32 or Arduino works). No library needed: it talks to the SHT40 directly,
// so you can see exactly what goes over the wires (that's the datasheet in action).
#include <Wire.h>

const uint8_t SHT40_ADDR = 0x44;   // from the datasheet (0x45 for the SHT40-BD1B variant)

// The SHT40 adds a CRC-8 check byte after every 2 data bytes. This is the datasheet's recipe
// (polynomial 0x31, start value 0xFF). If our sum doesn't match theirs, a bit got corrupted on the way.
uint8_t crc8(const uint8_t *data, int len) {
  uint8_t crc = 0xFF;
  for (int i = 0; i < len; i++) {
    crc ^= data[i];
    for (int b = 0; b < 8; b++) crc = (crc & 0x80) ? (crc << 1) ^ 0x31 : crc << 1;
  }
  return crc;
}

// Send one command byte, wait, then read 6 bytes back: [data, data, crc, data, data, crc].
bool command(uint8_t cmd, int waitMs, uint8_t out[6]) {
  Wire.beginTransmission(SHT40_ADDR);
  Wire.write(cmd);
  if (Wire.endTransmission() != 0) return false;     // nobody answered at that address
  delay(waitMs);
  if (Wire.requestFrom(SHT40_ADDR, (uint8_t)6) != 6) return false;
  for (int i = 0; i < 6; i++) out[i] = Wire.read();
  return crc8(out, 2) == out[2] && crc8(out + 3, 2) == out[5];
}

void scan() {
  Serial.print("I2C devices found:");
  for (uint8_t a = 1; a < 127; a++) {
    Wire.beginTransmission(a);
    if (Wire.endTransmission() == 0) Serial.printf(" 0x%02X", a);
  }
  Serial.println();
}

void setup() {
  Serial.begin(115200);
  delay(1000);
  Wire.begin();                       // XIAO: SDA = D4, SCL = D5 (Qwiic/STEMMA cable: blue = SDA, yellow = SCL)
  scan();
  uint8_t b[6];
  if (command(0x89, 1, b))            // 0x89 = read serial number
    Serial.printf("SHT40 found, serial number %02X%02X%02X%02X. Your board works!\n", b[0], b[1], b[3], b[4]);
  else
    Serial.println("No SHT40 answer: check the solder joints on the sensor and the connector, and the 3.3 V rail.");
}

void loop() {
  uint8_t b[6];
  if (command(0xFD, 10, b)) {         // 0xFD = measure, high precision (takes up to 8.3 ms)
    uint16_t rawT = (b[0] << 8) | b[1], rawH = (b[3] << 8) | b[4];
    float t = -45 + 175.0 * rawT / 65535;          // conversion formulas from the datasheet
    float h = constrain(-6 + 125.0 * rawH / 65535, 0, 100);
    Serial.printf("%.2f C  %.1f %%RH\n", t, h);
  } else {
    Serial.println("Read failed (no answer or CRC mismatch)");
  }
  delay(1000);
}
