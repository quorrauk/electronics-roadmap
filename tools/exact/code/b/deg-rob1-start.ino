// A drawing arm: two servos, a pen, and a star.
// Board: Arduino Uno. Shoulder servo: signal D9. Elbow servo: signal D10. Both get 5 V from their own supply, grounds joined.
#include <Servo.h>
const float A = 80, B = 80;                      // mm, from joint to joint
const float SHOULDER_ZERO = 0, ELBOW_ZERO = 0;   // correct these until the arm is straight at 0 and 0
Servo shoulder, elbow;
float penX = 110, penY = 0;

bool angles(float x, float y, float& s, float& e) {
  // TODO 1: as in your Python program. Give back false if it's out of reach. Turn both into degrees
  s = 90; e = 90;
  return s >= -90 && s <= 90 && e >= 0 && e <= 170;
}

bool moveTo(float x, float y) {                  // in a straight line, 40 mm a second
  float way = sqrt((x - penX) * (x - penX) + (y - penY) * (y - penY));
  int steps = max(1, (int)(way / 0.8));
  float x0 = penX, y0 = penY, s, e;
  for (int i = 1; i <= steps; i++) {
    // TODO 2: penX and penY go from (x0, y0) to (x, y), a little further with each i
    penX = x; penY = y;
    if (!angles(penX, penY, s, e)) { Serial.println("out of reach"); return false; }
    shoulder.writeMicroseconds(1500 + (s + SHOULDER_ZERO) * 1000 / 90);
    elbow.writeMicroseconds(500 + (e + ELBOW_ZERO) * 2000 / 180);
    delay(20);
  }
  Serial.print("at "); Serial.print(penX, 0); Serial.print(", "); Serial.print(penY, 0);
  Serial.print("   shoulder "); Serial.print(s, 1); Serial.print("   elbow "); Serial.println(e, 1);
  return true;
}

void setup() {
  Serial.begin(115200);
  shoulder.attach(9); elbow.attach(10);
  delay(1000);
}

void loop() {
  for (int i = 0; i <= 5; i++) {                 // five points of a circle, always the next but one
    float a = 2 * PI * (i * 2 % 5) / 5;
    moveTo(105 + 25 * cos(a), 25 * sin(a));
  }
  Serial.println("a star");
  delay(3000);
}
