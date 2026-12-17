// Spinning "vinyl" LED display (persistence of vision)
// 1 = online prototype in Wokwi: an ESP32 draws on a screen what your eye would see.
// 0 = the real spinning arm: an XIAO ESP32-S3 and a DotStar (APA102) LED strip.
#define ONLINE_PROTOTYPE 1
#define USE_IMAGE 0          // 1 = show image.h (made by the converter) instead of the vinyl record

#include <SPI.h>
#if ONLINE_PROTOTYPE
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
Adafruit_ILI9341 tft(5, 2, 4);          // CS, D/C, RST (MOSI 23, SCK 18 are the ESP32's SPI pins)
#else
#include <Adafruit_DotStar.h>
const int HALL_PIN = D0;                 // hall-effect sensor: pulses once per turn
#endif
#if USE_IMAGE
#include "image.h"
#endif

const int LEDS = 24;                     // LEDs along the arm, centre (0) to edge (23)
const int SLICES = 120;                  // how many "columns" per turn: every 3 degrees
const int BRIGHT = 60;                   // 0-255, keep it low: it's very bright up close

#if !ONLINE_PROTOTYPE
Adafruit_DotStar strip(LEDS, DOTSTAR_BGR);   // hardware SPI: fastest updates
volatile unsigned long lastIndex = 0, period = 50000;   // microseconds per turn
void IRAM_ATTR onHall() {
  unsigned long now = micros();
  period = now - lastIndex;
  lastIndex = now;
}
#endif

int spin = 0;    // turns the label, so the record looks like it's spinning

struct RGB { uint8_t r, g, b; };

// What colour is LED number `led` when the arm is at slice `slice`?
RGB vinyl(int slice, int led) {
#if USE_IMAGE
  return { IMG[slice][led][0], IMG[slice][led][1], IMG[slice][led][2] };
#else
  float angle = slice * 2 * PI / SLICES;
  if (led < 2) return { 0, 0, 0 };                                 // spindle hole
  if (led < 8) {                                                   // paper label
    int s = (slice + spin) % SLICES;
    if (led >= 4 && s < 12) return { 245, 225, 170 };               // a logo wedge that turns
    return led == 7 ? RGB{ 245, 225, 170 } : RGB{ 190, 25, 40 };    // cream rim, red label
  }
  int groove = (led % 2) ? 28 : 12;                                // alternate dark rings = grooves
  float sheen = pow(fabs(cos(angle - PI / 4)), 16);                // light catching the grooves
  int v = groove + sheen * 110;
  return { (uint8_t)v, (uint8_t)v, (uint8_t)(v + 6) };
#endif
}

void showSlice(int slice) {
#if ONLINE_PROTOTYPE
  float angle = slice * 2 * PI / SLICES;
  for (int led = 0; led < LEDS; led++) {
    RGB c = vinyl(slice, led);
    float r = 6 + led * 4.4;                                       // radius on screen
    int x = 120 + r * cos(angle), y = 160 + r * sin(angle);
    tft.fillRect(x - 2, y - 2, 5, 5, tft.color565(c.r * BRIGHT / 60, c.g * BRIGHT / 60, c.b * BRIGHT / 60));
  }
#else
  for (int led = 0; led < LEDS; led++) {
    RGB c = vinyl(slice, led);
    strip.setPixelColor(led, c.r, c.g, c.b);
  }
  strip.show();
#endif
}

void setup() {
  Serial.begin(115200);
#if ONLINE_PROTOTYPE
  tft.begin();
  tft.fillScreen(ILI9341_BLACK);
  tft.setTextColor(ILI9341_WHITE);
  tft.setCursor(8, 8);
  tft.print("What your eye sees");
#else
  strip.begin();
  strip.setBrightness(BRIGHT);
  strip.show();
  pinMode(HALL_PIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(HALL_PIN), onHall, FALLING);
#endif
}

void loop() {
#if ONLINE_PROTOTYPE
  static int slice = 0;
  showSlice(slice);                    // the screen "remembers" each slice, like your eye does
  slice = (slice + 1) % SLICES;
  if (slice == 0) spin = (spin + 3) % SLICES;
#else
  static int lastSlice = -1;
  static int turns = 0;
  unsigned long t = micros() - lastIndex;
  if (t > period * 2) {                // arm stopped or slowed right down: go dark
    strip.clear(); strip.show();
    return;
  }
  int slice = (t * SLICES / period) % SLICES;
  if (slice != lastSlice) {
    if (slice < lastSlice && ++turns % 4 == 0) spin = (spin + 1) % SLICES;
    showSlice(slice);
    lastSlice = slice;
  }
#endif
}
