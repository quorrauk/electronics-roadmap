// Voice-reactive muzzle lights: LEDs along the muzzle light up when you talk, brighter and further the louder
// you are, so people can see who's speaking. A button cycles colours; long press for a "blush" pulse.
// Board: XIAO ESP32-S3 Sense (microphone). Library: Adafruit NeoPixel. Online a knob is your voice.
#define ONLINE_PROTOTYPE 1

#include <Adafruit_NeoPixel.h>
#if !ONLINE_PROTOTYPE
  #include <ESP_I2S.h>
  I2SClass mic;
#endif

const int LED_PIN = D1, BUTTON = D2, KNOB = D0, NUM = 10;
Adafruit_NeoPixel muzzle(NUM, LED_PIN, NEO_GRB + NEO_KHZ800);
const uint32_t COLOURS[] = { 0x00C8FF, 0xFF40C0, 0x40FF60, 0xFFA000, 0xFFFFFF };
int colour = 0;
float level = 0, noise = 0.02;
unsigned long blushUntil = 0;

float voice() {
#if ONLINE_PROTOTYPE
  return analogRead(KNOB) / 4095.0;
#else
  int16_t buf[256]; long sum = 0;
  size_t n = mic.readBytes((char *)buf, sizeof(buf)) / 2;
  for (size_t i = 0; i < n; i++) sum += abs(buf[i]);
  return n ? constrain(sum / (float)n / 2500.0, 0, 1) : 0;
#endif
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON, INPUT_PULLUP);
  muzzle.begin(); muzzle.setBrightness(60);
#if !ONLINE_PROTOTYPE
  mic.setPinsPdmRx(42, 41);
  mic.begin(I2S_MODE_PDM_RX, 16000, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO);
#endif
}

void loop() {
  if (digitalRead(BUTTON) == LOW) {
    unsigned long down = millis();
    while (digitalRead(BUTTON) == LOW) delay(5);
    if (millis() - down > 600) blushUntil = millis() + 3000;   // long press: blush for 3 s
    else colour = (colour + 1) % 5;
  }

  float v = voice();
  // Noise gate: learn the background level slowly, and only react to sound clearly above it.
  // Otherwise the lights twitch from fans, music and other people.
  if (v < noise * 2) noise = noise * 0.99 + v * 0.01;
  float talk = constrain((v - noise * 2) * 3, 0, 1);
  level = talk > level ? talk : level * 0.85;

  if (millis() < blushUntil) {                                  // blush: soft pink pulse
    float b = (sin(millis() / 200.0) + 1) / 2;
    for (int i = 0; i < NUM; i++) muzzle.setPixelColor(i, 255 * b, 40 * b, 90 * b);
  } else {
    // Light grows from the middle of the muzzle outwards, like a mouth opening
    uint32_t c = COLOURS[colour];
    float half = NUM / 2.0;
    for (int i = 0; i < NUM; i++) {
      float d = fabs(i + 0.5 - half) / half;                    // 0 at the middle, 1 at the ends
      float k = constrain((level - d) * 3, 0, 1);
      muzzle.setPixelColor(i, ((c >> 16) & 255) * k, ((c >> 8) & 255) * k, (c & 255) * k);
    }
  }
  muzzle.show();
  delay(15);
}
