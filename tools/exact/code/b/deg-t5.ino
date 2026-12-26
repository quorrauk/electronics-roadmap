// Balances a ball at a place that you choose on a beam. A servo tilts the beam, a sensor sees the ball.
// Board: Arduino Uno
// Servo signal on pin 9, with its own 5 V supply and a shared ground. Sharp GP2Y0A41SK0F (4 to 30 cm) on A0.
#include <Servo.h>

#define SIMULATE 1                      // 1: a pretend beam and ball. 0: the real ones.

float KP = 0.33, KI = 0.10, KD = 0.26;  // beam degrees for each cm, cm x s and cm/s
const float LINK = 4;                   // servo degrees for each beam degree. Measure yours.
const float LEVEL = 90;                 // the servo angle that you think is level

Servo servo;
float ballX = 25, ballV = 0, beam = 0, asked = 0;
unsigned long simLast = 0;
void simulate() {
  float dt = (micros() - simLast) / 1e6; simLast = micros();
  beam += (asked - beam) * (1 - exp(-dt / 0.06));        // a servo takes a moment
  ballV += 12.2 * (beam + 1.0) * dt;                     // and "level" is really 1 degree off
  ballX += ballV * dt;
  if (ballX < 4) { ballX = 4; ballV = 0; }
  if (ballX > 30) { ballX = 30; ballV = 0; }
}

float readBall() {                      // centimetres from the sensor
  if (SIMULATE) { simulate(); return ballX + random(-20, 21) / 100.0; }
  float volts = (analogRead(A0) + analogRead(A0)) / 2.0 * 5 / 1023;
  return 12.08 * pow(max(volts, 0.3), -1.058);
}

void tilt(float degrees) {              // positive: the ball rolls away from the sensor
  if (SIMULATE) { simulate(); asked = degrees; }
  servo.write(LEVEL + LINK * degrees);
}

float goal = 15, seen, speed = 0, total = 0;
unsigned long next;
int count = 0;

void setup() {
  Serial.begin(115200);
  servo.attach(9);
  simLast = micros();
  seen = readBall();
  next = micros();
}

void loop() {
  while ((long)(micros() - next) < 0) { }
  next += 20000;                                   // 50 times a second, like the servo
  float was = seen;
  seen += 0.5 * (readBall() - seen);               // smooth the sensor
  speed += 0.3 * ((seen - was) / 0.02 - speed);    // smooth the speed even more
  float error = goal - seen;
  float wanted = KP * error + total - KD * speed;  // D on the ball's speed, so a new goal gives no jerk
  float degrees = constrain(wanted, -6, 6);
  if (degrees == wanted) total += KI * error * 0.02;
  tilt(degrees);

  if (++count % 25 == 0) {                         // twice a second
    Serial.print(count / 50.0, 1); Serial.print(" s ");
    for (int x = 0; x <= 32; x++) Serial.print(x == (int)(seen + 0.5) ? 'O' : x == (int)goal ? '|' : '-');
    Serial.print(" "); Serial.print(seen, 1); Serial.print(" cm, tilt "); Serial.println(degrees, 1);
  }
  if (count % 500 == 0) goal = goal == 15 ? 22 : 15;   // a new place every 10 s
}
