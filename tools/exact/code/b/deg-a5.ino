// Weighs things with a load cell and an HX711, a 24-bit converter with its own low-noise amplifier.
// Board: Arduino Uno
// HX711: VCC to 5V, GND to GND, DT to pin 3, SCK to pin 2.
// Send t to set zero. Put a known weight on and send its grams, such as 100, to set the scale.

float zero = 0, perGram = 420;             // 420 suits Wokwi's 5 kg cell. Yours will differ.

long readOnce() {                          // 24 bits, highest first, then one more pulse for a gain of 128
  while (digitalRead(3)) { }               // it pulls DT low when a reading is ready
  long v = 0;
  noInterrupts();
  for (byte i = 0; i < 24; i++) {
    digitalWrite(2, HIGH); delayMicroseconds(1);
    v = v << 1 | digitalRead(3);
    digitalWrite(2, LOW); delayMicroseconds(1);
  }
  digitalWrite(2, HIGH); delayMicroseconds(1); digitalWrite(2, LOW);
  interrupts();
  return v & 0x800000 ? v - 0x1000000 : v;    // two's complement with 24 bits
}

float mean, spread;
void measure() {
  float sum = 0, squares = 0;
  long first = readOnce();
  for (byte i = 0; i < 10; i++) { float d = readOnce() - first; sum += d; squares += d * d; }
  mean = first + sum / 10;
  spread = sqrt(max(0.0, squares / 10 - sum * sum / 100));
}

void setup() {
  Serial.begin(115200);
  pinMode(2, OUTPUT); pinMode(3, INPUT);
  measure();
  zero = mean;
}

void loop() {
  measure();
  Serial.print((mean - zero) / perGram, 1); Serial.print(" g   (noise ");
  Serial.print(spread / fabs(perGram), 2); Serial.print(" g, raw "); Serial.print(mean, 0); Serial.println(")");
  if (Serial.available()) {
    if (Serial.peek() == 't') { zero = mean; Serial.println("Zero set"); }
    else {
      float grams = Serial.parseFloat();
      if (grams > 0) { perGram = (mean - zero) / grams; Serial.print("Scale set: "); Serial.print(perGram, 1); Serial.println(" counts a gram"); }
    }
    while (Serial.available()) Serial.read();
  }
}
