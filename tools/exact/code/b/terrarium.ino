// Smart glowing terrarium: keeps the humidity right with a mister, runs grow lights by the clock,
// and glows softly at night.
// Board: XIAO ESP32-S3 online (the ESP32-C6 for real: same pins by name). Libraries: Adafruit NeoPixel,
// DHT sensor library (online stand-in) or Adafruit SHT4x (the real sensor).
#define ONLINE_PROTOTYPE 1

#include <Adafruit_NeoPixel.h>
#include <WiFi.h>
#include <time.h>
#if ONLINE_PROTOTYPE
  #include <DHT.h>
  DHT dht(D0, DHT22);             // Wokwi has no SHT40, so the DHT22 stands in
#else
  #include <Adafruit_SHT4x.h>
  Adafruit_SHT4x sht;
  const char *WIFI_NAME = "your-wifi";
  const char *WIFI_PASS = "your-password";
#endif

const int MIST = D1;              // MOSFET gate -> ultrasonic mister
const int GROW = D2;              // MOSFET gate -> white/red grow LED strip
const int GLOW_PIN = D3;          // WS2812 night glow
Adafruit_NeoPixel glow(12, GLOW_PIN, NEO_GRB + NEO_KHZ800);

// What the plants want. Tropical terrarium plants like 70-90 % humidity.
const float HUM_LOW = 70, HUM_HIGH = 80;   // mist below 70 %, stop at 80 %: the gap stops it flicking on and off
const int MIST_MAX_S = 30;                 // never mist longer than this in one go (in case the sensor fails)
const int LIGHTS_ON = 8, LIGHTS_OFF = 20;  // grow lights 08:00 to 20:00 (12 hours)
const float TOO_HOT = 30;                  // above this, lights off to cool down

bool misting = false;
unsigned long mistStarted = 0;

int hourNow() {
#if ONLINE_PROTOTYPE
  return (millis() / 5000) % 24;           // online, a "day" passes every 2 minutes so you can watch it
#else
  struct tm t;
  if (!getLocalTime(&t, 100)) return 12;   // no clock yet: assume daytime
  return t.tm_hour;
#endif
}

bool readAir(float &temp, float &hum) {
#if ONLINE_PROTOTYPE
  temp = dht.readTemperature();
  hum = dht.readHumidity();
  return !isnan(temp) && !isnan(hum);
#else
  sensors_event_t h, t;
  if (!sht.getEvent(&h, &t)) return false;
  temp = t.temperature; hum = h.relative_humidity;
  return true;
#endif
}

void setup() {
  Serial.begin(115200);
  pinMode(MIST, OUTPUT); pinMode(GROW, OUTPUT);
  glow.begin(); glow.setBrightness(40);
#if ONLINE_PROTOTYPE
  dht.begin();
#else
  sht.begin();
  WiFi.begin(WIFI_NAME, WIFI_PASS);
  configTzTime("GMT0BST,M3.5.0/1,M10.5.0", "pool.ntp.org");   // UK time, with British Summer Time
#endif
}

void loop() {
  float temp, hum;
  bool ok = readAir(temp, hum);
  int hour = hourNow();
  bool day = hour >= LIGHTS_ON && hour < LIGHTS_OFF;

  // Humidity with a gap (hysteresis) and a safety time limit
  if (!ok) misting = false;                                   // sensor fault: fail safe, mister off
  else if (!misting && hum < HUM_LOW) { misting = true; mistStarted = millis(); }
  else if (misting && hum >= HUM_HIGH) misting = false;
  if (misting && millis() - mistStarted > MIST_MAX_S * 1000UL) misting = false;
  digitalWrite(MIST, misting);

  // Grow lights by the clock, unless it's too hot
  bool grow = day && !(ok && temp > TOO_HOT);
  digitalWrite(GROW, grow);

  // Night glow: a slow "breathing" blue-green, only when the grow lights are off
  float breathe = (sin(millis() / 2000.0) + 1) / 2;          // 0 -> 1 -> 0 over about 12 seconds
  for (int i = 0; i < glow.numPixels(); i++) {
    if (day) glow.setPixelColor(i, 0);
    else glow.setPixelColor(i, glow.Color(0, 40 + 80 * breathe, 60 + 100 * breathe));
  }
  glow.show();

  static unsigned long lastPrint = 0;
  if (millis() - lastPrint > 2000) {
    lastPrint = millis();
    Serial.printf("%02d:00  %.1f C  %.0f %%  mist %s  grow %s\n", hour, temp, hum, misting ? "ON" : "off", grow ? "ON" : "off");
  }
  delay(50);
}
