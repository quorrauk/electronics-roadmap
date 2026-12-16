// Scene colour signal: bracelet or pendant
// Board: ESP32-C6 Super Mini (Arduino board name: "ESP32C6 Dev Module")
// Library: Adafruit NeoPixel
#include <Adafruit_NeoPixel.h>
#include <Preferences.h>

// ---------- Settings you can change ----------
const int LED_PIN    = 2;    // data wire to the LEDs (use 8 for the board's own LED)
const int BUTTON_PIN = 1;    // button between this pin and GND (use 9 for the BOOT button)
const int NUM_LEDS   = 3;    // bracelet: 3, pendant jewel: 7, board's own LED: 1
const uint8_t BRIGHTNESS[] = { 8, 25, 60 };  // dim, normal, bright (255 is max)

enum Pattern { SOLID, PULSE, DOUBLE_BLINK };
struct Signal { const char *name; uint8_t r, g, b; Pattern pattern; };

// Your signals. Change names, colours and patterns to match your event's code.
// Give each colour its own pattern, so people who can't tell red from green can still read it.
Signal SIGNALS[] = {
  { "Off",            0,   0,   0, SOLID },
  { "Come say hi",    0, 255,   0, SOLID },
  { "Ask first",    255, 120,   0, PULSE },
  { "Not tonight",  255,   0,   0, DOUBLE_BLINK },
  { "Custom purple",160,   0, 255, SOLID },
  { "Custom blue",    0,  80, 255, PULSE },
};
const int NUM_SIGNALS = sizeof(SIGNALS) / sizeof(SIGNALS[0]);
const int NUM_LEVELS  = sizeof(BRIGHTNESS) / sizeof(BRIGHTNESS[0]);
// ---------------------------------------------

Adafruit_NeoPixel leds(NUM_LEDS, LED_PIN, NEO_GRB + NEO_KHZ800);
Preferences prefs;
int current = 0;       // which signal is showing
int level = 1;         // which brightness level
bool wasDown = false;
unsigned long pressStart = 0;

void save() {
  prefs.putInt("signal", current);
  prefs.putInt("level", level);
  Serial.printf("Signal: %s, brightness %d\n", SIGNALS[current].name, level + 1);
}

void nextSignal()     { current = (current + 1) % NUM_SIGNALS; save(); }
void nextBrightness() { level = (level + 1) % NUM_LEVELS; save(); }

// Short press (under 0.6 s) = next signal. Long press = next brightness.
void handleButton() {
  bool down = digitalRead(BUTTON_PIN) == LOW;
  unsigned long now = millis();
  if (down && !wasDown) pressStart = now;
  if (!down && wasDown) {
    unsigned long held = now - pressStart;
    if (held > 30 && held < 600) nextSignal();   // under 30 ms is switch bounce
    else if (held >= 600) nextBrightness();
  }
  wasDown = down;
}

// How bright the pattern is right now, from 0.0 to 1.0
float patternLevel(Pattern p, unsigned long t) {
  if (p == PULSE) {
    return 0.3 + 0.7 * (0.5 + 0.5 * sin(t * 2 * PI / 2000.0));  // one breath every 2 s
  }
  if (p == DOUBLE_BLINK) {
    unsigned long phase = t % 1500;                              // repeats every 1.5 s
    bool on = phase < 150 || (phase > 300 && phase < 450);
    return on ? 1.0 : 0.15;                                      // never fully off, so the colour stays readable
  }
  return 1.0;
}

void showSignal() {
  Signal &s = SIGNALS[current];
  float k = patternLevel(s.pattern, millis()) * BRIGHTNESS[level] / 255.0;
  leds.fill(leds.Color(s.r * k, s.g * k, s.b * k));
  leds.show();
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  leds.begin();
  prefs.begin("scene", false);
  current = prefs.getInt("signal", 0) % NUM_SIGNALS;   // remember the last signal after power off
  level   = prefs.getInt("level", 1) % NUM_LEVELS;
  Serial.printf("Ready. Signal: %s\n", SIGNALS[current].name);
}

void loop() {
  handleButton();
  showSignal();
  delay(10);
}
