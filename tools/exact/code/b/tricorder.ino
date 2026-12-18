// Pocket science scanner: one handheld with several sensors and a colour screen. NEXT flips between
// scan pages: atmosphere (temperature, humidity, pressure), distance, light level and orientation.
// Board: XIAO ESP32-S3. Libraries: Adafruit GFX, Adafruit ILI9341, Adafruit MPU6050, DHT (online) /
// Adafruit BME280 (real).
// Online: DHT22 instead of the BME280 (no pressure), an HC-SR04 for distance, an LDR for light.
#define ONLINE_PROTOTYPE 1

#include <SPI.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
#include <Adafruit_MPU6050.h>
#if ONLINE_PROTOTYPE
  #include <DHT.h>
  DHT dht(D6, DHT22);           // online stand-in for the BME280
#else
  #include <Adafruit_BME280.h>
  Adafruit_BME280 bme;
#endif

Adafruit_ILI9341 tft(D3, D2, -1);
Adafruit_MPU6050 imu;
const int TRIG = D7, ECHO = D9, LIGHT = D1, NEXT_BTN = D0;   // D9 is free because the screen doesn't need MISO
// LEFT/RIGHT became one NEXT button: the screen and sensors use up most of the XIAO's pins
const char *PAGES[] = { "ATMOSPHERE", "RANGE", "LIGHT", "ORIENTATION" };
int page = 0;
const uint16_t AMBER = 0xFD20, CYAN = 0x07FF, DIM = 0x2945;

// Distance from an echo: the sensor sends a click of ultrasound, and we time how long the echo takes.
// Sound travels about 0.343 mm per microsecond, and the echo goes there AND back, so divide by 2.
float distanceCm() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  long us = pulseIn(ECHO, HIGH, 30000);      // give up after 30 ms (about 5 m)
  return us ? us * 0.0343 / 2 : -1;
}

void frame() {
  tft.fillScreen(0);
  tft.drawRoundRect(2, 2, 316, 236, 12, AMBER);
  tft.fillRoundRect(2, 2, 316, 28, 12, AMBER);
  tft.setTextColor(0); tft.setTextSize(2); tft.setCursor(14, 9); tft.print(PAGES[page]);
  for (int i = 0; i < 4; i++) tft.fillCircle(250 + i * 16, 16, 4, i == page ? 0 : DIM);   // page dots
}

void value(int row, const char *label, String v, uint16_t col) {
  tft.fillRect(10, 50 + row * 45, 300, 40, 0);
  tft.setTextSize(1); tft.setTextColor(DIM); tft.setCursor(14, 50 + row * 45); tft.print(label);
  tft.setTextSize(3); tft.setTextColor(col); tft.setCursor(14, 62 + row * 45); tft.print(v);
}

void bar(int row, float k) {                // a simple bar graph under a value
  tft.drawRect(200, 66 + row * 45, 100, 16, DIM);
  tft.fillRect(201, 67 + row * 45, 98 * constrain(k, 0, 1), 14, CYAN);
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  pinMode(NEXT_BTN, INPUT_PULLUP);
  Wire.begin();
  imu.begin();
#if ONLINE_PROTOTYPE
  dht.begin();
#else
  bme.begin(0x76);
#endif
  SPI.begin(D8, -1, D10);       // clock and data out only: leaves D9 (MISO) free for the echo pin
  tft.begin(); tft.setRotation(1);
  frame();
}

bool was = false;
void loop() {
  bool n = digitalRead(NEXT_BTN) == LOW;
  if (n && !was) { page = (page + 1) % 4; frame(); }
  was = n;

  if (page == 0) {
#if ONLINE_PROTOTYPE
    float t = dht.readTemperature(), h = dht.readHumidity(), p = NAN;
#else
    float t = bme.readTemperature(), h = bme.readHumidity(), p = bme.readPressure() / 100.0;
#endif
    value(0, "TEMPERATURE", String(t, 1) + " C", AMBER);
    value(1, "HUMIDITY", String(h, 0) + " %", CYAN); bar(1, h / 100);
    value(2, "PRESSURE", isnan(p) ? String("--") : String(p, 0) + " hPa", AMBER);
  } else if (page == 1) {
    float d = distanceCm();
    value(0, "DISTANCE", d < 0 ? String("out of range") : String(d, 1) + " cm", CYAN); bar(0, d / 300);
  } else if (page == 2) {
    int raw = analogRead(LIGHT);
    value(0, "LIGHT LEVEL", String(raw * 100 / 4095) + " %", AMBER); bar(0, raw / 4095.0);
  } else {
    sensors_event_t a, g, t; imu.getEvent(&a, &g, &t);
    float tilt = atan2(a.acceleration.y, a.acceleration.z) * 57.3;
    float pitch = atan2(-a.acceleration.x, a.acceleration.z) * 57.3;
    value(0, "ROLL", String(tilt, 0) + " deg", CYAN);
    value(1, "PITCH", String(pitch, 0) + " deg", CYAN);
    value(2, "SPIN", String(g.gyro.z * 57.3, 0) + " deg/s", AMBER);
  }
  delay(250);
}
