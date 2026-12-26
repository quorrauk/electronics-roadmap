// Drives an 8 x 8 LED matrix through a MAX7219, with no library: a shift register, a memory and a scanner.
// Board: Arduino Uno
// Matrix module: DIN 11, CS 10, CLK 13, VCC 5V, GND GND.

// Each picture is 8 rows of 8 bits, kept in flash memory. 1 is a lit LED.
const byte PICTURES[][8] PROGMEM = {
  {B00111100, B01000010, B10100101, B10000001, B10100101, B10011001, B01000010, B00111100},
  {B00111100, B01000010, B10000001, B11100111, B10000001, B10111101, B01000010, B00111100},
  {B00000000, B01100110, B11111111, B11111111, B01111110, B00111100, B00011000, B00000000}};

void shiftBit(bool bit) {                   // one bit in, on the rising edge of the clock
  digitalWrite(11, bit);
  digitalWrite(13, HIGH);
  digitalWrite(13, LOW);
}

void sendWord(byte address, byte data) {    // 16 bits, highest first. The rising edge of CS stores them
  unsigned int word16 = address << 8 | data;
  digitalWrite(10, LOW);
  for (int b = 15; b >= 0; b--) shiftBit(word16 >> b & 1);
  digitalWrite(10, HIGH);
}

void show(byte picture, int shift) {        // shift: moves it sideways
  for (byte row = 0; row < 8; row++) {
    byte bits = pgm_read_byte(&PICTURES[picture][row]);
    sendWord(row + 1, shift >= 0 ? bits >> shift : bits << -shift);
  }
}

void setup() {
  pinMode(10, OUTPUT); pinMode(11, OUTPUT); pinMode(13, OUTPUT);
  digitalWrite(10, HIGH);
  sendWord(0x0F, 0);                        // display test off
  sendWord(0x09, 0);                        // no digit decoding: raw bits
  sendWord(0x0B, 7);                        // scan all eight rows
  sendWord(0x0A, 2);                        // brightness 0 to 15
  sendWord(0x0C, 1);                        // wake up
}

void loop() {
  for (byte p = 0; p < 3; p++) {
    for (int s = -7; s <= 0; s++) { show(p, s); delay(60); }
    delay(900);
    for (int s = 1; s <= 8; s++) { show(p, s); delay(60); }
  }
}
