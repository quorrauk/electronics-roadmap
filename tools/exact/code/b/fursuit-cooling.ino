// Fursuit cooling and heat monitor: a sensor inside the head measures temperature and humidity, works out
// how hot it really feels (the heat index), runs the fans faster as it gets hotter, and buzzes you
// when it's time for a break. Also reminds you every 30 minutes regardless.
// Board: XIAO ESP32-S3 online (ESP32-C6 for real). Libraries: DHT (online) or Adafruit SHT4x (real).
#define ONLINE_PROTOTYPE 1

#if ONLINE_PROTOTYPE
  #include <DHT.h>
  DHT dht(D0, DHT22);
#else
  #include <Adafruit_SHT4x.h>
  Adafruit_SHT4x sht;
#endif

const int FAN = D1, BUZZ_MOTOR = D2;        // both through MOSFETs for real (LEDs online)
const float WARN_HI = 32, DANGER_HI = 38;   // heat index in C: "caution" and "take it off now"
const unsigned long BREAK_EVERY = 30UL * 60 * 1000;

// Heat index: humid air feels hotter because sweat can't evaporate. This is the standard (Rothfusz) formula,
// worked in Fahrenheit because that's how it was published, then converted back.
float heatIndex(float c, float rh) {
  float f = c * 9 / 5 + 32;
  if (f < 80) return c;                     // below about 27 C, humidity hardly matters
  float hi = -42.379 + 2.04901523 * f + 10.14333127 * rh - 0.22475541 * f * rh - 0.00683783 * f * f
             - 0.05481717 * rh * rh + 0.00122874 * f * f * rh + 0.00085282 * f * rh * rh - 0.00000199 * f * f * rh * rh;
  return (hi - 32) * 5 / 9;
}

void buzz(int times, int ms) {
  for (int i = 0; i < times; i++) { digitalWrite(BUZZ_MOTOR, HIGH); delay(ms); digitalWrite(BUZZ_MOTOR, LOW); delay(ms); }
}

void setup() {
  Serial.begin(115200);
  pinMode(BUZZ_MOTOR, OUTPUT);
  ledcAttach(FAN, 25000, 8);                // 25 kHz: above hearing, so the fans don't whine
#if ONLINE_PROTOTYPE
  dht.begin();
#else
  sht.begin();
#endif
}

unsigned long lastBreak = 0, lastWarn = 0;
void loop() {
  float c, rh;
#if ONLINE_PROTOTYPE
  c = dht.readTemperature(); rh = dht.readHumidity();
#else
  sensors_event_t h, t; sht.getEvent(&h, &t); c = t.temperature; rh = h.relative_humidity;
#endif
  if (isnan(c)) { ledcWrite(FAN, 255); delay(1000); return; }   // sensor fault: fail safe, fans full

  float hi = heatIndex(c, rh);
  // Fan speed: off below 26 C feels-like, full at 34 C, a straight line in between, never below 30 % once on
  int duty = hi < 26 ? 0 : constrain(map(hi * 10, 260, 340, 77, 255), 77, 255);
  ledcWrite(FAN, duty);

  if (hi >= DANGER_HI && millis() - lastWarn > 20000) { Serial.println("DANGER: take the head off now"); buzz(5, 150); lastWarn = millis(); }
  else if (hi >= WARN_HI && millis() - lastWarn > 60000) { Serial.println("Caution: getting hot, plan a break"); buzz(2, 300); lastWarn = millis(); }
  if (millis() - lastBreak > BREAK_EVERY) { Serial.println("30 minutes: break time, drink some water"); buzz(3, 400); lastBreak = millis(); }

  static unsigned long p = 0;
  if (millis() - p > 2000) { p = millis(); Serial.printf("%.1f C  %.0f %%  feels like %.1f C  fan %d %%\n", c, rh, hi, duty * 100 / 255); }
  delay(200);
}
