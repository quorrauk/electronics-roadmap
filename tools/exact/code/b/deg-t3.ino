// A loop with three RC stages. It raises the gain step by step, gives a kick, and sees if the ringing dies away.
// Board: Arduino Uno
// Pin 9 -> 10 k -> node 1 -> 10 k -> node 2 -> 10 k -> node 3 -> A0. From each node 10 uF to GND.

const float MIDDLE = 2.5;
float swing(float gain, float &hertz) {
  float x = 0, top = 0, bottom = 0;
  int crossings = 0;
  bool above = false;
  unsigned long next = micros();
  for (int k = 0; k < 5000; k++) {          // 10 s, 500 steps a second
    next += 2000;
    while ((long)(micros() - next) < 0) { }
    x = (analogRead(A0) + analogRead(A0)) * 5.0 / 2046 - MIDDLE;
    float out = MIDDLE - gain * x;
    if (k < 100) out = 5;                   // the kick, 0.2 s
    analogWrite(9, constrain(out * 51, 0, 255));
    if (k >= 4000) {                        // look at the last 2 s only
      if (x > top) top = x;
      if (x < bottom) bottom = x;
      if (!above && x > 0.01) { above = true; crossings++; }
      if (above && x < -0.01) above = false;
    }
  }
  hertz = crossings / 2.0;
  return top - bottom;
}

void setup() { Serial.begin(115200); pinMode(9, OUTPUT); }

void loop() {
  for (int gain = 10; gain <= 45; gain += 5) {
    analogWrite(9, 128); delay(2000);
    float hertz;
    float size = swing(gain, hertz);
    Serial.print("gain "); Serial.print(gain);
    Serial.print("   swing "); Serial.print(size * 1000, 0); Serial.print(" mV");
    if (size > 0.06) { Serial.print("   SINGS at "); Serial.print(hertz, 1); Serial.print(" Hz"); }
    Serial.println();
  }
  Serial.println();
}
