// A bench meter that calibrates itself: volts, ohms and farads, each with its uncertainty.
// Board: Arduino Uno. See the page for the wiring.
// A0: volts (through 100k and 47k). A1: ohms (10k to pin 7, part to GND). A2: farads (10k from pin 8, capacitor to GND)
// Type: v, r or c to measure. k 4.983 = the real voltage at the 5V pin, from a good meter

#include <EEPROM.h>

const float DIVIDER = (100.0 + 47.0) / 47.0;
const float RKNOWN = 10000, RCAP = 10000;
struct Cal { unsigned int magic; float bandgap; } cal;         // the inner reference: about 1.1 V, different in every chip

unsigned int mean16(byte channel) {                            // 64 readings, added up: 1023 becomes 65472
  ADMUX = bit(REFS0) | channel; delay(channel == 14 ? 5 : 1);
  unsigned int s = 0;
  for (byte i = 0; i < 64; i++) { ADCSRA |= bit(ADSC); while (ADCSRA & bit(ADSC)) { } s += ADC; }
  return s;
}

float supply() { return cal.bandgap * 65472.0 / mean16(14); }  // measure the known one against the unknown 5 V

void show(float v, float u, const char* unit) {
  const char* p = ""; float f = 1;
  if (v < 1e-6) { p = "n"; f = 1e9; } else if (v < 1e-3) { p = "u"; f = 1e6; } else if (v < 1) { p = "m"; f = 1e3; } else if (v >= 1e3) { p = "k"; f = 1e-3; }
  Serial.print(v * f, 3); Serial.print(" +- "); Serial.print(u * f, 3); Serial.print(' '); Serial.print(p); Serial.println(unit);
}

void volts() {
  float vcc = supply(), v = mean16(0) / 65472.0 * vcc * DIVIDER;
  show(v, sqrt(sq(v * 0.004) + sq(vcc / 1023 / 2 * DIVIDER)), "V");           // reference and divider, half a step
}

void ohms() {
  pinMode(7, OUTPUT); digitalWrite(7, HIGH); delay(5);
  float part = mean16(1) / 65472.0;                            // a ratio: the 5 V don't matter at all
  digitalWrite(7, LOW);
  if (part > 0.995) { Serial.println("open"); return; }
  float r = RKNOWN * part / (1 - part);
  show(r, r * sqrt(sq(0.01) + sq(0.0005 / (part * (1 - part)))), "ohm");      // the 1% resistor, half a step
}

void farads() {
  pinMode(8, OUTPUT); digitalWrite(8, LOW);
  unsigned long t0 = millis();
  while (analogRead(A2) > 2 && millis() - t0 < 5000) { }       // empty it
  digitalWrite(8, HIGH); t0 = micros();
  while (analogRead(A2) < 647 && micros() - t0 < 10000000UL) { }      // 63.2%: one time constant
  unsigned long t = micros() - t0;
  digitalWrite(8, LOW);
  float c = t * 1e-6 / RCAP;
  if (t < 300) { Serial.println("too small for this meter"); return; }
  show(c, c * sqrt(sq(0.015) + sq(112.0 / t)), "F");           // the resistor and pin, and one reading of 112 us
}

void setup() {
  Serial.begin(115200);
  EEPROM.get(0, cal);
  if (cal.magic != 0xCA1B || !(cal.bandgap > 0.9 && cal.bandgap < 1.3)) { cal.magic = 0xCA1B; cal.bandgap = 1.1; Serial.println("not calibrated yet: up to 10% off"); }
  Serial.print("supply: "); Serial.print(supply(), 3); Serial.println(" V.  Type v, r, c or k");
}

void loop() {
  if (!Serial.available()) return;
  char c = Serial.read();
  if (c == 'v') volts();
  if (c == 'r') ohms();
  if (c == 'c') farads();
  if (c == 'k') {
    float real = Serial.parseFloat();
    if (real > 4 && real < 5.5) {
      cal.bandgap = real * mean16(14) / 65472.0; EEPROM.put(0, cal);
      Serial.print("inner reference: "); Serial.print(cal.bandgap, 4); Serial.println(" V, saved");
    } else Serial.println("type k and the voltage at the 5V pin, such as k 4.983");
  }
}
