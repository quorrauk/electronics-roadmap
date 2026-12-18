// Cyber mask: an 8 x 32 LED matrix face whose mouth moves when you talk and whose eyes change expression.
// Board: XIAO ESP32-S3 Sense (its microphone). Library: Adafruit NeoPixel.
// Online, a knob stands in for your voice.
#define ONLINE_PROTOTYPE 1

#include <Adafruit_NeoPixel.h>
#if !ONLINE_PROTOTYPE
  #include <ESP_I2S.h>
  I2SClass mic;
#endif

const int W = 32, H = 8;
const int MATRIX_PIN = D1, BUTTON = D2, KNOB = D0;
Adafruit_NeoPixel m(W * H, MATRIX_PIN, NEO_GRB + NEO_KHZ800);

// Most 8x32 panels are wired in a zig-zag ("serpentine"): column 0 top to bottom, column 1 bottom to top...
// This turns an (x, y) into the LED number along the strip. If your picture looks scrambled, this is why.
#if ONLINE_PROTOTYPE
int idx(int x, int y) { return y * W + x; }     // Wokwi's matrix simply counts along each row
#else
int idx(int x, int y) { return (x % 2 == 0) ? x * H + y : x * H + (H - 1 - y); }
#endif
void px(int x, int y, uint32_t c) { if (x >= 0 && x < W && y >= 0 && y < H) m.setPixelColor(idx(x, y), c); }

// Eyes are 8 x 6 pictures. Each row is a byte: 1 = LED on.
const uint8_t EYES[][6] = {
  { 0x3C, 0x7E, 0xFF, 0xFF, 0x7E, 0x3C },   // 0 normal (round)
  { 0x00, 0x00, 0xFF, 0xFF, 0x7E, 0x00 },   // 1 sleepy / unimpressed
  { 0x81, 0xC3, 0x66, 0x3C, 0x18, 0x00 },   // 2 happy (^ ^)
  { 0xC0, 0xF0, 0xFC, 0xFF, 0x7E, 0x3C },   // 3 angry (slanted)
};
const char *EXPR[] = { "normal", "sleepy", "happy", "angry" };
const uint32_t EYE_COL[] = { 0x00C8FF, 0x0064C8, 0x00FF64, 0xFF2000 };
int expr = 0;

void drawEye(int x0, bool mirror, uint32_t c, bool blink) {
  for (int r = 0; r < 6; r++) {
    uint8_t row = blink ? (r == 3 ? 0xFF : 0) : EYES[expr][r];
    for (int b = 0; b < 8; b++)
      if (row & (0x80 >> b)) px(x0 + (mirror ? 7 - b : b), r, c);
  }
}

float voice() {                   // 0..1
#if ONLINE_PROTOTYPE
  return analogRead(KNOB) / 4095.0;
#else
  int16_t buf[256]; long sum = 0;
  size_t got = mic.readBytes((char *)buf, sizeof(buf)) / 2;
  for (size_t i = 0; i < got; i++) sum += abs(buf[i]);
  return constrain(got ? sum / (float)got / 2500.0 : 0, 0, 1);
#endif
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON, INPUT_PULLUP);
  m.begin();
  m.setBrightness(40);            // a full white 256-LED panel would pull 15 A. Keep it low!
#if !ONLINE_PROTOTYPE
  mic.setPinsPdmRx(42, 41);
  mic.begin(I2S_MODE_PDM_RX, 16000, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO);
#endif
}

bool was = false;
float level = 0;
void loop() {
  bool down = digitalRead(BUTTON) == LOW;
  if (down && !was) { expr = (expr + 1) % 4; Serial.printf("Expression: %s\n", EXPR[expr]); }
  was = down;

  float v = voice();
  level = v > level ? v : level * 0.8;              // mouth opens instantly, closes smoothly
  bool blink = (millis() % 4000) < 120;             // blink for 120 ms every 4 s

  m.clear();
  drawEye(2, false, EYE_COL[expr], blink);          // left eye at columns 2-9
  drawEye(22, true, EYE_COL[expr], blink);          // right eye, mirrored, columns 22-29
  // Mouth: a bar in the middle that opens taller with your voice (rows 3..7 between the eyes)
  int open = level * 4 + 0.5;
  for (int x = 12; x < 20; x++) {
    int edge = (x == 12 || x == 19) ? 1 : 0;        // rounded corners
    for (int y = 5 - open + edge; y <= 5 + open - edge; y++) px(x, min(y, 7), 0xFF00A0);
    if (open == 0) px(x, 5, 0x600040);              // closed: a thin line
  }
  m.show();
  delay(20);
}
