// Coulomb counter: add up the charge that flows through a resistor.
// Board: Arduino Uno
// Capacitor test: 470 uF from A0 to GND, 10 k from A0 to GND, pin 8 -> 220 ohm -> A0.
// Battery test: set BATTERY to true. See the build page for the wiring.

const bool BATTERY = false;
const int CHARGE = 8;
const float SUPPLY = 5.00;                         // measure your Uno's 5V pin
const float LOAD = BATTERY ? 22.0 : 10000.0;       // measure this resistor
const float STOP_AT = BATTERY ? 0.90 : 0.05;       // volts
const unsigned long STEP_MS = BATTERY ? 1000 : 100;
const unsigned long PRINT_EVERY = BATTERY ? 60 : 10;   // steps between lines

float coulombs = 0, before, firstVolts;
unsigned long next, steps = 0;
bool finished = false;

float readVolts() {
  long total = 0;
  for (int i = 0; i < 16; i++) total += analogRead(A0);
  return total / 16.0 * SUPPLY / 1023.0;
}

void report(float volts) {
  Serial.print(steps * (STEP_MS / 1000.0), 0); Serial.print(" s  ");
  Serial.print(volts, 3);                      Serial.print(" V  ");
  if (BATTERY) { Serial.print(coulombs / 3.6, 2); Serial.println(" mAh"); }
  else         { Serial.print(coulombs * 1000, 3); Serial.println(" mC"); }
}

void setup() {
  Serial.begin(9600);
  if (!BATTERY) {
    pinMode(CHARGE, OUTPUT);
    digitalWrite(CHARGE, HIGH);                    // fill the capacitor
    delay(2000);
    digitalWrite(CHARGE, LOW);
    pinMode(CHARGE, INPUT);                        // let go, so it can only empty through LOAD
  }
  firstVolts = before = readVolts();
  next = millis() + STEP_MS;
  report(before);
}

void loop() {
  if (finished || (long)(millis() - next) < 0) return;
  next += STEP_MS;
  float now = readVolts();
  float amps = (before + now) / 2 / LOAD;          // average of the two readings
  coulombs += amps * (STEP_MS / 1000.0);           // one trapezium
  before = now;
  steps++;
  if (steps % PRINT_EVERY == 0) report(now);
  if (now < STOP_AT) {
    finished = true;
    report(now);
    if (!BATTERY) {
      Serial.print("Capacitance = charge / change in voltage = ");
      Serial.print(coulombs / (firstVolts - now) * 1e6, 0);
      Serial.println(" uF");
    }
    Serial.println("Finished.");
  }
}
