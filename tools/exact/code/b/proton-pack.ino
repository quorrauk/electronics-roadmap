// Proton backpack: a "cyclotron" ring of lights that spins faster and faster while you power up, a
// power-cell bar graph that climbs, a wand that fires a flickering stream, and an overheat warning that
// forces a vent (a fan or smoke puff) before you can fire again.
// Board: XIAO ESP32-S3. Library: Adafruit NeoPixel.
#include <Adafruit_NeoPixel.h>

const int RING_PIN = D0, CELL_PIN = D1, WAND_PIN = D2, POWER = D3, FIRE = D6, VENT = D7, BUZZ = D8;
Adafruit_NeoPixel ring(24, RING_PIN, NEO_GRB + NEO_KHZ800);   // the cyclotron
Adafruit_NeoPixel cell(10, CELL_PIN, NEO_GRB + NEO_KHZ800);   // the power cell
Adafruit_NeoPixel wand(8, WAND_PIN, NEO_GRB + NEO_KHZ800);    // the wand tip
enum State { OFF, POWERING, READY, FIRING, VENTING };
State state = OFF;
float speed = 0, pos = 0, heat = 0;
unsigned long since = 0;

void go(State s) { state = s; since = millis(); const char *n[] = { "OFF", "POWERING UP", "READY", "FIRING", "VENTING" }; Serial.println(n[s]); }

void drawRing(uint8_t r, uint8_t g, uint8_t b) {
  ring.clear();
  for (int t = 0; t < 4; t++) {                        // a bright head with a fading tail
    int i = ((int)pos - t + 24) % 24;
    float k = 1.0 - t * 0.3;
    ring.setPixelColor(i, ring.Color(r * k, g * k, b * k));
  }
  ring.show();
}

void drawCell(float level) {                           // the cell climbs with charge, then bounces when full
  int n = level * 10;
  if (state == READY || state == FIRING) n = 10 - (millis() / 80) % 4;
  for (int i = 0; i < 10; i++) cell.setPixelColor(i, i < n ? cell.Color(0, 40, 255) : 0);
  cell.show();
}

void setup() {
  Serial.begin(115200);
  pinMode(POWER, INPUT_PULLUP); pinMode(FIRE, INPUT_PULLUP); pinMode(VENT, OUTPUT);
  ring.begin(); cell.begin(); wand.begin();
  ring.setBrightness(100); cell.setBrightness(60); wand.setBrightness(180);
}

bool pWas = false;
void loop() {
  bool p = digitalRead(POWER) == LOW, f = digitalRead(FIRE) == LOW;
  if (p && !pWas) go(state == OFF ? POWERING : OFF);
  pWas = p;

  float charge = 0;
  switch (state) {
    case OFF: speed = max(0.0f, speed - 0.02f); noTone(BUZZ); break;
    case POWERING:                                     // 3 s spin-up with a rising whine
      charge = min((millis() - since) / 3000.0, 1.0);
      speed = 0.1 + charge * 0.5; tone(BUZZ, 200 + charge * 600);
      if (charge >= 1) { noTone(BUZZ); go(READY); }
      break;
    case READY:
      speed = 0.6; charge = 1; heat = max(0.0f, heat - 0.1f);
      if (f) go(FIRING);
      break;
    case FIRING:
      speed = 1.2; charge = 1; heat += 0.25;
      tone(BUZZ, random(150, 900));                    // a crackling stream
      for (int i = 0; i < 8; i++)
        wand.setPixelColor(i, random(3) ? wand.Color(255, random(60, 160), 0) : wand.Color(80, 80, 255));
      wand.show();
      if (!f) { noTone(BUZZ); wand.clear(); wand.show(); go(READY); }
      if (heat > 100) { noTone(BUZZ); wand.clear(); wand.show(); go(VENTING); }
      break;
    case VENTING:                                      // forced cool-down: fan on, red cyclotron, hiss
      digitalWrite(VENT, HIGH); speed = 0.3; tone(BUZZ, random(3000, 6000), 5);
      heat = max(0.0f, heat - 0.8f);
      if (heat <= 0) { digitalWrite(VENT, LOW); go(READY); }
      break;
  }
  pos = fmod(pos + speed, 24);
  if (state == VENTING) drawRing(255, 0, 0);
  else if (heat > 70 && (millis() / 200) % 2) drawRing(255, 120, 0);   // overheat warning flashes amber
  else drawRing(255, 20, 0);
  drawCell(state == OFF ? 0 : charge);
  delay(10);
}
