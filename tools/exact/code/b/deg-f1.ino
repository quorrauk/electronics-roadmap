// A magnetic field meter with one Hall sensor.
// Board: Arduino Uno
// 49E sensor (SS49E or OH49E), flat side with the writing towards you: left leg 5V, middle leg GND, right leg A0.

const float MV_PER_MT = 16.0;   // from the datasheet: 1.6 mV per gauss. 1 mT = 10 gauss.
float zero = 0;

float millivolts() {            // the average of 500 readings
  long sum = 0;
  for (int i = 0; i < 500; i++) sum += analogRead(A0);
  return sum / 500.0 * 5000 / 1024;
}

void setup() {
  Serial.begin(115200);
  Serial.println("Keep magnets away for two seconds...");
  delay(2000);
  zero = millivolts();
  Serial.print("With no field: "); Serial.print(zero, 0); Serial.println(" mV");
}

void loop() {
  float mv = millivolts();
  float field = (mv - zero) / MV_PER_MT;
  Serial.print(field, 2); Serial.print(" mT ");
  if (mv < 900 || mv > zero * 2 - 900) Serial.print("(too strong for this sensor)");
  else for (int i = 1; i <= abs(field) + 0.5; i++) Serial.print(field > 0 ? '+' : '-');
  Serial.println();
  delay(300);
}
