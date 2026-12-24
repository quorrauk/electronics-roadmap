// AM over light: sends a 50 Hz tone on a 500 Hz carrier through an LED, and receives it.
// Board: Arduino Uno
// Pin 9 -> 220 ohm -> LED -> GND.  Phototransistor: collector to 5V, emitter to A0, 10 k from A0 to GND.

const int N = 400;                     // samples in one go
const unsigned long STEP_US = 250;     // 4,000 samples a second
const int CARRIER = 500, TONE = 50;    // hertz
const float DEPTH = 0.5;
int samples[N];
byte light[80];                        // one full pattern: 80 samples = 20 ms

float sizeAt(int hertz) {
  float c = 0, s = 0;
  for (int k = 0; k < N; k++) {
    float angle = 2 * PI * ((long)hertz * k % 4000) / 4000.0;
    c += samples[k] * cos(angle);
    s += samples[k] * sin(angle);
  }
  return 2 * sqrt(c * c + s * s) / N;
}

void setup() {
  Serial.begin(115200);
  pinMode(9, OUTPUT);
  TCCR1A = _BV(COM1A1) | _BV(WGM10);   // fast 8-bit PWM on pin 9...
  TCCR1B = _BV(WGM12) | _BV(CS10);     // ...at 62.5 kHz, far too fast for the receiver to see
  for (int k = 0; k < 80; k++) {
    float tone = 1 + DEPTH * sin(2 * PI * TONE * k / 4000.0);
    light[k] = 128 + 80 * tone * sin(2 * PI * CARRIER * k / 4000.0);
  }
}

void loop() {
  unsigned long next = micros();
  for (int k = -80; k < N; k++) {      // 80 samples to settle, then record
    while ((long)(micros() - next) < 0) { }
    next += STEP_US;
    OCR1A = light[(k + 80) % 80];
    int reading = analogRead(A0);
    if (k >= 0) samples[k] = reading;
  }
  float carrier = sizeAt(CARRIER), low = sizeAt(CARRIER - TONE), high = sizeAt(CARRIER + TONE);
  Serial.print("450 Hz: ");         Serial.print(low, 1);
  Serial.print("   500 Hz: ");      Serial.print(carrier, 1);
  Serial.print("   550 Hz: ");      Serial.print(high, 1);
  Serial.print("   depth: ");       Serial.println(carrier > 2 ? (low + high) / carrier : 0, 2);
  delay(1000);
}
