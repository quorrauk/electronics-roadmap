// Plays a sine into your filter and measures what comes out, at one frequency after another.
// Board: Arduino Uno
// Pin 9 -> filter -> A0. The filter itself smooths the 62.5 kHz pulses into a sine.

volatile unsigned int place = 0, step = 0;
byte wave[256];

ISR(TIMER1_OVF_vect) {                      // 62,500 times a second: the next point of the sine
  place += step;
  OCR1A = wave[place >> 8];
}

void tone1(unsigned int hertz) { step = hertz * 65536.0 / 62500; }

float level() {                             // RMS of what comes out, in volts
  float sum = 0, squares = 0;
  const int N = 1500;
  for (int k = 0; k < N; k++) {
    float v = analogRead(A0);
    sum += v; squares += v * v;
    delayMicroseconds(random(200));         // look at uneven times, so no tone can hide
  }
  float mean = sum / N;
  return sqrt(squares / N - mean * mean) * 5 / 1023;
}

void setup() {
  Serial.begin(115200);
  pinMode(9, OUTPUT);
  for (int i = 0; i < 256; i++) wave[i] = 90 + 60 * sin(i * 2 * PI / 256);   // 0.6 to 2.9 V
  TCCR1A = 1 << COM1A1 | 1 << WGM10;        // fast PWM, 8 bits, no divider
  TCCR1B = 1 << WGM12 | 1 << CS10;
  TIMSK1 = 1 << TOIE1;
}

void loop() {
  int list[] = {50, 100, 200, 400, 700, 1000, 1400, 2000, 3000, 4000};
  float first = 0;
  for (int hertz : list) {
    tone1(hertz);
    delay(100);
    float v = level();
    if (first == 0) first = v;
    float db = 20 * log10(v / first);
    Serial.print(hertz); Serial.print(" Hz\t"); Serial.print(v * 1000, 0); Serial.print(" mV\t");
    Serial.print(db, 1); Serial.print(" dB\t");
    for (float d = -45; d < db; d += 1.5) Serial.print('#');
    Serial.println();
  }
  Serial.println();
  delay(3000);
}
