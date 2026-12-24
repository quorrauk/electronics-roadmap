// Four beacons from one Arduino: each infrared LED flashes at its own rate.
// Board: Arduino Uno
// Pins 3, 4, 5, 6 -> 220 ohm -> infrared LED -> GND

const byte PINS[4] = {3, 4, 5, 6};
const unsigned int HALF[4] = {1250, 1000, 833, 625};   // microseconds: 400, 500, 600 and 800 Hz
unsigned long last[4];
bool lit[4];

void setup() {
  for (byte i = 0; i < 4; i++) pinMode(PINS[i], OUTPUT);
}

void loop() {
  for (byte i = 0; i < 4; i++) {
    if (micros() - last[i] >= HALF[i]) {
      last[i] += HALF[i];
      lit[i] = !lit[i];
      digitalWrite(PINS[i], lit[i]);
    }
  }
}
