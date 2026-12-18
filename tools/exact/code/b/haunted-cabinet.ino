// Haunted cabinet: when someone comes near, the flames inside flare up, a voice whispers, and then it all
// settles back to a low, eerie glow. A cool-down stops it repeating every few seconds.
// Board: XIAO ESP32-S3 or C6. Library: Adafruit NeoPixel. Sounds from a DFPlayer Mini (a buzzer online).
#define ONLINE_PROTOTYPE 1
#include <Adafruit_NeoPixel.h>

const int SENSOR = D0, FLAME_PIN = D1, BUZZ = D2, NUM = 8;
Adafruit_NeoPixel flames(NUM, FLAME_PIN, NEO_GRB + NEO_KHZ800);
const int NUM_SOUNDS = 5;                 // /mp3/0001.mp3 ... 0005.mp3: whispers, creaks, a sigh
const unsigned long COOLDOWN_MS = 20000;  // 20 s before it can scare again

void dfPlay(int track) {
#if !ONLINE_PROTOTYPE
  uint8_t f[10] = { 0x7E, 0xFF, 0x06, 0x03, 0x00, 0x00, (uint8_t)track, 0, 0, 0xEF };
  int16_t sum = 0; for (int i = 1; i < 7; i++) sum -= f[i];
  f[7] = sum >> 8; f[8] = sum & 0xFF;
  Serial1.write(f, 10);
#else
  for (int i = 0; i < 6; i++) { tone(BUZZ, 150 + random(80)); delay(60); }   // a low murmur
  noTone(BUZZ);
#endif
}

enum State { WAITING, FLARE, HAUNT, SETTLE };
State state = WAITING;
unsigned long since = 0, lastScare = 0;
float heat[NUM];

void go(State s) { state = s; since = millis(); const char *n[] = { "waiting", "FLARE", "haunting", "settling" }; Serial.println(n[s]); }

void drawFlames(float strength, bool green) {
  for (int i = 0; i < NUM; i++) {
    heat[i] += (random(-100, 101) / 1000.0);
    heat[i] = constrain(heat[i] * 0.9 + 0.1 * 0.8, 0.3, 1.0);
    float l = heat[i] * strength;
    if (green) flames.setPixelColor(i, 30 * l, 255 * l, 60 * l);   // ghostly green flames while haunting
    else flames.setPixelColor(i, 255 * l, 80 * l * l, 5 * l);
  }
  flames.show();
}

void setup() {
  Serial.begin(115200);
  pinMode(SENSOR, INPUT);
  flames.begin();
  for (int i = 0; i < NUM; i++) heat[i] = 0.8;
#if !ONLINE_PROTOTYPE
  Serial1.begin(9600, SERIAL_8N1, D7, D6);
  delay(500);
  uint8_t vol[10] = { 0x7E, 0xFF, 0x06, 0x06, 0x00, 0x00, 22, 0, 0, 0xEF };   // volume 22 of 30
  int16_t sum = 0; for (int i = 1; i < 7; i++) sum -= vol[i];
  vol[7] = sum >> 8; vol[8] = sum & 0xFF; Serial1.write(vol, 10);
#endif
  go(WAITING);
}

void loop() {
  unsigned long t = millis() - since;
  switch (state) {
    case WAITING:
      drawFlames(0.25, false);                                     // low, eerie glow
      if (digitalRead(SENSOR) && millis() - lastScare > COOLDOWN_MS) { lastScare = millis(); go(FLARE); }
      break;
    case FLARE:                                                    // half a second: flames leap up
      drawFlames(0.25 + 0.75 * min(t / 500.0, 1.0), false);
      if (t > 500) { dfPlay(1 + random(NUM_SOUNDS)); go(HAUNT); }
      break;
    case HAUNT:                                                    // 4 s of green flicker while it whispers
      drawFlames(0.6 + 0.4 * (random(100) / 100.0), true);
      if (t > 4000) go(SETTLE);
      break;
    case SETTLE:                                                   // 3 s fade back down
      drawFlames(1.0 - 0.75 * min(t / 3000.0, 1.0), false);
      if (t > 3000) go(WAITING);
      break;
  }
  delay(40);
}
