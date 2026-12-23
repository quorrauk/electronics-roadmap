// Harmonic finder: how much of each sine is hidden in a wave?
// Board: Arduino Uno
// Pin 8 makes a 10 Hz wave. A0 listens to it.

const int DRIVE = 8;
const float SUPPLY = 5.00;           // measure your Uno's 5V pin
const int N = 64;                    // readings in each wave
const int HIGH_STEPS = 32;           // 32 of 64 = half on, half off
const int WAVES = 10;                // waves to average
const unsigned long TICK = 1562;     // microseconds, so one wave is 100 ms
long total[N];

void waitUntil(unsigned long t) { while ((long)(micros() - t) < 0) { } }

void setup() {
  pinMode(DRIVE, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  for (int k = 0; k < N; k++) total[k] = 0;
  unsigned long next = micros() + TICK;
  for (int w = -2; w < WAVES; w++) {             // two waves to settle first
    for (int k = 0; k < N; k++) {
      waitUntil(next);
      digitalWrite(DRIVE, k < HIGH_STEPS ? HIGH : LOW);
      waitUntil(next + TICK / 2);
      int a = analogRead(A0);
      if (w >= 0) total[k] += a;
      next += TICK;
    }
  }
  Serial.println("harmonic, volts, square wave predicts");
  for (int n = 1; n <= 9; n++) {
    float re = 0, im = 0;
    for (int k = 0; k < N; k++) {
      float volts = total[k] * SUPPLY / 1023.0 / WAVES;
      float angle = 2 * PI * n * (k + 0.5) / N;
      re += volts * cos(angle);
      im += volts * sin(angle);
    }
    float size = 2 * sqrt(re * re + im * im) / N;
    Serial.print(n);        Serial.print(", ");
    Serial.print(size, 3);  Serial.print(", ");
    Serial.println(n % 2 ? 2 * SUPPLY / (PI * n) : 0.0, 3);
  }
  Serial.println();
  delay(5000);
}
