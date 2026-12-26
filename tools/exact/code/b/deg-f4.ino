// Measures capacitance with one resistor and a stopwatch. Foil becomes a touch key, paper becomes a capacitor.
// Board: Arduino Uno
// 1 M from pin 4 to pin 2. The foil (or one plate) on pin 2. For a real capacitor, its other plate to GND.

#define SIMULATE 1                  // 1: pretend foil, and a finger that comes every 3 s. 0: the real one.

const float PF_PER_US = 1.4;        // t = 0.69 x R x C gives 1.45 pF for each us with 1 M. Set yours in step 3.
const float TOUCH = 5;              // this many pF more than before means a finger
float zero = 0;

float microseconds() {              // the average time to charge up to HIGH
  if (SIMULATE) {
    bool finger = millis() % 6000 > 3000;
    delay(8);
    return 25 + (finger ? 14 : 0) + random(-10, 11) / 10.0;
  }
  const int TIMES = 200;
  unsigned long sum = 0;
  for (int i = 0; i < TIMES; i++) {
    digitalWrite(4, LOW);
    pinMode(2, OUTPUT); digitalWrite(2, LOW);    // empty it
    delayMicroseconds(20);
    pinMode(2, INPUT);
    unsigned long start = micros();
    digitalWrite(4, HIGH);                       // fill it through 1 M
    while (!digitalRead(2) && micros() - start < 60000) { }
    sum += micros() - start;
  }
  return (float)sum / TIMES;
}

void setup() {
  Serial.begin(115200);
  pinMode(4, OUTPUT); pinMode(LED_BUILTIN, OUTPUT);
  for (int i = 0; i < 10; i++) zero += microseconds() / 10;
  Serial.print("Empty: "); Serial.print(zero, 1); Serial.println(" us. This counts as zero.");
}

void loop() {
  float t = microseconds();
  float pf = (t - zero) * PF_PER_US;
  bool touched = pf > TOUCH;
  digitalWrite(LED_BUILTIN, touched);
  Serial.print(t, 1); Serial.print(" us  "); Serial.print(pf, 1); Serial.print(" pF  ");
  Serial.println(touched ? "TOUCHED" : "");
  delay(200);
}
