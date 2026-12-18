// Tail-wag step counter: counts your steps and wags the tail faster the faster you walk.
// Hit your daily goal and the tail does a big celebration wag.
// Board: XIAO ESP32-S3 or C6. Libraries: ESP32Servo, Adafruit MPU6050, Adafruit SSD1306, Adafruit GFX.
#include <ESP32Servo.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_SSD1306.h>
#include <Wire.h>

const int TAIL = D0;
const long GOAL = 50;                   // set to 8000 for real; 50 so you can reach it in Wokwi
Servo tail;
Adafruit_MPU6050 imu;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

long steps = 0;
float avgMag = 9.8;
bool above = false;
unsigned long lastStep = 0;
float cadence = 0;                      // steps per minute
bool celebrated = false;

void draw() {
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("STEPS");
  oled.setTextSize(3); oled.setCursor(0, 12); oled.print(steps);
  oled.setTextSize(1); oled.setCursor(0, 44); oled.printf("%.0f steps/min", cadence);
  int w = min(128L, steps * 128 / GOAL);             // progress bar to the goal
  oled.drawRect(0, 56, 128, 8, SSD1306_WHITE); oled.fillRect(0, 56, w, 8, SSD1306_WHITE);
  oled.display();
}

void setup() {
  Serial.begin(115200);
  tail.attach(TAIL, 500, 2500);
  Wire.begin();
  if (!imu.begin()) Serial.println("No MPU6050");
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  draw();
}

void loop() {
  sensors_event_t a, g, t;
  imu.getEvent(&a, &g, &t);
  float mag = sqrt(a.acceleration.x * a.acceleration.x + a.acceleration.y * a.acceleration.y + a.acceleration.z * a.acceleration.z);
  avgMag = avgMag * 0.95 + mag * 0.05;
  // Same step detector as the fitness band: a peak above the average, with hysteresis and a minimum gap
  if (!above && mag > avgMag + 1.5 && millis() - lastStep > 250) {
    above = true; steps++;
    float gap = millis() - lastStep;
    if (gap < 2000) cadence = cadence * 0.7 + (60000.0 / gap) * 0.3;
    lastStep = millis();
    draw();
  }
  if (above && mag < avgMag) above = false;
  if (millis() - lastStep > 3000) cadence *= 0.98;   // stopped walking: cadence fades away

  float s = millis() / 1000.0;
  if (steps >= GOAL && !celebrated) {                // goal! a big, fast wag for 4 seconds
    celebrated = true;
    Serial.println("Goal reached!");
    unsigned long start = millis();
    while (millis() - start < 4000) { tail.write(90 + 60 * sin((millis() - start) / 1000.0 * 2 * PI * 4)); delay(15); }
  }
  // Wag speed follows walking speed: 100 steps/min = 1.5 wags a second
  float wagsPerSec = 0.3 + cadence / 70.0;
  float size = 15 + min(cadence / 4, 35.0f);
  tail.write(90 + size * sin(s * 2 * PI * wagsPerSec));
  delay(20);
}
