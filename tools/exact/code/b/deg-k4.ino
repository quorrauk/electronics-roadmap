// Clap or whistle? Two features and one line, learnt in Python, decide on an Uno.
// Board: Arduino Uno. Microphone module: VCC to 5V, GND to GND, OUT to A0. An LED with 330 ohm on pin 9.

const bool SIMULATE = true;                      // true: pretend sounds. false: the microphone

const float W1 = -2.39, W2 = 1.02, B = -2.45;    // from your Python program, with C = 1
const int N = 800;                               // 100 ms at 8,000 a second

int pretend(int n, bool clap) {
  float t = n / 8000.0;
  return clap ? random(-200, 201) * exp(-t * 60) + random(-4, 5) : 150 * sin(6.2832 * 1200 * t) + random(-20, 21);
}

void setup() {
  Serial.begin(115200);
  pinMode(9, OUTPUT);
  ADCSRA = (ADCSRA & ~7) | 5;                    // converter clock 500 kHz: one reading takes 26 us
}

void loop() {
  static bool clap = false;
  static float rest = 512;
  if (SIMULATE) { clap = !clap; delay(1000); }
  else {                                         // wait for something loud
    int v = analogRead(A0);
    rest += (v - rest) * 0.001;
    if (abs(v - rest) < 60) return;
  }
  // No room for 800 samples and no need: everything is added up on the way
  float first = 0, last = 0, sum = 0, squares = 0;
  int before = 0, lastUp = -1, gaps = 0;
  unsigned long next = micros();
  for (int n = 0; n < N; n++) {
    int v = SIMULATE ? pretend(n, clap) : analogRead(A0) - (int)rest;
    if (n < 200) first += (float)v * v;
    if (n >= 600) last += (float)v * v;
    if (before < 0 && v >= 0) {                  // it crossed zero, going up
      if (lastUp >= 0) { float g = n - lastUp; sum += g; squares += g * g; gaps++; }
      lastUp = n;
    }
    before = v;
    if (!SIMULATE) { while (micros() - next < 125) { } next += 125; }
  }
  if (gaps < 3) return;
  float a = log10((last + 1) / (first + 1));                     // how much is left at the end
  float m = sum / gaps, b = sqrt(max(squares / gaps - m * m, 0.0f)) / m;     // how uneven the crossings are
  float score = W1 * a + W2 * b + B;
  Serial.print("left "); Serial.print(a, 2); Serial.print("  uneven "); Serial.print(b, 2);
  Serial.print("  score "); Serial.print(score, 2);
  if (score > 1) { Serial.println("  CLAP"); digitalWrite(9, !digitalRead(9)); }
  else if (score < -1) Serial.println("  whistle");
  else Serial.println("  not sure");                             // inside the gap: better to do nothing
  delay(300);
}
