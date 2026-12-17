// Repulsor hand: tilt your palm forward to arm, hold FIRE to charge, release a blast
// Board: ESP32 DevKit (Wokwi) or any ESP32. Libraries: Adafruit MPU6050, Adafruit NeoPixel
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_NeoPixel.h>

const int RING_PIN = 5, BUZZER_PIN = 18, FIRE_PIN = 4, NUM_LEDS = 16;
const float ARM_ANGLE = 60, DISARM_ANGLE = 40;   // degrees of palm tilt
const unsigned long CHARGE_MS = 1200;

Adafruit_MPU6050 mpu;
Adafruit_NeoPixel ring(NUM_LEDS, RING_PIN, NEO_GRB + NEO_KHZ800);

enum State { IDLE, ARMED, CHARGING, FIRING, COOLDOWN };
State state = IDLE;
unsigned long stateStart = 0;

void go(State s) {
  state = s;
  stateStart = millis();
  noTone(BUZZER_PIN);
  const char *names[] = { "IDLE", "ARMED", "CHARGING", "FIRING", "COOLDOWN" };
  Serial.println(names[s]);
}

float palmTilt() {
  sensors_event_t a, g, temp;
  mpu.getEvent(&a, &g, &temp);
  float x = a.acceleration.x, y = a.acceleration.y, z = a.acceleration.z;
  return atan2(x, sqrt(y * y + z * z)) * 180 / PI;   // 0 = flat, 90 = palm facing forward
}

void setup() {
  Serial.begin(115200);
  pinMode(FIRE_PIN, INPUT_PULLUP);
  ring.begin();
  if (!mpu.begin()) Serial.println("MPU6050 not found");
  go(IDLE);
}

void loop() {
  unsigned long t = millis() - stateStart;
  float tilt = palmTilt();
  bool fire = digitalRead(FIRE_PIN) == LOW;

  switch (state) {
    case IDLE: {                                        // slow blue breathing
      int b = 20 + 15 * sin(millis() / 600.0);
      ring.fill(ring.Color(0, b, b * 3));
      if (tilt > ARM_ANGLE) go(ARMED);
      break;
    }
    case ARMED:                                         // steady glow, ready
      ring.fill(ring.Color(0, 70, 220));
      if (tilt < DISARM_ANGLE) go(IDLE);
      else if (fire) go(CHARGING);
      break;
    case CHARGING: {                                    // ring fills, pitch rises
      int lit = min((int)(t * NUM_LEDS / CHARGE_MS), NUM_LEDS);
      ring.clear();
      for (int i = 0; i < lit; i++) ring.setPixelColor(i, ring.Color(120, 190, 255));
      tone(BUZZER_PIN, 300 + t);
      if (!fire) go(ARMED);                             // let go early: cancel
      else if (t >= CHARGE_MS) go(FIRING);
      break;
    }
    case FIRING:                                        // white flash and a noisy blast
      ring.fill(ring.Color(255, 255, 255));
      tone(BUZZER_PIN, random(150, 1800));
      if (t > 300) go(COOLDOWN);
      break;
    case COOLDOWN: {                                    // glowing-hot orange fading away
      int v = max(0, 255 - (int)(t / 4));
      ring.fill(ring.Color(v, v / 3, 0));
      if (t > 1000) go(tilt > ARM_ANGLE ? ARMED : IDLE);
      break;
    }
  }
  ring.show();
  delay(10);
}
