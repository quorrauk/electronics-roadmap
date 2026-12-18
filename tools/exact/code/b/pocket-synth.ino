// Pocket synth: 8 touch pads play a scale. Touch the first and last pads together to change the sound.
// Board: XIAO ESP32-S3. Online (Wokwi): push buttons are the keys and a buzzer is the speaker.
// Real: copper pads on 8 touch pins and a MAX98357A amplifier with a small speaker (I2S, 3 wires).
#define ONLINE_PROTOTYPE 1

// The 8 keys. D0-D5, D8 and D9 are all touch-capable pins on the XIAO ESP32-S3.
const int KEYS[] = { D0, D1, D2, D3, D4, D5, D8, D9 };
const int NUM_KEYS = 8;

#if ONLINE_PROTOTYPE
  const int BUZZER = D10;
#else
  #include <ESP_I2S.h>
  I2SClass i2s;
  const int SAMPLE_RATE = 22050;
  const int I2S_BCLK = D10, I2S_LRC = D7, I2S_DIN = D6;   // to the amplifier's BCLK, LRC and DIN pins
#endif

// C major scale from middle C, in hertz. Each semitone is 2^(1/12) = 1.0595 times the one below.
const float NOTES[] = { 261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25 };
const char *MODE_NAMES[] = { "square", "sine", "arpeggio", "octave up" };
int mode = 0;
int touchBase[NUM_KEYS];   // each pad's reading when nobody is touching it

bool pressed(int k) {
#if ONLINE_PROTOTYPE
  return digitalRead(KEYS[k]) == LOW;
#else
  // On the S3, touching a pad makes touchRead() go UP (your body adds capacitance). 1.3 x resting = touched.
  return touchRead(KEYS[k]) > touchBase[k] * 1.3;
#endif
}

#if !ONLINE_PROTOTYPE
// Make 256 samples of a square or sine wave and hand them to the amplifier.
void playWave(float freq, bool sine) {
  static float phase = 0;                 // where we are in the wave, 0..1. static = remembered between calls
  int16_t buf[256];
  for (int i = 0; i < 256; i++) {
    float v = 0;
    if (freq > 0) v = sine ? sin(phase * 2 * PI) : (phase < 0.5 ? 1 : -1);
    buf[i] = v * 6000;                    // volume: the maximum is 32767, so this is gentle
    phase += freq / SAMPLE_RATE;
    if (phase >= 1) phase -= 1;
  }
  i2s.write((uint8_t *)buf, sizeof(buf)); // waits until the amplifier has room: that sets our timing
}
#endif

void play(float freq) {
#if ONLINE_PROTOTYPE
  if (freq > 0) tone(BUZZER, (int)freq); else noTone(BUZZER);
#else
  playWave(freq, mode == 1);
#endif
}

void setup() {
  Serial.begin(115200);
#if ONLINE_PROTOTYPE
  for (int k = 0; k < NUM_KEYS; k++) pinMode(KEYS[k], INPUT_PULLUP);
#else
  delay(500);
  for (int k = 0; k < NUM_KEYS; k++) touchBase[k] = touchRead(KEYS[k]);   // hands off the pads while it starts
  i2s.setPins(I2S_BCLK, I2S_LRC, I2S_DIN);
  i2s.begin(I2S_MODE_STD, SAMPLE_RATE, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO);
#endif
  Serial.println("Pocket synth ready. Mode: square. Touch keys 1 and 8 together to change mode.");
}

bool comboWas = false;
int lastKey = -1;

void loop() {
  bool combo = pressed(0) && pressed(NUM_KEYS - 1);
  if (combo && !comboWas) { mode = (mode + 1) % 4; Serial.printf("Mode: %s\n", MODE_NAMES[mode]); }
  comboWas = combo;

  int key = -1;
  if (!combo)
    for (int k = NUM_KEYS - 1; k >= 0; k--) if (pressed(k)) key = k;   // the lowest pressed key wins

  float f = 0;
  if (key >= 0) {
    f = NOTES[key];
    int beat = millis() / 80 % 3;                     // arpeggio: root, major third, fifth, every 80 ms
    if (mode == 2) f *= (beat == 0) ? 1.0 : (beat == 1) ? 1.26 : 1.5;
    if (mode == 3) f *= 2;                            // one octave up = double the frequency
  }
  if (key != lastKey) { Serial.println(key >= 0 ? "Note " + String(key + 1) : String("Silence")); lastKey = key; }
  play(f);
#if ONLINE_PROTOTYPE
  delay(10);
#endif
}
