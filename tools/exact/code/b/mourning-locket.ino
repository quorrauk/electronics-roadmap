// Heartbeat mourning locket: record someone's heartbeat once, and the locket glows softly in time with it
// forever after. The heartbeat is stored in flash, so it survives the battery running out.
// Board: XIAO ESP32-S3 or C6. Libraries: SparkFun MAX3010x (only for recording).
// Online there's no heart sensor: the knob sets a "heart rate" to record, with natural variation added.
#define ONLINE_PROTOTYPE 1

#include <Preferences.h>
#include <Wire.h>
#if !ONLINE_PROTOTYPE
  #include <MAX30105.h>
  #include <heartRate.h>
  MAX30105 sensor;
#endif

const int LED = D1, BUTTON = D0, KNOB = D2;
const int BEATS = 30;                  // record 30 beats: about half a minute
uint16_t gaps[BEATS];                  // milliseconds between beats: this IS the recording
int recorded = 0;
Preferences store;

// Real hearts don't tick like a clock: the gap changes a little with each breath.
// Recording the real gaps keeps that, which is what makes it feel like *their* heartbeat.
void record() {
  Serial.println("Recording: hold still...");
  int n = 0;
  unsigned long last = millis();
  while (n < BEATS) {
#if ONLINE_PROTOTYPE
    float bpm = map(analogRead(KNOB), 0, 4095, 50, 110);
    delay(60000 / bpm + random(-40, 41));      // a beat, with a little natural wobble
    bool beat = true;
#else
    long ir = sensor.getIR();
    bool beat = ir > 50000 && checkForBeat(ir);
#endif
    if (beat) {
      unsigned long gap = millis() - last; last = millis();
      if (gap > 300 && gap < 1500) {           // only keep believable beats (40-200 bpm)
        gaps[n++] = gap;
        ledcWrite(LED, 255); delay(30); ledcWrite(LED, 0);
        Serial.printf("beat %d: %lu ms\n", n, gap);
      }
    }
  }
  store.putBytes("gaps", gaps, sizeof(gaps));
  recorded = BEATS;
  Serial.println("Saved. The locket will now beat with this heart.");
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON, INPUT_PULLUP);
  ledcAttach(LED, 5000, 8);
  store.begin("locket");
  if (store.getBytesLength("gaps") == sizeof(gaps)) { store.getBytes("gaps", gaps, sizeof(gaps)); recorded = BEATS; }
#if !ONLINE_PROTOTYPE
  Wire.begin();
  sensor.begin(Wire, I2C_SPEED_FAST);
  sensor.setup();
  sensor.setPulseAmplitudeRed(0x0A);
#endif
  Serial.println(recorded ? "Playing the saved heartbeat. Hold the button 3 s to record a new one." : "Nothing recorded yet: hold the button 3 s.");
}

int beat = 0;
unsigned long beatStart = 0;
void loop() {
  if (digitalRead(BUTTON) == LOW) {            // hold 3 s to record
    unsigned long down = millis();
    while (digitalRead(BUTTON) == LOW) if (millis() - down > 3000) { record(); break; }
  }
  if (!recorded) { ledcWrite(LED, 10); return; }

  unsigned long gap = gaps[beat];
  unsigned long t = millis() - beatStart;
  if (t >= gap) { beat = (beat + 1) % recorded; beatStart = millis(); t = 0; }
  // A soft "lub-dub" glow, then dark
  float x = t / (float)gap;
  float k = max(exp(-pow((x - 0.06) / 0.06, 2)), 0.5 * exp(-pow((x - 0.26) / 0.06, 2)));
  ledcWrite(LED, 3 + 120 * k);                 // never brighter than about half: it's meant to be gentle
  delay(10);
}
