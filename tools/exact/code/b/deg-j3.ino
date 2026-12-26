// Conductivity of salt water with two probes. The current changes direction all the time, so that no gas forms.
// Board: Arduino Uno. Pin 8 -> 1k -> probe 1 and A0. Pin 9 -> probe 2.

const float R1 = 1000;                    // the known resistor
float CELL = 1.0;                         // cell constant, in 1/cm. Yours comes out of the calibration

float once(bool forwards) {               // one half swing: which part of the voltage is at the probes?
  digitalWrite(8, forwards); digitalWrite(9, !forwards);
  delayMicroseconds(200);
  int v = analogRead(A0);
  delayMicroseconds(88);                  // 400 us in all, the same in both directions
  return (forwards ? v : 1023 - v) / 1023.0;
}

float ohms() {
  float sum = 0;
  for (int i = 0; i < 200; i++) sum += once(true) + once(false);      // 1,250 swings a second
  digitalWrite(8, LOW); digitalWrite(9, LOW);                         // rest at 0 V
  float part = sum / 400;
  return part > 0.995 ? -1 : R1 * part / (1 - part);
}

void setup() {
  Serial.begin(115200);
  pinMode(8, OUTPUT); pinMode(9, OUTPUT);
  Serial.println("Type the known value in mS/cm to calibrate, for example 17.6");
}

void loop() {
  float r = ohms();
  if (Serial.available()) {
    float known = Serial.parseFloat();
    if (known > 0 && r > 0) { CELL = known / 1000 * r; Serial.print("cell constant is now "); Serial.println(CELL, 3); }
  }
  if (r < 0) Serial.println("open: the probes are dry");
  else {
    float mS = 1000 * CELL / r;
    Serial.print(r, 0); Serial.print(" ohm   "); Serial.print(1000 / r, 2); Serial.print(" mS   ");
    Serial.print(mS, 2); Serial.println(" mS/cm");
  }
  delay(1000);
}
