// Thermal vision camera: an MLX90640 sees heat as a 32 x 24 grid and the screen shows it in "iron" colours.
// Board: XIAO ESP32-S3. Libraries: Adafruit GFX, Adafruit ILI9341, Adafruit MLX90640 (real).
// Online there's no thermal sensor, so a warm "person" and a hot "mug" move about in a cool room.
#define ONLINE_PROTOTYPE 1

#include <SPI.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
#if !ONLINE_PROTOTYPE
  #include <Adafruit_MLX90640.h>
  Adafruit_MLX90640 mlx;
#endif

Adafruit_ILI9341 tft(D3, D2, D1);           // CS, DC, RST. SCK = D8, MOSI = D10
const int COLS = 32, ROWS = 24, PX = 7;     // each sensor pixel becomes a 7 x 7 block: 224 x 168 on screen
float frame[COLS * ROWS];
const int BUTTON = D0;                      // press to freeze the picture
bool frozen = false;

// Iron palette: black -> purple -> red -> orange -> yellow -> white, as heat goes up.
uint16_t iron(float k) {                    // k = 0..1
  k = constrain(k, 0, 1);
  uint8_t r = constrain(k * 3 * 255, 0, 255);
  uint8_t g = constrain((k - 0.4) * 2.5 * 255, 0, 255);
  uint8_t b = k < 0.25 ? k * 4 * 180 : constrain((0.5 - k) * 4 * 180, 0, 180);
  if (k > 0.85) b = (k - 0.85) * 6.6 * 255;
  return tft.color565(r, g, b);
}

void fakeFrame() {
  float t = millis() / 1000.0;
  float px = 16 + 10 * sin(t * 0.6), mx = 26, my = 18 + 2 * sin(t);
  for (int y = 0; y < ROWS; y++)
    for (int x = 0; x < COLS; x++) {
      float temp = 20 + 0.05 * y;                                         // room, slightly warmer near the floor
      float dp = pow((x - px) / 4.0, 2) + pow((y - 10) / 7.0, 2);
      temp += 14 * exp(-dp);                                             // a person: about 34 C at the centre
      temp += 35 * exp(-(pow(x - mx, 2) + pow(y - my, 2)) / 3.0);         // a hot mug
      frame[y * COLS + x] = temp + random(-20, 20) / 100.0;               // sensor noise
    }
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON, INPUT_PULLUP);
  tft.begin();
  tft.setRotation(1);                        // landscape 320 x 240
  tft.fillScreen(0);
#if !ONLINE_PROTOTYPE
  Wire.begin(); Wire.setClock(1000000);      // fast I2C: a frame is 1,664 bytes
  if (!mlx.begin(MLX90640_I2CADDR_DEFAULT, &Wire)) Serial.println("No MLX90640 found");
  mlx.setMode(MLX90640_CHESS);
  mlx.setResolution(MLX90640_ADC_18BIT);
  mlx.setRefreshRate(MLX90640_8_HZ);
#endif
}

bool was = false;
void loop() {
  bool down = digitalRead(BUTTON) == LOW;
  if (down && !was) frozen = !frozen;
  was = down;
  if (frozen) { delay(20); return; }

#if ONLINE_PROTOTYPE
  fakeFrame();
#else
  if (mlx.getFrame(frame) != 0) return;      // not ready yet
#endif

  // Auto-range: stretch the colours between the coldest and hottest thing in view
  float lo = 1000, hi = -1000; int hot = 0;
  for (int i = 0; i < COLS * ROWS; i++) {
    if (frame[i] < lo) lo = frame[i];
    if (frame[i] > hi) { hi = frame[i]; hot = i; }
  }
  if (hi - lo < 5) hi = lo + 5;              // don't stretch noise into a rainbow when everything's the same

  for (int y = 0; y < ROWS; y++)
    for (int x = 0; x < COLS; x++) {
      int sx = (COLS - 1 - x);               // mirror left/right so it works like a mirror (flip for a camera view)
      tft.fillRect(8 + sx * PX, 8 + y * PX, PX, PX, iron((frame[y * COLS + x] - lo) / (hi - lo)));
    }
  // Crosshair on the hottest spot, and the numbers
  int hx = 8 + (COLS - 1 - hot % COLS) * PX + PX / 2, hy = 8 + (hot / COLS) * PX + PX / 2;
  tft.drawCircle(hx, hy, 6, 0xFFFF);
  tft.fillRect(240, 8, 80, 60, 0);
  tft.setTextColor(0xFFFF); tft.setTextSize(2);
  tft.setCursor(240, 8);  tft.printf("%.0fC", hi);
  tft.setTextColor(0x07FF);
  tft.setCursor(240, 40); tft.printf("%.0fC", lo);
}
