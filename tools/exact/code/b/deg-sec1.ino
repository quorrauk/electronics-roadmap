// The same lock on an Uno. It measures itself: how long does it take to say no? Board: Arduino Uno, nothing connected. Your own lock, on your own desk.
const char SECRET[] = "4071"; const byte N = 4;
unsigned int wrongInARow = 0;
bool same(const char* a) {
  volatile byte diff = 0;
  for (byte i = 0; i < N; i++) diff |= a[i] ^ SECRET[i];
  return diff == 0;
}
float cost(const char* a) {                       // clock ticks for one comparison, over 1,000 of them
  volatile bool r; unsigned long t = micros();
  for (int i = 0; i < 1000; i++) r = same(a);
  return (micros() - t) * 16.0 / 1000;
}
bool allowed() {
  if (wrongInARow >= 3) { Serial.println("Too many. Wait 5 s"); delay(5000); while (Serial.available()) Serial.read(); wrongInARow = 0; }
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
