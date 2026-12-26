// A pressure sensor made of black foil: calibrate it, see how far you can trust it, and count steps.
// Board: Arduino Uno. 5V -> foil sensor -> A0 -> 1k -> GND.
const bool PRETEND = true;                        // true: somebody walks. false: your own sensor
const float FIXED = 1.0;                          // kilo-ohms

float pretendForce(unsigned long ms) {            // newtons: first the calibration with two weights, and then ten steps
  if (ms < 2000) return 0;
  if (ms < 4000) return 5;
  if (ms < 5800) return 20;
  if (ms < 7000 || ms > 17000) return 0;
  float p = fmod((ms - 7000) / 1000.0, 1.0);      // one step each second
  return p < 0.6 ? 25 * sin(PI * p / 0.6) + 5 * sin(3 * PI * p / 0.6) : 0;
}

float conductance() {                             // in millisiemens: 1 / kilo-ohms
  float volts;
  if (PRETEND) {
    static float slow = 0;                        // the foil creeps after the force
    float g = 0.02 + 0.055 * pretendForce(millis());
    slow += 0.05 * (g - slow);
    float mix = 0.9 * g + 0.1 * slow;
    volts = 5 * mix * FIXED / (1 + mix * FIXED) + random(-5, 6) / 1000.0;
  } else {
    long sum = 0;
    for (byte i = 0; i < 16; i++) sum += analogRead(A0);
    volts = sum / 16.0 * 5 / 1023;
  }
  return volts / FIXED / (5 - volts);
}

float zero = 0, gain = 1;                         // newtons = (conductance - zero) * gain
float settled(int ms) {                           // the mean of the last part of a wait
  float sum = 0; int n = 0; unsigned long t0 = millis();
  while (millis() - t0 < (unsigned long)ms) { float g = conductance(); if (millis() - t0 > ms / 2UL) { sum += g; n++; } delay(20); }
  return sum / n;
}

void setup() {
  Serial.begin(115200);
  Serial.println("Nothing on the sensor...");           zero = settled(1900); delay(200);
  Serial.println("Now 500 g on it..."); float g5 = settled(1700); delay(200);
  Serial.println("Now 2 kg on it...");                         float g20 = settled(1800);
  gain = 20 / (g20 - zero);
  float check = (g5 - zero) * gain;
  Serial.print("Gain "); Serial.print(gain, 2); Serial.print(" N for each mS. The 500 g now read "); Serial.print(check, 1); Serial.println(" N instead of 5");
}

void loop() {
  static bool down = false; static int steps = 0; static float peak = 0, area = 0; static unsigned long last = millis();
  float n = (conductance() - zero) * gain;
  float dt = (millis() - last) / 1000.0; last = millis();
  if (!down && n > 8) { down = true; peak = area = 0; }
  if (down) {
    if (n > peak) peak = n;
    area += n * dt;
    if (n < 3) {
      down = false; steps++;
      Serial.print("step "); Serial.print(steps); Serial.print(": peak "); Serial.print(peak, 0); Serial.print(" N, push "); Serial.print(area, 1); Serial.println(" Ns");
    }
  }
  delay(10);
}
