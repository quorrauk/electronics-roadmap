// Animatronic ears and tail with moods: a motion sensor on your belt works out what you're doing and the
// tail and ears react. Walking = happy wag, standing still = slow sway, bouncing/spinning = excited,
// leaning forward/head down = ears droop and tail tucks. A button forces "excited".
// Board: XIAO ESP32-S3 or C6. Libraries: ESP32Servo, Adafruit MPU6050.
#include <ESP32Servo.h>
#include <Adafruit_MPU6050.h>
#include <Wire.h>

const int EAR_L = D0, EAR_R = D1, TAIL_SIDE = D2, TAIL_UP = D3, BUTTON = D6;
Servo earL, earR, tailSide, tailUp;
Adafruit_MPU6050 imu;

enum Mood { CALM, HAPPY, EXCITED, SAD };
const char *MOODS[] = { "calm", "happy", "excited", "sad" };
Mood mood = CALM;

// How much you're moving: the average size of acceleration changes over the last second or so
float activity = 0;
float lastMag = 9.8;

Mood decide(float lean, float spin) {
  if (spin > 150 || activity > 6) return EXCITED;   // spinning round or bouncing
  if (lean > 35) return SAD;                         // bent forward/hunched for a while
  if (activity > 1.5) return HAPPY;                  // walking
  return CALM;
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON, INPUT_PULLUP);
  earL.attach(EAR_L, 500, 2500); earR.attach(EAR_R, 500, 2500);
  tailSide.attach(TAIL_SIDE, 500, 2500); tailUp.attach(TAIL_UP, 500, 2500);
  Wire.begin();
  if (!imu.begin()) Serial.println("No MPU6050");
}

unsigned long moodSince = 0;
void loop() {
  sensors_event_t a, g, t;
  imu.getEvent(&a, &g, &t);
  float mag = sqrt(a.acceleration.x * a.acceleration.x + a.acceleration.y * a.acceleration.y + a.acceleration.z * a.acceleration.z);
  activity = activity * 0.97 + fabs(mag - lastMag) * 3;   // a slow-moving average of "how jiggly"
  lastMag = mag;
  float lean = atan2(a.acceleration.x, a.acceleration.z) * 57.3;   // sensor flat on the belt: forward lean around X
  float spin = fabs(g.gyro.z * 57.3);

  Mood m = digitalRead(BUTTON) == LOW ? EXCITED : decide(lean, spin);
  // Only change mood if the new one has lasted half a second: stops flickering between moods
  static Mood candidate = CALM; static unsigned long candSince = 0;
  if (m != candidate) { candidate = m; candSince = millis(); }
  if (candidate != mood && millis() - candSince > 500) { mood = candidate; moodSince = millis(); Serial.printf("Mood: %s\n", MOODS[mood]); }

  float s = millis() / 1000.0;
  float wagSpeed[] = { 0.4, 1.5, 3.0, 0.2 };        // wags per second for each mood
  float wagSize[]  = { 15, 35, 45, 5 };             // degrees either side
  float tailHeight[] = { 90, 120, 135, 50 };        // 90 = level, higher = tail up
  float earPos[]   = { 90, 110, 130, 40 };          // 90 = neutral, low = droopy
  tailSide.write(90 + wagSize[mood] * sin(s * 2 * PI * wagSpeed[mood]));
  tailUp.write(tailHeight[mood]);
  // Ears: hold the mood position, with a quick twitch every few seconds (one ear at a time looks alive)
  bool twitch = (millis() / 100) % 47 == 0;
  earL.write(earPos[mood] + (twitch ? 20 : 0));
  earR.write(180 - earPos[mood]);
  delay(20);
}
