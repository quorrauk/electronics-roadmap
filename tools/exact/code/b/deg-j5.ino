// A pulse band: measures for ten seconds, notes the result, and sleeps. For fun, not for health decisions.
// Board: XIAO ESP32-S3. MAX30102: VIN to 3V3, GND to GND, SDA to D4, SCL to D5. LED on D2.

#include <Wire.h>
#define SIMULATE 1                            // 1: a pretend finger, for Wokwi. 0: the real sensor

const int LAMP = D2, SENSOR = 0x57;
const int SLEEP_S = 20;                       // 290 for real use
RTC_DATA_ATTR int history[24];                // this memory survives deep sleep
RTC_DATA_ATTR int rounds = 0;

void put(uint8_t reg, uint8_t v) { Wire.beginTransmission(SENSOR); Wire.write(reg); Wire.write(v); Wire.endTransmission(); }

bool startSensor() {
  Wire.begin();
  Wire.setClock(400000);
  Wire.beginTransmission(SENSOR);
  if (Wire.endTransmission() != 0) return false;
  put(0x09, 0x40); delay(50);                 // reset
  put(0x08, 0x50);                            // the mean of 4 readings makes one sample; overwrite old ones
  put(0x0A, 0x2F);                            // 400 readings a second, so 100 samples. 18 bits
  put(0x0C, 0x08); put(0x0D, 0x24);           // red LED 1.6 mA, infrared 7 mA
  put(0x04, 0); put(0x05, 0); put(0x06, 0);   // empty the queue
  put(0x09, 0x03);                            // go: red and infrared
  return true;
}
void stopSensor() { put(0x09, 0x80); }        // it sleeps too, or it would take more than the chip

bool nextSample(long &ir) {                   // true if a new sample was waiting
  if (SIMULATE) {
    static unsigned long next = millis();
    if ((long)(millis() - next) < 0) return false;
    next += 10;
    float beat = fmod(millis() / 1000.0 * 72 / 60, 1);      // 72 a minute
    ir = 90000 - 900 * exp(-sq((beat - 0.2) / 0.08)) + random(-60, 61);
    return true;
  }
  Wire.beginTransmission(SENSOR); Wire.write(0x04); Wire.endTransmission(false);
  Wire.requestFrom(SENSOR, 3);
  int in = Wire.read(); Wire.read(); int out = Wire.read();
  if (in == out) return false;
  Wire.beginTransmission(SENSOR); Wire.write(0x07); Wire.endTransmission(false);
  Wire.requestFrom(SENSOR, 6);
  Wire.read(); Wire.read(); Wire.read();                    // red: not needed here
  ir = (long)(Wire.read() & 3) << 16; ir |= Wire.read() << 8; ir |= Wire.read();
  return true;
}

int measure() {                               // beats a minute. 0: no finger. -1: too restless
  float slow = 0, smooth = 0, high = 0;
  bool above = false;
  long first = 0, last = 0; int beats = 0, shortest = 9999, longest = 0;
  for (int n = 0; n < 1000;) {                // 1,000 samples: ten seconds
    long ir;
    if (!nextSample(ir)) { delay(2); continue; }
    n++;
    if (ir < 20000) return 0;                 // hardly any light comes back: nobody wears it
    if (n == 1) slow = ir;
    slow += (ir - slow) * 0.03;
    smooth += ((slow - ir) - smooth) * 0.25;  // upside down: more blood, less light
    if (n < 200) { if (n > 50) high = max(high, smooth); continue; }      // two seconds to settle
    high = max(smooth, high * 0.998f);
    if (!above && smooth > 0.5 * high) {
      above = true;
      digitalWrite(LAMP, HIGH);
      if (beats > 0) { int gap = n - last; shortest = min(shortest, gap); longest = max(longest, gap); } else first = n;
      last = n; beats++;
    }
    if (above && smooth < 0.2 * high) { above = false; digitalWrite(LAMP, LOW); }
  }
  if (beats < 4 || longest > 1.6 * shortest) return -1;      // honest: no number is better than a wrong one
  return round(6000.0 * (beats - 1) / (last - first));
}

void setup() {
  Serial.begin(115200);
  delay(300);
  pinMode(LAMP, OUTPUT);
  int rate = -2;
  if (SIMULATE || startSensor()) rate = measure();
  if (!SIMULATE) stopSensor();
  if (rate == -2) Serial.println("no sensor on D4 and D5");
  else if (rate == 0) Serial.println("nobody wears it");
  else if (rate == -1) Serial.println("too restless, no number");
  else Serial.printf("%d beats a minute\n", rate);
  if (rate > 0) history[rounds++ % 24] = rate;
  Serial.print("so far:");
  for (int i = max(0, rounds - 24); i < rounds; i++) Serial.printf(" %d", history[i % 24]);
  Serial.println("\nsleeping");
  Serial.flush();
  digitalWrite(LAMP, LOW);
  esp_sleep_enable_timer_wakeup(SLEEP_S * 1000000ULL);
  esp_deep_sleep_start();                     // the program starts from the top when it wakes
}

void loop() {}
