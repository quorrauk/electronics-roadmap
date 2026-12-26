// A steel ruler as a scale: strain gauges and an HX711 measure how far it bends.
// Board: Arduino Uno. HX711: VCC to 5V, GND to GND, DT to pin 3, SCK to pin 2.
// z = set zero. A number, such as 100 = the weight in grams that hangs on it now.

const bool SIMULATE = true;
const float GAUGE = 2.0;                     // gauge factor, from the data sheet of your gauges
const int ACTIVE = 2;                        // how many gauges take part: 1, 2 or 4

float zero = 0, perGram = 0;

long readOnce() {
  if (SIMULATE) {                            // 0 g, then 100 g, then 0 again. It creeps a little and has noise
    float t = millis() / 1000.0, grams = t > 8 && t < 20 ? 100 : 0;
    delay(100);
    return 31000 + grams * 430 + 15 * t + random(-60, 61);
  }
  while (digitalRead(3)) { }
  long v = 0;
  noInterrupts();
  for (byte i = 0; i < 24; i++) { digitalWrite(2, HIGH); delayMicroseconds(1); v = v << 1 | digitalRead(3); digitalWrite(2, LOW); delayMicroseconds(1); }
  digitalWrite(2, HIGH); delayMicroseconds(1); digitalWrite(2, LOW);
  interrupts();
  return v & 0x800000 ? v - 0x1000000 : v;
}

float mean(byte n) { float s = 0; for (byte i = 0; i < n; i++) s += readOnce(); return s / n; }

void setup() {
  Serial.begin(115200);
  pinMode(2, OUTPUT); pinMode(3, INPUT);
  zero = mean(10);
}

void loop() {
  float counts = mean(10) - zero;
  // The HX711 has a gain of 128, and its full scale is ±0.5 V for a 5 V supply: ±20 mV at the bridge
  float ratio = counts / 8388608.0 * 0.5 / 128;                 // bridge voltage ÷ supply voltage
  float strain = 4 * ratio / (GAUGE * ACTIVE) * 1e6;            // in millionths
  Serial.print(ratio * 1e6, 2); Serial.print(" uV/V   "); Serial.print(strain, 1); Serial.print(" microstrain");
  if (perGram != 0) { Serial.print("   "); Serial.print(counts / perGram, 1); Serial.print(" g"); }
  Serial.println();
  if (Serial.available()) {
    if (Serial.peek() == 'z') { zero += counts; Serial.println("zero set"); }
    else { float g = Serial.parseFloat(); if (g > 0) { perGram = counts / g; Serial.print(perGram, 1); Serial.println(" counts a gram"); } }
    while (Serial.available()) Serial.read();
  }
}
