// Three slow sine waves, a third of a turn apart, and the middle point where they meet.
// Board: Arduino Uno
// Pins 9, 10 and 11, each through 1 k to a node with 10 uF to GND. Nodes to A0, A1, A2.
// From each node 10 k to one common point, the star. Star to A3.

const int OUT[3] = {9, 10, 11};
const float TURNS_PER_SECOND = 0.25;

float volts(int pin) { analogRead(pin); return analogRead(pin) * 5.0 / 1024; }

void setup() {
  Serial.begin(115200);
  for (int p : OUT) pinMode(p, OUTPUT);
}

void loop() {
  float turn = millis() / 1000.0 * TURNS_PER_SECOND;
  for (int i = 0; i < 3; i++) analogWrite(OUT[i], 128 + 100 * sin(2 * PI * (turn - i / 3.0)));

  static unsigned long next = 0;
  if (millis() < next) return;
  next += 125;
  float v[4];
  char line[42];
  memset(line, ' ', 41); line[41] = 0;
  for (int i = 0; i < 4; i++) v[i] = volts(A0 + i);
  for (int i = 0; i < 4; i++) line[constrain((int)(v[i] * 8 + 0.5), 0, 40)] = "abc*"[i];
  Serial.print(line);
  Serial.print(" star "); Serial.print(v[3], 2); Serial.println(" V");
}
