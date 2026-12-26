// Tests a small audio transformer: how much gets through at each frequency?
// Board: Arduino Uno
// Middle point M: two 1 k from 5V to GND, with 100 uF from M to GND.
// Pin 9 through 470 ohm to the primary's start. Primary's end to M. Secondary's end to M.
// Primary's start to A0, secondary's start to A1. A load resistor goes across the secondary.

const int TONES[] = {50, 100, 200, 500, 1000, 2000};

float rms(int pin) {                       // volts, without the steady part
  float sum = 0, squares = 0;
  const int N = 600;
  analogRead(pin);
  for (int i = 0; i < N; i++) {
    float v = analogRead(pin) * 5.0 / 1024;
    sum += v; squares += v * v;
    delayMicroseconds(random(150));        // uneven on purpose, so it can't fall in step with the tone
  }
  float mean = sum / N;
  return sqrt(max(squares / N - mean * mean, 0.0));
}

void setup() { Serial.begin(115200); }

void loop() {
  Serial.println("  Hz    primary  secondary  ratio");
  for (int f : TONES) {
    tone(9, f);
    delay(300);
    float p = rms(A0), s = rms(A1);
    if (f < 1000) Serial.print(' ');
    if (f < 100) Serial.print(' ');
    Serial.print(f); Serial.print("    "); Serial.print(p, 2); Serial.print(" V   ");
    Serial.print(s, 2); Serial.print(" V     "); Serial.println(s / p, 2);
  }
  noTone(9);
  Serial.println();
  delay(3000);
}
