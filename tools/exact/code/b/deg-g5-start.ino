// Reusable Button and Led classes. Short press: on or off. Long press: blink. Finish the Led class.
// Board: Arduino Uno

class Button {
public:
  enum Event { NONE, SHORT_PRESS, LONG_PRESS };

  Button(byte pin) : pin(pin) { }                  // remember the pin, touch nothing yet
  void begin() { pinMode(pin, INPUT_PULLUP); }

  Event update() {                                 // call this often. It never waits.
    bool now = digitalRead(pin) == LOW;
    if (now != raw) { raw = now; changed = millis(); }
    if (raw != down && millis() - changed >= DEBOUNCE_MS) {   // steady for long enough
      down = raw;
      if (down) { pressedAt = millis(); reported = false; }
      else if (!reported) return SHORT_PRESS;      // let go before it became a long press
    }
    if (down && !reported && millis() - pressedAt >= LONG_MS) {
      reported = true;
      return LONG_PRESS;
    }
    return NONE;
  }

private:
  static const int DEBOUNCE_MS = 20, LONG_MS = 600;
  byte pin;
  bool raw = false, down = false, reported = false;
  unsigned long changed = 0, pressedAt = 0;
};

class Led {
public:
  Led(byte pin) : pin(pin) { }
  void begin() { pinMode(pin, OUTPUT); }
  void toggle() { }                                // TODO 1: on becomes off, off becomes on. Stops blinking.
  void blink(int ms) { }                           // TODO 2: start blinking, and remember the period
  void update() { }                                // TODO 3: if it's blinking and it's time, change over

private:
  void set(bool on) { lit = on; digitalWrite(pin, on); }
  byte pin;
  bool lit = false, blinking = false;
  unsigned long period = 0, last = 0;
};

Button buttons[] = {Button(2), Button(3)};         // two of each, and no copied code
Led leds[] = {Led(8), Led(9)};

void setup() {
  Serial.begin(115200);
  for (Button& b : buttons) b.begin();
  for (Led& l : leds) l.begin();
}

void loop() {
  for (int i = 0; i < 2; i++) {
    Button::Event e = buttons[i].update();
    if (e == Button::SHORT_PRESS) { leds[i].toggle();   Serial.print(i); Serial.println(": short"); }
    if (e == Button::LONG_PRESS)  { leds[i].blink(200); Serial.print(i); Serial.println(": long"); }
    leds[i].update();
  }
}
