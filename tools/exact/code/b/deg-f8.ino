// Reads a 24 GHz radar module: is somebody there, moving or still, and how far away?
// Board: XIAO ESP32-S3. LD2410C: VCC to 5V, GND to GND, TX to D7, RX to D6.

#define SIMULATE 1                          // 1: pretend reports, for Wokwi. 0: the real module.

const int LAMP = D2;                        // an LED with 330 ohm
struct Report { bool moving, still; int cmMoving, strengthMoving, cmStill, strengthStill; };

const uint8_t HEAD[4] = {0xF4, 0xF3, 0xF2, 0xF1};
const uint8_t TAIL[4] = {0xF8, 0xF7, 0xF6, 0xF5};
uint8_t frame[64];
int have = 0;

// Feed it one byte at a time. It returns true when a whole, undamaged report has arrived.
bool feed(uint8_t b, Report &r) {
  if (have < 4 && b != HEAD[have]) { have = b == HEAD[0] ? 1 : 0; frame[0] = b; return false; }
  frame[have++] = b;
  if (have < 6) return false;
  int length = frame[4] | frame[5] << 8;
  if (length > 50) { have = 0; return false; }         // nonsense: start again
  if (have < 6 + length + 4) return false;
  have = 0;
  for (int i = 0; i < 4; i++) if (frame[6 + length + i] != TAIL[i]) return false;
  const uint8_t *d = frame + 6;
  if (length < 11 || d[1] != 0xAA) return false;
  r.moving = d[2] & 1; r.still = d[2] & 2;
  r.cmMoving = d[3] | d[4] << 8; r.strengthMoving = d[5];
  r.cmStill = d[6] | d[7] << 8;  r.strengthStill = d[8];
  return true;
}

// A pretend module: someone walks from 4 m to 1 m, stands still, and leaves.
int pretend() {
  static uint8_t out[23];
  static int at = 23;
  static unsigned long next = 0;
  if (at == 23) {
    if (millis() < next) return -1;
    next = millis() + 100;
    float t = millis() % 15000 / 1000.0;
    int state = t < 6 ? 1 : t < 11 ? 2 : 0;
    int cm = t < 6 ? 400 - 50 * t : 100;
    uint8_t f[23] = {0xF4, 0xF3, 0xF2, 0xF1, 13, 0, 0x02, 0xAA, (uint8_t)state, (uint8_t)cm, (uint8_t)(cm >> 8), 70, (uint8_t)cm, (uint8_t)(cm >> 8), 45, (uint8_t)cm, (uint8_t)(cm >> 8), 0x55, 0, 0xF8, 0xF7, 0xF6, 0xF5};
    if (random(10) == 0) f[random(23)] ^= 0x40;        // and one report in ten is damaged
    memcpy(out, f, 23);
    at = 0;
  }
  return out[at++];
}

int nextByte() { return SIMULATE ? pretend() : Serial1.read(); }     // -1: nothing there

void setup() {
  Serial.begin(115200);
  Serial1.begin(256000, SERIAL_8N1, D7, D6);
  pinMode(LAMP, OUTPUT);
}

void loop() {
  static Report r = {};
  static unsigned long lastReport = 0, lastSeen = 0, lastPrint = 0;
  for (int b; (b = nextByte()) >= 0;) if (feed(b, r)) {
    lastReport = millis();
    if (r.moving || r.still) lastSeen = millis();
  }
  bool there = lastSeen && millis() - lastSeen < 2000;                // hold for 2 s: no flicker
  digitalWrite(LAMP, there);
  if (millis() - lastPrint < 500) return;
  lastPrint = millis();
  if (millis() - lastReport > 1000) Serial.println("no reports: check the wires and the speed");
  else if (r.moving) Serial.printf("moving at %d cm (strength %d)\n", r.cmMoving, r.strengthMoving);
  else if (r.still)  Serial.printf("still at %d cm (strength %d)\n", r.cmStill, r.strengthStill);
  else Serial.println(there ? "just gone" : "nobody");
}
