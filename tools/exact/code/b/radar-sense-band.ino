// Radar-sense headband: a distance sensor on the back of your head buzzes a vibration motor harder the
// closer something is behind you, so you "feel" people approaching. A sixth sense you can wear.
// Board: XIAO ESP32-S3 or C6. Library: VL53L1X by Pololu (real only).
// Online an HC-SR04 ultrasonic sensor stands in (Wokwi has no VL53L1X) and an LED shows the motor's strength.
#define ONLINE_PROTOTYPE 1
#include <Wire.h>
#if !ONLINE_PROTOTYPE
  #include <VL53L1X.h>
  VL53L1X tof;
#endif

const int MOTOR = D0, TRIG = D1, ECHO = D2, MODE_BTN = D3;
const int NEAR_MM = 300, FAR_MM = 2500;        // full buzz at 30 cm, nothing past 2.5 m
bool quiet = false;                             // quiet mode: only buzz for close things

int distanceMm() {
#if ONLINE_PROTOTYPE
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  long us = pulseIn(ECHO, HIGH, 25000);
  return us ? us * 343 / 2000 : 9999;
#else
  int d = tof.read();                          // light time-of-flight: a laser pulse, timed in picoseconds
  return tof.timeoutOccurred() || tof.ranging_data.range_status != VL53L1X::RangeValid ? 9999 : d;
#endif
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT); pinMode(MODE_BTN, INPUT_PULLUP);
  ledcAttach(MOTOR, 20000, 8);                  // 20 kHz PWM: above hearing, so the motor doesn't whine
#if !ONLINE_PROTOTYPE
  Wire.begin();
  tof.setTimeout(100);
  if (!tof.init()) Serial.println("No VL53L1X found");
  tof.setDistanceMode(VL53L1X::Long);           // up to about 4 m in the dark, less in sunlight
  tof.setMeasurementTimingBudget(50000);
  tof.startContinuous(50);
#endif
}

float smooth = FAR_MM;
bool was = false;
void loop() {
  bool b = digitalRead(MODE_BTN) == LOW;
  if (b && !was) { quiet = !quiet; Serial.println(quiet ? "Quiet mode" : "Full mode"); }
  was = b;

  int d = distanceMm();
  smooth += (min(d, FAR_MM) - smooth) * 0.4;     // smooth out single bad readings
  int far = quiet ? 1000 : FAR_MM;
  // Closer = stronger. Squared, so it ramps up sharply at close range where it matters.
  float k = constrain((far - smooth) / (float)(far - NEAR_MM), 0, 1);
  int duty = k > 0.02 ? 60 + 195 * k * k : 0;   // small motors don't start below about 25 %, so jump to 60
  // Very close: pulse it so it feels urgent, not just strong
  if (smooth < NEAR_MM && (millis() / 120) % 2) duty = 0;
  ledcWrite(MOTOR, duty);
  static unsigned long lastPrint = 0;
  if (millis() - lastPrint > 300) { lastPrint = millis(); Serial.printf("%4d mm  motor %3d\n", (int)smooth, duty); }
  delay(30);
}
