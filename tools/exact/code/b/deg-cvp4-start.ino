// An echo sensor that isn't fooled by missing echoes: a Kalman filter in an Uno.
// Board: Arduino Uno. HC-SR04: VCC to 5V, GND, Trig to D9, Echo to D10.
const bool PRETEND = true;                        // true: a hand that comes and goes, with missing and false echoes. false: the sensor
float x = 100, v = 0;                             // cm, and cm for each reading
float a = 100, b = 0, d = 25;                     // how unsure: about x, both together, about v

float look() {                                    // cm, or 0 if nothing came back
  if (PRETEND) {
    float t = millis() / 1000.0, real = 60 + 30 * sin(t);
    int luck = random(100);
    return luck < 15 ? 0 : luck < 22 ? random(5, 300) : real + random(-10, 11) / 10.0;
  }
  digitalWrite(9, HIGH); delayMicroseconds(10); digitalWrite(9, LOW);
  return pulseIn(10, HIGH, 25000) / 58.0;
}

void setup() { Serial.begin(115200); pinMode(9, OUTPUT); pinMode(10, INPUT); Serial.println("seen filtered"); }

void loop() {
  float seen = look();
  const float Q = 0.3, R = 1.0;
  // TODO 1: predict: x += v. Then a += 2 * b + d + Q / 3, b += d + Q / 2, d += Q, in this order
  float e = seen - x;
  // TODO 2: is it believable? Only if seen > 0 and e * e < 16 * (a + R)
  bool ok = true;
  if (ok) {
    float k = a / (a + R), g = b / (a + R);
    x += k * e; v += g * e;
    d -= g * b; b *= 1 - k; a *= 1 - k;
  }
  Serial.print(seen, 1); Serial.print(" "); Serial.println(x, 1);
  delay(50);
}
