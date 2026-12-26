// Three buses at once, for a logic analyser. In Wokwi, it writes a file that PulseView can open.
// Board: Arduino Uno. MPU6050: SDA to A4, SCL to A5. Analyser: D0 to TX(1), D1 to A4, D2 to A5, D3 to 13, D4 to 11, D5 to 10.

#include <Wire.h>
#include <SPI.h>

int ask(byte address, byte reg) {                // returns the byte, or -1 if nobody says “yes”
  Wire.beginTransmission(address);
  Wire.write(reg);
  if (Wire.endTransmission(false) != 0) { Wire.endTransmission(); return -1; }
  Wire.requestFrom(address, (byte)1);
  return Wire.available() ? Wire.read() : -1;
}

void setup() {
  Serial.begin(9600);
  Wire.begin();
  pinMode(10, OUTPUT); digitalWrite(10, HIGH);
  SPI.begin();
}

void loop() {
  Serial.print('A');                             // UART: 0x41
  Serial.flush();
  delay(2);
  int who = ask(0x68, 0x75);                     // I2C: “who are you?” An MPU6050 answers 0x68
  delay(2);
  int nobody = ask(0x23, 0x00);                  // and an address where nobody lives
  delay(2);
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));
  digitalWrite(10, LOW); SPI.transfer(0xA5); digitalWrite(10, HIGH);
  SPI.endTransaction();
  Serial.print(" who="); Serial.print(who, HEX); Serial.print(" nobody="); Serial.println(nobody);
  delay(1000);
}
