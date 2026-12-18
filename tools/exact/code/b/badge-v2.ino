// Badge v2 firmware: animations on a ring of addressable LEDs round your emblem, two buttons,
// a battery gauge and deep sleep. Board: XIAO ESP32-S3 in Wokwi; on your own badge PCB, change the pins.
// Library: Adafruit NeoPixel.
#include <Adafruit_NeoPixel.h>
#include <Preferences.h>

const int LED_PIN = D2, NUM_LEDS = 12;
const int BTN_MODE = D0, BTN_BRIGHT = D1;   // both to GND. BTN_MODE also wakes the badge from sleep.
const int VBAT_PIN = D3;                    // battery through a 100k/100k divider
const unsigned long SLEEP_AFTER_MS = 30UL * 60 * 1000;   // auto-off after 30 minutes without a press

Adafruit_NeoPixel ring(NUM_LEDS, LED_PIN, NEO_GRB + NEO_KHZ800);
Preferences prefs;
const char *MODES[] = { "spin", "pulse", "sparkle", "rainbow", "battery" };
const int NUM_MODES = 5;
int mode = 0, bright = 1;
const uint8_t LEVELS[] = { 10, 30, 80 };
uint32_t colour = 0;                         // your emblem's colour, set in setup()
unsigned long lastPress = 0;

void save() { prefs.putInt("mode", mode); prefs.putInt("bright", bright); }

float battery() { return analogReadMilliVolts(VBAT_PIN) * 2 / 1000.0; }

void goToSleep() {
  ring.clear(); ring.show();
  Serial.println("Sleeping. Press MODE to wake.");
  esp_sleep_enable_ext0_wakeup((gpio_num_t)BTN_MODE, 0);   // wake when MODE goes LOW
  esp_deep_sleep_start();                                  // uses about 10 uA instead of 30+ mA
}

void draw(unsigned long t) {
  ring.clear();
  switch (mode) {
    case 0: {                                    // spin: a comet with a fading tail
      int head = t / 80 % NUM_LEDS;
      for (int i = 0; i < 4; i++) {
        uint8_t r = (colour >> 16) & 0xFF, g = (colour >> 8) & 0xFF, b = colour & 0xFF;
        ring.setPixelColor((head - i + NUM_LEDS) % NUM_LEDS, ring.Color(r >> i, g >> i, b >> i));  // >> i halves it each step
      }
      break;
    }
    case 1: {                                    // pulse: the whole emblem breathes
      float k = 0.15 + 0.85 * (0.5 + 0.5 * sin(t / 500.0));
      ring.fill(ring.Color(((colour >> 16) & 0xFF) * k, ((colour >> 8) & 0xFF) * k, (colour & 0xFF) * k));
      break;
    }
    case 2:                                      // sparkle: random LEDs flash white
      for (int i = 0; i < NUM_LEDS; i++) ring.setPixelColor(i, random(0, 10) == 0 ? ring.Color(255, 255, 255) : colour & 0x1F1F1F);
      break;
    case 3:                                      // rainbow round the ring
      for (int i = 0; i < NUM_LEDS; i++) ring.setPixelColor(i, ring.gamma32(ring.ColorHSV(i * 65536L / NUM_LEDS + t * 30)));
      break;
    case 4: {                                    // battery gauge: green bar, red when low
      float v = battery();
      int lit = constrain((int)((v - 3.3) / (4.2 - 3.3) * NUM_LEDS + 0.5), 1, NUM_LEDS);
      for (int i = 0; i < lit; i++) ring.setPixelColor(i, v < 3.5 ? ring.Color(255, 0, 0) : ring.Color(0, 255, 0));
      break;
    }
  }
  ring.show();
}

bool pressed(int pin, bool &was) {               // true once per press
  bool down = digitalRead(pin) == LOW, hit = down && !was;
  was = down;
  return hit;
}

void setup() {
  Serial.begin(115200);
  pinMode(BTN_MODE, INPUT_PULLUP);
  pinMode(BTN_BRIGHT, INPUT_PULLUP);
  prefs.begin("badge");
  mode = prefs.getInt("mode", 0) % NUM_MODES;
  bright = prefs.getInt("bright", 1) % 3;
  ring.begin();
  colour = ring.Color(0, 140, 255);              // change to your emblem's colour
  ring.setBrightness(LEVELS[bright]);
  lastPress = millis();
  Serial.printf("Badge on. Mode %s, battery %.2f V\n", MODES[mode], battery());
}

bool wasM = false, wasB = false;
void loop() {
  unsigned long now = millis();
  if (pressed(BTN_MODE, wasM)) { mode = (mode + 1) % NUM_MODES; save(); lastPress = now; Serial.printf("Mode: %s\n", MODES[mode]); }
  if (pressed(BTN_BRIGHT, wasB)) { bright = (bright + 1) % 3; ring.setBrightness(LEVELS[bright]); save(); lastPress = now; Serial.printf("Brightness %d\n", LEVELS[bright]); }
  if (now - lastPress > SLEEP_AFTER_MS || battery() > 0.5 && battery() < 3.3) goToSleep();   // also protects a flat battery
  draw(now);
  delay(20);
}
