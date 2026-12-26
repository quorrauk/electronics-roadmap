// Lets two linked RC circuits empty, and finds their slow time constant.
// Board: Arduino Uno
// Pin 8 -> 10k -> A (A0, 100 uF to GND) -> 10k -> B (A1, 100 uF to GND)

float volts(int pin) { return analogRead(pin) * 5.0 / 1023; }

void setup() {
  Serial.begin(115200);
  pinMode(8, OUTPUT);
}

void loop() {
  digitalWrite(8, HIGH);
  Serial.println("Filling for 20 s...");
  delay(20000);
  digitalWrite(8, LOW);
  unsigned long start = millis();
  float early = 0, late = 0;
  for (int k = 0; k <= 16; k++) {
    while (millis() - start < k * 500UL) { }
    float a = volts(A0), b = volts(A1);
    Serial.print(k * 0.5, 1); Serial.print(" s   A "); Serial.print(a, 3);
    Serial.print("   B ");    Serial.print(b, 3);
    Serial.print("   B/A ");  Serial.println(a > 0.02 ? b / a : 0, 2);
    if (k == 4) early = b;                    // 2 s: the fast pattern has died away
    if (k == 12) late = b;                    // 6 s
  }
  Serial.print("Slow time constant: ");
  Serial.print(4.0 / log(early / late), 2); Serial.println(" s");
}
