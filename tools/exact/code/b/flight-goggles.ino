// Winged flight goggles with a mode-switching HUD: an artificial horizon (pitch and roll), a heading
// compass, a G-meter and a stopwatch, on a tiny OLED in the goggles. One button cycles the modes.
// Board: XIAO ESP32-S3. Libraries: Adafruit MPU6050, Adafruit SSD1306, Adafruit GFX.
// (Heading comes from the gyro here, so it slowly drifts; add a BNO085 for a true compass.)
#include <Adafruit_MPU6050.h>
#include <Adafruit_SSD1306.h>
#include <Wire.h>

Adafruit_MPU6050 imu;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
const int MODE_BTN = D0;
enum Mode { HORIZON, COMPASS, GMETER, STOPWATCH };
const char *NAMES[] = { "HORIZON", "HEADING", "G-METER", "TIMER" };
int mode = HORIZON;
float pitch = 0, roll = 0, heading = 0, peakG = 1;
unsigned long lastT = 0, swStart = 0;

void setup() {
  Serial.begin(115200);
  pinMode(MODE_BTN, INPUT_PULLUP);
  Wire.begin();
  if (!imu.begin()) Serial.println("No MPU6050");
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  lastT = micros(); swStart = millis();
}

bool was = false;
void loop() {
  bool down = digitalRead(MODE_BTN) == LOW;
  if (down && !was) { mode = (mode + 1) % 4; if (mode == STOPWATCH) swStart = millis(); if (mode == GMETER) peakG = 1; }
  was = down;

  sensors_event_t a, g, t;
  imu.getEvent(&a, &g, &t);
  float dt = (micros() - lastT) / 1e6; lastT = micros();
  // Complementary filter: the gyro is smooth but drifts; the accelerometer knows "down" but is jumpy.
  // Trust the gyro 98 % for quick changes and the accelerometer 2 % to cancel the drift.
  float accPitch = atan2(-a.acceleration.x, sqrt(a.acceleration.y * a.acceleration.y + a.acceleration.z * a.acceleration.z)) * 57.3;
  float accRoll = atan2(a.acceleration.y, a.acceleration.z) * 57.3;
  pitch = 0.98 * (pitch + g.gyro.y * 57.3 * dt) + 0.02 * accPitch;
  roll  = 0.98 * (roll  + g.gyro.x * 57.3 * dt) + 0.02 * accRoll;
  heading = fmod(heading - g.gyro.z * 57.3 * dt + 360, 360);
  float gNow = sqrt(a.acceleration.x * a.acceleration.x + a.acceleration.y * a.acceleration.y + a.acceleration.z * a.acceleration.z) / 9.81;
  peakG = max(peakG, gNow);

  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE); oled.setTextSize(1);
  oled.setCursor(0, 0); oled.print(NAMES[mode]);
  int cx = 64, cy = 36;
  if (mode == HORIZON) {
    // The horizon line tilts with roll and moves up/down with pitch, opposite to your head (like a real one)
    float r = -roll / 57.3; int off = pitch * 0.8;
    int dx = 60 * cos(r), dy = 60 * sin(r);
    oled.drawLine(cx - dx, cy + off - dy, cx + dx, cy + off + dy, SSD1306_WHITE);
    oled.drawLine(cx - 12, cy, cx - 4, cy, SSD1306_WHITE); oled.drawLine(cx + 4, cy, cx + 12, cy, SSD1306_WHITE);   // your "wings"
    oled.drawPixel(cx, cy, SSD1306_WHITE);
    oled.setCursor(80, 0); oled.printf("P%+3.0f R%+3.0f", pitch, roll);
  } else if (mode == COMPASS) {
    const char *pts = "N...E...S...W...";
    for (int i = -3; i <= 3; i++) {                           // a scrolling tape, 45 degrees per letter
      int deg = ((int)(heading / 22.5) + i + 16) % 16;
      oled.setCursor(cx + i * 16 - (int)(fmod(heading, 22.5) / 22.5 * 16) - 3, 28);
      oled.print(pts[deg]);
    }
    oled.drawTriangle(cx - 4, 44, cx + 4, 44, cx, 38, SSD1306_WHITE);
    oled.setTextSize(2); oled.setCursor(40, 48); oled.printf("%03.0f", heading);
  } else if (mode == GMETER) {
    oled.setTextSize(3); oled.setCursor(10, 20); oled.printf("%.1fG", gNow);
    oled.setTextSize(1); oled.setCursor(10, 54); oled.printf("peak %.1fG", peakG);
  } else {
    unsigned long s = (millis() - swStart) / 1000;
    oled.setTextSize(3); oled.setCursor(10, 24); oled.printf("%02lu:%02lu", s / 60, s % 60);
  }
  oled.display();
  delay(20);
}
