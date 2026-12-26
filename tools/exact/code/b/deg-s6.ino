// Is this circuit linear? Puts in 1 V, 2 V and 3 V, and checks that the answers add up.
// Board: Arduino Uno
// Pin 9 -> 1 k -> node IN (A0), 100 uF from IN to GND. Circuit under test: IN -> part -> OUT (A1), 10 k from OUT to GND.

float in, out;

void tryVolts(float want) {
  analogWrite(9, want * 51);
  delay(1500);                              // 15 time constants
  long a = 0, b = 0;
  for (int i = 0; i < 200; i++) { a += analogRead(A0); b += analogRead(A1); delay(1); }
  in = a / 200.0 * 5 / 1023;
  out = b / 200.0 * 5 / 1023;
  Serial.print("in "); Serial.print(in, 3); Serial.print(" V   out "); Serial.print(out, 3);
  Serial.print(" V   out/in "); Serial.println(out / in, 3);
}

void setup() { Serial.begin(115200); pinMode(9, OUTPUT); }

void loop() {
  tryVolts(1); float in1 = in, out1 = out;
  tryVolts(2); float in2 = in, out2 = out;
  tryVolts(3);
  float expected = (out1 + out2) * in / (in1 + in2);   // what a linear circuit would give
  Serial.print("Linear would give "); Serial.print(expected, 3);
  Serial.print(" V, and it gave "); Serial.print(out, 3);
  Serial.println(fabs(out - expected) < 0.05 ? " V: linear" : " V: NOT linear");
  Serial.println();
  delay(1000);
}
