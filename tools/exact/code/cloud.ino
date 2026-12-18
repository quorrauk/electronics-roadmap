// Mood weather cloud: a cloud lamp that shows the real forecast for the next few hours.
// Board: Seeed XIAO ESP32-S3 in Wokwi; your ESP32-C6 Super Mini works too (change the pins). ESP32 core 3.x
// Libraries: Adafruit NeoPixel, ArduinoJson (v7). Real build: DFRobotDFPlayerMini for thunder (optional)
// Weather from Open-Meteo: free, no account or key.

#define HAS_PLAYER 0          // 1 = a DFPlayer + speaker for real thunder

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <Adafruit_NeoPixel.h>
#include <time.h>
#if HAS_PLAYER
#include <DFRobotDFPlayerMini.h>
DFRobotDFPlayerMini player;   // 0001.mp3 = a thunder rumble
#endif

// ---------- Your settings ----------
const char *WIFI_NAME = "Wokwi-GUEST";
const char *WIFI_PASS = "";
const float LATITUDE = 51.51, LONGITUDE = -0.13;   // your town (look it up on a map)
const int HOURS_AHEAD = 6;                          // show the worst weather in the next 6 hours
const int QUIET_FROM = 22, QUIET_UNTIL = 7;         // dim and silent at night (24-hour clock)
const char *TIMEZONE = "GMT0BST,M3.5.0/1,M10.5.0";  // UK time, with summer time

// ---------- LEDs: the cloud, then the rain strands ----------
const int LED_PIN = D2, BUTTON_PIN = D1, BUZZER_PIN = D3;
const int CLOUD = 16, STRANDS = 3, PER_STRAND = 8;
Adafruit_NeoPixel px(CLOUD + STRANDS * PER_STRAND, LED_PIN, NEO_GRB + NEO_KHZ800);
int rainLed(int strand, int drop) {                 // LED number of a drop on a strand (drop 0 = top)
  return CLOUD + strand * PER_STRAND + drop;        // the strands are chained one after another
}

enum Weather { SUN, CLOUDY, RAIN, SNOW, STORM };
const char *NAMES[] = { "SUN", "CLOUDY", "RAIN", "SNOW", "STORM" };
Weather weather = CLOUDY;
bool manual = false;                                // true = you chose a weather with the button
unsigned long manualUntil = 0, lastFetch = 0, nextBolt = 0, flashEnd = 0;
float drop[STRANDS];                                // where each strand's raindrop is (0 to PER_STRAND)

// Open-Meteo weather codes, grouped
Weather fromCode(int code) {
  if (code >= 95) return STORM;                     // 95-99 thunderstorm
  if ((code >= 71 && code <= 77) || code == 85 || code == 86) return SNOW;
  if (code >= 51) return RAIN;                      // drizzle, rain, showers
  if (code >= 2) return CLOUDY;                     // 2-3 cloudy, 45-48 fog
  return SUN;                                       // 0-1 clear
}

bool fetchForecast() {
  if (WiFi.status() != WL_CONNECTED) return false;
  WiFiClientSecure tls;
  tls.setInsecure();                                // fine for public weather data with no secrets
  HTTPClient http;
  char url[200];
  snprintf(url, sizeof(url), "https://api.open-meteo.com/v1/forecast?latitude=%.2f&longitude=%.2f&hourly=weather_code&forecast_hours=%d",
           LATITUDE, LONGITUDE, HOURS_AHEAD);
  http.begin(tls, url);
  int status = http.GET();
  if (status != 200) { Serial.printf("Weather error %d\n", status); http.end(); return false; }
  String body = http.getString();
  http.end();
  JsonDocument doc;
  if (deserializeJson(doc, body)) { Serial.println("Couldn't read the forecast"); return false; }
  int worst = 0;
  for (int i = 0; i < HOURS_AHEAD; i++) worst = max(worst, doc["hourly"]["weather_code"][i].as<int>());
  weather = fromCode(worst);
  Serial.printf("Worst code in the next %d hours: %d -> %s\n", HOURS_AHEAD, worst, NAMES[weather]);
  return true;
}

bool quietHours() {
  struct tm now;
  if (!getLocalTime(&now, 10)) return false;        // time not known yet
  return now.tm_hour >= QUIET_FROM || now.tm_hour < QUIET_UNTIL;
}

void fillCloud(uint8_t r, uint8_t g, uint8_t b, float level) {
  for (int i = 0; i < CLOUD; i++) px.setPixelColor(i, px.Color(r * level, g * level, b * level));
}

void draw(unsigned long now) {
  px.clear();
  float slow = sin(now / 2500.0);
  switch (weather) {
    case SUN:
      fillCloud(255, 150, 30, 0.7 + 0.2 * slow);
      break;
    case CLOUDY:                                    // patches of light drifting round the cloud
      for (int i = 0; i < CLOUD; i++) {
        float v = 0.35 + 0.25 * sin(now / 1500.0 + i * 0.7);
        px.setPixelColor(i, px.Color(200 * v, 200 * v, 210 * v));
      }
      break;
    case RAIN:
    case STORM:
    case SNOW: {
      bool snow = weather == SNOW;
      fillCloud(snow ? 160 : 60, snow ? 160 : 70, snow ? 180 : 110, 0.5);
      for (int s = 0; s < STRANDS; s++) {           // each strand has a drop that falls and fades
        drop[s] += snow ? 0.04 : 0.15 + s * 0.03;
        if (drop[s] >= PER_STRAND + 3) drop[s] = -random(0, 6);
        for (int d = 0; d < PER_STRAND; d++) {
          float dist = drop[s] - d;                 // how far behind the drop this LED is
          if (dist >= 0 && dist < 3) {
            float v = 1 - dist / 3;
            px.setPixelColor(rainLed(s, d), snow ? px.Color(200 * v, 200 * v, 220 * v) : px.Color(0, 60 * v, 255 * v));
          }
        }
      }
      if (weather == STORM) {
        if (now > nextBolt) {                       // a burst of 2-4 flashes, then a pause
          flashEnd = now + random(60, 160);
          nextBolt = now + (random(0, 3) ? random(100, 250) : random(3000, 8000));
          if (!quietHours()) {
#if HAS_PLAYER
            player.play(1);
#else
            tone(BUZZER_PIN, random(60, 110), 250);
#endif
          }
        }
        if (now < flashEnd) fillCloud(220, 220, 255, 1.0);
      }
      break;
    }
  }
  px.setBrightness(quietHours() ? 20 : 120);
  px.show();
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  px.begin();
  for (int s = 0; s < STRANDS; s++) drop[s] = -random(0, 8);
#if HAS_PLAYER
  Serial1.begin(9600, SERIAL_8N1, D7, D6);
  player.begin(Serial1);
  player.volume(15);
#endif
  WiFi.begin(WIFI_NAME, WIFI_PASS);
  Serial.print("Connecting to Wi-Fi");
  for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) { delay(250); Serial.print("."); }
  Serial.println();
  configTzTime(TIMEZONE, "pool.ntp.org");
  fetchForecast();
  lastFetch = millis();
}

void loop() {
  static bool was = false;
  unsigned long now = millis();
  bool down = digitalRead(BUTTON_PIN) == LOW;
  if (down && !was) {                               // button: try each weather for 30 seconds
    weather = (Weather)((weather + 1) % 5);
    manual = true;
    manualUntil = now + 30000;
    Serial.printf("Showing %s for 30 s\n", NAMES[weather]);
  }
  was = down;
  if ((manual && now > manualUntil) || now - lastFetch > 30UL * 60 * 1000) {   // back to live every 30 min
    manual = false;
    lastFetch = now;
    fetchForecast();
  }
  draw(now);
  delay(20);
}
