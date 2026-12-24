// Truth-table tester for the door lock: tries all 16 input patterns on your chip.
// Board: Arduino Uno
// Pin 2 = C (card), 3 = N (night), 4 = S (staff card), 5 = B' (inside button, 0 when pressed).
// Pin 7 reads L, the lock output.

const int C_PIN = 2, N_PIN = 3, S_PIN = 4, NOT_B_PIN = 5, L_PIN = 7;

// The rule in words: the inside button always opens it. A card opens it by day.
// At night only a staff card does.
bool rule(bool c, bool n, bool s, bool b) {
  if (b) return true;
  if (c && !n) return true;
  if (c && n && s) return true;
  return false;
}

void setup() {
  pinMode(C_PIN, OUTPUT);  pinMode(N_PIN, OUTPUT);
  pinMode(S_PIN, OUTPUT);  pinMode(NOT_B_PIN, OUTPUT);
  pinMode(L_PIN, INPUT_PULLUP);
  Serial.begin(9600);
}

void loop() {
  int wrong = 0;
  Serial.println("B C N S | want got");
  for (int row = 0; row < 16; row++) {
    bool b = bitRead(row, 3), c = bitRead(row, 2), n = bitRead(row, 1), s = bitRead(row, 0);
    digitalWrite(C_PIN, c);  digitalWrite(N_PIN, n);
    digitalWrite(S_PIN, s);  digitalWrite(NOT_B_PIN, !b);
    delay(200);                          // slow enough to watch the LED
    bool want = rule(c, n, s, b), got = digitalRead(L_PIN);
    Serial.print(b); Serial.print(" "); Serial.print(c); Serial.print(" ");
    Serial.print(n); Serial.print(" "); Serial.print(s); Serial.print(" |  ");
    Serial.print(want); Serial.print("    "); Serial.print(got);
    if (want != got) { Serial.print("   WRONG"); wrong++; }
    Serial.println();
  }
  Serial.print(wrong ? "Rows wrong: " : "All 16 rows are right. Wrong rows: ");
  Serial.println(wrong);
  Serial.println();
  delay(4000);
}
