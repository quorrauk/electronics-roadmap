// Measure a relay coil's inductance from how fast its current climbs.
// Board: Arduino Uno
// Pin 8 -> 220 ohm -> MOSFET gate. Source -> 10 ohm -> GND, with A0 on the source.

const int GATE = 8;
const float SUPPLY = 5.00;     // measure your Uno's 5V pin while the relay is on
const float SENSE = 10.0;      // measure this resistor
const float REF = 1.1;         // the Uno's internal reference, in volts
const int N = 250;
const unsigned int STEP_US = 100;
unsigned int reading[N];

float amps(float raw) { return raw / 1023.0 * REF / SENSE; }

void capture() {
  unsigned long next = micros();
  digitalWrite(GATE, HIGH);
  for (int i = 0; i < N; i++) {
    while ((long)(micros() - next) < 0) { }    // wait for the next 100 us tick
    reading[i] = analogRead(A0);
    next += STEP_US;
  }
  digitalWrite(GATE, LOW);
}

void report() {
  float last = 0;
  for (int i = N - 20; i < N; i++) last += reading[i];
  last /= 20;                                  // the settled reading
  if (last < 50) { Serial.println("Almost no current. Check the wiring."); return; }
  float target = last * 0.632, tau = 0;
  for (int i = 1; i < N; i++) {
    if (reading[i] >= target) {                // find where it crosses 63.2%
      float part = (target - reading[i - 1]) / (float)(reading[i] - reading[i - 1]);
      tau = (i - 1 + part) * STEP_US / 1e6;
      break;
    }
  }
  float r = SUPPLY / amps(last);               // everything in the loop
  Serial.println("ms,mA");
  for (int i = 0; i < N; i += 5) {
    Serial.print(i * STEP_US / 1000.0, 1); Serial.print(",");
    Serial.println(amps(reading[i]) * 1000, 1);
  }
  Serial.print("Final current: "); Serial.print(amps(last) * 1000, 1); Serial.println(" mA");
  Serial.print("Resistance in the loop: "); Serial.print(r, 1); Serial.println(" ohm");
  Serial.print("Time constant: "); Serial.print(tau * 1000, 2); Serial.println(" ms");
  Serial.print("Inductance: "); Serial.print(tau * r * 1000, 0); Serial.println(" mH");
}

void setup() {
  pinMode(GATE, OUTPUT);
  digitalWrite(GATE, LOW);
  Serial.begin(9600);
  analogReference(INTERNAL);                   // 1.1 V full scale, for a small voltage
  ADCSRA = (ADCSRA & 0xF8) | 0x05;             // ADC clock / 32: about 30 us a reading
  for (int i = 0; i < 10; i++) { analogRead(A0); delay(5); }   // let the reference settle
  Serial.println("Send any key to pulse the relay.");
}

void loop() {
  if (Serial.available()) {
    delay(20);
    while (Serial.available()) Serial.read();
    capture();
    report();
  }
}
