// Reaction timer. The counting and stopping are done by hardware blocks inside the chip.
// Board: Arduino Uno
// Button from pin 8 to GND. LED on pin 13 (built in).

const int BUTTON = 8;                 // pin 8 is Timer 1's "input capture" pin
const int LAMP = 13;
const float TICK_US = 16.0;           // 16 MHz / 256 = 62,500 ticks a second
int best = 9999;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LAMP, OUTPUT);
  Serial.begin(115200);
  TCCR1A = 0;                         // a plain counter, no PWM
  TCCR1B = _BV(ICNC1) | _BV(CS12);    // noise filter on, falling edge, clock / 256
  randomSeed(analogRead(A0));
  Serial.println("Press the button as soon as the light comes on.");
}

void loop() {
  unsigned long start = millis(), wait = random(2000, 5000);
  while (millis() - start < wait) {
    if (digitalRead(BUTTON) == LOW) {
      Serial.println("Too early! Let go and start again.");
      while (digitalRead(BUTTON) == LOW) { }
      delay(50);
      start = millis();
    }
  }
  noInterrupts();
  digitalWrite(LAMP, HIGH);
  TCNT1 = 0;                          // reset the counter...
  TIFR1 = _BV(ICF1) | _BV(TOV1);      // ...and clear both flags (writing a 1 clears them)
  interrupts();
  while (!(TIFR1 & (_BV(ICF1) | _BV(TOV1)))) { }   // wait for a press or for the counter to run out
  bool pressed = TIFR1 & _BV(ICF1);
  unsigned int ticks = ICR1;          // the count, frozen by hardware at the press
  digitalWrite(LAMP, LOW);
  if (pressed) {
    float ms = ticks * TICK_US / 1000;
    if (ms < best) best = ms;
    Serial.print(ms, 2);  Serial.print(" ms   best ");  Serial.println(best);
  } else {
    Serial.println("Too slow: more than a second.");
  }
  while (digitalRead(BUTTON) == LOW) { }
  delay(500);
}
