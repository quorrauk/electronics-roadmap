// Scene Changer Status Band
// Board: ESP32-C6 Super Mini
// Three lights (green, yellow, red), three buttons. Hold a colour's button for
// 0.6 s to show that colour. Hold the lit colour's button again to switch off.
// Between presses the chip sleeps, so the band runs 12 hours on a small battery.
//
// Set ONLINE_PROTOTYPE to 1 in Wokwi (no sleep there), 0 on the real band.
#define ONLINE_PROTOTYPE 1

#if !ONLINE_PROTOTYPE
#include "esp_sleep.h"
#include "driver/gpio.h"
#endif

// ---------- Settings ----------
const int NUM_COLOURS = 3;
const char *NAMES[NUM_COLOURS] = { "GREEN", "YELLOW", "RED" };
const int BUTTON_PIN[NUM_COLOURS] = { 0, 1, 2 };   // to GND when pressed
const int LED_PIN[NUM_COLOURS]    = { 3, 6, 7 };   // through each LED's own resistor
const unsigned long HOLD_MS = 600;                 // how long counts as a long press
const unsigned long SETTLE_MS = 30;                // ignore contact bounce shorter than this

int lit = -1;                          // which colour is on (-1 = none)
unsigned long downSince[NUM_COLOURS];  // when each button went down (0 = not down)
bool acted[NUM_COLOURS];               // already acted on this press?

void show(int c) {
  lit = c;
  for (int i = 0; i < NUM_COLOURS; i++) digitalWrite(LED_PIN[i], i == c ? HIGH : LOW);
  Serial.println(c < 0 ? "OFF" : String(NAMES[c]) + " ON");
}

void holdDone(int b) {
  // Holding the colour that's already lit switches the band off.
  show(lit == b ? -1 : b);
}

void readButtons() {
  unsigned long now = millis();
  for (int b = 0; b < NUM_COLOURS; b++) {
    bool down = digitalRead(BUTTON_PIN[b]) == LOW;
    if (down && downSince[b] == 0) { downSince[b] = now; acted[b] = false; }
    if (!down) { downSince[b] = 0; continue; }
    // Act once, the moment the hold reaches 0.6 s, so the light changes while
    // the finger is still on the button. A short tap never gets here.
    if (!acted[b] && now - downSince[b] >= HOLD_MS) { acted[b] = true; holdDone(b); }
  }
}

bool anyDown() {
  for (int b = 0; b < NUM_COLOURS; b++) if (digitalRead(BUTTON_PIN[b]) == LOW) return true;
  return false;
}

#if !ONLINE_PROTOTYPE
// Light sleep: the chip stops, the LED pins are held where they are, and any
// button pulling its pin low wakes it again.
void sleepUntilPress() {
  for (int i = 0; i < NUM_COLOURS; i++) gpio_hold_en((gpio_num_t)LED_PIN[i]);
  for (int b = 0; b < NUM_COLOURS; b++) gpio_wakeup_enable((gpio_num_t)BUTTON_PIN[b], GPIO_INTR_LOW_LEVEL);
  esp_sleep_enable_gpio_wakeup();
  Serial.flush();
  esp_light_sleep_start();
  for (int i = 0; i < NUM_COLOURS; i++) gpio_hold_dis((gpio_num_t)LED_PIN[i]);
}
#endif

void setup() {
  Serial.begin(115200);
  for (int i = 0; i < NUM_COLOURS; i++) {
    pinMode(BUTTON_PIN[i], INPUT_PULLUP);
    pinMode(LED_PIN[i], OUTPUT);
    downSince[i] = 0; acted[i] = false;
  }
  show(-1);   // always start dark: the band never picks a colour for you
  Serial.println("Ready. Hold a colour's button for 0.6 s.");
}

void loop() {
  readButtons();
  delay(10);
#if !ONLINE_PROTOTYPE
  // Nothing pressed: sleep until something is. A held button keeps it awake
  // long enough to time the hold.
  static unsigned long lastActivity = 0;
  if (anyDown()) lastActivity = millis();
  else if (millis() - lastActivity > SETTLE_MS * 4) sleepUntilPress();
#endif
}
