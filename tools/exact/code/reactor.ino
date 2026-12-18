// Chest reactor: power-up, glow, heartbeat, spin, a chest blast, colour cores and a battery guard
// Board: Seeed XIAO ESP32-S3 (Arduino board "XIAO_ESP32S3"), ESP32 core 3.x. Library: Adafruit NeoPixel
// The same code runs in Wokwi and on the real reactor: in Wokwi, a knob pretends to be the battery.
#include <Adafruit_NeoPixel.h>
#include "esp_sleep.h"
#include "driver/rtc_io.h"

// ---------- Pins ----------
const int LED_PIN     = D2;   // outer ring DIN. The ring's DOUT feeds the core jewel's DIN
const int BUTTON_PIN  = D1;   // button to GND (internal pull-up). D1 is GPIO2, which can wake the chip
const int BUZZER_PIN  = D3;   // passive piezo buzzer
const int BATTERY_PIN = D0;   // battery + through a 100k/100k divider (online: the knob)

// ---------- Your settings ----------
const int RING = 24, CORE = 7;                     // 24-LED ring + 7-LED jewel = 31 LEDs
const uint8_t MAX_BRIGHTNESS = 60;                 // 0-255. Sets current draw and run time
const float LOW_BATTERY = 3.50, EMPTY_BATTERY = 3.30;   // volts
const bool SOUND = true;
const unsigned long HOLD_TO_CHARGE = 500, FULL_CHARGE = 1500, HOLD_TO_SLEEP = 4000, DOUBLE_GAP = 350;

struct Colour { uint8_t r, g, b; };
const Colour CORES[] = { {40, 170, 255}, {160, 235, 255}, {255, 50, 15}, {255, 150, 0}, {170, 60, 255} };
const char *CORE_NAMES[] = { "classic blue", "new-core white", "red", "gold", "violet" };
const int NUM_CORES = 5;

// ---------- State ----------
Adafruit_NeoPixel px(RING + CORE, LED_PIN, NEO_GRB + NEO_KHZ800);
enum Mode { BOOT, GLOW, HEARTBEAT, SPIN, CHARGE, BLAST, SHUTDOWN };
const char *MODE_NAMES[] = { "BOOT", "GLOW", "HEARTBEAT", "SPIN", "CHARGE", "BLAST", "SHUTDOWN" };
Mode mode = BOOT, look = GLOW;        // look = the everyday mode to return to
unsigned long modeStart = 0;
int core = 0;
float battery = 0;                     // volts, smoothed. 0 = not measured yet
bool lowBattery = false;

bool held = false;
unsigned long pressedAt = 0, releasedAt = 0, lastEdge = 0;
int taps = 0;

void go(Mode m) {
  mode = m;
  modeStart = millis();
  if (SOUND) noTone(BUZZER_PIN);
  Serial.printf("Mode: %s\n", MODE_NAMES[m]);
}

void beep(int hz) { if (SOUND) tone(BUZZER_PIN, hz); }

// Colour c at a level from 0 (off) to 1 (full)
uint32_t shade(Colour c, float level) {
  level = constrain(level, 0.0f, 1.0f);
  return px.Color(c.r * level, c.g * level, c.b * level);
}

void fillRing(Colour c, float level) { for (int i = 0; i < RING; i++) px.setPixelColor(i, shade(c, level)); }
void fillCore(Colour c, float level) { for (int i = RING; i < RING + CORE; i++) px.setPixelColor(i, shade(c, level)); }

// A heartbeat spike: jumps to 1, then dies away
float spike(float ms) { return ms < 0 ? 0 : exp(-ms / 90.0); }

// ---------- The button: tap, double tap, hold ----------
void readButton(unsigned long now) {
  bool down = digitalRead(BUTTON_PIN) == LOW;
  if (down != held && now - lastEdge > 30) {          // 30 ms debounce
    held = down;
    lastEdge = now;
    if (down) pressedAt = now;
    else {                                            // just let go
      unsigned long heldFor = now - pressedAt;
      if (mode == CHARGE) go(heldFor >= HOLD_TO_CHARGE + FULL_CHARGE ? BLAST : look);
      else if (heldFor < HOLD_TO_CHARGE) { taps++; releasedAt = now; }
    }
  }
  if (held && mode != BOOT && mode != SHUTDOWN) {
    unsigned long heldFor = now - pressedAt;
    if (heldFor > HOLD_TO_SLEEP) go(SHUTDOWN);
    else if (heldFor > HOLD_TO_CHARGE && mode != CHARGE && mode != BLAST) go(CHARGE);
  }
  if (taps && !held && now - releasedAt > DOUBLE_GAP) {   // wait to see if a second tap comes
    if (taps == 1) {
      look = look == GLOW ? HEARTBEAT : look == HEARTBEAT ? SPIN : GLOW;
      go(look);
    } else {
      core = (core + 1) % NUM_CORES;
      Serial.printf("Core: %s\n", CORE_NAMES[core]);
    }
    taps = 0;
  }
}

// ---------- Battery ----------
void readBattery() {
  float v = analogReadMilliVolts(BATTERY_PIN) * 2 / 1000.0;   // x2 undoes the divider
  if (v < 2.5) { battery = 0; lowBattery = false; return; }   // nothing connected: running on USB
  battery = battery == 0 ? v : battery * 0.8 + v * 0.2;       // smooth out the noise
  lowBattery = battery < LOW_BATTERY;
  if (battery < EMPTY_BATTERY && mode != SHUTDOWN && mode != BOOT) {
    Serial.println("Battery empty: shutting down to protect it");
    go(SHUTDOWN);
  }
}

// Roughly how much current the LEDs are drawing (each colour at full = about 20 mA)
int estimateMilliamps() {
  long sum = 0;
  for (int i = 0; i < RING + CORE; i++) {
    uint32_t c = px.getPixelColor(i);
    sum += ((c >> 16) & 255) + ((c >> 8) & 255) + (c & 255);
  }
  return sum * 20 / 255 * px.getBrightness() / 255 + (RING + CORE) + 50;   // + LED chips idle + board
}

// ---------- Sleep ----------
void sleepNow() {
  px.clear();
  px.show();
  if (SOUND) noTone(BUZZER_PIN);
  while (digitalRead(BUTTON_PIN) == LOW) delay(10);           // wait until you let go
  delay(50);
  Serial.println("Asleep. Press the button to power up.");
  rtc_gpio_pullup_en((gpio_num_t)BUTTON_PIN);                 // keep the pull-up on while asleep
  esp_sleep_enable_ext0_wakeup((gpio_num_t)BUTTON_PIN, 0);    // wake when the pin goes LOW
  esp_deep_sleep_start();                                     // waking restarts from setup()
}

// ---------- Drawing each mode ----------
void draw(unsigned long now) {
  unsigned long t = now - modeStart;
  Colour c = CORES[core];
  px.clear();

  switch (mode) {
    case BOOT: {
      if (t < 1200) {                                         // ring lights one by one
        int lit = t * RING / 1200;
        for (int i = 0; i <= lit && i < RING; i++) px.setPixelColor(i, shade(c, 0.35));
        beep(200 + t / 2);
      } else if (t < 1800) {                                  // core sputters into life
        fillRing(c, 0.35);
        fillCore(c, random(0, 10) > 4 ? 0.8 : 0.1);
        beep(800 + random(0, 200));
      } else if (t < 2500) {                                  // everything surges up
        float k = (t - 1800) / 700.0;
        fillRing(c, 0.35 + 0.65 * k);
        fillCore(c, 0.8 + 0.2 * k);
        beep(1000 + 600 * k);
      } else go(look);
      break;
    }
    case GLOW: {
      float breathe = 0.78 + 0.12 * sin(t / 900.0);
      fillRing(c, breathe);
      fillCore(c, 1.0);
      break;
    }
    case HEARTBEAT: {
      float p = t % 1000;                                     // one beat a second (60 bpm)
      float beat = spike(p) + 0.6 * spike(p - 250);           // "lub" then a softer "dub"
      fillRing(c, 0.35 + 0.65 * beat);
      fillCore(c, 0.6 + 0.4 * beat);
      break;
    }
    case SPIN: {
      int head = (t / 40) % RING;                             // moves one LED every 40 ms
      for (int i = 0; i < RING; i++) {
        int behind = (head - i + RING) % RING;                // how far this LED trails the head
        px.setPixelColor(i, shade(c, 0.25 + 0.75 * max(0.0f, 1 - behind / 8.0f)));
      }
      fillCore(c, 0.9);
      break;
    }
    case CHARGE: {
      float k = min(1.0f, t / (float)FULL_CHARGE);
      int lit = k * RING;
      for (int i = 0; i < RING; i++) px.setPixelColor(i, shade(c, i < lit ? 1.0 : 0.15));
      fillCore(c, k < 1 ? 0.5 + 0.5 * k : random(0, 10) > 2 ? 1.0 : 0.6);   // shimmers when full
      beep(k < 1 ? 300 + 900 * k : 1200 + random(0, 80));
      break;
    }
    case BLAST: {
      if (t < 150) {                                          // white flash
        for (int i = 0; i < RING + CORE; i++) px.setPixelColor(i, px.Color(255, 255, 255));
        beep(random(80, 400));
      } else if (t < 900) {                                   // fade back to the core colour
        float k = (t - 150) / 750.0;
        for (int i = 0; i < RING + CORE; i++)
          px.setPixelColor(i, px.Color(255 + (c.r - 255) * k, 255 + (c.g - 255) * k, 255 + (c.b - 255) * k));
        if (SOUND) noTone(BUZZER_PIN);
      } else go(look);
      break;
    }
    case SHUTDOWN: {
      if (t < 2000) {
        float k = 1 - t / 2000.0;
        float flicker = random(0, 10) > 2 ? 1.0 : 0.3;
        fillRing(c, k * flicker);
        fillCore(c, k);
        beep(900 - 700 * (1 - k));
      } else sleepNow();
      break;
    }
  }

  uint8_t b = lowBattery ? MAX_BRIGHTNESS / 2 : MAX_BRIGHTNESS;
  if (lowBattery && random(0, 100) < 3) b /= 6;               // a failing reactor flickers
  px.setBrightness(b);
  px.show();
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  rtc_gpio_pullup_dis((gpio_num_t)BUTTON_PIN);                // hand the pin back from sleep mode
  rtc_gpio_deinit((gpio_num_t)BUTTON_PIN);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  px.begin();
  px.setBrightness(MAX_BRIGHTNESS);
  analogReadResolution(12);
  go(BOOT);
}

void loop() {
  static unsigned long lastBattery = 0, lastReport = 0;
  unsigned long now = millis();
  readButton(now);
  if (now - lastBattery > 1000) { lastBattery = now; readBattery(); }
  draw(now);
  if (now - lastReport > 2000) {
    lastReport = now;
    if (battery == 0) Serial.print("Battery: none (USB power)");
    else Serial.printf("Battery %.2f V%s", battery, lowBattery ? " LOW" : "");
    Serial.printf(" | LEDs about %d mA | %s, %s\n", estimateMilliamps(), MODE_NAMES[mode], CORE_NAMES[core]);
  }
  delay(15);                                                  // about 60 frames a second
}
