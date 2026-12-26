// Guitar tuner: an FFT finds the string, and the phase tells you how far off it is.
// Board: Arduino Uno. Microphone module: VCC to 3.3V, GND to GND, OUT to A0. Also a wire from 3.3V to AREF.

const bool SIMULATE = true;               // true: it makes its own note. false: it listens to A0
const float PRETEND = 111.0;              // the pretend note (A2 should be 110.0)

const int N = 256, HOP = 64;
const float RATE = 2000;
const char* NAMES[] = {"E2", "A2", "D3", "G3", "B3", "E4"};
const float NOTES[] = {82.41, 110.0, 146.83, 196.0, 246.94, 329.63};

int8_t x[N + HOP];
int re[N], im[N];
int quarter[65];                          // a quarter of a sine wave, from 0 to 16384

int sine(int i) {                         // i counts 256ths of a turn
  i &= 255;
  if (i < 64) return quarter[i];
  if (i < 128) return quarter[128 - i];
  if (i < 192) return -quarter[i - 128];
  return -quarter[256 - i];
}

void record() {
  long mean = 512;
  unsigned long next = micros();
  for (int n = 0; n < N + HOP; n++) {
    int sum = 0;
    if (SIMULATE) {
      float t = 6.283185 * PRETEND * n / RATE;
      sum = 2048 + 200 * sin(t) + 320 * sin(2 * t + 1) + 120 * sin(3 * t + 2) + random(-20, 21);
    } else {
      for (int k = 0; k < 4; k++) sum += analogRead(A0);       // four quick ones: a crude filter
      while (micros() - next < 500) { }
      next += 500;
    }
    x[n] = constrain((sum - 2048) / 4, -127, 127);
  }
}

int window(int n) { return 8192 - (sine(n + 64) >> 1); }       // Hann, from 0 to 16384

void fft() {
  for (int i = 0, j = 0; i < N; i++) {                         // sort: the bits of the number read backwards
    if (j > i) { int t = re[i]; re[i] = re[j]; re[j] = t; }
    int m = N / 2;
    while (m >= 1 && (j & m)) { j ^= m; m /= 2; }
    j |= m;
  }
  for (int size = 2; size <= N; size *= 2) {
    int half = size / 2, step = N / size;
    for (int k = 0; k < half; k++) {
      int c = sine(k * step + 64), s = -sine(k * step);
      for (int i = k; i < N; i += size) {
        int j = i + half;
        int tr = ((long)re[j] * c - (long)im[j] * s) >> 15;    // one bit extra: it halves in each round
        int ti = ((long)re[j] * s + (long)im[j] * c) >> 15;
        re[j] = (re[i] >> 1) - tr; im[j] = (im[i] >> 1) - ti;
        re[i] = (re[i] >> 1) + tr; im[i] = (im[i] >> 1) + ti;
      }
    }
  }
}

float phaseAt(int k, int from) {                               // the phase of one bin, without a full FFT
  float a = 0, b = 0;
  for (int n = 0; n < N; n++) {
    long v = (long)x[from + n] * window(n) >> 7;
    a += v * (float)sine(k * n + 64); b -= v * (float)sine(k * n);
  }
  return atan2(b, a);
}

long sizeAt(int k) { return (long)re[k] * re[k] + (long)im[k] * im[k]; }

void setup() {
  Serial.begin(115200);
  if (!SIMULATE) analogReference(EXTERNAL);                    // 3.3 V, the quiet pin
  for (int i = 0; i <= 64; i++) quarter[i] = round(16384 * sin(i * PI / 128));
}

void loop() {
  record();
  for (int n = 0; n < N; n++) { re[n] = (long)x[n] * window(n) >> 7; im[n] = 0; }
  unsigned long t0 = millis();
  fft();
  unsigned long took = millis() - t0;

  int k = 10;                                                  // from 78 Hz up
  for (int i = 10; i < 90; i++) if (sizeAt(i) > sizeAt(k)) k = i;
  if (sizeAt(k) < 400) { Serial.println("play a string"); delay(300); return; }
  if (k > 19) {                                                // is the loudest one only an overtone?
    int h = k / 2;
    if (sizeAt(h + 1) > sizeAt(h)) h++;
    if (sizeAt(h - 1) > sizeAt(h)) h--;
    if (sizeAt(h) > sizeAt(k) / 25) k = h;                     // a fifth of the height is enough
  }
  float turn = phaseAt(k, HOP) - phaseAt(k, 0) - TWO_PI * (long)k * HOP / N;
  while (turn > PI) turn -= TWO_PI;
  while (turn < -PI) turn += TWO_PI;
  float hz = k * RATE / N + turn * RATE / (TWO_PI * HOP);

  int best = 0;
  for (int i = 1; i < 6; i++) if (abs(log(hz / NOTES[i])) < abs(log(hz / NOTES[best]))) best = i;
  float cents = 1200 * log(hz / NOTES[best]) / log(2);
  Serial.print(NAMES[best]); Serial.print("  "); Serial.print(hz, 1); Serial.print(" Hz  ");
  Serial.print(cents, 0); Serial.print(" cents  ");
  Serial.print(abs(cents) < 5 ? "OK" : cents > 0 ? "too high: loosen" : "too low: tighten");
  Serial.print("   (FFT: "); Serial.print(took); Serial.println(" ms)");
  delay(SIMULATE ? 1000 : 50);
}
