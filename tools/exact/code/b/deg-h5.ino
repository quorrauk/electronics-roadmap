// A capacitor and two switches that behave like a resistor. The Uno drives the switches and checks the value.
// Board: Arduino Uno. Chip: CD4066. See the page for the wiring. Pin 8 closes switch A, pin 9 closes switch B.

const float C1 = 10e-9;               // the small capacitor (103)
const float C2 = 1e-6;                // the big one (105)
const float FULL = 1023;

void swing(unsigned int half) {       // one full swing: 5 V side, then output side
  PORTB |= bit(0);                    // pin 8 high: C1 fills
  delayMicroseconds(half - 5);
  PORTB &= ~bit(0);
  delayMicroseconds(5);               // both open. They must never be closed together
  PORTB |= bit(1);                    // pin 9 high: C1 empties into C2
  delayMicroseconds(half - 5);
  PORTB &= ~bit(1);
  delayMicroseconds(5);
}

void setup() {
  Serial.begin(115200);
  pinMode(8, OUTPUT); pinMode(9, OUTPUT);
}

void loop() {
  const unsigned int HALVES[] = {1000, 500, 250, 100};     // 500 Hz, 1, 2 and 5 kHz
  for (int i = 0; i < 4; i++) {
    pinMode(A0, OUTPUT); digitalWrite(A0, LOW); delay(100); pinMode(A0, INPUT);   // empty C2
    unsigned long n = 0, t0 = micros();
    while (n % 8 || analogRead(A0) < FULL * 0.632) { swing(HALVES[i]); n++; }     // look once in 8 swings
    float seconds = (micros() - t0) / 1e6;
    float f = n / seconds;
    Serial.print(f, 0); Serial.print(" Hz: 63% after "); Serial.print(n); Serial.print(" swings, ");
    Serial.print(seconds * 1000, 0); Serial.print(" ms.  R = t / C2 = "); Serial.print(seconds / C2 / 1000, 1);
    Serial.print(" k,  1 / (f C1) = "); Serial.print(1 / (f * C1) / 1000, 1); Serial.println(" k");
  }
  Serial.println();
  delay(3000);
}
