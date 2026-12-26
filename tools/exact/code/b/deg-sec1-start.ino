// The same lock on an Uno. It measures itself: how long does it take to say no? Board: Arduino Uno, nothing connected. Your own lock, on your own desk.
const char SECRET[] = "4071"; const byte N = 4;
unsigned int wrongInARow = 0;
bool same(const char* a) {
  // TODO 1: this one stops at the first wrong digit. Look at all of them, collect differences with |= and ^, judge at the end
  for (byte i = 0; i < N; i++) if (a[i] != SECRET[i]) return false;
  return true;
}
float cost(const char* a) {                       // clock ticks for one comparison, over 1,000 of them
  volatile bool r; unsigned long t = micros();
  for (int i = 0; i < 1000; i++) r = same(a);
  return (micros() - t) * 16.0 / 1000;
}
bool allowed() {
  // TODO 2: after 3 wrong codes in a row, wait 5 seconds before the next one
  return true;
}
void setup() {
  Serial.begin(115200); const char* t[] = {"0000", "4000", "4000", "4070", "4071"}; t[2] = "4099";
  Serial.println("code   ticks to answer");
  for (byte i = 0; i < 5; i++) { Serial.print(t[i]); Serial.print("   "); Serial.println(cost(t[i]), 1); }
  Serial.println("Type a code of 4 digits");
}
void loop() {
  static char in[N + 1]; static byte n = 0;
  if (!Serial.available()) return;
  char c = Serial.read(); if (c < '0' || c > '9') return;
  in[n++] = c; if (n < N) return;
  in[N] = 0; n = 0;
  if (same(in)) { Serial.println("OPEN"); wrongInARow = 0; } else { Serial.println("no"); wrongInARow++; allowed(); }
}
