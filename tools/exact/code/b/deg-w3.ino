// A light link that counts its own mistakes. Move the LED away and see where it starts to fail.
// Board: Arduino Uno
// LED with 220 ohm on pin 8, pointing at a phototransistor: collector to 5V, emitter to A0, 10 k from A0 to GND.

const int BITS = 1000;
unsigned int code = 1;
bool nextBit() {                             // looks random, but always the same list
  bool out = (code ^ code >> 1) & 1;
  code = code >> 1 | (unsigned int)out << 14;
  return out;
}

void setup() { Serial.begin(115200); pinMode(8, OUTPUT); }

void loop() {
  // 1. What do a 1 and a 0 look like here?
  float on = 0, off = 0, spread = 0;
  for (int k = 0; k < 100; k++) {
    digitalWrite(8, HIGH); delay(1); int a = analogRead(A0);
    digitalWrite(8, LOW);  delay(1); int b = analogRead(A0);
    on += a / 100.0; off += b / 100.0;
    spread += (float)(a - b) * (a - b) / 100;
  }
  float gap = on - off;
  float noise = sqrt(max(0.01, (spread - gap * gap) / 2));
  float middle = (on + off) / 2;

  // 2. Send bits, read each one once, and count the mistakes.
  int wrong = 0;
  for (int k = 0; k < BITS; k++) {
    bool sent = nextBit();
    digitalWrite(8, sent);
    delay(1);
    if ((analogRead(A0) > middle) != sent) wrong++;
  }
  digitalWrite(8, LOW);
  Serial.print("gap "); Serial.print(gap, 1);
  Serial.print(" steps, noise "); Serial.print(noise, 1);
  Serial.print(", gap/noise "); Serial.print(gap / noise, 1);
  Serial.print("   wrong: "); Serial.print(wrong); Serial.print(" of "); Serial.print(BITS);
  Serial.println(wrong == 0 ? "" : wrong < 10 ? "   starting to fail" : "   FAILS");
}
