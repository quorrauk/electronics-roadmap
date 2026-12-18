// Gadget utility belt: a torch with modes (bright, dim, red night-vision, SOS strobe), pouch lights that
// come on when you open a pouch (a magnet and reed switch in the flap), a sound board, and a battery gauge
// on a small OLED on the buckle.
// Board: XIAO ESP32-S3 or C6. Libraries: Adafruit SSD1306, Adafruit GFX, Adafruit NeoPixel.
// Online: the reed switches are slide switches and the battery is a knob.
#include <Adafruit_SSD1306.h>
#include <Adafruit_NeoPixel.h>
#include <Wire.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);      // 0.96 inch OLED on the buckle
const int TORCH = D0, POUCH_LEDS = D1, MODE_BTN = D2, SOUND_BTN = D3, POUCH1 = D6, POUCH2 = D7, BATT = D8, BUZZ = D9;
Adafruit_NeoPixel torch(7, TORCH, NEO_GRB + NEO_KHZ800);    // a 7-LED jewel makes a good torch
Adafruit_NeoPixel pouch(2, POUCH_LEDS, NEO_GRB + NEO_KHZ800);
const char *MODES[] = { "OFF", "BRIGHT", "DIM", "NIGHT", "SOS" };
int mode = 0;

// SOS in Morse: ... --- ... (dot = 1 unit on, dash = 3, gaps of 1 between parts, 3 between letters)
const char *SOS = "1010100011101110111000101010000000";
bool sosLit() { return SOS[(millis() / 150) % strlen(SOS)] == '1'; }

// Battery: the pin reads half the battery voltage through two equal resistors (a divider), because a
// full LiPo (4.2 V) is more than the pin's 3.3 V limit
float batteryVolts() { return analogReadMilliVolts(BATT) * 2 / 1000.0; }
int batteryPercent(float v) { return constrain((v - 3.3) / (4.2 - 3.3) * 100, 0, 100); }   // rough, LiPos aren't linear

void gadgetSound() {                           // a quick "gadget" arpeggio
  const int notes[] = { 880, 1175, 1568, 2093 };
  for (int n : notes) { tone(BUZZ, n); delay(50); }
  noTone(BUZZ);
}

void setup() {
  Serial.begin(115200);
  pinMode(MODE_BTN, INPUT_PULLUP); pinMode(SOUND_BTN, INPUT_PULLUP);
  pinMode(POUCH1, INPUT_PULLUP); pinMode(POUCH2, INPUT_PULLUP);
  torch.begin(); pouch.begin();
  Wire.begin(); oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
}

bool mWas = false, sWas = false;
void loop() {
  bool m = digitalRead(MODE_BTN) == LOW, s = digitalRead(SOUND_BTN) == LOW;
  if (m && !mWas) { mode = (mode + 1) % 5; tone(BUZZ, 2000, 20); }
  if (s && !sWas) gadgetSound();
  mWas = m; sWas = s;

  uint32_t c = 0;
  if (mode == 1) c = torch.Color(255, 255, 255);
  if (mode == 2) c = torch.Color(40, 40, 40);
  if (mode == 3) c = torch.Color(60, 0, 0);       // red keeps your eyes adjusted to the dark
  if (mode == 4) c = sosLit() ? torch.Color(255, 255, 255) : 0;
  torch.fill(c); torch.show();

  // Reed switch: closed (LOW) when the magnet in the flap is next to it = pouch shut
  bool open1 = digitalRead(POUCH1) == HIGH, open2 = digitalRead(POUCH2) == HIGH;
  pouch.setPixelColor(0, open1 ? pouch.Color(255, 180, 80) : 0);
  pouch.setPixelColor(1, open2 ? pouch.Color(255, 180, 80) : 0);
  pouch.show();

  float v = batteryVolts(); int pct = batteryPercent(v);
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
  oled.setTextSize(2); oled.setCursor(0, 0); oled.print(MODES[mode]);
  oled.drawRect(84, 2, 38, 14, SSD1306_WHITE); oled.fillRect(122, 6, 3, 6, SSD1306_WHITE);   // battery icon
  oled.fillRect(86, 4, 34 * pct / 100, 10, SSD1306_WHITE);
  oled.setTextSize(1); oled.setCursor(0, 22);
  oled.printf("%.2fV %d%%  %s%s", v, pct, open1 ? "P1 " : "", open2 ? "P2" : "");
  if (pct < 15 && (millis() / 500) % 2) oled.invertDisplay(true); else oled.invertDisplay(false);   // low battery flash
  oled.display();
  delay(20);
}
