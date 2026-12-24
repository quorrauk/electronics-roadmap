// A capacitor's current, found two ways: from the slope of its voltage, and from Ohm's law.
// Board: Arduino Uno
// Pin 8 -> 10 k -> A0, with 100 uF from A0 to GND.

const int DRIVE = 8;
const float SUPPLY = 5.00;           // measure your Uno's 5V pin
const float R = 10000.0;             // measure this resistor
const float C = 0.0001;              // farads (100 uF)
const unsigned long STEP_MS = 200;   // time between readings

float readVolts() {
  long total = 0;
  for (int i = 0; i < 16; i++) total += analogRead(A0);
  return total / 16.0 * SUPPLY / 1023.0;
}

void setup() {
  pinMode(DRIVE, OUTPUT);
  digitalWrite(DRIVE, LOW);
  Serial.begin(9600);
  Serial.println("Emptying the capacitor...");
  while (readVolts() > 0.02) { }
  delay(2000);
  Serial.println("volts, mA from slope, mA from Ohm's law");
  digitalWrite(DRIVE, HIGH);
  float before = readVolts();
  unsigned long next = millis() + STEP_MS;
  for (int i = 0; i < 25; i++) {
    while (millis() < next) { }
    next += STEP_MS;
    float now = readVolts();
    float slope = (now - before) / (STEP_MS / 1000.0);   // volts per second
    float middle = (now + before) / 2;                   // the slope belongs here
    Serial.print(middle, 2);                         Serial.print(", ");
    Serial.print(C * slope * 1000, 3);               Serial.print(", ");
    Serial.println((SUPPLY - middle) / R * 1000, 3);
    before = now;
  }
  digitalWrite(DRIVE, LOW);
}

void loop() { }
