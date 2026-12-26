// A sensor that only speaks when it has something to say.
// Board: XIAO ESP32-S3. Thermistor: 3V3 -> 10k -> D0 -> thermistor (10k, B 3950) -> GND.
const bool PRETEND = true;                        // true: a pretend day, 2 minutes in each reading. false: the sensor
const float LIMIT = 0.2;                          // °C
const int LONGEST = 30;                           // readings without news, then a sign of life

float look() {
  if (PRETEND) {
    static int k = 0; float h = k++ / 30.0;
    if (k % 97 == 0) return -127;                 // a loose wire, now and then
    return 19 + 2.5 * sin((h - 9) / 24 * 2 * PI) + random(-4, 5) / 100.0;
  }
  float r = 10.0 / (4095.0 / max((int)analogRead(D0), 1) - 1);
  return 1 / (log(r / 10.0) / 3950 + 1 / 298.15) - 273.15;
}

void sendIt(const char* why, float t) { Serial.printf("SEND %s %.2f\n", why, t); }          // here goes your MQTT or ESP-NOW

void setup() { Serial.begin(115200); delay(1000); }

void loop() {
  static float lastSent = -999, before[3] = { 19, 19, 19 }; static int quiet = 0, seen = 0, sent = 0, bad = 0;
  before[0] = before[1]; before[1] = before[2]; before[2] = look(); seen++;
  // TODO 1: t = the middle one of the three: max(min(a, b), min(max(a, b), c)). So a single wrong reading disappears
  float t = before[2];
  quiet++; if (before[2] < -50) bad++;
  // TODO 2: send "new" if t differs from lastSent by more than LIMIT, otherwise "alive" if quiet >= LONGEST. Then set lastSent = t and quiet = 0, and count sent
  sendIt("new", t); sent++;
  if (seen % 180 == 0) Serial.printf("%d readings, %d sent, %d were nonsense\n", seen, sent, bad);
  delay(PRETEND ? 50 : 10000);
}
