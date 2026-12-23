// PWM to a smooth voltage: pin 9 -> 10 k -> A0, with 10 uF from A0 to GND.
// Board: Arduino Uno
// Type a duty from 0 to 255 in the Serial Monitor (9600 baud).

const int PWM_PIN = 9;       // 490 Hz PWM
const int SENSE = A0;
const float SUPPLY = 5.00;   // measure your Uno's 5V pin and type it here
const float R = 10000.0;     // ohms
const float C = 0.00001;     // farads (10 uF)

// Average 200 readings, so the ripple cancels out.
float readVolts() {
  long total = 0;
  for (int i = 0; i < 200; i++) total += analogRead(SENSE);
  return total / 200.0 * SUPPLY / 1023.0;
}

void setDuty(int duty) {
  analogWrite(PWM_PIN, duty);
  delay(600);                            // more than 5 time constants (RC = 100 ms)
  float d = duty / 255.0;
  float ripple = SUPPLY * d * (1 - d) / (490.0 * R * C);
  Serial.print("duty ");         Serial.print(duty);
  Serial.print("  predicted ");  Serial.print(SUPPLY * d, 3);
  Serial.print(" V  measured "); Serial.print(readVolts(), 3);
  Serial.print(" V  ripple should be ");
  Serial.print(ripple * 1000, 1); Serial.println(" mV");
}

void setup() {
  pinMode(PWM_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("Type a duty from 0 to 255 and press Enter.");
  setDuty(128);
}

void loop() {
  if (Serial.available()) {
    int duty = Serial.parseInt();
    while (Serial.available()) Serial.read();   // throw away the Enter key
    setDuty(constrain(duty, 0, 255));
  }
}
