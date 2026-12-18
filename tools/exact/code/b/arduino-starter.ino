// Sensor dashboard: temperature, humidity and light level on a small OLED screen.
// Board: XIAO ESP32-S3 (Wokwi and real). Libraries: Adafruit SSD1306, Adafruit GFX Library,
// plus DHT sensor library (online) or Adafruit BME280 Library (real).
#define ONLINE_PROTOTYPE 1      // 1 = Wokwi's DHT22 sensor, 0 = a real BME280 board

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#if ONLINE_PROTOTYPE
  #include <DHT.h>
  DHT dht(D2, DHT22);           // the DHT22 talks on one data wire, here pin D2
#else
  #include <Adafruit_BME280.h>
  Adafruit_BME280 bme;          // the BME280 shares the I2C wires (D4, D5) with the screen
#endif

const int LIGHT_PIN = D0;       // the light sensor module's AO (analog out) pin
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

float tempC = 0, humidity = 0;
int lightPct = 0;
float history[64];              // the last 64 temperatures, for a little graph
int head = 0;
unsigned long lastRead = 0;

void readSensors() {
#if ONLINE_PROTOTYPE
  float t = dht.readTemperature(), h = dht.readHumidity();
#else
  float t = bme.readTemperature(), h = bme.readHumidity();
#endif
  if (!isnan(t)) tempC = t;     // isnan = "is not a number": the sensor didn't answer this time, keep the old value
  if (!isnan(h)) humidity = h;
  // More light = lower resistance in the LDR = lower voltage on this module, so flip it round: bright = 100%.
  lightPct = 100 - analogRead(LIGHT_PIN) * 100 / 4095;
  history[head] = tempC;
  head = (head + 1) % 64;
}

void drawGraph() {
  float lo = 1000, hi = -1000;
  for (float v : history) { lo = min(lo, v); hi = max(hi, v); }
  if (hi - lo < 1) hi = lo + 1;  // never divide by zero, and show at least 1 degree of range
  for (int i = 0; i < 64; i++) {
    float v = history[(head + i) % 64];           // oldest first, so the graph scrolls left
    int y = 63 - (v - lo) / (hi - lo) * 20;
    oled.drawPixel(64 + i, y, SSD1306_WHITE);
  }
}

void draw() {
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  oled.setTextSize(2);
  oled.setCursor(0, 0);
  oled.print(tempC, 1); oled.print((char)247); oled.print("C");   // char 247 is the degree sign in this font
  oled.setTextSize(1);
  oled.setCursor(0, 22); oled.print("Humidity "); oled.print(humidity, 0); oled.print("%");
  oled.setCursor(0, 34); oled.print("Light    "); oled.print(lightPct); oled.print("%");
  oled.drawRect(0, 46, 52, 8, SSD1306_WHITE);                      // a light-level bar
  oled.fillRect(0, 46, lightPct * 52 / 100, 8, SSD1306_WHITE);
  if (tempC > 26) { oled.setCursor(0, 56); oled.print("Too warm!"); }
  drawGraph();
  oled.display();               // nothing appears until display() sends the picture
}

void setup() {
  Serial.begin(115200);
  Wire.begin();                 // XIAO I2C: SDA = D4, SCL = D5
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("Screen not found at 0x3C: check SDA/SCL");
#if ONLINE_PROTOTYPE
  dht.begin();
#else
  if (!bme.begin(0x76)) Serial.println("BME280 not found at 0x76: try 0x77, or run an I2C scanner");
#endif
  readSensors();
  for (float &v : history) v = tempC;
}

void loop() {
  if (millis() - lastRead >= 2000) {      // the DHT22 can only be read every 2 seconds
    lastRead = millis();
    readSensors();
    Serial.printf("%.1f C  %.0f %%  light %d %%\n", tempC, humidity, lightPct);
  }
  draw();
  delay(100);
}
