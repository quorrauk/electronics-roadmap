// MOSFET threshold meter: raises the gate slowly and watches the current start.
// Board: Arduino Uno
// Pin 9 -> 10 k -> gate and A1, with 10 uF from there to GND.
// 5V -> 1 k -> drain and A0.  Source -> GND.

const float SUPPLY = 5.00;              // measure your Uno's 5V pin
const float RD = 1000.0;

float readVolts(int pin) {
  long total = 0;
  for (int i = 0; i < 200; i++) total += analogRead(pin);
  return total / 200.0 * SUPPLY / 1023.0;
}

void setup() { Serial.begin(9600); }

void loop() {
  analogWrite(9, 0);
  delay(1000);
  float n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0, turnOn = 0;
  Serial.println("gate V, drain mA");
  for (int duty = 40; duty <= 255; duty += 3) {
    analogWrite(9, duty);
    delay(400);
    float vg = readVolts(A1), vd = readVolts(A0);
    float amps = (SUPPLY - vd) / RD;
    Serial.print(vg, 2);  Serial.print(", ");  Serial.println(amps * 1000, 2);
    if (turnOn == 0 && amps > 0.00025) turnOn = vg;       // the datasheet's 250 uA test
    if (amps > 0.0001 && amps < 0.003) {                  // saturation: root of I is a line
      float y = sqrt(amps);
      n++; sx += vg; sy += y; sxx += vg * vg; sxy += vg * y;
    }
    if (vd < 0.1) break;                                  // fully on, nothing more to see
  }
  Serial.print("250 uA flows at ");  Serial.print(turnOn, 2);  Serial.println(" V");
  if (n > 2) {
    float slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    float vt = (sx - sy / slope) / n;                     // where the line meets zero
    Serial.print("Threshold from the line: ");  Serial.print(vt, 2);
    Serial.print(" V   K: ");  Serial.print(2 * slope * slope * 1000, 0);  Serial.println(" mA per volt squared");
  }
  delay(8000);
}
