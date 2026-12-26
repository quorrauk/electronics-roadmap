// A two-wheeled robot that balances. This version talks only to the serial monitor.
// Board: XIAO ESP32-S3
#include <Wire.h>

#define SIMULATE 1                              // 1: a pretend robot, for Wokwi. 0: the real one.

const float RATE = 200;                         // loops a second
const float STEPS_PER_CM = 34;                  // encoder steps for 1 cm of floor. Measure yours.
const float UPRIGHT = 0;                        // the lean, in degrees, at which it balances. Measure yours.
float K_LEAN = 0.12, K_FALL = 0.009, K_PLACE = 0.04, K_SPEED = 0.035;

const int LEFT1 = D0, LEFT2 = D1, RIGHT1 = D2, RIGHT2 = D3;                 // to the DRV8833
const int LEFT_A = D6, LEFT_B = D7, RIGHT_A = D8, RIGHT_B = D9;             // from the encoders
const uint8_t MPU = 0x68;

float lean = 0, falling = 0, place = 0, speed = 0, power = 0, goal = 0;     // degrees, degrees/s, cm, cm/s, -1 to 1, cm
bool running = false;
const char *why = "start";
bool wasDown = true;                            // after a stop it must lie down first, before it may start again

// ---------- the pretend robot ----------
float simLean = 0.03, simFall = 0, simPlace = 0, simSpeed = 0;              // radians, cm
void simulate(float dt) {
  static float idle = 0;
  idle = running ? 0 : idle + dt;
  if (idle > 2) { simLean = 0.03; simFall = simSpeed = 0; return; }         // a pretend hand holds it upright
  for (int i = 0; i < 5; i++) {
    float h = dt / 5, push = (power * 80 - simSpeed) / 0.06;
    simFall += (981 * sin(simLean) - push * cos(simLean)) / 10 * h;
    simLean += simFall * h; simSpeed += push * h; simPlace += simSpeed * h;
  }
  if (abs(simLean) > 1.2) { simLean = simLean > 0 ? 1.2 : -1.2; simFall = 0; }      // it lies on the floor
}

// ---------- the real one ----------
volatile long leftSteps = 0, rightSteps = 0;
void IRAM_ATTR leftTick()  { leftSteps  += digitalRead(LEFT_B)  ? 1 : -1; }
void IRAM_ATTR rightTick() { rightSteps += digitalRead(RIGHT_B) ? -1 : 1; }  // it's mounted the other way round
float gyroZero = 0;

void mpuWrite(uint8_t reg, uint8_t value) { Wire.beginTransmission(MPU); Wire.write(reg); Wire.write(value); Wire.endTransmission(); }

bool readMpu(float &fromGravity, float &turning) {
  Wire.beginTransmission(MPU); Wire.write(0x3B);
  if (Wire.endTransmission(false) != 0 || Wire.requestFrom(MPU, (uint8_t)14) != 14) return false;
  int16_t v[7];
  for (int i = 0; i < 7; i++) { v[i] = Wire.read() << 8; v[i] |= Wire.read(); }
  fromGravity = atan2(v[0], v[2]) * 180 / PI;                // x points forward, z points up
  turning = -v[5] / 65.5;                                    // y axis, 500 degrees/s range
  return true;
}

void motor(int pin1, int pin2, float p) {
  int duty = min(abs(p), 1.0f) * 255;
  if (duty > 0) duty = map(duty, 0, 255, 25, 255);           // skip the part where it only hums
  analogWrite(pin1, p > 0 ? duty : 0);
  analogWrite(pin2, p > 0 ? 0 : duty);
}

bool sense(float dt) {                                       // false: a sensor is silent
  static float was = 0;
  float now;
  if (SIMULATE) {
    simulate(dt);
    lean = simLean * 180 / PI + random(-10, 11) / 100.0; falling = simFall * 180 / PI;
    now = simPlace;
  } else {
    float gravity, turning;
    if (!readMpu(gravity, turning)) return false;
    falling = turning - gyroZero;
    lean = 0.995 * (lean + falling * dt) + 0.005 * (gravity - UPRIGHT);
    noInterrupts(); long steps = leftSteps + rightSteps; interrupts();
    now = steps / 2.0 / STEPS_PER_CM;
  }
  speed += 0.3 * ((now - was) / dt - speed);
  place = now; was = now;
  return true;
}

void drive(float p) {
  power = p;
  if (!SIMULATE) { motor(LEFT1, LEFT2, p); motor(RIGHT1, RIGHT2, p); }
}

void stop(const char *reason) { running = false; wasDown = false; why = reason; drive(0); }

void balance(float dt) {                                     // one turn of the loop
  static float upFor = 0;
  if (!sense(dt)) { stop("sensor is silent"); return; }
  if (running) {
    if (abs(lean) > 40) { stop("it fell"); return; }
    float away = constrain(place - goal, -15, 15);           // far away? Then go back gently.
    float p = K_LEAN * lean + K_FALL * falling + K_PLACE * away + K_SPEED * speed;
    drive(constrain(p, -1, 1));
  } else {
    if (abs(lean) > 40) wasDown = true;
    upFor = wasDown && abs(lean) < 4 ? upFor + dt : 0;                  // held upright for a second: go
    if (upFor > 1) { upFor = 0; goal = place; running = true; why = ""; }
  }
}

void startRobot() {
  Wire.begin(); Wire.setClock(400000);
  for (int p : {LEFT1, LEFT2, RIGHT1, RIGHT2}) { pinMode(p, OUTPUT); analogWrite(p, 0); }
  for (int p : {LEFT_A, LEFT_B, RIGHT_A, RIGHT_B}) pinMode(p, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(LEFT_A), leftTick, RISING);
  attachInterrupt(digitalPinToInterrupt(RIGHT_A), rightTick, RISING);
  if (SIMULATE) return;
  mpuWrite(0x6B, 1); mpuWrite(0x1B, 0x08); mpuWrite(0x1A, 3);   // wake up, 500 degrees/s, 44 Hz filter
  delay(200);
  Serial.println("Keep it still...");
  float sum = 0, g, t;
  for (int i = 0; i < 400; i++) { if (readMpu(g, t)) sum += t; delay(3); }
  gyroZero = sum / 400; lean = g - UPRIGHT;
}

void setup() {
  Serial.begin(115200);
  delay(1000);
  startRobot();
  Serial.println("Hold it upright. Send k for a knock, s for stop.");
}

void loop() {
  static unsigned long next = micros(), slowest = 0;
  while ((long)(micros() - next) < 0) { }
  next += 1000000 / RATE;
  unsigned long t = micros();
  balance(1 / RATE);
  slowest = max(slowest, micros() - t);

  while (Serial.available()) {
    char c = Serial.read();
    if (c == 'k' && SIMULATE) simFall += 150 * PI / 180;
    if (c == 'g') goal += 20;                                // 20 cm further
    if (c == 's') stop("you said so");
  }
  static int count = 0;
  if (++count % 50 == 0) {                                   // four times a second
    if (running) Serial.printf("lean %5.1f deg  place %6.1f cm  power %5.2f  loop took %lu us at most\n", lean, place, power, slowest);
    else Serial.printf("off (%s), lean %.1f deg\n", why, lean);
    slowest = 0;
  }
}
