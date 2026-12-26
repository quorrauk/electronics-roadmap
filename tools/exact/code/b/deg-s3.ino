// Pulse meter: filters a finger sensor at 100 readings a second and counts beats.
// Board: Arduino Uno
// Pulse sensor module: signal to A0. LED on pin 13 blinks with each beat.

const float SLOW = 0.0248, FAST = 0.2222;           // from deg-s3-design.py
float slow = 500, slow2 = 0, one = 0, two = 0, top = 0;
bool up = false;
unsigned long next = 0, lastBeat = 0;
float bpm = 0;

void setup() {
  Serial.begin(115200);
  pinMode(LED_BUILTIN, OUTPUT);
  slow = analogRead(A0);
}

void loop() {
  if ((long)(millis() - next) < 0) return;
  next += 10;
  float x = analogRead(A0);
  slow += SLOW * (x - slow);
  x -= slow;                                        // take the drift away...
  slow2 += SLOW * (x - slow2);
  x -= slow2;                                       // ...twice
  one += FAST * (x - one);                          // then smooth twice
  two += FAST * (one - two);
  top = max(two, top * 0.995);
  if (two > top / 3 && top > 1.5 && !up) {
    up = true;
    unsigned long now = millis(), gap = now - lastBeat;
    lastBeat = now;
    if (gap > 330 && gap < 1500) {                  // 40 to 180 beats a minute
      float rate = 60000.0 / gap;
      bpm = bpm ? bpm + 0.25 * (rate - bpm) : rate;
      Serial.print("beat, "); Serial.println(bpm, 0);
    }
  }
  if (two < 0) up = false;
  digitalWrite(LED_BUILTIN, up);
}
