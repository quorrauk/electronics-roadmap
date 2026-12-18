// Candle-flicker pendant: tiny LEDs behind resin or glass that flicker like a real candle flame.
// Three moods on one button: candle, dying ember, and a slow ghostly blue. Holds the mood after power-off.
// Board: XIAO ESP32-S3 or C6 (or an ATtiny85 with the same idea). Library: Adafruit NeoPixel.
#include <Adafruit_NeoPixel.h>
#include <Preferences.h>

const int LED_PIN = D1, BUTTON = D0, NUM = 3;
Adafruit_NeoPixel flame(NUM, LED_PIN, NEO_GRB + NEO_KHZ800);
Preferences prefs;                    // a little storage area in flash that survives power-off
int mood = 0;
const char *MOODS[] = { "candle", "ember", "ghost" };

// Each LED has its own flame that wanders up and down: a "random walk".
// Real flames mostly glow steadily with small wobbles, and now and then dip sharply (a draught).
float level[NUM] = { 0.8, 0.8, 0.8 };

float nextLevel(float l) {
  l += random(-60, 61) / 1000.0;      // small wobble, up to 6 % either way
  if (random(100) < 3) l -= 0.3;      // 3 % of the time: a draught makes it dip
  l += (0.8 - l) * 0.08;              // always drift back towards a steady 80 %
  return constrain(l, 0.2, 1.0);
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON, INPUT_PULLUP);
  flame.begin();
  prefs.begin("pendant");
  mood = prefs.getInt("mood", 0);     // remember the last mood
  Serial.printf("Mood: %s\n", MOODS[mood]);
}

bool was = false;
void loop() {
  bool down = digitalRead(BUTTON) == LOW;
  if (down && !was) {
    mood = (mood + 1) % 3;
    prefs.putInt("mood", mood);       // only written when it changes: flash wears out if written constantly
    Serial.printf("Mood: %s\n", MOODS[mood]);
  }
  was = down;

  for (int i = 0; i < NUM; i++) {
    level[i] = nextLevel(level[i]);
    float l = level[i];
    uint8_t r, g, b;
    if (mood == 0)      { r = 255 * l; g = 90 * l * l; b = 8 * l; }               // candle: orange, yellower when bright
    else if (mood == 1) { l *= 0.4 + 0.2 * sin(millis() / 1500.0 + i); r = 200 * l; g = 25 * l * l; b = 0; }   // ember: deep red, slow
    else                { float s = (sin(millis() / 2500.0 + i * 2) + 1) / 2; r = 20 * s; g = 60 * s; b = 160 * (0.3 + 0.7 * s); }  // ghost
    flame.setPixelColor(i, r, g, b);
  }
  flame.show();
  delay(mood == 0 ? 40 : 60);         // a candle flickers about 25 times a second
}
