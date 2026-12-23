// Calibration helper: prints a steady average of the raw reading on A0.
// Board: Arduino Uno
// Potentiometer: ends to 5V and GND, middle to A0. Multimeter on A0 and GND.

void setup() {
  Serial.begin(9600);
  Serial.println("Turn the knob, wait, then write down this number and the meter's volts.");
}

void loop() {
  long total = 0;
  for (int i = 0; i < 256; i++) total += analogRead(A0);
  Serial.println(total / 256.0, 1);
  delay(1000);
}
