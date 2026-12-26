// Samples its own tone at 1,000 readings a second. A fast tone comes out as a slow one.
// Board: Arduino Uno
// Pin 3 -> A0 with one wire.

const int TONES[6] = {40, 210, 490, 790, 960, 1040};     // hertz
const int N = 500;                                       // half a second
byte x[N];

void setup() { Serial.begin(115200); }

void loop() {
  for (byte t = 0; t < 6; t++) {
    tone(3, TONES[t]);
    delay(100);
    unsigned long next = micros();
    for (int k = 0; k < N; k++) {
      while ((long)(micros() - next) < 0) { }
      next += 1000;
      x[k] = analogRead(A0) > 512;
    }
    int rises = 0;
    for (int k = 1; k < N; k++) if (x[k] && !x[k - 1]) rises++;
    Serial.print("sent ");       Serial.print(TONES[t]);
    Serial.print(" Hz, looks like "); Serial.print(rises * 1000.0 / N, 0);
    Serial.print(" Hz   ");
    for (int k = 0; k < 60; k++) Serial.print(x[k] ? '#' : '_');
    Serial.println();
  }
  noTone(3);
  Serial.println();
  delay(3000);
}
