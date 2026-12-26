// A servo that gives way when you push it, and comes back gently.
// Board: Arduino Uno. Servo signal D9 (own 5 V supply, grounds joined). Force: 5V -> pressure sensor -> A0 -> 10k -> GND.
#include <Servo.h>
const bool PRETEND = true;                        // true: a pretend push at second 2. false: your finger
const float MASS = 0.02, DAMP = 0.12, SPRING = 0.3;          // the feeling: N per degree/s2, per degree/s, per degree
Servo arm;
float angle = 0, speed_ = 0;                      // degrees away from its place, and degrees a second

float force() {                                   // newtons
  if (PRETEND) { float t = millis() / 1000.0; return t > 2 && t < 4 ? 12 : 0; }
  float g = analogRead(A0) / 10.0 / (1023.0 - analogRead(A0) + 1);      // millisiemens. Calibrate as in the sensor lab
  return max(0.0, g * 60 - 0.5);
}

void setup() { Serial.begin(115200); arm.attach(9); }

void loop() {
  static unsigned long next = millis(); static byte line = 0;
  while ((long)(millis() - next) < 0) {}
  next += 20;                                     // 50 times a second, as often as the servo listens
  const float dt = 0.02;
  float f = force();
  // TODO: the pretend weight on a spring: acceleration = (f - DAMP * speed_ - SPRING * angle) / MASS. Then speed_, then angle
  angle = 0;
  angle = constrain(angle, -60, 60);
  arm.write(90 + (int)angle);
  if (++line % 10 == 0) { Serial.print(millis() / 1000.0, 1); Serial.print(" s   "); Serial.print(f, 1); Serial.print(" N   "); Serial.print(angle, 1); Serial.println(" degrees"); }
}
