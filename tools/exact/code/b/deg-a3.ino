// Light meter: photodiode and op-amp, read on A0.
// Board: Arduino Uno

const int IN = A0;
const float SUPPLY = 5.00;       // measure your Uno's 5V pin and type it here
const float RF = 100000.0;       // the feedback resistor, in ohms
const float AMPS_PER_LUX = 80e-9;   // from the datasheet of your photodiode

void setup() {
  Serial.begin(9600);
}

void loop() {
  long total = 0;
  unsigned long start = millis();
  int n = 0;
  while (millis() - start < 200) {     // 200 ms is 20 flickers of a mains lamp
    total += analogRead(IN);
    n++;
    delay(1);
  }
  float volts = (float)total / n * SUPPLY / 1023.0;
  float amps = volts / RF;
  Serial.print(volts, 3);         Serial.print(" V  ");
  Serial.print(amps * 1e6, 2);    Serial.print(" uA  about ");
  Serial.print(amps / AMPS_PER_LUX, 0);
  Serial.println(volts > 3.3 ? " lux or more (at its limit: use a smaller Rf)" : " lux");
  delay(300);
}
