// Moving LED wings: a button unfolds the wings smoothly, a second press makes them flap, a third folds them away.
// LEDs run a "feather" ripple outward along each wing.
// Board: XIAO ESP32-S3. Libraries: ESP32Servo, Adafruit NeoPixel.
#include <ESP32Servo.h>
#include <Adafruit_NeoPixel.h>

const int WING_L = D0, WING_R = D1, BUTTON = D2, LED_PIN = D3;
const int LEDS_PER_WING = 12;                       // online: one 24-LED ring = two wings of 12
Adafruit_NeoPixel leds(LEDS_PER_WING * 2, LED_PIN, NEO_GRB + NEO_KHZ800);
Servo left, right;

const int FOLDED = 0, SPREAD = 120;                 // set for your frame
enum Mode { FOLDED_UP, UNFOLDING, OPEN, FLAPPING, FOLDING };
Mode mode = FOLDED_UP;
unsigned long since = 0;
float angle = FOLDED;

float ease(float x) { x = constrain(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - pow(-2 * x + 2, 3) / 2; }  // cubic in-out

void setWings(float a) {
  angle = a;
  left.write(a);
  right.write(180 - a);                             // mirror image
}

void go(Mode m) { mode = m; since = millis(); const char *n[] = { "folded", "unfolding", "open", "flapping", "folding" }; Serial.println(n[m]); }

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON, INPUT_PULLUP);
  left.attach(WING_L, 500, 2500);
  right.attach(WING_R, 500, 2500);
  setWings(FOLDED);
  leds.begin();
  leds.setBrightness(80);
}

bool was = false;
float flapFrom = SPREAD;
void loop() {
  bool down = digitalRead(BUTTON) == LOW;
  if (down && !was) {                               // one button, three steps round a loop
    if (mode == FOLDED_UP) go(UNFOLDING);
    else if (mode == OPEN) go(FLAPPING);
    else if (mode == FLAPPING) { flapFrom = angle; go(FOLDING); }
  }
  was = down;

  float t = (millis() - since) / 1000.0;
  switch (mode) {
    case FOLDED_UP: break;
    case UNFOLDING: setWings(FOLDED + (SPREAD - FOLDED) * ease(t / 2.0)); if (t >= 2) go(OPEN); break;   // 2 s, slow and dramatic
    case OPEN: break;
    case FLAPPING: setWings(SPREAD - 25 + 25 * cos(t * 2 * PI * 0.7)); break;   // gentle flap, 0.7 a second
    case FOLDING: setWings(flapFrom + (FOLDED - flapFrom) * ease(t / 1.5)); if (t >= 1.5) go(FOLDED_UP); break;
  }

  // Feathers: a wave of light runs from the shoulder to the tip. Brightness follows how open the wings are.
  float open = (angle - FOLDED) / float(SPREAD - FOLDED);
  for (int i = 0; i < LEDS_PER_WING; i++) {
    float wave = (sin(millis() / 250.0 - i * 0.6) + 1) / 2;
    uint8_t r = (60 + 195 * wave) * open, g = (10 + 40 * wave) * open, b = (120 + 100 * wave) * open;   // violet to pink
    leds.setPixelColor(i, r, g, b);                            // left wing
    leds.setPixelColor(LEDS_PER_WING * 2 - 1 - i, r, g, b);    // right wing, mirrored
  }
  leds.show();
  delay(15);
}
