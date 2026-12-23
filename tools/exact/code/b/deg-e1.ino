// Drives a 74HC595 shift register one bit at a time, with pointers and bit operations only.
// Board: Arduino Uno

const byte DATA = 2, CLOCK = 3, LATCH = 4;

// A pattern is just bytes in a row. A 1 lights that LED.
const byte chase[] = {0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x40, 0x20, 0x10, 0x08, 0x04, 0x02};
const byte fill[]  = {0x00, 0x18, 0x3C, 0x7E, 0xFF, 0x7E, 0x3C, 0x18};

void pulse(byte pin) {
  digitalWrite(pin, HIGH);
  digitalWrite(pin, LOW);
}

void sendByte(byte value) {
  for (byte mask = 0x80; mask != 0; mask >>= 1) {     // the top bit goes first
    digitalWrite(DATA, (value & mask) ? HIGH : LOW);
    pulse(CLOCK);                                     // the chip takes it and shifts along
  }
  pulse(LATCH);                                       // now show all eight at once
}

// p points at the byte to show now. end points just past the last one.
void play(const byte* p, const byte* end, int ms) {
  while (p != end) {
    sendByte(*p);
    p++;
    delay(ms);
  }
}

void reverse(byte* first, byte* last) {               // turns an array round where it is
  while (first < last) {
    byte keep = *first;
    *first++ = *last;
    *last-- = keep;
  }
}

void setup() {
  pinMode(DATA, OUTPUT);  pinMode(CLOCK, OUTPUT);  pinMode(LATCH, OUTPUT);
  Serial.begin(115200);
  byte demo[] = {1, 2, 3, 4, 5};
  reverse(demo, demo + 4);
  for (byte n : demo) { Serial.print(n); Serial.print(" "); }
  Serial.println("<- reversed");
  Serial.print("chase starts at address ");  Serial.print((unsigned int)chase);
  Serial.print(" and takes ");  Serial.print(sizeof(chase));  Serial.println(" bytes");
}

void loop() {
  play(chase, chase + sizeof(chase), 80);
  play(fill, fill + sizeof(fill), 120);
}
