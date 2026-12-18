// Gesture spell gloves: flick to throw light, twist to change colour, draw a circle to switch your lights.
// Board: XIAO ESP32-S3 with an MPU6050 motion sensor on the back of the hand and a 7-LED jewel in the palm.
// Libraries: Adafruit MPU6050, Adafruit NeoPixel. Real: the circle spell calls Home Assistant over Wi-Fi.
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_NeoPixel.h>
#include <WiFi.h>
#include <HTTPClient.h>

const char *WIFI_NAME = "Wokwi-GUEST", *WIFI_PASS = "";
// Home Assistant: a long-lived token (Profile -> Security) and the light to toggle. Leave HA_URL empty to skip.
const char *HA_URL = "";              // e.g. "http://homeassistant.local:8123/api/services/light/toggle"
const char *HA_TOKEN = "";
const char *HA_LIGHT = "light.living_room";

const int LED_PIN = D2, NUM_LEDS = 7;
Adafruit_MPU6050 imu;
Adafruit_NeoPixel palm(NUM_LEDS, LED_PIN, NEO_GRB + NEO_KHZ800);

uint16_t hue = 40000;                 // current spell colour (blue-ish)
float spin = 0;                       // how far the hand has turned round its wrist axis, degrees
float circle = 0;                     // how far the hand has swept round in a circle, degrees
unsigned long cooldown = 0, glowUntil = 0;
const char *lastSpell = "";

void cast(const char *name, unsigned long glowMs) {
  lastSpell = name; glowUntil = millis() + glowMs; cooldown = millis() + 600;   // no new spell for 0.6 s
  Serial.printf("Spell: %s\n", name);
}

void toggleLights() {
  if (!strlen(HA_URL) || WiFi.status() != WL_CONNECTED) { Serial.println("(no Home Assistant set up)"); return; }
  HTTPClient http;
  http.begin(HA_URL);
  http.addHeader("Authorization", String("Bearer ") + HA_TOKEN);
  http.addHeader("Content-Type", "application/json");
  int code = http.POST(String("{\"entity_id\":\"") + HA_LIGHT + "\"}");
  Serial.printf("Home Assistant answered %d\n", code);
  http.end();
}

void setup() {
  Serial.begin(115200);
  Wire.begin();
  if (!imu.begin()) Serial.println("MPU6050 not found");
  imu.setAccelerometerRange(MPU6050_RANGE_8_G);
  imu.setGyroRange(MPU6050_RANGE_1000_DEG);
  palm.begin();
  palm.setBrightness(80);
  WiFi.begin(WIFI_NAME, WIFI_PASS);
  Serial.println("Spells: FLICK (quick jab), TWIST (turn your wrist), CIRCLE (draw a circle).");
}

void loop() {
  sensors_event_t a, g, t;
  imu.getEvent(&a, &g, &t);
  const float dt = 0.02;                                   // we loop every 20 ms
  float jab = sqrt(a.acceleration.x * a.acceleration.x + a.acceleration.y * a.acceleration.y + a.acceleration.z * a.acceleration.z);
  float rollRate = g.gyro.x * 57.3, yawRate = g.gyro.z * 57.3;   // rad/s to degrees per second

  // Fade the turn counters slowly, so only quick, deliberate moves add up to a spell.
  spin = spin * 0.97 + rollRate * dt;
  circle = circle * 0.985 + yawRate * dt;

  if (millis() > cooldown) {
    if (jab > 25) cast("FLICK", 400);                       // > about 2.5 g: a sharp jab
    else if (fabs(spin) > 120) { hue += 12000; spin = 0; cast("TWIST", 600); }
    else if (fabs(circle) > 300) { circle = 0; cast("CIRCLE", 1200); toggleLights(); }
  }

  palm.clear();
  if (millis() < glowUntil) {
    float left = (glowUntil - millis()) / 400.0;
    if (!strcmp(lastSpell, "FLICK")) palm.fill(palm.Color(255 * min(left, 1.0f), 255 * min(left, 1.0f), 255 * min(left, 1.0f)));   // white burst that fades
    else for (int i = 0; i < NUM_LEDS; i++) palm.setPixelColor(i, palm.ColorHSV(hue + i * 4000 + millis() * 40));        // swirling colour
  } else {
    palm.fill(palm.ColorHSV(hue, 255, 25 + 20 * sin(millis() / 400.0)));   // idle: a faint glow in the spell colour
  }
  palm.show();
  delay(20);
}
