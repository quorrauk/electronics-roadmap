// Sweep a 74HC04 inverter's input from 0 to 5 V and record its output.
// Board: Arduino Uno
// Pin 9 -> 10 k -> inverter input and A0, with 10 uF from there to GND. Inverter output -> A1.

const int PWM_PIN = 9;
const float SUPPLY = 5.00;              // measure your Uno's 5V pin

float readVolts(int pin) {
  long total = 0;
  for (int i = 0; i < 200; i++) total += analogRead(pin);
  return total / 200.0 * SUPPLY / 1023.0;
}

void setup() {
  pinMode(PWM_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  Serial.println("in, out");
  analogWrite(PWM_PIN, 0);
  delay(1000);
  float highOut = readVolts(A1), lastIn = 0, lastOut = highOut, threshold = 0;
  for (int duty = 0; duty <= 255; duty += 3) {
    analogWrite(PWM_PIN, duty);
    delay(300);                         // three time constants of the 10 k and 10 uF filter
    float in = readVolts(A0), out = readVolts(A1);
    if (threshold == 0 && out < SUPPLY / 2)     // it crossed halfway: find where
      threshold = lastIn + (lastOut - SUPPLY / 2) / (lastOut - out) * (in - lastIn);
    lastIn = in;  lastOut = out;
    Serial.print(in, 2);  Serial.print(", ");  Serial.println(out, 2);
  }
  Serial.print("Output high: ");       Serial.print(highOut, 2);
  Serial.print(" V  low: ");           Serial.print(lastOut, 2);
  Serial.print(" V  switches at: ");   Serial.print(threshold, 2);
  Serial.println(" V");
  delay(10000);
}
