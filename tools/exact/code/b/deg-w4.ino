// A modem that sends text over a beam of light: Manchester code, a start pattern and a check byte.
// Board: Arduino Uno
// LED with 220 ohm on pin 9. Phototransistor: collector to 5V, emitter to A0, 10 k from A0 to GND.
// One Uno does both jobs. The timer sends in the background, and the main program listens.

const unsigned int HALF_US = 1000;           // half a bit. A whole bit is 2 ms: 500 bits a second
const byte SYNC = 0xAB;                      // ends in 11, and says "the message starts now"

// ---- Sender: called twice for every bit
byte packet[40];
volatile int halves = 0, halvesTotal = 0;
ISR(TIMER2_COMPA_vect) {
  static byte every = 0;
  if (++every < 4) return;                   // 4 x 250 us
  every = 0;
  if (halves >= halvesTotal) { digitalWrite(9, LOW); return; }
  bool bit = packet[halves / 16] >> (7 - halves / 2 % 8) & 1;
  digitalWrite(9, halves % 2 ? !bit : bit);  // a 1 is on-off, a 0 is off-on
  halves++;
}

void send(const char *text) {
  byte n = 0, sum = 0, length = strlen(text);
  for (byte i = 0; i < 4; i++) packet[n++] = 0xAA;    // 1010...: one change a bit, so the receiver falls into step
  packet[n++] = SYNC;
  packet[n++] = length;
  for (byte i = 0; i < length; i++) { packet[n++] = text[i]; sum += text[i]; }
  packet[n++] = sum;
  noInterrupts(); halves = 0; halvesTotal = n * 16; interrupts();
}

// ---- Receiver: it only looks at the light
int middle = 0;
bool light() { return analogRead(A0) > middle; }

int nextBit() {                              // waits for the change in the middle of a bit
  static unsigned long edge = 0;
  while (micros() - edge < HALF_US * 3 / 2) { }       // skip the change between two bits
  bool before = light();
  unsigned long begin = micros();
  while (light() == before) if (micros() - begin > 4UL * HALF_US) return -1;
  edge = micros();
  return before;                             // on, then off: that was a 1
}

int nextByte() {
  byte v = 0;
  for (byte i = 0; i < 8; i++) { int b = nextBit(); if (b < 0) return -1; v = v << 1 | b; }
  return v;
}

void receive() {
  int low = 1023, high = 0;                  // the first bits show how bright on and off are
  unsigned long begin = millis();
  while (millis() - begin < 20) { int v = analogRead(A0); low = min(low, v); high = max(high, v); }
  middle = (low + high) / 2;
  if (high - low < 20) { Serial.println("No light seen"); return; }
  byte window = 0;
  for (byte tries = 0; window != SYNC; tries++) {
    int b = nextBit();
    if (b < 0 || tries > 60) { Serial.println("No start found"); return; }
    window = window << 1 | b;
  }
  int length = nextByte();
  byte sum = 0;
  Serial.print("Got \"");
  for (int i = 0; i < length && i < 32; i++) { int c = nextByte(); if (c < 0) break; sum += c; Serial.print((char)c); }
  Serial.println(nextByte() == sum ? "\"  check OK" : "\"  DAMAGED");
}

void setup() {
  Serial.begin(115200);
  pinMode(9, OUTPUT);
  TCCR2A = 1 << WGM21; TCCR2B = 1 << CS22; OCR2A = 62;  // every 252 us
  TIMSK2 = 1 << OCIE2A;
}

void loop() {
  send("Hello from the light!");
  receive();
  delay(1000);
}
