// Beacon finder: listens to infrared light, and names the beacon by its flashing rate.
// Board: Arduino Uno
// Phototransistor: collector to 5V, emitter to A0, 10 k from A0 to GND.
// To test it with one board: pin 3 -> 220 ohm -> infrared LED -> GND, and SELF_TEST true.

const bool SELF_TEST = true;
const int RATES[4] = {400, 500, 600, 800};   // hertz
const int N = 200;                           // 200 samples at 4,000 a second = 50 ms
const float WEAKEST = 4;                     // below this, it's only noise
int samples[N];
int wave[40];                                // one turn of a sine, 40 steps
float strength[4];

void listen() {
  unsigned long next = micros();
  long total = 0;
  for (int k = 0; k < N; k++) {
    while ((long)(micros() - next) < 0) { }
    next += 250;
    samples[k] = analogRead(A0);
    total += samples[k];
  }
  int middle = total / N;
  for (byte r = 0; r < 4; r++) {
    long s = 0, c = 0;
    int step = RATES[r] / 100, turn = 0;     // 40 steps x 100 Hz = 4,000
    for (int k = 0; k < N; k++) {
      s += (long)(samples[k] - middle) * wave[turn];
      c += (long)(samples[k] - middle) * wave[(turn + 10) % 40];
      turn = (turn + step) % 40;
    }
    strength[r] = 2 * sqrt((float)s * s + (float)c * c) / N / 100;
  }
}

int name() {                                 // which beacon, or 0 if not sure
  byte best = 0;
  for (byte r = 1; r < 4; r++) if (strength[r] > strength[best]) best = r;
  if (strength[best] < WEAKEST) return 0;
  for (byte r = 0; r < 4; r++) if (r != best && strength[r] > strength[best] / 2) return 0;
  return RATES[best];
}

void setup() {
  Serial.begin(115200);
  for (int i = 0; i < 40; i++) wave[i] = round(100 * sin(2 * PI * i / 40));
}

void loop() {
  static byte turn = 0;
  int sent = turn < 4 ? RATES[turn] : 0;     // the fifth time: off
  if (SELF_TEST) {
    if (sent) tone(3, sent); else noTone(3);
    delay(50);
  }
  listen();
  for (byte r = 0; r < 4; r++) { Serial.print(strength[r], 1); Serial.print("  "); }
  int heard = name();
  Serial.print("heard: ");
  if (heard) Serial.print(heard); else Serial.print("nothing sure");
  if (SELF_TEST) { Serial.print("   sent: "); Serial.print(sent); }
  Serial.println();
  turn = (turn + 1) % 5;
  delay(500);
}
