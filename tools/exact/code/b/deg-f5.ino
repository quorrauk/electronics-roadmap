// Measures an inductance by its ring. Kick the coil, let it swing with a known capacitor, and time the swings.
// Board: Arduino Uno
// Pin 13 through 180 ohm and a 1N4148 (stripe to the coil) to the top of the coil. 100 nF across the coil.
// Top of the coil through 1 k to pin 6. Bottom of the coil to GND, and pin 7 to GND.

const float C = 100e-9;             // your capacitor, in farads. Its tolerance goes straight into the result.

float period() {                    // in clock ticks of 62.5 ns. 0 if it doesn't ring
  unsigned int stamp[4];
  TCCR1A = 0; TCCR1B = bit(ICES1) | bit(CS10);        // count every clock tick, note the time of a rising edge
  ACSR = bit(ACIC);                                   // the comparator (pin 6 against 7) gives the signal
  digitalWrite(13, HIGH); delay(2);                   // fill the coil with current
  noInterrupts();
  PORTB &= ~bit(5);                                   // let go (pin 13, but fast)
  bool ok = true;
  for (int i = 0; i < 4 && ok; i++) {
    TIFR1 = bit(ICF1);
    unsigned int start = TCNT1;
    while (!(TIFR1 & bit(ICF1))) if (TCNT1 - start > 40000) { ok = false; break; }
    stamp[i] = ICR1;
  }
  interrupts();
  return ok ? (unsigned int)(stamp[3] - stamp[1]) / 2.0 : 0;    // two whole swings, after the first bump
}

void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
}

void loop() {
  float sum = 0; int good = 0;
  for (int i = 0; i < 50; i++) { float p = period(); if (p > 0) { sum += p; good++; } delay(5); }
  if (good < 40) Serial.println("It doesn't ring. Check the coil's ends: is the varnish off?");
  else {
    float t = sum / good / 16e6;
    float l = t * t / (4 * PI * PI * C);
    Serial.print(1 / t / 1000, 1); Serial.print(" kHz, so L = "); Serial.print(l * 1e6, 1); Serial.println(" uH");
  }
  delay(700);
}
