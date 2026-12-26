// A plucked string and an echo, on a chip with 2 KB of memory. The echo is stored at a quarter of the rate.
// Board: Arduino Uno. Pin 3 -> 1k -> OUT, 10 nF from OUT to GND, small amplifier or piezo at OUT.
// Type in the Serial Monitor: p = pluck, 0 = dry, 1 = echo, 2 = echo without the filters

const int RATE = 15625, M = 4;
const int ECHO = 1000;                       // at 3906 samples a second: 256 ms
int8_t echo[ECHO];
int8_t string_[128];
volatile int length_ = 71;                   // 15625 / 71 = 220 Hz
volatile byte effect = 1;
volatile bool pluck = false;
volatile byte busiest = 0;

// a low-pass at 1.4 kHz with 24 taps, in 256ths
const int8_t H[24] = {0, 0, -1, -1, -1, 1, 5, 11, 20, 28, 35, 39, 39, 35, 28, 20, 11, 5, 1, -1, -1, -1, 0, 0};
int8_t in[32];                               // the last samples at the full rate
int8_t low[8];                               // the last samples at the low rate
byte inAt = 0, lowAt = 0, phase = 0;
int echoAt = 0, stringAt = 0;

ISR(TIMER2_OVF_vect) {                       // 62,500 times a second. Every 4th makes a sample
  static byte skip = 0;
  if (++skip & 3) return;
  byte start = TCNT1;

  if (pluck) {                               // fill the string with noise: that's the pluck
    static unsigned int r = 1;
    r = (r >> 1) ^ (-(r & 1) & 0xB400);
    string_[stringAt] = (r & 127) - 64;
    if (stringAt == length_ - 1) pluck = false;
  }
  int next = stringAt + 1; if (next >= length_) next = 0;
  int dry = string_[stringAt];
  int mean = dry + string_[next];
  string_[stringAt] = (mean - (mean >> 7) + (phase & 1)) >> 1;      // the mean of two neighbours, a little smaller
  stringAt = next;

  in[inAt] = dry;
  if (phase == 0) {                          // once in four samples: DOWN, store, fetch
    int sum = 0;
    if (effect == 2) sum = dry * 256;
    else for (byte k = 0; k < 24; k++) sum += H[k] * in[(inAt - k) & 31];
    lowAt = (lowAt + 1) & 7;
    int old = echo[echoAt];
    low[lowAt] = old;
    echo[echoAt] = constrain((sum >> 8) + (old >> 1), -127, 127);
    if (++echoAt >= ECHO) echoAt = 0;
  }
  inAt = (inAt + 1) & 31;

  int wet = 0;                               // each sample: UP again, from 6 stored ones
  if (effect == 2) wet = low[lowAt];
  else if (effect == 1) {
    for (byte k = phase, i = 0; k < 24; k += M, i++) wet += H[k] * low[(lowAt - i) & 7];
    wet >>= 6;                               // divide by 256, then times M
  }
  phase = (phase + 1) & 3;
  OCR2B = 128 + constrain(dry + wet, -127, 127);
  byte took = (byte)TCNT1 - start;
  if (took > busiest) busiest = took;
}

void setup() {
  Serial.begin(115200);
  pinMode(3, OUTPUT);
  TCCR2A = bit(COM2B1) | bit(WGM21) | bit(WGM20);       // fast PWM on pin 3
  TCCR2B = bit(CS20);                                   // 16 MHz / 256 = 62.5 kHz
  TCCR1A = 0; TCCR1B = bit(CS11);                       // a stopwatch: half a microsecond a tick
  TIMSK2 = bit(TOIE2);
  Serial.println("p = pluck, 0 = dry, 1 = echo, 2 = echo without filters");
}

void loop() {
  static const byte TUNE[] = {71, 60, 53, 47, 53, 60};  // A3 C4 D4 E4 D4 C4
  static byte note = 0;
  static unsigned long last = 0;
  if (Serial.available()) {
    char c = Serial.read();
    if (c >= '0' && c <= '2') { effect = c - '0'; Serial.print("effect "); Serial.println(effect); }
    if (c == 'p') pluck = true;
  }
  if (millis() - last > 900) {
    last = millis();
    length_ = TUNE[note]; note = (note + 1) % 6;
    pluck = true;
    Serial.print("one sample took at most "); Serial.print(busiest / 2.0, 1); Serial.println(" us of 64");
    busiest = 0;
  }
}
