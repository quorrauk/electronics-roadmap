// Fursuit tech: two round display eyes that blink, look around and change expression, two ear servos that
// twitch and perk up, and a fan whose speed you set with a knob.
// Board: XIAO ESP32-S3. Libraries: Adafruit GFX, Adafruit ILI9341 (online: both eyes on one screen) or
// Adafruit GC9A01A (two round eyes), ESP32Servo.
#define ONLINE_PROTOTYPE 1

#include <SPI.h>
#include <Adafruit_GFX.h>
#include <ESP32Servo.h>
#if ONLINE_PROTOTYPE
  #include <Adafruit_ILI9341.h>
  Adafruit_ILI9341 screen(D3, D2, -1);              // RST tied to 3V3: frees a pin
  Adafruit_ILI9341 *eyes[2] = { &screen, &screen };
  const int EYE_X[2] = { 60, 180 }, EYE_Y = 120;   // two eyes side by side on one screen
#else
  #include <Adafruit_GC9A01A.h>
  Adafruit_GC9A01A left(D3, D2, -1), right(D7, D2, -1);   // two round screens: own CS pins, shared DC, RST tied to 3V3
  Adafruit_GC9A01A *eyes[2] = { &left, &right };
  const int EYE_X[2] = { 120, 120 }, EYE_Y = 120;
#endif

const int EAR_L = D4, EAR_R = D5, FAN = D6, KNOB = D0, MOOD_BTN = D1;
Servo earL, earR;
const uint16_t IRIS[3] = { 0x07E0, 0xF81F, 0xFD20 };     // green, magenta, orange: one per mood
const char *MOODS[3] = { "friendly", "playful", "alert" };
int mood = 0;
int lookX = 0, lookY = 0;

void drawEye(int i, bool closed) {
  auto *d = eyes[i];
  int cx = EYE_X[i], cy = EYE_Y;
  d->fillCircle(cx, cy, 55, 0xFFFF);                      // white of the eye
  if (closed) { d->fillCircle(cx, cy, 56, 0x8410); d->fillRect(cx - 55, cy - 3, 110, 6, 0x0000); return; }   // eyelid
  int ix = cx + lookX, iy = cy + lookY;
  d->fillCircle(ix, iy, 30, IRIS[mood]);
  d->fillCircle(ix, iy, mood == 2 ? 8 : 16, 0x0000);      // alert = small pupils
  d->fillCircle(ix + 8, iy - 10, 6, 0xFFFF);              // the shine makes it look alive
}

void drawEyes(bool closed) { for (int i = 0; i < 2; i++) drawEye(i, closed); }

void setup() {
  Serial.begin(115200);
  pinMode(MOOD_BTN, INPUT_PULLUP);
  ledcAttach(FAN, 25000, 8);
  earL.attach(EAR_L, 500, 2500); earR.attach(EAR_R, 500, 2500);
#if ONLINE_PROTOTYPE
  screen.begin(); screen.setRotation(1); screen.fillScreen(0);
#else
  left.begin(); right.begin(); left.fillScreen(0); right.fillScreen(0);
#endif
  drawEyes(false);
}

unsigned long nextBlink = 3000, nextLook = 1500, nextTwitch = 4000;
bool was = false;
void loop() {
  unsigned long now = millis();
  ledcWrite(FAN, analogRead(KNOB) / 16);                 // knob 0..4095 -> fan 0..255

  bool down = digitalRead(MOOD_BTN) == LOW;
  if (down && !was) { mood = (mood + 1) % 3; Serial.printf("Mood: %s\n", MOODS[mood]); drawEyes(false); }
  was = down;

  if (now > nextBlink) { drawEyes(true); delay(110); drawEyes(false); nextBlink = now + random(2500, 7000); }
  if (now > nextLook) { lookX = random(-18, 19); lookY = random(-12, 13); drawEyes(false); nextLook = now + random(800, 3000); }

  // Ears: mood sets the position; every few seconds one ear twitches
  int base = mood == 2 ? 150 : mood == 1 ? 120 : 100;     // alert ears stand right up
  if (now > nextTwitch) {
    Servo &e = random(2) ? earL : earR;
    e.write(base - 30); delay(90); e.write(base);
    nextTwitch = now + random(3000, 9000);
  }
  earL.write(base); earR.write(180 - base);
  delay(20);
}
