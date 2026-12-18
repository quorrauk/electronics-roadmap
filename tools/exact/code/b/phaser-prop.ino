// Sci-fi blaster pistol with a setting dial: the dial picks STUN (blue, soft), HEAVY (orange) or OVERLOAD
// (red, charges up and must be thrown clear!). Each shot uses heat; fire too fast and it overheats and
// locks out until it has cooled, with a vent hiss.
// Board: XIAO ESP32-S3 or C6. Library: Adafruit NeoPixel. Emitter: a NeoPixel ring or strip; sound from a buzzer
// (or a DFPlayer, see the page).
#include <Adafruit_NeoPixel.h>

const int TRIGGER = D0, DIAL = D1, EMITTER = D2, HEAT_BAR = D3, BUZZ = D6;
Adafruit_NeoPixel emitter(8, EMITTER, NEO_GRB + NEO_KHZ800);
Adafruit_NeoPixel heatBar(8, HEAT_BAR, NEO_GRB + NEO_KHZ800);
float heat = 0;                     // 0 = cold, 100 = overheated
bool locked = false;

struct Setting { const char *name; uint8_t r, g, b; int heatCost, pitch, ms; };
const Setting SETTINGS[] = {
  { "STUN",     0,  80, 255,  8, 1800, 150 },
  { "HEAVY",  255,  90,   0, 20, 1100, 300 },
  { "OVERLOAD", 255, 0,   0, 60,  600, 800 },
};

int setting() {                     // three zones of the dial
  int raw = analogRead(DIAL);
  return raw < 1365 ? 0 : raw < 2730 ? 1 : 2;
}

void showHeat() {
  int lit = heat * 8 / 100;
  for (int i = 0; i < 8; i++) {
    uint32_t c = i < lit ? heatBar.Color(min(255, i * 40), 255 - i * 30, 0) : 0;
    if (locked) c = (millis() / 150) % 2 ? heatBar.Color(255, 0, 0) : 0;   // flashing red when locked
    heatBar.setPixelColor(i, c);
  }
  heatBar.show();
}

void fire(const Setting &s) {
  Serial.printf("FIRE: %s\n", s.name);
  if (s.heatCost > 50) {                        // OVERLOAD charges first: rising whine
    for (int f = 400; f < 2400; f += 20) { tone(BUZZ, f); emitter.fill(emitter.Color(f / 10, 0, 0)); emitter.show(); delay(8); }
  }
  unsigned long start = millis();
  while (millis() - start < (unsigned long)s.ms) {
    float k = 1 - (millis() - start) / (float)s.ms;
    tone(BUZZ, s.pitch + 600 * k);              // a falling "pew"
    emitter.fill(emitter.Color(s.r * k, s.g * k, s.b * k)); emitter.show();
    delay(10);
  }
  noTone(BUZZ); emitter.clear(); emitter.show();
  heat = min(100.0f, heat + s.heatCost);
  if (heat >= 100) { locked = true; Serial.println("OVERHEATED! Cooling..."); }
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIGGER, INPUT_PULLUP);
  emitter.begin(); heatBar.begin(); emitter.setBrightness(120); heatBar.setBrightness(40);
}

int lastSetting = -1;
void loop() {
  int s = setting();
  if (s != lastSetting) {                       // a click and a colour flash when the dial changes
    lastSetting = s; tone(BUZZ, 3000, 15);
    emitter.fill(emitter.Color(SETTINGS[s].r / 8, SETTINGS[s].g / 8, SETTINGS[s].b / 8)); emitter.show();
    Serial.printf("Setting: %s\n", SETTINGS[s].name);
  }
  if (digitalRead(TRIGGER) == LOW && !locked) {
    fire(SETTINGS[s]);
    while (digitalRead(TRIGGER) == LOW) delay(5);   // one shot per pull
  }
  // Cooling: faster when hot (like real things), and a vent hiss while locked
  heat = max(0.0f, heat - (0.05f + heat * 0.002f));
  if (locked) { tone(BUZZ, random(3000, 6000), 5); if (heat < 30) { locked = false; Serial.println("Ready"); } }
  showHeat();
  delay(10);
}
