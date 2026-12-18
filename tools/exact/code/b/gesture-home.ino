// Gesture ring: flick your hand left, right, up or down and Home Assistant does something.
// Board: XIAO ESP32-S3 (or C6). Library: Adafruit MPU6050. Sends each gesture to a Home Assistant webhook.
// Online, Wokwi can't reach your Home Assistant, so it just prints the gesture.
#define ONLINE_PROTOTYPE 1

#include <Adafruit_MPU6050.h>
#include <Wire.h>
#if !ONLINE_PROTOTYPE
  #include <WiFi.h>
  #include <HTTPClient.h>
  const char *WIFI_NAME = "your-wifi";
  const char *WIFI_PASS = "your-password";
  const char *HA_URL = "http://homeassistant.local:8123/api/webhook/gesture-ring-7f3k";  // make the id hard to guess
#endif

Adafruit_MPU6050 imu;
const int LED = D2;          // a small LED that blinks when a gesture is recognised

// A flick is a short, sharp turn of the wrist. The gyroscope measures how fast you're turning (degrees per second)
// round each axis, so a flick is a big spike on one axis.
const float FLICK = 200;     // deg/s: how hard a flick must be. Normal arm movement stays under about 100.
const int QUIET_MS = 600;    // after a gesture, ignore the "bounce back" movement for this long

void sendGesture(const char *g) {
  Serial.printf("Gesture: %s\n", g);
  digitalWrite(LED, HIGH);
#if !ONLINE_PROTOTYPE
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(HA_URL);
    http.addHeader("Content-Type", "application/json");
    int code = http.POST(String("{\"gesture\":\"") + g + "\"}");
    Serial.printf("Home Assistant answered %d\n", code);   // 200 = it got it
    http.end();
  }
#endif
  delay(80);
  digitalWrite(LED, LOW);
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  Wire.begin();                                // SDA = D4, SCL = D5
  if (!imu.begin()) { Serial.println("No MPU6050: check SDA/SCL"); while (true) delay(1000); }
  imu.setGyroRange(MPU6050_RANGE_1000_DEG);    // flicks are fast: the default 250 deg/s range would clip
  imu.setFilterBandwidth(MPU6050_BAND_44_HZ);  // smooth out tiny shakes
#if !ONLINE_PROTOTYPE
  WiFi.begin(WIFI_NAME, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) { delay(300); Serial.print("."); }
  Serial.println(" Wi-Fi connected");
#endif
  Serial.println("Ready: flick left, right, up or down.");
}

unsigned long quietUntil = 0;
void loop() {
  sensors_event_t a, g, t;
  imu.getEvent(&a, &g, &t);
  float yaw = g.gyro.z * 57.3;     // rad/s -> deg/s. Turning your hand left/right (like waving) is round Z
  float pitch = g.gyro.x * 57.3;   // tipping your hand up/down is round X (ring on a finger, chip facing up)

  if (millis() > quietUntil) {
    // The biggest axis wins, so a diagonal flick counts as whichever way it went most.
    if (abs(yaw) > FLICK && abs(yaw) > abs(pitch)) { sendGesture(yaw > 0 ? "left" : "right"); quietUntil = millis() + QUIET_MS; }
    else if (abs(pitch) > FLICK) { sendGesture(pitch > 0 ? "up" : "down"); quietUntil = millis() + QUIET_MS; }
  }
  delay(10);                       // 100 readings a second: fast enough to catch a 100 ms flick
}
