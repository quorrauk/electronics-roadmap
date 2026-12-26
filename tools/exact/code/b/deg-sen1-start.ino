// Finds the time constant of a temperature sensor by itself: dip it in, and read the result.
// Board: Arduino Uno. 5V -> 10k -> A0 -> thermistor (10k, B 3950) -> GND.
const bool PRETEND = true;                        // true: a pretend sensor with 7.4 s. false: the real one
const float B = 3950, R25 = 10.0;

float readTemperature() {
  if (PRETEND) {                                  // sits in air for 5 s, and then goes into water
    float t = millis() / 1000.0 - 5;
    return (t < 0 ? 22 : 22 + 28 * (1 - exp(-t / 7.4))) + (random(-100, 101) / 1000.0);
  }
  long sum = 0;
  for (byte i = 0; i < 32; i++) sum += analogRead(A0);
  float r = 10.0 * sum / (32 * 1023.0 - sum);
  return 1 / (log(r / R25) / B + 1 / 298.15) - 273.15;
}

float kept[120];                                  // one reading every half second: a minute in all
int n = -1;                                       // -1: still waiting for the jump

void setup() { Serial.begin(115200); Serial.println("Keep it in the air, then dip it into warm water"); }

void loop() {
  static float rest = readTemperature();
  float t = readTemperature();
  if (n < 0) {
    if (fabs(t - rest) > 1.5) { n = 0; Serial.println("Jump! Keep it still for a minute"); }
    else rest += 0.1 * (t - rest);                // follows slowly, so noise doesn't look like a jump
  }
  if (n >= 0 && n < 120) kept[n++] = t;
  if (n == 120) {
    float end = 0;
    for (int i = 100; i < 120; i++) end += kept[i] / 20;
    // TODO: goal = 63.2% of the way from rest to end. Find the first i at which kept[i] is past it, also if it got colder
    int i = 0;
    Serial.print("From "); Serial.print(rest, 1); Serial.print(" to "); Serial.print(end, 1);
    Serial.print(" C. Time constant: "); Serial.print(i * 0.5, 1); Serial.println(" s");
    n = 121;
  }
  delay(500);
}
