// Sonic multi-tool: a handheld wand that learns infrared remote buttons and plays them back, so one prop
// can switch the TV, lights or projector, with a glowing tip and a warbling buzz while it "works".
// Modes (MODE button): LEARN (point a remote at it and press a button) and PLAY (press ACTIVATE to send).
// Board: XIAO ESP32-S3 or C6. Library: Adafruit NeoPixel. IR receiver (VS1838B or TSOP38238) and an IR LED.
// Online: Wokwi's IR remote and receiver work, so you can learn a button there; the IR LED is a normal LED.
#include <Adafruit_NeoPixel.h>

const int IR_IN = D0, IR_OUT = D1, TIP = D2, BUZZ = D3, ACTIVATE = D6, MODE_BTN = D7;
Adafruit_NeoPixel tip(1, TIP, NEO_GRB + NEO_KHZ800);

// A remote sends a burst of 38 kHz flashes and gaps. We store how long each mark (flash) and space (gap)
// lasted, in microseconds. Playing them back with the same timing repeats the button press exactly,
// without needing to know which brand of remote it was.
const int MAX_EDGES = 200;
uint16_t timings[MAX_EDGES];
int count = 0;
bool learning = true;

bool learn() {
  // The receiver's output is HIGH when idle and goes LOW while it sees 38 kHz light
  unsigned long waitStart = millis();
  while (digitalRead(IR_IN) == HIGH) { if (millis() - waitStart > 50) return false; }
  count = 0;
  int level = LOW;
  unsigned long edge = micros();
  while (count < MAX_EDGES) {
    while (digitalRead(IR_IN) == level) {
      if (micros() - edge > 20000) return count > 8;      // a 20 ms gap means the message has ended
    }
    unsigned long now = micros();
    timings[count++] = now - edge;
    edge = now; level = !level;
  }
  return true;
}

void play() {
  // Marks: flash the IR LED at 38 kHz (the receiver ignores anything else). Spaces: LED off.
  for (int i = 0; i < count; i++) {
    if (i % 2 == 0) { ledcWriteTone(IR_OUT, 38000); ledcWrite(IR_OUT, 128); }
    else ledcWrite(IR_OUT, 0);
    delayMicroseconds(timings[i]);
  }
  ledcWrite(IR_OUT, 0);
}

void warble(int ms) {
  unsigned long start = millis();
  while (millis() - start < (unsigned long)ms) {
    int f = 2200 + 500 * sin(millis() / 20.0);
    tone(BUZZ, f);
    tip.setPixelColor(0, tip.Color(0, 80 + random(120), 255)); tip.show();
    delay(15);
  }
  noTone(BUZZ);
}

void setup() {
  Serial.begin(115200);
  pinMode(IR_IN, INPUT); pinMode(ACTIVATE, INPUT_PULLUP); pinMode(MODE_BTN, INPUT_PULLUP);
  ledcAttach(IR_OUT, 38000, 8);
  tip.begin();
  Serial.println("LEARN mode: point a remote at the receiver and press a button");
}

bool modeWas = false;
void loop() {
  bool m = digitalRead(MODE_BTN) == LOW;
  if (m && !modeWas) { learning = !learning; Serial.println(learning ? "LEARN mode" : "PLAY mode"); }
  modeWas = m;

  if (learning) {
    tip.setPixelColor(0, tip.Color(40, 0, 40)); tip.show();      // purple: listening
    if (learn()) {
      Serial.printf("Learned a button: %d edges, first mark %u us\n", count, timings[0]);
      tip.setPixelColor(0, tip.Color(0, 255, 0)); tip.show(); tone(BUZZ, 1800, 120); delay(300);
      learning = false; Serial.println("PLAY mode: press ACTIVATE");
    }
  } else {
    tip.setPixelColor(0, tip.Color(0, 0, 30)); tip.show();       // dim blue: ready
    if (digitalRead(ACTIVATE) == LOW) {
      if (count == 0) { Serial.println("Nothing learned yet"); delay(300); return; }
      warble(400);
      play();
      Serial.println("Sent!");
      warble(200);
    }
  }
  delay(5);
}
