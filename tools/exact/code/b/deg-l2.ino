// A pocket synthesiser: the audio task must never be late, whatever the other tasks do.
// Board: XIAO ESP32-S3. MAX98357 amplifier: BCLK to D8, LRC to D9, DIN to D10, VIN to 5V, GND to GND. Speaker at its output.
// Keys: buttons from D0, D1, D2, D3 to GND. Potentiometer on D4 for the filter.
// Type: b = let another task be greedy, p = its priority above or below the audio

#include <ESP_I2S.h>
#define SIMULATE 1                                  // 1: no amplifier, only the timing (Wokwi). 0: sound

const int RATE = 44100, BLOCK = 256;                // 256 samples: 5.8 ms
const int KEYS[4] = {D0, D1, D2, D3};
const float NOTES[4] = {220.0, 261.63, 329.63, 392.0};
I2SClass i2s;
volatile uint32_t held = 0;                         // one bit for each key: written by one task, read by another
volatile float cutoff = 0.2;
volatile uint32_t longest = 0, tooLate = 0, blocks = 0;
volatile bool greedy = false;
TaskHandle_t greedyTask_;
int16_t sine[1024];

void audioTask(void*) {
  static int16_t out[BLOCK * 2];
  static uint32_t phase[4] = {0}, step[4];
  static float level[4] = {0}, low = 0;
  for (int k = 0; k < 4; k++) step[k] = NOTES[k] / RATE * 4294967296.0;
  uint32_t deadline = micros() + 5805;
  for (;;) {
    uint32_t t0 = micros();
    for (int n = 0; n < BLOCK; n++) {
      float sum = 0;
      for (int k = 0; k < 4; k++) {
        float goal = held >> k & 1 ? 1 : 0;
        level[k] += (goal - level[k]) * (goal > level[k] ? 0.004f : 0.0003f);           // fast in, slow out: no clicks
        phase[k] += step[k];                                                            // it overflows by itself: one turn
        sum += level[k] * (sine[phase[k] >> 22] + 0.5f * sine[phase[k] >> 21 & 1023]);  // the note and one octave above
      }
      low += (sum - low) * cutoff;
      out[2 * n] = out[2 * n + 1] = constrain(low * 0.15f, -32000.0f, 32000.0f);
    }
    uint32_t took = micros() - t0;
    if (took > longest) longest = took;
    blocks++;
    if (SIMULATE) {                                 // wait until the block would have been played
      int32_t rest = deadline - micros();
      if (rest < 0) { tooLate++; deadline = micros(); }
      else { vTaskDelay(pdMS_TO_TICKS(rest / 1000)); while ((int32_t)(deadline - micros()) > 0) { } }
      deadline += 5805;
    } else i2s.write((uint8_t*)out, sizeof out);    // sleeps until there's room
  }
}

void keyTask(void*) {
  TickType_t next = xTaskGetTickCount();
  for (;;) {
    uint32_t now = 0;
    for (int k = 0; k < 4; k++) if (digitalRead(KEYS[k]) == LOW) now |= 1 << k;
    held = now;                                     // one write of 32 bits can't be torn apart
    cutoff = 0.02 + analogRead(D4) / 4096.0 * 0.6;
    vTaskDelayUntil(&next, pdMS_TO_TICKS(10));
  }
}

void greedyTask(void*) {                            // a badly written screen, for example
  for (;;) {
    if (greedy) { uint32_t t0 = millis(); while (millis() - t0 < 9) { } }
    vTaskDelay(pdMS_TO_TICKS(31));
  }
}

void setup() {
  Serial.begin(115200);
  for (int k = 0; k < 4; k++) pinMode(KEYS[k], INPUT_PULLUP);
  for (int i = 0; i < 1024; i++) sine[i] = 32000 * sin(6.2831853 * i / 1024);
  if (!SIMULATE) { i2s.setPins(D8, D9, D10); i2s.begin(I2S_MODE_STD, RATE, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_STEREO); }
  xTaskCreatePinnedToCore(audioTask, "audio", 4096, nullptr, 10, nullptr, 1);
  xTaskCreatePinnedToCore(keyTask, "keys", 3072, nullptr, 8, nullptr, 1);
  xTaskCreatePinnedToCore(greedyTask, "greedy", 3072, nullptr, 4, &greedyTask_, 1);
}

void loop() {
  static bool above = false;
  if (Serial.available()) {
    char c = Serial.read();
    if (c == 'b') { greedy = !greedy; Serial.println(greedy ? "a greedy task runs" : "all calm"); }
    if (c == 'p') { above = !above; vTaskPrioritySet(greedyTask_, above ? 12 : 4); Serial.println(above ? "and it's above the audio!" : "it's below the audio"); }
  }
  static uint32_t last = 0;
  if (millis() - last > 1000) {
    last = millis();
    uint32_t l = longest, n = blocks, w = tooLate; longest = 0; blocks = 0; tooLate = 0;
    Serial.printf("%lu blocks a second, the longest took %lu us of 5805, too late: %lu\n", (unsigned long)n, (unsigned long)l, (unsigned long)w);
  }
  delay(20);
}
