// Smartwatch firmware: a round watch face with the time, steps, battery, and notifications that buzz.
// Board: XIAO ESP32-S3 in Wokwi with an ILI9341 screen standing in for the round 240x240 GC9A01.
// Real: your watch PCB (or a XIAO) with a GC9A01 round display. Libraries: Adafruit GFX Library,
// Adafruit ILI9341 (online) or Adafruit GC9A01A (real). Time comes from the internet (NTP) over Wi-Fi.
#define ONLINE_PROTOTYPE 1
#include <SPI.h>
#include <Adafruit_GFX.h>
#include <WiFi.h>
#include <time.h>
#if ONLINE_PROTOTYPE
  #include <Adafruit_ILI9341.h>
  Adafruit_ILI9341 tft(D1, D2, D3);          // CS, DC, RST
#else
  #include <Adafruit_GC9A01A.h>
  Adafruit_GC9A01A tft(D1, D2, D3);
#endif

const char *WIFI_NAME = "Wokwi-GUEST", *WIFI_PASS = "";
const char *TZ_UK = "GMT0BST,M3.5.0/1,M10.5.0";  // UK time with summer time rules
const int BTN = D0, MOTOR = D6, VBAT = D7;       // button, vibration motor (through a transistor), battery divider
const int CX = 120, CY = 120;                     // centre of the round face

GFXcanvas16 *frame;                               // draw into memory first, then copy to the screen: no flicker
int page = 0;                                     // 0 = clock, 1 = notification
String note = "";
unsigned long noteAt = 0;

void buzz(int ms) { digitalWrite(MOTOR, HIGH); delay(ms); digitalWrite(MOTOR, LOW); }

void hand(float frac, int len, int w, uint16_t col) {
  float a = frac * 2 * PI - PI / 2;               // 0 = 12 o'clock; angles go clockwise on screen
  int x = CX + cos(a) * len, y = CY + sin(a) * len;
  for (int d = -w / 2; d <= w / 2; d++) frame->drawLine(CX + d, CY, x + d, y, col);
}

void drawClock(struct tm &t) {
  frame->fillScreen(0x0000);
  for (int i = 0; i < 12; i++) {                  // hour ticks round the edge
    float a = i * PI / 6;
    frame->drawLine(CX + cos(a) * 105, CY + sin(a) * 105, CX + cos(a) * 115, CY + sin(a) * 115, i % 3 ? 0x7BEF : 0xFFFF);
  }
  hand((t.tm_hour % 12 + t.tm_min / 60.0) / 12, 55, 5, 0xFFFF);
  hand((t.tm_min + t.tm_sec / 60.0) / 60, 85, 3, 0xFFFF);
  hand(t.tm_sec / 60.0, 95, 1, 0xF800);
  frame->fillCircle(CX, CY, 5, 0xF800);
  char buf[16];
  strftime(buf, sizeof(buf), "%a %d", &t);
  frame->setTextColor(0x07FF); frame->setTextSize(2);
  frame->setCursor(CX - 36, 160); frame->print(buf);
  float v = analogReadMilliVolts(VBAT) * 2 / 1000.0;
  int pct = constrain((int)((v - 3.3) / 0.9 * 100), 0, 100);
  frame->setTextSize(1); frame->setTextColor(pct < 20 ? 0xF800 : 0x07E0);
  frame->setCursor(CX - 12, 60); frame->print(pct); frame->print("%");
}

void drawNote() {
  frame->fillScreen(0x0010);
  frame->setTextColor(0xFFFF); frame->setTextSize(2);
  frame->setCursor(40, 70); frame->print("Message");
  frame->setTextSize(1);
  for (int i = 0, line = 0; i < (int)note.length() && line < 8; i += 26, line++) {   // simple wrap at 26 characters
    frame->setCursor(30, 100 + line * 12);
    frame->print(note.substring(i, i + 26));
  }
}

void notify(String text) {
  note = text; noteAt = millis(); page = 1;
  buzz(120); delay(80); buzz(120);               // two short buzzes = message
}

void setup() {
  Serial.begin(115200);
  pinMode(BTN, INPUT_PULLUP);
  pinMode(MOTOR, OUTPUT);
  tft.begin();
  frame = new GFXcanvas16(240, 240);             // 240 x 240 x 2 bytes = 115 KB: needs the S3's memory
  WiFi.begin(WIFI_NAME, WIFI_PASS);
  configTzTime(TZ_UK, "pool.ntp.org");           // sets the clock from the internet as soon as Wi-Fi connects
  Serial.println("Type a message into the Serial Monitor to send a notification.");
}

bool was = false;
void loop() {
  bool down = digitalRead(BTN) == LOW;
  if (down && !was) page = 0;                     // button dismisses a notification
  was = down;
  if (page == 1 && millis() - noteAt > 8000) page = 0;
  if (Serial.available()) { String s = Serial.readStringUntil('\n'); s.trim(); if (s.length()) notify(s); }

  struct tm t;
  if (!getLocalTime(&t, 10)) { t = {}; }          // before NTP answers, show 00:00
  if (page == 0) drawClock(t); else drawNote();
  tft.drawRGBBitmap(0, 0, frame->getBuffer(), 240, 240);
  delay(200);
}
