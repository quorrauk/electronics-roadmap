// Catches the pulse when a magnet falls through a coil, and adds up its two halves.
// Board: Arduino Uno
// Two 10 k resistors from 5V to GND, their middle to one end of the coil. The other end of the coil to A0.

const int N = 400;                  // 400 readings, 200 us apart: 80 ms
int wave[N];
float middle;

void setup() {
  Serial.begin(115200);
  long sum = 0;
  for (int i = 0; i < 1000; i++) sum += analogRead(A0);
  middle = sum / 1000.0;
  Serial.println("Drop a magnet through the coil.");
}

void loop() {
  // Always keep the last 100 readings, so that the start of the pulse isn't lost.
  static int at = 0;
  unsigned long next = micros();
  int seen = 0;
  while (true) {
    while ((long)(micros() - next) < 0) { }
    next += 200;
    wave[at] = analogRead(A0);
    if (!seen && abs(wave[at] - middle) > 12) seen = 1;     // 60 mV: it's coming
    at = (at + 1) % N;
    if (seen && ++seen > 300) break;                        // 300 more, then stop
  }

  float mv = 5000.0 / 1024, top = 0, bottom = 0, plus = 0, minus = 0;
  for (int i = 0; i < N; i++) {
    float u = (wave[(at + i) % N] - middle) * mv;
    if (i % 5 == 0 && abs(u) > 25) {                        // draw every fifth reading
      Serial.print(i * 0.2, 1); Serial.print(" ms ");
      int col = 24 + constrain(u / 50, -24, 24);
      for (int c = 0; c <= 48; c++) Serial.print(c == col ? '#' : c == 24 ? '|' : ' ');
      Serial.println();
    }
    if (abs(u) < 8) continue;                               // less than two steps: only noise
    top = max(top, u); bottom = min(bottom, u);
    if (u > 0) plus += u * 0.2; else minus += u * 0.2;      // mV x ms = uVs
  }
  Serial.print("highest "); Serial.print(top, 0); Serial.print(" mV, lowest "); Serial.print(bottom, 0);
  Serial.print(" mV, areas "); Serial.print(plus, 0); Serial.print(" and "); Serial.print(minus, 0); Serial.println(" uVs");
  delay(500);
  for (int i = 0; i < N; i++) wave[i] = middle;
}
