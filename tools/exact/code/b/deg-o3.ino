// A frequency counter with two methods, and it tells you which one to believe.
// Board: Arduino Uno. Signal (0 to 5 V) to pin 5 AND pin 8. A test signal comes out of pin 11.
// Type a number to set the test signal: 0 to 255. Its frequency is 250,000 / (number + 1)

volatile unsigned int overflows = 0;
volatile unsigned long firstTick, lastTick;
volatile unsigned int edges = 0, high = 0;
volatile bool timing = false;

ISR(TIMER1_OVF_vect) { if (timing) high++; else overflows++; }

ISR(TIMER1_CAPT_vect) {                           // the chip has already noted the time of this edge
  unsigned int t = ICR1, h = high;
  if ((TIFR1 & bit(TOV1)) && t < 32768) h++;      // it overflowed at the same moment
  unsigned long now = (unsigned long)h << 16 | t;
  if (edges == 0) firstTick = now;
  lastTick = now;
  edges++;
}

float countEdges(unsigned long gate) {            // way 1: how many edges in a given time?
  timing = false; TIMSK1 = bit(TOIE1); TCCR1A = 0;
  overflows = 0; TCNT1 = 0; TIFR1 = 0xFF;
  unsigned long t0 = micros();
  TCCR1B = bit(CS12) | bit(CS11) | bit(CS10);     // the timer now counts the edges at pin 5
  while (micros() - t0 < gate) { }
  TCCR1B = 0;
  unsigned long t1 = micros();
  if (TIFR1 & bit(TOV1)) { overflows++; TIFR1 = bit(TOV1); }
  return ((unsigned long)overflows << 16 | TCNT1) * 1e6 / (t1 - t0);
}

float timeEdges(unsigned long gate) {             // way 2: how long do whole periods take?
  high = 0; edges = 0; TCCR1A = 0; TCNT1 = 0; TIFR1 = 0xFF; timing = true;
  TCCR1B = bit(ICES1) | bit(CS10);                // 16 million ticks a second, note the rising edges at pin 8
  TIMSK1 = bit(ICIE1) | bit(TOIE1);
  unsigned long t0 = micros();
  while (micros() - t0 < gate) { }
  TIMSK1 = 0; TCCR1B = 0; timing = false;
  if (edges < 2) return 0;
  return (edges - 1) * 16e6 / (lastTick - firstTick);
}

void setTest(byte n) { OCR2A = n; }

void setup() {
  Serial.begin(115200);
  pinMode(5, INPUT); pinMode(8, INPUT); pinMode(11, OUTPUT);
  TCCR2A = bit(COM2A0) | bit(WGM21); TCCR2B = bit(CS21) | bit(CS20);       // 16 MHz / 32, flips pin 11
  setTest(249);                                   // 1,000 Hz
}

void loop() {
  if (Serial.available()) { int v = Serial.parseInt(); if (v >= 0 && v <= 255) { setTest(v); Serial.print("test signal: "); Serial.println(250000.0 / (v + 1), 2); } while (Serial.available()) Serial.read(); }
  float a = countEdges(1000000);
  Serial.print("counted: "); Serial.print(a, 1); Serial.print(" Hz (+-1)");
  if (a < 20000) {                                // above that, the interrupts would come too fast
    float b = timeEdges(1000000);
    Serial.print("    timed: "); Serial.print(b, 3); Serial.print(" Hz (+-"); Serial.print(max(b / 16e6, 0.0005), 4); Serial.println(")  <- believe this one");
  } else Serial.println("    <- believe this one");
}
