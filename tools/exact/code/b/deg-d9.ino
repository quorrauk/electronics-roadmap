// Poll a button in assembly, and count clock cycles against digitalRead().
// Board: Arduino Uno
// Button from pin 2 to GND. LED on pin 13 (built in).

// Wait until pin 2 (bit 2 of port D) is low, then light pin 13 (bit 5 of port B).
void waitAndLight() {
  asm volatile(
    "1: sbic %[pind], 2   \n"      // skip the next line if the bit is clear (pressed)
    "   rjmp 1b           \n"      // not pressed: go round again
    "   sbi  %[portb], 5  \n"      // pressed: light on
    : : [pind] "I" (_SFR_IO_ADDR(PIND)), [portb] "I" (_SFR_IO_ADDR(PORTB)));
}

// Read the button into a byte: 1 if pressed, 0 if not.
byte asmRead() {
  byte pressed;
  asm volatile(
    "   clr  %[out]       \n"      // out = 0
    "   sbis %[pind], 2   \n"      // skip if the bit is set (not pressed)
    "   inc  %[out]       \n"      // out = 1
    : [out] "=&r" (pressed) : [pind] "I" (_SFR_IO_ADDR(PIND)));
  return pressed;
}

volatile byte sink;                 // somewhere to put answers, so nothing is skipped

unsigned int cycles(byte which) {   // Timer 1 counts every clock cycle
  noInterrupts();
  TCNT1 = 0;
  if (which == 1) sink = asmRead();
  if (which == 2) sink = digitalRead(2);
  unsigned int t = TCNT1;
  interrupts();
  return t;
}

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
  Serial.begin(115200);
  TCCR1A = 0;
  TCCR1B = _BV(CS10);               // no divider: one count = one cycle = 62.5 ns
  unsigned int empty = cycles(0);   // the cost of measuring
  Serial.print("Assembly read: ");  Serial.print(cycles(1) - empty);  Serial.println(" cycles");
  Serial.print("digitalRead(): ");  Serial.print(cycles(2) - empty);  Serial.println(" cycles");
  Serial.println("Now press the button.");
}

void loop() {
  digitalWrite(13, LOW);
  waitAndLight();
  Serial.println("Pressed. Light on.");
  while (asmRead()) { }             // wait for you to let go
  delay(20);
}
