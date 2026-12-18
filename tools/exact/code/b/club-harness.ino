// Light-up harness: LED strips along the straps of a harness, with three modes on one button:
// a slow warm "breathing" glow, a colour chase, and sound-reactive pulses that follow the music.
// Board: XIAO ESP32-S3 Sense (its microphone hears the music). Library: Adafruit NeoPixel.
// Online a knob stands in for the music.
#define ONLINE_PROTOTYPE 1
#include <Adafruit_NeoPixel.h>
#include <Preferences.h>
#if !ONLINE_PROTOTYPE
  #include <ESP_I2S.h>
  I2SClass mic;
#endif

const int STRIP = D1, MODE_BTN = D0, KNOB = D2;
const int LEDS = 16;                     // online; a real harness might have 60-90
Adafruit_NeoPixel strip(LEDS, STRIP, NEO_GRB + NEO_KHZ800);
Preferences prefs;
const char *MODES[] = { "glow", "chase", "music" };
int mode = 0;
float level = 0;                         // music loudness, 0..1, smoothed

float musicLevel() {
#if ONLINE_PROTOTYPE
  return analogRead(KNOB) / 4095.0;
#else
  // Loudness = how far the samples swing from the average, over 256 samples (16 ms)
  int16_t s[256];
  if (mic.readBytes((char *)s, sizeof(s)) != sizeof(s)) return level;
  long sum = 0; for (int i = 0; i < 256; i++) sum += s[i];
  int avg = sum / 256; long dev = 0;
  for (int i = 0; i < 256; i++) dev += abs(s[i] - avg);
  return constrain((dev / 256) / 3000.0, 0, 1);          // 3000: about club volume, adjust to taste
#endif
}

void setup() {
  Serial.begin(115200);
  pinMode(MODE_BTN, INPUT_PULLUP);
  strip.begin();
  strip.setBrightness(80);              // about a third: bright enough in a club, kind to the battery and to eyes
  prefs.begin("harness");
  mode = prefs.getInt("mode", 0);
#if !ONLINE_PROTOTYPE
  mic.setPinsPdmRx(42, 41);
  mic.begin(I2S_MODE_PDM_RX, 16000, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO);
#endif
  Serial.printf("Mode: %s\n", MODES[mode]);
}

bool was = false;
void loop() {
  bool down = digitalRead(MODE_BTN) == LOW;
  if (down && !was) { mode = (mode + 1) % 3; prefs.putInt("mode", mode); Serial.printf("Mode: %s\n", MODES[mode]); }
  was = down;

  float raw = musicLevel();
  level = raw > level ? raw : level * 0.92;    // jump up instantly on a beat, fall back slowly: a punchy pulse

  for (int i = 0; i < LEDS; i++) {
    uint32_t c;
    if (mode == 0) {                           // a slow 6-second breath in deep red-orange
      float k = 0.15 + 0.85 * (0.5 + 0.5 * sin(millis() / 955.0));
      c = strip.Color(255 * k, 40 * k * k, 0);
    } else if (mode == 1) {                    // a rainbow that runs along the straps
      c = strip.gamma32(strip.ColorHSV((i * 4096 + millis() * 8) & 0xFFFF));
    } else {                                   // music: the beat lights the straps from the centre outwards
      float lit = level * LEDS / 2;
      float d = fabs(i - (LEDS - 1) / 2.0);
      float k = constrain(lit - d, 0, 1);
      c = strip.Color(200 * k, 0, 255 * k);
    }
    strip.setPixelColor(i, c);
  }
  strip.show();
  delay(15);
}
