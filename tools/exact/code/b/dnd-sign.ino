// Discreet door sign: an e-paper sign for a room door showing WELCOME, OCCUPIED or DO NOT DISTURB.
// Press the button to change it. E-paper keeps its picture with no power at all, so the board sleeps
// between presses and a small battery lasts for months.
// Board: XIAO ESP32-C6 or S3. Libraries: GxEPD2 + Adafruit GFX (real), Adafruit SSD1306 (online).
// Online an OLED stands in for the e-paper (Wokwi has no e-paper screen).
#define ONLINE_PROTOTYPE 1
#include <Adafruit_GFX.h>
#if ONLINE_PROTOTYPE
  #include <Adafruit_SSD1306.h>
  #include <Wire.h>
  Adafruit_SSD1306 screen(128, 64, &Wire, -1);
  const uint16_t INK = SSD1306_WHITE, PAPER = SSD1306_BLACK;
#else
  #include <GxEPD2_BW.h>
  #include <Fonts/FreeSansBold18pt7b.h>
  #include <Fonts/FreeSans9pt7b.h>
  // Waveshare-style 2.9" black and white panel. Pins: CS D3, DC D2, RST D1, BUSY D6; SPI on D8 (SCK) and D10 (MOSI).
  GxEPD2_BW<GxEPD2_290_T94_V2, GxEPD2_290_T94_V2::HEIGHT> screen(GxEPD2_290_T94_V2(D3, D2, D1, D6));
  const uint16_t INK = GxEPD_BLACK, PAPER = GxEPD_WHITE;
#endif

const int BTN = D0;
// The state is kept in RTC memory, which survives deep sleep (but not a battery change)
RTC_DATA_ATTR int state = 0;
const char *BIG[] = { "WELCOME", "OCCUPIED", "DO NOT DISTURB" };
const char *SMALL[] = { "Please knock", "Back soon", "Thank you" };

void show() {
  Serial.printf("Sign: %s / %s\n", BIG[state], SMALL[state]);
#if ONLINE_PROTOTYPE
  screen.clearDisplay();
  screen.setTextColor(INK);
  screen.setTextSize(state == 2 ? 1 : 2); screen.setCursor(4, 16); screen.print(BIG[state]);
  screen.setTextSize(1); screen.setCursor(4, 48); screen.print(SMALL[state]);
  screen.drawRect(0, 0, 128, 64, INK);
  screen.display();
#else
  screen.setRotation(1);                       // landscape
  screen.setFullWindow();
  screen.firstPage();
  do {                                          // GxEPD2 draws in pages to save memory: this loop repeats per page
    screen.fillScreen(PAPER);
    screen.drawRoundRect(4, 4, 288, 120, 10, INK);
    screen.setTextColor(INK);
    screen.setFont(&FreeSansBold18pt7b);
    int16_t x, y; uint16_t w, h;
    screen.getTextBounds(BIG[state], 0, 0, &x, &y, &w, &h);
    screen.setCursor((296 - w) / 2 - x, 60);   // centred
    screen.print(BIG[state]);
    screen.setFont(&FreeSans9pt7b);
    screen.getTextBounds(SMALL[state], 0, 0, &x, &y, &w, &h);
    screen.setCursor((296 - w) / 2 - x, 100);
    screen.print(SMALL[state]);
  } while (screen.nextPage());
  screen.hibernate();                           // the panel draws no power at all now
#endif
}

void setup() {
  Serial.begin(115200);
  pinMode(BTN, INPUT_PULLUP);
#if ONLINE_PROTOTYPE
  Wire.begin(); screen.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  show();
#else
  screen.init(115200);
  if (esp_sleep_get_wakeup_cause() == ESP_SLEEP_WAKEUP_EXT1) state = (state + 1) % 3;   // woken by the button
  show();
  // Sleep until the button pulls D0 low. D0 is GPIO1 on the XIAO S3 (change the mask for the C6: D0 is GPIO0).
  esp_sleep_enable_ext1_wakeup(1ULL << 1, ESP_EXT1_WAKEUP_ANY_LOW);
  Serial.println("Sleeping");
  Serial.flush();
  esp_deep_sleep_start();
#endif
}

bool was = false;
void loop() {                                   // only reached online: real boards are asleep
  bool down = digitalRead(BTN) == LOW;
  if (down && !was) { state = (state + 1) % 3; show(); }
  was = down;
  delay(20);
}
