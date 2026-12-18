// Sound-reactive cuff: LEDs pulse and change colour with the music around you.
// Board: XIAO ESP32-S3 Sense (it has a microphone built in). Library: Adafruit NeoPixel.
// Online (Wokwi has no microphone): a knob stands in for the loudness.
#define ONLINE_PROTOTYPE 1
#include <Adafruit_NeoPixel.h>
#if !ONLINE_PROTOTYPE
  #include <ESP_I2S.h>
  I2SClass mic;
#endif

const int LED_PIN = D1, NUM_LEDS = 12, MODE_BTN = D2;
const int KNOB = D0;                       // online only
const uint8_t MAX_BRIGHT = 70;
Adafruit_NeoPixel leds(NUM_LEDS, LED_PIN, NEO_GRB + NEO_KHZ800);

float level = 0;        // smoothed loudness, 0..1
float peak = 0.05;      // the loudest recent sound: we scale against it, so quiet rooms and loud gigs both work
int mode = 0;           // 0 = VU bar, 1 = pulse, 2 = sparkle
uint16_t hue = 0;

// How loud is it right now? Returns 0..1 (before scaling).
float loudness() {
#if ONLINE_PROTOTYPE
  return analogRead(KNOB) / 4095.0;
#else
  // Read 256 samples (16 ms at 16 kHz) and take their RMS: the "average size" of the sound wave.
  int16_t buf[256];
  size_t got = mic.readBytes((char *)buf, sizeof(buf)) / 2;
  if (!got) return 0;
  long mean = 0;
  for (size_t i = 0; i < got; i++) mean += buf[i];
  mean /= (long)got;                       // the mic has a small DC offset: remove it
  double sum = 0;
  for (size_t i = 0; i < got; i++) { double s = buf[i] - mean; sum += s * s; }
  return sqrt(sum / got) / 4000.0;         // 4000 = fairly loud for this mic; peak tracking adjusts the rest
#endif
}

void setup() {
  Serial.begin(115200);
  pinMode(MODE_BTN, INPUT_PULLUP);
  leds.begin();
  leds.setBrightness(MAX_BRIGHT);
#if !ONLINE_PROTOTYPE
  mic.setPinsPdmRx(42, 41);                // the Sense board's microphone: clock on GPIO42, data on GPIO41
  if (!mic.begin(I2S_MODE_PDM_RX, 16000, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO)) Serial.println("Mic failed to start");
#endif
}

bool was = false;
void loop() {
  bool down = digitalRead(MODE_BTN) == LOW;
  if (down && !was) { mode = (mode + 1) % 3; Serial.printf("Mode %d\n", mode); }
  was = down;

  float now = loudness();
  peak = max(peak * 0.995f, now);          // the peak sinks slowly (about 3 s), so the scale adapts to the room
  float x = constrain(now / peak, 0, 1);
  // Fast attack, slow release: jump up on a beat, fall back gently. That's what makes it feel musical.
  level = x > level ? x : level * 0.9 + x * 0.1;
  hue += 40 + level * 400;                 // louder = the colour wheel turns faster

  leds.clear();
  if (mode == 0) {                         // VU bar: more LEDs light the louder it is, green to red
    int lit = level * NUM_LEDS + 0.5;
    for (int i = 0; i < lit; i++) leds.setPixelColor(i, leds.ColorHSV(21000 - i * 21000L / NUM_LEDS));
  } else if (mode == 1) {                  // pulse: every LED flashes with the beat
    leds.fill(leds.ColorHSV(hue, 255, 20 + level * 235));
  } else {                                 // sparkle: random LEDs light, more when it's louder
    for (int i = 0; i < NUM_LEDS; i++) if (random(0, 100) < level * 60) leds.setPixelColor(i, leds.ColorHSV(hue + i * 3000));
  }
  leds.show();
#if ONLINE_PROTOTYPE
  delay(16);                               // the real mic read already takes 16 ms
#endif
}
