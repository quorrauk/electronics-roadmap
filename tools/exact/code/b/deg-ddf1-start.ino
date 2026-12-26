// A filter that teaches itself. Board: Arduino Uno. For real: a loose 20 cm wire on A0. It picks up the hum of your room, all by itself.
// Tools > Serial Plotter shows two curves: raw and clean. Send + or - to change how fast it learns.
const bool PRETEND = true;                        // true: a pretend signal, for Wokwi. false: read A0
const float HUM = 50.0;                           // Hz. 60 in America
const unsigned long STEP_US = 2000;               // 500 readings a second
float mu = 0.02;                                  // how fast it learns
float w0 = 0, w1 = 0, mean = 0;                   // how much sine and cosine there is in the hum
unsigned long next, n = 0; float left2 = 0, raw2 = 0;

float reading(float t) {
  if (!PRETEND) return analogRead(A0) - 512.0;
  float beat = fmod(t, 0.85) - 0.3;               // a pulse wave, and a hum that's three times as large
  return 40 * exp(-beat * beat * 2000) + 120 * sin(2 * PI * 50.1 * t + 0.7) + random(-3, 4);
}

void setup() { Serial.begin(115200); next = micros(); }

void loop() {
  if ((long)(micros() - next) < 0) return;
  next += STEP_US; float t = n * (STEP_US / 1e6);
  float x = reading(t); mean += 0.002 * (x - mean); x -= mean;
  float turn = 2 * PI * fmod(HUM * t, 1.0), s = sin(turn), c = cos(turn);
  // TODO 1: the filter's idea of the hum: w0 of the sine and w1 of the cosine
  float guess = 0;
  float left = x - guess;
  // TODO 2: learn from what's left: change w0 by mu * left * s, and w1 by mu * left * c
  raw2 += 0.005 * (x * x - raw2); left2 += 0.005 * (left * left - left2);
  if (n % 5 == 0) { Serial.print("raw:"); Serial.print(x, 0); Serial.print(" clean:"); Serial.println(left - 200, 0); }
  if (++n % 2500 == 0) {                          // every 5 seconds
    // TODO 3: how many dB of hum are gone? 10 * log10(raw2 / left2)
    float dB = 0;
    Serial.print("# size of the hum: "); Serial.print(sqrt(w0 * w0 + w1 * w1), 0); Serial.print(", quieter by dB: "); Serial.println(dB, 1);
  }
  if (Serial.available()) { char k = Serial.read(); if (k == '+') mu *= 2; if (k == '-') mu /= 2; mu = constrain(mu, 0.001, 0.5); }
}
