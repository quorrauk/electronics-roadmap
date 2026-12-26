// An analogue-to-digital converter from two resistors, a capacitor and one comparator: sigma-delta.
// Board: Arduino Uno. Input -> 100k -> N. Pin 8 -> 100k -> N. 100 nF from N to GND. N -> pin 7.
// 2.5 V reference: 5V -> 10k -> pin 6 -> 10k -> GND, and 100 nF from pin 6 to GND.

volatile unsigned int ones = 0, total = 0;
volatile unsigned int result = 0;
volatile bool ready = false;
unsigned int rounds = 16384;

ISR(TIMER2_COMPA_vect) {                      // 31,250 times a second, always on the same beat
  // ACO is 1 while pin 6 (2.5 V) is above pin 7 (the point N). Then N is too low: push it up
  if (ACSR & bit(ACO)) { PORTB |= bit(0); ones++; }
  else PORTB &= ~bit(0);
  if (++total >= rounds) { result = ones; ones = total = 0; ready = true; }
}

void setup() {
  Serial.begin(115200);
  pinMode(8, OUTPUT);
  DIDR1 = bit(AIN0D) | bit(AIN1D);            // pins 6 and 7 are only for the comparator now
  TCCR2A = bit(WGM21); TCCR2B = bit(CS21);    // 16 MHz / 8
  OCR2A = 63;                                 // / 64 = 31,250 Hz
  TIMSK2 = bit(OCIE2A);
  Serial.println("Type 256, 1024, 4096 or 16384: how many rounds for one result");
}

void loop() {
  if (ready) {
    noInterrupts(); unsigned int r = result, n = rounds; ready = false; interrupts();
    // On average N sits at 2.5 V, so the input and pin 8 pull equally: Vin = 5 V - the mean of pin 8
    float volts = 5.0 * (1.0 - (float)r / n);
    static byte line = 0;
    if (n >= 4096 || ++line % 16 == 0) { Serial.print(r); Serial.print(" of "); Serial.print(n); Serial.print("  =  "); Serial.print(volts, 4); Serial.print(" V   ("); Serial.print(5.0 / n * 1000, 2); Serial.println(" mV a step)"); }
  }
  if (Serial.available()) {
    long v = Serial.parseInt();
    if (v >= 64 && v <= 32768) { noInterrupts(); rounds = v; ones = total = 0; ready = false; interrupts(); }
  }
}
