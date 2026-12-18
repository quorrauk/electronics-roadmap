// Scene timer and aftercare reminder: a bedside timer that counts how long you've been going, gives a gentle
// check-in cue (a soft chime and a slow light pulse) at the interval you set, and when you press END
// switches to aftercare: warm low light and a checklist you tick off with the knob.
// Board: XIAO ESP32-S3 or C6. Libraries: Adafruit SSD1306, Adafruit GFX, Adafruit NeoPixel.
#include <Adafruit_SSD1306.h>
#include <Adafruit_NeoPixel.h>
#include <Wire.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
const int ENC_CLK = D0, ENC_DT = D1, ENC_SW = D2, LIGHT = D3, BUZZ = D6;
Adafruit_NeoPixel light(1, LIGHT, NEO_GRB + NEO_KHZ800);
enum Mode { SETUP, RUNNING, AFTERCARE };
Mode mode = SETUP;
int intervalMin = 15;                                  // check-in every N minutes
unsigned long startedAt = 0, lastCheck = 0, cueAt = 0;
const char *CARE[] = { "Water", "Warmth / blanket", "Something to eat", "Talk it through", "Plan a check-in tomorrow" };
const int NCARE = 5;
bool done[NCARE];
int cursor = 0;

// A rotary encoder gives two square waves a quarter-step apart. Which one changes first tells the direction.
int lastClk = HIGH;
int readTurn() {
  int clk = digitalRead(ENC_CLK), turn = 0;
  if (clk != lastClk && clk == LOW) turn = digitalRead(ENC_DT) == HIGH ? 1 : -1;
  lastClk = clk;
  return turn;
}
bool pressed() {
  static bool was = false; bool down = digitalRead(ENC_SW) == LOW;
  bool p = down && !was; was = down; return p;
}

void chime() { tone(BUZZ, 880, 120); delay(160); tone(BUZZ, 1320, 200); }   // soft two-note chime

void draw() {
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
  unsigned long s = (millis() - startedAt) / 1000;
  if (mode == SETUP) {
    oled.setTextSize(1); oled.setCursor(0, 0); oled.print("Check-in every:");
    oled.setTextSize(3); oled.setCursor(10, 20); oled.printf("%d min", intervalMin);
    oled.setTextSize(1); oled.setCursor(0, 56); oled.print("Turn to set, press to start");
  } else if (mode == RUNNING) {
    oled.setTextSize(1); oled.setCursor(0, 0); oled.print("Time");
    oled.setTextSize(3); oled.setCursor(4, 14); oled.printf("%lu:%02lu", s / 3600, (s / 60) % 60);
    unsigned long next = intervalMin * 60 - (millis() - lastCheck) / 1000;
    oled.setTextSize(1); oled.setCursor(0, 46); oled.printf("Next check-in %lu:%02lu", next / 60, next % 60);
    oled.setCursor(0, 56); oled.print("Hold knob 2 s: aftercare");
  } else {
    oled.setTextSize(1); oled.setCursor(0, 0); oled.print("Aftercare");
    for (int i = 0; i < NCARE; i++) {
      oled.setCursor(0, 12 + i * 10);
      oled.printf("%c[%c] %s", i == cursor ? '>' : ' ', done[i] ? 'x' : ' ', CARE[i]);
    }
  }
  oled.display();
}

void setup() {
  Serial.begin(115200);
  pinMode(ENC_CLK, INPUT_PULLUP); pinMode(ENC_DT, INPUT_PULLUP); pinMode(ENC_SW, INPUT_PULLUP);
  light.begin();
  Wire.begin(); oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
}

unsigned long holdStart = 0;
void loop() {
  int turn = readTurn();
  bool p = pressed();
  if (mode == SETUP) {
    intervalMin = constrain(intervalMin + turn * 5, 5, 60);
    if (p) { mode = RUNNING; startedAt = lastCheck = millis(); Serial.println("Started"); }
    light.setPixelColor(0, 0);
  } else if (mode == RUNNING) {
    if (millis() - lastCheck > intervalMin * 60000UL) { lastCheck = millis(); cueAt = millis(); chime(); Serial.println("Check-in time"); }
    // For 10 s after a cue, the light breathes slowly in soft blue: a nudge, not an alarm
    if (millis() - cueAt < 10000 && cueAt) light.setPixelColor(0, light.Color(0, 0, 40 + 40 * sin(millis() / 400.0)));
    else light.setPixelColor(0, light.Color(8, 2, 0));
    if (digitalRead(ENC_SW) == LOW) { if (!holdStart) holdStart = millis(); }
    else holdStart = 0;
    if (holdStart && millis() - holdStart > 2000) {
      mode = AFTERCARE; holdStart = 0; memset(done, 0, sizeof(done)); cursor = 0;
      Serial.printf("Ended after %lu minutes. Aftercare.\n", (millis() - startedAt) / 60000);
      chime();
    }
  } else {
    cursor = (cursor + turn + NCARE) % NCARE;
    if (p) done[cursor] = !done[cursor];
    light.setPixelColor(0, light.Color(120, 50, 10));          // warm, low, cosy
    bool all = true; for (bool d : done) all &= d;
    if (all) { Serial.println("All done. Take care."); delay(1500); mode = SETUP; }
  }
  light.show();
  draw();
  delay(2);
}
