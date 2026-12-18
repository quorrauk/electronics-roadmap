// Flex PCB bend tester: lights the LEDs on your flex board and watches a "daisy chain" trace
// that runs the full length of the flex and back. If a track cracks from bending, the chain breaks
// and the LEDs turn red: so you find out how many bends your design survives.
// Board: XIAO ESP32-S3 (or the MCU on your flex). Library: Adafruit NeoPixel.
#include <Adafruit_NeoPixel.h>

const int LED_PIN = D2, NUM_LEDS = 8;
const int CHAIN_OUT = D0;     // drives one end of the test trace
const int CHAIN_IN = D1;      // the other end comes back here (with the pull-down on)
const int COUNT_BTN = D3;     // press once per bend you make by hand (or a servo bending jig presses it)

Adafruit_NeoPixel leds(NUM_LEDS, LED_PIN, NEO_GRB + NEO_KHZ800);
long bends = 0;
bool broken = false;

bool chainOK() {
  // Test both ways: HIGH should arrive HIGH and LOW should arrive LOW. A cracked trace reads LOW both times.
  digitalWrite(CHAIN_OUT, HIGH); delayMicroseconds(50);
  bool hi = digitalRead(CHAIN_IN) == HIGH;
  digitalWrite(CHAIN_OUT, LOW); delayMicroseconds(50);
  bool lo = digitalRead(CHAIN_IN) == LOW;
  return hi && lo;
}

void setup() {
  Serial.begin(115200);
  pinMode(CHAIN_OUT, OUTPUT);
  pinMode(CHAIN_IN, INPUT_PULLDOWN);
  pinMode(COUNT_BTN, INPUT_PULLUP);
  leds.begin();
  leds.setBrightness(30);
  Serial.println(chainOK() ? "Chain OK. Bend, then press the button." : "Chain open before any bends: check the joints.");
}

bool was = false;
void loop() {
  bool down = digitalRead(COUNT_BTN) == LOW;
  if (down && !was) {
    bends++;
    Serial.printf("Bends: %ld  chain %s\n", bends, chainOK() ? "OK" : "BROKEN");
  }
  was = down;
  if (!broken && !chainOK()) {
    broken = true;
    Serial.printf("Trace failed after %ld bends\n", bends);
  }
  for (int i = 0; i < NUM_LEDS; i++)                          // a gentle scan, or solid red once broken
    leds.setPixelColor(i, broken ? leds.Color(255, 0, 0) : (millis() / 100 % NUM_LEDS == (unsigned)i ? leds.Color(0, 200, 120) : leds.Color(0, 10, 6)));
  leds.show();
  delay(10);
}
