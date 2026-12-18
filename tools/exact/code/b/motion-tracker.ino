// Motion tracker: a handheld screen that shows people moving in front of you as blips on a sweep, with
// the classic pings that get faster as the nearest one gets closer. It's real: a 24 GHz radar (HLK-LD2450)
// sees up to three moving people through thin walls and in the dark.
// Board: XIAO ESP32-S3. Libraries: Adafruit GFX, Adafruit ILI9341. Online: three fake movers wander about.
#define ONLINE_PROTOTYPE 1
#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>

Adafruit_ILI9341 tft(D3, D2, -1);
const int BUZZ = D0;
const uint16_t GREEN = 0x07E0, DARK = 0x0200, BLACK = 0x0000;
const int CX = 160, CY = 232, R = 220;          // the sweep's origin is at the bottom middle
const float RANGE_MM = 6000;                    // 6 m to the edge of the screen

struct Target { float x, y; bool on; };         // millimetres: x left-right, y straight ahead
Target t[3];

#if ONLINE_PROTOTYPE
float ang[3] = { 0.5, 2.0, 4.0 };
void readTargets() {
  for (int i = 0; i < 3; i++) {                 // each fake mover drifts slowly along a loop
    ang[i] += 0.01 + i * 0.004;
    t[i].x = 2500 * sin(ang[i]); t[i].y = 3000 + 2500 * cos(ang[i] * 0.7);
    t[i].on = true;
  }
}
#else
// LD2450 frame: AA FF 03 00, then 3 targets x 8 bytes, then 55 CC. Each coordinate is 16 bits where the
// top bit means "positive" (not the usual two's complement!).
int16_t coord(uint8_t lo, uint8_t hi) { int16_t v = (hi & 0x7F) << 8 | lo; return (hi & 0x80) ? v : -v; }
void readTargets() {
  static uint8_t f[30]; static int n = 0;
  while (Serial1.available()) {
    uint8_t b = Serial1.read();
    if (n < 4 && b != (uint8_t[]){ 0xAA, 0xFF, 0x03, 0x00 }[n]) { n = 0; continue; }
    f[n++] = b;
    if (n == 30) {
      n = 0;
      if (f[28] != 0x55 || f[29] != 0xCC) continue;
      for (int i = 0; i < 3; i++) {
        uint8_t *d = f + 4 + i * 8;
        t[i].x = coord(d[0], d[1]); t[i].y = coord(d[2], d[3]);
        t[i].on = t[i].y != 0;
      }
    }
  }
}
#endif

void grid() {
  tft.fillScreen(BLACK);
  for (int r = 1; r <= 3; r++) tft.drawCircle(CX, CY, R * r / 3, DARK);    // 2 m rings
  tft.drawLine(CX, CY, CX - 160, CY - 160, DARK); tft.drawLine(CX, CY, CX + 160, CY - 160, DARK);   // 120 degree view
}

int px[3], py[3];
void setup() {
  Serial.begin(115200);
#if !ONLINE_PROTOTYPE
  Serial1.begin(256000, SERIAL_8N1, D7, D6);
#endif
  tft.begin(); tft.setRotation(1); grid();
}

float sweep = -0.8;
unsigned long nextPing = 0;
void loop() {
  readTargets();
  // The sweep line: erase the old one, draw the new one
  int sx = CX + R * sin(sweep), sy = CY - R * cos(sweep);
  tft.drawLine(CX, CY, sx, sy, BLACK);
  sweep += 0.05; if (sweep > 0.8) { sweep = -0.8; grid(); }
  sx = CX + R * sin(sweep); sy = CY - R * cos(sweep);
  tft.drawLine(CX, CY, sx, sy, GREEN);

  float nearest = 1e9;
  for (int i = 0; i < 3; i++) {
    tft.fillCircle(px[i], py[i], 6, BLACK);
    if (!t[i].on) continue;
    px[i] = CX + t[i].x / RANGE_MM * R; py[i] = CY - t[i].y / RANGE_MM * R;
    tft.fillCircle(px[i], py[i], 6, GREEN);
    nearest = min(nearest, sqrtf(t[i].x * t[i].x + t[i].y * t[i].y));
  }
  // Pings: every 1.5 s when far, down to every 0.15 s when close; higher pitch when close too
  if (nearest < RANGE_MM && millis() > nextPing) {
    float k = nearest / RANGE_MM;
    tone(BUZZ, 2400 - k * 1000, 40);
    nextPing = millis() + 150 + k * 1350;
    tft.fillRect(0, 0, 120, 20, BLACK);
    tft.setTextColor(GREEN); tft.setTextSize(2); tft.setCursor(4, 4); tft.printf("%.1f m", nearest / 1000);
  }
  delay(20);
}
