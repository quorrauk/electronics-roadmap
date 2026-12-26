// Pulse wave from a light sensor: finds each beat, the rate, and how much the gaps between beats vary.
// Board: Arduino Uno, running from a laptop that is NOT plugged into the mains. Pulse sensor: + to 5V, - to GND, S to A0

const bool SIMULATE = true;               // true: it makes its own pulse. false: it reads A0

float slow = 512, smooth = 0;             // the resting level, and the wave without fast noise
float high = 20;                          // how tall recent beats were
bool above = false;
unsigned long lastBeat = 0;
int gaps[8]; byte count = 0;

float pretend(unsigned long ms) {         // a pulse wave: a steep rise, a slow fall, a small second bump
  static unsigned long start = 0; static int length_ = 850;
  if (ms - start >= (unsigned long)length_) { start += length_; length_ = 850 + 40 * sin(ms / 1600.0) + random(-15, 16); }
  float t = (ms - start) / 1000.0;
  float wave = 60 * exp(-sq((t - 0.15) / 0.06)) + 18 * exp(-sq((t - 0.42) / 0.07));
  return 512 + wave + 25 * sin(ms / 3000.0) + random(-3, 4);         // breathing, and noise
}

void setup() { Serial.begin(115200); }

void loop() {
  static unsigned long next = 0;
  if (millis() < next) return;
  next += 10;                                                      // 100 samples a second
  unsigned long now = millis();
  float raw = SIMULATE ? pretend(now) : analogRead(A0);

  slow += (raw - slow) * 0.02;                                     // high-pass at 0.3 Hz: takes away breathing
  smooth += ((raw - slow) - smooth) * 0.3;                         // low-pass at 6 Hz: takes away noise
  if (smooth > high) high = smooth; else high -= high * 0.003;     // remembers the height for a few seconds
  if (high < 5) high = 5;

  if (!above && smooth > 0.5 * high && now - lastBeat > 300) {     // a beat: up through half the height
    above = true;
    int gap = now - lastBeat; lastBeat = now;
    if (gap < 2000) {
      gaps[count % 8] = gap; count++;
      if (count >= 8) {
        long sum = 0; float jump = 0;
        for (int i = 0; i < 8; i++) sum += gaps[i];
        for (int i = 0; i < 7; i++) jump += sq((float)gaps[(count + i) % 8] - gaps[(count + i + 1) % 8]);
        Serial.print("gap "); Serial.print(gap); Serial.print(" ms   rate "); Serial.print(480000.0 / sum, 0);
        Serial.print(" a minute   beats vary by "); Serial.print(sqrt(jump / 7), 0); Serial.println(" ms");
      }
    }
  }
  if (above && smooth < 0.3 * high) above = false;
}
