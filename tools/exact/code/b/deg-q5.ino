// Three coils, three sine currents, one field that turns. A compass needle follows it.
// Board: Arduino Uno, with an L293D
// Pins 9, 10 and 11 to inputs 1A, 2A and 3A. Each output through 47 ohm to a coil. The coils' other ends meet.
// Potentiometer on A0: turns per second, and direction. Pin 7 to GND: swaps two phases.

const int OUT[3] = {9, 10, 11};
const int SWAP = 7;
float turn = 0;
unsigned long last = 0;

void setup() {
  Serial.begin(115200);
  pinMode(SWAP, INPUT_PULLUP);
  for (int p : OUT) pinMode(p, OUTPUT);
}

void loop() {
  unsigned long now = micros();
  float dt = (now - last) / 1e6; last = now;
  float speed = (analogRead(A0) - 512) / 512.0 * 10;            // -10 to +10 turns a second
  if (abs(speed) < 0.2) speed = 0;
  turn += speed * dt;
  turn -= floor(turn);

  bool swapped = !digitalRead(SWAP);
  for (int i = 0; i < 3; i++) {
    int place = swapped ? (3 - i) % 3 : i;                      // 0 1 2, or 0 2 1
    analogWrite(OUT[i], 128 + 127 * sin(2 * PI * (turn - place / 3.0)));
  }

  static unsigned long next = 0;
  if (millis() >= next) {
    next = millis() + 430;
    Serial.print(speed, 1); Serial.print(" turns/s, field ");
    Serial.print(swapped ? "backwards" : "forwards"); Serial.print(", now at ");
    Serial.print(turn * 360, 0); Serial.println(" deg");
  }
}
