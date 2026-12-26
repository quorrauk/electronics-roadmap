// A 4-bit converter from resistors: first out (a staircase), then in (by guessing, highest bit first).
// Board: Arduino Uno
// R-2R ladder: b0 pin 8, b1 pin 9, b2 pin 10, b3 pin 11. Ladder output to pin 7 (AIN1) and to A1.
// The unknown voltage, from a 10 k potentiometer, goes to pin 6 (AIN0) and to A0.

void put(byte code) {                       // 0 to 15 onto the ladder
  for (byte b = 0; b < 4; b++) digitalWrite(8 + b, code >> b & 1);
  delayMicroseconds(50);                    // let it settle
}

bool unknownIsHigher() { return ACSR & (1 << ACO); }   // the Uno's comparator: is pin 6 above pin 7?

byte convert(bool show) {
  byte code = 0;
  for (int b = 3; b >= 0; b--) {
    byte guess = code | 1 << b;             // would this bit be too much?
    put(guess);
    bool keep = unknownIsHigher();
    if (keep) code = guess;
    if (show) { Serial.print("  try "); Serial.print(guess); Serial.print(keep ? ": keep" : ": too big"); }
  }
  return code;
}

void setup() {
  Serial.begin(115200);
  for (byte b = 0; b < 4; b++) pinMode(8 + b, OUTPUT);
  Serial.println("code  volts   ideal   off by (steps)");
  for (byte c = 0; c < 16; c++) {
    put(c);
    delay(2);
    float v = analogRead(A1) * 5.0 / 1023, ideal = c * 5.0 / 16;
    Serial.print(c); Serial.print("\t"); Serial.print(v, 3); Serial.print("\t");
    Serial.print(ideal, 3); Serial.print("\t"); Serial.println((v - ideal) / (5.0 / 16), 2);
  }
}

void loop() {
  byte code = convert(true);
  Serial.print("  = "); Serial.print(code);
  Serial.print(", so "); Serial.print(code * 5.0 / 16, 2); Serial.print(" to ");
  Serial.print((code + 1) * 5.0 / 16, 2); Serial.print(" V.  The Uno's own converter: ");
  Serial.println(analogRead(A0) * 5.0 / 1023, 2);
  delay(1000);
}
