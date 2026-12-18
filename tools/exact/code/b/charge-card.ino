// Charge-up energy playing card: pinch the corner (or press CHARGE) and a flickering glow builds round the
// edges and across the face until the whole card blazes, then it pulses, "charged". Flick your wrist to
// "throw": a bright burst, then it fades out.
// Board: XIAO ESP32-S3 (in a glove or a card-holder) or C6. Libraries: Adafruit NeoPixel, Adafruit MPU6050.
// Online: 12 LEDs are the card's edge, one red LED is the face filament.
#include <Adafruit_NeoPixel.h>
#include <Adafruit_MPU6050.h>
#include <Wire.h>

const int EDGE = D0, FACE = D1, CHARGE = D2;
Adafruit_NeoPixel edge(12, EDGE, NEO_GRB + NEO_KHZ800);
Adafruit_MPU6050 imu;
enum State { IDLE, CHARGING, CHARGED, THROWN };
State state = IDLE;
unsigned long since = 0;
const unsigned long CHARGE_MS = 1500;

void go(State s) { state = s; since = millis(); const char *n[] = { "idle", "CHARGING", "CHARGED", "THROWN" }; Serial.println(n[s]); }

// The energy colour: magenta-pink, brighter = whiter
uint32_t energy(float k) { k = constrain(k, 0, 1); return edge.Color(255 * k, 40 * k * k * k, 160 * k); }

void setup() {
  Serial.begin(115200);
  pinMode(CHARGE, INPUT_PULLUP);
  ledcAttach(FACE, 5000, 8);
  edge.begin(); edge.setBrightness(150);
  Wire.begin(); imu.begin();
  imu.setAccelerometerRange(MPU6050_RANGE_8_G);
}

void loop() {
  sensors_event_t a, g, t; imu.getEvent(&a, &g, &t);
  float spin = fabs(g.gyro.z) + fabs(g.gyro.x);            // a flick of the wrist is a fast turn
  bool pinch = digitalRead(CHARGE) == LOW;
  unsigned long ms = millis() - since;
  float face = 0;

  switch (state) {
    case IDLE:
      edge.clear(); face = 0;
      if (pinch) go(CHARGING);
      break;
    case CHARGING: {                                        // sparks that get more frequent and brighter
      float k = ms / (float)CHARGE_MS;
      for (int i = 0; i < 12; i++) edge.setPixelColor(i, random(100) < 20 + 80 * k ? energy(k * (0.5 + random(50) / 100.0)) : 0);
      face = k * (0.6 + random(40) / 100.0);
      if (!pinch) go(IDLE);                                 // let go too soon: it fizzles out
      if (k >= 1) go(CHARGED);
    } break;
    case CHARGED: {                                         // blazing, pulsing, with a chase round the edge
      float p = 0.7 + 0.3 * sin(millis() / 120.0);
      for (int i = 0; i < 12; i++) edge.setPixelColor(i, energy(p * (((millis() / 60) + i) % 4 == 0 ? 1 : 0.6)));
      face = p;
      if (spin > 6) go(THROWN);                             // about 340 degrees a second
      if (ms > 15000) go(IDLE);                             // not thrown? Let it die down after 15 s
    } break;
    case THROWN: {                                          // white flash, then fade
      float k = 1 - ms / 600.0;
      edge.fill(ms < 80 ? edge.Color(255, 255, 255) : energy(k));
      face = max(k, 0.0f);
      if (k <= 0) go(IDLE);
    } break;
  }
  edge.show();
  ledcWrite(FACE, face * 255);
  delay(15);
}
