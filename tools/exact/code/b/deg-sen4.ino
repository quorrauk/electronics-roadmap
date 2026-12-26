// A light barrier that works in full sun: a lock-in amplifier in an Uno.
// Board: Arduino Uno. LED with 220 ohm on D9. Photodiode: cathode to 5V, anode to A0, and 47k from A0 to GND. Red lamp on D13.
const bool PRETEND = true;                        // true: a pretend room with sun and a lamp, and a hand each few seconds. false: the parts
const byte LED = 9;

int sampleWhile(bool on) {                        // switches the LED, waits a little, and looks
  digitalWrite(LED, on);
  delayMicroseconds(PRETEND ? 50 : 300);          // the photodiode needs time
  if (!PRETEND) return analogRead(A0);
  float t = micros() / 1e6;
  bool hand = (millis() / 3000) % 2;              // three seconds free, three seconds with a hand in the way
  return constrain(420 + 150 * sin(2 * PI * 100 * t) + random(-12, 13) + (on && !hand ? 4 : 0), 0, 1023);
}

float lockIn(int pairs) {                         // how much brighter is it with my own light, in steps of the converter?
  long sum = 0;
  for (int i = 0; i < pairs; i++) {
    if (i & 1) { sum += sampleWhile(true); sum -= sampleWhile(false); }
    else       { sum -= sampleWhile(false); sum += sampleWhile(true); }       // in turns, so that a slow change cancels out
  }
  return (float)sum / pairs;
}

void setup() { Serial.begin(115200); pinMode(LED, OUTPUT); pinMode(13, OUTPUT); Serial.println("raw   mine"); }

void loop() {
  int raw = sampleWhile(true);
  float mine = lockIn(500);
  digitalWrite(13, mine < 2);
  Serial.print(raw); Serial.print("   "); Serial.print(mine, 2); Serial.println(mine < 2 ? "   somebody's there" : "");
}
