// Many lamps, one beat: a phase-locked loop in an Uno follows a blinking light, and keeps the beat when it's gone.
// Board: Arduino Uno. Light sensor: 5V -> LDR -> A0 -> 10k -> GND. Your lamp: D9 with 220 ohm.
const bool PRETEND = true;                        // true: a pretend leader with 800 ms, hidden from second 12 to 17.6. false: the sensor
float period = 1000, phase = 0;                   // ms, and 0 to 1

bool flashStarts() {                              // true once, at the start of each flash
  static bool was = false; bool bright;
  if (PRETEND) {
    unsigned long t = millis(); long shake = (t / 800 * 7919) % 41 - 20;     // up to 20 ms early or late
    bright = (t + shake) % 800 < 200 && !(t > 12000 && t < 17600);
  } else {
    static float mean = 512; int v = analogRead(A0); mean += 0.002 * (v - mean); bright = v > mean + 40;
  }
  bool start = bright && !was; was = bright; return start;
}

void setup() { Serial.begin(115200); pinMode(9, OUTPUT); Serial.println("time  error  period"); }

void loop() {
  static unsigned long last = millis(), lastFlash = 0; static byte good = 0;
  unsigned long now = millis(); phase += (now - last) / period; last = now;
  if (phase >= 1) phase -= 1;
  if (flashStarts() && now - lastFlash > 300) {
    float e = phase > 0.5 ? phase - 1 : phase;    // -0.5 to 0.5: above 0, I'm ahead
    // TODO: I'm ahead, so my beat is too quick: phase -= 0.5 * e and period += 0.1 * e * period
    if (phase < 0) phase += 1;
    period = constrain(period, 300, 3000); lastFlash = now;
    good = fabs(e) < 0.1 ? min(good + 1, 5) : 0;
    Serial.print(now / 1000.0, 1); Serial.print("  "); Serial.print(e, 3); Serial.print("  "); Serial.print(period, 0); Serial.println(good >= 5 ? "  locked" : "");
  }
  digitalWrite(9, phase < 0.25);
  static unsigned long told = 0;
  if (now - lastFlash > 1500 && now - told > 1000) { told = now; Serial.print(now / 1000.0, 1); Serial.println("  I can't see it, and keep the beat"); }
}
