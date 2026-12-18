// Room radar screen: an HLK-LD2450 radar finds up to 3 people and a screen shows them as dots on a radar sweep.
// Board: XIAO ESP32-S3 (the C6 Super Mini works too: change the pins). Libraries: Adafruit GFX, Adafruit ILI9341
// (online) or Adafruit GC9A01A (the real round screen).
// Online, Wokwi has no LD2450, so three made-up people walk round the room instead.
#define ONLINE_PROTOTYPE 1

#include <SPI.h>
#include <Adafruit_GFX.h>
#if ONLINE_PROTOTYPE
  #include <Adafruit_ILI9341.h>
  Adafruit_ILI9341 tft(D3, D2, D1);        // CS, DC, RST. SCK = D8, MOSI = D10 (the board's SPI pins)
  const int W = 240, H = 320;
#else
  #include <Adafruit_GC9A01A.h>
  Adafruit_GC9A01A tft(D3, D2, D1);
  const int W = 240, H = 240;
#endif

const uint16_t BLACK = 0x0000, GREEN = 0x07E0;   // colours as 16-bit RGB565
const int RANGE_MM = 6000;                 // the LD2450 sees about 6 m
const int CX = W / 2, CY = H - 10;         // the radar sits at the bottom middle of the screen
const float SCALE = (H - 20) / (float)RANGE_MM;   // millimetres -> pixels

struct Target { int x, y, speed; bool on; };
Target now[3], before[3];

// ---- Reading the real radar --------------------------------------------------------
// The LD2450 sends a 30-byte frame about 10 times a second:
// AA FF 03 00 | target 1 (8 bytes) | target 2 | target 3 | 55 CC
// Each target: x (2 bytes), y (2 bytes), speed (2 bytes), resolution (2 bytes), little-endian.
// The top bit of each number is its sign, but backwards from normal: 1 means positive.
int ldValue(const uint8_t *p) {
  uint16_t raw = p[0] | (p[1] << 8);
  int v = raw & 0x7FFF;
  return (raw & 0x8000) ? v : -v;
}

uint8_t frame[30];
int got = 0;
bool readRadar() {
  while (Serial1.available()) {
    uint8_t b = Serial1.read();
    // Only keep bytes once we've seen the start AA FF 03 00
    const uint8_t start[4] = { 0xAA, 0xFF, 0x03, 0x00 };
    if (got < 4 && b != start[got]) { got = (b == 0xAA) ? 1 : 0; frame[0] = 0xAA; continue; }
    frame[got++] = b;
    if (got == 30) {
      got = 0;
      if (frame[28] != 0x55 || frame[29] != 0xCC) return false;   // damaged frame: ignore it
      for (int i = 0; i < 3; i++) {
        const uint8_t *t = frame + 4 + i * 8;
        now[i].x = ldValue(t);
        now[i].y = ldValue(t + 2);
        now[i].speed = ldValue(t + 4);
        now[i].on = now[i].y != 0;        // an empty slot is all zeros
      }
      return true;
    }
  }
  return false;
}

// ---- Made-up people for Wokwi ------------------------------------------------------
bool fakeRadar() {
  static unsigned long last = 0;
  if (millis() - last < 100) return false;  // 10 frames a second, like the real one
  last = millis();
  float t = millis() / 1000.0;
  now[0] = { int(1500 * sin(t * 0.5)), int(2500 + 800 * cos(t * 0.5)), int(30 * cos(t)), true };
  now[1] = { int(-1800 + 300 * sin(t)), 4200, 0, true };                    // someone sitting still
  now[2] = { int(2000 * sin(t * 0.2)), int(1200 + 1000 * sin(t * 0.3)), 20, fmod(t, 20) < 12 };  // comes and goes
  return true;
}

// ---- Drawing -----------------------------------------------------------------------
void toScreen(const Target &t, int &px, int &py) {
  px = CX + t.x * SCALE;
  py = CY - t.y * SCALE;
}

void drawGrid() {
  uint16_t dim = tft.color565(0, 70, 30);
  for (int m = 1; m <= 6; m++) tft.drawCircle(CX, CY, m * 1000 * SCALE, dim);   // a ring every metre
  // The edges of the radar's view: 60 degrees either side of straight ahead
  int r = RANGE_MM * SCALE;
  tft.drawLine(CX, CY, CX - r * sin(PI / 3), CY - r * cos(PI / 3), dim);
  tft.drawLine(CX, CY, CX + r * sin(PI / 3), CY - r * cos(PI / 3), dim);
  tft.fillCircle(CX, CY, 4, GREEN);
}

const uint16_t COLOURS[3] = { 0xF800, 0xFFE0, 0x07FF };    // red, yellow, cyan

void drawTargets() {
  for (int i = 0; i < 3; i++) {
    int px, py;
    if (before[i].on) { toScreen(before[i], px, py); tft.fillCircle(px, py, 7, BLACK); }   // rub out the old dot
  }
  drawGrid();                                                 // repair any grid the rubbing-out removed
  int people = 0;
  for (int i = 0; i < 3; i++) {
    if (!now[i].on) continue;
    people++;
    int px, py; toScreen(now[i], px, py);
    tft.fillCircle(px, py, now[i].speed != 0 ? 6 : 4, COLOURS[i]);   // bigger dot when moving
    before[i] = now[i];
  }
  for (int i = 0; i < 3; i++) if (!now[i].on) before[i].on = false;
  tft.fillRect(0, 0, W, 18, BLACK);
  tft.setCursor(W / 2 - 40, 4);
  tft.setTextColor(GREEN);
  tft.printf("%d %s", people, people == 1 ? "person" : "people");
}

void setup() {
  Serial.begin(115200);
#if !ONLINE_PROTOTYPE
  Serial1.begin(256000, SERIAL_8N1, D7, D6);  // RX = D7 (radar TX), TX = D6 (radar RX)
#endif
  tft.begin();
  tft.fillScreen(BLACK);
  drawGrid();
  Serial.println("Radar screen ready.");
}

void loop() {
#if ONLINE_PROTOTYPE
  bool fresh = fakeRadar();
#else
  bool fresh = readRadar();
#endif
  if (fresh) {
    drawTargets();
    static unsigned long lastPrint = 0;
    if (millis() - lastPrint > 1000) {
      lastPrint = millis();
      for (int i = 0; i < 3; i++)
        if (now[i].on) Serial.printf("Target %d: %.1f m %s, %.1f m away\n", i + 1, abs(now[i].x) / 1000.0, now[i].x < 0 ? "left" : "right", now[i].y / 1000.0);
    }
  }
}
