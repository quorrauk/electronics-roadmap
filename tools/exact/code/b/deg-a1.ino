// Diode curve tracer: pin 9 -> 1 k -> F -> 1 k -> D -> diode -> GND, with 100 uF from F to GND.
// Board: Arduino Uno
// A0 reads F and A1 reads D. The current is (F - D) / 1 k.

const int DRIVE = 9;
const int F_PIN = A0;
const int D_PIN = A1;
const float SUPPLY = 5.00;    // measure your Uno's 5V pin and type it here
const float RS = 1000.0;      // measure the resistor between F and D too
const float VT = 0.0259;      // thermal voltage at about 27 degrees C

float readVolts(int pin) {
  long total = 0;
  for (int i = 0; i < 400; i++) total += analogRead(pin);
  return total / 400.0 * SUPPLY / 1023.0;
}

void trace() {
  // Running sums for a straight-line fit of V against ln(I).
  float n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
  Serial.println("volts,milliamps");
  for (int duty = 20; duty <= 250; duty += 10) {
    analogWrite(DRIVE, duty);
    delay(700);
    float f = readVolts(F_PIN), d = readVolts(D_PIN);
    float amps = (f - d) / RS;
    Serial.print(d, 3); Serial.print(","); Serial.println(amps * 1000, 3);
    if (amps > 0.0001) {        // below 0.1 mA the Uno's steps are too coarse
      float x = log(amps);
      n++; sx += x; sy += d; sxx += x * x; sxy += x * d;
    }
  }
  analogWrite(DRIVE, 0);
  float slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  Serial.print("Volts for 10 times the current: ");
  Serial.println(slope * log(10.0), 3);
  Serial.print("n = ");
  Serial.println(slope / VT, 2);
}

void setup() {
  pinMode(DRIVE, OUTPUT);
  Serial.begin(9600);
  trace();
  Serial.println("Send any key to trace again.");
}

void loop() {
  if (Serial.available()) {
    delay(20);
    while (Serial.available()) Serial.read();
    trace();
  }
}
