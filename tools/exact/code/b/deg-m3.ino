// Record a capacitor charging, and compare every reading with the predicted curve.
// Board: Arduino Uno
// Pin 8 -> 10 k -> A0, with 100 uF from A0 to GND.

const int DRIVE = 8;
const float SUPPLY = 5.00;           // measure your Uno's 5V pin
const float TAU = 10000.0 * 0.0001;  // R x C, in seconds

float readVolts() { return analogRead(A0) * SUPPLY / 1023.0; }

void setup() {
  pinMode(DRIVE, OUTPUT);
  digitalWrite(DRIVE, LOW);
  Serial.begin(9600);
  Serial.println("Emptying the capacitor...");
  while (readVolts() > 0.02) { }
  delay(2000);

  float crossed = 0, lastV = 0, lastT = 0;
  Serial.println("seconds, measured, predicted");
  digitalWrite(DRIVE, HIGH);
  unsigned long start = millis();
  for (int i = 0; i <= 50; i++) {
    while (millis() - start < i * 100UL) { }
    float v = readVolts(), t = i / 10.0;
    float target = 0.632 * SUPPLY;
    if (crossed == 0 && v >= target)
      crossed = lastT + (target - lastV) / (v - lastV) * (t - lastT);
    lastV = v; lastT = t;
    if (i % 5 == 0) {
      Serial.print(t, 1);  Serial.print(", ");
      Serial.print(v, 3);  Serial.print(", ");
      Serial.println(SUPPLY * (1 - exp(-t / TAU)), 3);
    }
  }
  Serial.print("Your time constant: ");
  Serial.print(crossed, 3);
  Serial.println(" s");
  digitalWrite(DRIVE, LOW);
}

void loop() { }
