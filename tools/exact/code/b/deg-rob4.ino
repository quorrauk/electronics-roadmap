// Show a servo a movement by turning a knob. It repeats it, as fast or as slowly as you like.
// Board: Arduino Uno. Knob (10k): ends to 5V and GND, middle to A0. Button from D3 to GND. Servo signal D9, own 5 V supply.
#include <Servo.h>
const bool PRETEND = true;                       // true: a pretend hand. false: your knob and button
const int MOST = 200;                            // ten seconds, 20 readings each
byte kept[MOST]; int n = 0;
Servo arm;

int knob() {                                     // 0 to 180 degrees
  if (PRETEND) { float t = n / 20.0; return 95 / (1 + exp(-12 * (t - 1))) - 95 / (1 + exp(-12 * (t - 2.5))) + random(-1, 2) + 2; }
  return map(analogRead(A0), 0, 1023, 0, 180);
}
bool recording() { return PRETEND ? millis() < 4500 : !digitalRead(3); }

int at(float place) {                            // the angle at any place between two kept ones, such as 17.25
  int i = (int)place;
  if (i >= n - 1) return kept[n - 1];
  return kept[i] + (kept[i + 1] - kept[i]) * (place - i);
}

void setup() {
  Serial.begin(115200); pinMode(3, INPUT_PULLUP); arm.attach(9);
  Serial.println("Hold the button and show me a movement");
}

void loop() {
  if (recording()) {
    n = 0;
    while (recording() && n < MOST) { kept[n] = knob(); arm.write(kept[n]); n++; delay(50); }
    int still = 0;
    while (still < n - 1 && abs(kept[still] - kept[0]) < 5) still++;
    still = max(0, still - 3);
    for (int i = still; i < n; i++) kept[i - still] = kept[i];
    n -= still;
    Serial.print("For Python: ["); for (int i = 0; i < n; i++) { Serial.print(kept[i]); Serial.print(i < n - 1 ? "," : "]\n"); }
  }
  if (n < 2) return;
  const float SPEEDS[3] = { 1.0, 0.5, 2.0 };
  for (float speed_ : SPEEDS) {
    if (recording()) return;
    unsigned long t0 = millis(); int biggest = 0, last = kept[0];
    for (float place = 0; place < n - 1; place = (millis() - t0) / 50.0 * speed_) {
      int a = at(place); biggest = max(biggest, abs(a - last)); last = a;
      arm.write(a); delay(20);
    }
    Serial.print("played at "); Serial.print(speed_, 1); Serial.print(" times the speed, in "); Serial.print(millis() - t0); Serial.print(" ms. Largest step: "); Serial.print(biggest); Serial.println(" degrees");
    delay(500);
  }
}
