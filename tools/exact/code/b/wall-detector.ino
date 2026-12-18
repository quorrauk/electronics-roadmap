// Hidden-object detector: three scanners in one handheld.
//   METAL: a search coil in an oscillator. Metal near the coil changes its frequency.
//   STUD:  a copper plate on a touch pin. Wood or brick behind plasterboard adds capacitance.
//   MAINS: a wire antenna picks up the 50 Hz hum around live cables.
// An 8-LED bar shows the strength and the buzzer ticks faster as it gets stronger.
// Board: XIAO ESP32-S3. Library: Adafruit NeoPixel.
// Online (Wokwi) three knobs stand in for the three sensors.
#define ONLINE_PROTOTYPE 1
#include <Adafruit_NeoPixel.h>

const int COIL_PIN = D0;      // the oscillator's output (real) / knob 1 (online)
const int MAINS_PIN = D1;     // the antenna (real) / knob 2 (online)
const int PLATE_PIN = D2;     // the copper plate, a touch pin (real) / knob 3 (online)
const int MODE_BTN = D3;      // short press: next mode. Long press: re-zero (calibrate)
const int BAR_PIN = D6, BUZZER = D7;

Adafruit_NeoPixel bar(8, BAR_PIN, NEO_GRB + NEO_KHZ800);
enum Mode { METAL, STUD, MAINS };
const char *NAMES[] = { "METAL", "STUD", "MAINS" };
Mode mode = METAL;
float baseline = 0;            // the reading with nothing there
float sensitivity[] = { 0.004, 0.15, 400 };  // how big a change counts as "full scale" in each mode

#if !ONLINE_PROTOTYPE
volatile uint32_t pulses = 0;
void IRAM_ATTR countPulse() { pulses++; }   // runs on every rising edge from the coil oscillator
#endif

// One raw reading for the current mode.
float raw() {
#if ONLINE_PROTOTYPE
  int pin = mode == METAL ? COIL_PIN : mode == STUD ? PLATE_PIN : MAINS_PIN;
  float v = analogRead(pin);                 // 0..4095
  if (mode == METAL) return 90000 + v;       // pretend frequency around 90 kHz
  if (mode == STUD) return 30000 + v / 50;   // pretend touch reading
  return v;                                  // pretend hum size
#else
  if (mode == METAL) {                       // count pulses for 100 ms, then x10 = hertz
    pulses = 0; delay(100);
    return pulses * 10.0;
  }
  if (mode == STUD) {
    long sum = 0;
    for (int i = 0; i < 8; i++) sum += touchRead(PLATE_PIN);   // average 8 readings: less jitter
    return sum / 8.0;
  }
  // MAINS: sample for 40 ms (two 50 Hz cycles) and return the peak-to-peak size of the wobble.
  int lo = 4095, hi = 0;
  unsigned long t0 = millis();
  while (millis() - t0 < 40) { int v = analogRead(MAINS_PIN); lo = min(lo, v); hi = max(hi, v); }
  return hi - lo;
#endif
}

void calibrate() {
  float sum = 0;
  for (int i = 0; i < 5; i++) sum += raw();
  baseline = sum / 5;
  Serial.printf("%s zeroed at %.1f. Hold it against an empty patch of wall when you do this.\n", NAMES[mode], baseline);
  tone(BUZZER, 1500, 80);
}

// 0.0 = nothing there, 1.0 = full scale.
float strength(float r) {
  float change;
  if (mode == METAL) change = fabs(r - baseline) / baseline;     // a fraction of the resting frequency
  else if (mode == STUD) change = (r - baseline) / baseline;     // only increases count
  else change = r - baseline;
  return constrain(change / sensitivity[mode], 0, 1);
}

void showBar(float s) {
  int lit = round(s * 8);
  uint32_t col = mode == METAL ? bar.Color(0, 60, 80) : mode == STUD ? bar.Color(70, 50, 0) : bar.Color(90, 0, 0);
  for (int i = 0; i < 8; i++) bar.setPixelColor(i, i < lit ? col : 0);
  bar.show();
}

void setup() {
  Serial.begin(115200);
  pinMode(MODE_BTN, INPUT_PULLUP);
  bar.begin();
#if !ONLINE_PROTOTYPE
  pinMode(COIL_PIN, INPUT);
  attachInterrupt(digitalPinToInterrupt(COIL_PIN), countPulse, RISING);
#endif
  calibrate();
}

bool wasDown = false;
unsigned long downAt = 0, lastTick = 0;

void loop() {
  bool down = digitalRead(MODE_BTN) == LOW;
  unsigned long now = millis();
  if (down && !wasDown) downAt = now;
  if (!down && wasDown) {
    if (now - downAt > 700) calibrate();                       // long press = re-zero
    else { mode = (Mode)((mode + 1) % 3); Serial.printf("Mode: %s\n", NAMES[mode]); calibrate(); }
  }
  wasDown = down;

  float s = strength(raw());
  showBar(s);
  // Ticks: none below 10%, then from 1 every 600 ms up to 1 every 60 ms at full strength.
  if (s > 0.1 && now - lastTick > 600 - s * 540) {
    tone(BUZZER, mode == MAINS ? 2400 : 900 + s * 900, 15);
    lastTick = now;
  }
  static unsigned long lastPrint = 0;
  if (now - lastPrint > 500) { Serial.printf("%s %3.0f%%\n", NAMES[mode], s * 100); lastPrint = now; }
  delay(10);
}
