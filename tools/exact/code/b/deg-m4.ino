// Phase meter: find an RC filter's complex number, H, at five frequencies.
// Board: Arduino Uno
// Pin 8 -> 10 k -> A1, with 1 uF from A1 to GND. A0 joins pin 8 directly.

const int DRIVE = 8;
const float R = 10000.0;             // ohms
const float C = 0.000001;            // farads (1 uF)
const int N = 32;                    // readings in each wave
const int WAVES = 16;                // waves to average
const float A1_LATE = 0.000112;      // A1 is read one conversion (112 us) after A0
const float freqs[] = {5, 10, 15.92, 30, 60};

void waitUntil(unsigned long t) { while ((long)(micros() - t) < 0) { } }

void measure(float f) {
  float inRe = 0, inIm = 0, outRe = 0, outIm = 0;
  unsigned long tick = 1000000.0 / f / N;      // microseconds per step
  f = 1000000.0 / ((float)tick * N);           // the exact frequency we get
  unsigned long next = micros() + tick;
  for (int w = -4; w < WAVES; w++) {           // the first 4 waves let it settle
    for (int k = 0; k < N; k++) {
      waitUntil(next);
      digitalWrite(DRIVE, k < N / 2 ? HIGH : LOW);
      waitUntil(next + tick / 2);              // read halfway between ticks
      int a = analogRead(A0);
      int b = analogRead(A1);
      next += tick;
      if (w < 0) continue;
      float angle = 2 * PI * (k + 0.5) / N;
      float late = angle + 2 * PI * f * A1_LATE;
      inRe += a * cos(angle);  inIm -= a * sin(angle);
      outRe += b * cos(late);  outIm -= b * sin(late);
    }
  }
  // H = out / in, using the conjugate of "in"
  float d = inRe * inRe + inIm * inIm;
  float re = (outRe * inRe + outIm * inIm) / d;
  float im = (outIm * inRe - outRe * inIm) / d;
  float x = 2 * PI * f * R * C;                // prediction: 1 / (1 + jx)
  Serial.print(f, 1);                     Serial.print(" Hz  H = ");
  Serial.print(re, 3);                    Serial.print(im < 0 ? " - j" : " + j");
  Serial.print(fabs(im), 3);              Serial.print("  size ");
  Serial.print(sqrt(re * re + im * im), 3); Serial.print("  angle ");
  Serial.print(atan2(im, re) * 180 / PI, 1); Serial.print("  (predicted ");
  Serial.print(1 / sqrt(1 + x * x), 3);   Serial.print(", ");
  Serial.print(-atan(x) * 180 / PI, 1);   Serial.println(")");
}

void setup() {
  pinMode(DRIVE, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  for (int i = 0; i < 5; i++) measure(freqs[i]);
  Serial.println();
  delay(3000);
}
