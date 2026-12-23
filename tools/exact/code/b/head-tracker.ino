// Head tracker for a drone simulator: two thumbsticks and a motion sensor become one USB game controller.
// Your hands fly (throttle, forward/back, left/right). Your head can turn the drone, but only while you hold HEAD.
// Board: XIAO ESP32-S3. Libraries: Adafruit MPU6050 (and the two it asks for).
// USB: OTG (Tools -> USB Mode -> "USB-OTG (TinyUSB)"), so the computer sees a game controller.
#define ONLINE_PROTOTYPE 1      // 1 = Wokwi (a servo shows the turn stick), 0 = the real USB controller
#include <Adafruit_MPU6050.h>
#include <Wire.h>
#if !ONLINE_PROTOTYPE
#include "USB.h"
#include "USBHIDGamepad.h"
USBHIDGamepad pad;
#endif

const int TURN_PIN = D0, THROTTLE_PIN = D1;    // left thumbstick
const int ROLL_PIN = D2, PITCH_PIN = D3;       // right thumbstick
const int HEAD_BTN = D8;                       // hold to let your head turn the drone
const int NEEDLE = D10;                        // Wokwi only: a servo as a dial
// D9 is spare. You may want it.

Adafruit_MPU6050 imu;
float heading = 0;                             // degrees, + = you have turned right
float gyroBias = 0;                            // what the gyro reads when it is still
int centre[4];                                 // where each thumbstick rests
bool sensorOK = false;
unsigned long lastT = 0, lastPrint = 0;

// ===== YOUR DESIGN STARTS HERE =====
// This version works, but it is not good yet. The page has three questions about it.
const float FULL_TURN = 90;                    // degrees of head turn for a full stick. Is that a sensible number?

// Head angle in (degrees), stick out (-127 to 127). A plain straight line for now.
float headToStick(float degrees) {
  return degrees / FULL_TURN * 127;
}

// Runs every time round the loop. "Straight ahead" is only set when the board starts. Is that enough?
void straightAhead() {
}
// ===== YOUR DESIGN ENDS HERE =====

int readStick(int pin, int rest) {
  int v = analogRead(pin) - rest;              // 0 when you let go
  if (abs(v) < 80) return 0;                   // a cheap stick never rests in exactly the same place
  return constrain(map(v, -2048, 2048, -127, 127), -127, 127);
}

bool sensorThere() {                           // is the sensor still answering?
  Wire.beginTransmission(0x68);
  return Wire.endTransmission() == 0;
}

void setup() {
  Serial.begin(115200);
  pinMode(HEAD_BTN, INPUT_PULLUP);
  Wire.begin();
  Wire.setClock(100000);                       // slow and steady: this wire is long
  sensorOK = imu.begin();
  if (sensorOK) {
    imu.setGyroRange(MPU6050_RANGE_500_DEG);
    // Keep still: average the gyro for a second, so we can take away its resting error.
    sensors_event_t a, g, t;
    for (int i = 0; i < 200; i++) { imu.getEvent(&a, &g, &t); gyroBias += g.gyro.z / 200; delay(5); }
  } else Serial.println("No MPU6050: the thumbsticks still work, the head does not");
  int pins[4] = { TURN_PIN, THROTTLE_PIN, ROLL_PIN, PITCH_PIN };
  for (int i = 0; i < 4; i++) centre[i] = analogRead(pins[i]);
#if ONLINE_PROTOTYPE
  ledcAttach(NEEDLE, 50, 14);                  // 50 pulses a second, 14-bit
#else
  pad.begin();
  USB.begin();
#endif
  lastT = micros();
}

void loop() {
  float dt = (micros() - lastT) / 1e6; lastT = micros();
  if (sensorOK && !sensorThere()) { sensorOK = false; Serial.println("Sensor lost: head steering off until you restart"); }
  if (sensorOK) {
    sensors_event_t a, g, t;
    imu.getEvent(&a, &g, &t);
    heading -= (g.gyro.z - gyroBias) * 57.3 * dt;   // add up the turning; minus because the sensor counts left as +
  }
  straightAhead();

  int turn = readStick(TURN_PIN, centre[0]), throttle = readStick(THROTTLE_PIN, centre[1]);
  int roll = readStick(ROLL_PIN, centre[2]), pitch = readStick(PITCH_PIN, centre[3]);

  bool headOn = sensorOK && digitalRead(HEAD_BTN) == LOW;   // let go, and only your hands steer
  if (headOn) turn += headToStick(heading);
  turn = constrain(turn, -127, 127);

#if ONLINE_PROTOTYPE
  int us = map(turn, -127, 127, 2400, 544);    // a servo turns left as its pulse gets longer
  ledcWrite(NEEDLE, us * 16384L / 20000);
#else
  pad.send(turn, throttle, roll, pitch, 0, 0, 0, 0);
#endif

  if (millis() - lastPrint > 200) {
    lastPrint = millis();
    Serial.printf("head %4.0f deg  %s  turn %4d  throttle %4d  roll %4d  pitch %4d\n",
                  heading, headOn ? "HEAD ON " : "head off", turn, throttle, roll, pitch);
  }
  delay(10);
}
