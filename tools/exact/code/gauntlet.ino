// Six-gem power gauntlet: collect the gems one by one, power up, then snap (or clench your fist)
// to set off a Home Assistant scene.
// Board: Seeed XIAO ESP32-S3 Sense (its microphone hears the snap), ESP32 core 3.x. Library: Adafruit NeoPixel
// Online, a SNAP button stands in for the microphone, and a knob for the flex sensor.

#define ONLINE_PROTOTYPE 1

#include <Adafruit_NeoPixel.h>
#include <WiFi.h>
#include <HTTPClient.h>
#if !ONLINE_PROTOTYPE
#include <ESP_I2S.h>
I2SClass mic;
#endif

// ---------- Your settings ----------
const char *WIFI_NAME = "Wokwi-GUEST";
const char *WIFI_PASS = "";
const char *WEBHOOK = "";   // e.g. "http://homeassistant.local:8123/api/webhook/your-long-secret-id". Empty = just print
const int SNAP_LEVEL = 9000;                 // how loud a snap must be (0-32767). Tune in "Hear a snap"
const int CLENCH_ON = 2600, CLENCH_OFF = 2200;   // flex sensor readings for a clenched / open fist

// ---------- Pins ----------
const int GEMS_PIN = D2, COLLECT_PIN = D1, BUZZER_PIN = D3, FLEX_PIN = D0;
#if ONLINE_PROTOTYPE
const int SNAP_BUTTON = D8;
#endif

const int GEMS = 6;
Adafruit_NeoPixel gems(GEMS, GEMS_PIN, NEO_GRB + NEO_KHZ800);
const uint8_t COLOURS[GEMS][3] = { {140, 0, 255}, {0, 60, 255}, {255, 0, 0}, {255, 190, 0}, {0, 255, 40}, {255, 90, 0} };
const int CHIME[GEMS] = { 523, 587, 659, 784, 880, 1047 };   // a rising note for each gem

enum State { COLLECTING, SURGE, READY, FIRED };
State state = COLLECTING;
unsigned long stateStart = 0;
int collected = 0;

void go(State s) { state = s; stateStart = millis(); }

void setGem(int i, float level) {
  level = constrain(level, 0.0f, 1.0f);
  gems.setPixelColor(i, gems.Color(COLOURS[i][0] * level, COLOURS[i][1] * level, COLOURS[i][2] * level));
}

// ---------- Triggers ----------
bool snapped() {
#if ONLINE_PROTOTYPE
  static bool was = false;
  bool now = digitalRead(SNAP_BUTTON) == LOW, fired = now && !was;
  was = now;
  return fired;
#else
  // A snap is a very loud spike that's over quickly. Speech and music stay loud for longer.
  static unsigned long spikeAt = 0;
  static int spikePeak = 0;
  int16_t buf[160];                                         // 10 ms of sound at 16 kHz
  size_t got = mic.readBytes((char *)buf, sizeof(buf)) / 2;
  int peak = 0;
  for (size_t i = 0; i < got; i++) peak = max(peak, abs((int)buf[i]));
  unsigned long now = millis();
  if (!spikeAt && peak > SNAP_LEVEL) { spikeAt = now; spikePeak = peak; return false; }
  if (spikeAt && now - spikeAt > 30) {
    bool quiet = peak < spikePeak / 4;                      // gone quiet again = a snap
    if (quiet || now - spikeAt > 80) { spikeAt = 0; return quiet; }
  }
  return false;
#endif
}

bool clenched() {                                           // flex sensor, with hysteresis
  static bool closed = false;
  int v = analogRead(FLEX_PIN);
  bool was = closed;
  if (v > CLENCH_ON) closed = true;
  if (v < CLENCH_OFF) closed = false;
  return closed && !was;                                    // only the moment you clench
}

void sendWebhook() {
  if (!strlen(WEBHOOK)) { Serial.println("SNAP! (no webhook set, so nothing else happens)"); return; }
  if (WiFi.status() != WL_CONNECTED) { Serial.println("SNAP! But no Wi-Fi"); return; }
  HTTPClient http;
  http.begin(WEBHOOK);
  http.addHeader("Content-Type", "application/json");
  int code = http.POST("{\"gems\":6}");
  Serial.printf("SNAP! Home Assistant answered %d\n", code);
  http.end();
}

void setup() {
  Serial.begin(115200);
  pinMode(COLLECT_PIN, INPUT_PULLUP);
  analogReadResolution(12);
  gems.begin();
  gems.setBrightness(80);
#if ONLINE_PROTOTYPE
  pinMode(SNAP_BUTTON, INPUT_PULLUP);
#else
  mic.setPinsPdmRx(42, 41);                                 // the Sense board's built-in microphone
  mic.begin(I2S_MODE_PDM_RX, 16000, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO);
#endif
  WiFi.begin(WIFI_NAME, WIFI_PASS);
}

void loop() {
  static bool wasDown = false;
  static unsigned long downAt = 0;
  unsigned long now = millis(), t = now - stateStart;
  bool down = digitalRead(COLLECT_PIN) == LOW;
  if (down && !wasDown) downAt = now;
  if (!down && wasDown) {                                   // button released
    if (now - downAt > 1000) { collected = 0; go(COLLECTING); Serial.println("Gems reset"); }
    else if (state == COLLECTING && collected < GEMS) {
      tone(BUZZER_PIN, CHIME[collected], 150);
      Serial.printf("Gem %d collected\n", ++collected);
      if (collected == GEMS) go(SURGE);
    }
  }
  wasDown = down;
  bool trigger = snapped() | clenched();

  gems.clear();
  switch (state) {
    case COLLECTING:
      for (int i = 0; i < collected; i++) setGem(i, 0.6 + 0.2 * sin(now / 400.0 + i));
      break;
    case SURGE:                                             // all six flare and flicker, then settle
      for (int i = 0; i < GEMS; i++) setGem(i, t < 2000 ? (random(0, 10) > 3 ? 1.0 : 0.3) : 1.0 - (t - 2000) / 2000.0 * 0.4);
      if (t < 2000) tone(BUZZER_PIN, 200 + t / 3);
      else noTone(BUZZER_PIN);
      if (t > 3000) go(READY);
      break;
    case READY:                                             // a wave runs across the gems
      for (int i = 0; i < GEMS; i++) setGem(i, 0.45 + 0.35 * sin(now / 300.0 - i * 0.8));
      if (trigger) { go(FIRED); sendWebhook(); }
      break;
    case FIRED:                                             // white flash, then every other gem fades out
      if (t < 200) gems.fill(gems.Color(255, 255, 255));
      else for (int i = 0; i < GEMS; i++) setGem(i, i % 2 ? 0.8 : max(0.0f, 0.8f - (t - 200) / 1500.0f));
      if (t > 3000) go(READY);
      break;
  }
  gems.show();
#if ONLINE_PROTOTYPE
  delay(15);
#endif
}
