// Type a number from -128 to 127 and see its eight bits on LEDs.
// Board: Arduino Uno
// LEDs on pins 9 (the sign bit, worth -128) down to 2 (worth 1), each with a 220 ohm resistor.

const int LOWEST = 2;                 // bit 0 is on pin 2, bit 7 on pin 9
const int BITS = 8;

void show(byte pattern) {
  for (int b = 0; b < BITS; b++) digitalWrite(LOWEST + b, bitRead(pattern, b));
}

void explain(int typed) {
  int8_t value = typed;               // squeeze it into 8 bits, signed
  byte pattern = value;               // the very same bits, read as unsigned
  show(pattern);
  Serial.print(typed);  Serial.print(" -> ");
  for (int b = BITS - 1; b >= 0; b--) Serial.print(bitRead(pattern, b));
  Serial.print("  signed ");    Serial.print(value);
  Serial.print("  unsigned ");  Serial.print(pattern);
  if (value != typed) Serial.print("  <- it didn't fit!");
  Serial.println();
}

void setup() {
  for (int b = 0; b < BITS; b++) pinMode(LOWEST + b, OUTPUT);
  Serial.begin(115200);
  Serial.println("Type a number and press Enter. Try 5, then -5.");
  const int demo[] = {5, -5, 127, -128, -1, 128, 200};
  for (int i = 0; i < 7; i++) explain(demo[i]);
}

void loop() {
  if (Serial.available()) {
    int typed = Serial.parseInt();
    delay(10);
    while (Serial.available()) Serial.read();   // throw away the Enter
    explain(typed);
  }
}
