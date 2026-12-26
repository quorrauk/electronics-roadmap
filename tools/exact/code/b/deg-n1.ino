// Tests how random the lowest bit of a noisy reading is.
// Board: Arduino Uno
// Nothing on A0 but a 10 cm wire in the air.

const int N = 4000;

void test(bool evenOut) {
  long ones = 0, changes = 0;
  bool last = false;
  int count = 0;
  long tries = 0;
  while (count < N && tries < 40000L) {
    bool bit = analogRead(A0) & 1;
    delayMicroseconds(130);
    tries++;
    if (evenOut) {                      // take two, keep the first only if they differ
      bool second = analogRead(A0) & 1;
      delayMicroseconds(130);
      if (bit == second) continue;
    }
    ones += bit;
    if (count > 0 && bit != last) changes++;
    last = bit;
    count++;
  }
  float half = count / 2.0, spread = sqrt(count) / 2;
  Serial.print(evenOut ? "evened out: " : "as it comes: ");
  Serial.print(count);                          Serial.print(" bits, ones ");
  Serial.print(100.0 * ones / count, 1);        Serial.print("%, score ");
  Serial.print((ones - half) / spread, 1);      Serial.print(", changes score ");
  Serial.println((changes - half) / spread, 1);
}

void setup() { Serial.begin(115200); }

void loop() {
  test(false);
  test(true);
  Serial.println();
}
