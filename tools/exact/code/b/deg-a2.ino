// Clap meter: shows how loud the microphone preamp's output is.
// Board: Arduino Uno
// The preamp's output reaches A0 through 10 k, sitting on 2.5 V from two 100 k resistors.

const int IN = A0;

void setup() {
  Serial.begin(115200);
}

void loop() {
  int low = 1023, high = 0;
  unsigned long start = millis();
  while (millis() - start < 50) {              // listen for 50 ms
    int v = analogRead(IN);
    if (v < low) low = v;
    if (v > high) high = v;
  }
  long mv = (long)(high - low) * 5000 / 1023;  // peak to peak, in millivolts
  Serial.print(mv);
  Serial.print(" mV ");
  for (int i = 0; i < mv / 50; i++) Serial.print('#');
  Serial.println();
}
