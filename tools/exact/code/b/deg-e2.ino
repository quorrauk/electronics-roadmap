// Three ways to count presses while the chip is busy: looking now and then, an interrupt, and an interrupt with a dead time.
// Board: XIAO ESP32-S3. Button from D1 to GND. LED with 330 ohm on D2.

#include <soc/gpio_struct.h>                       // the names of the pin registers

const int BUTTON = D1, LAMP = D2;

volatile uint32_t rawEdges = 0, presses = 0, lastMicros = 0;      // shared with the interrupt: always read fresh
uint32_t looked = 0;

void IRAM_ATTR onPress() {                       // runs within microseconds of the edge, whatever loop() does
  rawEdges++;
  uint32_t now = micros();
  if (now - lastMicros > 30000) presses++;       // 30 ms after the last edge: it's a new press, not a bounce
  lastMicros = now;
}

hw_timer_t* timer = nullptr;
void IRAM_ATTR everyTenth() {                    // a timer that needs no attention: the LED blinks steadily
  static bool on = false;
  on = !on;
  if (on) GPIO.out_w1ts = 1UL << LAMP; else GPIO.out_w1tc = 1UL << LAMP;      // straight to the register
}

void race() {                                    // how long does one write to a pin take?
  const int N = 10000;
  noInterrupts();
  uint32_t t0 = ESP.getCycleCount();
  for (int i = 0; i < N; i++) digitalWrite(LAMP, i & 1);
  uint32_t t1 = ESP.getCycleCount();
  for (int i = 0; i < N / 2; i++) { GPIO.out_w1ts = 1UL << LAMP; GPIO.out_w1tc = 1UL << LAMP; }
  uint32_t t2 = ESP.getCycleCount();
  interrupts();
  Serial.printf("digitalWrite: %.1f cycles.  Register: %.1f cycles\n", (t1 - t0) / (float)N, (t2 - t1) / (float)N);
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LAMP, OUTPUT);
  delay(500);
  race();
  attachInterrupt(digitalPinToInterrupt(BUTTON), onPress, FALLING);
  timer = timerBegin(1000000);                   // counts microseconds
  timerAttachInterrupt(timer, &everyTenth);
  timerAlarm(timer, 100000, true, 0);            // every 100,000 of them, again and again
  Serial.println("Press the button quickly, as often as you like.");
}

void loop() {
  static bool before = false;
  bool now = digitalRead(BUTTON) == LOW;         // way 1: look once in a while
  if (now && !before) looked++;
  before = now;
  delay(400);                                    // pretend work

  noInterrupts();                                // copy all of them together, so that they fit
  uint32_t r = rawEdges, p = presses;
  interrupts();
  static uint32_t shown = 0;
  if (r != shown) {
    shown = r;
    Serial.printf("looked: %lu   every edge: %lu   with a dead time: %lu\n", (unsigned long)looked, (unsigned long)r, (unsigned long)p);
  }
}
