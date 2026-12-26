// How many bits does the converter really give? Counts the readings of a steady voltage, then averages.
// Board: Arduino Uno
// A 10 k potentiometer: ends to 5V and GND, middle to A0. 100 nF from A0 to GND.

const int N = 1024;

void report(const char *name, float spread) {
  // The noise of a perfect converter is 1/sqrt(12) of a step. Compare with that.
  float bits = 10 - log(max(spread, 0.289) * sqrt(12)) / log(2);
  Serial.print(name); Serial.print(": noise "); Serial.print(spread, 3);
  Serial.print(" steps, or "); Serial.print(spread * 4.89, 2); Serial.print(" mV.  Useful bits: ");
  Serial.println(bits, 1);
}

float spreadOf(int average, float &mean) {       // spread of 64 results, each an average
  float sum = 0, squares = 0;
  int first = analogRead(A0);
  for (int k = 0; k < 64; k++) {
    long t = 0;
    for (int i = 0; i < average; i++) t += analogRead(A0) - first;
    float v = (float)t / average;
    sum += v; squares += v * v;
  }
  mean = first + sum / 64;
  return sqrt(max(0.0, squares / 64 - sum / 64 * sum / 64));
}

void setup() { Serial.begin(115200); }

void loop() {
  int middle = analogRead(A0), bin[7] = {0};
  for (int k = 0; k < N; k++) {
    int d = analogRead(A0) - middle + 3;
    bin[constrain(d, 0, 6)]++;
  }
  for (byte i = 0; i < 7; i++) {
    Serial.print(middle + i - 3); Serial.print(" ");
    for (int s = 0; s < bin[i]; s += 20) Serial.print('#');
    Serial.println();
  }
  float mean;
  float one = spreadOf(1, mean);
  report("Single readings", one);
  float many = spreadOf(256, mean);
  Serial.print("Average of 256: "); Serial.print(mean, 2); Serial.print(" steps, and it moves by only ");
  Serial.print(many, 3); Serial.println("\n");
  delay(3000);
}
