// Live spectrum of a microphone: 128 readings at 4,000 a second, then an FFT.
// Board: Arduino Uno
// Microphone module (MAX4466): OUT to A0. LEDs with 220 ohm on pins 5 (low), 6 (middle), 9 (high).

const int N = 128;
float re[N], im[N];

void fft() {
  for (int i = 1, j = 0; i < N; i++) {              // shuffle into bit-reversed order
    int bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { float t = re[i]; re[i] = re[j]; re[j] = t; }
  }
  for (int size = 2; size <= N; size *= 2) {        // join pairs, then fours, then eights...
    for (int k = 0; k < size / 2; k++) {
      float c = cos(2 * PI * k / size), s = -sin(2 * PI * k / size);
      for (int a = k; a < N; a += size) {
        int b = a + size / 2;
        float r = re[b] * c - im[b] * s, q = re[b] * s + im[b] * c;
        re[b] = re[a] - r; im[b] = im[a] - q;
        re[a] += r;        im[a] += q;
      }
    }
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(5, OUTPUT); pinMode(6, OUTPUT); pinMode(9, OUTPUT);
}

void loop() {
  unsigned long next = micros();
  float mean = 0;
  for (int k = 0; k < N; k++) {
    while ((long)(micros() - next) < 0) { }
    next += 250;
    re[k] = analogRead(A0); im[k] = 0;
    mean += re[k] / N;
  }
  for (int k = 0; k < N; k++) re[k] = (re[k] - mean) * (1 - cos(2 * PI * k / N));   // window
  fft();
  float band[3] = {0, 0, 0}, top = 0;
  int best = 0;
  for (int f = 2; f < N / 2; f++) {                 // each step is 31.25 Hz
    float size = 2 * sqrt(re[f] * re[f] + im[f] * im[f]) / N;
    byte b = f < 10 ? 0 : f < 26 ? 1 : 2;           // below 310 Hz, below 810 Hz, above
    if (size > band[b]) band[b] = size;
    if (size > top) { top = size; best = f; }
  }
  analogWrite(5, min(band[0] * 4, 255.0));
  analogWrite(6, min(band[1] * 4, 255.0));
  analogWrite(9, min(band[2] * 4, 255.0));
  if (top > 5) {
    Serial.print("strongest near "); Serial.print(best * 31.25, 0);
    Serial.print(" Hz   size ");     Serial.println(top, 0);
  }
}
