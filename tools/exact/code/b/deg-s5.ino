// Records 200 readings, 1 ms apart, and measures them: average, power, and whether they repeat.
// Board: Arduino Uno
// Light sensor (LDR) from 5V to A0, 10 k from A0 to GND.

const int N = 200;
int x[N];

void setup() { Serial.begin(115200); }

void loop() {
  unsigned long next = micros();
  long total = 0;
  for (int k = 0; k < N; k++) {
    while ((long)(micros() - next) < 0) { }
    next += 1000;
    x[k] = analogRead(A0);
    total += x[k];
  }
  float mean = (float)total / N, wobble = 0;
  for (int k = 0; k < N; k++) wobble += (x[k] - mean) * (x[k] - mean);
  wobble /= N;
  float best = 0;
  int lag = 0;
  bool apart = false;                               // wait until it no longer matches
  for (int shift = 1; shift < 60; shift++) {        // compare it with itself, a little later
    float same = 0;
    for (int k = 0; k + shift < N; k++) same += (x[k] - mean) * (x[k + shift] - mean);
    same /= (N - shift) * (wobble + 0.01);
    if (same < 0.1) apart = true;
    if (apart && same > best + 0.02) { best = same; lag = shift; }
  }
  Serial.print("mean ");      Serial.print(mean * 5 / 1023, 2);
  Serial.print(" V   ripple "); Serial.print(sqrt(wobble) * 5000 / 1023, 0);
  Serial.print(" mV   repeats "); Serial.print(best, 2);
  if (best > 0.5) { Serial.print(" after "); Serial.print(lag); Serial.print(" ms = "); Serial.print(1000.0 / lag, 0); Serial.print(" Hz"); }
  Serial.println();
  delay(500);
}
